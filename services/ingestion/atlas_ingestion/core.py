"""Ingestion pipeline core.

Source discovery -> ingestion -> validation -> normalization -> aggregation -> disclosure review ->
entity resolution -> storage -> (review) -> publication.

An adapter downloads from an official source and returns a `Snapshot`: a normalised, already aggregated,
source-faithful extract. Snapshots are written to data/seeds/snapshots/<dataset>/<label>.json so every
load is reproducible offline. Loading a snapshot creates a new immutable dataset version; it never
overwrites earlier versions. Freshly ingested versions are stored as `validated` and placed in the review
queue. Only snapshots committed to the repository (reviewed at commit time) are loaded as `published`.
"""
from __future__ import annotations

import gzip
import hashlib
import json
import math
import time
from collections import Counter
from datetime import date
from pathlib import Path
from typing import Any

import httpx
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from sector_core import models as m
from sector_core.disclosure import ALLOWED_OBSERVATION_ENTITIES
from sector_core.publication import utcnow
from sector_core.settings import get_settings

SUPPRESSION = ("none", "suppressed_by_source", "suppressed_by_platform", "not_available")


class ObservationRecord(BaseModel):
    metric: str
    entity_type: str
    entity_key: str
    entity_label: str | None = None
    region_code: str = "US"
    period: str
    period_type: str = "year"
    value: float | None = None
    unit: str
    suppression_status: str = "none"
    quality_flag: str | None = None
    coverage: str | None = None
    note: str | None = None
    verification_status: str = "verified"

    @field_validator("value")
    @classmethod
    def _finite(cls, v: float | None) -> float | None:
        if v is not None and not math.isfinite(v):
            raise ValueError("value must be finite")
        return v

    def key(self) -> tuple[str, str, str, str]:
        return (self.metric, self.entity_key, self.region_code, self.period)


class Snapshot(BaseModel):
    dataset: str
    adapter: str
    version_label: str
    retrieved_at: date
    source_urls: list[str] = Field(default_factory=list)
    raw_checksums: dict[str, str] = Field(default_factory=dict)
    notes: list[str] = Field(default_factory=list)
    records: list[ObservationRecord] = Field(default_factory=list)
    extra: dict[str, Any] = Field(default_factory=dict)  # adapter-specific non-observation payload

    def path(self) -> Path:
        # Snapshots are gzip-compressed JSON (deterministic: no timestamp in the gzip header) to keep the repository small.
        return get_settings().seeds_dir / "snapshots" / self.dataset / f"{self.version_label}.json.gz"

    def write(self) -> Path:
        p = self.path()
        p.parent.mkdir(parents=True, exist_ok=True)
        body = (json.dumps(self.model_dump(mode="json", exclude_none=True), indent=None, separators=(",", ":")) + "\n").encode()
        p.write_bytes(gzip.compress(body, compresslevel=9, mtime=0))
        return p

    @classmethod
    def read(cls, path: Path) -> Snapshot:
        raw = path.read_bytes()
        return cls.model_validate_json(gzip.decompress(raw) if path.suffix == ".gz" else raw)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


class RateLimiter:
    """Minimum interval between requests to one host (polite client)."""

    def __init__(self, per_second: float) -> None:
        self.interval = 1.0 / per_second
        self._last = 0.0

    def wait(self) -> None:
        delta = time.monotonic() - self._last
        if delta < self.interval:
            time.sleep(self.interval - delta)
        self._last = time.monotonic()


def http_client(timeout: float = 120.0) -> httpx.Client:
    return httpx.Client(timeout=timeout, follow_redirects=True, headers={"User-Agent": get_settings().http_user_agent})


def request_with_retry(client: httpx.Client, method: str, url: str, *, retries: int = 3, backoff: float = 2.0, **kw) -> httpx.Response:
    last: Exception | None = None
    for attempt in range(retries):
        try:
            r = client.request(method, url, **kw)
            if r.status_code in (429, 500, 502, 503, 504):
                raise httpx.HTTPStatusError(f"retryable status {r.status_code}", request=r.request, response=r)
            r.raise_for_status()
            return r
        except (httpx.TransportError, httpx.HTTPStatusError) as exc:
            last = exc
            if isinstance(exc, httpx.HTTPStatusError) and exc.response.status_code not in (429, 500, 502, 503, 504):
                raise
            time.sleep(backoff * (attempt + 1))
    assert last is not None
    raise last


def download(client: httpx.Client, url: str, dest: Path) -> Path:
    """Download to data/raw (transient, git-ignored); reuse an existing file to stay incremental."""
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 0:
        return dest
    for attempt in range(3):
        try:
            with client.stream("GET", url) as r:
                r.raise_for_status()
                tmp = dest.with_suffix(dest.suffix + ".part")
                with tmp.open("wb") as fh:
                    for chunk in r.iter_bytes(1 << 16):
                        fh.write(chunk)
                tmp.rename(dest)
            return dest
        except httpx.TransportError:
            if attempt == 2:
                raise
            time.sleep(3 * (attempt + 1))
    return dest


