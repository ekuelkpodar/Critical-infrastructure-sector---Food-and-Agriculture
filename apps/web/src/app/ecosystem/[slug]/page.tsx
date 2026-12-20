import { Card } from "@atlas/ui";
import { ContentDetailPage, detailMetadata } from "@/components/content";
import { CrosswalkTable } from "@/components/tables";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("industry_categories", (await params).slug); }
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="industry_categories" slug={slug} moduleHref="/ecosystem" order={["role", "relationship_to_core_naics", "examples"]}
    after={(d) => d.crosswalk?.length ? <Card><h2 className="mb-2 text-base font-semibold">NAICS cross-reference</h2><CrosswalkTable rows={d.crosswalk} /><p className="mt-2 text-xs text-muted">Cross-references are editorial: these codes also contain activity unrelated to food and agriculture.</p></Card> : null} />;
}
