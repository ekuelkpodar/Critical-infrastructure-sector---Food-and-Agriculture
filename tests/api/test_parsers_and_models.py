"""Ingestion parsers (pure functions), simulations and assessment scoring."""
from atlas_analytics.assessment import score
from atlas_ingestion.bls import SERIES, parse_bls
from atlas_ingestion.cbp import parse_cbp
from atlas_ingestion.ers import (
    parse_farm_income,
    parse_food_dollar,
    parse_food_expenditure,
    parse_food_security,
)
from atlas_ingestion.faostat import parse_production, parse_trade
from atlas_ingestion.fns import parse_snap
from atlas_ingestion.nass import parse_quickstats
from atlas_simulation.models import MODELS, parameter_schema, run_model, sensitivity

CBP = """fipstate,naics,lfo,emp_nf,emp,qp1_nf,qp1,ap_nf,ap,est
48,311///,-,G,74000,G,1,G,9000000,1277
48,3113//,-,D,0,D,0,D,0,40
48,311///,C,G,100,G,1,G,1,5
48,325///,-,G,5,G,1,G,1,9
"""


def test_cbp_parser_keeps_food_totals_and_marks_withheld_cells_missing():
    rows = parse_cbp(CBP, 2023, national=False)
    assert rows and not any(r.entity_key == "naics:325" for r in rows)      # chemical manufacturing as a whole is out of scope (only fertilizer, 32531, is kept as an input)
    tx = [r for r in rows if r.region_code == "48"]
    est = [r for r in tx if r.metric == "establishments" and r.entity_key == "naics:311"]
    assert len(est) == 1 and est[0].value == 1277          # the legal-form sub-row (lfo=C) is not double counted
    emp = [r for r in tx if r.metric == "employment" and r.entity_key == "naics:3113"]
    assert emp and emp[0].value is None and emp[0].suppression_status == "suppressed_by_source"   # withheld is missing, never zero
    absent = [r for r in rows if r.region_code == "01"]
    assert absent and all(r.value is None and r.suppression_status == "suppressed_by_source" for r in absent)


FOOD_DOLLAR = """Account,AccountName,Series,Category,CategoryName,ValueType,ValueTypeName,Unit,Year,Value
Xf1000,Food,Marketing bill,1,Farm share,1,Value,Cents per domestic food dollar,2025,12.6
Xf1000,Food,Marketing bill,2,Marketing share,1,Value,Cents per domestic food dollar,2025,87.4
Xf1000,Food,Industry group bill,10,Food services,1,Value,Cents per domestic food dollar,2025,35.5
Xf1000,Food,Industry group by primary factor,3,Crops,4,Output taxes,Cents per domestic food dollar,2025,-0.1
Xf1000,Food,Total spending,15,Total,1,Value,Million dollars,2025,2511754.9
Xf1102,Bakery products,Industry group by primary factor,3,Crops,4,Output taxes,Cents per domestic food dollar,2025,-0.1
Xf1102,Bakery products,Total spending,15,Total,1,Value,Million dollars,2025,100.0
Xf1102,Bakery products,Marketing bill,1,Farm share,1,Value,Cents per domestic food dollar,2025,
"""


def test_food_dollar_parser_keeps_cents_signs_and_missing_values():
    rows = {(r.metric, r.entity_key): r for r in parse_food_dollar(FOOD_DOLLAR)}
    assert rows[("food-dollar-farm-share", "fd:Xf1000")].value == 12.6
    assert rows[("food-dollar-industry-share", "fd:Xf1000:ig10")].value == 35.5
    assert rows[("food-dollar-factor-share", "fd:Xf1000:ig3:output-taxes")].value == -0.1   # net of subsidies: negative is real
    assert rows[("food-dollar-spending", "fd:Xf1000:total")].value == 2511754.9 * 1_000_000
    # primary-factor detail and dollar totals are kept for the top-level accounts only
    assert ("food-dollar-factor-share", "fd:Xf1102:ig3:output-taxes") not in rows and ("food-dollar-spending", "fd:Xf1102:total") not in rows
    blank = rows[("food-dollar-farm-share", "fd:Xf1102")]
    assert blank.value is None and blank.suppression_status == "not_available"


FARM_INCOME = """Year,State,VariableDescriptionTotal,Amount,unit_desc,PublicationDate
2026,US,Net farm income,143577781,"$1,000","Data as of December 2, 2026"
2025,US,Net farm income,-5,"$1,000","Data as of December 2, 2026"
2024,IA,"Cash receipts value, corn , all",15000000,"$1,000","Data as of December 2, 2026"
2024,IA,"Cash receipts value, something new , all",1,"$1,000","Data as of December 2, 2026"
2024,ZZ,Net farm income,1,"$1,000","Data as of December 2, 2026"
1999,US,Net farm income,1,"$1,000","Data as of December 2, 2026"
"""


