import type { Metadata } from "next";
import { Badge, Callout } from "@atlas/ui";
import { ContentBrowser } from "@/components/ContentBrowser";
import { getList } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Raw Materials", description: "The resources and feedstocks the chemical sector depends on - from natural gas and crude oil fractions to minerals, air, water and bio-based inputs - and what each becomes." };

export default async function Page() {
  const list = await getList("materials");
  return (
    <div>
      <PageHeader title="Raw Materials" crumbs={crumbsFor("/raw-materials")} badges={<Badge>{list.count} raw materials</Badge>} description="The resources and feedstocks the chemical sector depends on - from natural gas and crude oil fractions to minerals, air, water and bio-based inputs - and what each becomes." />
      
      <ContentBrowser items={list.items} noun="raw materials" />
    </div>
  );
}
