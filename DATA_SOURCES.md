# Data sources

_Generated from the source registry by `scripts/generate_data_docs.py`; edit `data/seeds/sources.yaml`, not this file._

Every statistic and every content record in the Atlas cites one or more of the sources below. A source being listed does **not** mean all of its data is loaded: the **Datasets** table shows exactly what is in the database, and the status column is the truth about coverage.

## Datasets

| Dataset | Source | Status | Version (retrieved) | Rows | Update frequency | Coverage | Limitations |
|---|---|---|---|---|---|---|---|
| **BLS price and employment series for chemical manufacturing** (`bls-chemical-series`) | Producer Price Index | Loaded | 2026-12-14 | 1,063 | Monthly | United States; most recent ten years, monthly | Index values are relative to each series' base period and are not comparable in level across series. Recent months are preliminary and subject to revision. CES employment is a sample-based estimate. |
| **Chemical Data Reporting cycle summary** (`epa-cdr-summary`) | Chemical Data Reporting | Loaded | 2026-12-14 | 2 | Approximately every four years | United States; 2024 cycle covers 2020-2023 | CDR covers chemicals manufactured or imported above reporting thresholds at reporting sites; it is not a count of all chemicals in commerce and excludes exempt substances and below-threshold volumes. |
| **County Business Patterns - chemical manufacturing by state** (`census-cbp-naics325`) | County Business Patterns | Loaded | 2026-12-14 | 5,148 | Annual | United States and states; reference years 2017, 2022 and 2023 | CBP covers establishments with paid employees and excludes most government and some other activities. Since 2017 CBP withholds cells with fewer than three establishments and infuses noise into employment and payroll; noise flags are preserved. Missing state/industry rows are stored as suppressed, never as zero. CBP counts are not directly comparable to Economic Census counts. |
| **Economic Census highlights for chemical manufacturing (2017 and 2022)** (`census-story-2026-figures`) | Chemical Manufacturers Produce Everything from Medicine to Fertilizer (America Counts story) | Loaded | 2026-12-14 | 11 | Economic Census is conducted every five years | United States, NAICS 325, reference years 2017 and 2022 | Secondary publication of Economic Census results. Economic Census counts differ from County Business Patterns counts because the programs differ in scope, timing and methodology. |
| **FAOSTAT Fertilizers by Nutrient - United States** (`faostat-fertilizers-nutrient`) | FAOSTAT - Fertilizers by Nutrient | Loaded | 2026-12-14 | 768 | Annual | United States; 1961 to latest available year | FAOSTAT harmonises national reporting and fills gaps with estimates and imputations; flagged values are not official national statistics. Nutrient tonnes are not product tonnes. |
| **OpenAlex research metadata snapshot** (`openalex-chemical-sector-works`) | OpenAlex | Loaded | 2026-12-14 | 106 | On demand | Global scholarly literature | Search relevance is automated; inclusion does not imply endorsement or quality review. Citation counts change over time. |
| **PubChem compound identifiers and computed properties** (`pubchem-compound-properties`) | PubChem | Loaded | 2026-12-14 | 49 | On demand | Encyclopedia substances | Computed properties describe a single representative structure. Mixtures, polymers and product families do not have a single PubChem compound record. |
| **Toxics Release Inventory - chemical manufacturing aggregates** (`epa-tri-naics325`) | Toxics Release Inventory | Loaded | 2026-12-14 | 2,360 | Annual | United States and states; reporting year 2023 | TRI covers listed chemicals at facilities meeting reporting thresholds; it is not a census of all releases. A reported quantity is not a measure of human exposure, toxicity, environmental harm or regulatory violation. Off-site transfers can be counted by both sender and receiver in other TRI products; totals here follow the Basic file columns. |
| **U.S. international trade in chemical products (NAICS basis)** (`census-trade-naics325`) | U.S. International Trade Data | **Not loaded** | — | — | Monthly | United States; not yet ingested | Requires a Census API key; no version has been ingested yet. Trade classified by product NAICS, not by the industry of the exporter. Nominal dollars. |
| **U.S. state boundaries (generalised 1:10m)** (`us-states-geometry`) | us-atlas (U.S. Census Bureau cartographic boundary files, pre-built TopoJSON) | **Not loaded** | — | — | Static | 50 states and District of Columbia | Generalised boundaries for thematic mapping only. |

## How to refresh a dataset

```bash
uv run atlas ingest <cbp|bls|faostat|tri|pubchem|openalex|trade>   # download, validate, store as a new version (status: validated)
uv run atlas review list                                           # see the review queue
uv run atlas review approve <id>                                   # publish (administrator action; also available at /admin)
```