def test_farm_income_parser_scales_flags_forecasts_and_skips_unknowns():
    rows, meta = parse_farm_income(FARM_INCOME)
    assert meta["published"] == "December 2, 2026"
    by = {(r.metric, r.region_code, r.period): r for r in rows}
    assert by[("net-farm-income", "US", "2026")].value == 143577781000 and by[("net-farm-income", "US", "2026")].quality_flag == "F: forecast"
    assert by[("net-farm-income", "US", "2025")].value == -5000 and by[("net-farm-income", "US", "2025")].quality_flag.startswith("P:")
    assert by[("farm-cash-receipts", "19", "2024")].entity_key == "commodity:corn"
    assert len(rows) == 3          # unknown series, unknown state and pre-2000 years are dropped, never guessed


def test_food_security_parser_records_national_and_state_rows():
    trend = [("Year", "Food insecure", "Very low"), (2024, 13.7, 5.4), ("note", None, None)]
    states = [("U.S.", None, None, 13.6, None, 0.2, 5.3, None, 0.1), ("IA", None, None, 10.9, "Yes", 1.5, 4.0, "No", 0.9), ("Guam", None, None, 1, "", 1, 1, "", 1)]
    rows = parse_food_security(trend, states)
    us = [r for r in rows if r.region_code == "US" and r.period == "2024"]
    assert {r.metric: r.value for r in us} == {"food-insecurity-prevalence": 13.7, "very-low-food-security-prevalence": 5.4}
    ia = [r for r in rows if r.region_code == "19" and r.metric == "food-insecurity-prevalence"][0]
    assert ia.period == "2022-2024" and ia.period_type == "multi_year" and "Margin of error" in ia.note
    assert not any(r.region_code not in ("US", "19") for r in rows)


def test_food_expenditure_and_snap_parsers_keep_missing_as_missing():
    fx = parse_food_expenditure("Year,Total food-at-home expenditures without taxes and tips,Other\n2025,1072464,9\n2024,,9\n")
    assert [(r.period, r.value) for r in fx] == [("2025", 1072464000000.0), ("2024", None)]
    snap, as_of = parse_snap([("(Data as of December 5, 2026)",), ("2025", 42142.18375, 189.28, 95718.26, 0, 101000.0), ("1969 [1]", 2878.0, 6.63, 228.8, 0, "--")])
    assert as_of and "December 5, 2026" in as_of
    by = {(r.metric, r.period): r for r in snap}
    assert by[("snap-participation", "2025")].value == 42142183.75 and by[("snap-total-cost", "1969")].value is None
    assert by[("snap-benefits", "1969")].note and by[("snap-benefits", "1969")].period_type == "fiscal_year"


FAO_WIDE = """Area Code,Area,Item Code,Item,Element Code,Element,Unit,Y2023,Y2023F,Y2024,Y2024F
231,United States of America,56,Maize (corn),5510,Production,t,389694860,A,377632690,A
231,United States of America,56,Maize (corn),5312,Area harvested,ha,,M,35000000,E
33,Canada,56,Maize (corn),5510,Production,t,1,A,1,A
"""


def test_faostat_production_parser_keeps_flags_and_missing_years():
    rows = parse_production(FAO_WIDE)
    prod = {r.period: r for r in rows if r.metric == "agricultural-production"}
    assert prod["2024"].value == 377632690 and prod["2024"].entity_key == "commodity:corn" and prod["2024"].quality_flag == "A: official figure"
    area = {r.period: r for r in rows if r.metric == "area-harvested"}
    assert area["2023"].value is None and area["2023"].suppression_status == "not_available" and area["2024"].quality_flag == "E: estimated value"
    assert all(r.region_code == "US" for r in rows)


def test_faostat_trade_parser_scales_values_and_types_products():
    text = """Area Code,Area,Item Code,Item,Element Code,Element,Unit,Y1990,Y1990F,Y2024,Y2024F
231,United States of America,564,Wine,5922,Export value,1000 USD,1,A,1500000,A
231,United States of America,564,Wine,5910,Export quantity,t,1,A,300000,A
"""
    rows = parse_trade(text)
    assert {r.period for r in rows} == {"2024"}               # trade starts in 1991
    v = next(r for r in rows if r.metric == "agricultural-export-value")
    assert v.value == 1_500_000_000 and v.entity_key == "product:wine" and v.entity_type == "product"


def test_nass_parser_never_ingests_county_rows_and_keeps_disclosure_withholding():
    payload = {"data": [
        {"short_desc": "FARM OPERATIONS - NUMBER OF OPERATIONS", "domain_desc": "TOTAL", "agg_level_desc": "STATE", "state_fips_code": "19", "year": 2022, "Value": "84,881"},
        {"short_desc": "FARM OPERATIONS - NUMBER OF OPERATIONS", "domain_desc": "TOTAL", "agg_level_desc": "COUNTY", "state_fips_code": "19", "year": 2022, "Value": "900"},
        {"short_desc": "COMMODITY TOTALS - SALES, MEASURED IN $", "domain_desc": "TOTAL", "agg_level_desc": "STATE", "state_fips_code": "11", "year": 2022, "Value": "(D)"}]}
    rows = parse_quickstats(payload)
    assert len(rows) == 2 and rows[0].value == 84881 and rows[0].region_code == "19"
    assert rows[1].value is None and rows[1].suppression_status == "suppressed_by_source"


