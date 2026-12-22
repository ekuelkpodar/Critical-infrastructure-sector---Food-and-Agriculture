import Link from "next/link";
import { Badge, Callout, Card, DefinitionList } from "@atlas/ui";
import { ContentDetailPage, ExternalLinkRow, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("technologies", (await params).slug); }
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="technologies" slug={slug} moduleHref="/emerging-tech" order={["what_it_does", "why_it_matters", "role_in_manufacturing"]} />;
}
