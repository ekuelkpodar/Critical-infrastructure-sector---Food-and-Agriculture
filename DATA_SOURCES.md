# Data sources

_Generated from the source registry by `scripts/generate_data_docs.py`; edit `data/seeds/sources.yaml`, not this file._

Every statistic and every content record in the Atlas cites one or more of the sources below. A source being listed does **not** mean all of its data is loaded: the **Datasets** table shows exactly what is in the database, and the status column is the truth about coverage.

## Datasets

| Dataset | Source | Status | Version (retrieved) | Rows | Update frequency | Coverage | Limitations |
|---|---|---|---|---|---|---|---|
| **BLS food price indexes and food-industry employment** (`bls-food-series`) | Producer Price Index | Loaded | 2026-12-20 | 4,780 | Monthly | United States, monthly, about 20 years | Index levels (not prices); CPI is U.S. city average, not seasonally adjusted. API v1 returns at most ten years per request. |
| **Census of Agriculture state summary (farms, land in farms, market value of products sold)** (`nass-census-agriculture-states`) | Census of Agriculture | **Not loaded** | — | — | Every five years | Planned: United States and states, 2017 and 2022 | Not loaded: no API key was available in the authoring environment. |
| **County Business Patterns - food and agriculture industries** (`census-cbp-food-agriculture`) | County Business Patterns | Loaded | 2026-12-20 | 10,764 | Annual | United States and states, 2017, 2022, 2023 | Excludes crop and animal production (NAICS 111-112), self-employed and most government employment. Noise infusion applies. 2017 and 2022 use NAICS 2017; 2023 uses NAICS 2022. |
| **ERS Farm Income and Wealth Statistics (U.S. and states)** (`ers-farm-income`) | Farm Income and Wealth Statistics | Loaded | 2026-12-20 | 53,222 | Three releases a year (February, September, December) | United States and 50 states, 2000-2026 (2026 forecast) | Nominal dollars. State estimates are derived from survey and administrative data and are revised. Cash receipts are sales, not production value; a commodity's receipts are counted in the state of sale. |
| **ERS Food Dollar Series (nominal)** (`ers-food-dollar`) | Food Dollar Series | Loaded | 2026-12-20 | 19,665 | Annual | United States, 2007-2025 | Model-based estimates from input-output accounts, not observed transactions. Cents are per domestic food dollar (imports are accounted separately). The 2011-based model series is not combined with earlier model vintages. |
| **ERS Food Expenditure Series (nominal, without taxes and tips)** (`ers-food-expenditure`) | Food Expenditure Series | Loaded | 2026-12-20 | 261 | Annual | United States, 1997 onward | Nominal dollars; includes purchases by all purchasers (households, government, businesses). Outlet categories follow ERS definitions. |
| **ERS household food security statistics** (`ers-food-security`) | Food Security in the U.S. - Key Statistics and Graphics | Loaded | 2026-12-20 | 152 | Annual (report each fall/winter) | United States 2001-2024; states and DC 2022-2024 average | Survey estimates (CPS Food Security Supplement) with sampling error. State figures are three-year averages and are not comparable to single-year national figures. |
| **FAOSTAT Fertilizers by Nutrient (United States)** (`faostat-fertilizers-nutrient`) | FAOSTAT | Loaded | 2026-12-14 | 768 | Annual | United States, 1961-2024 | Tonnes of nutrient, not product. Agricultural use is not apparent consumption. Some years estimated or imputed. |
| **FAOSTAT agricultural trade (United States)** (`faostat-trade-crops-livestock`) | FAOSTAT | Loaded | 2026-12-20 | 2,448 | Annual | United States, 1991-2024 | FAO item definitions differ from U.S. HS-based and BICO groupings, so totals differ from USDA FAS/ERS figures. Values are nominal. |
| **FAOSTAT crops and livestock production (United States)** (`faostat-crops-livestock`) | FAOSTAT | Loaded | 2026-12-20 | 5,312 | Annual | United States, 1961-2024 | FAO harmonises national data into international item definitions; some years are FAO estimates or imputations (see flag). For official U.S. series use USDA NASS. |
| **OpenAlex research works on food and agriculture** (`openalex-food-agriculture-works`) | OpenAlex | Loaded | 2026-12-20 | 121 | On demand | Works published 2005 onward | Automated selection; inclusion is not an endorsement. |
| **SNAP national participation and costs** (`fns-snap-national`) | SNAP Data Tables | Loaded | 2026-12-20 | 228 | Monthly updates to the latest year | United States, FY1969-FY2025 | Fiscal years (October-September). FNS states all data are subject to revision. National totals only. |