`trade` needs a free Census API key in `ATLAS_CENSUS_API_KEY`. Snapshots are written to `data/seeds/snapshots/<dataset>/<date>.json` so a clone can be seeded without network access. Raw downloads go to `data/raw/` (git-ignored). Facility-level source files (EPA TRI) are aggregated in memory to state and national totals; facility rows are never stored.

## Source registry

| Source | Publisher | Licence or terms | Access | Used for |
|---|---|---|---|---|
| [Center for Chemical Process Safety](https://www.aiche.org/ccps) | American Institute of Chemical Engineers | Copyrighted (summarised only) | manual | — |
| Applied Insight editorial content | Applied Insight | Educational content written for this platform | manual | Explanatory text written for the Atlas. Not a statistical source. |
| Applied Insight synthetic data | Applied Insight | Fictional data | generated | Fictional networks and parameters used only by the Simulation Laboratory. |
| [Crossref REST API](https://www.crossref.org/) | Crossref | Metadata facts are not copyrightable; see Crossref terms | api | — |
| [ChemLock voluntary chemical security program](https://www.cisa.gov/resources-tools/programs/chemlock) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Chemical Facility Anti-Terrorism Standards (CFATS)](https://www.cisa.gov/resources-tools/programs/chemical-facility-anti-terrorism-standards-cfats) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Chemical Sector](https://www.cisa.gov/topics/critical-infrastructure-security-and-resilience/critical-infrastructure-sectors/chemical-sector) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Critical Infrastructure Sectors](https://www.cisa.gov/topics/critical-infrastructure-security-and-resilience/critical-infrastructure-sectors) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Cross-Sector Cybersecurity Performance Goals](https://www.cisa.gov/cross-sector-cybersecurity-performance-goals) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Industrial Control Systems resources](https://www.cisa.gov/topics/industrial-control-systems) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Resilience in a Time of Uncertainty: National Chemical Security During the CFATS Lapse](https://www.cisa.gov/news-events/news/resilience-time-uncertainty-national-chemical-security-during-cfats-lapse) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [StopRansomware Guide](https://www.cisa.gov/stopransomware) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [National Incident Management System](https://www.fema.gov/emergency-managers/nims) | Federal Emergency Management Agency | U.S. Government work (public domain) | manual | — |
| [National Preparedness](https://www.fema.gov/emergency-managers/national-preparedness) | Federal Emergency Management Agency | U.S. Government work (public domain) | manual | — |
| [Final report on February 2021 freeze](https://ferc.gov/news-events/news/final-report-february-2021-freeze-underscores-winterization-recommendations) | Federal Energy Regulatory Commission / NERC | U.S. Government work (public domain) | manual | — |
| [Hazard Communication Standard; extension of compliance dates (15 Jan 2026)](https://www.federalregister.gov/documents/2026/01/15/2026-00653/hazard-communication-standard) | Federal Register / Occupational Safety and Health Administration | U.S. Government work (public domain) | manual | — |
| [Accidental Release Prevention Requirements: Risk Management Programs Under the Clean Air Act; Common Sense Approach to Chemical Accident Prevention (proposed rule, 24 Feb 2026)](https://www.federalregister.gov/documents/2026/02/24/2026-03633/accidental-release-prevention-requirements-risk-management-programs-under-the-clean-air-act-common) | Federal Register / U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [FAOSTAT - Fertilizers by Nutrient](https://www.fao.org/faostat/en/#data/RFN) | Food and Agriculture Organization of the United Nations | CC BY 4.0 | bulk_download | — |
| [IEC 61511](https://webstore.iec.ch/en/publication/24241) | IEC | Copyrighted standard (summarised only) | manual | — |
| [ISO 14001](https://www.iso.org/standard/60857.html) | ISO | Copyrighted standard (summarised only) | manual | — |
| [ISO 14001:2026 published](https://www.iso.org/news/2026/04/iso-14001-2026-published) | ISO | Copyrighted (summarised only) | manual | — |
| [ISO 22301](https://www.iso.org/standard/75106.html) | ISO | Copyrighted standard (summarised only) | manual | — |
| [ISO 45001](https://www.iso.org/standard/63787.html) | ISO | Copyrighted standard (summarised only) | manual | — |
| [ISO/IEC 27001](https://www.iso.org/standard/27001) | ISO/IEC | Copyrighted standard (summarised only) | manual | — |
| [ISA/IEC 62443 series](https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards) | International Society of Automation / IEC | Copyrighted standard (summarised only) | manual | — |
| [us-atlas (U.S. Census Bureau cartographic boundary files, pre-built TopoJSON)](https://github.com/topojson/us-atlas) | Mike Bostock / U.S. Census Bureau | ISC (data public domain) | bulk_download | — |
| [Cybersecurity Framework 2.0](https://www.nist.gov/cyberframework) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-61, Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-82 Rev. 3, Guide to Operational Technology (OT) Security](https://csrc.nist.gov/pubs/sp/800/82/r3/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [PubChem](https://pubchem.ncbi.nlm.nih.gov/) | National Library of Medicine, National Institutes of Health | Public domain; individual depositor data may carry its own terms | api | PUG REST; usage policy limits clients to 5 requests per second. |
| [Hazard Communication](https://www.osha.gov/hazcom) | Occupational Safety and Health Administration | U.S. Government work (public domain) | manual | — |
| [Process Safety Management](https://www.osha.gov/process-safety-management) | Occupational Safety and Health Administration | U.S. Government work (public domain) | manual | — |
| [OECD Data Explorer](https://data-explorer.oecd.org/) | Organisation for Economic Co-operation and Development | OECD terms and conditions | api | — |
| [OpenAlex](https://openalex.org/) | OurResearch | CC0 | api | Keyless requests share a small daily budget per IP address; set OPENALEX_API_KEY for reliable use. |
| [Hazardous Materials Regulations](https://www.phmsa.dot.gov/hazmat) | Pipeline and Hazardous Materials Safety Administration | U.S. Government work (public domain) | manual | — |
| Organizations' own public websites | Respective organizations | Facts summarised; no content reproduced | manual | Name, website, headquarters country and broad product families as publicly described by each organization. No financial figures are stored; those are to be ingested from SEC EDGAR. |
| [ATT&CK for ICS (defensive knowledge base)](https://attack.mitre.org/matrices/ics/) | The MITRE Corporation | MITRE ATT&CK terms of use | manual | — |
| [Input-Output Accounts](https://www.bea.gov/data/industries/input-output-accounts-data) | U.S. Bureau of Economic Analysis | U.S. Government work (public domain) | api_key_required | — |
| [Current Employment Statistics](https://www.bls.gov/ces/) | U.S. Bureau of Labor Statistics | U.S. Government work (public domain) | api | — |
| [Producer Price Index](https://www.bls.gov/ppi/) | U.S. Bureau of Labor Statistics | U.S. Government work (public domain) | api | BLS Public Data API v1 (no key; 10-year window, 25 queries per day). |
| [Chemical Manufacturers Produce Everything from Medicine to Fertilizer (America Counts story)](https://www.census.gov/library/stories/2026/03/chemical-manufacturing.html) | U.S. Census Bureau | U.S. Government work (public domain) | manual | Published 2026-03-05, revised 2026-09-28. Figures transcribed manually and checked against the page on 2026-12-14. |
| [County Business Patterns](https://www.census.gov/programs-surveys/cbp.html) | U.S. Census Bureau | U.S. Government work (public domain) | bulk_download | State and U.S. complete files downloaded from www2.census.gov/programs-surveys/cbp/datasets/. |
| [Economic Census](https://www.census.gov/programs-surveys/economic-census.html) | U.S. Census Bureau | U.S. Government work (public domain) | api_key_required | The Census Data API requires a free API key (verified 2026-12-14: keyless requests are redirected to missing_key.html). |
| [North American Industry Classification System (2022)](https://www.census.gov/naics/) | U.S. Census Bureau | U.S. Government work (public domain) | manual | — |
| [U.S. International Trade Data](https://www.census.gov/foreign-trade/index.html) | U.S. Census Bureau | U.S. Government work (public domain) | api_key_required | — |
| [Arkema Inc. Chemical Plant Fire - investigation](https://www.csb.gov/arkema-inc-chemical-plant-fire-/) | U.S. Chemical Safety Board | U.S. Government work (public domain) | manual | — |
| [Bio-Lab Lake Charles Chemical Fire and Release - investigation](https://www.csb.gov/bio-lab-lake-charles-chemical-fire-and-release-/) | U.S. Chemical Safety Board | U.S. Government work (public domain) | manual | — |
| [CSB Releases Final Report into Fatal 2014 Incident at DuPont La Porte Facility](https://www.csb.gov/-csb-releases-final-report-into-fatal-2014-incident-at-dupont-la-porte-facility-final-report-cites-numerous-safety-deficiencies/) | U.S. Chemical Safety Board | U.S. Government work (public domain) | manual | — |
| [CSB news release on the T2 Laboratories final report](https://www.csb.gov/csb-finds-t2-laboratories-explosion-caused-by-failure-of-cooling-system-resulting-in-runaway-chemical-reaction-report-notes-company-did-not-recognize-hazards-of-chemical-process/) | U.S. Chemical Safety Board | U.S. Government work (public domain) | manual | — |
| [CSB news release on the final report into the March 2005 BP Texas City disaster](https://www.csb.gov/u-s-chemical-safety-board-concludes-organizational-and-safety-deficiencies-at-all-levels-of-the-bp-corporation-caused-march-2005-texas-city-disaster-that-killed-15-injured-180/) | U.S. Chemical Safety Board | U.S. Government work (public domain) | manual | — |
| [Freedom Industries Chemical Release - investigation](https://www.csb.gov/freedom-industries-chemical-release-/) | U.S. Chemical Safety Board | U.S. Government work (public domain) | manual | — |
| [U.S. Chemical Safety and Hazard Investigation Board](https://www.csb.gov/) | U.S. Chemical Safety Board | U.S. Government work (public domain) | manual | — |
| [West Fertilizer Explosion and Fire - investigation](https://www.csb.gov/west-fertilizer-explosion-and-fire-/) | U.S. Chemical Safety Board | U.S. Government work (public domain) | manual | — |
| [Williams Olefins Plant Explosion and Fire - investigation](https://www.csb.gov/williams-olefins-plant-explosion-and-fire-/) | U.S. Chemical Safety Board | U.S. Government work (public domain) | manual | — |
| [Economic Research Service - Fertilizer Use and Price](https://www.ers.usda.gov/data-products/fertilizer-use-and-price) | U.S. Department of Agriculture | U.S. Government work (public domain) | manual | — |
| [National Agricultural Statistics Service](https://www.nass.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | api_key_required | — |
| [Colonial Pipeline Cyber Incident](https://www.energy.gov/ceser/colonial-pipeline-cyber-incident) | U.S. Department of Energy | U.S. Government work (public domain) | manual | — |
| [Today in Energy: February 2021 winter weather and Gulf Coast petrochemical feedstock demand](https://www.eia.gov/todayinenergy/detail.php?id=48016) | U.S. Energy Information Administration | U.S. Government work (public domain) | manual | — |
| [U.S. Energy Information Administration Open Data](https://www.eia.gov/opendata/) | U.S. Energy Information Administration | U.S. Government work (public domain) | api_key_required | — |
| [Chemical Data Reporting](https://www.epa.gov/chemical-data-reporting/access-cdr-data) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Clean Air Act overview](https://www.epa.gov/clean-air-act-overview) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Clean Water Act summary](https://www.epa.gov/laws-regulations/summary-clean-water-act) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Emergency Planning and Community Right-to-Know Act resources](https://www.epa.gov/epcra) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Green Chemistry program](https://www.epa.gov/greenchemistry) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Pollution Prevention (P2)](https://www.epa.gov/p2) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Resource Conservation and Recovery Act resources](https://www.epa.gov/rcra) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Risk Management Program](https://www.epa.gov/rmp) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Risk Management Program Safer Communities by Chemical Accident Prevention Final Rule](https://www.epa.gov/rmp/risk-management-program-safer-communities-chemical-accident-prevention-final-rule) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Toxic Substances Control Act resources](https://www.epa.gov/laws-regulations/summary-toxic-substances-control-act) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Toxics Release Inventory](https://www.epa.gov/toxics-release-inventory-tri-program) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | bulk_download | TRI Basic Data Files; aggregated to state and national level before storage. Facility-level rows are not stored. |
| [National Minerals Information Center](https://www.usgs.gov/centers/national-minerals-information-center) | U.S. Geological Survey | U.S. Government work (public domain) | manual | — |
| [Electronic Code of Federal Regulations](https://www.ecfr.gov/) | U.S. Government Publishing Office / Office of the Federal Register | U.S. Government work (public domain) | manual | — |
| [USITC DataWeb](https://dataweb.usitc.gov/) | U.S. International Trade Commission | U.S. Government work (public domain) | account_required | — |
| [EDGAR](https://www.sec.gov/edgar) | U.S. Securities and Exchange Commission | U.S. Government work (public domain) | api | — |
| [Merck & Co., Inc. Form 10-K for fiscal year 2017](https://www.sec.gov/Archives/edgar/data/310158/000031015818000005/mrk1231201710k.htm) | U.S. Securities and Exchange Commission (EDGAR) | Public filing | manual | — |
| [UN Comtrade](https://comtradeplus.un.org/) | United Nations Statistics Division | UN Comtrade terms of use | api_key_required | — |
