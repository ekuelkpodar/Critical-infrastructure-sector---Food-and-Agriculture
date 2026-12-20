import Link from "next/link";
import { Badge, Callout, Card, DefinitionList } from "@atlas/ui";
import { ContentDetailPage, ExternalLinkRow, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("technologies", (await params).slug); }
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="technologies" slug={slug} moduleHref="/technology" order={["what_it_does", "why_it_matters", "role_in_manufacturing", "related_systems", "safety_considerations", "defensive_practices", "standards_and_resources"]} notice={<Callout title="Generic description">This explains a category of technology. It contains no configuration, connectivity or vulnerability details for any real system.</Callout>} />;
}
