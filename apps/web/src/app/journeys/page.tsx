import type { Metadata } from "next";
import { Badge, Callout } from "@atlas/ui";
import { getList, LinkCard } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Farm-to-Table Journeys", description: "Follow bread, milk, a burger, a salad, chicken, orange juice, corn and catfish from the farm through processing, distribution and retail to the table, with live public statistics at each stage." };

export default async function Journeys() {
  const list = await getList("food_journeys");
  return (
    <div className="space-y-5">
      <PageHeader title="Farm-to-Table Journeys" crumbs={crumbsFor("/journeys")} badges={<><Badge>{list.count} journeys</Badge><Badge tone="accent">Live statistics at each stage</Badge></>}
        description="Pick a food and follow it, stage by stage, from the inputs a farm buys to the plate. Each stage explains what happens there, links to the related records, and shows the latest public statistic for that step." />
      <Callout title="Generic paths, real numbers">Each journey is a simplified, generic path for learning. It names no real company, facility or route. The statistics are national public figures, each with its own year and source.</Callout>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {list.items.map((j: any) => (
          <li key={j.slug}><LinkCard href={j.route} title={j.name} meta={<><Badge>{j.category}</Badge><Badge tone="neutral">{j.stages} stages</Badge></>}>{j.summary}</LinkCard></li>
        ))}
      </ul>
    </div>
  );
}
