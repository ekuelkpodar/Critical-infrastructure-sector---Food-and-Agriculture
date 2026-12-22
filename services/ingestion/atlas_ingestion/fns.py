"""USDA Food and Nutrition Service: SNAP national participation and costs (annual summary workbook, keyless)."""
from __future__ import annotations

import re
from datetime import date

from sector_core.settings import get_settings

from .core import ObservationRecord, Snapshot, download, http_client, sha256_file

SNAP_URL = "https://www.fns.usda.gov/sites/default/files/resource-files/snap-annualsummary-12.xlsx"
PAGE = "https://www.fns.usda.gov/pd/supplemental-nutrition-assistance-program-snap"


def _year(cell) -> int | None:
    m = re.match(r"\s*(\d{4})", str(cell)) if cell is not None else None
    return int(m.group(1)) if m else None


def parse_snap(rows: list[tuple]) -> tuple[list[ObservationRecord], str | None]:
    """Rows of the FNS 'SNAP Participation and Costs' sheet -> observations (fiscal years)."""
    out: list[ObservationRecord] = []
    as_of = None
    for row in rows:
        if row and isinstance(row[0], str) and "Data as of" in row[0]:
            as_of = row[0].strip("() ")
        y = _year(row[0]) if row else None
        if y is None or not (1960 <= y <= 2100) or len(row) < 6 or not isinstance(row[1], (int, float)):
            continue
        note = "Footnoted year in the source table (see FNS notes)." if isinstance(row[0], str) and "]" in row[0] else None
        common = dict(entity_type="program", entity_key="program:snap", entity_label="Supplemental Nutrition Assistance Program",
                      region_code="US", period=str(y), period_type="fiscal_year", note=note,
                      coverage="FNS national SNAP participation and costs, federal fiscal year" + (f" ({as_of})" if as_of else ""))
        for metric, v, unit, scale in (("snap-participation", row[1], "persons", 1000), ("snap-average-benefit", row[2], "USD per person per month", 1),
                                       ("snap-benefits", row[3], "USD", 1_000_000), ("snap-total-cost", row[5], "USD", 1_000_000)):
            ok = isinstance(v, (int, float))
            out.append(ObservationRecord(metric=metric, value=round(float(v) * scale, 2) if ok else None, unit=unit,
                                         suppression_status="none" if ok else "not_available", **common))
    return out, as_of


def fetch() -> Snapshot:
    import openpyxl

    snap = Snapshot(dataset="fns-snap-national", adapter="fns-snap", version_label=date.today().isoformat(), retrieved_at=date.today(),
                    source_urls=[SNAP_URL, PAGE])
    with http_client() as client:
        path = download(client, SNAP_URL, get_settings().raw_dir / "fns" / "snap-annualsummary.xlsx")
    snap.raw_checksums[path.name] = sha256_file(path)
    rows = [tuple(r) for r in openpyxl.load_workbook(path, data_only=True, read_only=True).worksheets[0].iter_rows(values_only=True)]
    snap.records, as_of = parse_snap(rows)
    snap.notes += [f"FNS annual summary ({as_of or 'date not stated'}). All data are subject to revision (FNS).",
                   "Participation converted from thousands to persons; dollar amounts from millions to dollars. Average benefit is per person per month."]
    return snap
