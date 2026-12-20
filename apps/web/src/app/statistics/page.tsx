import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, Callout, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { StatExplorer } from "@/components/StatExplorer";

export const metadata: Metadata = { title: "Production Statistics", description: "National production indicators for the chemical sector: fertilizer production and use by nutrient and the number of chemicals reported to EPA, each as dated observations." };

export default function Page() {
  return (
    <div>
      <PageHeader title="Production Statistics" crumbs={crumbsFor("/statistics")} badges={<Badge tone="accent">Public statistics</Badge>} description="National production indicators for the chemical sector: fertilizer production and use by nutrient and the number of chemicals reported to EPA, each as dated observations." />
      <div className="mb-5"><Callout title="What is and is not here">Loaded: FAOSTAT fertilizer production and agricultural use by nutrient, and the count of chemicals reported under EPA Chemical Data Reporting. Not loaded: CDR production volumes, USGS mineral commodity data and Census product shipments. A reporting population is never presented as the whole industry.</Callout></div>
      <Suspense fallback={<Loading />}><StatExplorer domains={["production"]} defaultMetric="fertilizer-production" /></Suspense>
    </div>
  );
}