def test_nass_fetch_requires_a_key_and_never_guesses(monkeypatch):
    import pytest

    from atlas_ingestion import nass
    from sector_core.settings import get_settings
    monkeypatch.setenv("ATLAS_NASS_API_KEY", "")
    get_settings.cache_clear()
    with pytest.raises(nass.MissingCredential):
        nass.fetch()
    get_settings.cache_clear()


def test_bls_parser_ignores_unknown_series_and_missing_values():
    sid = next(iter(SERIES))
    payload = {"status": "REQUEST_SUCCEEDED", "message": [], "Results": {"series": [
        {"seriesID": sid, "data": [{"year": "2026", "period": "M10", "value": "377.385", "footnotes": [{}]}, {"year": "2026", "period": "M09", "value": "-", "footnotes": [{}]},
                                   {"year": "2026", "period": "M13", "value": "370.0", "footnotes": [{}]}]},
        {"seriesID": "UNKNOWN", "data": [{"year": "2026", "period": "M10", "value": "1", "footnotes": [{}]}]}]}}
    records, _ = parse_bls(payload)
    assert {r.period for r in records if r.value is not None} == {"2026-10"}
    assert all(r.value is None or r.value > 0 for r in records)


def test_every_simulation_is_reproducible_and_labelled_synthetic():
    for slug in MODELS:
        a, b, c = run_model(slug, {}, 7), run_model(slug, {}, 7), run_model(slug, {}, 8)
        assert a["series"] == b["series"] and a["summary"] == b["summary"], slug
        assert a["synthetic"] is True and "synthetic" in a["notice"].lower()
        assert a["seed"] == 7 and a["headline"]["label"]
        if slug != "inventory-dynamics":                    # the system-dynamics model is deterministic
            assert a["series"] != c["series"], slug


def test_simulation_parameters_are_bounded_and_levers_are_defensive():
    import pytest
    for slug in MODELS:
        schema = parameter_schema(slug)
        assert schema and all(p["min"] <= p["default"] <= p["max"] for p in schema)
        with pytest.raises(Exception):
            run_model(slug, {schema[0]["name"]: schema[0]["max"] * 1000 + 1e9}, 1)
        s = sensitivity(slug, {}, 3)
        levers = {p["name"] for p in schema if p["lever"]}
        assert {r["parameter"] for r in s["rows"]} <= levers and s["rows"]


def test_stronger_biosecurity_does_not_increase_outbreak_size():
    base = run_model("animal-disease-outbreak", {"biosecurity": 0.0, "runs": 60}, 5)["headline"]["value"]
    strong = run_model("animal-disease-outbreak", {"biosecurity": 0.8, "runs": 60}, 5)["headline"]["value"]
    assert strong <= base
    out = run_model("animal-disease-outbreak", {}, 5)
    assert out["synthetic"] is True and "fictional" in (out["notice"] + out["headline"]["label"]).lower()


def test_more_reserve_inventory_does_not_reduce_service_level():
    low = run_model("supply-disruption", {"reserve_days": 0}, 11)["headline"]["value"]
    high = run_model("supply-disruption", {"reserve_days": 20}, 11)["headline"]["value"]
    assert high >= low


TEMPLATE = {"scale": [{"level": i, "name": n} for i, n in enumerate(["Not assessed", "Initial", "Developing", "Defined", "Managed", "Continuously improving"])],
            "disclaimer": "educational", "domains": [
                {"key": "a", "name": "A", "practices": [{"key": "a1", "text": "A1", "evidence": "doc"}, {"key": "a2", "text": "A2"}]},
                {"key": "b", "name": "B", "practices": [{"key": "b1", "text": "B1"}]}]}


def test_assessment_scoring_treats_unrated_as_missing_not_zero():
    r = score(TEMPLATE, {"a1": {"level": 4, "evidence_checked": True}, "ghost": {"level": 5}})
    a, b = r["domains"]
    assert a["average"] == 4 and a["assessed"] == 1          # a2 is unrated and excluded, not averaged in as 0
    assert b["average"] is None and b["level_name"] == "Not assessed"
    assert r["overall"] == 4 and r["completion"]["assessed"] == 1 and r["completion"]["practices"] == 3
    empty = score(TEMPLATE, {})
    assert empty["overall"] is None and all(not v for v in empty["roadmap"].values())


def test_assessment_roadmap_prioritises_lowest_practices():
    r = score(TEMPLATE, {"a1": {"level": 1}, "a2": {"level": 2}, "b1": {"level": 3}})
    assert [x["practice"] for x in r["roadmap"]["Now"]] == ["A1"]
    assert [x["practice"] for x in r["roadmap"]["Next"]] == ["A2"]
    assert [x["practice"] for x in r["roadmap"]["Later"]] == ["B1"]
