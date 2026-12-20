"""Build the knowledge graph from published reference content.

The graph is *derived*: it is rebuilt from the relational content on every seed, so a relationship can
never exist in the graph without a record (and provenance) behind it. Only sector-, industry- and
concept-level entities become nodes; there are no nodes for real facilities or locations below state.
"""
from __future__ import annotations

from datetime import date

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from sector_core import models as m
from sector_core.registry import CONTENT_TYPES, parse_related
from sector_core.sectors import SECTOR_CONFIGS


def build_graph(session: Session) -> dict:
    session.execute(delete(m.KnowledgeGraphEdge))
    session.execute(delete(m.KnowledgeGraphNode))
    session.flush()
    nodes: dict[str, m.KnowledgeGraphNode] = {}
    edges: dict[tuple[str, str, str], m.KnowledgeGraphEdge] = {}
    dangling: list[str] = []
    sources = {s.slug: s for s in session.scalars(select(m.Source))}
    chem_sector = session.scalar(select(m.Sector).where(m.Sector.is_primary.is_(True)))
    sid = chem_sector.id if chem_sector else None

    def node(key: str, type_: str, label: str, summary: str | None, route: str | None, classification: str = "public_educational") -> None:
        nodes[key] = m.KnowledgeGraphNode(key=key, type=type_, label=label[:300], summary=summary, route=route,
                                          status="published", classification=classification, sector_id=sid)

    pending: list[dict] = []

    def edge(src: str, dst: str, rel: str, evidence: str, *, confidence: str = "medium", source_slug: str | None = None,
             verification: str = "editorial", review: date | None = None) -> None:
        pending.append(dict(src=src, dst=dst, rel=rel, evidence=evidence, confidence=confidence, source_slug=source_slug,
                            verification=verification, review=review))

    for s in session.scalars(select(m.Sector)):
        node(f"sector:{s.slug}", "CriticalInfrastructureSector", f"{s.name} Sector", s.description,
             "/overview" if s.is_primary else f"/cross-sector?sector={s.slug}")
    industry_codes = {i.code for i in session.scalars(select(m.Industry))}
    for ind in session.scalars(select(m.Industry)):
        node(f"industry:{ind.code}", "Industry" if ind.level <= 3 else "IndustrySubsector", f"{ind.code} {ind.title}", ind.description, f"/industries/{ind.code}",
             "public_statistical")
        if ind.parent_code:
            edge(f"industry:{ind.code}", f"industry:{ind.parent_code}", "BELONGS_TO", f"{ind.classification_system} hierarchy: {ind.code} is part of {ind.parent_code}.",
                 confidence="high", source_slug="census-naics", verification="structural")
        elif chem_sector:
            cfg = SECTOR_CONFIGS.get(chem_sector.slug)
            edge(f"industry:{ind.code}", f"sector:{chem_sector.slug}", "BELONGS_TO",
                 f"NAICS {ind.code} ({ind.title}) is part of the statistical footprint of the {chem_sector.name} Sector; "
                 "the sector also includes activities classified elsewhere.",
                 confidence="high", source_slug=cfg.profile_source if cfg else "cisa-sectors", verification="structural")

    used_sources: set[str] = set()
    for ct in CONTENT_TYPES.values():
        for rec in session.scalars(select(ct.model).where(ct.model.status == "published")):
            key = f"{ct.prefix}:{rec.slug}"
            ntype = ct.node_type
            if ct.table == "regulatory_documents" and rec.doc_type in ("voluntary_standard", "guidance"):
                ntype = "Standard"
            node(key, ntype, rec.name, rec.summary, ct.route_for(rec), rec.classification)
            first_source = (rec.source_refs or [None])[0]
            for entry in rec.related or []:
                rel, target = parse_related(str(entry))
                edge(key, target, rel, f"Editorial cross-reference recorded on the {ct.label.lower()} record “{rec.name}”.",
                     source_slug=first_source, review=rec.last_verified)
            for slug in rec.source_refs or []:
                if slug in sources and slug not in ("applied-insight-editorial", "applied-insight-synthetic"):
                    used_sources.add(slug)
                    edge(key, f"source:{slug}", "DOCUMENTED_IN", f"“{rec.name}” cites {sources[slug].name}.", confidence="high",
                         source_slug=slug, verification="structural", review=rec.last_verified)
            d = rec.details or {}
            if ct.table == "chemicals":
                for fam in rec.families or []:
                    edge(key, f"family:{fam}", "CLASSIFIED_AS", f"{rec.name} is listed in this chemical family in the encyclopedia.", confidence="high", source_slug=first_source, verification="structural", review=rec.last_verified)
                for code in d.get("industries") or []:
                    edge(key, f"industry:{code}", "USED_IN", f"{rec.name} is associated with NAICS {code} in the encyclopedia record.", source_slug=first_source, review=rec.last_verified)
            elif ct.table == "segments":
                # Codes outside this sector's taxonomy (for example wholesale or retail NAICS used only for statistics)
                # have no industry node, so they are linked from the segment page rather than the graph.
                for code in [c for c in (rec.extra or {}).get("naics") or [] if c in industry_codes]:
                    edge(key, f"industry:{code}", "CLASSIFIED_AS", f"The {rec.name} profile corresponds to NAICS {code}.", confidence="high", source_slug="census-naics", verification="structural")
            elif ct.table == "facility_types":
                for reg in d.get("regulations") or []:
                    edge(key, f"regulation:{reg}", "REGULATED_BY", f"Listed as generally relevant to {rec.name.lower()}; applicability depends on site-specific facts.", source_slug=first_source, review=rec.last_verified)
            elif ct.table == "security_controls":
                for th in d.get("threats_addressed") or []:
                    edge(f"threat:{th}", key, "MITIGATED_BY", "The control record lists this threat category among those it addresses.", source_slug=first_source, review=rec.last_verified)
            elif ct.table == "organizations":
                parent = (rec.extra or {}).get("parent")
                if parent:
                    edge(key, f"org:{parent}", "BELONGS_TO", "Parent organisation as recorded in the organisation profile.", confidence="high", source_slug=first_source, verification="structural")

    for slug in sorted(used_sources):
        s = sources[slug]
        node(f"source:{slug}", "Source", s.name, f"{s.publisher or ''}. {s.notes or ''}".strip(), f"/data?source={slug}")
    for ds in session.scalars(select(m.Dataset)):
        node(f"dataset:{ds.slug}", "Dataset", ds.name, ds.description, f"/data?dataset={ds.slug}", "public_statistical")
        if f"source:{ds.source.slug}" not in nodes:
            node(f"source:{ds.source.slug}", "Source", ds.source.name, ds.source.publisher, f"/data?source={ds.source.slug}")
        edge(f"dataset:{ds.slug}", f"source:{ds.source.slug}", "REPORTED_BY", "Dataset registry entry.", confidence="high", source_slug=ds.source.slug, verification="structural")

    for rel in session.scalars(select(m.IndustryRelationship).where(m.IndustryRelationship.kind == "cross_sector")):
        edge(rel.from_key, rel.to_key, rel.rel_type, f"{rel.exchanged}. {rel.description or ''}".strip(),
             confidence=rel.confidence, source_slug=(rel.source_refs or [None])[0], verification=rel.evidence_status)

    session.add_all(nodes.values())
    session.flush()
    for p in pending:
        if p["src"] not in nodes or p["dst"] not in nodes:
            dangling.append(f"{p['src']} -{p['rel']}-> {p['dst']}")
            continue
        k = (p["src"], p["dst"], p["rel"])
        if k in edges or p["src"] == p["dst"]:
            continue
        src = sources.get(p["source_slug"] or "")
        edges[k] = m.KnowledgeGraphEdge(
            source_key=p["src"], target_key=p["dst"], rel_type=p["rel"], source_slug=p["source_slug"],
            citation_url=(src.url or None) if src else None, evidence=p["evidence"], confidence=p["confidence"],
            review_date=p["review"], verification_status=p["verification"], status="published",
            classification="public_educational")
    session.add_all(edges.values())
    session.flush()
    return {"nodes": len(nodes), "edges": len(edges), "dangling": dangling}
