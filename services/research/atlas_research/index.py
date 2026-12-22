"""In-process search index over published public content (TF-IDF with field boosts).

This is ranked keyword search. Embedding-based semantic search (pgvector) is an optional later addition;
nothing here requires an external service. Only records that pass the public disclosure filter are indexed,
so private assessments and unreviewed data can never be retrieved by search or by the assistant.
"""
from __future__ import annotations

import math
import re
from collections import Counter, defaultdict
from dataclasses import dataclass, field

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from sector_core import models as m
from sector_core.disclosure import public_filter
from sector_core.registry import CONTENT_TYPES

_TOKEN = re.compile(r"[a-z0-9][a-z0-9\-\+]*")
_STOP = frozenset("a an and are as at be by for from has have how in is it its of on or that the this to was what when where which who why with can does do i my we you your about into than then there these those their".split())
# Light query expansion so beginners find things by common abbreviations and synonyms.
_SYNONYMS = {"ot": ["operational", "technology"], "it": ["enterprise", "information", "technology"], "ics": ["industrial", "control", "systems"],
             "psm": ["process", "safety", "management"], "rmp": ["risk", "management", "program"], "mfa": ["multifactor", "authentication"],
             "npk": ["nitrogen", "phosphorus", "potassium"], "plastics": ["polymers", "resins"], "fertiliser": ["fertilizer"],
             "fertilisers": ["fertilizers"], "cyber": ["cybersecurity"], "regs": ["regulations"], "naics": ["industry", "classification"],
             "fsma": ["food", "safety", "modernization"], "haccp": ["hazard", "analysis", "critical", "control"], "snap": ["nutrition", "assistance"],
             "hpai": ["avian", "influenza"], "bird": ["avian", "poultry"], "flu": ["influenza"], "cea": ["controlled", "environment", "agriculture"],
             "ag": ["agriculture", "agricultural"], "usda": ["agriculture"], "fda": ["food", "drug"], "farm": ["farms", "agriculture"]}


def tokenize(text: str) -> list[str]:
    out = []
    for t in _TOKEN.findall(text.lower()):
        if t in _STOP or len(t) < 2:
            continue
        out.append(t)
        if len(t) > 4 and t.endswith("s") and not t.endswith("ss"):
            out.append(t[:-1])  # crude singularisation keeps "fertilizers" ~ "fertilizer"
    return out


@dataclass
class Doc:
    key: str
    type: str
    type_label: str
    title: str
    summary: str
    route: str
    body: str
    sources: list[str] = field(default_factory=list)
    passages: list[tuple[str, str]] = field(default_factory=list)  # (heading, text)


def _flatten(details: dict) -> list[tuple[str, str]]:
    out = []
    for k, v in (details or {}).items():
        if isinstance(v, str):
            out.append((k.replace("_", " ").capitalize(), v))
        elif isinstance(v, list) and all(isinstance(x, str) for x in v):
            out.append((k.replace("_", " ").capitalize(), "; ".join(v)))
    return out


