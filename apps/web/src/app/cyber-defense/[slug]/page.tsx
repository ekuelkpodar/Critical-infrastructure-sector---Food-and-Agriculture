import Link from "next/link";
import { Badge, Callout, Card, DefinitionList } from "@atlas/ui";
import { ContentDetailPage, ExternalLinkRow, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("security_controls", (await params).slug); }
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="security_controls" slug={slug} moduleHref="/cyber-defense" order={["objective", "description", "implementation_considerations", "roles", "evidence", "verification", "standards", "limitations"]} before={(d) => d.details.ot_safety_note ? <Callout tone="caution" title="In operational technology, safety comes first">{d.details.ot_safety_note}</Callout> : null} skip={["ot_safety_note"]} aside={(d) => (<Card><h2 className="mb-2 text-base font-semibold">At a glance</h2><DefinitionList items={[["NIST CSF 2.0 function", <Badge key="f" tone="accent">{d.csf_function}</Badge>], ["Control family", d.category], ["Threat categories addressed", <span key="t" className="flex flex-wrap gap-1">{(d.threats_addressed ?? []).map((t: string) => <Link key={t} href={`/cyber/${t}`} className="rounded-full border border-line px-2 py-0.5 text-xs hover:border-accent">{t.replace(/-/g, " ")}</Link>)}</span>]]} /><p className="mt-3 text-xs text-muted">Mapping to the NIST Cybersecurity Framework is editorial and for orientation. It is not an official NIST mapping or a compliance statement.</p></Card>)} />;
}
