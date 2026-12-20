"""Relational schema shared by every critical-infrastructure sector.

Design notes
- Every reference/content table carries `sector_id`, so additional sectors reuse the same tables.
- Every publishable row carries `status` (publication workflow) and `classification` (disclosure class).
- Statistical facts live in one fact table (`statistical_observations`); the domain tables named in the
  specification (production/economic/trade/environmental statistics) are SQL views over it, so a number
  is stored once with one provenance record.
- Portable types only (JSON, Float, Text) so the same migrations run on PostgreSQL and SQLite.
"""
from __future__ import annotations

from datetime import date, datetime

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, declared_attr, mapped_column, relationship

from .publication import CLASSIFICATIONS, STATUSES, utcnow

_status_check = "status in (" + ",".join(f"'{s}'" for s in STATUSES) + ")"
_class_check = "classification in (" + ",".join(f"'{c}'" for c in CLASSIFICATIONS) + ")"


class Base(DeclarativeBase):
    pass


class PublishMixin:
    status: Mapped[str] = mapped_column(String(20), default="draft", index=True)
    classification: Mapped[str] = mapped_column(String(30), default="public_educational", index=True)

    @declared_attr.directive
    def __table_args__(cls):  # noqa: N805
        return (
            CheckConstraint(_status_check, name=f"ck_{cls.__tablename__}_status"),
            CheckConstraint(_class_check, name=f"ck_{cls.__tablename__}_classification"),
        )


class ContentMixin(PublishMixin):
    """Common shape of encyclopedia-style records loaded from data/seeds/content/*.yaml."""

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(300))
    category: Mapped[str | None] = mapped_column(String(160), index=True)
    summary: Mapped[str | None] = mapped_column(Text)
    details: Mapped[dict] = mapped_column(JSON, default=dict)
    extra: Mapped[dict] = mapped_column(JSON, default=dict)
    source_refs: Mapped[list] = mapped_column(JSON, default=list)
    related: Mapped[list] = mapped_column(JSON, default=list)
    last_verified: Mapped[date | None] = mapped_column(Date)

    @declared_attr
    def sector_id(cls) -> Mapped[int | None]:  # noqa: N805
        return mapped_column(ForeignKey("sectors.id"), index=True)


# --------------------------------------------------------------------------- sectors and industries
class Sector(Base):
    __tablename__ = "sectors"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    number: Mapped[int | None] = mapped_column(Integer)
    name: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text)
    srma: Mapped[str | None] = mapped_column(String(300))  # Sector Risk Management Agency
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False)
    source_refs: Mapped[list] = mapped_column(JSON, default=list)


