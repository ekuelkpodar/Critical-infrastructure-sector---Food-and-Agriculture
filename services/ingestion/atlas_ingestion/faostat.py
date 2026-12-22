"""FAOSTAT bulk downloads - United States rows only: fertilizers by nutrient, crops and livestock production, agricultural trade."""
from __future__ import annotations

import csv
import io
import zipfile
from datetime import date

from sector_core.settings import get_settings

from .core import ObservationRecord, Snapshot, download, http_client, sha256_file

URL = "https://bulks-faostat.fao.org/production/Inputs_FertilizersNutrient_E_All_Data_(Normalized).zip"
ELEMENTS = {"Production": "fertilizer-production", "Agricultural Use": "fertilizer-agricultural-use",
            "Import quantity": "fertilizer-imports", "Export quantity": "fertilizer-exports"}
ITEMS = {"Nutrient nitrogen N (total)": ("nutrient:N", "Nitrogen (N)"),
         "Nutrient phosphate P2O5 (total)": ("nutrient:P2O5", "Phosphate (P2O5)"),
         "Nutrient potash K2O (total)": ("nutrient:K2O", "Potash (K2O)")}
FLAGS = {"A": "A: official figure", "E": "E: estimated value", "I": "I: imputed value", "X": "X: figure from international organizations",
         "B": "B: time series break", "T": "T: unofficial figure", "M": "M: missing value", "P": "P: provisional value"}


def parse_faostat(text: str, area: str = "United States of America") -> list[ObservationRecord]:
    out: list[ObservationRecord] = []
    for row in csv.DictReader(io.StringIO(text)):
        if row["Area"] != area or row["Element"] not in ELEMENTS or row["Item"] not in ITEMS:
            continue
        if row["Unit"] != "t":
            continue
        key, label = ITEMS[row["Item"]]
        raw = row["Value"].strip()
        flag = row.get("Flag", "").strip()
        missing = raw == "" or flag == "M"
        out.append(ObservationRecord(
            metric=ELEMENTS[row["Element"]], entity_type="nutrient", entity_key=key, entity_label=label, region_code="US",
            period=row["Year"], unit="tonnes of nutrient", value=None if missing else float(raw),
            suppression_status="not_available" if missing else "none", quality_flag=FLAGS.get(flag, flag or None),
            coverage="FAOSTAT Fertilizers by Nutrient, United States of America",
            verification_status="verified"))
    return out


def fetch() -> Snapshot:
    snap = Snapshot(dataset="faostat-fertilizers-nutrient", adapter="faostat", version_label=date.today().isoformat(),
                    retrieved_at=date.today(), source_urls=[URL])
    with http_client() as client:
        path = download(client, URL, get_settings().raw_dir / "faostat" / "fertilizers_nutrient.zip")
    snap.raw_checksums[path.name] = sha256_file(path)
    with zipfile.ZipFile(path) as zf:
        name = next(n for n in zf.namelist() if "All_Data" in n and n.endswith(".csv"))
        text = zf.read(name).decode("latin-1")
    snap.records = parse_faostat(text)
    snap.notes.append("Only United States rows in tonnes of nutrient are retained. FAO flags are preserved in quality_flag.")
    return snap


# --------------------------------------------------------------------------- Crops and livestock products (regional wide files)
PRODUCTION_URL = "https://bulks-faostat.fao.org/production/Production_Crops_Livestock_E_Americas.zip"
TRADE_URL = "https://bulks-faostat.fao.org/production/Trade_CropsLivestock_E_Americas.zip"
US = "United States of America"

