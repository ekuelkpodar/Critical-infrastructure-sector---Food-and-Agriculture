CREATE TABLE public.alembic_version (
    version_num character varying(32) NOT NULL
);
CREATE TABLE public.assessment_responses (
    id integer NOT NULL,
    assessment_id integer NOT NULL,
    domain character varying(80) NOT NULL,
    question_key character varying(120) NOT NULL,
    level integer NOT NULL,
    evidence_checked boolean NOT NULL,
    note character varying(500),
    CONSTRAINT ck_response_level CHECK (((level >= 0) AND (level <= 5)))
);
CREATE SEQUENCE public.assessment_responses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.assessment_responses_id_seq OWNED BY public.assessment_responses.id;
CREATE TABLE public.assessment_templates (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_assessment_templates_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_assessment_templates_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.assessment_templates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.assessment_templates_id_seq OWNED BY public.assessment_templates.id;
CREATE TABLE public.audit_logs (
    id integer NOT NULL,
    at timestamp without time zone NOT NULL,
    actor_id integer,
    actor_role character varying(40),
    action character varying(80) NOT NULL,
    target character varying(300),
    detail json NOT NULL
);
CREATE SEQUENCE public.audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;
CREATE TABLE public.bookmarks (
    id integer NOT NULL,
    user_id integer NOT NULL,
    path character varying(400) NOT NULL,
    title character varying(300) NOT NULL,
    created_at timestamp without time zone NOT NULL
);
CREATE SEQUENCE public.bookmarks_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.bookmarks_id_seq OWNED BY public.bookmarks.id;
CREATE TABLE public.chemical_families (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_chemical_families_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_chemical_families_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.chemical_families_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.chemical_families_id_seq OWNED BY public.chemical_families.id;
CREATE TABLE public.chemical_identifiers (
    id integer NOT NULL,
    chemical_id integer NOT NULL,
    system character varying(30) NOT NULL,
    value character varying(200) NOT NULL,
    source_slug character varying(120)
);
CREATE SEQUENCE public.chemical_identifiers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.chemical_identifiers_id_seq OWNED BY public.chemical_identifiers.id;
CREATE TABLE public.chemicals (
    iupac_name character varying(600),
    synonyms json NOT NULL,
    cas character varying(20),
    pubchem_cid integer,
    molecular_formula character varying(120),
    molecular_weight double precision,
    inchikey character varying(40),
    families json NOT NULL,
    structure_sdf text,
    structure_kind character varying(4),
    properties_source character varying(120),
    properties_retrieved date,
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_chemicals_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_chemicals_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.chemicals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.chemicals_id_seq OWNED BY public.chemicals.id;
CREATE TABLE public.dataset_versions (
    id integer NOT NULL,
    dataset_id integer NOT NULL,
    version_label character varying(80) NOT NULL,
    retrieved_at date NOT NULL,
    verified_at date,
    source_url text,
    checksum character varying(80),
    snapshot_path character varying(400),
    row_count integer,
    quality_report json NOT NULL,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_dataset_versions_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_dataset_versions_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.dataset_versions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.dataset_versions_id_seq OWNED BY public.dataset_versions.id;
CREATE TABLE public.datasets (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    source_id integer NOT NULL,
    name character varying(400) NOT NULL,
    description text,
    methodology text,
    limitations text,
    coverage text,
    update_frequency character varying(200)
);
CREATE SEQUENCE public.datasets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.datasets_id_seq OWNED BY public.datasets.id;
CREATE TABLE public.metrics (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    definition text NOT NULL,
    unit character varying(60) NOT NULL,
    domain character varying(20) NOT NULL,
    methodology text,
    limitations text
);
CREATE TABLE public.statistical_observations (
    id integer NOT NULL,
    metric_id integer NOT NULL,
    entity_type character varying(30) NOT NULL,
    entity_key character varying(80) NOT NULL,
    entity_label character varying(300),
    region_code character varying(16) NOT NULL,
    period character varying(20) NOT NULL,
    period_type character varying(12) NOT NULL,
    value double precision,
    unit character varying(60) NOT NULL,
    suppression_status character varying(30) NOT NULL,
    quality_flag character varying(60),
    coverage text,
    note text,
    verification_status character varying(20) NOT NULL,
    dataset_version_id integer NOT NULL,
    source_id integer NOT NULL,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_observation_missing_is_explained CHECK (((value IS NOT NULL) OR ((suppression_status)::text <> 'none'::text))),
    CONSTRAINT ck_statistical_observations_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_statistical_observations_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE VIEW public.economic_indicators AS
 SELECT o.id,
    m.slug AS metric,
    o.entity_type,
    o.entity_key,
    o.entity_label,
    o.region_code,
    o.period,
    o.period_type,
    o.value,
    o.unit,
    o.suppression_status,
    o.quality_flag,
    o.verification_status,
    o.status,
    o.classification,
    o.dataset_version_id,
    o.source_id
   FROM (public.statistical_observations o
     JOIN public.metrics m ON ((m.id = o.metric_id)))
  WHERE ((m.domain)::text = 'economic'::text);
CREATE VIEW public.environmental_statistics AS
 SELECT o.id,
    m.slug AS metric,
    o.entity_type,
    o.entity_key,
    o.entity_label,
    o.region_code,
    o.period,
    o.period_type,
    o.value,
    o.unit,
    o.suppression_status,
    o.quality_flag,
    o.verification_status,
    o.status,
    o.classification,
    o.dataset_version_id,
    o.source_id
   FROM (public.statistical_observations o
     JOIN public.metrics m ON ((m.id = o.metric_id)))
  WHERE ((m.domain)::text = 'environmental'::text);
CREATE TABLE public.facility_types (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_facility_types_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_facility_types_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.facility_types_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.facility_types_id_seq OWNED BY public.facility_types.id;
CREATE TABLE public.geographic_regions (
    id integer NOT NULL,
    code character varying(16) NOT NULL,
    abbrev character varying(4),
    name character varying(120) NOT NULL,
    level character varying(12) NOT NULL,
    parent_code character varying(16),
    census_region character varying(20),
    CONSTRAINT ck_region_level CHECK (((level)::text = ANY ((ARRAY['nation'::character varying, 'region'::character varying, 'state'::character varying])::text[])))
);
CREATE SEQUENCE public.geographic_regions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.geographic_regions_id_seq OWNED BY public.geographic_regions.id;
CREATE TABLE public.guidance_topics (
    module character varying(40) NOT NULL,
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_guidance_topics_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_guidance_topics_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.guidance_topics_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.guidance_topics_id_seq OWNED BY public.guidance_topics.id;
CREATE TABLE public.hazard_categories (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_hazard_categories_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_hazard_categories_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.hazard_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.hazard_categories_id_seq OWNED BY public.hazard_categories.id;
CREATE TABLE public.incident_lessons (
    id integer NOT NULL,
    incident_id integer NOT NULL,
    "position" integer NOT NULL,
    lesson text NOT NULL,
    kind character varying(30) NOT NULL,
    evidence_status character varying(20) NOT NULL
);
CREATE SEQUENCE public.incident_lessons_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.incident_lessons_id_seq OWNED BY public.incident_lessons.id;
CREATE TABLE public.incidents (
    date character varying(10),
    incident_category character varying(80),
    investigation_status character varying(300),
    official_url character varying(600),
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_incidents_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_incidents_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.incidents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.incidents_id_seq OWNED BY public.incidents.id;
CREATE TABLE public.industries (
    id integer NOT NULL,
    sector_id integer,
    classification_system character varying(20) NOT NULL,
    code character varying(12) NOT NULL,
    title character varying(300) NOT NULL,
    level integer NOT NULL,
    parent_code character varying(12),
    description text,
    examples json NOT NULL,
    source_refs json NOT NULL
);
CREATE SEQUENCE public.industries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.industries_id_seq OWNED BY public.industries.id;
CREATE TABLE public.industry_categories (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_industry_categories_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_industry_categories_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.industry_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.industry_categories_id_seq OWNED BY public.industry_categories.id;
CREATE TABLE public.industry_classifications (
    id integer NOT NULL,
    industry_category_id integer,
    industry_id integer,
    system character varying(20) NOT NULL,
    code character varying(20) NOT NULL,
    title character varying(300),
    note text
);
CREATE SEQUENCE public.industry_classifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.industry_classifications_id_seq OWNED BY public.industry_classifications.id;
CREATE TABLE public.industry_relationships (
    id integer NOT NULL,
    kind character varying(20) NOT NULL,
    from_key character varying(120) NOT NULL,
    from_label character varying(200) NOT NULL,
    to_key character varying(120) NOT NULL,
    to_label character varying(200) NOT NULL,
    rel_type character varying(30) NOT NULL,
    exchanged character varying(400),
    description text,
    confidence character varying(12) NOT NULL,
    evidence_status character varying(20) NOT NULL,
    source_refs json NOT NULL,
    details json NOT NULL,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_industry_relationships_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_industry_relationships_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.industry_relationships_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.industry_relationships_id_seq OWNED BY public.industry_relationships.id;
CREATE TABLE public.ingestion_jobs (
    id integer NOT NULL,
    adapter character varying(80) NOT NULL,
    dataset_slug character varying(120),
    status character varying(20) NOT NULL,
    started_at timestamp without time zone NOT NULL,
    finished_at timestamp without time zone,
    rows_read integer NOT NULL,
    rows_loaded integer NOT NULL,
    rows_rejected integer NOT NULL,
    message text,
    quality_report json NOT NULL
);
CREATE SEQUENCE public.ingestion_jobs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.ingestion_jobs_id_seq OWNED BY public.ingestion_jobs.id;
CREATE TABLE public.knowledge_graph_edges (
    id integer NOT NULL,
    source_key character varying(200) NOT NULL,
    target_key character varying(200) NOT NULL,
    rel_type character varying(30) NOT NULL,
    source_slug character varying(120),
    citation_url character varying(600),
    evidence text,
    confidence character varying(12) NOT NULL,
    valid_from date,
    valid_to date,
    publication_date date,
    review_date date,
    verification_status character varying(20) NOT NULL,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_knowledge_graph_edges_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_knowledge_graph_edges_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.knowledge_graph_edges_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.knowledge_graph_edges_id_seq OWNED BY public.knowledge_graph_edges.id;
CREATE TABLE public.knowledge_graph_nodes (
    id integer NOT NULL,
    key character varying(200) NOT NULL,
    type character varying(40) NOT NULL,
    label character varying(300) NOT NULL,
    summary text,
    route character varying(300),
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_knowledge_graph_nodes_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_knowledge_graph_nodes_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.knowledge_graph_nodes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.knowledge_graph_nodes_id_seq OWNED BY public.knowledge_graph_nodes.id;
CREATE TABLE public.learning_courses (
    level character varying(20) NOT NULL,
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_learning_courses_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_learning_courses_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.learning_courses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.learning_courses_id_seq OWNED BY public.learning_courses.id;
CREATE TABLE public.learning_modules (
    id integer NOT NULL,
    course_id integer NOT NULL,
    "position" integer NOT NULL,
    slug character varying(120) NOT NULL,
    title character varying(300) NOT NULL,
    body json NOT NULL,
    key_terms json NOT NULL,
    see_also json NOT NULL
);
CREATE SEQUENCE public.learning_modules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.learning_modules_id_seq OWNED BY public.learning_modules.id;
CREATE TABLE public.materials (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_materials_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_materials_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.materials_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.materials_id_seq OWNED BY public.materials.id;
CREATE SEQUENCE public.metrics_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.metrics_id_seq OWNED BY public.metrics.id;
CREATE TABLE public.organization_categories (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_organization_categories_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_organization_categories_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.organization_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.organization_categories_id_seq OWNED BY public.organization_categories.id;
CREATE TABLE public.organizations (
    website character varying(300),
    hq_country character varying(80),
    org_type character varying(120),
    parent_slug character varying(120),
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_organizations_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_organizations_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.organizations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.organizations_id_seq OWNED BY public.organizations.id;
CREATE TABLE public.private_assessments (
    id integer NOT NULL,
    user_id integer NOT NULL,
    template_slug character varying(120) NOT NULL,
    title character varying(200) NOT NULL,
    classification character varying(30) NOT NULL,
    created_at timestamp without time zone NOT NULL,
    updated_at timestamp without time zone NOT NULL,
    CONSTRAINT ck_assessment_always_private CHECK (((classification)::text = 'private_organizational'::text))
);
CREATE SEQUENCE public.private_assessments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.private_assessments_id_seq OWNED BY public.private_assessments.id;
CREATE VIEW public.production_statistics AS
 SELECT o.id,
    m.slug AS metric,
    o.entity_type,
    o.entity_key,
    o.entity_label,
    o.region_code,
    o.period,
    o.period_type,
    o.value,
    o.unit,
    o.suppression_status,
    o.quality_flag,
    o.verification_status,
    o.status,
    o.classification,
    o.dataset_version_id,
    o.source_id
   FROM (public.statistical_observations o
     JOIN public.metrics m ON ((m.id = o.metric_id)))
  WHERE ((m.domain)::text = 'production'::text);
CREATE TABLE public.products (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_products_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_products_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.products_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;
CREATE TABLE public.quizzes (
    id integer NOT NULL,
    course_id integer NOT NULL,
    "position" integer NOT NULL,
    question text NOT NULL,
    options json NOT NULL,
    answer_index integer NOT NULL,
    explanation text
);
CREATE SEQUENCE public.quizzes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.quizzes_id_seq OWNED BY public.quizzes.id;
CREATE TABLE public.regulatory_documents (
    issuing_authority character varying(300),
    jurisdiction character varying(120),
    doc_type character varying(30),
    publication_date character varying(10),
    revision_date character varying(10),
    effective_date character varying(10),
    legal_status text,
    official_url character varying(600),
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_regulatory_documents_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_regulatory_documents_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.regulatory_documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.regulatory_documents_id_seq OWNED BY public.regulatory_documents.id;
CREATE TABLE public.regulatory_versions (
    id integer NOT NULL,
    document_id integer NOT NULL,
    "position" integer NOT NULL,
    label character varying(300) NOT NULL,
    date character varying(10),
    change_summary text
);
CREATE SEQUENCE public.regulatory_versions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.regulatory_versions_id_seq OWNED BY public.regulatory_versions.id;
CREATE TABLE public.reports (
    id integer NOT NULL,
    user_id integer,
    title character varying(300) NOT NULL,
    kind character varying(40) NOT NULL,
    payload json NOT NULL,
    classification character varying(30) NOT NULL,
    created_at timestamp without time zone NOT NULL
);
CREATE SEQUENCE public.reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.reports_id_seq OWNED BY public.reports.id;
CREATE TABLE public.research_publications (
    id integer NOT NULL,
    openalex_id character varying(40) NOT NULL,
    doi character varying(200),
    title text NOT NULL,
    year integer,
    venue character varying(400),
    authors json NOT NULL,
    cited_by_count integer,
    topics json NOT NULL,
    is_open_access boolean,
    url character varying(600),
    query character varying(300),
    theme character varying(80),
    retrieved_at date,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_research_publications_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_research_publications_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.research_publications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.research_publications_id_seq OWNED BY public.research_publications.id;
CREATE TABLE public.review_queue (
    id integer NOT NULL,
    item_type character varying(40) NOT NULL,
    item_ref character varying(200) NOT NULL,
    title character varying(400) NOT NULL,
    state character varying(20) NOT NULL,
    submitted_at timestamp without time zone NOT NULL,
    decided_at timestamp without time zone,
    decided_by integer,
    notes text
);
CREATE SEQUENCE public.review_queue_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.review_queue_id_seq OWNED BY public.review_queue.id;
CREATE TABLE public.safety_controls (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_safety_controls_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_safety_controls_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.safety_controls_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.safety_controls_id_seq OWNED BY public.safety_controls.id;
CREATE TABLE public.saved_views (
    id integer NOT NULL,
    token character varying(40) NOT NULL,
    user_id integer,
    title character varying(200) NOT NULL,
    description text,
    items json NOT NULL,
    classification character varying(30) NOT NULL,
    created_at timestamp without time zone NOT NULL
);
CREATE SEQUENCE public.saved_views_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.saved_views_id_seq OWNED BY public.saved_views.id;
CREATE TABLE public.sectors (
    id integer NOT NULL,
    slug character varying(80) NOT NULL,
    number integer,
    name character varying(200) NOT NULL,
    description text,
    srma character varying(300),
    is_primary boolean NOT NULL,
    source_refs json NOT NULL
);
CREATE SEQUENCE public.sectors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.sectors_id_seq OWNED BY public.sectors.id;
CREATE TABLE public.security_controls (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_security_controls_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_security_controls_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.security_controls_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.security_controls_id_seq OWNED BY public.security_controls.id;
CREATE TABLE public.segments (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_segments_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_segments_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.segments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.segments_id_seq OWNED BY public.segments.id;
CREATE TABLE public.simulation_models (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_simulation_models_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_simulation_models_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.simulation_models_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.simulation_models_id_seq OWNED BY public.simulation_models.id;
CREATE TABLE public.simulation_runs (
    id integer NOT NULL,
    model_slug character varying(120) NOT NULL,
    params json NOT NULL,
    seed integer NOT NULL,
    summary json NOT NULL,
    classification character varying(30) NOT NULL,
    created_at timestamp without time zone NOT NULL
);
CREATE SEQUENCE public.simulation_runs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.simulation_runs_id_seq OWNED BY public.simulation_runs.id;
CREATE TABLE public.sources (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(400) NOT NULL,
    publisher character varying(300),
    url character varying(600),
    license character varying(300),
    access_method character varying(40),
    notes text
);
CREATE SEQUENCE public.sources_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.sources_id_seq OWNED BY public.sources.id;
CREATE SEQUENCE public.statistical_observations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.statistical_observations_id_seq OWNED BY public.statistical_observations.id;
CREATE TABLE public.technologies (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_technologies_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_technologies_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.technologies_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.technologies_id_seq OWNED BY public.technologies.id;
CREATE TABLE public.threat_categories (
    id integer NOT NULL,
    slug character varying(120) NOT NULL,
    name character varying(300) NOT NULL,
    category character varying(160),
    summary text,
    details json NOT NULL,
    extra json NOT NULL,
    source_refs json NOT NULL,
    related json NOT NULL,
    last_verified date,
    sector_id integer,
    status character varying(20) NOT NULL,
    classification character varying(30) NOT NULL,
    CONSTRAINT ck_threat_categories_classification CHECK (((classification)::text = ANY ((ARRAY['public_educational'::character varying, 'public_statistical'::character varying, 'synthetic'::character varying, 'private_organizational'::character varying, 'restricted'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT ck_threat_categories_status CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'validated'::character varying, 'reviewed'::character varying, 'approved'::character varying, 'published'::character varying, 'archived'::character varying])::text[])))
);
CREATE SEQUENCE public.threat_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.threat_categories_id_seq OWNED BY public.threat_categories.id;
CREATE VIEW public.trade_statistics AS
 SELECT o.id,
    m.slug AS metric,
    o.entity_type,
    o.entity_key,
    o.entity_label,
    o.region_code,
    o.period,
    o.period_type,
    o.value,
    o.unit,
    o.suppression_status,
    o.quality_flag,
    o.verification_status,
    o.status,
    o.classification,
    o.dataset_version_id,
    o.source_id
   FROM (public.statistical_observations o
     JOIN public.metrics m ON ((m.id = o.metric_id)))
  WHERE ((m.domain)::text = 'trade'::text);
CREATE TABLE public.user_profiles (
    id integer NOT NULL,
    email character varying(320) NOT NULL,
    display_name character varying(120),
    password_hash character varying(300) NOT NULL,
    role character varying(40) NOT NULL,
    is_active boolean NOT NULL,
    created_at timestamp without time zone NOT NULL
);
CREATE SEQUENCE public.user_profiles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.user_profiles_id_seq OWNED BY public.user_profiles.id;
CREATE TABLE public.user_sessions (
    id integer NOT NULL,
    token_hash character varying(64) NOT NULL,
    csrf_token character varying(64) NOT NULL,
    user_id integer NOT NULL,
    created_at timestamp without time zone NOT NULL,
    expires_at timestamp without time zone NOT NULL
);
CREATE SEQUENCE public.user_sessions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.user_sessions_id_seq OWNED BY public.user_sessions.id;
ALTER TABLE ONLY public.assessment_responses ALTER COLUMN id SET DEFAULT nextval('public.assessment_responses_id_seq'::regclass);
ALTER TABLE ONLY public.assessment_templates ALTER COLUMN id SET DEFAULT nextval('public.assessment_templates_id_seq'::regclass);
ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);
ALTER TABLE ONLY public.bookmarks ALTER COLUMN id SET DEFAULT nextval('public.bookmarks_id_seq'::regclass);
ALTER TABLE ONLY public.chemical_families ALTER COLUMN id SET DEFAULT nextval('public.chemical_families_id_seq'::regclass);
ALTER TABLE ONLY public.chemical_identifiers ALTER COLUMN id SET DEFAULT nextval('public.chemical_identifiers_id_seq'::regclass);
ALTER TABLE ONLY public.chemicals ALTER COLUMN id SET DEFAULT nextval('public.chemicals_id_seq'::regclass);
ALTER TABLE ONLY public.dataset_versions ALTER COLUMN id SET DEFAULT nextval('public.dataset_versions_id_seq'::regclass);
ALTER TABLE ONLY public.datasets ALTER COLUMN id SET DEFAULT nextval('public.datasets_id_seq'::regclass);
ALTER TABLE ONLY public.facility_types ALTER COLUMN id SET DEFAULT nextval('public.facility_types_id_seq'::regclass);
ALTER TABLE ONLY public.geographic_regions ALTER COLUMN id SET DEFAULT nextval('public.geographic_regions_id_seq'::regclass);
ALTER TABLE ONLY public.guidance_topics ALTER COLUMN id SET DEFAULT nextval('public.guidance_topics_id_seq'::regclass);
ALTER TABLE ONLY public.hazard_categories ALTER COLUMN id SET DEFAULT nextval('public.hazard_categories_id_seq'::regclass);
ALTER TABLE ONLY public.incident_lessons ALTER COLUMN id SET DEFAULT nextval('public.incident_lessons_id_seq'::regclass);
ALTER TABLE ONLY public.incidents ALTER COLUMN id SET DEFAULT nextval('public.incidents_id_seq'::regclass);
ALTER TABLE ONLY public.industries ALTER COLUMN id SET DEFAULT nextval('public.industries_id_seq'::regclass);
ALTER TABLE ONLY public.industry_categories ALTER COLUMN id SET DEFAULT nextval('public.industry_categories_id_seq'::regclass);
ALTER TABLE ONLY public.industry_classifications ALTER COLUMN id SET DEFAULT nextval('public.industry_classifications_id_seq'::regclass);
ALTER TABLE ONLY public.industry_relationships ALTER COLUMN id SET DEFAULT nextval('public.industry_relationships_id_seq'::regclass);
ALTER TABLE ONLY public.ingestion_jobs ALTER COLUMN id SET DEFAULT nextval('public.ingestion_jobs_id_seq'::regclass);
ALTER TABLE ONLY public.knowledge_graph_edges ALTER COLUMN id SET DEFAULT nextval('public.knowledge_graph_edges_id_seq'::regclass);
ALTER TABLE ONLY public.knowledge_graph_nodes ALTER COLUMN id SET DEFAULT nextval('public.knowledge_graph_nodes_id_seq'::regclass);
ALTER TABLE ONLY public.learning_courses ALTER COLUMN id SET DEFAULT nextval('public.learning_courses_id_seq'::regclass);
ALTER TABLE ONLY public.learning_modules ALTER COLUMN id SET DEFAULT nextval('public.learning_modules_id_seq'::regclass);
ALTER TABLE ONLY public.materials ALTER COLUMN id SET DEFAULT nextval('public.materials_id_seq'::regclass);
ALTER TABLE ONLY public.metrics ALTER COLUMN id SET DEFAULT nextval('public.metrics_id_seq'::regclass);
ALTER TABLE ONLY public.organization_categories ALTER COLUMN id SET DEFAULT nextval('public.organization_categories_id_seq'::regclass);
ALTER TABLE ONLY public.organizations ALTER COLUMN id SET DEFAULT nextval('public.organizations_id_seq'::regclass);
ALTER TABLE ONLY public.private_assessments ALTER COLUMN id SET DEFAULT nextval('public.private_assessments_id_seq'::regclass);
ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);
ALTER TABLE ONLY public.quizzes ALTER COLUMN id SET DEFAULT nextval('public.quizzes_id_seq'::regclass);
ALTER TABLE ONLY public.regulatory_documents ALTER COLUMN id SET DEFAULT nextval('public.regulatory_documents_id_seq'::regclass);
ALTER TABLE ONLY public.regulatory_versions ALTER COLUMN id SET DEFAULT nextval('public.regulatory_versions_id_seq'::regclass);
ALTER TABLE ONLY public.reports ALTER COLUMN id SET DEFAULT nextval('public.reports_id_seq'::regclass);
ALTER TABLE ONLY public.research_publications ALTER COLUMN id SET DEFAULT nextval('public.research_publications_id_seq'::regclass);
ALTER TABLE ONLY public.review_queue ALTER COLUMN id SET DEFAULT nextval('public.review_queue_id_seq'::regclass);
ALTER TABLE ONLY public.safety_controls ALTER COLUMN id SET DEFAULT nextval('public.safety_controls_id_seq'::regclass);
ALTER TABLE ONLY public.saved_views ALTER COLUMN id SET DEFAULT nextval('public.saved_views_id_seq'::regclass);
ALTER TABLE ONLY public.sectors ALTER COLUMN id SET DEFAULT nextval('public.sectors_id_seq'::regclass);
ALTER TABLE ONLY public.security_controls ALTER COLUMN id SET DEFAULT nextval('public.security_controls_id_seq'::regclass);
ALTER TABLE ONLY public.segments ALTER COLUMN id SET DEFAULT nextval('public.segments_id_seq'::regclass);
ALTER TABLE ONLY public.simulation_models ALTER COLUMN id SET DEFAULT nextval('public.simulation_models_id_seq'::regclass);
ALTER TABLE ONLY public.simulation_runs ALTER COLUMN id SET DEFAULT nextval('public.simulation_runs_id_seq'::regclass);
ALTER TABLE ONLY public.sources ALTER COLUMN id SET DEFAULT nextval('public.sources_id_seq'::regclass);
ALTER TABLE ONLY public.statistical_observations ALTER COLUMN id SET DEFAULT nextval('public.statistical_observations_id_seq'::regclass);
ALTER TABLE ONLY public.technologies ALTER COLUMN id SET DEFAULT nextval('public.technologies_id_seq'::regclass);
ALTER TABLE ONLY public.threat_categories ALTER COLUMN id SET DEFAULT nextval('public.threat_categories_id_seq'::regclass);
ALTER TABLE ONLY public.user_profiles ALTER COLUMN id SET DEFAULT nextval('public.user_profiles_id_seq'::regclass);
ALTER TABLE ONLY public.user_sessions ALTER COLUMN id SET DEFAULT nextval('public.user_sessions_id_seq'::regclass);
ALTER TABLE ONLY public.alembic_version
    ADD CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num);
ALTER TABLE ONLY public.assessment_responses
    ADD CONSTRAINT assessment_responses_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.assessment_templates
    ADD CONSTRAINT assessment_templates_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT bookmarks_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.chemical_families
    ADD CONSTRAINT chemical_families_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.chemical_identifiers
    ADD CONSTRAINT chemical_identifiers_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.chemicals
    ADD CONSTRAINT chemicals_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.dataset_versions
    ADD CONSTRAINT dataset_versions_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.datasets
    ADD CONSTRAINT datasets_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.datasets
    ADD CONSTRAINT datasets_slug_key UNIQUE (slug);
ALTER TABLE ONLY public.facility_types
    ADD CONSTRAINT facility_types_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.geographic_regions
    ADD CONSTRAINT geographic_regions_code_key UNIQUE (code);
ALTER TABLE ONLY public.geographic_regions
    ADD CONSTRAINT geographic_regions_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.guidance_topics
    ADD CONSTRAINT guidance_topics_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.hazard_categories
    ADD CONSTRAINT hazard_categories_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.incident_lessons
    ADD CONSTRAINT incident_lessons_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.incidents
    ADD CONSTRAINT incidents_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.industries
    ADD CONSTRAINT industries_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.industry_categories
    ADD CONSTRAINT industry_categories_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.industry_classifications
    ADD CONSTRAINT industry_classifications_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.industry_relationships
    ADD CONSTRAINT industry_relationships_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.ingestion_jobs
    ADD CONSTRAINT ingestion_jobs_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.knowledge_graph_edges
    ADD CONSTRAINT knowledge_graph_edges_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.knowledge_graph_nodes
    ADD CONSTRAINT knowledge_graph_nodes_key_key UNIQUE (key);
ALTER TABLE ONLY public.knowledge_graph_nodes
    ADD CONSTRAINT knowledge_graph_nodes_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.learning_courses
    ADD CONSTRAINT learning_courses_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.learning_modules
    ADD CONSTRAINT learning_modules_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.materials
    ADD CONSTRAINT materials_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.metrics
    ADD CONSTRAINT metrics_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.metrics
    ADD CONSTRAINT metrics_slug_key UNIQUE (slug);
ALTER TABLE ONLY public.organization_categories
    ADD CONSTRAINT organization_categories_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.organizations
    ADD CONSTRAINT organizations_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.private_assessments
    ADD CONSTRAINT private_assessments_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.quizzes
    ADD CONSTRAINT quizzes_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.regulatory_documents
    ADD CONSTRAINT regulatory_documents_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.regulatory_versions
    ADD CONSTRAINT regulatory_versions_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.research_publications
    ADD CONSTRAINT research_publications_openalex_id_key UNIQUE (openalex_id);
ALTER TABLE ONLY public.research_publications
    ADD CONSTRAINT research_publications_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.review_queue
    ADD CONSTRAINT review_queue_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.safety_controls
    ADD CONSTRAINT safety_controls_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.saved_views
    ADD CONSTRAINT saved_views_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.saved_views
    ADD CONSTRAINT saved_views_token_key UNIQUE (token);
ALTER TABLE ONLY public.sectors
    ADD CONSTRAINT sectors_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.sectors
    ADD CONSTRAINT sectors_slug_key UNIQUE (slug);
ALTER TABLE ONLY public.security_controls
    ADD CONSTRAINT security_controls_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.segments
    ADD CONSTRAINT segments_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.simulation_models
    ADD CONSTRAINT simulation_models_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.simulation_runs
    ADD CONSTRAINT simulation_runs_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.sources
    ADD CONSTRAINT sources_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.sources
    ADD CONSTRAINT sources_slug_key UNIQUE (slug);
ALTER TABLE ONLY public.statistical_observations
    ADD CONSTRAINT statistical_observations_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.technologies
    ADD CONSTRAINT technologies_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.threat_categories
    ADD CONSTRAINT threat_categories_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.assessment_responses
    ADD CONSTRAINT uq_assessment_response UNIQUE (assessment_id, question_key);
ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT uq_bookmark UNIQUE (user_id, path);
ALTER TABLE ONLY public.chemical_identifiers
    ADD CONSTRAINT uq_chem_identifier UNIQUE (chemical_id, system, value);
ALTER TABLE ONLY public.dataset_versions
    ADD CONSTRAINT uq_dataset_version UNIQUE (dataset_id, version_label);
ALTER TABLE ONLY public.industries
    ADD CONSTRAINT uq_industry_system_code UNIQUE (classification_system, code);
ALTER TABLE ONLY public.knowledge_graph_edges
    ADD CONSTRAINT uq_kg_edge UNIQUE (source_key, target_key, rel_type);
ALTER TABLE ONLY public.learning_modules
    ADD CONSTRAINT uq_module_slug UNIQUE (course_id, slug);
ALTER TABLE ONLY public.statistical_observations
    ADD CONSTRAINT uq_observation UNIQUE (metric_id, entity_key, region_code, period, dataset_version_id);
ALTER TABLE ONLY public.user_profiles
    ADD CONSTRAINT user_profiles_email_key UNIQUE (email);
ALTER TABLE ONLY public.user_profiles
    ADD CONSTRAINT user_profiles_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.user_sessions
    ADD CONSTRAINT user_sessions_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.user_sessions
    ADD CONSTRAINT user_sessions_token_hash_key UNIQUE (token_hash);
CREATE INDEX ix_assessment_responses_assessment_id ON public.assessment_responses USING btree (assessment_id);
CREATE INDEX ix_assessment_templates_category ON public.assessment_templates USING btree (category);
CREATE INDEX ix_assessment_templates_classification ON public.assessment_templates USING btree (classification);
CREATE INDEX ix_assessment_templates_sector_id ON public.assessment_templates USING btree (sector_id);
CREATE UNIQUE INDEX ix_assessment_templates_slug ON public.assessment_templates USING btree (slug);
CREATE INDEX ix_assessment_templates_status ON public.assessment_templates USING btree (status);
CREATE INDEX ix_audit_logs_action ON public.audit_logs USING btree (action);
CREATE INDEX ix_audit_logs_at ON public.audit_logs USING btree (at);
CREATE INDEX ix_bookmarks_user_id ON public.bookmarks USING btree (user_id);
CREATE INDEX ix_chemical_families_category ON public.chemical_families USING btree (category);
CREATE INDEX ix_chemical_families_classification ON public.chemical_families USING btree (classification);
CREATE INDEX ix_chemical_families_sector_id ON public.chemical_families USING btree (sector_id);
CREATE UNIQUE INDEX ix_chemical_families_slug ON public.chemical_families USING btree (slug);
CREATE INDEX ix_chemical_families_status ON public.chemical_families USING btree (status);
CREATE INDEX ix_chemical_identifiers_chemical_id ON public.chemical_identifiers USING btree (chemical_id);
CREATE INDEX ix_chemical_identifiers_value ON public.chemical_identifiers USING btree (value);
CREATE INDEX ix_chemicals_cas ON public.chemicals USING btree (cas);
CREATE INDEX ix_chemicals_category ON public.chemicals USING btree (category);
CREATE INDEX ix_chemicals_classification ON public.chemicals USING btree (classification);
CREATE INDEX ix_chemicals_pubchem_cid ON public.chemicals USING btree (pubchem_cid);
CREATE INDEX ix_chemicals_sector_id ON public.chemicals USING btree (sector_id);
CREATE UNIQUE INDEX ix_chemicals_slug ON public.chemicals USING btree (slug);
CREATE INDEX ix_chemicals_status ON public.chemicals USING btree (status);
CREATE INDEX ix_dataset_versions_classification ON public.dataset_versions USING btree (classification);
CREATE INDEX ix_dataset_versions_dataset_id ON public.dataset_versions USING btree (dataset_id);
CREATE INDEX ix_dataset_versions_status ON public.dataset_versions USING btree (status);
CREATE INDEX ix_datasets_source_id ON public.datasets USING btree (source_id);
CREATE INDEX ix_facility_types_category ON public.facility_types USING btree (category);
CREATE INDEX ix_facility_types_classification ON public.facility_types USING btree (classification);
CREATE INDEX ix_facility_types_sector_id ON public.facility_types USING btree (sector_id);
CREATE UNIQUE INDEX ix_facility_types_slug ON public.facility_types USING btree (slug);
CREATE INDEX ix_facility_types_status ON public.facility_types USING btree (status);
CREATE INDEX ix_guidance_topics_category ON public.guidance_topics USING btree (category);
CREATE INDEX ix_guidance_topics_classification ON public.guidance_topics USING btree (classification);
CREATE INDEX ix_guidance_topics_module ON public.guidance_topics USING btree (module);
CREATE INDEX ix_guidance_topics_sector_id ON public.guidance_topics USING btree (sector_id);
CREATE UNIQUE INDEX ix_guidance_topics_slug ON public.guidance_topics USING btree (slug);
CREATE INDEX ix_guidance_topics_status ON public.guidance_topics USING btree (status);
CREATE INDEX ix_hazard_categories_category ON public.hazard_categories USING btree (category);
CREATE INDEX ix_hazard_categories_classification ON public.hazard_categories USING btree (classification);
CREATE INDEX ix_hazard_categories_sector_id ON public.hazard_categories USING btree (sector_id);
CREATE UNIQUE INDEX ix_hazard_categories_slug ON public.hazard_categories USING btree (slug);
CREATE INDEX ix_hazard_categories_status ON public.hazard_categories USING btree (status);
CREATE INDEX ix_incident_lessons_incident_id ON public.incident_lessons USING btree (incident_id);
CREATE INDEX ix_incidents_category ON public.incidents USING btree (category);
CREATE INDEX ix_incidents_classification ON public.incidents USING btree (classification);
CREATE INDEX ix_incidents_incident_category ON public.incidents USING btree (incident_category);
CREATE INDEX ix_incidents_sector_id ON public.incidents USING btree (sector_id);
CREATE UNIQUE INDEX ix_incidents_slug ON public.incidents USING btree (slug);
CREATE INDEX ix_incidents_status ON public.incidents USING btree (status);
CREATE INDEX ix_industries_code ON public.industries USING btree (code);
CREATE INDEX ix_industries_parent_code ON public.industries USING btree (parent_code);
CREATE INDEX ix_industries_sector_id ON public.industries USING btree (sector_id);
CREATE INDEX ix_industry_categories_category ON public.industry_categories USING btree (category);
CREATE INDEX ix_industry_categories_classification ON public.industry_categories USING btree (classification);
CREATE INDEX ix_industry_categories_sector_id ON public.industry_categories USING btree (sector_id);
CREATE UNIQUE INDEX ix_industry_categories_slug ON public.industry_categories USING btree (slug);
CREATE INDEX ix_industry_categories_status ON public.industry_categories USING btree (status);
CREATE INDEX ix_industry_classifications_industry_category_id ON public.industry_classifications USING btree (industry_category_id);
CREATE INDEX ix_industry_classifications_industry_id ON public.industry_classifications USING btree (industry_id);
CREATE INDEX ix_industry_relationships_classification ON public.industry_relationships USING btree (classification);
CREATE INDEX ix_industry_relationships_kind ON public.industry_relationships USING btree (kind);
CREATE INDEX ix_industry_relationships_status ON public.industry_relationships USING btree (status);
CREATE INDEX ix_ingestion_jobs_adapter ON public.ingestion_jobs USING btree (adapter);
CREATE INDEX ix_knowledge_graph_edges_classification ON public.knowledge_graph_edges USING btree (classification);
CREATE INDEX ix_knowledge_graph_edges_rel_type ON public.knowledge_graph_edges USING btree (rel_type);
CREATE INDEX ix_knowledge_graph_edges_source_key ON public.knowledge_graph_edges USING btree (source_key);
CREATE INDEX ix_knowledge_graph_edges_status ON public.knowledge_graph_edges USING btree (status);
CREATE INDEX ix_knowledge_graph_edges_target_key ON public.knowledge_graph_edges USING btree (target_key);
CREATE INDEX ix_knowledge_graph_nodes_classification ON public.knowledge_graph_nodes USING btree (classification);
CREATE INDEX ix_knowledge_graph_nodes_status ON public.knowledge_graph_nodes USING btree (status);
CREATE INDEX ix_knowledge_graph_nodes_type ON public.knowledge_graph_nodes USING btree (type);
CREATE INDEX ix_learning_courses_category ON public.learning_courses USING btree (category);
CREATE INDEX ix_learning_courses_classification ON public.learning_courses USING btree (classification);
CREATE INDEX ix_learning_courses_level ON public.learning_courses USING btree (level);
CREATE INDEX ix_learning_courses_sector_id ON public.learning_courses USING btree (sector_id);
CREATE UNIQUE INDEX ix_learning_courses_slug ON public.learning_courses USING btree (slug);
CREATE INDEX ix_learning_courses_status ON public.learning_courses USING btree (status);
CREATE INDEX ix_learning_modules_course_id ON public.learning_modules USING btree (course_id);
CREATE INDEX ix_materials_category ON public.materials USING btree (category);
CREATE INDEX ix_materials_classification ON public.materials USING btree (classification);
CREATE INDEX ix_materials_sector_id ON public.materials USING btree (sector_id);
CREATE UNIQUE INDEX ix_materials_slug ON public.materials USING btree (slug);
CREATE INDEX ix_materials_status ON public.materials USING btree (status);
CREATE INDEX ix_metrics_domain ON public.metrics USING btree (domain);
CREATE INDEX ix_observation_lookup ON public.statistical_observations USING btree (metric_id, entity_key, region_code, period);
CREATE INDEX ix_organization_categories_category ON public.organization_categories USING btree (category);
CREATE INDEX ix_organization_categories_classification ON public.organization_categories USING btree (classification);
CREATE INDEX ix_organization_categories_sector_id ON public.organization_categories USING btree (sector_id);
CREATE UNIQUE INDEX ix_organization_categories_slug ON public.organization_categories USING btree (slug);
CREATE INDEX ix_organization_categories_status ON public.organization_categories USING btree (status);
CREATE INDEX ix_organizations_category ON public.organizations USING btree (category);
CREATE INDEX ix_organizations_classification ON public.organizations USING btree (classification);
CREATE INDEX ix_organizations_org_type ON public.organizations USING btree (org_type);
CREATE INDEX ix_organizations_sector_id ON public.organizations USING btree (sector_id);
CREATE UNIQUE INDEX ix_organizations_slug ON public.organizations USING btree (slug);
CREATE INDEX ix_organizations_status ON public.organizations USING btree (status);
CREATE INDEX ix_private_assessments_user_id ON public.private_assessments USING btree (user_id);
CREATE INDEX ix_products_category ON public.products USING btree (category);
CREATE INDEX ix_products_classification ON public.products USING btree (classification);
CREATE INDEX ix_products_sector_id ON public.products USING btree (sector_id);
CREATE UNIQUE INDEX ix_products_slug ON public.products USING btree (slug);
CREATE INDEX ix_products_status ON public.products USING btree (status);
CREATE INDEX ix_quizzes_course_id ON public.quizzes USING btree (course_id);
CREATE INDEX ix_regulatory_documents_category ON public.regulatory_documents USING btree (category);
CREATE INDEX ix_regulatory_documents_classification ON public.regulatory_documents USING btree (classification);
CREATE INDEX ix_regulatory_documents_doc_type ON public.regulatory_documents USING btree (doc_type);
CREATE INDEX ix_regulatory_documents_sector_id ON public.regulatory_documents USING btree (sector_id);
CREATE UNIQUE INDEX ix_regulatory_documents_slug ON public.regulatory_documents USING btree (slug);
CREATE INDEX ix_regulatory_documents_status ON public.regulatory_documents USING btree (status);
CREATE INDEX ix_regulatory_versions_document_id ON public.regulatory_versions USING btree (document_id);
CREATE INDEX ix_reports_user_id ON public.reports USING btree (user_id);
CREATE INDEX ix_research_publications_classification ON public.research_publications USING btree (classification);
CREATE INDEX ix_research_publications_status ON public.research_publications USING btree (status);
CREATE INDEX ix_research_publications_theme ON public.research_publications USING btree (theme);
CREATE INDEX ix_research_publications_year ON public.research_publications USING btree (year);
CREATE INDEX ix_review_queue_state ON public.review_queue USING btree (state);
CREATE INDEX ix_safety_controls_category ON public.safety_controls USING btree (category);
CREATE INDEX ix_safety_controls_classification ON public.safety_controls USING btree (classification);
CREATE INDEX ix_safety_controls_sector_id ON public.safety_controls USING btree (sector_id);
CREATE UNIQUE INDEX ix_safety_controls_slug ON public.safety_controls USING btree (slug);
CREATE INDEX ix_safety_controls_status ON public.safety_controls USING btree (status);
CREATE INDEX ix_security_controls_category ON public.security_controls USING btree (category);
CREATE INDEX ix_security_controls_classification ON public.security_controls USING btree (classification);
CREATE INDEX ix_security_controls_sector_id ON public.security_controls USING btree (sector_id);
CREATE UNIQUE INDEX ix_security_controls_slug ON public.security_controls USING btree (slug);
CREATE INDEX ix_security_controls_status ON public.security_controls USING btree (status);
CREATE INDEX ix_segments_category ON public.segments USING btree (category);
CREATE INDEX ix_segments_classification ON public.segments USING btree (classification);
CREATE INDEX ix_segments_sector_id ON public.segments USING btree (sector_id);
CREATE UNIQUE INDEX ix_segments_slug ON public.segments USING btree (slug);
CREATE INDEX ix_segments_status ON public.segments USING btree (status);
CREATE INDEX ix_simulation_models_category ON public.simulation_models USING btree (category);
CREATE INDEX ix_simulation_models_classification ON public.simulation_models USING btree (classification);
CREATE INDEX ix_simulation_models_sector_id ON public.simulation_models USING btree (sector_id);
CREATE UNIQUE INDEX ix_simulation_models_slug ON public.simulation_models USING btree (slug);
CREATE INDEX ix_simulation_models_status ON public.simulation_models USING btree (status);
CREATE INDEX ix_simulation_runs_model_slug ON public.simulation_runs USING btree (model_slug);
CREATE INDEX ix_statistical_observations_classification ON public.statistical_observations USING btree (classification);
CREATE INDEX ix_statistical_observations_dataset_version_id ON public.statistical_observations USING btree (dataset_version_id);
CREATE INDEX ix_statistical_observations_entity_key ON public.statistical_observations USING btree (entity_key);
CREATE INDEX ix_statistical_observations_metric_id ON public.statistical_observations USING btree (metric_id);
CREATE INDEX ix_statistical_observations_period ON public.statistical_observations USING btree (period);
CREATE INDEX ix_statistical_observations_region_code ON public.statistical_observations USING btree (region_code);
CREATE INDEX ix_statistical_observations_source_id ON public.statistical_observations USING btree (source_id);
CREATE INDEX ix_statistical_observations_status ON public.statistical_observations USING btree (status);
CREATE INDEX ix_technologies_category ON public.technologies USING btree (category);
CREATE INDEX ix_technologies_classification ON public.technologies USING btree (classification);
CREATE INDEX ix_technologies_sector_id ON public.technologies USING btree (sector_id);
CREATE UNIQUE INDEX ix_technologies_slug ON public.technologies USING btree (slug);
CREATE INDEX ix_technologies_status ON public.technologies USING btree (status);
CREATE INDEX ix_threat_categories_category ON public.threat_categories USING btree (category);
CREATE INDEX ix_threat_categories_classification ON public.threat_categories USING btree (classification);
CREATE INDEX ix_threat_categories_sector_id ON public.threat_categories USING btree (sector_id);
CREATE UNIQUE INDEX ix_threat_categories_slug ON public.threat_categories USING btree (slug);
CREATE INDEX ix_threat_categories_status ON public.threat_categories USING btree (status);
CREATE INDEX ix_user_sessions_user_id ON public.user_sessions USING btree (user_id);
ALTER TABLE ONLY public.assessment_responses
    ADD CONSTRAINT assessment_responses_assessment_id_fkey FOREIGN KEY (assessment_id) REFERENCES public.private_assessments(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.assessment_templates
    ADD CONSTRAINT assessment_templates_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT bookmarks_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.user_profiles(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.chemical_families
    ADD CONSTRAINT chemical_families_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.chemical_identifiers
    ADD CONSTRAINT chemical_identifiers_chemical_id_fkey FOREIGN KEY (chemical_id) REFERENCES public.chemicals(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.chemicals
    ADD CONSTRAINT chemicals_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.dataset_versions
    ADD CONSTRAINT dataset_versions_dataset_id_fkey FOREIGN KEY (dataset_id) REFERENCES public.datasets(id);
ALTER TABLE ONLY public.datasets
    ADD CONSTRAINT datasets_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.sources(id);
ALTER TABLE ONLY public.facility_types
    ADD CONSTRAINT facility_types_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.guidance_topics
    ADD CONSTRAINT guidance_topics_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.hazard_categories
    ADD CONSTRAINT hazard_categories_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.incident_lessons
    ADD CONSTRAINT incident_lessons_incident_id_fkey FOREIGN KEY (incident_id) REFERENCES public.incidents(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.incidents
    ADD CONSTRAINT incidents_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.industries
    ADD CONSTRAINT industries_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.industry_categories
    ADD CONSTRAINT industry_categories_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.industry_classifications
    ADD CONSTRAINT industry_classifications_industry_category_id_fkey FOREIGN KEY (industry_category_id) REFERENCES public.industry_categories(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.industry_classifications
    ADD CONSTRAINT industry_classifications_industry_id_fkey FOREIGN KEY (industry_id) REFERENCES public.industries(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.knowledge_graph_edges
    ADD CONSTRAINT knowledge_graph_edges_source_key_fkey FOREIGN KEY (source_key) REFERENCES public.knowledge_graph_nodes(key) ON DELETE CASCADE;
ALTER TABLE ONLY public.knowledge_graph_edges
    ADD CONSTRAINT knowledge_graph_edges_target_key_fkey FOREIGN KEY (target_key) REFERENCES public.knowledge_graph_nodes(key) ON DELETE CASCADE;
ALTER TABLE ONLY public.knowledge_graph_nodes
    ADD CONSTRAINT knowledge_graph_nodes_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.learning_courses
    ADD CONSTRAINT learning_courses_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.learning_modules
    ADD CONSTRAINT learning_modules_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.learning_courses(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.materials
    ADD CONSTRAINT materials_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.organization_categories
    ADD CONSTRAINT organization_categories_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.organizations
    ADD CONSTRAINT organizations_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.private_assessments
    ADD CONSTRAINT private_assessments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.user_profiles(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.quizzes
    ADD CONSTRAINT quizzes_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.learning_courses(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.regulatory_documents
    ADD CONSTRAINT regulatory_documents_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.regulatory_versions
    ADD CONSTRAINT regulatory_versions_document_id_fkey FOREIGN KEY (document_id) REFERENCES public.regulatory_documents(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.user_profiles(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.review_queue
    ADD CONSTRAINT review_queue_decided_by_fkey FOREIGN KEY (decided_by) REFERENCES public.user_profiles(id) ON DELETE SET NULL;
ALTER TABLE ONLY public.safety_controls
    ADD CONSTRAINT safety_controls_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.saved_views
    ADD CONSTRAINT saved_views_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.user_profiles(id) ON DELETE SET NULL;
ALTER TABLE ONLY public.security_controls
    ADD CONSTRAINT security_controls_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.segments
    ADD CONSTRAINT segments_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.simulation_models
    ADD CONSTRAINT simulation_models_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.statistical_observations
    ADD CONSTRAINT statistical_observations_dataset_version_id_fkey FOREIGN KEY (dataset_version_id) REFERENCES public.dataset_versions(id);
ALTER TABLE ONLY public.statistical_observations
    ADD CONSTRAINT statistical_observations_metric_id_fkey FOREIGN KEY (metric_id) REFERENCES public.metrics(id);
ALTER TABLE ONLY public.statistical_observations
    ADD CONSTRAINT statistical_observations_region_code_fkey FOREIGN KEY (region_code) REFERENCES public.geographic_regions(code);
ALTER TABLE ONLY public.statistical_observations
    ADD CONSTRAINT statistical_observations_source_id_fkey FOREIGN KEY (source_id) REFERENCES public.sources(id);
ALTER TABLE ONLY public.technologies
    ADD CONSTRAINT technologies_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.threat_categories
    ADD CONSTRAINT threat_categories_sector_id_fkey FOREIGN KEY (sector_id) REFERENCES public.sectors(id);
ALTER TABLE ONLY public.user_sessions
    ADD CONSTRAINT user_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.user_profiles(id) ON DELETE CASCADE;
