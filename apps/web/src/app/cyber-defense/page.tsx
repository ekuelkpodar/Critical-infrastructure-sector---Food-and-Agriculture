import Link from "next/link";
import type { Metadata } from "next";
import type { ContentListItem } from "@atlas/types";
import { Callout, Card } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Cyber Defense Center", description: "A library of defensive cybersecurity controls for industrial organisations, organised by the six functions of the NIST Cybersecurity Framework 2.0." };
const FUNCTIONS: [string, string][] = [["Govern", "Set strategy, roles, policy and oversight"], ["Identify", "Understand assets, suppliers and risks"], ["Protect", "Safeguard systems, identities and data"], ["Detect", "Find and analyse possible attacks"], ["Respond", "Act on a detected incident"], ["Recover", "Restore operations and learn"]];

export default async function Page({ searchParams }: { searchParams: Promise<{ category?: string; function?: string }> }) {
  const sp = await searchParams;
  return <Library href="/cyber-defense" table="security_controls" title="Cyber Defense Center" noun="controls"
    description="Practical defensive controls, each with its objective, implementation considerations, the evidence that shows it works and its limits. Organised by the six functions of the NIST Cybersecurity Framework 2.0."
    facets={[{ key: "csf_function", label: "CSF function", values: FUNCTIONS.map(([f]) => ({ value: f, label: f })) }, { key: "category", label: "Control family" }]}
    initial={{ ...(sp.category ? { category: sp.category } : {}), ...(sp.function ? { csf_function: sp.function } : {}) }} metaKeys={[{ key: "csf_function" }]}
    notice={<Callout title="Guidance, not certification">Controls are educational summaries aligned editorially to NIST CSF 2.0 for orientation. In plants, any change to control or safety systems goes through engineering review and management of change. Ready to measure yourself? Try the private <Link className="link" href="/assessment">maturity self-assessment</Link>.</Callout>}
    before={(items: ContentListItem[]) => (
      <Card>
        <h2 className="text-base font-semibold">The six functions</h2>
        <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {FUNCTIONS.map(([f, what], n) => (
            <li key={f}><Link href={`/cyber-defense?function=${f}`} className="flex h-full flex-col rounded-lg border border-line p-3 hover:border-accent" style={{ borderTop: `4px solid var(--series-${[7, 1, 3, 4, 2, 6][n]})` }}>
              <span className="text-sm font-semibold">{f}</span><span className="mt-0.5 text-xs text-muted">{what}</span>
              <span className="num mt-auto pt-2 text-xl font-semibold">{items.filter((i) => (i as any).csf_function === f).length}<span className="ml-1 text-xs font-normal text-muted">controls</span></span>
            </Link></li>
          ))}
        </ol>
      </Card>
    )} />;
}
