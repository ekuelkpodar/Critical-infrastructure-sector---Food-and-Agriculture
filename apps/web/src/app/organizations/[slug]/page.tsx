import Link from "next/link";
import { Card, DefinitionList } from "@atlas/ui";
import { ContentDetailPage, ExternalLinkRow, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("organizations", (await params).slug); }
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="organizations" slug={slug} moduleHref="/organizations"
    aside={(d) => (
      <Card>
        <h2 className="mb-2 text-base font-semibold">Profile</h2>
        <DefinitionList items={[
          ["Type", d.org_type], ["Headquarters", d.hq_country],
          ["Parent", d.parent ? <Link className="link" href={`/organizations/${d.parent}`}>{d.parent}</Link> : null],
          ["Official site", d.website ? <ExternalLinkRow href={d.website}>{new URL(d.website).hostname.replace("www.", "")}</ExternalLinkRow> : null],
        ]} />
        <p className="mt-3 text-xs text-muted">Summarized from public information. Inclusion is not an endorsement, and nothing here describes the organization’s security or safety posture.</p>
      </Card>
    )} />;
}
