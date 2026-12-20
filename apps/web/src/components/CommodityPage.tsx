import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Callout, Card, CardTitle, DefinitionList, StatCard } from "@atlas/ui";
import { BarChart, LineChart } from "@/components/charts";
import { DetailSections, RecordMeta, RelatedPanel, getDetail } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { SourceList } from "@atlas/ui";
import { apiOrNull } from "@/lib/api";
import { sourceLine } from "@/lib/series";

type Stat = { metric: string; metric_name: string; dataset: string; label: string; latest: any; series: { period: string; value: number | null }[] };
const ORDER = ["what_it_is", "how_it_is_produced", "major_uses", "value_chain", "where_it_is_grown", "risks_and_resilience", "biosecurity", "food_dollar_connection", "data_note"];
// One chart per metric and dataset. Programmes are never added together or drawn on a shared axis.
const CHARTS: { metric: string; title: string; sub: string; zero?: boolean }[] = [
  { metric: "farm-cash-receipts", title: "Farm cash receipts", sub: "What U.S. farms received from sales, nominal dollars (USDA ERS). The latest year is a forecast.", zero: true },
  { metric: "agricultural-production", title: "Production", sub: "Quantity produced in the United States (FAOSTAT).", zero: true },
  { metric: "crop-yield", title: "Yield", sub: "Kilograms per hectare harvested (FAOSTAT)." },
  { metric: "area-harvested", title: "Area harvested", sub: "Hectares (FAOSTAT).", zero: true },
  { metric: "livestock-inventory", title: "Inventory", sub: "Head of animals (FAOSTAT).", zero: true },
  { metric: "producing-animals", title: "Producing or slaughtered animals", sub: "Head (FAOSTAT).", zero: true },
  { metric: "agricultural-export-value", title: "Export value", sub: "Nominal dollars (FAOSTAT trade).", zero: true },
  { metric: "agricultural-import-value", title: "Import value", sub: "Nominal dollars (FAOSTAT trade).", zero: true },
];

export async function CommodityPage({ slug, moduleHref }: { slug: string; moduleHref: string }) {
  const [d, s] = await Promise.all([getDetail("commodities", slug), apiOrNull<any>(`/commodities/${slug}/statistics`).catch(() => null)]);
  if (!d) notFound();
  const stats: Stat[] = s?.statistics ?? [];
  const head = CHARTS.map((c) => stats.find((x) => x.metric === c.metric)).filter(Boolean) as Stat[];
  const states = (s?.state_receipts?.rows ?? []).filter((r: any) => r.value != null).sort((a: any, b: any) => b.value - a.value).slice(0, 15);
  const withheld = (s?.state_receipts?.rows ?? []).filter((r: any) => r.value == null).length;
  return (
    <article className="space-y-6">
      <PageHeader title={d.name} description={d.summary} crumbs={crumbsFor(moduleHref, d.name)}
        badges={<><RecordMeta d={d} />{d.scientific_name && <Badge tone="neutral"><i>{d.scientific_name}</i></Badge>}</>} />
      {head.length > 0 ? (
        <section aria-label="Latest national statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {head.slice(0, 4).map((x) => <StatCard key={`${x.metric}-${x.dataset}`} kpi={{ id: x.metric, label: `${x.metric_name}${x.label && x.label !== d.name ? ` · ${x.label}` : ""}`, group: "", note: null, observation: x.latest }} />)}
        </section>
      ) : <Callout title="No national statistics loaded">No loaded dataset reports this commodity separately. This is missing data, not zero.</Callout>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-5">
          {head.length > 0 && (
            <div className="grid gap-5 xl:grid-cols-2">
              {CHARTS.map((c) => {
                const x = stats.find((st) => st.metric === c.metric);
                if (!x || x.series.filter((p) => p.value !== null).length < 2) return null;
                return (
                  <Card key={c.metric}>
                    <CardTitle sub={`${c.sub}${x.label && x.label !== d.name ? ` Series: ${x.label}.` : ""}`}>{c.title}</CardTitle>
                    <LineChart title={`${c.title}, ${d.name}, United States`} unit={x.latest.unit} zeroBased={c.zero} height={240} series={[{ name: c.title, data: x.series.map((p) => [p.period, p.value]) }]} source={sourceLine(x.latest)} />
                  </Card>
                );
              })}
            </div>
          )}
          {states.length > 0 && (
            <Card>
              <CardTitle sub={`Farm cash receipts by state, ${s.state_receipts.period}, top ${states.length} with a published value. ${withheld ? `${withheld} states have no published value and are not shown.` : ""}`}
                action={<Link className="link text-sm" href={`/atlas?metric=farm-cash-receipts&entity=${encodeURIComponent(s.entity_key)}`}>Open on the map</Link>}>Where it is sold from</CardTitle>
              <BarChart title={`Farm cash receipts for ${d.name} by state, ${s.state_receipts.period}`} unit="USD" horizontal categories={states.map((r: any) => r.name)}
                series={[{ name: "Cash receipts", data: states.map((r: any) => r.value) }]} source={sourceLine(s.state_receipts.provenance)} />
              <p className="mt-2 text-xs text-muted">State totals describe where farm sales are recorded. They say nothing about any individual farm, and nothing about risk or security.</p>
            </Card>
          )}
          {s?.note && <p className="text-xs text-muted">{s.note}</p>}
          <Card><DetailSections details={d.details} order={ORDER} /></Card>
          <RelatedPanel related={d.related} graphKey={d.key} />
        </div>
        <aside className="space-y-4">
          <Card>
            <h2 className="mb-2 text-base font-semibold">At a glance</h2>
            <DefinitionList items={[
              ["Type", d.commodity_type === "livestock" ? "Livestock or animal product" : d.commodity_type === "aquaculture" ? "Aquaculture" : "Crop"],
              ["Group", d.category], ["Scientific name", d.scientific_name ? <i>{d.scientific_name}</i> : null],
              ["NAICS", (d.naics ?? []).length ? (d.naics as string[]).map((c, i) => <span key={c}>{i > 0 && ", "}<Link className="link font-mono" href={`/industries/${c.slice(0, 4)}`}>{c}</Link></span>) : null],
              ["FAOSTAT items", (d.faostat_items ?? []).join("; ") || null], ["ERS receipts series", (d.ers_receipts ?? []).join("; ") || null],
            ]} />
          </Card>
          <Card>
            <h2 className="mb-2 text-base font-semibold">Keep exploring</h2>
            <ul className="space-y-1.5 text-sm">
              <li><Link className="link" href="/journeys">Farm-to-table journeys</Link></li>
              <li><Link className="link" href="/food-dollar">Where the food dollar goes</Link></li>
              <li><Link className="link" href={`/statistics?metric=agricultural-production&series=${encodeURIComponent(s?.entity_key ?? `commodity:${slug}`)}`}>All statistics for this commodity</Link></li>
              <li><Link className="link" href={`/graph?center=${encodeURIComponent(d.key)}`}>Open in the knowledge graph</Link></li>
            </ul>
          </Card>
          <Card><SourceList sources={d.sources} /><p className="mt-3 text-xs text-muted">Educational summary written for the Atlas. Check the cited sources for authoritative detail.</p></Card>
        </aside>
      </div>
    </article>
  );
}