def collect_documents(session: Session) -> list[Doc]:
    docs: list[Doc] = []
    for ct in CONTENT_TYPES.values():
        if ct.table in ("assessment_templates",):
            continue
        for rec in session.scalars(select(ct.model).where(public_filter(ct.model))):
            passages = _flatten(rec.details)
            extra = ""
            if ct.table == "chemicals":
                extra = " ".join(filter(None, [rec.cas, rec.molecular_formula, rec.iupac_name, " ".join(rec.synonyms or [])]))
            elif ct.table == "commodities":
                extra = rec.scientific_name or ""
            elif ct.table == "food_journeys":
                passages.extend((st.get("title", ""), st.get("description", "")) for st in (rec.extra or {}).get("stages") or [])
            elif ct.table == "regulatory_documents":
                passages.insert(0, ("Current status", rec.legal_status or ""))
                extra = f"{rec.issuing_authority or ''} {rec.doc_type or ''}"
            elif ct.table == "incidents":
                passages.extend(("Lesson", l.lesson) for l in rec.lessons)
            elif ct.table == "learning_courses":
                for mod in rec.modules:
                    passages.append((mod.title, " ".join(mod.body or [])))
            body = " ".join(p[1] for p in passages)
            docs.append(Doc(key=f"{ct.prefix}:{rec.slug}", type=ct.table, type_label=ct.label, title=rec.name, summary=rec.summary or "",
                            route=ct.route_for(rec), body=f"{rec.category or ''} {extra} {body}", sources=list(rec.source_refs or []), passages=passages))
    for ind in session.scalars(select(m.Industry)):
        docs.append(Doc(key=f"industry:{ind.code}", type="industries", type_label="Industry (NAICS)", title=f"{ind.code} {ind.title}",
                        summary=ind.description or "", route=f"/industries/{ind.code}", body=" ".join(ind.examples or []), sources=["census-naics"],
                        passages=[("Description", ind.description or ""), ("Examples", "; ".join(ind.examples or []))]))
    for mt in session.scalars(select(m.Metric)):
        docs.append(Doc(key=f"metric:{mt.slug}", type="metrics", type_label="Statistic", title=mt.name, summary=mt.definition,
                        route=f"/statistics?metric={mt.slug}", body=f"{mt.methodology or ''} {mt.limitations or ''} {mt.domain}",
                        passages=[("Definition", mt.definition), ("Limitations", mt.limitations or "")]))
    for ds in session.scalars(select(m.Dataset)):
        docs.append(Doc(key=f"dataset:{ds.slug}", type="datasets", type_label="Dataset", title=ds.name, summary=ds.description or "",
                        route=f"/data?dataset={ds.slug}", body=f"{ds.methodology or ''} {ds.limitations or ''} {ds.coverage or ''}", sources=[ds.source.slug],
                        passages=[("Methodology", ds.methodology or ""), ("Limitations", ds.limitations or "")]))
    for s in session.scalars(select(m.Sector)):
        docs.append(Doc(key=f"sector:{s.slug}", type="sectors", type_label="Critical infrastructure sector", title=f"{s.name} Sector",
                        summary=s.description or f"One of the 16 U.S. critical infrastructure sectors. Sector Risk Management Agency: {s.srma}.",
                        route="/overview" if s.is_primary else f"/cross-sector?sector={s.slug}", body=s.srma or "", sources=["cisa-sectors"],
                        passages=[("About", s.description or f"Sector Risk Management Agency: {s.srma}.")]))
    for rel in session.scalars(select(m.IndustryRelationship).where(public_filter(m.IndustryRelationship), m.IndustryRelationship.kind == "cross_sector")):
        docs.append(Doc(key=f"rel:{rel.id}", type="relationships", type_label="Cross-sector relationship", title=f"{rel.from_label} → {rel.to_label}: {rel.exchanged}",
                        summary=rel.description or "", route=f"/cross-sector?sector={rel.details.get('sector')}", body="", sources=list(rel.source_refs or []),
                        passages=[("Relationship", f"{rel.from_label} supplies {rel.to_label}: {rel.exchanged}. {rel.description or ''}")]))
    for pub in session.scalars(select(m.ResearchPublication).where(public_filter(m.ResearchPublication))):
        docs.append(Doc(key=f"paper:{pub.openalex_id}", type="research", type_label="Research publication", title=pub.title,
                        summary=f"{', '.join((pub.authors or [])[:3])} ({pub.year}). {pub.venue or ''}", route=f"/research?q={pub.openalex_id}",
                        body=" ".join(pub.topics or []) + f" {pub.theme or ''}", sources=["openalex"]))
    return docs


