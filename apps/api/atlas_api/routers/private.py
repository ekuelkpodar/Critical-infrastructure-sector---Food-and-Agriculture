"""Authenticated endpoints: accounts, private assessments, shareable collections, bookmarks and administration.

Private assessment data is read and written only here, always filtered by the owner's user id on the server.
It is never added to the search index, the knowledge graph, exports, share links or the assistant's retrieval.
"""
from __future__ import annotations

import re
import secrets
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import delete, func, select

from atlas_analytics.assessment import score
from sector_core import models as m
from sector_core.disclosure import public_filter
from sector_core.publication import ROLES, has_role, utcnow
from sector_core.settings import get_settings

from ..cli import decide_review
from ..deps import (
    COOKIE,
    Db,
    Principal,
    User,
    Who,
    audit,
    create_session,
    hash_password,
    require_role,
    strict_limit,
    verify_password,
)

router = APIRouter()
SELF_SERVICE_ROLES = ("registered_learner", "organization_assessment_user")


# ----------------------------------------------------------------------------- accounts
class Register(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=10, max_length=200)
    display_name: str | None = Field(None, max_length=80)
    purpose: str = Field("registered_learner", pattern="^(registered_learner|organization_assessment_user)$")


class Login(BaseModel):
    email: EmailStr
    password: str = Field(..., max_length=200)


def _me(who) -> dict:
    if who.user is None:
        return {"authenticated": False, "role": "public"}
    u = who.user
    return {"authenticated": True, "id": u.id, "email": u.email, "display_name": u.display_name, "role": u.role, "csrf_token": who.session.csrf_token if who.session else None}


def _set_cookie(response: Response, token: str) -> None:
    s = get_settings()
    response.set_cookie(COOKIE, token, max_age=s.session_ttl_hours * 3600, httponly=True, samesite="lax", secure=s.cookie_secure, path="/")


@router.post("/auth/register", tags=["account"], dependencies=[Depends(strict_limit("auth"))])
def register(req: Register, db: Db, response: Response) -> dict:
    email = req.email.lower()
    if db.scalar(select(m.UserProfile).where(m.UserProfile.email == email)) is not None:
        raise HTTPException(409, "An account with this e-mail already exists")
    s = get_settings()
    role = req.purpose
    if s.bootstrap_admin_email and email == s.bootstrap_admin_email.lower() and not db.scalar(select(func.count()).select_from(m.UserProfile).where(m.UserProfile.role == "administrator")):
        role = "administrator"
    user = m.UserProfile(email=email, display_name=(req.display_name or "").strip() or None, password_hash=hash_password(req.password), role=role)
    db.add(user)
    db.flush()
    token, csrf = create_session(db, user)
    audit(db, None, "user.register", f"user:{user.id}", role=role)
    db.commit()
    _set_cookie(response, token)
    return {"authenticated": True, "id": user.id, "email": user.email, "display_name": user.display_name, "role": user.role, "csrf_token": csrf}


@router.post("/auth/login", tags=["account"], dependencies=[Depends(strict_limit("auth"))])
def login(req: Login, db: Db, response: Response) -> dict:
    user = db.scalar(select(m.UserProfile).where(m.UserProfile.email == req.email.lower()))
    # Verify against a dummy hash when the account is unknown so timing does not reveal which e-mails exist.
    ok = verify_password(req.password, user.password_hash if user else "scrypt$14$8$1$00$00")
    if user is None or not ok or not user.is_active:
        audit(db, None, "user.login_failed")
        db.commit()
        raise HTTPException(401, "Incorrect e-mail or password")
    token, csrf = create_session(db, user)
    audit(db, None, "user.login", f"user:{user.id}")
    db.commit()
    _set_cookie(response, token)
    return {"authenticated": True, "id": user.id, "email": user.email, "display_name": user.display_name, "role": user.role, "csrf_token": csrf}


@router.post("/auth/logout", tags=["account"])
def logout(who: Who, db: Db, response: Response) -> dict:
    if who.session is not None:
        db.delete(who.session)
        db.commit()
    response.delete_cookie(COOKIE, path="/")
    return {"authenticated": False}


@router.get("/auth/me", tags=["account"])
def me(who: Who) -> dict:
    return _me(who)