class Industry(Base):
    """A node of an official statistical classification (NAICS)."""

    __tablename__ = "industries"
    __table_args__ = (UniqueConstraint("classification_system", "code", name="uq_industry_system_code"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    sector_id: Mapped[int | None] = mapped_column(ForeignKey("sectors.id"), index=True)
    classification_system: Mapped[str] = mapped_column(String(20), default="NAICS2022")
    code: Mapped[str] = mapped_column(String(12), index=True)
    title: Mapped[str] = mapped_column(String(300))
    level: Mapped[int] = mapped_column(Integer)
    parent_code: Mapped[str | None] = mapped_column(String(12), index=True)
    description: Mapped[str | None] = mapped_column(Text)
    examples: Mapped[list] = mapped_column(JSON, default=list)
    source_refs: Mapped[list] = mapped_column(JSON, default=list)


class IndustryCategory(ContentMixin, Base):
    """Broader ecosystem categories that are *not* NAICS 325 (storage, distribution, services...)."""

    __tablename__ = "industry_categories"


class IndustryClassification(Base):
    """Crosswalk from an ecosystem category (or industry) to codes in official classification systems."""

    __tablename__ = "industry_classifications"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    industry_category_id: Mapped[int | None] = mapped_column(ForeignKey("industry_categories.id", ondelete="CASCADE"), index=True)
    industry_id: Mapped[int | None] = mapped_column(ForeignKey("industries.id", ondelete="CASCADE"), index=True)
    system: Mapped[str] = mapped_column(String(20))
    code: Mapped[str] = mapped_column(String(20))
    title: Mapped[str | None] = mapped_column(String(300))
    note: Mapped[str | None] = mapped_column(Text)


class Segment(ContentMixin, Base):
    """Editorial industry segment profiles (fertilizers, petrochemicals, industrial gases...)."""

    __tablename__ = "segments"


# --------------------------------------------------------------------------- chemistry
class ChemicalFamily(ContentMixin, Base):
    __tablename__ = "chemical_families"


class Chemical(ContentMixin, Base):
    __tablename__ = "chemicals"
    iupac_name: Mapped[str | None] = mapped_column(String(600))
    synonyms: Mapped[list] = mapped_column(JSON, default=list)
    cas: Mapped[str | None] = mapped_column(String(20), index=True)
    pubchem_cid: Mapped[int | None] = mapped_column(Integer, index=True)
    molecular_formula: Mapped[str | None] = mapped_column(String(120))
    molecular_weight: Mapped[float | None] = mapped_column(Float)
    inchikey: Mapped[str | None] = mapped_column(String(40))
    families: Mapped[list] = mapped_column(JSON, default=list)
    structure_sdf: Mapped[str | None] = mapped_column(Text, deferred=True)
    structure_kind: Mapped[str | None] = mapped_column(String(4))  # "3d" or "2d"
    properties_source: Mapped[str | None] = mapped_column(String(120))
    properties_retrieved: Mapped[date | None] = mapped_column(Date)
    identifiers: Mapped[list[ChemicalIdentifier]] = relationship(cascade="all, delete-orphan", back_populates="chemical")


class ChemicalIdentifier(Base):
    __tablename__ = "chemical_identifiers"
    __table_args__ = (UniqueConstraint("chemical_id", "system", "value", name="uq_chem_identifier"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    chemical_id: Mapped[int] = mapped_column(ForeignKey("chemicals.id", ondelete="CASCADE"), index=True)
    system: Mapped[str] = mapped_column(String(30))  # CAS, PubChem CID, InChIKey
    value: Mapped[str] = mapped_column(String(200), index=True)
    source_slug: Mapped[str | None] = mapped_column(String(120))
    chemical: Mapped[Chemical] = relationship(back_populates="identifiers")


# --------------------------------------------------------------------------- food and agriculture
class Commodity(ContentMixin, Base):
    """An agricultural commodity profile (a crop, a livestock species or product, an aquaculture species).

    Statistics for a commodity are *not* stored here: they live in statistical_observations under
    entity_type="commodity" and are linked through the identifiers kept in `extra` (FAOSTAT item names,
    ERS cash-receipt categories, food-dollar accounts, NAICS codes).
    """

    __tablename__ = "commodities"
    commodity_type: Mapped[str] = mapped_column(String(20), index=True)  # crop / livestock / aquaculture
    scientific_name: Mapped[str | None] = mapped_column(String(200))


class FoodJourney(ContentMixin, Base):
    """An educational farm-to-table journey: an ordered list of stages (in `extra["stages"]`)."""

    __tablename__ = "food_journeys"


class Product(ContentMixin, Base):
    __tablename__ = "products"


class Material(ContentMixin, Base):
    """Raw materials and feedstock categories."""

    __tablename__ = "materials"


class HazardCategory(ContentMixin, Base):
    __tablename__ = "hazard_categories"


# --------------------------------------------------------------------------- facilities, organisations, geography
class FacilityType(ContentMixin, Base):
    """Generic, educational facility *types*. There is deliberately no table of real facilities."""

    __tablename__ = "facility_types"


class OrganizationCategory(ContentMixin, Base):
    __tablename__ = "organization_categories"


class Organization(ContentMixin, Base):
    __tablename__ = "organizations"
    website: Mapped[str | None] = mapped_column(String(300))
    hq_country: Mapped[str | None] = mapped_column(String(80))
    org_type: Mapped[str | None] = mapped_column(String(120), index=True)
    parent_slug: Mapped[str | None] = mapped_column(String(120))


class GeographicRegion(Base):
    __tablename__ = "geographic_regions"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(16), unique=True)  # "US", "R-<census region>" or 2-digit state FIPS
    abbrev: Mapped[str | None] = mapped_column(String(4))
    name: Mapped[str] = mapped_column(String(120))
    level: Mapped[str] = mapped_column(String(12))  # nation / region / state  (nothing finer is permitted)
    parent_code: Mapped[str | None] = mapped_column(String(16))
    census_region: Mapped[str | None] = mapped_column(String(20))
    __table_args__ = (CheckConstraint("level in ('nation','region','state')", name="ck_region_level"),)


# --------------------------------------------------------------------------- provenance
class Source(Base):
    __tablename__ = "sources"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True)
    name: Mapped[str] = mapped_column(String(400))
    publisher: Mapped[str | None] = mapped_column(String(300))
    url: Mapped[str | None] = mapped_column(String(600))
    license: Mapped[str | None] = mapped_column(String(300))
    access_method: Mapped[str | None] = mapped_column(String(40))
    notes: Mapped[str | None] = mapped_column(Text)


class Dataset(Base):
    __tablename__ = "datasets"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True)
    source_id: Mapped[int] = mapped_column(ForeignKey("sources.id"), index=True)
    name: Mapped[str] = mapped_column(String(400))
    description: Mapped[str | None] = mapped_column(Text)
    methodology: Mapped[str | None] = mapped_column(Text)
    limitations: Mapped[str | None] = mapped_column(Text)
    coverage: Mapped[str | None] = mapped_column(Text)
    update_frequency: Mapped[str | None] = mapped_column(String(200))
    source: Mapped[Source] = relationship()
    versions: Mapped[list[DatasetVersion]] = relationship(back_populates="dataset", order_by="DatasetVersion.retrieved_at")


class DatasetVersion(PublishMixin, Base):
    """An immutable snapshot of a dataset. New retrievals add versions; they never overwrite old ones."""

    __tablename__ = "dataset_versions"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    dataset_id: Mapped[int] = mapped_column(ForeignKey("datasets.id"), index=True)
    version_label: Mapped[str] = mapped_column(String(80))
    retrieved_at: Mapped[date] = mapped_column(Date)
    verified_at: Mapped[date | None] = mapped_column(Date)
    source_url: Mapped[str | None] = mapped_column(Text)
    checksum: Mapped[str | None] = mapped_column(String(80))
    snapshot_path: Mapped[str | None] = mapped_column(String(400))
    row_count: Mapped[int | None] = mapped_column(Integer)
    quality_report: Mapped[dict] = mapped_column(JSON, default=dict)
    dataset: Mapped[Dataset] = relationship(back_populates="versions")

    @declared_attr.directive
    def __table_args__(cls):  # noqa: N805
        return (
            UniqueConstraint("dataset_id", "version_label", name="uq_dataset_version"),
            CheckConstraint(_status_check, name="ck_dataset_versions_status"),
            CheckConstraint(_class_check, name="ck_dataset_versions_classification"),
        )


class Metric(Base):
    __tablename__ = "metrics"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True)
    name: Mapped[str] = mapped_column(String(300))
    definition: Mapped[str] = mapped_column(Text)
    unit: Mapped[str] = mapped_column(String(60))
    domain: Mapped[str] = mapped_column(String(20), index=True)  # economic / production / trade / environmental / food_security
    methodology: Mapped[str | None] = mapped_column(Text)
    limitations: Mapped[str | None] = mapped_column(Text)
    # Some measures are legitimately negative (net farm income in a bad year). Everything else is validated as >= 0.
    allows_negative: Mapped[bool] = mapped_column(Boolean, default=False, server_default="0")


