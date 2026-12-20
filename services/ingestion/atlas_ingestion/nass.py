"""USDA NASS Quick Stats adapter: Census of Agriculture state summary (requires ATLAS_NASS_API_KEY).

Status: implemented against the documented Quick Stats response shape and unit-tested with a fixture, but NOT
exercised against the live API in this repository because no key was available (verified 2026-12-20: a request
without a valid key returns HTTP 401). See IMPLEMENTATION_PLAN.md.
"""
from __future__ import annotations

from datetime import date

from sector_core.settings import get_settings

from .core import ObservationRecord, Snapshot, http_client, request_with_retry

API = "https://quickstats.nass.usda.gov/api/api_GET/"
# short_desc in Quick Stats -> (metric, unit, entity_key, label)
ITEMS = {
    "FARM OPERATIONS - NUMBER OF OPERATIONS": ("farm-operations", "farms", "farm-sector:all", "All farms"),
    "FARM OPERATIONS - ACRES OPERATED": ("land-in-farms", "acres", "farm-sector:all", "All farms"),
    "COMMODITY TOTALS - SALES, MEASURED IN $": ("market-value-ag-products-sold", "USD", "commodity-group:all-commodities", "All commodities"),
}


class MissingCredential(RuntimeError):
    pass


def _value(raw: str | None) -> tuple[float | None, str]:
    t = (raw or "").strip().replace(",", "")
    if t in ("(D)",):
        return None, "suppressed_by_source"
    if t in ("", "(NA)", "(X)", "(Z)", "(L)"):
        return None, "not_available"
    try:
        return float(t), "none"
    except ValueError:
        return None, "not_available"


def parse_quickstats(payload: dict) -> list[ObservationRecord]:
    out: list[ObservationRecord] = []
    for row in payload.get("data", []):
        spec = ITEMS.get(row.get("short_desc", ""))
        if spec is None or row.get("domain_desc") not in (None, "TOTAL"):
            continue
        level = row.get("agg_level_desc")
        if level == "NATIONAL":
            region = "US"
        elif level == "STATE":
            region = str(row.get("state_fips_code", "")).zfill(2)
        else:
            continue  # county and finer geographies are never ingested
        value, status = _value(row.get("Value"))
        out.append(ObservationRecord(metric=spec[0], entity_type="sector" if spec[2].startswith("farm-sector") else "commodity",
                                     entity_key=spec[2], entity_label=spec[3], region_code=region, period=str(row["year"]),
                                     value=value, unit=spec[1], suppression_status=status,
                                     note="(D): withheld by NASS to avoid disclosing data for individual operations." if status == "suppressed_by_source" else None,
                                     coverage="USDA NASS Census of Agriculture"))
    return out


def fetch(years: tuple[int, ...] = (2017, 2022)) -> Snapshot:
    key = get_settings().nass_api_key
    if not key:
        raise MissingCredential("Set ATLAS_NASS_API_KEY (free: https://quickstats.nass.usda.gov/api) to ingest Census of Agriculture statistics.")
    snap = Snapshot(dataset="nass-census-agriculture-states", adapter="nass", version_label=date.today().isoformat(), retrieved_at=date.today(),
                    source_urls=[API])
    with http_client(120) as client:
        for year in years:
            for short_desc in ITEMS:
                for level in ("NATIONAL", "STATE"):
                    r = request_with_retry(client, "GET", API, params={"key": key, "source_desc": "CENSUS", "year": year, "short_desc": short_desc,
                                                                       "agg_level_desc": level, "domain_desc": "TOTAL", "format": "JSON"})
                    snap.records.extend(parse_quickstats(r.json()))
    snap.notes.append("Census of Agriculture national and state totals only; county rows are never requested.")
    return snap
