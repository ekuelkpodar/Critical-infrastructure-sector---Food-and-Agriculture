import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { AtlasExplorer } from "./AtlasExplorer";

export const metadata: Metadata = { title: "Geographic Atlas", description: "State-level maps of farm cash receipts, farm income and expenses, food industry establishments and employment, and household food security, with suppression respected." };

export default function Page() {
  return (
    <div>
      <PageHeader title="Geographic Atlas" crumbs={crumbsFor("/atlas")} badges={<><Badge tone="accent">State level only</Badge><Badge>Aggregated public statistics</Badge></>}
        description="Where farm sales, farm income, food industry activity and food insecurity are concentrated, by state. The Atlas maps aggregated statistics only: there are no facility locations, inventories or security information on this map." />
      <Suspense fallback={<Loading label="Loading map" />}><AtlasExplorer /></Suspense>
    </div>
  );
}