class StatisticalObservation(PublishMixin, Base):
    """One number, with its own reporting period and provenance. A NULL value means *missing*, not zero."""

    __tablename__ = "statistical_observations"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    metric_id: Mapped[int] = mapped_column(ForeignKey("metrics.id"), index=True)
    entity_type: Mapped[str] = mapped_column(String(30))
    entity_key: Mapped[str] = mapped_column(String(80), index=True)
    entity_label: Mapped[str | None] = mapped_column(String(300))
    region_code: Mapped[str] = mapped_column(ForeignKey("geographic_regions.code"), index=True, default="US")
    period: Mapped[str] = mapped_column(String(20), index=True)  # "2022", "2026-10", "2017/2022"
    period_type: Mapped[str] = mapped_column(String(12), default="year")  # year / month / interval / cycle
    value: Mapped[float | None] = mapped_column(Float)
    unit: Mapped[str] = mapped_column(String(60))
    suppression_status: Mapped[str] = mapped_column(String(30), default="none")  # none / suppressed_by_source / suppressed_by_platform / not_available
    quality_flag: Mapped[str | None] = mapped_column(String(60))  # source flag (noise, preliminary, estimated...)
    coverage: Mapped[str | None] = mapped_column(Text)
    note: Mapped[str | None] = mapped_column(Text)
    verification_status: Mapped[str] = mapped_column(String(20), default="unverified")  # verified / unverified
    dataset_version_id: Mapped[int] = mapped_column(ForeignKey("dataset_versions.id"), index=True)
    source_id: Mapped[int] = mapped_column(ForeignKey("sources.id"), index=True)
    metric: Mapped[Metric] = relationship()
    dataset_version: Mapped[DatasetVersion] = relationship()
    source: Mapped[Source] = relationship()

    @declared_attr.directive
    def __table_args__(cls):  # noqa: N805
        return (
            UniqueConstraint("metric_id", "entity_key", "region_code", "period", "dataset_version_id", name="uq_observation"),
            CheckConstraint(_status_check, name="ck_statistical_observations_status"),
            CheckConstraint(_class_check, name="ck_statistical_observations_classification"),
            CheckConstraint("value is not null or suppression_status <> 'none'", name="ck_observation_missing_is_explained"),
            Index("ix_observation_lookup", "metric_id", "entity_key", "region_code", "period"),
        )


