import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { api } from "@/lib/api";
import { SupplyChainExplorer } from "./SupplyChainExplorer";

export const metadata: Metadata = { title: "Supply Chain Intelligence", description: "How inputs become crops and livestock, then food, and reach consumers, shown as industry-level value chains with evidence status." };

export default async function Page() {
  const d = await api<any>("/supply-chain");
  return (
    <div>
      <PageHeader title="Supply Chain Intelligence" crumbs={crumbsFor("/supply-chain")} badges={<><Badge>{d.nodes.length} industry categories</Badge><Badge>{d.links.length} relationships</Badge><Badge tone="accent">No company-to-company links</Badge></>}
        description="How seed, fertilizer, feed, energy and labor become crops and livestock, how those become food, and how food reaches grocery stores, restaurants and households. Relationships are between industry categories, each labelled with its confidence and evidence status." />
      <Suspense fallback={<Loading />}><SupplyChainExplorer data={d} /></Suspense>
    </div>
  );
}
