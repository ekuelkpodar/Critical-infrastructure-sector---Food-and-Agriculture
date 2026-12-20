import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { Kpi } from "@atlas/types";
import { Badge, Callout, Card, CardTitle, Loading, StatCard } from "@atlas/ui";
import { BarChart, LineChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { StatExplorer } from "@/components/StatExplorer";
import { api } from "@/lib/api";
import { getObs, sourceLine } from "@/lib/series";

export const metadata: Metadata = { title: "Environmental Intelligence", description: "What chemical manufacturers report to EPA's Toxics Release Inventory: releases by medium and how production-related waste is managed, aggregated to state and national level." };

const WASTE: [string, string, number][] = [["tri-waste-recycled", "Recycled", 2], ["tri-waste-energy-recovery", "Energy recovery", 3], ["tri-waste-treated", "Treated", 0], ["tri-waste-released", "Disposed of or released", 7]];
const GROUPS: Record<string, string> = { "naics:3251": "Basic chemicals", "naics:3252": "Resins, rubber, fibers", "naics:3253": "Agricultural chemicals", "naics:3254": "Pharmaceuticals", "naics:3255": "Paints, coatings, adhesives", "naics:3256": "Soaps and cleaners", "naics:3259": "Other chemical products" };

export default async function Page() {
  const [o, tri] = await Promise.all([api<{ kpis: Kpi[] }>("/overview"), getObs("dataset=epa-tri-naics325&region=US&limit=5000")]);
  const kpis = o.kpis.filter((k) => k.group === "Environment");
  const years = Array.from(new Set(tri.rows.map((r) => r.period))).sort();
  const latest = years[years.length - 1];
  const at = (metric: string, ent: string, y: string) => tri.rows.find((r) => r.metric === metric && r.entity_key === ent && r.period === y)?.value ?? null;
  const src = sourceLine(tri.provenance["epa-tri-naics325"]);
  const keys = Object.keys(GROUPS).filter((k) => tri.rows.some((r) => r.entity_key === k));
  return (
    <div className="space-y-6">
      <PageHeader title="Environmental Intelligence" crumbs={crumbsFor("/environment")} badges={<><Badge tone="accent">EPA Toxics Release Inventory</Badge><Badge>{years[0]}–{latest}</Badge><Badge>Aggregated to state and nation</Badge></>}
        description="What chemical manufacturers report about releases and waste management. The aim is to help readers understand reported data and prevention practices — not to rank or judge individual facilities or communities." />
      <Callout tone="caution" title="How to read TRI data">
        A reported release quantity is not automatically a measure of human exposure, toxicity, environmental damage or a regulatory violation. Chemicals differ enormously in toxicity, many releases are permitted and controlled, and only facilities that meet TRI thresholds report. The Atlas adds up facility reports to state and national totals and does not store or show facility-level records.
      </Callout>
      {kpis.length === 0 ? <Card><p className="text-sm text-muted">The TRI snapshot is not loaded in this database. Run <code>atlas ingest tri</code> and approve it in the review queue.</p></Card> : (
        <>
          <section aria-label="Headline figures" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{kpis.map((k) => <StatCard key={k.id} kpi={k} />)}</section>
          <div className="grid gap-5 xl:grid-cols-2">
            <Card>
              <CardTitle sub="Production-related waste managed by TRI-reporting chemical manufacturers (NAICS 325), pounds. Most is recycled, burned for energy or treated rather than released.">How reported waste is managed</CardTitle>
              <BarChart title="Production-related waste by management method, NAICS 325" unit="pounds" stacked categories={years} source={src} series={WASTE.map(([m, name, slot]) => ({ name, slot, data: years.map((y) => at(m, "naics:325", y)) }))} />
            </Card>
            <Card>
              <CardTitle sub="On-site air releases and surface water discharges reported by NAICS 325 facilities, pounds">Reported releases by medium</CardTitle>
              <LineChart title="TRI on-site releases by medium, NAICS 325" unit="pounds" zeroBased source={src} series={[["tri-air-releases", "Air"], ["tri-water-releases", "Surface water"]].map(([m, name], i) => ({ name, slot: i, data: years.map((y) => [y, at(m, "naics:325", y)] as [string, number | null]) }))} />
            </Card>
            <Card>
              <CardTitle sub={`Total on- and off-site releases by industry group, ${latest}, pounds. Differences reflect the size and nature of each industry, not relative performance.`}>Reported releases by industry group</CardTitle>
              <BarChart title={`TRI total releases by industry group, ${latest}`} unit="pounds" horizontal labels source={src} categories={keys.map((k) => GROUPS[k])} series={[{ name: `Total releases ${latest}`, data: keys.map((k) => at("tri-total-releases", k, latest)) }]} links={keys.map((k) => `/industries/${k.replace("naics:", "")}`)} />
            </Card>
            <Card>
              <CardTitle sub="Number of NAICS 325 facilities filing TRI reports each year. Only facilities above reporting thresholds file.">Reporting facilities</CardTitle>
              <LineChart title="TRI reporting facilities, NAICS 325" unit="facilities" source={src} series={[{ name: "Reporting facilities", data: years.map((y) => [y, at("tri-reporting-facilities", "naics:325", y)] as [string, number | null]) }]} />
              <p className="mt-2 text-sm"><Link className="link" href="/atlas?metric=tri-total-releases">See state totals on the map</Link> (cells with fewer than three reporting facilities are suppressed).</p>
            </Card>
          </div>
        </>
      )}
      <Card>
        <h2 className="text-base font-semibold">Prevention comes first</h2>
        <p className="mt-1 max-w-[80ch] text-sm text-muted">The waste management hierarchy prefers source reduction, then recycling, energy recovery, treatment, and disposal or release as the last resort. Related reading:</p>
        <ul className="mt-2 flex flex-wrap gap-2 text-sm">
          {[["/process-safety/environmental-protection", "Environmental protection in process safety"], ["/regulations", "Environmental laws and reporting programs"], ["/emerging-tech", "Green chemistry and circular technologies"], ["/academy", "Courses on environmental stewardship"]].map(([h, t]) => <li key={h}><Link href={h} className="rounded-full border border-line px-3 py-1 hover:border-accent">{t}</Link></li>)}
        </ul>
      </Card>
      <section aria-labelledby="explore"><h2 id="explore" className="mb-3 text-lg font-semibold">Explore every environmental indicator</h2><Suspense fallback={<Loading />}><StatExplorer domains={["environmental"]} defaultMetric="tri-total-releases" /></Suspense></section>
    </div>
  );
}
