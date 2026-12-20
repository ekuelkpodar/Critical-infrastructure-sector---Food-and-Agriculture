"""USDA Economic Research Service (ERS) data products.

Four keyless adapters, each with a pure `parse_*` function (unit-tested) and a `fetch_*` function that downloads
the official file and returns a Snapshot:

- Food Dollar Series (nominal, machine-readable CSV) -> dataset `ers-food-dollar`
- Farm Income and Wealth Statistics (U.S. and state CSV release) -> dataset `ers-farm-income`
- Food Security in the U.S., key statistics workbooks -> dataset `ers-food-security`
- Food Expenditure Series (nominal, without taxes and tips) -> dataset `ers-food-expenditure`

Values are stored exactly as published except for documented unit conversions to U.S. dollars.
"""
from __future__ import annotations

import csv
import io
import re
import zipfile
from datetime import date
from pathlib import Path

from sector_core.settings import get_settings

from .core import ObservationRecord, Snapshot, download, http_client, sha256_file
from .regions import STATE_FIPS

ERS = "https://www.ers.usda.gov"
FOOD_DOLLAR_URL = f"{ERS}/media/7052/food-dollar-nominal-data-in-machine-readable-format.zip"
FARM_INCOME_PAGE = f"{ERS}/data-products/farm-income-and-wealth-statistics/data-files-us-and-state-level-farm-income-and-wealth-statistics"
FARM_INCOME_URL = f"{ERS}/media/30472/december-2-2026-release.zip"
FOOD_SECURITY_TRENDS_URL = f"{ERS}/media/6990/trends.xlsx"
FOOD_SECURITY_STATES_URL = f"{ERS}/media/6988/mapdata.xlsx"
FOOD_EXPENDITURE_URL = f"{ERS}/media/5190/nominal-food-and-alcohol-expenditures-without-taxes-and-tips-for-all-purchasers.csv"

ABBREV_TO_FIPS = {ab: fips for fips, (ab, _name, _reg) in STATE_FIPS.items()}


def _num(raw: str | float | int | None) -> float | None:
    if raw is None:
        return None
    if isinstance(raw, (int, float)):
        return float(raw)
    t = raw.strip().replace(",", "")
    if t in ("", "Not available", "NA", "(NA)", "(D)", "-", "--"):
        return None
    try:
        return float(t)
    except ValueError:
        return None


# --------------------------------------------------------------------------- Food Dollar
# Industry groups ("Industry group bill") in the order ERS publishes them.
FD_INDUSTRY_GROUPS = {
    "2": "Agribusiness", "3": "Crops", "4": "Livestock", "5": "Forestry, fishing, and agricultural services",
    "6": "Food processing", "7": "Transportation and storage", "8": "Food wholesale", "9": "Food retail",
    "10": "Food services", "11": "Energy", "12": "Finance and insurance", "13": "Legal and accounting", "14": "Advertising",
}
FD_FACTORS = {"2": "salary-benefits", "3": "property-income", "4": "output-taxes", "5": "imported-inputs"}
FD_FACTOR_LABELS = {"2": "Salary and benefits", "3": "Property income", "4": "Output taxes", "5": "Imported inputs"}
# Accounts for which primary-factor detail and dollar values are kept (the detailed accounts keep cents only).
FD_TOP_ACCOUNTS = {"Xf1000", "Xf1100", "Xf1200", "Xf2000", "Xf2100", "Xf2200"}


