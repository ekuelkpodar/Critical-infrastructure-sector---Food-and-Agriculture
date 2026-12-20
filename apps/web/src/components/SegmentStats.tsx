import Link from "next/link";
import type { Observation } from "@atlas/types";
import { StatCard } from "@atlas/ui";
import { apiOrNull } from "@/lib/api";

/** Headline statistics for the NAICS categories a segment maps to. Shows nothing when no data is loaded. */
export async function SegmentStats({ codes }: { codes: string[] }) {
  const inds = (await Promise.all(codes.map((c) => apiOrNull<any>(`/industries/${c}`).catch(() => null)))).filter(Boolean);
  const cards: { code: string; title: string; o: Observation }[] = [];
  for (const ind of inds) for (const s of ind.statistics) {
    if (["establishments", "employment", "annual-payroll", "value-of-shipments"].includes(s.metric) && s.dataset !== "bls-chemical-series") cards.push({ code: ind.code, title: ind.title, o: s.latest });
  }
  if (!cards.length) return <p className="rounded-lg border border-dashed border-line bg-surface p-4 text-sm text-muted">No statistics are loaded for the industry categories this segment maps to ({codes.join(", ") || "none"}). This is missing data, not zero.</p>;
  return (
    <section aria-label="Segment statistics">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.slice(0, 6).map((c) => <StatCard key={`${c.code}-${c.o.metric.slug}-${c.o.dataset.slug}`} kpi={{ id: c.o.metric.slug, label: `${c.o.metric.name} · NAICS ${c.code}`, group: "", note: null, observation: c.o }} />)}
      </div>
      <p className="mt-2 text-xs text-muted">Statistics describe the NAICS categories closest to this segment ({inds.map((i: any, n: number) => <span key={i.code}>{n > 0 && ", "}<Link className="link" href={`/industries/${i.code}`}>{i.code}</Link></span>)}); a segment and a statistical category rarely match exactly.</p>
    </section>
  );
}
