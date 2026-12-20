import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Observation } from "@atlas/types";
import { Badge, Card, CardTitle, SourceList, StatCard } from "@atlas/ui";
import { LineChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { apiOrNull } from "@/lib/api";
import { sourceLine } from "@/lib/series";

type P = { params: Promise<{ code: string }> };
type Stat = { metric: string; dataset: string; latest: Observation; series: { period: string; value: number | null }[] };
const get = (code: string) => apiOrNull<any>(`/industries/${encodeURIComponent(code)}`);
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = await get((await params).code).catch(() => null);
  return d ? { title: `NAICS ${d.code} ${d.title}`, description: d.description } : { title: "Not found" };
}

export default async function Industry({ params }: P) {
  const d = await get((await params).code);
  if (!d) notFound();
  const stats: Stat[] = d.statistics;
  const head = stats.filter((s) => ["establishments", "employment", "annual-payroll", "value-of-shipments"].includes(s.metric) && s.dataset !== "bls-chemical-series");
  const ppi = stats.find((s) => s.metric === "producer-price-index");
  const tri = stats.find((s) => s.metric === "tri-total-releases");
  return (
    <div className="space-y-6">
      <PageHeader title={`${d.code} ${d.title}`} description={d.description} crumbs={[...crumbsFor("/industries").slice(0, 2), { href: "/industries", label: "Chemical Manufacturing" }, ...d.ancestors.slice(1).map((a: any) => ({ href: `/industries/${a.code}`, label: a.code })), { label: d.code }]}
        badges={<><Badge tone="accent">{d.classification_system.replace("NAICS", "NAICS ")}</Badge><Badge>{d.level}-digit {d.level === 3 ? "subsector" : d.level === 4 ? "industry group" : "industry"}</Badge></>} />
      {head.length > 0 ? (
        <section aria-label="Key statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {head.map((s) => <StatCard key={`${s.metric}-${s.dataset}`} kpi={{ id: s.metric, label: s.latest.metric.name, group: "", note: null, observation: s.latest }} />)}
        </section>
      ) : <Card><p className="text-sm text-muted">No statistics are loaded for this category. Detailed six-digit industries are often outside the loaded extracts; this is missing data, not zero.</p></Card>}
      <div className="grid gap-5 xl:grid-cols-2">
        {ppi && ppi.series.length > 2 && <Card><CardTitle sub="Monthly index, not seasonally adjusted">Producer prices</CardTitle><LineChart title={`Producer price index, NAICS ${d.code}`} unit="index" series={[{ name: "Producer price index", data: ppi.series.map((p) => [p.period, p.value]) }]} source={sourceLine(ppi.latest)} /></Card>}
        {tri && <Card><CardTitle sub="Pounds reported by TRI facilities in this industry group. Not a measure of exposure or harm.">Reported releases</CardTitle><LineChart title={`TRI total releases, NAICS ${d.code}`} unit="pounds" zeroBased series={[{ name: "Total releases", data: tri.series.map((p) => [p.period, p.value]) }]} source={sourceLine(tri.latest)} /></Card>}
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <h2 className="mb-2 text-base font-semibold">Example activities</h2>
          {d.examples?.length ? <ul className="list-disc space-y-1 pl-5 text-sm">{d.examples.map((e: string) => <li key={e}>{e}</li>)}</ul> : <p className="text-sm text-muted">No examples recorded.</p>}
          {d.segments.length > 0 && <p className="mt-3 text-sm">Deep dive: {d.segments.map((s: any) => <Link key={s.slug} className="link" href={s.route}>{s.name}</Link>)}</p>}
          {d.has_state_data && <p className="mt-2 text-sm"><Link className="link" href={`/atlas?entity=naics:${d.code}`}>See this industry on the map</Link></p>}
        </Card>
        <Card>
          <h2 className="mb-2 text-base font-semibold">{d.children.length ? "Categories within" : "Position in the taxonomy"}</h2>
          {d.children.length ? <ul className="space-y-1.5 text-sm">{d.children.map((c: any) => <li key={c.code}><Link className="link" href={`/industries/${c.code}`}><span className="font-mono">{c.code}</span> {c.title}</Link></li>)}</ul>
            : <p className="text-sm text-muted">This is the most detailed level. Parent: {d.ancestors.length ? <Link className="link" href={`/industries/${d.ancestors.at(-1).code}`}>{d.ancestors.at(-1).code} {d.ancestors.at(-1).title}</Link> : "none"}.</p>}
        </Card>
        <Card>
          <h2 className="mb-2 text-base font-semibold">Chemicals associated with this category</h2>
          {d.chemicals.length ? <ul className="flex flex-wrap gap-1.5">{d.chemicals.slice(0, 30).map((c: any) => <li key={c.slug}><Link href={`/chemicals/${c.slug}`} className="rounded-full border border-line px-2.5 py-0.5 text-sm hover:border-accent">{c.name}</Link></li>)}</ul> : <p className="text-sm text-muted">No encyclopedia entries are linked to this category yet.</p>}
          <p className="mt-2 text-xs text-muted">Editorial association for learning; not a statement about what any establishment makes.</p>
        </Card>
      </div>
      <Card><SourceList sources={d.sources} /></Card>
    </div>
  );
}
