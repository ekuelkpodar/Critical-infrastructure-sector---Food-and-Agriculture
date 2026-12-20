import Link from "next/link";
import { Badge, Callout, Card, DefinitionList } from "@atlas/ui";
import { ContentDetailPage, ExternalLinkRow, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("guidance_topics", (await params).slug); }
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="guidance_topics" slug={slug} moduleHref="/physical-security" order={["how_it_helps", "principles", "checklist", "trade_offs", "training_points"]} notice={<Callout title="General good practice">Principles and prompts for organisations to adapt with qualified professionals. Not a site-specific plan and not a compliance checklist.</Callout>} />;
}
