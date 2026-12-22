# Seed content format

Each file in this directory is YAML with this shape:

```yaml
table: <table name>            # see list below
sources:                       # OPTIONAL extra sources not already in ../sources.yaml
  - {slug: some-slug, name: "...", publisher: "...", url: "https://...", license: "...", access_method: manual}
items:
  - slug: kebab-case-unique-within-table
    name: Display name
    category: Grouping label used for filters
    summary: One or two plain-language sentences a beginner can follow.
    details:                   # ordered mapping; values are a string or a list of strings
      some_field: text
      other_field: [item, item]
    sources: [source-slug, ...]          # at least one; slugs from ../sources.yaml or this file's `sources`
    related: ["control:network-segmentation", "GUIDED_BY regulation:nist-csf-2"]
    last_verified: 2026-12-14
    # plus table-specific top-level fields listed below
```

`related` entries are knowledge-graph keys `<prefix>:<slug>`, optionally preceded by a relationship
type (default `RELATED_TO`). Allowed types: BELONGS_TO, CLASSIFIED_AS, USED_IN, PRODUCES_CATEGORY,
DEPENDS_ON_CATEGORY, SUPPLIES_CATEGORY, RELATED_TO, REGULATED_BY, GUIDED_BY, PROTECTED_BY,
MITIGATED_BY, ASSOCIATED_WITH, REPORTED_BY, STUDIED_IN, DOCUMENTED_IN, LOCATED_IN_REGION.

Key prefixes: `technology:` `threat:` `control:` `safety:` `guidance:` `facility:` `regulation:`
`incident:` `chemical:` `family:` `industry:<naics code>` `category:` (ecosystem category)
`org:` `sector:` `material:` `course:` `segment:` `source:`.
A key that points at a slug that does not exist is reported by the loader and dropped.

## Tables and their fields

| table | file | prefix | top-level extras | `details` keys (in order) |
|---|---|---|---|---|
| technologies | technologies.yaml | technology | — | layer (enterprise_it / ot / safety / cross), what_it_does, why_it_matters, role_in_manufacturing, related_systems[], safety_considerations, defensive_practices[], standards_and_resources[] |
| threat_categories | threats.yaml | threat | — | business_consequences[], defensive_principles[], prevention[], detection[], incident_response[], recovery[], workforce_education[], guidance[] |
| security_controls | controls.yaml | control | — | csf_function, objective, threats_addressed[] (threat slugs), description, implementation_considerations[], roles[], evidence[], verification[], standards[], limitations, ot_safety_note |
| safety_controls | safety.yaml | safety | — | what_it_is, why_it_matters, key_elements[], common_pitfalls[], related_requirements[] |
| guidance_topics | guidance.yaml | guidance | module (physical-security / emergency-preparedness / resilience) | principles[], checklist[], training_points[] |
| facility_types | facility_types.yaml | facility | — | purpose, economic_role, product_categories[], resource_requirements[], workforce_roles[], manufacturing_functions[], environmental_considerations, safety_practices[], cybersecurity_requirements[], regulations[] (regulation slugs), sustainability_opportunities[] |
| regulatory_documents | regulations.yaml | regulation | issuing_authority, jurisdiction, doc_type (law / regulation / proposed_rule / voluntary_standard / guidance / program), publication_date, revision_date, effective_date, legal_status, official_url, versions[] ({label, date, change_summary}) | scope, applicability, relevant_controls[] |
| incidents | incidents.yaml | incident | date, incident_category, investigation_status, official_url, lessons[] ({lesson, kind: safety_lesson / defensive_recommendation, evidence_status: verified / preliminary / unverified}) | documented_facts[], consequences, findings[], unknowns[], remediation |
| chemical_families | chemical_families.yaml | family | — | (free) |
| chemicals | chemicals.yaml | chemical | iupac_name, synonyms[], cas, pubchem_cid, families[] (family slugs) | classification, physical_description, industrial_applications[], consumer_applications[], environmental_considerations, occupational_safety, hazard_communication, safety_links[] (URLs), industries[] (NAICS codes) |
| materials | materials.yaml | material | — | what_it_is, role_in_chemical_sector, typical_sources[], derived_product_categories[], resilience_considerations |
| segments | segments.yaml | segment | naics[] (codes) | what_it_is, why_it_matters, major_product_families[], value_chain[], key_uses[], trends[], sustainability, sections[] (optional extra `Heading :: paragraph` strings) |
| organizations | organizations.yaml | org | website, hq_country, org_type, parent (org slug) | industry_categories[], product_families[], research_areas[], sustainability, safety_commitments, educational_resources[] |
| industry_categories | ecosystem.yaml | category | crosswalk[] ({system, code, title, note}) | role, examples[], relationship_to_naics_325 |
| learning_courses | courses.yaml | course | level (beginner / intermediate / advanced), modules[] ({slug, title, body[] paragraphs, key_terms[] ({term, definition}), see_also[] (app routes)}), quiz[] ({q, options[], answer (0-based index), explain}) | objectives[], further_reading[] |

Dates are ISO `YYYY-MM-DD` (or `YYYY` when only the year is certain); use `null` when unknown.
Never invent statistics, citations, CAS numbers or URLs. Omit what you cannot support.
