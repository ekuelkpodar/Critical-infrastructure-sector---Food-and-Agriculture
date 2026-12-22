"use client";
import { useMemo } from "react";
import Link from "next/link";
import { Badge, Callout, Card, CardTitle, DataTable, SourceList, cx } from "@atlas/ui";
import { SankeyChart } from "@/components/charts";
import { useUrlState } from "@/lib/urlstate";

type Node = { key: string; label: string; layer: "upstream" | "midstream" | "downstream" | "supporting"; description: string };
type LinkT = { from: string; to: string; from_label: string; to_label: string; exchanged: string; description: string; confidence: string; evidence_status: string; sources: any[] };
const EVIDENCE: Record<string, [string, "positive" | "accent" | "caution"]> = { documented: ["Documented", "positive"], widely_accepted: ["Widely accepted", "accent"], illustrative: ["Illustrative", "caution"] };

export function SupplyChainExplorer({ data }: { data: { nodes: Node[]; links: LinkT[]; strategies: any[]; note: string; quantitative_status: string } }) {
  const [s, set] = useUrlState({ focus: "" });
  const byKey = useMemo(() => new Map(data.nodes.map((n) => [n.key, n])), [data.nodes]);
  const chain = useMemo(() => {
    const layer = (k: string) => byKey.get(k)?.layer;
    let links = data.links.filter((l) => layer(l.from) !== "supporting" && layer(l.to) !== "supporting");
    if (s.focus && layer(s.focus) !== "supporting") links = links.filter((l) => l.from === s.focus || l.to === s.focus);
    // A Sankey must be acyclic: keep links in file order and drop any that would close a loop (they stay in the table).
    const adj = new Map<string, string[]>(); const kept: LinkT[] = [];
    const reaches = (a: string, b: string, seen = new Set<string>()): boolean => a === b || (!seen.has(a) && (seen.add(a), (adj.get(a) ?? []).some((n) => reaches(n, b, seen))));
    for (const l of links) { if (l.from === l.to || reaches(l.to, l.from)) continue; adj.set(l.from, [...(adj.get(l.from) ?? []), l.to]); kept.push(l); }
    const used = new Set(kept.flatMap((l) => [l.from, l.to]));
    const slot = { upstream: 2, midstream: 0, downstream: 1, supporting: 6 } as const;
    return {
      nodes: data.nodes.filter((n) => used.has(n.key)).map((n) => ({ name: n.key, label: n.label, slot: slot[n.layer] })),
      links: kept.map((l) => ({ source: l.from, target: l.to, value: 1, label: `${l.exchanged} · ${EVIDENCE[l.evidence_status]?.[0] ?? l.evidence_status}`, sourceLabel: l.from_label, targetLabel: l.to_label, dashed: l.evidence_status === "illustrative" })),
    };
  }, [data, byKey, s.focus]);
  const focus = s.focus ? byKey.get(s.focus) : null;
  const related = focus ? data.links.filter((l) => l.from === focus.key || l.to === focus.key) : [];
  const supporting = data.nodes.filter((n) => n.layer === "supporting");

  return (
    <div className="space-y-5">
      <Callout title="What this diagram is — and is not">{data.note} {data.quantitative_status} Nothing here describes the suppliers or customers of any named company or facility.</Callout>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardTitle sub="Inputs and farms on the left, processing and distribution in the middle, retail, food service and consumers on the right. Select a category to focus on its links. Faint bands are illustrative relationships."
            action={focus ? <button type="button" className="rounded border border-line px-2 py-1 text-sm" onClick={() => set({ focus: "" })}>Show whole chain</button> : undefined}>{focus ? `Value chain around: ${focus.label}` : "From resources to end uses"}</CardTitle>
          {chain.links.length ? <SankeyChart title="Farm-to-fork value chain by industry category" nodes={chain.nodes} links={chain.links} height={focus ? 320 : 620} onSelect={(kind, id) => set({ focus: kind === "node" ? (id === s.focus ? "" : id) : id.split(">")[1] })} />
            : <p className="py-8 text-center text-sm text-muted">This category is a supporting service; its links are listed in the panel.</p>}
        </Card>
        <div className="space-y-5">
          <Card aria-live="polite">
            {focus ? (
              <div>
                <Badge>{focus.layer}</Badge>
                <h2 className="mt-1.5 text-lg font-semibold">{focus.label}</h2>
                <p className="mt-1 text-sm text-muted">{focus.description}</p>
                <h3 className="mt-3 text-sm font-semibold">Relationships ({related.length})</h3>
                <ul className="mt-1.5 max-h-96 space-y-2 overflow-y-auto pr-1 text-sm">
                  {related.map((l, i) => (
                    <li key={i} className="rounded-md border border-line p-2.5">
                      <p className="font-medium">{l.from_label} → {l.to_label}</p>
                      <p className="text-muted">{l.description}</p>
                      <p className="mt-1.5 flex flex-wrap gap-1.5"><Badge tone={EVIDENCE[l.evidence_status]?.[1] ?? "neutral"}>{EVIDENCE[l.evidence_status]?.[0] ?? l.evidence_status}</Badge><Badge>Confidence: {l.confidence}</Badge></p>
                      {l.sources.length > 0 && <p className="mt-1 text-xs text-muted">Sources: {l.sources.map((x: any, n: number) => <span key={x.slug}>{n > 0 && ", "}{x.url ? <a className="link" href={x.url} target="_blank" rel="noreferrer noopener">{x.name}</a> : x.name}</span>)}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            ) : <div><h2 className="text-base font-semibold">Select a category</h2><p className="mt-1 text-sm text-muted">Choose any block in the diagram, or a supporting service below, to see its relationships with their evidence status and sources.</p></div>}
          </Card>
          <Card>
            <h2 className="text-base font-semibold">Supporting services</h2>
            <p className="mt-1 text-sm text-muted">Services every stage relies on. Shown separately to keep the diagram readable.</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">{supporting.map((n) => <li key={n.key}><button type="button" aria-pressed={s.focus === n.key} onClick={() => set({ focus: s.focus === n.key ? "" : n.key })} className={cx("rounded-full border px-2.5 py-1 text-xs font-medium", s.focus === n.key ? "border-transparent bg-accent text-accent-fg" : "border-line text-muted hover:text-fg")}>{n.label}</button></li>)}</ul>
          </Card>
        </div>
      </div>
      <section aria-labelledby="strategies">
        <h2 id="strategies" className="text-lg font-semibold">Ways organizations build supply chain resilience</h2>
        <p className="mb-3 mt-1 text-sm text-muted">General strategies with their trade-offs. Try them in the <Link className="link" href="/simulation">Simulation Laboratory</Link> on a fictional network.</p>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {data.strategies.map((st) => (
            <li key={st.slug} className="rounded-lg border border-line bg-surface p-4">
              <h3 className="font-semibold"><Link className="hover:text-accent" href={`/resilience/${st.slug}`}>{st.name}</Link></h3>
              <p className="mt-1 text-sm text-muted">{st.summary}</p>
              {st.details.trade_offs?.length > 0 && <details className="mt-2 text-sm"><summary className="cursor-pointer text-accent">Trade-offs</summary><ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted">{st.details.trade_offs.map((t: string) => <li key={t}>{t}</li>)}</ul></details>}
            </li>
          ))}
        </ul>
      </section>
      <Card>
        <CardTitle sub="Every relationship in the diagram, including supporting services, with its evidence status">All relationships</CardTitle>
        <DataTable caption="Supply chain relationships" rows={data.links} pageSize={15} dense columns={[
          { key: "from_label", header: "From" }, { key: "to_label", header: "To" }, { key: "exchanged", header: "What moves" },
          { key: "evidence_status", header: "Evidence", cell: (l) => EVIDENCE[l.evidence_status]?.[0] ?? l.evidence_status }, { key: "confidence", header: "Confidence" },
        ]} />
      </Card>
    </div>
  );
}