# --------------------------------------------------------------------------- knowledge graph and relationships
class KnowledgeGraphNode(PublishMixin, Base):
    __tablename__ = "knowledge_graph_nodes"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    key: Mapped[str] = mapped_column(String(200), unique=True)
    type: Mapped[str] = mapped_column(String(40), index=True)
    label: Mapped[str] = mapped_column(String(300))
    summary: Mapped[str | None] = mapped_column(Text)
    route: Mapped[str | None] = mapped_column(String(300))
    sector_id: Mapped[int | None] = mapped_column(ForeignKey("sectors.id"))


class KnowledgeGraphEdge(PublishMixin, Base):
    __tablename__ = "knowledge_graph_edges"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    source_key: Mapped[str] = mapped_column(ForeignKey("knowledge_graph_nodes.key", ondelete="CASCADE"), index=True)
    target_key: Mapped[str] = mapped_column(ForeignKey("knowledge_graph_nodes.key", ondelete="CASCADE"), index=True)
    rel_type: Mapped[str] = mapped_column(String(30), index=True)
    source_slug: Mapped[str | None] = mapped_column(String(120))  # provenance source identifier
    citation_url: Mapped[str | None] = mapped_column(String(600))
    evidence: Mapped[str | None] = mapped_column(Text)
    confidence: Mapped[str] = mapped_column(String(12), default="medium")
    valid_from: Mapped[date | None] = mapped_column(Date)
    valid_to: Mapped[date | None] = mapped_column(Date)
    publication_date: Mapped[date | None] = mapped_column(Date)
    review_date: Mapped[date | None] = mapped_column(Date)
    verification_status: Mapped[str] = mapped_column(String(20), default="editorial")

    @declared_attr.directive
    def __table_args__(cls):  # noqa: N805
        return (
            UniqueConstraint("source_key", "target_key", "rel_type", name="uq_kg_edge"),
            CheckConstraint(_status_check, name="ck_knowledge_graph_edges_status"),
            CheckConstraint(_class_check, name="ck_knowledge_graph_edges_classification"),
        )


