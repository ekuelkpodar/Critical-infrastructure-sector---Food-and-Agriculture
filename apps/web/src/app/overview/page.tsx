import Link from "next/link";
import type { Metadata } from "next";
import type { Kpi, Observation } from "@atlas/types";
import { Badge, Callout, Card, CardTitle, NotAvailableCard, SourceList, StatCard, formatValue } from "@atlas/ui";
import { BarChart, LineChart, TreemapChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { Tour } from "@/components/Tour";
import { api } from "@/lib/api";
import { getObs, sourceLine, toSeries } from "@/lib/series";

export const metadata: Metadata = { title: "National Overview", description: "Executive dashboard for the U.S. chemical sector: establishments, shipments, employment, prices, fertilizer and environmental reporting, each with its source." };

const GROUPS = ["Economy", "Production", "Trade", "Environment"];
const SHORT: Record<string, string> = { "naics:3251": "Basic chemicals", "naics:3252": "Resins, rubber and fibers", "naics:3253": "Agricultural chemicals", "naics:3254": "Pharmaceuticals and medicines", "naics:3255": "Paints, coatings and adhesives", "naics:3256": "Soaps and cleaning compounds", "naics:3259": "Other chemical products", "naics:325": "All chemical manufacturing" };

export default async function Overview() {
  const [o, ind, ppi, ces, fert, tri] = await Promise.all([
    api<{ sector: any; kpis: Kpi[]; comparison: Observation[]; not_available: { label: string; reason: string }[]; coverage: any; datasets: any[] }>("/overview"),
    api<{ industries: any[]; establishments_period: string; establishments_provenance: any }>("/industries"),
    getObs("metric=producer-price-index&region=US&limit=5000"),
    getObs("metric=employment&entity=naics:325&region=US&dataset=bls-chemical-series&limit=5000"),
    getObs("metric=fertilizer-production&region=US&limit=5000"),
    getObs("entity=naics:325&region=US&dataset=epa-tri-naics325&limit=500"),
  ]);
  const groups = ind.industries.filter((i) => i.level === 4 && i.establishments != null);
  const growth = o.comparison.filter((c) => c.metric.slug === "establishment-growth");
  const ppiSeries = toSeries(ppi.rows, "entity_key", SHORT, ["naics:325", "naics:3251", "naics:3253", "naics:3254"]);
  const triWaste = ["tri-waste-recycled", "tri-waste-energy-recovery", "tri-waste-treated", "tri-waste-released"];
  const triYears = Array.from(new Set(tri.rows.map((r) => r.period))).sort();
  const triName: Record<string, string> = { "tri-waste-recycled": "Recycled", "tri-waste-energy-recovery": "Energy recovery", "tri-waste-treated": "Treated", "tri-waste-released": "Disposed of or released" };

  return (
    <div className="space-y-6">
      <PageHeader title="National Overview" crumbs={crumbsFor("/overview")}
        description={<>The U.S. chemical sector at a glance. Every figure is a dated observation from a named public source; open <em>Definition and source</em> on any card to see how it was measured and what it does not cover.</>}
        badges={<><Badge tone="accent">Public statistics</Badge><Badge>{o.coverage.observations.toLocaleString()} observations · {o.coverage.first_year}–{o.coverage.last_year}</Badge><Badge>{o.coverage.datasets_loaded} of {o.coverage.datasets_registered} registered datasets loaded</Badge></>} />
      <Tour />

      <Card id="tour-sector">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 className="text-base font-semibold">What is the Chemical Sector?</h2>
            <p className="mt-1 max-w-[80ch] text-[0.95rem]">{o.sector.description}</p>
            <p className="mt-2 text-sm text-muted">Sector Risk Management Agency: {o.sector.srma}</p>
          </div>
          <dl className="grid grid-cols-3 gap-4 self-start text-center lg:w-80">
            {[[o.coverage.industry_categories, "NAICS categories"], [o.coverage.chemicals_profiled, "chemicals profiled"], [16, "infrastructure sectors"]].map(([v, l]) => (
              <div key={l as string} className="rounded-md bg-surface-2 px-2 py-3"><dd className="num text-xl font-semibold">{v}</dd><dt className="text-xs text-muted">{l}</dt></div>
            ))}
          </dl>
        </div>
      </Card>

      {GROUPS.map((g) => {
        const ks = o.kpis.filter((k) => k.group === g);
        if (!ks.length) return null;
        return (
          <section key={g} aria-labelledby={`g-${g}`} id={g === "Economy" ? "tour-kpis" : undefined}>
            <h2 id={`g-${g}`} className="mb-2 text-lg font-semibold">{g}</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{ks.map((k) => <StatCard key={k.id} kpi={k} />)}</div>
          </section>
        );
      })}

      <Callout tone="caution" title="Two establishment counts, two programs">
        The Economic Census and County Business Patterns both count chemical manufacturing establishments but differ in scope and method, so their figures for the same year do not match. The Atlas shows both, labelled, and never mixes them in one series.
      </Callout>

      <div className="grid gap-5 xl:grid-cols-2" id="tour-charts">
        <Card>
          <CardTitle sub="Percent change in the number of establishments, 2017 to 2022 (Economic Census)">Chemical manufacturing grew while manufacturing overall shrank</CardTitle>
          <BarChart title="Change in establishments 2017 to 2022" description="Chemical manufacturing compared with all manufacturing." unit="percent" horizontal diverging labels height={150}
            categories={growth.map((c) => c.entity.label ?? c.entity.key)} series={[{ name: "Change 2017–2022", data: growth.map((c) => c.value) }]} source={sourceLine(growth[0])} />
        </Card>
        <Card>
          <CardTitle sub={`Establishments with paid employees by industry group, ${ind.establishments_period}. Select a tile to open the industry.`}>Where the establishments are, by industry group</CardTitle>
          <TreemapChart title={`Chemical manufacturing establishments by industry group, ${ind.establishments_period}`} unit="establishments" height={300}
            data={groups.map((i, n) => ({ name: SHORT[`naics:${i.code}`] ?? i.title, value: i.establishments, slot: n, href: `/industries/${i.code}` }))} source={sourceLine(ind.establishments_provenance)} />
        </Card>
        <Card>
          <CardTitle sub="Producer Price Index by industry (index, not seasonally adjusted). Prices, not volumes.">Producer prices since 2017</CardTitle>
          <LineChart title="Producer price index for chemical manufacturing industries" description="Monthly index values by industry group." unit="index" series={ppiSeries} source={sourceLine(ppi.provenance["bls-chemical-series"])} />
        </Card>
        <Card>
          <CardTitle sub="All employees, chemical manufacturing, monthly (Current Employment Statistics)">Employment since 2017</CardTitle>
          <LineChart title="Employment in chemical manufacturing" description="Monthly employment estimate." unit="employees" area series={toSeries(ces.rows, "entity_key", { "naics:325": "Employees" })} source={sourceLine(ces.provenance["bls-chemical-series"])} />
        </Card>
        <Card>
          <CardTitle sub="U.S. production by nutrient, tonnes of nutrient (FAOSTAT)" action={<Link className="link text-sm" href="/fertilizer">Fertilizer Intelligence</Link>}>Fertilizer production since 1961</CardTitle>
          <LineChart title="United States fertilizer production by nutrient" unit="tonnes" zeroBased series={toSeries(fert.rows, "entity_key", undefined, ["nutrient:N", "nutrient:P2O5", "nutrient:K2O"])} source={sourceLine(fert.provenance["faostat-fertilizers-nutrient"])} />
        </Card>
        {triYears.length > 0 && (
          <Card>
            <CardTitle sub="Production-related waste managed by TRI-reporting chemical manufacturers, pounds" action={<Link className="link text-sm" href="/environment">Environmental Intelligence</Link>}>How reported waste is managed</CardTitle>
            <BarChart title="Production-related waste managed by method, NAICS 325" unit="pounds" stacked categories={triYears}
              series={triWaste.map((mt, i) => ({ name: triName[mt], slot: [2, 3, 0, 7][i], data: triYears.map((y) => tri.rows.find((r) => r.metric === mt && r.period === y)?.value ?? null) }))} source={sourceLine(tri.provenance["epa-tri-naics325"])} />
            <p className="mt-2 text-xs text-muted">A reported quantity is not a measure of exposure, toxicity, environmental harm or regulatory violation.</p>
          </Card>
        )}
      </div>

      <section aria-labelledby="na">
        <h2 id="na" className="mb-1 text-lg font-semibold">Not yet available</h2>
        <p className="mb-3 text-sm text-muted">These indicators are part of the dashboard design but have no verified data loaded. They are shown as missing, never as zero.</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{o.not_available.map((n) => <NotAvailableCard key={n.label} label={n.label} reason={n.reason} />)}</div>
      </section>

      <Card>
        <CardTitle sub="Which datasets feed this dashboard" action={<Link className="link text-sm" href="/data">Data and methodology</Link>}>Data coverage</CardTitle>
        <ul className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
          {o.datasets.map((d) => (
            <li key={d.slug} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-line/60 py-1">
              <span className="min-w-0 truncate">{d.name}</span>
              {d.loaded ? <Badge tone="positive">{formatValue(d.row_count, undefined, { compact: false })} rows · {d.retrieved_at}</Badge> : <Badge tone="caution">Not loaded</Badge>}
            </li>
          ))}
        </ul>
        <div className="mt-4"><SourceList sources={o.sector.sources} title="Sector definition sources" /></div>
      </Card>
    </div>
  );
}
