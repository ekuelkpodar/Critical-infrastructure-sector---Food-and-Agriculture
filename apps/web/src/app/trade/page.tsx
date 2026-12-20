import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, Callout, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { StatExplorer } from "@/components/StatExplorer";

export const metadata: Metadata = { title: "Trade Intelligence", description: "Imports and exports that connect U.S. chemical supply to the world. Currently fertilizer trade by nutrient; trade in all chemical products by NAICS is ready to load once a Census API key is configured." };

export default function Page() {
  return (
    <div>
      <PageHeader title="Trade Intelligence" crumbs={crumbsFor("/trade")} badges={<Badge tone="accent">Public statistics</Badge>} description="Imports and exports that connect U.S. chemical supply to the world. Currently fertilizer trade by nutrient; trade in all chemical products by NAICS is ready to load once a Census API key is configured." />
      <div className="mb-5"><Callout tone="caution" title="Chemical product trade by NAICS is not loaded">The adapter for U.S. Census Bureau international trade statistics is implemented but has not been run, because the Census Data API now requires a free key. Set <code>ATLAS_CENSUS_API_KEY</code> and run <code>atlas ingest trade</code>; the result enters the review queue before publication. Until then this page shows fertilizer trade from FAOSTAT only. See <Link className="link" href="/data">Data and methodology</Link>.</Callout></div>
      <Suspense fallback={<Loading />}><StatExplorer domains={["trade"]} defaultMetric="fertilizer-imports" /></Suspense>
    </div>
  );
}
