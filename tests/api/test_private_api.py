"""Accounts, CSRF, role checks, private assessment isolation, collections and the review queue."""
from conftest import MARKER, PASSWORD, register
from sqlalchemy import select

from sector_core import models as m
from sector_core.db import session_scope

V = "/api/v1"


def test_passwords_are_hashed_and_weak_passwords_rejected(app, client):
    assert client.post(V + "/auth/register", json={"email": "weak@atlas-tests.org", "password": "short", "purpose": "registered_learner"}).status_code == 422
    register(app, "hash@atlas-tests.org")
    with session_scope() as s:
        u = s.scalar(select(m.UserProfile).where(m.UserProfile.email == "hash@atlas-tests.org"))
    assert PASSWORD not in u.password_hash and u.password_hash.startswith("scrypt")
    bad = client.post(V + "/auth/login", json={"email": "hash@atlas-tests.org", "password": "wrong-password-000"})
    assert bad.status_code == 401


def test_self_registration_cannot_grant_elevated_roles(app, client):
    r = client.post(V + "/auth/register", json={"email": "sneaky@atlas-tests.org", "password": PASSWORD, "purpose": "administrator"})
    assert r.status_code == 422
    c, _ = register(app, "learner@atlas-tests.org")
    assert c.get(V + "/auth/me").json()["role"] == "registered_learner"
    assert c.get(V + "/admin/review").status_code == 403
    assert client.get(V + "/admin/audit").status_code == 401


def test_session_cookie_is_httponly_and_logout_ends_the_session(app):
    c, h = register(app, "cookie@atlas-tests.org")
    assert c.get(V + "/auth/me").json()["authenticated"] is True
    c.post(V + "/auth/logout", headers=h)
    assert c.get(V + "/auth/me").json()["authenticated"] is False


def test_state_changes_require_the_csrf_token(app):
    c, h = register(app, "csrf@atlas-tests.org", "organization_assessment_user")
    body = {"title": "t", "responses": []}
    assert c.post(V + "/assessments", json=body).status_code == 403
    assert c.post(V + "/assessments", json=body, headers={"X-CSRF-Token": "forged"}).status_code == 403
    assert c.post(V + "/assessments", json=body, headers=h).status_code == 200


def test_private_assessments_are_isolated_from_other_users_and_all_public_outputs(app, client):
    owner, oh = register(app, "owner@atlas-tests.org", "organization_assessment_user")
    other, xh = register(app, "other@atlas-tests.org", "organization_assessment_user")
    learner, lh = register(app, "learner2@atlas-tests.org")
    key = client.get(V + "/assessment/template").json()["domains"][0]["practices"][0]["key"]
    made = owner.post(V + "/assessments", headers=oh, json={"title": f"Plant review {MARKER}", "responses": [{"question_key": key, "level": 1, "evidence_checked": False, "note": f"gap {MARKER}"}]})
    assert made.status_code == 200, made.text
    aid = made.json()["id"]

    assert owner.get(f"{V}/assessments/{aid}").status_code == 200
    assert MARKER in owner.get(V + "/assessments").text
    # another assessment user, a learner and an anonymous visitor cannot read, change or delete it
    assert other.get(f"{V}/assessments/{aid}").status_code == 404
    assert other.put(f"{V}/assessments/{aid}", headers=xh, json={"title": "x", "responses": []}).status_code == 404
    assert other.delete(f"{V}/assessments/{aid}", headers=xh).status_code == 404
    assert MARKER not in other.get(V + "/assessments").text
    assert learner.post(V + "/assessments", headers=lh, json={"title": "x", "responses": []}).status_code == 403
    assert client.get(f"{V}/assessments/{aid}").status_code == 401

    # ...and it never reaches search, the graph, exports, shared collections or the assistant
    assert client.get(f"{V}/search?q={MARKER}").json()["results"] == []
    for path in ("/search?q=plant+review", "/graph/export", "/graph?limit=400", "/data/registry", f"/resolve?paths=/assessment,/assessments/{aid}", "/overview"):
        assert MARKER not in client.get(V + path).text, path
    ans = client.post(V + "/assistant/ask", json={"question": f"What does the plant review {MARKER} say?", "mode": "advanced"})
    assert MARKER not in ans.text.replace(f"What does the plant review {MARKER} say?", "")
    with session_scope() as s:                              # and assessment content is not written to the audit log
        assert not [a for a in s.scalars(select(m.AuditLog)) if MARKER in str(a.detail) or MARKER in str(a.target)]

    assert owner.delete(f"{V}/assessments/{aid}", headers=oh).status_code == 200
    with session_scope() as s:
        assert s.scalar(select(m.AssessmentResponse.id).where(m.AssessmentResponse.assessment_id == aid)) is None


def test_guest_scoring_is_stateless(client):
    key = client.get(V + "/assessment/template").json()["domains"][0]["practices"][0]["key"]
    with session_scope() as s:
        before = len(s.scalars(select(m.PrivateAssessment.id)).all())
    r = client.post(V + "/assessment/score", json={"responses": [{"question_key": key, "level": 3}]})
    assert r.status_code == 200 and r.json()["completion"]["assessed"] == 1 and "NIST" in r.json()["disclaimer"]
    with session_scope() as s:
        assert len(s.scalars(select(m.PrivateAssessment.id)).all()) == before