## How to refresh a dataset

```bash
uv run atlas ingest <adapter>        # download, validate, store as a new version (status: validated)
uv run atlas review list             # see the review queue
uv run atlas review approve <id>     # publish (administrator action; also available at /admin)
```

Adapters: `cbp`, `bls`, `faostat-fertilizer`, `faostat-production`, `faostat-trade`, `ers-food-dollar`, `ers-farm-income`, `ers-food-security`, `ers-food-expenditure`, `fns-snap`, `openalex`, `nass-census`.

`nass-census` needs a free USDA NASS Quick Stats key in `ATLAS_NASS_API_KEY`; every other adapter works without any key. Snapshots are written to `data/seeds/snapshots/<dataset>/<label>.json.gz` so a clone can be seeded without network access. Raw downloads go to `data/raw/` (git-ignored). Sources published below the state level (NASS county tables) are aggregated in memory to state and national totals before anything is stored; no farm, field or facility row is ever written.

## Source registry

| Source | Publisher | Licence or terms | Access | Used for |
|---|---|---|---|---|
| [American Farm Bureau Federation](https://www.fb.org/) | AFBF | Facts summarised; no content reproduced | manual | — |
| [Association of Public and Land-grant Universities](https://www.aplu.org/) | APLU | Facts summarised; no content reproduced | manual | — |
| Applied Insight editorial content | Applied Insight | Educational content written for this platform | manual | Explanatory text written for the Atlas. Not a statistical source. |
| Applied Insight synthetic data | Applied Insight | Fictional data | generated | Fictional networks and parameters used only by the Simulation Laboratory. |
| [Centers for Disease Control and Prevention](https://www.cdc.gov/) | CDC | Public domain (U.S. Government work) | manual | — |
| [CGIAR](https://www.cgiar.org/) | CGIAR | Facts summarised; no content reproduced | manual | — |
| [California's Short-Lived Climate Pollutant Reduction Strategy (SB 1383 organic waste reduction)](https://calrecycle.ca.gov/organics/slcp/) | California Department of Resources Recycling and Recovery (CalRecycle) | State government work (summarised only) | manual | — |
| [2008-2009 Salmonella Outbreak Linked to Peanut Butter](https://archive.cdc.gov/www_cdc_gov/salmonella/2009/peanut-butter-2008-2009.html) | Centers for Disease Control and Prevention | U.S. Government work (public domain) | manual | — |
| [2011 Outbreak of Listeria Infections Linked to Whole Cantaloupes from Jensen Farms, Colorado](https://archive.cdc.gov/www_cdc_gov/listeria/outbreaks/cantaloupes-jensen-farms/index.html) | Centers for Disease Control and Prevention | U.S. Government work (public domain) | manual | — |
| [2018 E. coli Outbreak Linked to Romaine Lettuce A (final update)](https://archive.cdc.gov/www_cdc_gov/ecoli/2018/o157h7-04-18/index.html) | Centers for Disease Control and Prevention | U.S. Government work (public domain) | manual | — |
| [Cronobacter Outbreak Linked to Powdered Infant Formula (2022)](https://www.cdc.gov/cronobacter/outbreaks/formula-2022/index.html) | Centers for Disease Control and Prevention | U.S. Government work (public domain) | manual | — |
| [Food Safety](https://www.cdc.gov/food-safety/) | Centers for Disease Control and Prevention | U.S. Government work (public domain) | manual | — |
| [Foodborne outbreak investigation notices](https://www.cdc.gov/foodborne-outbreaks/) | Centers for Disease Control and Prevention | U.S. Government work (public domain) | manual | — |
| [One Health](https://www.cdc.gov/one-health/) | Centers for Disease Control and Prevention | U.S. Government work (public domain) | manual | — |
| [Update: COVID-19 Among Workers in Meat and Poultry Processing Facilities - United States, April-May 2020 (MMWR 69(27))](https://www.cdc.gov/mmwr/volumes/69/wr/mm6927e2.htm) | Centers for Disease Control and Prevention | U.S. Government work (public domain) | manual | — |
| [H.R.1 - An Act to provide for reconciliation pursuant to title II of H. Con. Res. 14 (Pub. L. 119-21)](https://www.congress.gov/bill/119th-congress/house-bill/1) | Congress.gov | U.S. Government work (public domain) | manual | — |
| [H.R.2 - Agriculture Improvement Act of 2018 (Pub. L. 115-334)](https://www.congress.gov/bill/115th-congress/house-bill/2) | Congress.gov | U.S. Government work (public domain) | manual | — |
| [H.R.2751 - FDA Food Safety Modernization Act (Pub. L. 111-353)](https://www.congress.gov/bill/111th-congress/house-bill/2751) | Congress.gov | U.S. Government work (public domain) | manual | — |
| [H.R.3448 - Public Health Security and Bioterrorism Preparedness and Response Act of 2002 (Pub. L. 107-188)](https://www.congress.gov/bill/107th-congress/house-bill/3448) | Congress.gov | U.S. Government work (public domain) | manual | — |
| [Consumer Brands Association](https://consumerbrandsassociation.org/) | Consumer Brands Association | Facts summarised; no content reproduced | manual | — |
| [Crossref REST API](https://www.crossref.org/) | Crossref | Metadata facts are not copyrightable; see Crossref terms | api | — |
| [ChemLock voluntary chemical security program](https://www.cisa.gov/resources-tools/programs/chemlock) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Critical Infrastructure Sectors](https://www.cisa.gov/topics/critical-infrastructure-security-and-resilience/critical-infrastructure-sectors) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Cross-Sector Cybersecurity Performance Goals](https://www.cisa.gov/cross-sector-cybersecurity-performance-goals) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Cyber Incident Reporting for Critical Infrastructure Act of 2022 (CIRCIA)](https://www.cisa.gov/topics/cyber-threats-and-advisories/information-sharing/cyber-incident-reporting-critical-infrastructure-act-2022-circia) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Food and Agriculture Sector](https://www.cisa.gov/topics/critical-infrastructure-security-and-resilience/critical-infrastructure-sectors/food-and-agriculture-sector) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | Sector description quoted in the overview; figures (1.9 million farms, over 700,000 restaurants, more than 220,000 registered facilities, 5.6% of GDP, 10.4% of employment) read from the live page and verified 2026-12-20. |
| [Industrial Control Systems resources](https://www.cisa.gov/topics/industrial-control-systems) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [National Security Memorandum on Critical Infrastructure Security and Resilience](https://www.cisa.gov/national-security-memorandum-critical-infrastructure-security-and-resilience) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Positioning, navigation and timing resilience resources](https://www.cisa.gov/topics/risk-management/positioning-navigation-and-timing) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [StopRansomware Guide](https://www.cisa.gov/stopransomware) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Joint Cybersecurity Advisory AA21-291A: BlackMatter Ransomware](https://www.cisa.gov/news-events/cybersecurity-advisories/aa21-291a) | Cybersecurity and Infrastructure Security Agency, FBI and NSA | U.S. Government work (public domain) | manual | — |
| [U.S. Environmental Protection Agency](https://www.epa.gov/) | EPA | Public domain (U.S. Government work) | manual | — |
| [21 CFR Part 1 Subpart S (Additional Traceability Records for Certain Foods)](https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-1/subpart-S) | Electronic Code of Federal Regulations | U.S. Government work (public domain) | manual | — |
| [21 CFR Part 117 (Current Good Manufacturing Practice, Hazard Analysis, and Risk-Based Preventive Controls for Human Food)](https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-117) | Electronic Code of Federal Regulations | U.S. Government work (public domain) | manual | — |
| [Food and Agriculture Organization of the United Nations](https://www.fao.org/) | FAO | CC BY 4.0 (most content) | manual | — |
| [Codex Alimentarius](https://www.fao.org/fao-who-codexalimentarius/en/) | FAO/WHO Codex Alimentarius Commission | FAO/WHO terms (summarised only) | manual | — |
| [Federal Bureau of Investigation](https://www.fbi.gov/) | FBI | Public domain (U.S. Government work) | manual | — |
| [FMI – The Food Industry Association](https://www.fmi.org/) | FMI | Facts summarised; no content reproduced | manual | — |
| [Unmanned Aircraft Systems (UAS)](https://www.faa.gov/uas) | Federal Aviation Administration | U.S. Government work (public domain) | manual | — |
| [FBI Private Industry Notification 20210901-001: Cyber Criminal Actors Targeting the Food and Agriculture Sector with Ransomware Attacks](https://www.ic3.gov/CSA/2021/210907.pdf) | Federal Bureau of Investigation | U.S. Government work (public domain) | manual | — |
| [FBI Private Industry Notification: ransomware attacks on agricultural cooperatives (2022)](https://www.ic3.gov/CSA/2022/220420-2.pdf) | Federal Bureau of Investigation | U.S. Government work (public domain) | manual | — |
| [National Incident Management System](https://www.fema.gov/emergency-managers/nims) | Federal Emergency Management Agency | U.S. Government work (public domain) | manual | — |
| [National Preparedness](https://www.fema.gov/emergency-managers/national-preparedness) | Federal Emergency Management Agency | U.S. Government work (public domain) | manual | — |
| [Ready Business](https://www.ready.gov/business) | Federal Emergency Management Agency (Ready.gov) | U.S. Government work (public domain) | manual | — |
| [Executive Order 14239, Achieving Efficiency Through State and Local Preparedness (21 Mar 2025)](https://www.federalregister.gov/documents/2025/03/21/2025-04973/achieving-efficiency-through-state-and-local-preparedness) | Federal Register | U.S. Government work (public domain) | manual | — |
| [Requirements for Additional Traceability Records for Certain Foods; Compliance Date Extension (proposed rule, 7 Aug 2025)](https://www.federalregister.gov/documents/2025/08/07/2025-14967/requirements-for-additional-traceability-records-for-certain-foods-compliance-date-extension) | Federal Register / U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [Feeding America](https://www.feedingamerica.org/) | Feeding America | Facts summarised; no content reproduced | manual | — |
| [Food and Ag-ISAC](https://www.foodandag-isac.org/) | Food and Agriculture Information Sharing and Analysis Center | Website terms | manual | — |
| [FAOSTAT](https://www.fao.org/faostat/en/) | Food and Agriculture Organization of the United Nations | CC BY 4.0 | bulk_download | Bulk files from bulks-faostat.fao.org (keyless). The interactive API host did not respond from the authoring environment on 2026-12-20. |
| [GS1 standards](https://www.gs1.org/standards) | GS1 | Website terms | manual | — |
| [International Dairy Foods Association](https://www.idfa.org/) | IDFA | Facts summarised; no content reproduced | manual | — |
| [International Food Policy Research Institute](https://www.ifpri.org/) | IFPRI | Website terms | manual | — |
| [ISO 14001](https://www.iso.org/standard/60857.html) | ISO | Copyrighted standard (summarised only) | manual | — |
| [ISO 22000 Food safety management systems](https://www.iso.org/standard/65464.html) | ISO | Copyrighted standard (summarised only) | manual | — |
| [ISO 22301](https://www.iso.org/standard/75106.html) | ISO | Copyrighted standard (summarised only) | manual | — |
| [ISO 45001](https://www.iso.org/standard/63787.html) | ISO | Copyrighted standard (summarised only) | manual | — |
| [ISO/IEC 27001](https://www.iso.org/standard/27001) | ISO/IEC | Copyrighted standard (summarised only) | manual | — |
| [ISA/IEC 62443 series](https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards) | International Society of Automation / IEC | Copyrighted standard (summarised only) | manual | — |
| [Congress.gov](https://www.congress.gov/) | Library of Congress | U.S. Government work (public domain) | manual | — |
| [Meat Institute](https://www.meatinstitute.org/) | Meat Institute | Facts summarised; no content reproduced | manual | — |
| [us-atlas (U.S. Census Bureau cartographic boundary files, pre-built TopoJSON)](https://github.com/topojson/us-atlas) | Mike Bostock / U.S. Census Bureau | ISC (data public domain) | bulk_download | — |
| [National Association of State Departments of Agriculture](https://www.nasda.org/) | NASDA | Facts summarised; no content reproduced | manual | — |
| [National Grain and Feed Association](https://www.ngfa.org/) | NGFA | Facts summarised; no content reproduced | manual | — |
| [National Institute of Standards and Technology](https://www.nist.gov/) | NIST | Public domain (U.S. Government work) | manual | — |
| [Cybersecurity Framework 2.0](https://www.nist.gov/cyberframework) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-61, Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-82 Rev. 3, Guide to Operational Technology (OT) Security](https://csrc.nist.gov/pubs/sp/800/82/r3/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [National Restaurant Association](https://restaurant.org/) | National Restaurant Association | Facts summarised; no content reproduced | manual | — |
| [Occupational Safety and Health Administration](https://www.osha.gov/) | OSHA | Public domain (U.S. Government work) | manual | — |
| [Agricultural Operations](https://www.osha.gov/agricultural-operations) | Occupational Safety and Health Administration | U.S. Government work (public domain) | manual | — |
| [Grain Handling](https://www.osha.gov/grain-handling) | Occupational Safety and Health Administration | U.S. Government work (public domain) | manual | — |
| [Federal Register](https://www.federalregister.gov/) | Office of the Federal Register | U.S. Government work (public domain) | manual | — |
| [Data breach notification: Dole plc (2023)](https://www.maine.gov/agviewer/content/ag/985235c7-cb95-4be2-8792-a1252b4f8318/3b6a821e-4694-4714-9c17-b8a811dcd2e4.shtml) | Office of the Maine Attorney General | Public record | manual | — |
| [OECD Data Explorer](https://data-explorer.oecd.org/) | Organisation for Economic Co-operation and Development | OECD terms and conditions | api | — |
| [OpenAlex](https://openalex.org/) | OurResearch | CC0 | api | Keyless requests share a small daily budget per IP address; set OPENALEX_API_KEY for reliable use. |
| [PCI Data Security Standard](https://www.pcisecuritystandards.org/) | PCI Security Standards Council | Website terms | manual | — |
| [Hazardous Materials Regulations](https://www.phmsa.dot.gov/hazmat) | Pipeline and Hazardous Materials Safety Administration | U.S. Government work (public domain) | manual | — |
| [Global Food Safety Initiative](https://mygfsi.com/) | The Consumer Goods Forum | Website terms (summarised only) | manual | — |
| [ATT&CK for ICS (defensive knowledge base)](https://attack.mitre.org/matrices/ics/) | The MITRE Corporation | MITRE ATT&CK terms of use | manual | — |
| [Justice Department files complaint and proposed consent decree regarding Abbott Nutrition's Sturgis, Michigan infant formula facility](https://www.justice.gov/usao-wdmi/pr/2022_0516_Abbott) | U.S. Attorney's Office, Western District of Michigan | U.S. Government work (public domain) | manual | — |
| [Input-Output Accounts](https://www.bea.gov/data/industries/input-output-accounts-data) | U.S. Bureau of Economic Analysis | U.S. Government work (public domain) | api_key_required | — |
| [Current Employment Statistics](https://www.bls.gov/ces/) | U.S. Bureau of Labor Statistics | U.S. Government work (public domain) | api | — |
| [Producer Price Index](https://www.bls.gov/ppi/) | U.S. Bureau of Labor Statistics | U.S. Government work (public domain) | api | BLS Public Data API v1 (no key; 10-year window, 25 queries per day). |
| [County Business Patterns](https://www.census.gov/programs-surveys/cbp.html) | U.S. Census Bureau | U.S. Government work (public domain) | bulk_download | State and U.S. complete files downloaded from www2.census.gov/programs-surveys/cbp/datasets/. |
| [Economic Census](https://www.census.gov/programs-surveys/economic-census.html) | U.S. Census Bureau | U.S. Government work (public domain) | api_key_required | The Census Data API requires a free API key (verified 2026-12-14: keyless requests are redirected to missing_key.html). |
| [North American Industry Classification System (2022)](https://www.census.gov/naics/) | U.S. Census Bureau | U.S. Government work (public domain) | manual | — |
| [U.S. International Trade Data](https://www.census.gov/foreign-trade/index.html) | U.S. Census Bureau | U.S. Government work (public domain) | api_key_required | — |
| [Imperial Sugar Company Dust Explosion and Fire - investigation](https://www.csb.gov/imperial-sugar-company-dust-explosion-and-fire/) | U.S. Chemical Safety Board | U.S. Government work (public domain) | manual | — |
| [West Fertilizer Explosion and Fire - investigation](https://www.csb.gov/west-fertilizer-explosion-and-fire-/) | U.S. Chemical Safety Board | U.S. Government work (public domain) | manual | — |
| [Agricultural Marketing Service](https://www.ams.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | manual | — |
| [Agricultural Research Service](https://www.ars.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | manual | — |
| [Animal and Plant Health Inspection Service](https://www.aphis.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | manual | — |
| [Farm Service Agency](https://www.fsa.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | manual | — |
| [Food Safety and Inspection Service](https://www.fsis.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | manual | — |
| [Food and Nutrition Service](https://www.fns.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | manual | — |
| [Foreign Agricultural Service](https://www.fas.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | manual | — |
| [National Agricultural Statistics Service](https://www.nass.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | api_key_required | — |
| [National Institute of Food and Agriculture](https://www.nifa.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | manual | — |
| [Natural Resources Conservation Service](https://www.nrcs.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | manual | — |
| [Risk Management Agency](https://www.rma.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | manual | — |
| [U.S. Department of Agriculture](https://www.usda.gov/) | U.S. Department of Agriculture | U.S. Government work (public domain) | manual | — |
| [National Infrastructure Protection Plan (2013)](https://www.cisa.gov/resources-tools/resources/nipp-2013-partnering-critical-infrastructure-security-and-resilience) | U.S. Department of Homeland Security | U.S. Government work (public domain) | manual | — |
| [Former Peanut Company Officials Sentenced to Prison for Their Roles in Salmonella-Tainted Peanut Outbreak](https://www.justice.gov/opa/pr/former-peanut-company-officials-sentenced-prison-their-roles-salmonella-tainted-peanut) | U.S. Department of Justice | U.S. Government work (public domain) | manual | — |
| [U.S. Energy Information Administration Open Data](https://www.eia.gov/opendata/) | U.S. Energy Information Administration | U.S. Government work (public domain) | api_key_required | — |
| [Agriculture and the environment](https://www.epa.gov/agriculture) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Pesticides](https://www.epa.gov/pesticides) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Summary of the Federal Insecticide](https://www.epa.gov/laws-regulations/summary-federal-insecticide-fungicide-and-rodenticide-act) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [Sustainable Management of Food](https://www.epa.gov/sustainable-management-food) | U.S. Environmental Protection Agency | U.S. Government work (public domain) | manual | — |
| [FDA Food Code](https://www.fda.gov/food/retail-food-protection/fda-food-code) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [FDA Food Safety Modernization Act (FSMA)](https://www.fda.gov/food/guidance-regulation-food-and-dietary-supplements/food-safety-modernization-act-fsma) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [FDA Investigation of Cronobacter Infections: Powdered Infant Formula (February 2022)](https://www.fda.gov/food/outbreaks-foodborne-illness/fda-investigation-cronobacter-infections-powdered-infant-formula-february-2022) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [FSMA Final Rule for Mitigation Strategies to Protect Food Against Intentional Adulteration](https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-mitigation-strategies-protect-food-against-intentional-adulteration) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [FSMA Final Rule for Preventive Controls for Animal Food](https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-preventive-controls-animal-food) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [FSMA Final Rule for Preventive Controls for Human Food](https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-preventive-controls-human-food) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [FSMA Final Rule on Foreign Supplier Verification Programs (FSVP) for Importers of Food for Humans and Animals](https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-foreign-supplier-verification-programs-fsvp-importers-food-humans-and-animals) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [FSMA Final Rule on Produce Safety](https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-produce-safety) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [FSMA Final Rule on Requirements for Additional Traceability Records for Certain Foods](https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-requirements-additional-traceability-records-certain-foods) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [FSMA Final Rule on Requirements for Additional Traceability Records for Certain Foods](https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-requirements-additional-traceability-records-certain-foods) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [FSMA Final Rule on Sanitary Transportation of Human and Animal Food](https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-sanitary-transportation-human-and-animal-food) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [Federal Food, Drug, and Cosmetic Act (FD&C Act)](https://www.fda.gov/regulatory-information/laws-enforced-fda/federal-food-drug-and-cosmetic-act-fdc-act) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [Food Allergies](https://www.fda.gov/food/food-labeling-nutrition/food-allergies) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [Food Defense](https://www.fda.gov/food/food-defense) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [Full Text of the Food Safety Modernization Act (FSMA)](https://www.fda.gov/food/food-safety-modernization-act-fsma/full-text-food-safety-modernization-act-fsma) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [Investigations of Foodborne Illness Outbreaks](https://www.fda.gov/food/outbreaks-foodborne-illness/investigations-foodborne-illness-outbreaks) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [Recalls, Market Withdrawals, & Safety Alerts](https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [U.S. Food and Drug Administration - Food](https://www.fda.gov/food) | U.S. Food and Drug Administration | U.S. Government work (public domain) | manual | — |
| [Electronic Code of Federal Regulations](https://www.ecfr.gov/) | U.S. Government Publishing Office / Office of the Federal Register | U.S. Government work (public domain) | manual | — |
| [USITC DataWeb](https://dataweb.usitc.gov/) | U.S. International Trade Commission | U.S. Government work (public domain) | account_required | — |
| [EDGAR](https://www.sec.gov/edgar) | U.S. Securities and Exchange Commission | U.S. Government work (public domain) | api | — |
| [Dole plc Reports First Quarter 2023 Financial Results (Form 6-K exhibit 99.1)](https://www.sec.gov/Archives/edgar/data/1857475/000162828023018827/doleplcreportsfirstquarter.htm) | U.S. Securities and Exchange Commission (EDGAR) | Public filing | manual | — |
| [Food and Agriculture Sector-Specific Plan (2015)](https://www.cisa.gov/resources-tools/resources/food-and-agriculture-sector-specific-plan-2015) | USDA / HHS / DHS | U.S. Government work (public domain) | manual | — |
| [Federal Select Agent Program](https://www.selectagents.gov/) | USDA APHIS and CDC | U.S. Government work (public domain) | manual | — |
| [Packers and Stockyards Act](https://www.ams.usda.gov/rules-regulations/packers-and-stockyards-act) | USDA Agricultural Marketing Service | U.S. Government work (public domain) | manual | — |
| [Perishable Agricultural Commodities Act (PACA)](https://www.ams.usda.gov/rules-regulations/paca) | USDA Agricultural Marketing Service | U.S. Government work (public domain) | manual | — |
| [Federal and State Veterinary, Public Health Agencies Share Update on HPAI Detection in Kansas, Texas Dairy Herds](https://www.aphis.usda.gov/news/agency-announcements/federal-state-veterinary-public-health-agencies-share-update-hpai) | USDA Animal and Plant Health Inspection Service | U.S. Government work (public domain) | manual | — |
| [Final Report for the 2014-2015 Outbreak of Highly Pathogenic Avian Influenza (HPAI) in the United States](https://www.aphis.usda.gov/sites/default/files/finalreport14-15_shortppt.pdf) | USDA Animal and Plant Health Inspection Service | U.S. Government work (public domain) | manual | — |
| [Highly Pathogenic Avian Influenza detections and response](https://www.aphis.usda.gov/livestock-poultry-disease/avian/avian-influenza) | USDA Animal and Plant Health Inspection Service | U.S. Government work (public domain) | manual | — |
| [Plant Protection and Quarantine](https://www.aphis.usda.gov/plant-health) | USDA Animal and Plant Health Inspection Service | U.S. Government work (public domain) | manual | — |
| [USDA Economic Research Service](https://www.ers.usda.gov/) | USDA ERS | Public domain (U.S. Government work) | manual | — |
| [Ag and Food Statistics: Charting the Essentials](https://www.ers.usda.gov/data-products/ag-and-food-statistics-charting-the-essentials) | USDA Economic Research Service | U.S. Government work (public domain) | manual | — |
| [Farm & Commodity Policy](https://www.ers.usda.gov/topics/farm-economy/farm-commodity-policy) | USDA Economic Research Service | U.S. Government work (public domain) | manual | — |
| [Farm Income and Wealth Statistics](https://www.ers.usda.gov/data-products/farm-income-and-wealth-statistics) | USDA Economic Research Service | U.S. Government work (public domain) | bulk_download | U.S. and state-level CSV release with data as of December 2, 2026. Downloaded keyless on 2026-12-20. |
| [Fertilizer Use and Price](https://www.ers.usda.gov/data-products/fertilizer-use-and-price) | USDA Economic Research Service | U.S. Government work (public domain) | manual | — |
| [Food Dollar Series](https://www.ers.usda.gov/data-products/food-dollar) | USDA Economic Research Service | U.S. Government work (public domain) | bulk_download | Nominal machine-readable CSV (release November 2026, years 2007-2025). Downloaded keyless on 2026-12-20. |
| [Food Expenditure Series](https://www.ers.usda.gov/data-products/food-expenditure-series) | USDA Economic Research Service | U.S. Government work (public domain) | bulk_download | — |
| [Food Price Outlook](https://www.ers.usda.gov/data-products/food-price-outlook) | USDA Economic Research Service | U.S. Government work (public domain) | bulk_download | Registered; forecasts are not ingested (the Atlas stores observations, not forecasts, except where a source flags a forecast year explicitly). |
| [Food Security in the U.S. - Key Statistics and Graphics](https://www.ers.usda.gov/topics/food-nutrition-assistance/food-security-in-the-us/key-statistics-graphics) | USDA Economic Research Service | U.S. Government work (public domain) | bulk_download | Trend and state workbooks behind the key statistics page (CPS Food Security Supplement through 2024). |
| [Foreign Agricultural Trade of the United States (FATUS)](https://www.ers.usda.gov/data-products/foreign-agricultural-trade-of-the-united-states-fatus) | USDA Economic Research Service | U.S. Government work (public domain) | manual | Registered, not ingested. The trade module uses FAOSTAT trade data instead. |
| [Egg Products Inspection Act](https://www.fsis.usda.gov/policy/food-safety-acts/egg-products-inspection-act) | USDA Food Safety and Inspection Service | U.S. Government work (public domain) | manual | — |
| [Federal Meat Inspection Act](https://www.fsis.usda.gov/policy/food-safety-acts/federal-meat-inspection-act) | USDA Food Safety and Inspection Service | U.S. Government work (public domain) | manual | — |
| [Poultry Products Inspection Act](https://www.fsis.usda.gov/policy/food-safety-acts/poultry-products-inspection-act) | USDA Food Safety and Inspection Service | U.S. Government work (public domain) | manual | — |
| [SNAP Data Tables](https://www.fns.usda.gov/pd/supplemental-nutrition-assistance-program-snap) | USDA Food and Nutrition Service | U.S. Government work (public domain) | bulk_download | National annual summary workbook (data as of December 11, 2026). |
| [Census of Agriculture](https://www.nass.usda.gov/AgCensus/) | USDA National Agricultural Statistics Service | U.S. Government work (public domain) | api_key_required | Conducted every five years; most recent 2022. Accessed through Quick Stats (key required). |
| [Quick Stats database](https://quickstats.nass.usda.gov/) | USDA National Agricultural Statistics Service | U.S. Government work (public domain) | api_key_required | The Quick Stats API requires a free key (verified 2026-12-20: a request with a placeholder key returned HTTP 401). The Census of Agriculture adapter is written but has not been run. |
| [World Agricultural Supply and Demand Estimates (WASDE)](https://www.usda.gov/oce/commodity/wasde) | USDA Office of the Chief Economist | U.S. Government work (public domain) | manual | Registered, not ingested (monthly projections). |
| [UN Comtrade](https://comtradeplus.un.org/) | United Nations Statistics Division | UN Comtrade terms of use | api_key_required | — |
| [World Food Programme](https://www.wfp.org/) | WFP | Facts summarised; no content reproduced | manual | — |
| [World Organisation for Animal Health (WOAH)](https://www.woah.org/) | WOAH | WOAH terms | manual | — |