@router.delete("/me", tags=["account"])
def delete_account(who: User, db: Db, response: Response) -> dict:
    """Delete the account and everything owned by it (assessments, collections, bookmarks, sessions)."""
    uid = who.id
    db.execute(delete(m.SavedView).where(m.SavedView.user_id == uid))   # published collections carry the user's own notes
    db.delete(who.user)
    audit(db, None, "user.delete", f"user:{uid}")
    db.commit()
    response.delete_cookie(COOKIE, path="/")
    return {"deleted": True}


# ----------------------------------------------------------------------------- assessment
def _template(db) -> m.AssessmentTemplate:
    t = db.scalar(select(m.AssessmentTemplate).where(public_filter(m.AssessmentTemplate)).order_by(m.AssessmentTemplate.id.desc()))
    if t is None:
        raise HTTPException(503, "No assessment template is loaded")
    return t


def _scale(details: dict) -> list[dict]:
    out = []
    for row in details.get("scale") or []:
        lvl, name, desc = [x.strip() for x in row.split("::")]
        out.append({"level": int(lvl), "name": name, "description": desc})
    return out


@router.get("/assessment/template", tags=["assessment"])
def assessment_template(db: Db) -> dict:
    t = _template(db)
    return {"slug": t.slug, "name": t.name, "summary": t.summary, "disclaimer": t.details.get("disclaimer"), "scale": _scale(t.details),
            "domains": t.details.get("domains") or []}


class ResponseIn(BaseModel):
    question_key: str = Field(..., max_length=120)
    level: int = Field(0, ge=0, le=5)
    evidence_checked: bool = False
    note: str | None = Field(None, max_length=500)


class ScoreRequest(BaseModel):
    responses: list[ResponseIn] = Field(default_factory=list, max_length=200)


@router.post("/assessment/score", tags=["assessment"], dependencies=[Depends(strict_limit("score", 60))])
def assessment_score(req: ScoreRequest, db: Db) -> dict:
    """Stateless scoring for guest mode. The request body is not stored and not logged."""
    t = _template(db)
    return score(t.details, {r.question_key: r.model_dump() for r in req.responses})


def _require_assessor(who: User) -> User:
    if not (who.role == "organization_assessment_user" or has_role(who.role, "reviewer")):
        raise HTTPException(403, "Saving assessments requires an organization assessment account")
    return who


def _owned(db, who, assessment_id: int) -> m.PrivateAssessment:
    # Ownership is enforced in the query itself: another user's id simply does not exist for this caller.
    a = db.scalar(select(m.PrivateAssessment).where(m.PrivateAssessment.id == assessment_id, m.PrivateAssessment.user_id == who.id))
    if a is None:
        raise HTTPException(404, "Not found")
    return a


def _assessment_out(db, a: m.PrivateAssessment, with_report: bool = True) -> dict:
    responses = {r.question_key: {"question_key": r.question_key, "level": r.level, "evidence_checked": r.evidence_checked, "note": r.note} for r in a.responses}
    out: dict[str, Any] = {"id": a.id, "title": a.title, "template": a.template_slug, "classification": a.classification,
                           "created_at": a.created_at.isoformat(), "updated_at": a.updated_at.isoformat(), "responses": list(responses.values())}
    if with_report:
        out["report"] = score(_template(db).details, responses)
    return out


class AssessmentIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)
    responses: list[ResponseIn] = Field(default_factory=list, max_length=200)


@router.get("/assessments", tags=["assessment"])
def my_assessments(who: User, db: Db) -> dict:
    _require_assessor(who)
    rows = db.scalars(select(m.PrivateAssessment).where(m.PrivateAssessment.user_id == who.id).order_by(m.PrivateAssessment.updated_at.desc()))
    return {"items": [{"id": a.id, "title": a.title, "updated_at": a.updated_at.isoformat(),
                       "overall": _assessment_out(db, a)["report"]["overall"], "percent_assessed": _assessment_out(db, a)["report"]["completion"]["percent_assessed"]} for a in rows]}


