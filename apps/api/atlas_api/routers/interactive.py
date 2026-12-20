"""Public interactive endpoints: simulations and the assistant. Stateless apart from a run log of parameters."""
from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, ValidationError
from sqlalchemy import select

from atlas_research import assistant as assistant_mod
from atlas_simulation.models import MODELS, parameter_schema, run_model, sensitivity
from sector_core import models as m
from sector_core.disclosure import public_filter

from ..deps import Db, strict_limit

router = APIRouter()


@router.get("/simulations", tags=["simulation"])
def simulations(db: Db) -> dict:
    out = []
    for rec in db.scalars(select(m.SimulationModel).where(public_filter(m.SimulationModel)).order_by(m.SimulationModel.id)):
        if rec.slug in MODELS:
            out.append({"slug": rec.slug, "name": rec.name, "category": rec.category, "summary": rec.summary, "details": rec.details,
                        "classification": rec.classification, "parameters": parameter_schema(rec.slug)})
    return {"models": out,
            "notice": "All simulations are synthetic and illustrative. They run on fictional systems with abstract units and make no statement about any real facility, company or supply chain.",
            "methods_available": ["Monte Carlo simulation", "System dynamics", "Network science / graph analysis", "Discrete-event simulation", "Sensitivity analysis", "Scenario comparison"],
            "methods_planned": ["Agent-based modeling", "Time-series forecasting", "Optimization of defensive and recovery resources"]}


class RunRequest(BaseModel):
    params: dict[str, Any] = Field(default_factory=dict)
    seed: int = Field(42, ge=0, le=2**31 - 1)


@router.post("/simulations/{slug}/run", tags=["simulation"], dependencies=[Depends(strict_limit("sim", 40))])
def simulate(slug: str, req: RunRequest, db: Db) -> dict:
    if slug not in MODELS:
        raise HTTPException(404, "Unknown model")
    try:
        result = run_model(slug, req.params, req.seed)
    except ValidationError as exc:
        raise HTTPException(422, [{"field": ".".join(str(x) for x in e["loc"]), "message": e["msg"]} for e in exc.errors()])
    db.add(m.SimulationRun(model_slug=slug, params=result["params"], seed=req.seed, summary={"headline": result["headline"]}))
    db.commit()
    return result


@router.post("/simulations/{slug}/sensitivity", tags=["simulation"], dependencies=[Depends(strict_limit("sens", 10))])
def simulate_sensitivity(slug: str, req: RunRequest) -> dict:
    if slug not in MODELS:
        raise HTTPException(404, "Unknown model")
    try:
        return sensitivity(slug, req.params, req.seed)
    except ValidationError as exc:
        raise HTTPException(422, [{"field": ".".join(str(x) for x in e["loc"]), "message": e["msg"]} for e in exc.errors()])


class AskRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=assistant_mod.MAX_QUESTION)
    mode: str = Field("beginner", pattern="^(beginner|advanced)$")


@router.get("/assistant/status", tags=["assistant"])
def assistant_status() -> dict:
    gen = assistant_mod.generative_available()
    return {"mode": "generative" if gen else "extractive", "generative": gen,
            "description": ("Answers are written by an AI model from retrieved Atlas passages and cite them." if gen else
                            "No AI model is configured. The assistant retrieves and shows the most relevant Atlas passages with their sources."),
            "examples": ["What is the chemical sector?", "How does the fertilizer industry support agriculture?", "What is the difference between IT and OT?",
                         "What is process safety management?", "How can chemical companies improve cybersecurity?", "What is the role of industrial gases?",
                         "How does chemical manufacturing relate to water treatment?", "What regulations should an organization investigate?"]}


@router.post("/assistant/ask", tags=["assistant"], dependencies=[Depends(strict_limit("ask", 12))])
def ask(req: AskRequest, db: Db) -> dict:
    return assistant_mod.answer(db, req.question, req.mode)
