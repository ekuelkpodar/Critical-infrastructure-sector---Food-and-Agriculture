"""Publication workflow, roles, disclosure rules and ingestion validation (no HTTP)."""
from types import SimpleNamespace

import pytest

from sector_core import disclosure
from sector_core import publication as pub


def rec(status="draft", classification=pub.PUBLIC_STATISTICAL):
    return SimpleNamespace(status=status, classification=classification)


def test_workflow_cannot_skip_steps():
    r = rec()
    with pytest.raises(pub.WorkflowError):
        pub.transition(r, "published", "administrator")
    for step in ("validated", "reviewed", "approved", "published"):
        pub.transition(r, step, "administrator")
    assert r.status == "published"


def test_only_administrator_publishes_and_reviewer_reviews():
    r = rec("approved")
    with pytest.raises(pub.WorkflowError):
        pub.transition(r, "published", "reviewer")
    r2 = rec("validated")
    with pytest.raises(pub.WorkflowError):
        pub.transition(r2, "reviewed", "research_contributor")
    pub.transition(r2, "reviewed", "reviewer")


@pytest.mark.parametrize("cls", [pub.PRIVATE_ORGANIZATIONAL, pub.RESTRICTED, pub.REJECTED])
def test_non_public_classifications_can_never_be_published(cls):
    with pytest.raises(pub.WorkflowError):
        pub.transition(rec("approved", cls), "published", "administrator")
    assert not disclosure.is_public(rec("published", cls))


def test_roles_are_capabilities_not_a_simple_ladder():
    assert pub.has_role("administrator", "reviewer")
    assert pub.has_role("organization_assessment_user", "registered_learner")
    assert not pub.has_role("research_contributor", "organization_assessment_user")
    assert not pub.has_role("registered_learner", "organization_assessment_user")
    assert not pub.has_role(None, "registered_learner")
    assert not pub.has_role("made-up", "public")


def test_allows_negative_is_required_for_negative_values(seeded):
    """Net farm income and net output taxes can be negative; everything else must not be."""
    from atlas_ingestion.core import ObservationRecord, validate_records
    from sector_core.db import session_scope
    neg_allowed = ObservationRecord(metric="net-farm-income", entity_type="sector", entity_key="farm-sector:all", period="2023", value=-1000.0, unit="USD")
    neg_refused = ObservationRecord(metric="establishments", entity_type="industry", entity_key="naics:311", period="2023", value=-1.0, unit="establishments")
    with session_scope() as s:
        valid, report = validate_records(s, [neg_allowed, neg_refused])
    assert len(valid) == 1 and valid[0].metric == "net-farm-income", report


def test_no_farm_or_facility_field_is_ever_disclosable():
    for field in ("latitude", "longitude", "address", "farm_name", "operator_name", "herd_size", "field_boundaries"):
        assert field in disclosure.FORBIDDEN_PUBLIC_FIELDS, field
    assert disclosure.find_forbidden({"rows": [{"herd_size": 100}]})


def test_minimum_cell_size_and_geography():
    assert not disclosure.cell_is_disclosable(None)
    assert not disclosure.cell_is_disclosable(2)
    assert disclosure.cell_is_disclosable(3)
    assert "county" not in disclosure.ALLOWED_GEO_LEVELS and "facility" not in disclosure.ALLOWED_GEO_LEVELS


def test_scrub_removes_forbidden_fields_recursively():
    field = sorted(disclosure.FORBIDDEN_PUBLIC_FIELDS)[0]
    payload = {"ok": 1, field: "x", "nested": [{field: "y", "keep": 2}]}
    assert disclosure.find_forbidden(payload)
    clean = disclosure.scrub(payload)
    assert clean == {"ok": 1, "nested": [{"keep": 2}]}
    assert not disclosure.find_forbidden(clean)


def test_observation_record_rejects_non_finite_values():
    from atlas_ingestion.core import ObservationRecord
    with pytest.raises(ValueError):
        ObservationRecord(metric="establishments", entity_type="industry", entity_key="naics:311", period="2023", value=float("nan"), unit="establishments")
    assert ObservationRecord(metric="establishments", entity_type="industry", entity_key="naics:311", period="2023", value=None, unit="establishments").value is None


def test_validation_rejects_unknown_metric_and_fine_geography(seeded):
    from atlas_ingestion.core import ObservationRecord, validate_records
    from sector_core.db import session_scope
    good = ObservationRecord(metric="establishments", entity_type="industry", entity_key="naics:311", period="2023", value=10, unit="establishments")
    unknown = good.model_copy(update={"metric": "not-a-metric"})
    county = good.model_copy(update={"region_code": "48201"})          # a county FIPS: finer than the platform publishes
    facility = good.model_copy(update={"entity_type": "facility", "entity_key": "site-1"})
    with session_scope() as s:
        valid, report = validate_records(s, [good, good, unknown, county, facility])
    assert len(valid) == 1, report
    assert report["rows_rejected"] == 4
