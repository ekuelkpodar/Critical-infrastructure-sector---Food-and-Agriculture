import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Badge, Callout, Card, ProvenanceDetails, SourceList, formatPeriod, formatValue } from "@atlas/ui";
import { DetailSections } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { apiOrNull } from "@/lib/api";

type P = { params: Promise<{ slug: string }> };
const get = (slug: string) => apiOrNull<any>(`/journeys/${encodeURIComponent(slug)}`);
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = await get((await params).slug).catch(() => null);
  return d ? { title: d.name, description: d.summary } : { title: "Not found" };
}
const KIND: Record<string, string> = { inputs: "Inputs", farm: "Farm", first_handler: "First handler", processing: "Processing", distribution: "Distribution", retail: "Retail", foodservice: "Food service", consumer: "Consumer" };

export default async function Journey({ params }: P) {
  const d = await get((await params).slug);
  if (!d) notFound();
  return (
    <article className="space-y-6">
      <PageHeader title={d.name} description={d.summary} crumbs={crumbsFor("/journeys", d.name)} badges={<><Badge>{d.category}</Badge><Badge tone="neutral">{d.stages.length} stages</Badge></>} />
      <Callout title="A generic path">{d.notice} Each figure below is the latest national value from the named public source; years differ between stages.</Callout>

      <nav aria-label="Stages" className="no-print overflow-x-auto">
        <ol className="flex min-w-max items-center gap-1.5 text-xs">
          {d.stages.map((st: any, i: number) => (
            <li key={st.key} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden className="text-muted">→</span>}
              <a href={`#stage-${st.key}`} className="rounded-full border border-line bg-surface px-2.5 py-1 font-medium hover:border-accent">{i + 1}. {st.title}</a>
            </li>
          ))}
        </ol>
      </nav>

      <ol className="relative space-y-4 border-l-2 border-line pl-6">
        {d.stages.map((st: any, i: number) => (
          <li key={st.key} id={`stage-${st.key}`} className="scroll-mt-20">
            <span aria-hidden className="absolute -left-[13px] mt-4 grid h-6 w-6 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-fg">{i + 1}</span>
            <Card>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold">{st.title}</h2>
                {st.kind && <Badge tone="neutral">{KIND[st.kind] ?? st.kind}</Badge>}
              </div>
              <p className="mt-1 max-w-[75ch] text-[0.95rem]">{st.description}</p>
              {st.data.length > 0 && (
                <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                  {st.data.map((x: any) => (
                    <div key={`${x.metric}-${x.entity}`} className="rounded-md bg-surface-2 p-3">
                      <dt className="text-xs text-muted">{x.label}</dt>
                      {x.observation ? (
                        <>
                          <dd className="num mt-0.5 text-lg font-semibold">{formatValue(x.observation.value, x.observation.unit)} <span className="text-xs font-normal text-muted">{x.observation.unit !== "USD" ? x.observation.unit : ""}</span></dd>
                          <dd className="text-xs text-muted">{formatPeriod(x.observation.period, x.observation.period_type)} · {x.observation.source.publisher}</dd>
                          <dd><details className="mt-1 text-xs"><summary className="cursor-pointer text-accent">Definition and source</summary><div className="mt-2"><ProvenanceDetails o={x.observation} /></div></details></dd>
                        </>
                      ) : <dd className="mt-0.5 text-sm text-muted">— Not available in the loaded data</dd>}
                    </div>
                  ))}
                </dl>
              )}
              {st.links.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {st.links.map((l: any) => <li key={l.key}>{l.route ? <Link href={l.route} className="rounded-full border border-line px-2.5 py-0.5 text-sm hover:border-accent">{l.label}</Link> : <span className="rounded-full border border-line px-2.5 py-0.5 text-sm text-muted">{l.label}</span>}</li>)}
                </ul>
              )}
            </Card>
          </li>
        ))}
      </ol>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card><DetailSections details={d.details} order={["what_it_shows", "key_lessons", "food_dollar_note"]} /></Card>
        <aside className="space-y-4">
          <Card>
            <h2 className="mb-2 text-base font-semibold">Keep exploring</h2>
            <ul className="space-y-1.5 text-sm">
              <li><Link className="link" href="/food-dollar">Where the food dollar goes</Link></li>
              <li><Link className="link" href="/supply-chain">The whole supply chain</Link></li>
              <li><Link className="link" href="/journeys">Other journeys</Link></li>
            </ul>
          </Card>
          <Card><SourceList sources={d.sources} /></Card>
        </aside>
      </div>
    </article>
  );
}