# FAO item -> (commodity entity key, label used in the Atlas). Crops carry production, area and yield.
CROP_ITEMS = {
    "Maize (corn)": ("commodity:corn", "Corn (maize)"), "Soya beans": ("commodity:soybeans", "Soybeans"),
    "Wheat": ("commodity:wheat", "Wheat"), "Rice": ("commodity:rice", "Rice (paddy)"), "Sorghum": ("commodity:sorghum", "Sorghum"),
    "Barley": ("commodity:barley", "Barley"), "Oats": ("commodity:oats", "Oats"), "Seed cotton, unginned": ("commodity:cotton", "Seed cotton"),
    "Groundnuts, excluding shelled": ("commodity:peanuts", "Peanuts (in shell)"), "Potatoes": ("commodity:potatoes", "Potatoes"),
    "Tomatoes": ("commodity:tomatoes", "Tomatoes"), "Lettuce and chicory": ("commodity:lettuce", "Lettuce and chicory"),
    "Apples": ("commodity:apples", "Apples"), "Oranges": ("commodity:oranges", "Oranges"), "Grapes": ("commodity:grapes", "Grapes"),
    "Strawberries": ("commodity:strawberries", "Strawberries"), "Almonds, in shell": ("commodity:almonds", "Almonds (in shell)"),
    "Sugar beet": ("commodity:sugar-beets", "Sugar beet"), "Sugar cane": ("commodity:sugarcane", "Sugar cane"),
    "Beans, dry": ("commodity:dry-beans", "Dry beans"), "Rape or colza seed": ("commodity:canola", "Rapeseed (canola)"),
}
# Livestock: live-animal items carry inventories (Stocks); product items carry production and animals slaughtered/producing.
LIVE_ITEMS = {"Cattle": ("commodity:cattle", "Cattle"), "Swine / pigs": ("commodity:hogs", "Hogs (pigs)"), "Chickens": ("commodity:broilers", "Chickens (all)"),
              "Turkeys": ("commodity:turkeys", "Turkeys"), "Sheep": ("commodity:sheep-lambs", "Sheep")}
PRODUCT_ITEMS = {
    "Meat of cattle with the bone, fresh or chilled": ("commodity:cattle", "Beef (cattle meat, bone-in)"),
    "Meat of pig with the bone, fresh or chilled": ("commodity:hogs", "Pork (pig meat, bone-in)"),
    "Meat of chickens, fresh or chilled": ("commodity:broilers", "Chicken meat"),
    "Meat of turkeys, fresh or chilled": ("commodity:turkeys", "Turkey meat"),
    "Meat of sheep, fresh or chilled": ("commodity:sheep-lambs", "Sheep meat"),
    "Raw milk of cattle": ("commodity:dairy-milk", "Raw cow milk"),
    "Hen eggs in shell, fresh": ("commodity:eggs", "Hen eggs in shell"),
    "Natural honey": ("commodity:honey", "Natural honey"),
}
TRADE_ITEMS = {
    "Food Excluding Fish": ("commodity-group:food-excluding-fish", "Food (excluding fish), all products"),
    "Non-food": ("commodity-group:non-food-agricultural", "Non-food agricultural products"),
    "Maize (corn)": ("commodity:corn", "Corn (maize)"), "Soya beans": ("commodity:soybeans", "Soybeans"), "Wheat": ("commodity:wheat", "Wheat"),
    "Rice, milled": ("commodity:rice", "Rice, milled"), "Cotton lint, ginned": ("commodity:cotton", "Cotton lint"),
    "Almonds, shelled": ("commodity:almonds", "Almonds, shelled"), "Meat of cattle boneless, fresh or chilled": ("commodity:cattle", "Beef, boneless (fresh or chilled)"),
    "Meat of pig boneless, fresh or chilled": ("commodity:hogs", "Pork, boneless (fresh or chilled)"),
    "Meat of chickens, fresh or chilled": ("commodity:broilers", "Chicken meat (fresh or chilled)"), "Apples": ("commodity:apples", "Apples"),
    "Oranges": ("commodity:oranges", "Oranges"), "Tomatoes": ("commodity:tomatoes", "Tomatoes"), "Wine": ("product:wine", "Wine"),
    "Coffee, green": ("commodity-import:coffee", "Coffee, green"), "Bananas": ("commodity-import:bananas", "Bananas"),
    "Avocados": ("commodity-import:avocados", "Avocados"), "Cocoa beans": ("commodity-import:cocoa", "Cocoa beans"),
}
FLAG_TEXT = {"A": "A: official figure", "E": "E: estimated value", "I": "I: imputed value", "X": "X: from international organizations",
             "T": "T: unofficial figure", "M": "M: missing value", "P": "P: provisional value", "B": "B: time series break"}


def _wide_rows(text: str, area: str = US):
    for row in csv.DictReader(io.StringIO(text)):
        if row["Area"] != area:
            continue
        for k in row:
            if k and k.startswith("Y") and len(k) == 5 and k[1:].isdigit():
                yield row, k[1:], (row.get(k) or "").strip(), (row.get(k + "F") or "").strip()


def _rec(metric: str, key: str, label: str, year: str, raw: str, flag: str, unit: str, scale: float, cov: str) -> ObservationRecord:
    missing = raw == "" or flag == "M"
    return ObservationRecord(metric=metric, entity_type="product" if key.startswith("product:") else "commodity", entity_key=key, entity_label=label, region_code="US", period=year,
                             value=None if missing else round(float(raw) * scale, 3), unit=unit,
                             suppression_status="not_available" if missing else "none", quality_flag=FLAG_TEXT.get(flag, flag or None), coverage=cov)