# --------------------------------------------------------------------------- validation
def validate_records(session: Session, records: list[ObservationRecord]) -> tuple[list[ObservationRecord], dict]:
    """Schema/domain validation, duplicate detection and a data-quality report."""
    metrics = {x.slug: x for x in session.scalars(select(m.Metric))}
    regions = {x.code for x in session.scalars(select(m.GeographicRegion))}
    seen: set[tuple] = set()
    good: list[ObservationRecord] = []
    rejected: Counter[str] = Counter()
    examples: dict[str, str] = {}

    def reject(reason: str, rec: ObservationRecord) -> None:
        rejected[reason] += 1
        examples.setdefault(reason, "/".join(rec.key()))

    for rec in records:
        if rec.metric not in metrics:
            reject("unknown_metric", rec)
        elif rec.region_code not in regions:
            reject("region_not_permitted", rec)  # includes anything finer than state
        elif rec.entity_type not in ALLOWED_OBSERVATION_ENTITIES:
            reject("entity_type_not_permitted", rec)
        elif rec.suppression_status not in SUPPRESSION:
            reject("bad_suppression_status", rec)
        elif rec.value is None and rec.suppression_status == "none":
            reject("missing_value_without_reason", rec)
        elif rec.value is not None and rec.suppression_status in ("suppressed_by_source", "suppressed_by_platform"):
            reject("suppressed_but_has_value", rec)
        elif rec.value is not None and rec.value < 0 and metrics[rec.metric].unit != "percent" and not metrics[rec.metric].allows_negative:
            reject("negative_value", rec)
        elif rec.unit != metrics[rec.metric].unit:
            reject("unit_mismatch", rec)
        elif rec.key() in seen:
            reject("duplicate", rec)
        else:
            seen.add(rec.key())
            good.append(rec)

    report = {
        "rows_read": len(records),
        "rows_valid": len(good),
        "rows_rejected": int(sum(rejected.values())),
        "rejections": dict(rejected),
        "rejection_examples": examples,
        "missing_values": sum(1 for r in good if r.value is None),
        "by_metric": dict(Counter(r.metric for r in good)),
        "periods": sorted({r.period for r in good})[:3] + (["..."] if len({r.period for r in good}) > 6 else []) + sorted({r.period for r in good})[-3:],
        "regions": len({r.region_code for r in good}),
    }
    return good, report


def load_snapshot(session: Session, snap: Snapshot, *, publish: bool, snapshot_path: Path | None = None) -> m.DatasetVersion | None:
    """Store a snapshot as a new dataset version. Returns None when that version is already loaded."""
    dataset = session.scalar(select(m.Dataset).where(m.Dataset.slug == snap.dataset))
    if dataset is None:
        raise ValueError(f"dataset {snap.dataset!r} is not in the registry (data/seeds/sources.yaml)")
    existing = session.scalar(select(m.DatasetVersion).where(
        m.DatasetVersion.dataset_id == dataset.id, m.DatasetVersion.version_label == snap.version_label))
    if existing is not None:
        return None

    job = m.IngestionJob(adapter=snap.adapter, dataset_slug=snap.dataset, status="running")
    session.add(job)
    session.flush()
    try:
        good, report = validate_records(session, snap.records)
        report["notes"] = snap.notes
        root = get_settings().seeds_dir.parent.parent
        version = m.DatasetVersion(
            dataset_id=dataset.id, version_label=snap.version_label, retrieved_at=snap.retrieved_at,
            verified_at=snap.retrieved_at if publish else None,
            source_url="\n".join(snap.source_urls), checksum=";".join(f"{k}={v[:16]}" for k, v in snap.raw_checksums.items())[:80] or None,
            snapshot_path=str(snapshot_path.relative_to(root)) if snapshot_path and snapshot_path.is_relative_to(root) else None,
            row_count=len(good), quality_report=report,
            status="published" if publish else "validated", classification="public_statistical",
        )
        session.add(version)
        session.flush()
        metric_ids = {x.slug: x.id for x in session.scalars(select(m.Metric))}
        session.bulk_insert_mappings(m.StatisticalObservation, [
            {
                "metric_id": metric_ids[r.metric], "entity_type": r.entity_type, "entity_key": r.entity_key,
                "entity_label": r.entity_label, "region_code": r.region_code, "period": r.period,
                "period_type": r.period_type, "value": r.value, "unit": r.unit,
                "suppression_status": r.suppression_status, "quality_flag": r.quality_flag, "coverage": r.coverage,
                "note": r.note, "verification_status": r.verification_status if publish else "unverified",
                "dataset_version_id": version.id, "source_id": dataset.source_id,
                "status": "published" if publish else "validated", "classification": "public_statistical",
            } for r in good
        ])
        job.status, job.rows_read, job.rows_loaded = "succeeded", report["rows_read"], len(good)
        job.rows_rejected, job.quality_report, job.finished_at = report["rows_rejected"], report, utcnow()
        if not publish:
            session.add(m.ReviewItem(item_type="dataset_version", item_ref=str(version.id),
                                     title=f"{dataset.name} - version {snap.version_label} ({len(good)} observations)"))
        session.add(m.AuditLog(action="ingestion.load", target=f"dataset_version:{version.id}",
                               detail={"dataset": snap.dataset, "rows": len(good), "published": publish}))
        return version
    except Exception as exc:
        job.status, job.message, job.finished_at = "failed", str(exc)[:2000], utcnow()
        raise
