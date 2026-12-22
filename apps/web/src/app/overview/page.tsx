import Link from "next/link";
import type { Metadata } from "next";
import type { Kpi } from "@atlas/types";
import { Badge, Callout, Card, CardTitle, NotAvailableCard, SourceList, StatCard, formatValue } from "@atlas/ui";
import { LineChart, TreemapChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { Tour } from "@/components/Tour";
import { api } from "@/lib/api";
import { getObs, sourceLine, toSeries } from "@/lib/series";

export const metadata: Metadata = { title: "National Overview", description: "Executive dashboard for the U.S. Food and Agriculture Sector: farm income, the food dollar, consumer spending and prices, food security, food industries, production and trade, each with its source." };

const GROUPS = ["Farm economy", "Food dollar", "Consumers", "Food security", "Industry", "Production and trade"];

export default async function Overview() {
  const [o, ind, crops, livestock, nfi, cpiHome, cpiAway, fi, farmShare] = await Promise.all([
    api<{ sector: any; kpis: Kpi[]; not_available: { label: string; reason: string }[]; coverage: any; datasets: any[] }>("/overview"),
    api<{ industries: any[]; establishments_period: string; establishments_provenance: any }>("/industries"),
    getObs("metric=farm-cash-receipts&entity=commodity-group:crops&region=US&limit=500"),
    getObs("metric=farm-cash-receipts&entity=commodity-group:livestock-products&region=US&limit=500"),
    getObs("metric=net-farm-income&region=US&limit=500"),
    getObs("metric=consumer-price-index&entity=cpi:food-at-home&region=US&limit=5000"),
    getObs("metric=consumer-price-index&entity=cpi:food-away-from-home&region=US&limit=5000"),
    getObs("metric=food-insecurity-prevalence&region=US&limit=500"),
    getObs("metric=food-dollar-farm-share&entity=fd:Xf1000&region=US&limit=500"),
  ]);
  const groups = ind.industries.filter((i) => i.level === 4 && i.establishments != null);
  const receipts = [...toSeries(crops.rows, "entity_key", { "commodity-group:crops": "Crops" }), ...toSeries(livestock.rows, "entity_key", { "commodity-group:livestock-products": "Animals and products" })].map((s, i) => ({ ...s, slot: i }));
  const cpi = [...toSeries(cpiHome.rows, "entity_key", { "cpi:food-at-home": "Food at home" }), ...toSeries(cpiAway.rows, "entity_key", { "cpi:food-away-from-home": "Food away from home" })].map((s, i) => ({ ...s, slot: i }));

  return (
    <div className="space-y-6">
      <PageHeader title="National Overview" crumbs={crumbsFor("/overview")}
        description={<>The U.S. Food and Agriculture Sector at a glance. Every figure is a dated observation from a named public source. Open <em>Definition and source</em> on any card to see how it was measured and what it does not cover.</>}
        badges={<><Badge tone="accent">Public statistics</Badge><Badge>{o.coverage.observations.toLocaleString()} observations · {o.coverage.first_year}–{o.coverage.last_year}</Badge><Badge>{o.coverage.datasets_loaded} of {o.coverage.datasets_registered} registered datasets loaded</Badge></>} />
      <Tour />

      <Card id="tour-sector">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 className="text-base font-semibold">What is the Food and Agriculture Sector?</h2>
            <p className="mt-1 max-w-[80ch] text-[0.95rem]">{o.sector.description}</p>
            <p className="mt-2 text-sm text-muted">Sector Risk Management Agencies: {o.sector.srma}</p>
            {o.sector.srma_note && <p className="mt-1 text-xs text-muted">{o.sector.srma_note}</p>}
          </div>
          <dl className="grid grid-cols-3 gap-4 self-start text-center lg:w-96">
            {[[o.coverage.industry_categories, "NAICS categories"], [o.coverage.commodities_profiled, "commodities profiled"], [o.coverage.journeys, "farm-to-table journeys"]].map(([v, l]) => (
              <div key={l as string} className="rounded-md bg-surface-2 px-2 py-3"><dd className="num text-xl font-semibold">{v}</dd><dt className="text-xs text-muted">{l}</dt></div>
            ))}
          </dl>
        </div>
      </Card>

      {GROUPS.map((g, gi) => {
        const ks = o.kpis.filter((k) => k.group === g);
        if (!ks.length) return null;
        return (
          <section key={g} aria-labelledby={`g-${gi}`} id={gi === 0 ? "tour-kpis" : undefined}>
            <h2 id={`g-${gi}`} className="mb-2 text-lg font-semibold">{g}</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{ks.map((k) => <StatCard key={k.id} kpi={k} />)}</div>
          </section>
        );
      })}

      <Callout tone="caution" title="Different programmes give different counts">
        County Business Patterns (mid-March employment, establishments with paid employees) and the BLS Current Employment Statistics (monthly survey) both measure food manufacturing employment, but they differ in scope and method, so their figures do not match. ERS forecasts the latest farm income year; forecasts carry a quality flag. The Atlas shows each series labelled and never mixes programmes in one series.
      </Callout>

      <div className="grid gap-5 xl:grid-cols-2" id="tour-charts">
        <Card>
          <CardTitle sub="Farm cash receipts, nominal dollars (USDA ERS). The latest year is a forecast." action={<Link className="link text-sm" href="/economy">Economic Intelligence</Link>}>What farms sell: crops and animal products</CardTitle>
          <LineChart title="U.S. farm cash receipts: crops and animals and products" unit="USD" zeroBased series={receipts} source={sourceLine(crops.provenance["ers-farm-income"])} />
        </Card>
        <Card>
          <CardTitle sub={`Establishments with paid employees by industry group, ${ind.establishments_period}. Select a tile to open the industry.`}>Where the establishments are, by industry group</CardTitle>
          <TreemapChart title={`Food and agriculture establishments by industry group, ${ind.establishments_period}`} unit="establishments" height={300}
            data={groups.map((i, n) => ({ name: i.title, value: i.establishments, slot: n % 8, href: `/industries/${i.code}` }))} source={sourceLine(ind.establishments_provenance)} />
        </Card>
        <Card>
          <CardTitle sub="Net farm income, nominal dollars. It can be negative, and the latest year is a forecast.">Net farm income</CardTitle>
          <LineChart title="U.S. net farm income" unit="USD" area series={toSeries(nfi.rows, "entity_key", { "farm-sector:all": "Net farm income" })} source={sourceLine(nfi.provenance["ers-farm-income"])} />
        </Card>
        <Card>
          <CardTitle sub="Consumer Price Index, U.S. city average, 1982–84 = 100 (BLS). Monthly.">Grocery and restaurant prices</CardTitle>
          <LineChart title="Consumer price index: food at home and food away from home" unit="index" series={cpi} source={sourceLine(cpiHome.provenance["bls-food-series"])} />
        </Card>
        <Card>
          <CardTitle sub="Cents of each domestic food dollar paid to farms (USDA ERS Food Dollar Series)" action={<Link className="link text-sm" href="/food-dollar">Food Dollar Explorer</Link>}>The farm share of the food dollar</CardTitle>
          <LineChart title="Farm share of the U.S. food dollar" unit="cents per domestic food dollar" zeroBased series={toSeries(farmShare.rows, "entity_key", { "fd:Xf1000": "Farm share" })} source={sourceLine(farmShare.provenance["ers-food-dollar"])} />
        </Card>
        <Card>
          <CardTitle sub="Percent of U.S. households that were food insecure at some time during the year (USDA ERS)" action={<Link className="link text-sm" href="/food-security">Food Security</Link>}>Household food insecurity</CardTitle>
          <LineChart title="Prevalence of food insecurity, U.S. households" unit="percent of households" zeroBased series={toSeries(fi.rows, "entity_key", { "households:all": "Food insecure households" })} source={sourceLine(fi.provenance["ers-food-security"])} />
        </Card>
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