class IndustryRelationship(PublishMixin, Base):
    """Sector- and industry-level relationships (cross-sector flows, value-chain links). Never site-level."""

    __tablename__ = "industry_relationships"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    kind: Mapped[str] = mapped_column(String(20), index=True)  # cross_sector / supply_chain
    from_key: Mapped[str] = mapped_column(String(120))
    from_label: Mapped[str] = mapped_column(String(200))
    to_key: Mapped[str] = mapped_column(String(120))
    to_label: Mapped[str] = mapped_column(String(200))
    rel_type: Mapped[str] = mapped_column(String(30), default="SUPPLIES_CATEGORY")
    exchanged: Mapped[str | None] = mapped_column(String(400))
    description: Mapped[str | None] = mapped_column(Text)
    confidence: Mapped[str] = mapped_column(String(12), default="medium")
    evidence_status: Mapped[str] = mapped_column(String(20), default="widely_accepted")
    source_refs: Mapped[list] = mapped_column(JSON, default=list)
    details: Mapped[dict] = mapped_column(JSON, default=dict)


# --------------------------------------------------------------------------- technology, security, safety
class Technology(ContentMixin, Base):
    __tablename__ = "technologies"


class ThreatCategory(ContentMixin, Base):
    __tablename__ = "threat_categories"


class SecurityControl(ContentMixin, Base):
    __tablename__ = "security_controls"


class SafetyControl(ContentMixin, Base):
    __tablename__ = "safety_controls"


class GuidanceTopic(ContentMixin, Base):
    __tablename__ = "guidance_topics"
    module: Mapped[str] = mapped_column(String(40), index=True, default="resilience")


# --------------------------------------------------------------------------- regulation and incidents
class RegulatoryDocument(ContentMixin, Base):
    __tablename__ = "regulatory_documents"
    issuing_authority: Mapped[str | None] = mapped_column(String(300))
    jurisdiction: Mapped[str | None] = mapped_column(String(120))
    doc_type: Mapped[str | None] = mapped_column(String(30), index=True)
    publication_date: Mapped[str | None] = mapped_column(String(10))  # ISO date or year, as published
    revision_date: Mapped[str | None] = mapped_column(String(10))
    effective_date: Mapped[str | None] = mapped_column(String(10))
    legal_status: Mapped[str | None] = mapped_column(Text)
    official_url: Mapped[str | None] = mapped_column(String(600))
    versions: Mapped[list[RegulatoryVersion]] = relationship(cascade="all, delete-orphan", order_by="RegulatoryVersion.position")


