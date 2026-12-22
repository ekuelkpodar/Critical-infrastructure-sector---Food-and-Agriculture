"use client";
import type { SourceRef } from "@atlas/types";
import { Callout, Card, CardTitle, SourceList, cx } from "@atlas/ui";
import { SankeyChart } from "@/components/charts";
import { useUrlState } from "@/lib/urlstate";

type Flow = { from: string; to: string; from_label: string; to_label: string; exchanged: string; description: string; direction: "from_primary" | "to_primary" };
type Sector = { slug: string; name: string; number: number; srma: string; is_primary: boolean; flows: Flow[] };

export function CrossSectorExplorer({ sectors, note, sources }: { sectors: Sector[]; note: string; sources: SourceRef[] }) {
  const [s, set] = useUrlState({ sector: "" });
  const others = sectors.filter((x) => !x.is_primary);
  const primaryName = sectors.find((x) => x.is_primary)?.name ?? "This sector";
  const sel = others.find((x) => x.slug === s.sector) ?? null;
  const shown = sel ? [sel] : others;
  // Left: sectors this sector depends on. Right: sectors it supplies. A sector can appear on both sides.
  const nodes = [{ name: "primary", label: primaryName, depth: 1, slot: 0 }];
  const links: any[] = [];
  for (const sec of shown) {
    const inn = sec.flows.filter((f) => f.direction === "to_primary"), out = sec.flows.filter((f) => f.direction === "from_primary");
    if (inn.length) { nodes.push({ name: `in:${sec.slug}`, label: sec.name, depth: 0, slot: 2 }); links.push({ source: `in:${sec.slug}`, target: "primary", value: 1, sourceLabel: sec.name, targetLabel: primaryName, label: inn.map((f) => f.exchanged).join("; ") }); }
    if (out.length) { nodes.push({ name: `out:${sec.slug}`, label: sec.name, depth: 2, slot: 1 }); links.push({ source: "primary", target: `out:${sec.slug}`, value: 1, sourceLabel: primaryName, targetLabel: sec.name, label: out.map((f) => f.exchanged).join("; ") }); }
  }
  return (
    <div className="space-y-5">
      <div role="group" aria-label="Choose a sector" className="no-print flex flex-wrap gap-1.5">
        <button type="button" aria-pressed={!sel} onClick={() => set({ sector: "" })} className={chip(!sel)}>All sectors</button>
        {others.map((x) => <button key={x.slug} type="button" aria-pressed={sel?.slug === x.slug} onClick={() => set({ sector: sel?.slug === x.slug ? "" : x.slug })} className={chip(sel?.slug === x.slug)}>{x.name}</button>)}
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Card>
          <CardTitle sub="Left: sectors the Food and Agriculture Sector depends on. Right: sectors it supplies. Select a band or sector for detail. Band widths are uniform and do not represent quantities.">{sel ? `${primaryName} ↔ ${sel.name}` : "Dependencies in both directions"}</CardTitle>
          <SankeyChart title={sel ? `Dependencies between ${primaryName} and ${sel.name}` : `${primaryName} cross-sector dependencies`} nodes={nodes} links={links} height={sel ? 220 : 520}
            onSelect={(kind, id) => { const slug = (kind === "edge" ? id.split(">").find((p) => p !== "primary") ?? "" : id).replace(/^(in|out):/, ""); if (slug && slug !== "primary") set({ sector: slug }); }} />
        </Card>
        <Card aria-live="polite">
          {sel ? (
            <div>
              <p className="text-xs text-muted">Sector {String(sel.number).padStart(2, "0")} of 16</p>
              <h2 className="text-lg font-semibold">{sel.name}</h2>
              <p className="mt-1 text-xs text-muted">Sector Risk Management Agency: {sel.srma}</p>
              {(["to_primary", "from_primary"] as const).map((dir) => {
                const fs = sel.flows.filter((f) => f.direction === dir);
                return fs.length ? (
                  <div key={dir} className="mt-4">
                    <h3 className="text-sm font-semibold">{dir === "to_primary" ? `What food and agriculture depends on from ${sel.name}` : `What food and agriculture supplies to ${sel.name}`}</h3>
                    <ul className="mt-1.5 space-y-2 text-sm">{fs.map((f, i) => <li key={i} className="rounded-md border border-line p-2.5"><p className="font-medium capitalize">{f.exchanged}</p><p className="mt-0.5 text-muted">{f.description}</p></li>)}</ul>
                  </div>
                ) : null;
              })}
            </div>
          ) : (
            <div>
              <h2 className="text-base font-semibold">The sixteen sectors</h2>
              <p className="mt-1 text-sm text-muted">The Food and Agriculture Sector is one of sixteen critical infrastructure sectors designated in U.S. national policy. Choose one to explore.</p>
              <ol className="mt-3 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2 xl:grid-cols-1">
                {sectors.map((x) => <li key={x.slug}>{x.is_primary ? <span className="font-semibold">{String(x.number).padStart(2, "0")} {x.name} <span className="text-xs font-normal text-muted">(this Atlas)</span></span>
                  : <button type="button" className="link text-left" onClick={() => set({ sector: x.slug })}>{String(x.number).padStart(2, "0")} {x.name}</button>}</li>)}
              </ol>
            </div>
          )}
        </Card>
      </div>
      <Callout title="Scope">{note} Relationships are editorial summaries of widely documented, sector-level dependencies.</Callout>
      <Card><SourceList sources={sources} /></Card>
    </div>
  );
}
const chip = (on: boolean) => cx("rounded-full border px-2.5 py-1 text-xs font-medium", on ? "border-transparent bg-accent text-accent-fg" : "border-line bg-surface text-muted hover:text-fg");
