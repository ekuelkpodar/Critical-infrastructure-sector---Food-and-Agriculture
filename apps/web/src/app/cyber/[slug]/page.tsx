import Link from "next/link";
import { Badge, Callout, Card, DefinitionList } from "@atlas/ui";
import { ContentDetailPage, ExternalLinkRow, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("threat_categories", (await params).slug); }
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="threat_categories" slug={slug} moduleHref="/cyber" order={["business_consequences", "defensive_principles", "prevention", "detection", "incident_response", "recovery", "workforce_education", "guidance"]} notice={<Callout title="Defensive education">This page describes a category of threat and how organisations defend against it. It deliberately contains no attack techniques, tools or step-by-step methods.</Callout>} />;
}