def parse_production(text: str) -> list[ObservationRecord]:
    """FAOSTAT Production_Crops_Livestock (wide, Americas file) -> U.S. production, area, yield, inventories."""
    cov = "FAOSTAT Crops and livestock products, United States of America"
    out: list[ObservationRecord] = []
    for row, year, raw, flag in _wide_rows(text):
        item, el, unit = row["Item"], row["Element"], row["Unit"]
        if item in CROP_ITEMS:
            key, label = CROP_ITEMS[item]
            if el == "Production" and unit == "t":
                out.append(_rec("agricultural-production", key, label, year, raw, flag, "tonnes", 1, cov))
            elif el == "Area harvested" and unit == "ha":
                out.append(_rec("area-harvested", key, label, year, raw, flag, "hectares", 1, cov))
            elif el == "Yield" and unit == "kg/ha":
                out.append(_rec("crop-yield", key, label, year, raw, flag, "kilograms per hectare", 1, cov))
        elif item in LIVE_ITEMS and el == "Stocks" and unit in ("An", "1000 An"):
            key, label = LIVE_ITEMS[item]
            out.append(_rec("livestock-inventory", key, label, year, raw, flag, "head", 1000 if unit == "1000 An" else 1, cov))
        elif item in PRODUCT_ITEMS:
            key, label = PRODUCT_ITEMS[item]
            if el == "Production" and unit == "t":
                out.append(_rec("agricultural-production", key, label, year, raw, flag, "tonnes", 1, cov))
            elif el in ("Producing Animals/Slaughtered", "Milk Animals", "Laying") and unit in ("An", "1000 An"):
                out.append(_rec("producing-animals", key, f"{label} - {el.lower()}", year, raw, flag, "head", 1000 if unit == "1000 An" else 1, cov))
    return out


def parse_trade(text: str) -> list[ObservationRecord]:
    """FAOSTAT Trade_CropsLivestock (wide, Americas file) -> U.S. export/import values (USD) and quantities (tonnes)."""
    cov = "FAOSTAT Trade: crops and livestock products, United States of America (reporter data and FAO estimates)"
    els = {("Export value", "1000 USD"): ("agricultural-export-value", "USD", 1000), ("Import value", "1000 USD"): ("agricultural-import-value", "USD", 1000),
           ("Export quantity", "t"): ("agricultural-export-quantity", "tonnes", 1), ("Import quantity", "t"): ("agricultural-import-quantity", "tonnes", 1)}
    out: list[ObservationRecord] = []
    for row, year, raw, flag in _wide_rows(text):
        spec = els.get((row["Element"], row["Unit"]))
        if spec is None or row["Item"] not in TRADE_ITEMS or int(year) < 1991:
            continue
        key, label = TRADE_ITEMS[row["Item"]]
        out.append(_rec(spec[0], key, label, year, raw, flag, spec[1], spec[2], cov))
    return out


def _fetch_wide(url: str, dataset: str, filename: str, parser) -> Snapshot:
    snap = Snapshot(dataset=dataset, adapter="faostat", version_label=date.today().isoformat(), retrieved_at=date.today(), source_urls=[url])
    with http_client(300) as client:
        path = download(client, url, get_settings().raw_dir / "faostat" / filename)
    snap.raw_checksums[path.name] = sha256_file(path)
    with zipfile.ZipFile(path) as zf:
        name = next(n for n in zf.namelist() if n.endswith(".csv") and "NOFLAG" not in n and "Codes" not in n and "Elements" not in n and "Flags" not in n)
        text = zf.read(name).decode("latin-1")
    snap.records = parser(text)
    snap.notes.append("Only United States of America rows are retained. FAO flags (official, estimated, imputed...) are preserved in quality_flag.")
    return snap


def fetch_production() -> Snapshot:
    snap = _fetch_wide(PRODUCTION_URL, "faostat-crops-livestock", "production_crops_livestock_americas.zip", parse_production)
    snap.notes.append("Livestock inventories in '1000 An' converted to head. Meat is reported bone-in (carcass weight) by FAO.")
    return snap


def fetch_trade() -> Snapshot:
    snap = _fetch_wide(TRADE_URL, "faostat-trade-crops-livestock", "trade_crops_livestock_americas.zip", parse_trade)
    snap.notes.append("Values in 1000 USD converted to USD; years from 1991. Product definitions follow FAO item codes, not U.S. HS/NAICS groupings.")
    return snap
