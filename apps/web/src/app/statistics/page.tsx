import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, Callout, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { StatExplorer } from "@/components/StatExplorer";

export const metadata: Metadata = { title: "National Statistics", description: "National production statistics for U.S. agriculture: crop production, area harvested and yields, livestock inventories and producing animals, and fertilizer production and use by nutrient, each as dated observations." };

export default function Page() {
  return (
    <div>
      <PageHeader title="National Statistics" crumbs={crumbsFor("/statistics")} badges={<Badge tone="accent">Public statistics</Badge>} description="National production statistics for U.S. agriculture: crop production, area harvested and yields, livestock inventories and producing animals, and fertilizer production and use by nutrient, each as dated observations." />
      <div className="mb-5"><Callout title="What is and is not here">Loaded: FAOSTAT crop and livestock production, area, yield and animal numbers, and fertilizer by nutrient, from 1961. Not loaded: USDA NASS Quick Stats survey and Census of Agriculture data (the adapter needs a free NASS API key). FAOSTAT item definitions and units differ from USDA reports, so figures will not match NASS exactly.</Callout></div>
      <Suspense fallback={<Loading />}><StatExplorer domains={["production"]} defaultMetric="agricultural-production" /></Suspense>
    </div>
  );
}
