"""The 16 U.S. critical infrastructure sectors and the per-sector configuration object.

Adding a sector to the platform means: add a SectorConfig, add seed files under data/seeds/<sector>/,
and (optionally) sector-specific adapters. Models, API routers and UI shells are shared.
"""
from __future__ import annotations

from dataclasses import dataclass

# (slug, name, Sector Risk Management Agency) as listed by CISA.
SECTORS: list[tuple[str, str, str]] = [
    ("chemical", "Chemical", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("commercial-facilities", "Commercial Facilities", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("communications", "Communications", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("critical-manufacturing", "Critical Manufacturing", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("dams", "Dams", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("defense-industrial-base", "Defense Industrial Base", "Department of Defense"),
    ("emergency-services", "Emergency Services", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("energy", "Energy", "Department of Energy"),
    ("financial-services", "Financial Services", "Department of the Treasury"),
    ("food-and-agriculture", "Food and Agriculture", "Department of Agriculture and Department of Health and Human Services"),
    ("government-services-and-facilities", "Government Services and Facilities", "General Services Administration and Federal Protective Service (DHS)"),
    ("healthcare-and-public-health", "Healthcare and Public Health", "Department of Health and Human Services"),
    ("information-technology", "Information Technology", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("nuclear", "Nuclear Reactors, Materials, and Waste", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("transportation-systems", "Transportation Systems", "Department of Homeland Security and Department of Transportation"),
    ("water-and-wastewater", "Water and Wastewater Systems", "Environmental Protection Agency"),
]


@dataclass(frozen=True)
class SectorConfig:
    slug: str
    name: str
    number: int
    classification_roots: tuple[str, ...]   # roots in the statistical classification (NAICS)
    description: str
    profile_source: str = "cisa-sectors"   # source slug of the official sector profile


CHEMICAL = SectorConfig(
    slug="chemical",
    name="Chemical",
    number=1,
    classification_roots=("325",),
    description=(
        "The Chemical Sector manufactures, stores, uses and transports chemicals that other industries and "
        "everyday life depend on. NAICS 325 (Chemical Manufacturing) is its main statistical footprint, but the "
        "critical infrastructure sector is broader: it also includes distribution, storage, transport and end users "
        "that are classified elsewhere in official statistics."
    ),
    profile_source="cisa-chemical-sector",
)

FOOD_AND_AGRICULTURE = SectorConfig(
    slug="food-and-agriculture",
    name="Food and Agriculture",
    number=10,
    classification_roots=("111", "112", "115", "311", "312"),
    description=(
        "The Food and Agriculture Sector grows, raises, processes, distributes and serves the food Americans eat. "
        "CISA describes it as almost entirely privately owned and composed of an estimated 1.9 million farms, over "
        "700,000 restaurants and more than 220,000 registered facilities in food manufacturing, processing and storage, "
        "with agriculture, food and related industries at 5.6% of U.S. GDP and 10.4% of U.S. employment "
        "(CISA sector page, verified 20 December 2026). "
        "Its statistical footprint spans crop and animal production (NAICS 111-112), support activities (115), food and "
        "beverage manufacturing (311-312), and wholesale, retail and food service activities classified elsewhere. "
        "USDA and HHS (through FDA) share the Sector Risk Management Agency role."
    ),
    profile_source="cisa-food-ag-sector",
)

SECTOR_CONFIGS: dict[str, SectorConfig] = {c.slug: c for c in (CHEMICAL, FOOD_AND_AGRICULTURE)}


def sector_number(slug: str) -> int:
    """Position in the CISA list (1-16); the unified platform uses this as the stable sector number."""
    return next(i for i, (s, _, _) in enumerate(SECTORS, start=1) if s == slug)
