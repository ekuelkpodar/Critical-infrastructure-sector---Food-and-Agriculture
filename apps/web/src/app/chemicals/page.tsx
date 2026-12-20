import type { Metadata } from "next";
import { Badge, Callout } from "@atlas/ui";
import { ContentBrowser } from "@/components/ContentBrowser";
import { getList } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Chemical Encyclopedia", description: "Searchable educational profiles of important industrial chemicals: identifiers, uses, hazards communication and interactive structures." };

export default async function Chemicals({ searchParams }: { searchParams: Promise<{ family?: string }> }) {
  const [{ family }, list, fams] = await Promise.all([searchParams, getList("chemicals"), getList("chemical_families")]);
  return (
    <div>
      <PageHeader title="Chemical Encyclopedia" crumbs={crumbsFor("/chemicals")} badges={<><Badge>{list.count} substances</Badge><Badge>{fams.count} families</Badge><Badge tone="accent">Identifiers verified against PubChem</Badge></>}
        description="What important industrial chemicals are, what they are used for and how their hazards are communicated. Search by name, synonym, formula or CAS number." />
      <div className="mb-4"><Callout title="Educational scope">Profiles explain uses and general hazard communication. They do not describe how to make, combine or misuse substances. Always consult the supplier’s Safety Data Sheet.</Callout></div>
      <ContentBrowser items={list.items} noun="chemicals" initial={family ? { families: family } : {}}
        facets={[{ key: "families", label: "Family", values: fams.items.map((f) => ({ value: f.slug, label: f.name })) }]}
        metaKeys={[{ key: "molecular_formula", tone: "neutral" }, { key: "cas", label: "CAS", tone: "neutral" }]} />
    </div>
  );
}