def _apply(db, a: m.PrivateAssessment, req: AssessmentIn) -> None:
    valid = {p["key"]: d["key"] for d in _template(db).details["domains"] for p in d["practices"]}
    a.title = req.title.strip()
    a.updated_at = utcnow()
    a.responses.clear()
    db.flush()
    for r in req.responses:
        if r.question_key in valid:
            a.responses.append(m.AssessmentResponse(domain=valid[r.question_key], question_key=r.question_key, level=r.level,
                                                    evidence_checked=r.evidence_checked, note=(r.note or "").strip() or None))


@router.post("/assessments", tags=["assessment"])
def create_assessment(req: AssessmentIn, who: User, db: Db) -> dict:
    _require_assessor(who)
    if (db.scalar(select(func.count()).select_from(m.PrivateAssessment).where(m.PrivateAssessment.user_id == who.id)) or 0) >= 50:
        raise HTTPException(409, "Assessment limit reached; delete one first")
    a = m.PrivateAssessment(user_id=who.id, template_slug=_template(db).slug, title=req.title.strip())
    db.add(a)
    db.flush()
    _apply(db, a, req)
    audit(db, who, "assessment.create", f"assessment:{a.id}")  # the audit record never contains responses
    db.commit()
    return _assessment_out(db, a)


@router.get("/assessments/{assessment_id}", tags=["assessment"])
def get_assessment(assessment_id: int, who: User, db: Db) -> dict:
    return _assessment_out(db, _owned(db, who, assessment_id))


@router.put("/assessments/{assessment_id}", tags=["assessment"])
def update_assessment(assessment_id: int, req: AssessmentIn, who: User, db: Db) -> dict:
    a = _owned(db, who, assessment_id)
    _apply(db, a, req)
    audit(db, who, "assessment.update", f"assessment:{a.id}")
    db.commit()
    return _assessment_out(db, a)


@router.delete("/assessments/{assessment_id}", tags=["assessment"])
def delete_assessment(assessment_id: int, who: User, db: Db) -> dict:
    a = _owned(db, who, assessment_id)
    db.delete(a)
    audit(db, who, "assessment.delete", f"assessment:{assessment_id}")
    db.commit()
    return {"deleted": True}


# ----------------------------------------------------------------------------- shareable public collections
# Only public application routes can be placed in a collection. Private areas are excluded by construction.
_PUBLIC_PATH = re.compile(
    r"^/(overview|ecosystem|industries|crops|livestock|inputs|journeys|food-dollar|food-security|food-safety|segments|facilities|atlas|organizations|supply-chain|statistics|trade|economy|"
    r"cross-sector|graph|technology|cyber|cyber-defense|physical-security|environment|incidents|regulations|emergency|resilience|"
    r"simulation|research|emerging-tech|academy|data)(/[A-Za-z0-9\-]+)*(\?[A-Za-z0-9\-_=&%:.,+]*)?$")


def is_public_path(path: str) -> bool:
    return bool(_PUBLIC_PATH.match(path)) and len(path) <= 400


class CollectionItem(BaseModel):
    path: str = Field(..., max_length=400)
    title: str = Field(..., min_length=1, max_length=200)
    note: str | None = Field(None, max_length=300)


class CollectionIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)
    description: str | None = Field(None, max_length=500)
    items: list[CollectionItem] = Field(..., min_length=1, max_length=40)


@router.post("/collections", tags=["sharing"], dependencies=[Depends(strict_limit("share", 20))])
def create_collection(req: CollectionIn, who: User, db: Db) -> dict:
    bad = [i.path for i in req.items if not is_public_path(i.path)]
    if bad:
        raise HTTPException(422, f"These paths cannot be shared publicly: {', '.join(bad[:5])}")
    token = secrets.token_urlsafe(12)
    db.add(m.SavedView(token=token, user_id=who.id, title=req.title.strip(), description=(req.description or "").strip() or None,
                       items=[i.model_dump() for i in req.items]))
    audit(db, who, "collection.create", f"collection:{token}", items=len(req.items))
    db.commit()
    return {"token": token, "path": f"/collections/{token}"}


@router.get("/collections/mine", tags=["sharing"])
def my_collections(who: User, db: Db) -> dict:
    rows = db.scalars(select(m.SavedView).where(m.SavedView.user_id == who.id).order_by(m.SavedView.id.desc()))
    return {"items": [{"token": v.token, "title": v.title, "items": len(v.items), "created_at": v.created_at.isoformat()} for v in rows]}


