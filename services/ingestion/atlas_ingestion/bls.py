"""BLS Public Data API v1 (keyless): consumer and producer price indexes and employment for the food and agriculture sector."""
from __future__ import annotations

from datetime import date

from .core import ObservationRecord, Snapshot, http_client, request_with_retry

API = "https://api.bls.gov/publicAPI/v1/timeseries/data/"
# series id -> (metric, entity_key, label, unit, scale)
SERIES = {
    # Consumer Price Index for All Urban Consumers, U.S. city average, not seasonally adjusted (1982-84=100)
    "CUUR0000SA0": ("consumer-price-index", "cpi:all-items", "All items", "index", 1),
    "CUUR0000SAF1": ("consumer-price-index", "cpi:food", "Food", "index", 1),
    "CUUR0000SAF11": ("consumer-price-index", "cpi:food-at-home", "Food at home", "index", 1),
    "CUUR0000SEFV": ("consumer-price-index", "cpi:food-away-from-home", "Food away from home", "index", 1),
    "CUUR0000SAF111": ("consumer-price-index", "cpi:cereals-bakery", "Cereals and bakery products", "index", 1),
    "CUUR0000SAF112": ("consumer-price-index", "cpi:meats-poultry-fish-eggs", "Meats, poultry, fish, and eggs", "index", 1),
    "CUUR0000SEFC": ("consumer-price-index", "cpi:beef-veal", "Beef and veal", "index", 1),
    "CUUR0000SEFH": ("consumer-price-index", "cpi:eggs", "Eggs", "index", 1),
    "CUUR0000SEFJ": ("consumer-price-index", "cpi:dairy", "Dairy and related products", "index", 1),
    "CUUR0000SAF113": ("consumer-price-index", "cpi:fruits-vegetables", "Fruits and vegetables", "index", 1),
    "CUUR0000SAF114": ("consumer-price-index", "cpi:nonalcoholic-beverages", "Nonalcoholic beverages and beverage materials", "index", 1),
    "CUUR0000SAF115": ("consumer-price-index", "cpi:other-food-at-home", "Other food at home", "index", 1),
    # Producer Price Indexes (commodity and industry), not seasonally adjusted
    "WPU01": ("producer-price-index", "ppi:farm-products", "Farm products", "index", 1),
    "WPU02": ("producer-price-index", "ppi:processed-foods-feeds", "Processed foods and feeds", "index", 1),
    "WPU065": ("producer-price-index", "ppi:agricultural-chemicals", "Agricultural chemicals and chemical products", "index", 1),
    "PCU311---311---": ("producer-price-index", "naics:311", "Food manufacturing", "index", 1),
    "PCU3253--3253--": ("producer-price-index", "naics:3253", "Pesticide, fertilizer, and other agricultural chemical manufacturing", "index", 1),
    # Current Employment Statistics, seasonally adjusted, all employees (thousands)
    "CES3231100001": ("employment", "naics:311", "Food manufacturing", "employees", 1000),
    "CES4244500001": ("employment", "naics:445", "Food and beverage retailers", "employees", 1000),
    "CES7072200001": ("employment", "naics:722", "Food services and drinking places", "employees", 1000),
}


def parse_bls(payload: dict) -> tuple[list[ObservationRecord], list[str]]:
    records: list[ObservationRecord] = []
    notes: list[str] = [str(x) for x in payload.get("message", [])]
    for series in payload.get("Results", {}).get("series", []):
        sid = series["seriesID"]
        if sid not in SERIES:
            continue
        metric, key, label, unit, scale = SERIES[sid]
        if not series.get("data"):
            notes.append(f"{sid}: no data returned")
        for d in series.get("data", []):
            if not d["period"].startswith("M") or d["period"] == "M13":
                continue
            raw = d["value"].strip()
            codes = [f.get("code") for f in d.get("footnotes", []) if f and f.get("code")]
            texts = [f.get("text", "") for f in d.get("footnotes", []) if f and f.get("text")]
            missing = raw in ("", "-")
            is_ces = sid.startswith("CES")
            records.append(ObservationRecord(
                metric=metric, entity_type="industry" if key.startswith("naics:") else "series", entity_key=key, entity_label=label, region_code="US",
                period=f"{d['year']}-{d['period'][1:]}", period_type="month", unit=unit,
                value=None if missing else float(raw) * scale,
                suppression_status="not_available" if missing else "none",
                quality_flag=("; ".join(texts)[:60] or None) if codes else None,
                coverage=f"BLS series {sid}" + (", seasonally adjusted, all employees" if is_ces else ", U.S. city average, not seasonally adjusted" if sid.startswith("CUU") else ", not seasonally adjusted"),
                verification_status="verified"))
    return records, notes


def fetch(start_year: int | None = None, end_year: int | None = None) -> Snapshot:
    end_year = end_year or date.today().year
    start_year = start_year or end_year - 19
    snap = Snapshot(dataset="bls-food-series", adapter="bls", version_label=date.today().isoformat(), retrieved_at=date.today(),
                    source_urls=[API + sid for sid in SERIES])
    merged: dict = {"Results": {"series": []}, "message": []}
    by_sid: dict[str, list] = {}
    with http_client(60) as client:
        # API v1 returns at most ten years per request: one request per decade window.
        for lo in range(start_year, end_year + 1, 10):
            hi = min(lo + 9, end_year)
            r = request_with_retry(client, "POST", API, json={"seriesid": list(SERIES), "startyear": str(lo), "endyear": str(hi)})
            payload = r.json()
            if payload.get("status") != "REQUEST_SUCCEEDED":
                raise RuntimeError(f"BLS API did not succeed: {payload.get('status')} {payload.get('message')}")
            merged["message"] += payload.get("message", [])
            for ser in payload["Results"]["series"]:
                by_sid.setdefault(ser["seriesID"], []).extend(ser.get("data", []))
    merged["Results"]["series"] = [{"seriesID": k, "data": v} for k, v in by_sid.items()]
    snap.records, snap.notes = parse_bls(merged)
    snap.notes.append("Employment (CES) converted from thousands to persons. Index series are stored as published.")
    return snap