class SearchIndex:
    def __init__(self, docs: list[Doc]) -> None:
        self.docs = docs
        self.postings: dict[str, dict[int, float]] = defaultdict(dict)
        df: Counter[str] = Counter()
        weighted: list[Counter[str]] = []
        for d in docs:
            c: Counter[str] = Counter()
            for t in tokenize(d.title):
                c[t] += 6.0
            for t in tokenize(d.summary):
                c[t] += 2.0
            for t in tokenize(d.body):
                c[t] += 1.0
            weighted.append(c)
            df.update(c.keys())
        n = max(1, len(docs))
        self.idf = {t: math.log(1 + n / (1 + f)) for t, f in df.items()}
        for i, c in enumerate(weighted):
            norm = math.sqrt(sum((1 + math.log(w)) ** 2 for w in c.values())) or 1.0
            for t, w in c.items():
                self.postings[t][i] = (1 + math.log(w)) / norm
        self.vocab = sorted(self.idf)

    def _expand(self, q: str) -> list[str]:
        tokens = tokenize(q)
        for raw in q.lower().split():
            tokens.extend(_SYNONYMS.get(raw.strip("?.,"), []))
        return tokens

    def search(self, q: str, limit: int = 20, types: set[str] | None = None) -> list[tuple[Doc, float]]:
        tokens = self._expand(q)
        if not tokens:
            return []
        scores: dict[int, float] = defaultdict(float)
        matched: dict[int, set[str]] = defaultdict(set)
        for t in tokens:
            cands = [t] if t in self.postings else []
            if len(t) >= 3:  # prefix matching supports search-as-you-type
                cands += [v for v in self.vocab if v.startswith(t) and v != t][:12]
            for j, v in enumerate(cands):
                w = self.idf[v] * (1.0 if j == 0 and v == t else 0.5)
                for i, tf in self.postings[v].items():
                    scores[i] += tf * w
                    matched[i].add(t)
        ql = q.lower().strip()
        uniq = len(set(tokens))
        out = []
        for i, s in scores.items():
            d = self.docs[i]
            if types and d.type not in types:
                continue
            s *= (len(matched[i]) / uniq) ** 1.5  # prefer documents matching more of the query
            if ql and ql in d.title.lower():
                s *= 2.0
            out.append((d, s))
        out.sort(key=lambda x: -x[1])
        return out[:limit]

    def passages(self, q: str, limit: int = 6) -> list[dict]:
        """Best passages for retrieval-augmented answers."""
        qt = set(self._expand(q))
        hits = []
        for d, score in self.search(q, limit=12, types=None):
            if d.type in ("research", "metrics"):
                continue
            best = None
            for heading, text in [("Summary", d.summary)] + d.passages:
                if not text:
                    continue
                overlap = len(qt & set(tokenize(text)))
                cand = (overlap + (0.5 if heading == "Summary" else 0), heading, text)
                if best is None or cand[0] > best[0]:
                    best = cand
            if best:
                text = d.summary if best[1] == "Summary" else f"{d.summary} {best[1]}: {best[2]}"
                hits.append({"key": d.key, "title": d.title, "type": d.type_label, "route": d.route, "heading": best[1], "text": text[:1200],
                             "sources": d.sources, "score": round(score, 4)})
        return hits[:limit]


_cache: dict[str, object] = {"stamp": None, "index": None}


def _published_counts(session: Session) -> tuple[int, ...]:
    """How many records of each content type are currently public. Part of the cache stamp, so a record that stops
    being published (by review, by an administrator or directly in the database) leaves the search index at once."""
    return tuple(session.scalar(select(func.count()).select_from(ct.model).where(public_filter(ct.model))) or 0
                 for ct in CONTENT_TYPES.values())


def get_index(session: Session) -> SearchIndex:
    """Cached index, rebuilt whenever content is re-seeded or anything changes what is public."""
    last = session.scalar(select(m.AuditLog.id).where(m.AuditLog.action.in_(("seed.run", "review.approve", "review.reject"))).order_by(m.AuditLog.id.desc()).limit(1))
    stamp = (last, _published_counts(session))
    if _cache["index"] is None or _cache["stamp"] != stamp:
        _cache["index"] = SearchIndex(collect_documents(session))
        _cache["stamp"] = stamp
    return _cache["index"]  # type: ignore[return-value]