@router.get("/collections/{token}", tags=["sharing"])
def get_collection(token: str, db: Db) -> dict:
    v = db.scalar(select(m.SavedView).where(m.SavedView.token == token))
    if v is None:
        raise HTTPException(404, "Not found")
    return {"token": v.token, "title": v.title, "description": v.description, "created_at": v.created_at.isoformat(),
            "items": [i for i in v.items if is_public_path(i.get("path", ""))]}


@router.delete("/collections/{token}", tags=["sharing"])
def delete_collection(token: str, who: User, db: Db) -> dict:
    n = db.execute(delete(m.SavedView).where(m.SavedView.token == token, m.SavedView.user_id == who.id)).rowcount
    if n:
        audit(db, who, "collection.delete", f"collection:{token}")
    db.commit()
    if not n:
        raise HTTPException(404, "Not found")
    return {"deleted": True}


# ----------------------------------------------------------------------------- administration
@router.get("/admin/review", tags=["administration"])
def review_queue(db: Db, who: Principal = Depends(require_role("reviewer"))) -> dict:
    items = []
    for it in db.scalars(select(m.ReviewItem).order_by(m.ReviewItem.state.desc(), m.ReviewItem.id.desc()).limit(100)):
        quality = None
        if it.item_type == "dataset_version":
            v = db.get(m.DatasetVersion, int(it.item_ref))
            quality = v.quality_report if v else None
        items.append({"id": it.id, "type": it.item_type, "ref": it.item_ref, "title": it.title, "state": it.state,
                      "submitted_at": it.submitted_at.isoformat(), "decided_at": it.decided_at.isoformat() if it.decided_at else None,
                      "notes": it.notes, "quality": quality})
    return {"items": items, "can_publish": has_role(who.role, "administrator")}


class Decision(BaseModel):
    approve: bool
    notes: str | None = Field(None, max_length=1000)


@router.post("/admin/review/{item_id}", tags=["administration"])
def decide(item_id: int, req: Decision, db: Db, who: Principal = Depends(require_role("reviewer"))) -> dict:
    # Publication is an administrator action; reviewers may reject but not publish.
    if req.approve and not has_role(who.role, "administrator"):
        raise HTTPException(403, "Only an administrator can approve for publication")
    try:
        item = decide_review(db, item_id, req.approve, who.id, who.role, req.notes)
    except ValueError as exc:
        raise HTTPException(404, str(exc))
    db.commit()
    return {"id": item.id, "state": item.state}


@router.get("/admin/audit", tags=["administration"])
def audit_log(db: Db, who: Principal = Depends(require_role("administrator")), limit: int = 100) -> dict:
    rows = db.scalars(select(m.AuditLog).order_by(m.AuditLog.id.desc()).limit(min(limit, 500)))
    return {"items": [{"id": a.id, "at": a.at.isoformat(), "actor_id": a.actor_id, "actor_role": a.actor_role, "action": a.action, "target": a.target, "detail": a.detail} for a in rows]}


@router.get("/admin/users", tags=["administration"])
def users(db: Db, who: Principal = Depends(require_role("administrator"))) -> dict:
    return {"roles": [r for r in ROLES if r != "public"],
            "items": [{"id": u.id, "email": u.email, "display_name": u.display_name, "role": u.role, "created_at": u.created_at.isoformat()}
                      for u in db.scalars(select(m.UserProfile).order_by(m.UserProfile.id))]}


class RoleChange(BaseModel):
    role: str


@router.put("/admin/users/{user_id}/role", tags=["administration"])
def change_role(user_id: int, req: RoleChange, db: Db, who: Principal = Depends(require_role("administrator"))) -> dict:
    if req.role not in ROLES or req.role == "public":
        raise HTTPException(422, "Unknown role")
    u = db.get(m.UserProfile, user_id)
    if u is None:
        raise HTTPException(404, "Not found")
    if u.id == who.id and req.role != "administrator":
        raise HTTPException(409, "Administrators cannot demote themselves")
    u.role = req.role
    audit(db, who, "user.set_role", f"user:{u.id}", role=req.role)
    db.commit()
    return {"id": u.id, "role": u.role}