def parse_food_dollar(text: str) -> list[ObservationRecord]:
    """Food Dollar machine-readable CSV -> observations.

    Metrics: food-dollar-industry-share (cents per domestic food dollar, every account x 13 industry groups),
    food-dollar-factor-share (cents, top accounts x industry group x primary factor), food-dollar-farm-share and
    food-dollar-marketing-share (cents, every account), food-dollar-spending (USD, top accounts: total, domestic, imported).
    """
    out: list[ObservationRecord] = []
    cov = "ERS Food Dollar Series, nominal, 2011-based Ag-FEDS model"
    for row in csv.DictReader(io.StringIO(text)):
        acct, name, series, cat, unit = row["Account"], row["AccountName"], row["Series"], row["Category"], row["Unit"]
        vt, year = row["ValueType"], row["Year"]
        cents = unit.lower().startswith("cents")
        value = _num(row["Value"])
        common = dict(entity_type="food_dollar", region_code="US", period=year, coverage=cov,
                      suppression_status="none" if value is not None else "not_available")
        if series == "Industry group bill" and vt == "1" and cents and cat in FD_INDUSTRY_GROUPS:
            out.append(ObservationRecord(metric="food-dollar-industry-share", entity_key=f"fd:{acct}:ig{cat}",
                                         entity_label=f"{name} - {FD_INDUSTRY_GROUPS[cat]}", value=value,
                                         unit="cents per domestic food dollar", **common))
        elif series == "Industry group by primary factor" and cents and acct in FD_TOP_ACCOUNTS and cat in FD_INDUSTRY_GROUPS and vt in FD_FACTORS:
            out.append(ObservationRecord(metric="food-dollar-factor-share", entity_key=f"fd:{acct}:ig{cat}:{FD_FACTORS[vt]}",
                                         entity_label=f"{name} - {FD_INDUSTRY_GROUPS[cat]} - {FD_FACTOR_LABELS[vt]}", value=value,
                                         unit="cents per domestic food dollar", **common))
        elif series == "Marketing bill" and cents and row["CategoryName"] in ("Farm share", "Marketing share"):
            metric = "food-dollar-farm-share" if row["CategoryName"] == "Farm share" else "food-dollar-marketing-share"
            out.append(ObservationRecord(metric=metric, entity_key=f"fd:{acct}", entity_label=name, value=value,
                                         unit="cents per domestic food dollar", **common))
        elif series in ("Total spending", "Total spending by production source") and vt == "1" and not cents and acct in FD_TOP_ACCOUNTS:
            part = {"15": "total", "16": "domestic", "19": "imported"}.get(cat)
            if part:
                out.append(ObservationRecord(metric="food-dollar-spending", entity_key=f"fd:{acct}:{part}",
                                             entity_label=f"{name} - {row['CategoryName']}",
                                             value=None if value is None else value * 1_000_000, unit="USD", **common))
    return out


def fetch_food_dollar() -> Snapshot:
    snap = Snapshot(dataset="ers-food-dollar", adapter="ers-food-dollar", version_label=date.today().isoformat(),
                    retrieved_at=date.today(), source_urls=[FOOD_DOLLAR_URL])
    with http_client() as client:
        path = download(client, FOOD_DOLLAR_URL, get_settings().raw_dir / "ers" / "food-dollar-nominal.zip")
    snap.raw_checksums[path.name] = sha256_file(path)
    with zipfile.ZipFile(path) as zf:
        name = next(n for n in zf.namelist() if n.endswith(".csv"))
        text = zf.read(name).decode("utf-8-sig")
    snap.records = parse_food_dollar(text)
    snap.notes += ["Nominal Food Dollar data (ERS release November 2026, years 2007-2025). Dollar values converted from million U.S. dollars to dollars.",
                   "Cents are per domestic food dollar: imported food is accounted for separately, so the 13 industry groups sum to 100 (subject to rounding)."]
    return snap


