import type { Metadata } from "next";
import { Badge, Callout, Card, CardTitle, SourceList } from "@atlas/ui";
import { BarChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { IndustryTable } from "@/components/tables";
import { api } from "@/lib/api";
import { sourceLine } from "@/lib/series";

export const metadata: Metadata = { title: "Food Manufacturing and Agricultural Industries", description: "The NAICS 2022 taxonomy for the Food and Agriculture Sector - crop and animal production, support activities, food manufacturing and beverage manufacturing - with establishment counts." };

export default async function Industries() {
  const d = await api<any>("/industries");
  const groups = d.industries.filter((i: any) => i.level === 4 && i.establishments != null);
  return (
    <div className="space-y-6">
      <PageHeader title="Food Manufacturing and Agricultural Industries" crumbs={crumbsFor("/industries")} badges={<><Badge tone="accent">NAICS 2022 · Subsectors 111, 112, 115, 311, 312</Badge><Badge>{d.industries.length} categories</Badge></>}
        description="Farms that grow crops and raise animals, the businesses that support them, and the plants that turn farm products into food and beverages. Browse the official industry classification from each subsector to its industry groups." />
      {d.note && <Callout title="Why some counts are missing">{d.note}</Callout>}
      <Card>
        <CardTitle sub={`Establishments with paid employees, ${d.establishments_period} (County Business Patterns). Groups without a loaded count are left out of the chart and shown with a dash in the table. Select a bar to open the industry group.`}>Industry groups compared</CardTitle>
        <BarChart title={`Establishments by food and agriculture industry group, ${d.establishments_period}`} unit="establishments" horizontal labels categories={groups.map((g: any) => `${g.code} ${g.title.replace(/ Manufacturing$/, "")}`)}
          series={[{ name: "Establishments", data: groups.map((g: any) => g.establishments) }]} links={groups.map((g: any) => `/industries/${g.code}`)} source={sourceLine(d.establishments_provenance)} />
      </Card>
      <Card>
        <CardTitle sub="Sortable. A dash means the count is not in the loaded extract — it does not mean zero.">Full taxonomy</CardTitle>
        <IndustryTable rows={d.industries} period={d.establishments_period} />
      </Card>
      <Card><SourceList sources={d.sources} /></Card>
    </div>
  );
}
