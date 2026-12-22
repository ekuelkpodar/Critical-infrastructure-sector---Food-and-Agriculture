import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { FoodDollarExplorer } from "./FoodDollarExplorer";

export const metadata: Metadata = { title: "Food Dollar Explorer", description: "Where each U.S. food dollar goes: the farm share and marketing share, and how spending splits across farming, processing, packaging, transport, retail, food service, energy and other industries, from the USDA ERS Food Dollar Series." };

export default function Page() {
  return (
    <div>
      <PageHeader title="Food Dollar Explorer" crumbs={crumbsFor("/food-dollar")} badges={<><Badge tone="accent">USDA ERS Food Dollar Series</Badge><Badge>Nominal, cents per domestic food dollar</Badge></>}
        description="When you spend a dollar on food, who gets it? Choose a food category and a year to see how much goes to farms and how much pays for processing, packaging, transport, retailing, restaurants, energy and finance." />
      <Suspense fallback={<Loading label="Loading the food dollar" />}><FoodDollarExplorer /></Suspense>
    </div>
  );
}