# --------------------------------------------------------------------------- Farm Income and Wealth Statistics
# Cash receipts: normalised ERS variable description -> (entity_key, label)
RECEIPTS = {
    "all commodities , all": ("commodity-group:all-commodities", "All commodities"),
    "crops , all": ("commodity-group:crops", "All crops"),
    "livestock and products , all": ("commodity-group:livestock-products", "Livestock and products"),
    "feed crops , all": ("commodity-group:feed-crops", "Feed crops"),
    "food grains , all": ("commodity-group:food-grains", "Food grains"),
    "oil crops , all": ("commodity-group:oil-crops", "Oil crops"),
    "vegetables , all": ("commodity-group:vegetables", "Vegetables and melons"),
    "vegetables and melons , all": ("commodity-group:vegetables", "Vegetables and melons"),
    "fruits/nuts , all": ("commodity-group:fruits-nuts", "Fruits and nuts"),
    "meat animals, all": ("commodity-group:meat-animals", "Meat animals"),
    "poultry/eggs , all": ("commodity-group:poultry-eggs", "Poultry and eggs"),
    "dairy products, all": ("commodity:dairy-milk", "Dairy products (milk)"),
    "corn , all": ("commodity:corn", "Corn"),
    "soybeans , all": ("commodity:soybeans", "Soybeans"),
    "wheat , all": ("commodity:wheat", "Wheat"),
    "rice , all": ("commodity:rice", "Rice"),
    "sorghum grain, all": ("commodity:sorghum", "Sorghum"),
    "barley , all": ("commodity:barley", "Barley"),
    "oats , all": ("commodity:oats", "Oats"),
    "cotton , all": ("commodity:cotton", "Cotton"),
    "hay , all": ("commodity:hay", "Hay"),
    "peanuts , all": ("commodity:peanuts", "Peanuts"),
    "dry beans , all": ("commodity:dry-beans", "Dry beans"),
    "potatoes , all": ("commodity:potatoes", "Potatoes"),
    "tomatoes , all": ("commodity:tomatoes", "Tomatoes"),
    "lettuce , all": ("commodity:lettuce", "Lettuce"),
    "apples , all": ("commodity:apples", "Apples"),
    "oranges , all": ("commodity:oranges", "Oranges"),
    "grapes , all": ("commodity:grapes", "Grapes"),
    "strawberries , all": ("commodity:strawberries", "Strawberries"),
    "almonds , all": ("commodity:almonds", "Almonds"),
    "sugar beets , all": ("commodity:sugar-beets", "Sugar beets"),
    "cane for sugar , all": ("commodity:sugarcane", "Sugarcane"),
    "cattle and calves , all": ("commodity:cattle", "Cattle and calves"),
    "hogs , all": ("commodity:hogs", "Hogs"),
    "broilers , all": ("commodity:broilers", "Broilers"),
    "chicken eggs , all": ("commodity:eggs", "Chicken eggs"),
    "turkeys , all": ("commodity:turkeys", "Turkeys"),
    "aquaculture , all": ("commodity:aquaculture", "Aquaculture"),
    "aquaculture , catfish": ("commodity:catfish", "Catfish (aquaculture)"),
    "sheep and lambs , all": ("commodity:sheep-lambs", "Sheep and lambs"),
    "honey , all": ("commodity:honey", "Honey"),
}
# Income statement items: variable -> (metric, entity_key, label)
INCOME = {
    "Net farm income": ("net-farm-income", "farm-sector:all", "Farm sector"),
    "Net cash income": ("net-cash-farm-income", "farm-sector:all", "Farm sector"),
    "Gross cash income": ("gross-cash-farm-income", "farm-sector:all", "Farm sector"),
    "Value of government payments, total": ("farm-government-payments", "farm-sector:all", "Farm sector"),
    "Production expenses, all, incl. operator dwellings": ("farm-production-expenses", "expense:total", "Total production expenses"),
    "Intermediate product expenses, seed": ("farm-production-expenses", "expense:seed", "Seed"),
    "Intermediate product expenses, fertilizer, lime, & soil conditioner": ("farm-production-expenses", "expense:fertilizer", "Fertilizer, lime and soil conditioner"),
    "Intermediate product expenses, pesticide": ("farm-production-expenses", "expense:pesticide", "Pesticides"),
    "Intermediate product expenses, feed": ("farm-production-expenses", "expense:feed", "Feed"),
    "Intermediate product expenses, livestock purchases": ("farm-production-expenses", "expense:livestock-purchases", "Livestock and poultry purchases"),
    "Intermediate product expenses, petroleum fuel & oil": ("farm-production-expenses", "expense:fuel", "Petroleum fuel and oil"),
    "Intermediate product expenses, electricity": ("farm-production-expenses", "expense:electricity", "Electricity"),
    "Intermediate product expenses, repair & maintenance, incl. operator dwellings": ("farm-production-expenses", "expense:repair", "Repair and maintenance"),
    "Intermediate product expenses, machine hire & custom work": ("farm-production-expenses", "expense:machine-hire", "Machine hire and custom work"),
    "Intermediate product expenses, marketing, storage, & transportation": ("farm-production-expenses", "expense:marketing-storage-transport", "Marketing, storage and transportation"),
    "Labor expenses, hired labor": ("farm-production-expenses", "expense:hired-labor", "Hired labor"),
    "Labor expenses, contract labor": ("farm-production-expenses", "expense:contract-labor", "Contract labor"),
    "Interest expenses, all, incl. operator dwellings": ("farm-production-expenses", "expense:interest", "Interest"),
    "Property taxes, all, incl. operator dwellings": ("farm-production-expenses", "expense:property-taxes", "Property taxes and fees"),
}


def _norm_var(v: str) -> str:
    v = v.strip()
    if v.lower().startswith("cash receipts value, "):
        return "R|" + re.sub(r"\s+,", ",", re.sub(r"\s+", " ", v[len("Cash receipts value, "):].strip().lower()))
    return "I|" + v


