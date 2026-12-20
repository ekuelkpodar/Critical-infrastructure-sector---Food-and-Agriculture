"""`atlas` command line: migrations, seeding, ingestion, review and user administration."""
from __future__ import annotations

import json
from pathlib import Path

import typer
from sqlalchemy import select

from sector_core import models as m
from sector_core.db import session_scope
from sector_core.publication import ROLES, transition, utcnow
from sector_core.settings import REPO_ROOT, get_settings

app = typer.Typer(no_args_is_help=True, add_completion=False, help="Food and Agriculture Intelligence Atlas administration")


@app.command()
def migrate(revision: str = "head") -> None:
    """Apply database migrations."""
    from alembic import command
    from alembic.config import Config

    url = get_settings().database_url
    if url.startswith("sqlite:///"):
        Path(url[len("sqlite:///"):]).parent.mkdir(parents=True, exist_ok=True)
    cfg = Config(str(REPO_ROOT / "alembic.ini"))
    cfg.set_main_option("script_location", str(REPO_ROOT / "database" / "migrations"))
    command.upgrade(cfg, revision)
    typer.echo(f"Database at revision {revision}")


@app.command()
def seed(quiet: bool = False) -> None:
    """Load reference content and committed data snapshots (idempotent)."""
    from .seed import run_seed

    with session_scope() as s:
        report = run_seed(s)
    if not quiet:
        typer.echo(json.dumps({k: v for k, v in report.items() if k != "warnings"}, indent=2, default=str))
    for w in report["warnings"]:
        typer.echo(f"warning: {w}", err=True)
    typer.echo(f"Seed complete with {len(report['warnings'])} warning(s).")


ADAPTERS = ("cbp", "bls", "faostat-fertilizer", "faostat-production", "faostat-trade", "ers-food-dollar", "ers-farm-income",
            "ers-food-security", "ers-food-expenditure", "fns-snap", "openalex", "nass-census")


@app.command()
def ingest(adapter: str = typer.Argument(..., help=" | ".join(ADAPTERS)),
           load: bool = typer.Option(True, help="Load the new snapshot into the database as 'validated' and queue it for review")) -> None:
    """Download from an official source, write a snapshot file, and queue the new version for review."""
    from atlas_ingestion import bls, cbp, ers, faostat, fns, nass, openalex
    from atlas_ingestion.core import load_snapshot

    adapters = {"cbp": cbp.fetch, "bls": bls.fetch, "faostat-fertilizer": faostat.fetch, "faostat-production": faostat.fetch_production,
                "faostat-trade": faostat.fetch_trade, "ers-food-dollar": ers.fetch_food_dollar, "ers-farm-income": ers.fetch_farm_income,
                "ers-food-security": ers.fetch_food_security, "ers-food-expenditure": ers.fetch_food_expenditure, "fns-snap": fns.fetch,
                "openalex": openalex.fetch, "nass-census": nass.fetch}
    if adapter not in adapters:
        raise typer.BadParameter(f"unknown adapter; choose from {', '.join(adapters)}")
    try:
        snap = adapters[adapter]()
    except nass.MissingCredential as exc:
        typer.echo(str(exc), err=True)
        raise typer.Exit(2)
    path = snap.write()
    typer.echo(f"Snapshot written: {path.relative_to(REPO_ROOT)} ({len(snap.records)} observations)")
    for n in snap.notes:
        typer.echo(f"note: {n}")
    if load and snap.records:
        with session_scope() as s:
            v = load_snapshot(s, snap, publish=False, snapshot_path=path)
            typer.echo("Version already loaded." if v is None else f"Loaded as dataset version {v.id} (validated; awaiting review - not public).")
    elif load:
        typer.echo("This snapshot carries reference data rather than observations; run `atlas seed` to apply it.")


review_app = typer.Typer(help="Review queue for ingested dataset versions")
app.add_typer(review_app, name="review")


@review_app.command("list")
def review_list() -> None:
    with session_scope() as s:
        for item in s.scalars(select(m.ReviewItem).order_by(m.ReviewItem.id)):
            typer.echo(f"{item.id}\t{item.state}\t{item.item_type}:{item.item_ref}\t{item.title}")


def decide_review(s, item_id: int, approve: bool, actor_id: int | None, actor_role: str, notes: str | None) -> m.ReviewItem:
    item = s.get(m.ReviewItem, item_id)
    if item is None or item.state != "pending":
        raise ValueError("no pending review item with that id")
    if item.item_type == "dataset_version":
        version = s.get(m.DatasetVersion, int(item.item_ref))
        obs = list(s.scalars(select(m.StatisticalObservation).where(m.StatisticalObservation.dataset_version_id == version.id)))
        if approve:
            for target in ("reviewed", "approved", "published"):
                transition(version, target, actor_role)
            version.verified_at = utcnow().date()
            for o in obs:
                o.status, o.verification_status = "published", "verified"
        else:
            version.classification = "rejected"
            version.status = "archived"
            for o in obs:
                o.classification, o.status = "rejected", "archived"
    item.state, item.decided_at, item.decided_by, item.notes = ("approved" if approve else "rejected"), utcnow(), actor_id, notes
    s.add(m.AuditLog(actor_id=actor_id, actor_role=actor_role, action="review.approve" if approve else "review.reject",
                     target=f"{item.item_type}:{item.item_ref}", detail={"notes": notes}))
    return item


@review_app.command("approve")
def review_approve(item_id: int, notes: str = "") -> None:
    with session_scope() as s:
        decide_review(s, item_id, True, None, "administrator", notes or "approved from CLI")
    typer.echo("Approved and published.")


@review_app.command("reject")
def review_reject(item_id: int, notes: str = "") -> None:
    with session_scope() as s:
        decide_review(s, item_id, False, None, "administrator", notes or "rejected from CLI")
    typer.echo("Rejected; the version will never be public.")


@app.command("set-role")
def set_role(email: str, role: str) -> None:
    """Assign a role to an existing account."""
    if role not in ROLES or role == "public":
        raise typer.BadParameter(f"role must be one of {', '.join(r for r in ROLES if r != 'public')}")
    with session_scope() as s:
        user = s.scalar(select(m.UserProfile).where(m.UserProfile.email == email.lower()))
        if user is None:
            raise typer.BadParameter("no such user")
        user.role = role
        s.add(m.AuditLog(action="user.set_role", target=f"user:{user.id}", detail={"role": role, "via": "cli"}))
    typer.echo(f"{email} is now {role}")


@app.command()
def serve(host: str = "127.0.0.1", port: int = 8000, reload: bool = False) -> None:
    """Run the API server."""
    import uvicorn

    # The app writes its own structured request log (path only); uvicorn's access log would also record query strings.
    uvicorn.run("atlas_api.main:app", host=host, port=port, reload=reload, access_log=False)


if __name__ == "__main__":
    app()
