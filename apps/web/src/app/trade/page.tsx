import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, Callout, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { StatExplorer } from "@/components/StatExplorer";

export const metadata: Metadata = { title: "Trade Intelligence", description: "U.S. agricultural imports and exports by commodity, in value and quantity, plus fertilizer trade by nutrient, from FAOSTAT." };

export default function Page() {
  return (
    <div>
      <PageHeader title="Trade Intelligence" crumbs={crumbsFor("/trade")} badges={<Badge tone="accent">Public statistics</Badge>} description="U.S. agricultural imports and exports by commodity, in value and quantity, plus fertilizer trade by nutrient, from FAOSTAT." />
      <div className="mb-5"><Callout tone="caution" title="Detailed trade by HS code is not loaded">FAOSTAT trade is shown for selected commodities and food totals. USDA FAS GATS and Census trade statistics (by HS code and partner country) are not ingested. FAO item definitions differ from USDA BICO groupings, so totals differ from USDA trade reports. Values are nominal U.S. dollars.</Callout></div>
      <Suspense fallback={<Loading />}><StatExplorer domains={["trade"]} defaultMetric="agricultural-export-value" /></Suspense>
    </div>
  );
}
