import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { GraphExplorer } from "./GraphExplorer";

export const metadata: Metadata = { title: "Knowledge Graph", description: "An interactive semantic graph linking sectors, industries, commodities, inputs, journeys, technologies, controls, regulations, incidents, organizations and sources." };

export default function Page() {
  return (
    <div>
      <PageHeader title="Knowledge Graph" crumbs={crumbsFor("/graph")} badges={<><Badge>Published records only</Badge><Badge tone="accent">Every relationship carries its source</Badge></>}
        description="How the ideas in the Atlas connect. Nodes are categories and published records — never individual facilities — and each relationship records its evidence, confidence and review date." />
      <Suspense fallback={<Loading label="Loading graph" />}><GraphExplorer /></Suspense>
    </div>
  );
}
