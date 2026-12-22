import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Crops", description: "Educational profiles of major U.S. crops - grains, oilseeds, fruit, vegetables, nuts, sugar and fiber - with national production, yields, farm sales and trade from USDA ERS and FAOSTAT." };

export default function Crops() {
  return <Library href="/crops" table="commodities" title="Crops" noun="crops" filter={(i: any) => i.commodity_type === "crop"}
    description="What major U.S. crops are, how they are grown, where they go and how much is produced. Each profile links national statistics from USDA ERS and FAOSTAT, with sources and dates."
    notice={<Callout title="State is the finest geography">Production and sales figures are national or state totals from public statistics. The Atlas holds no data on individual farms.</Callout>}
    facets={[{ key: "category", label: "Group" }]} metaKeys={[{ key: "scientific_name", tone: "neutral" }]} />;
}