class RegulatoryVersion(Base):
    __tablename__ = "regulatory_versions"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    document_id: Mapped[int] = mapped_column(ForeignKey("regulatory_documents.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    label: Mapped[str] = mapped_column(String(300))
    date: Mapped[str | None] = mapped_column(String(10))
    change_summary: Mapped[str | None] = mapped_column(Text)


class Incident(ContentMixin, Base):
    __tablename__ = "incidents"
    date: Mapped[str | None] = mapped_column(String(10))
    incident_category: Mapped[str | None] = mapped_column(String(80), index=True)
    investigation_status: Mapped[str | None] = mapped_column(String(300))
    official_url: Mapped[str | None] = mapped_column(String(600))
    lessons: Mapped[list[IncidentLesson]] = relationship(cascade="all, delete-orphan", order_by="IncidentLesson.position")


class IncidentLesson(Base):
    __tablename__ = "incident_lessons"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    incident_id: Mapped[int] = mapped_column(ForeignKey("incidents.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    lesson: Mapped[str] = mapped_column(Text)
    kind: Mapped[str] = mapped_column(String(30), default="safety_lesson")
    evidence_status: Mapped[str] = mapped_column(String(20), default="verified")


class ResearchPublication(PublishMixin, Base):
    __tablename__ = "research_publications"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    openalex_id: Mapped[str] = mapped_column(String(40), unique=True)
    doi: Mapped[str | None] = mapped_column(String(200))
    title: Mapped[str] = mapped_column(Text)
    year: Mapped[int | None] = mapped_column(Integer, index=True)
    venue: Mapped[str | None] = mapped_column(String(400))
    authors: Mapped[list] = mapped_column(JSON, default=list)
    cited_by_count: Mapped[int | None] = mapped_column(Integer)
    topics: Mapped[list] = mapped_column(JSON, default=list)
    is_open_access: Mapped[bool | None] = mapped_column(Boolean)
    url: Mapped[str | None] = mapped_column(String(600))
    query: Mapped[str | None] = mapped_column(String(300))
    theme: Mapped[str | None] = mapped_column(String(80), index=True)
    retrieved_at: Mapped[date | None] = mapped_column(Date)


# --------------------------------------------------------------------------- learning
class LearningCourse(ContentMixin, Base):
    __tablename__ = "learning_courses"
    level: Mapped[str] = mapped_column(String(20), index=True, default="beginner")
    modules: Mapped[list[LearningModule]] = relationship(cascade="all, delete-orphan", order_by="LearningModule.position")
    quizzes: Mapped[list[Quiz]] = relationship(cascade="all, delete-orphan", order_by="Quiz.position")


class LearningModule(Base):
    __tablename__ = "learning_modules"
    __table_args__ = (UniqueConstraint("course_id", "slug", name="uq_module_slug"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    course_id: Mapped[int] = mapped_column(ForeignKey("learning_courses.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    slug: Mapped[str] = mapped_column(String(120))
    title: Mapped[str] = mapped_column(String(300))
    body: Mapped[list] = mapped_column(JSON, default=list)
    key_terms: Mapped[list] = mapped_column(JSON, default=list)
    see_also: Mapped[list] = mapped_column(JSON, default=list)


class Quiz(Base):
    """One multiple-choice question belonging to a course."""

    __tablename__ = "quizzes"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    course_id: Mapped[int] = mapped_column(ForeignKey("learning_courses.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    question: Mapped[str] = mapped_column(Text)
    options: Mapped[list] = mapped_column(JSON, default=list)
    answer_index: Mapped[int] = mapped_column(Integer)
    explanation: Mapped[str | None] = mapped_column(Text)


# --------------------------------------------------------------------------- simulation
class SimulationModel(ContentMixin, Base):
    __tablename__ = "simulation_models"


class SimulationRun(Base):
    __tablename__ = "simulation_runs"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    model_slug: Mapped[str] = mapped_column(String(120), index=True)
    params: Mapped[dict] = mapped_column(JSON, default=dict)
    seed: Mapped[int] = mapped_column(Integer)
    summary: Mapped[dict] = mapped_column(JSON, default=dict)
    classification: Mapped[str] = mapped_column(String(30), default="synthetic")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)


# --------------------------------------------------------------------------- users and private data
class UserProfile(Base):
    __tablename__ = "user_profiles"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(320), unique=True)
    display_name: Mapped[str | None] = mapped_column(String(120))
    password_hash: Mapped[str] = mapped_column(String(300))
    role: Mapped[str] = mapped_column(String(40), default="registered_learner")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)


class UserSession(Base):
    __tablename__ = "user_sessions"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    csrf_token: Mapped[str] = mapped_column(String(64))
    user_id: Mapped[int] = mapped_column(ForeignKey("user_profiles.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    expires_at: Mapped[datetime] = mapped_column(DateTime)


class Bookmark(Base):
    __tablename__ = "bookmarks"
    __table_args__ = (UniqueConstraint("user_id", "path", name="uq_bookmark"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("user_profiles.id", ondelete="CASCADE"), index=True)
    path: Mapped[str] = mapped_column(String(400))
    title: Mapped[str] = mapped_column(String(300))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)


class SavedView(Base):
    """A shareable public collection: an ordered list of *public* application paths with filters."""

    __tablename__ = "saved_views"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    token: Mapped[str] = mapped_column(String(40), unique=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("user_profiles.id", ondelete="SET NULL"))
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text)
    items: Mapped[list] = mapped_column(JSON, default=list)  # [{path, title, note}]
    classification: Mapped[str] = mapped_column(String(30), default="public_educational")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)


class Report(Base):
    __tablename__ = "reports"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("user_profiles.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(300))
    kind: Mapped[str] = mapped_column(String(40))  # research_brief / assessment_report
    payload: Mapped[dict] = mapped_column(JSON, default=dict)
    classification: Mapped[str] = mapped_column(String(30), default="public_educational")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)


class AssessmentTemplate(ContentMixin, Base):
    __tablename__ = "assessment_templates"


class PrivateAssessment(Base):
    """Voluntary self-assessment. Always classified private_organizational; never published."""

    __tablename__ = "private_assessments"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("user_profiles.id", ondelete="CASCADE"), index=True)
    template_slug: Mapped[str] = mapped_column(String(120))
    title: Mapped[str] = mapped_column(String(200))
    classification: Mapped[str] = mapped_column(String(30), default="private_organizational")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, onupdate=utcnow)
    responses: Mapped[list[AssessmentResponse]] = relationship(cascade="all, delete-orphan")
    __table_args__ = (CheckConstraint("classification = 'private_organizational'", name="ck_assessment_always_private"),)


class AssessmentResponse(Base):
    __tablename__ = "assessment_responses"
    __table_args__ = (
        UniqueConstraint("assessment_id", "question_key", name="uq_assessment_response"),
        CheckConstraint("level between 0 and 5", name="ck_response_level"),
    )
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    assessment_id: Mapped[int] = mapped_column(ForeignKey("private_assessments.id", ondelete="CASCADE"), index=True)
    domain: Mapped[str] = mapped_column(String(80))
    question_key: Mapped[str] = mapped_column(String(120))
    level: Mapped[int] = mapped_column(Integer, default=0)
    evidence_checked: Mapped[bool] = mapped_column(Boolean, default=False)
    note: Mapped[str | None] = mapped_column(String(500))


# --------------------------------------------------------------------------- operations
class IngestionJob(Base):
    __tablename__ = "ingestion_jobs"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    adapter: Mapped[str] = mapped_column(String(80), index=True)
    dataset_slug: Mapped[str | None] = mapped_column(String(120))
    status: Mapped[str] = mapped_column(String(20), default="running")  # running / succeeded / failed
    started_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    finished_at: Mapped[datetime | None] = mapped_column(DateTime)
    rows_read: Mapped[int] = mapped_column(Integer, default=0)
    rows_loaded: Mapped[int] = mapped_column(Integer, default=0)
    rows_rejected: Mapped[int] = mapped_column(Integer, default=0)
    message: Mapped[str | None] = mapped_column(Text)
    quality_report: Mapped[dict] = mapped_column(JSON, default=dict)


class ReviewItem(Base):
    __tablename__ = "review_queue"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    item_type: Mapped[str] = mapped_column(String(40))  # dataset_version / content
    item_ref: Mapped[str] = mapped_column(String(200))
    title: Mapped[str] = mapped_column(String(400))
    state: Mapped[str] = mapped_column(String(20), default="pending", index=True)  # pending / approved / rejected
    submitted_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    decided_at: Mapped[datetime | None] = mapped_column(DateTime)
    decided_by: Mapped[int | None] = mapped_column(ForeignKey("user_profiles.id", ondelete="SET NULL"))
    notes: Mapped[str | None] = mapped_column(Text)


class AuditLog(Base):
    __tablename__ = "audit_logs"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, index=True)
    actor_id: Mapped[int | None] = mapped_column(Integer)
    actor_role: Mapped[str | None] = mapped_column(String(40))
    action: Mapped[str] = mapped_column(String(80), index=True)
    target: Mapped[str | None] = mapped_column(String(300))
    detail: Mapped[dict] = mapped_column(JSON, default=dict)


# Views named in the specification, defined over the single fact table (created by the migration).
STATISTIC_VIEWS = {
    "production_statistics": "production",
    "economic_indicators": "economic",
    "trade_statistics": "trade",
    "environmental_statistics": "environmental",
    "food_security_statistics": "food_security",
}


def statistic_view_sql(view: str, domain: str) -> str:
    return (
        f"CREATE VIEW {view} AS SELECT o.id, m.slug AS metric, o.entity_type, o.entity_key, o.entity_label, "
        "o.region_code, o.period, o.period_type, o.value, o.unit, o.suppression_status, o.quality_flag, "
        "o.verification_status, o.status, o.classification, o.dataset_version_id, o.source_id "
        f"FROM statistical_observations o JOIN metrics m ON m.id = o.metric_id WHERE m.domain = '{domain}'"
    )
