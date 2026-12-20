import { Badge, Callout, Card, DefinitionList } from "@atlas/ui";
import { ContentDetailPage, ExternalLinkRow, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("incidents", (await params).slug); }
const KIND: Record<string, string> = { safety_lesson: "Safety lesson", cyber_lesson: "Cybersecurity lesson", resilience_lesson: "Resilience lesson", organizational_lesson: "Organisational lesson" };
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="incidents" slug={slug} moduleHref="/incidents" order={["documented_facts", "consequences", "findings", "remediation", "unknowns"]}
    notice={<Callout title="A case study for learning">This summary reports what official investigations and primary sources document. It does not speculate about causes and does not describe how to reproduce the event.</Callout>}
    after={(d) => d.lessons?.length ? (
      <Card>
        <h2 className="mb-2 text-base font-semibold">Lessons</h2>
        <ul className="space-y-2.5">{d.lessons.map((l: any, i: number) => (
          <li key={i} className="rounded-md border border-line p-3 text-[0.95rem]"><p>{l.lesson}</p>
            <p className="mt-1.5 flex flex-wrap gap-1.5"><Badge>{KIND[l.kind] ?? l.kind.replace(/_/g, " ")}</Badge><Badge tone={l.evidence_status === "verified" ? "positive" : "caution"}>{l.evidence_status === "verified" ? "From the official record" : `Evidence: ${l.evidence_status.replace(/_/g, " ")}`}</Badge></p></li>
        ))}</ul>
      </Card>
    ) : null}
    aside={(d) => (
      <Card>
        <h2 className="mb-2 text-base font-semibold">Record</h2>
        <DefinitionList items={[["Date", d.date], ["Category", d.incident_category], ["Investigation status", d.investigation_status], ["Primary source", d.official_url ? <ExternalLinkRow href={d.official_url}>{new URL(d.official_url).hostname.replace("www.", "")}</ExternalLinkRow> : null]]} />
      </Card>
    )} />;
}