def parse_farm_income(text: str, *, first_year: int = 2000) -> tuple[list[ObservationRecord], dict]:
    """ERS Farm Income and Wealth Statistics release CSV -> observations (U.S. and 50 states).

    ERS reports $1,000; values are converted to dollars. The publication's own date determines which years are
    flagged as forecasts (the publication year) or as estimates still subject to revision (the year before).
    """
    out: list[ObservationRecord] = []
    published: str | None = None
    receipt_keys = {re.sub(r"\s+,", ",", k): v for k, v in RECEIPTS.items()}
    for row in csv.DictReader(io.StringIO(text)):
        year = int(row["Year"])
        if year < first_year:
            continue
        key = _norm_var(row["VariableDescriptionTotal"])
        if key.startswith("R|"):
            spec = receipt_keys.get(key[2:])
            if spec is None:
                continue
            metric, entity_key, label, etype = "farm-cash-receipts", spec[0], spec[1], "commodity"
        else:
            spec2 = INCOME.get(key[2:])
            if spec2 is None:
                continue
            metric, entity_key, label = spec2
            etype = "expense_category" if entity_key.startswith("expense:") else "sector"
        st = row["State"].strip()
        region = "US" if st == "US" else ABBREV_TO_FIPS.get(st)
        if region is None:
            continue
        unit_desc = row.get("unit_desc") or ""
        if not unit_desc.startswith("$1,000"):
            continue  # all retained items are published in $1,000; anything else is skipped rather than mis-scaled
        if published is None:
            m = re.search(r"as of (\w+ \d{1,2}, (\d{4}))", row.get("PublicationDate") or "")
            if m:
                published = m.group(1)
        pub_year = int(re.search(r"(\d{4})", published).group(1)) if published else None
        flag = None
        if pub_year and year >= pub_year:
            flag = "F: forecast"
        elif pub_year and year == pub_year - 1:
            flag = "P: estimate, subject to revision"
        v = _num(row["Amount"])
        out.append(ObservationRecord(
            metric=metric, entity_type=etype, entity_key=entity_key, entity_label=label, region_code=region, period=str(year),
            value=None if v is None else v * 1000, unit="USD", quality_flag=flag,
            suppression_status="none" if v is not None else "not_available",
            coverage=f"ERS Farm Income and Wealth Statistics, nominal dollars, {'United States' if region == 'US' else 'state'} level"
                     + (f" (data as of {published})" if published else "")))
    return out, {"published": published}


def fetch_farm_income(url: str = FARM_INCOME_URL) -> Snapshot:
    snap = Snapshot(dataset="ers-farm-income", adapter="ers-farm-income", version_label=date.today().isoformat(),
                    retrieved_at=date.today(), source_urls=[url, FARM_INCOME_PAGE])
    with http_client(300) as client:
        path = download(client, url, get_settings().raw_dir / "ers" / Path(url).name)
    snap.raw_checksums[path.name] = sha256_file(path)
    with zipfile.ZipFile(path) as zf:
        name = next(n for n in zf.namelist() if n.lower().endswith(".csv"))
        text = zf.read(name).decode("utf-8-sig", errors="replace")
    snap.records, meta = parse_farm_income(text)
    snap.notes += [f"ERS release with data as of {meta['published']}. Years 2000 onward retained; $1,000 converted to dollars.",
                   "Forecast and not-yet-final estimate years are flagged in quality_flag. Values are nominal (not inflation-adjusted).",
                   "State-level statistics are the finest geography published; ERS does not publish farm-level data in this product."]
    return snap


# --------------------------------------------------------------------------- Food security
def parse_food_security(trend_rows: list[tuple], state_rows: list[tuple]) -> list[ObservationRecord]:
    """Rows read from the ERS key-statistics workbooks (trends.xlsx and mapdata.xlsx) -> observations."""
    out: list[ObservationRecord] = []
    cov = "Current Population Survey Food Security Supplement, U.S. households"
    for row in trend_rows:
        if not row or not isinstance(row[0], (int, float)) or not (1995 <= int(row[0]) <= 2100):
            continue
        year = str(int(row[0]))
        for metric, v in (("food-insecurity-prevalence", row[1]), ("very-low-food-security-prevalence", row[2])):
            out.append(ObservationRecord(metric=metric, entity_type="population", entity_key="households:all", entity_label="All U.S. households",
                                         region_code="US", period=year, value=_num(v), unit="percent of households", coverage=cov,
                                         suppression_status="none" if _num(v) is not None else "not_available"))
    period = "2022-2024"
    for row in state_rows:
        if not row or not isinstance(row[0], str):
            continue
        ab = row[0].strip()
        region = "US" if ab == "U.S." else ABBREV_TO_FIPS.get(ab)
        if region is None or not isinstance(row[3], (int, float)):
            continue
        for metric, v, sig, moe in (("food-insecurity-prevalence", row[3], row[4], row[5]),
                                    ("very-low-food-security-prevalence", row[6], row[7], row[8])):
            out.append(ObservationRecord(
                metric=metric, entity_type="population", entity_key="households:all", entity_label="All households",
                region_code=region, period=period, period_type="multi_year", value=round(float(v), 2), unit="percent of households",
                quality_flag=("Differs from U.S. average (90% confidence)" if str(sig).strip() == "Yes" else None) if region != "US" else None,
                note=f"Three-year average. Margin of error ±{float(moe):.2f} percentage points (90% confidence).",
                coverage=cov + ", three-year average 2022-2024"))
    return out