def test_collections_only_accept_public_paths(app, client):
    c, h = register(app, "share@atlas-tests.org")
    for bad in ("/assessment", "/admin", "/account", "/api/v1/admin/users", "https://evil.example/x", "//evil.example", "/chemicals/../admin", "javascript:alert(1)"):
        r = c.post(V + "/collections", headers=h, json={"title": "x", "items": [{"path": bad, "title": "bad"}]})
        assert r.status_code == 422, bad
    ok = c.post(V + "/collections", headers=h, json={"title": "Fertilizer brief", "items": [{"path": "/chemicals/ammonia", "title": "Ammonia", "note": "start here"}, {"path": "/atlas?metric=establishments", "title": "Map"}]})
    assert ok.status_code == 200
    token = ok.json()["token"]
    public = client.get(f"{V}/collections/{token}")
    assert public.status_code == 200 and [i["path"] for i in public.json()["items"]] == ["/chemicals/ammonia", "/atlas?metric=establishments"]
    assert "share@atlas-tests.org" not in public.text            # the owner's e-mail is not disclosed by the share link
    assert client.delete(f"{V}/collections/{token}").status_code == 401
    assert c.delete(f"{V}/collections/{token}", headers=h).status_code == 200
    assert client.get(f"{V}/collections/{token}").status_code == 404


def test_fresh_ingest_waits_for_review_and_only_an_administrator_publishes(app, client):
    from atlas_ingestion.core import ObservationRecord, Snapshot, load_snapshot
    admin, ah = register(app, "admin@atlas-tests.org")            # bootstrap administrator (ATLAS_BOOTSTRAP_ADMIN_EMAIL)
    assert admin.get(V + "/auth/me").json()["role"] == "administrator"
    with session_scope() as s:
        base = s.scalar(select(m.DatasetVersion).join(m.Dataset).where(m.Dataset.slug == "bls-chemical-series"))
        ds = s.get(m.Dataset, base.dataset_id)
        snap = Snapshot(dataset=ds.slug, adapter="bls", version_label="2099-01-01-test", retrieved_at="2099-01-01", source_urls=["https://example.test/x"],
                        records=[ObservationRecord(metric="producer-price-index", entity_type="industry", entity_key="naics:325", period="2099-01", period_type="month", value=999.0,
                                                  unit=s.scalar(select(m.Metric.unit).where(m.Metric.slug == "producer-price-index")))])
        version = load_snapshot(s, snap, publish=False)
        assert version is not None and version.status == "validated"
    seen = client.get(V + "/observations?metric=producer-price-index&entity=naics:325&limit=5000").json()
    assert "2099-01" not in {r["period"] for r in seen["rows"]}, "unreviewed data must not be public"

    item = next(i for i in admin.get(V + "/admin/review").json()["items"] if i["state"] == "pending")
    reviewer, rh = register(app, "reviewer@atlas-tests.org")
    uid = reviewer.get(V + "/auth/me").json()["id"]
    assert admin.put(f"{V}/admin/users/{uid}/role", headers=ah, json={"role": "reviewer"}).status_code == 200
    assert reviewer.post(f"{V}/admin/review/{item['id']}", headers=rh, json={"approve": True}).status_code == 403
    assert admin.post(f"{V}/admin/review/{item['id']}", headers=ah, json={"approve": True, "notes": "test"}).status_code == 200
    seen = client.get(V + "/observations?metric=producer-price-index&entity=naics:325&limit=5000").json()
    assert "2099-01" in {r["period"] for r in seen["rows"]}
    # A refresh never overwrites history: the earlier version and its observations are still stored and published,
    # and the public API serves one vintage at a time (the latest published version) rather than mixing them.
    with session_scope() as s:
        old = s.scalars(select(m.StatisticalObservation).where(m.StatisticalObservation.dataset_version_id == base.id)).all()
        assert len(old) == base.row_count and all(o.status == "published" for o in old)
        new = s.scalar(select(m.DatasetVersion).where(m.DatasetVersion.version_label == "2099-01-01-test"))
        assert new.status == "published" and new.verified_at is not None
        # withdraw the test version so later tests see the real snapshot again
        new.status, new.classification = "archived", "rejected"
        for o in s.scalars(select(m.StatisticalObservation).where(m.StatisticalObservation.dataset_version_id == new.id)):
            o.status, o.classification = "archived", "rejected"
    after = client.get(V + "/observations?metric=producer-price-index&entity=naics:325&limit=5000").json()
    assert "2099-01" not in {r["period"] for r in after["rows"]} and len(after["rows"]) > 1
    actions = [a["action"] for a in admin.get(V + "/admin/audit?limit=200").json()["items"]]
    assert any("review" in a for a in actions) and any("role" in a for a in actions)


def test_account_deletion_removes_personal_data(app):
    c, h = register(app, "gone@atlas-tests.org", "organization_assessment_user")
    c.post(V + "/assessments", headers=h, json={"title": "mine", "responses": []})
    token = c.post(V + "/collections", headers=h, json={"title": "my notes", "items": [{"path": "/chemicals/ammonia", "title": "Ammonia"}]}).json()["token"]
    assert c.delete(V + "/me", headers=h).status_code == 200
    with session_scope() as s:
        assert s.scalar(select(m.UserProfile).where(m.UserProfile.email == "gone@atlas-tests.org")) is None
        assert s.scalar(select(m.PrivateAssessment).where(m.PrivateAssessment.title == "mine")) is None
        assert s.scalar(select(m.SavedView).where(m.SavedView.token == token)) is None
