import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Livestock and Aquaculture", description: "Educational profiles of U.S. livestock, poultry, dairy, eggs, honey and aquaculture, with inventories, production, farm sales and trade from USDA ERS and FAOSTAT." };

export default function Livestock() {
  return <Library href="/livestock" table="commodities" title="Livestock and Aquaculture" noun="animal commodities" filter={(i: any) => i.commodity_type !== "crop"}
    description="Cattle, hogs, poultry, dairy, eggs, sheep, honey bees and farmed fish: how they are raised, processed and protected from disease, with national statistics for each."
    notice={<Callout title="Biosecurity is defensive">Profiles explain how farms, veterinarians and agencies prevent and contain animal disease. They do not describe how disease could be introduced or spread.</Callout>}
    facets={[{ key: "category", label: "Group" }]} metaKeys={[{ key: "scientific_name", tone: "neutral" }]} />;
}