def _xlsx_rows(path: Path) -> list[tuple]:
    import openpyxl

    wb = openpyxl.load_workbook(path, data_only=True, read_only=True)
    return [tuple(r) for r in wb.worksheets[0].iter_rows(values_only=True)]


def fetch_food_security() -> Snapshot:
    snap = Snapshot(dataset="ers-food-security", adapter="ers-food-security", version_label=date.today().isoformat(),
                    retrieved_at=date.today(), source_urls=[FOOD_SECURITY_TRENDS_URL, FOOD_SECURITY_STATES_URL])
    raw = get_settings().raw_dir / "ers"
    with http_client() as client:
        t = download(client, FOOD_SECURITY_TRENDS_URL, raw / "food-security-trends.xlsx")
        s = download(client, FOOD_SECURITY_STATES_URL, raw / "food-security-mapdata.xlsx")
    for p in (t, s):
        snap.raw_checksums[p.name] = sha256_file(p)
    snap.records = parse_food_security(_xlsx_rows(t), _xlsx_rows(s))
    snap.notes += ["National prevalence 2001-2024 and state three-year averages 2022-2024 from the ERS key statistics workbooks.",
                   "State estimates are three-year averages with margins of error; compare states only with the significance indicator."]
    return snap


# --------------------------------------------------------------------------- Food expenditure
FX_COLUMNS = {
    "Total food-at-home expenditures": ("channel:food-at-home", "Food at home (total)"),
    "Total food-away-from-home expenditures": ("channel:food-away-from-home", "Food away from home (total)"),
    "Food sales at grocery stores": ("channel:grocery-stores", "Grocery stores"),
    "Food sales at warehouse clubs and supercenters": ("channel:warehouse-clubs-supercenters", "Warehouse clubs and supercenters"),
    "Food sales at convenience stores": ("channel:convenience-stores", "Convenience stores"),
    "Food sales at full-service restaurants": ("channel:full-service-restaurants", "Full-service restaurants"),
    "Food sales at limited-service restaurants": ("channel:limited-service-restaurants", "Limited-service restaurants"),
    "Food sales at schools and colleges": ("channel:schools-colleges", "Schools and colleges"),
    "Direct food selling by farmers, manufacturers, and wholesalers": ("channel:direct-selling", "Direct selling by farmers, manufacturers and wholesalers"),
}


def parse_food_expenditure(text: str) -> list[ObservationRecord]:
    out: list[ObservationRecord] = []
    reader = csv.reader(io.StringIO(text))
    header = next(reader)
    cols: dict[int, tuple[str, str]] = {}
    for i, h in enumerate(header):
        base = re.sub(r"\s+without taxes and tips.*$", "", h.strip())
        if base in FX_COLUMNS:
            cols[i] = FX_COLUMNS[base]
    for row in reader:
        if not row or not row[0].strip().isdigit():
            continue
        for i, (key, label) in cols.items():
            v = _num(row[i]) if i < len(row) else None
            out.append(ObservationRecord(metric="food-expenditure", entity_type="channel", entity_key=key, entity_label=label, region_code="US",
                                         period=row[0].strip(), value=None if v is None else v * 1_000_000, unit="USD",
                                         suppression_status="none" if v is not None else "not_available",
                                         coverage="ERS Food Expenditure Series, nominal, without taxes and tips, all purchasers"))
    return out


def fetch_food_expenditure() -> Snapshot:
    snap = Snapshot(dataset="ers-food-expenditure", adapter="ers-food-expenditure", version_label=date.today().isoformat(),
                    retrieved_at=date.today(), source_urls=[FOOD_EXPENDITURE_URL])
    with http_client() as client:
        path = download(client, FOOD_EXPENDITURE_URL, get_settings().raw_dir / "ers" / "food-expenditure-nominal.csv")
    snap.raw_checksums[path.name] = sha256_file(path)
    snap.records = parse_food_expenditure(path.read_text(encoding="utf-8-sig"))
    snap.notes.append("Nominal food expenditures without taxes and tips; million U.S. dollars converted to dollars. Selected outlet columns only.")
    return snap


def fetch() -> list[Snapshot]:
    return [fetch_food_dollar(), fetch_farm_income(), fetch_food_security(), fetch_food_expenditure()]

