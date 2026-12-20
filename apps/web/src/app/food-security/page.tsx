import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import type { Kpi } from "@atlas/types";
import { Badge, Callout, Card, CardTitle, Loading, StatCard } from "@atlas/ui";
import { BarChart, LineChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { StatExplorer } from "@/components/StatExplorer";
import { api } from "@/lib/api";
import { getObs, sourceLine, toSeries } from "@/lib/series";

export const metadata: Metadata = { title: "Food Security", description: "Household food insecurity and very low food security in the United States and by state, SNAP participation and benefits since 1969, and the food assistance part of the food system." };

export default async function Page() {
  const [o, fi, vlfs, snapP, snapB, states] = await Promise.all([
    api<{ kpis: Kpi[] }>("/overview"),
    getObs("metric=food-insecurity-prevalence&region=US&limit=500"),
    getObs("metric=very-low-food-security-prevalence&region=US&limit=500"),
    getObs("metric=snap-participation&region=US&limit=500"),
    getObs("metric=snap-benefits&region=US&limit=500"),
    getObs("metric=food-insecurity-prevalence&level=state&limit=500"),
  ]);
  const kpis = o.kpis.filter((k) => k.group === "Food security");
  const prev = [...toSeries(fi.rows, "entity_key", { "households:all": "Food insecure" }), ...toSeries(vlfs.rows, "entity_key", { "households:all": "Very low food security" })].map((s, i) => ({ ...s, slot: i }));
  const period = states.rows.reduce((m, r) => (r.period > m ? r.period : m), "");
  const st = states.rows.filter((r) => r.period === period && r.value != null).sort((a, b) => (b.value as number) - (a.value as number));
  return (
    <div className="space-y-6">
      <PageHeader title="Food Security" crumbs={crumbsFor("/food-security")} badges={<><Badge tone="accent">USDA ERS and FNS</Badge><Badge>National and state</Badge></>}
        description="Food security means access at all times to enough food for an active, healthy life. This module tracks how many households fall short and how the largest nutrition assistance programme, SNAP, has grown and changed." />
      <section aria-label="Headline figures" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{kpis.map((k) => <StatCard key={k.id} kpi={k} />)}</section>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardTitle sub="Percent of U.S. households, from the Current Population Survey Food Security Supplement (USDA ERS)">Food insecurity over time</CardTitle>
          <LineChart title="Prevalence of food insecurity and very low food security, U.S. households" unit="percent of households" zeroBased series={prev} source={sourceLine(fi.provenance["ers-food-security"])} />
        </Card>
        <Card>
          <CardTitle sub={`Percent of households food insecure, ${period.replace("-", " to ")} average. State estimates are three-year averages to reduce sampling error.`} action={<Link className="link text-sm" href="/atlas?metric=food-insecurity-prevalence">Open on the map</Link>}>By state</CardTitle>
          <BarChart title={`Food insecurity by state, ${period}`} unit="percent of households" horizontal height={Math.max(300, st.length * 16 + 40)} categories={st.map((r) => r.region_name ?? r.region)}
            series={[{ name: "Food insecure households", data: st.map((r) => r.value) }]} source={sourceLine(states.provenance["ers-food-security"])} />
        </Card>
        <Card>
          <CardTitle sub="Average monthly participation, fiscal years (USDA FNS)">SNAP participants</CardTitle>
          <LineChart title="SNAP participation" unit="persons" area series={toSeries(snapP.rows, "entity_key", { "program:snap": "Participants" })} source={sourceLine(snapP.provenance["fns-snap-national"])} />
        </Card>
        <Card>
          <CardTitle sub="Total benefits issued, nominal dollars, fiscal years (USDA FNS)">SNAP benefits</CardTitle>
          <LineChart title="SNAP benefits" unit="USD" zeroBased series={toSeries(snapB.rows, "entity_key", { "program:snap": "Benefits" })} source={sourceLine(snapB.provenance["fns-snap-national"])} />
        </Card>
      </div>
      <Callout title="Reading these figures">State estimates are three-year averages and carry wider margins of error than the national figure; differences between neighbouring states are often not statistically significant. SNAP dollars are nominal. Recent fiscal years can be revised. See <Link className="link" href="/segments/food-assistance">the food assistance segment</Link> and the <Link className="link" href="/regulations">programmes that govern it</Link>.</Callout>
      <section aria-labelledby="explore"><h2 id="explore" className="mb-3 text-lg font-semibold">Explore every food security indicator</h2><Suspense fallback={<Loading />}><StatExplorer domains={["food_security"]} defaultMetric="snap-participation" /></Suspense></section>
    </div>
  );
}
