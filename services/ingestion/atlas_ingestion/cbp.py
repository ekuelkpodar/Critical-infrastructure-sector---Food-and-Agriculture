"""Census County Business Patterns: food and agriculture industries by state, from the official bulk "complete" files.

CBP does not cover crop and animal production (NAICS 111-112) or most government employment; farms are therefore
measured with USDA data (see ers.py), not CBP.

The Census Data API now requires a key, so this adapter uses the keyless bulk downloads instead.
"""
from __future__ import annotations

import csv
import io
import zipfile
from datetime import date

from sector_core.settings import get_settings

from .core import ObservationRecord, Snapshot, download, http_client, sha256_file
from .regions import STATE_FIPS

BASE = "https://www2.census.gov/programs-surveys/cbp/datasets/{year}/cbp{yy}{geo}.zip"
# Industries extracted: food and beverage manufacturing and its industry groups, agricultural support activities,
# fertilizer manufacturing, food wholesale, cold storage, food retail and food service.
INDUSTRIES = {
    "115": "Support activities for agriculture and forestry",
    "1151": "Support activities for crop production",
    "1152": "Support activities for animal production",
    "311": "Food manufacturing",
    "3111": "Animal food manufacturing",
    "3112": "Grain and oilseed milling",
    "3113": "Sugar and confectionery product manufacturing",
    "3114": "Fruit and vegetable preserving and specialty food manufacturing",
    "3115": "Dairy product manufacturing",
    "3116": "Animal slaughtering and processing",
    "3117": "Seafood product preparation and packaging",
    "3118": "Bakeries and tortilla manufacturing",
    "3119": "Other food manufacturing",
    "312": "Beverage and tobacco product manufacturing",
    "3121": "Beverage manufacturing",
    "32531": "Fertilizer manufacturing",
    "4244": "Grocery and related product merchant wholesalers",
    "4245": "Farm product raw material merchant wholesalers",
    "445": "Food and beverage retailers",
    "4451": "Grocery and convenience retailers",
    "49312": "Refrigerated warehousing and storage",
    "722": "Food services and drinking places",
    "7225": "Restaurants and other eating places",
}
# Codes whose definition changed between NAICS 2017 and NAICS 2022 (do not compare across the vintage break).
VINTAGE_BREAK = {"445": "NAICS 2022 renamed 445 'Food and beverage retailers' and moved convenience retailers into 4451; 2017-basis years are not comparable.",
                 "4451": "NAICS 2017 'Grocery stores' became NAICS 2022 'Grocery and convenience retailers'; 2017-basis years are not comparable."}
NAICS_VINTAGE = {2017: "NAICS 2017", 2022: "NAICS 2017", 2023: "NAICS 2022"}
NOISE = {"G": "noise infusion under 2%", "H": "noise infusion 2% to under 5%", "J": "noise infusion 5% or more",
         "D": "withheld by source", "S": "withheld by source (quality)", "N": "not available"}


def _clean(code: str) -> str:
    return code.replace("/", "").replace("-", "").strip()


def parse_cbp(text: str, year: int, national: bool) -> list[ObservationRecord]:
    """Parse one CBP complete file into observation records (pure function; unit-tested)."""
    reader = csv.DictReader(io.StringIO(text))
    reader.fieldnames = [f.lower() for f in (reader.fieldnames or [])]
    cov = f"County Business Patterns {year}, {NAICS_VINTAGE.get(year, 'NAICS')} basis, all legal forms of organization"
    out: list[ObservationRecord] = []
    present: set[tuple[str, str]] = set()
    for row in reader:
        code = _clean(row["naics"])
        if code not in INDUSTRIES or row.get("lfo", "-") != "-":
            continue
        # Only the padded aggregate rows ("325///", "32511/") are used; 6-digit rows are skipped.
        if len(row["naics"].strip()) == 6 and "/" not in row["naics"] and len(code) == 6:
            continue
        region = "US" if national else row["fipstate"].zfill(2)
        if region != "US" and region not in STATE_FIPS:
            continue
        present.add((region, code))
        common = dict(entity_type="industry", entity_key=f"naics:{code}", entity_label=INDUSTRIES[code],
                      region_code=region, period=str(year), coverage=cov, note=VINTAGE_BREAK.get(code))

        def flag(col: str) -> str | None:
            f = (row.get(col) or "").strip()
            return f"{f}: {NOISE.get(f, 'source flag')}" if f else None

        def num(col: str) -> float | None:
            v = (row.get(col) or "").strip()
            return float(v) if v not in ("", "N", "D") else None

        out.append(ObservationRecord(metric="establishments", value=num("est"), unit="establishments", **common))
        for metric, col, fcol, unit, scale in (("employment", "emp", "emp_nf", "employees", 1), ("annual-payroll", "ap", "ap_nf", "USD", 1000)):
            f = (row.get(fcol) or "").strip()
            v = num(col)
            withheld = f in ("D", "S") or v is None or (v == 0 and f in ("D", "S", "N"))
            out.append(ObservationRecord(
                metric=metric, unit=unit, quality_flag=flag(fcol),
                value=None if withheld else v * scale,
                suppression_status="suppressed_by_source" if withheld else "none", **common))
    if not national:
        # CBP omits cells with fewer than three establishments. Record them as suppressed - never as zero.
        for fips in STATE_FIPS:
            for code, label in INDUSTRIES.items():
                if (fips, code) not in present:
                    for metric, unit in (("establishments", "establishments"), ("employment", "employees"), ("annual-payroll", "USD")):
                        out.append(ObservationRecord(
                            metric=metric, unit=unit, entity_type="industry", entity_key=f"naics:{code}", entity_label=label,
                            region_code=fips, period=str(year), value=None, suppression_status="suppressed_by_source",
                            note="No row published for this state and industry: either no establishments or fewer than three (withheld by Census). The file does not distinguish the two.",
                            coverage=cov))
    return out


def fetch(years: tuple[int, ...] = (2017, 2022, 2023)) -> Snapshot:
    raw = get_settings().raw_dir / "cbp"
    snap = Snapshot(dataset="census-cbp-food-agriculture", adapter="cbp", version_label=date.today().isoformat(), retrieved_at=date.today())
    with http_client() as client:
        for year in years:
            for geo, national in (("us", True), ("st", False)):
                url = BASE.format(year=year, yy=str(year)[2:], geo=geo)
                path = download(client, url, raw / f"cbp{year}{geo}.zip")
                snap.source_urls.append(url)
                snap.raw_checksums[path.name] = sha256_file(path)
                with zipfile.ZipFile(path) as zf:
                    text = zf.read(zf.namelist()[0]).decode("latin-1")
                snap.records.extend(parse_cbp(text, year, national))
    snap.notes.append("Extracted food manufacturing (311) and its industry groups, beverages (312, 3121), agricultural support (115), fertilizer (32531), food wholesale (4244, 4245), refrigerated warehousing (49312), food retail (445, 4451) and food service (722, 7225). Payroll converted from $1,000 to dollars.")
    snap.notes.append("CBP excludes crop and animal production (NAICS 111-112). 2017 and 2022 files use NAICS 2017; 2023 uses NAICS 2022.")
    return snap
