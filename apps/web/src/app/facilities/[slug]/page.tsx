import { Callout } from "@atlas/ui";
import { ContentDetailPage, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("facility_types", (await params).slug); }
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="facility_types" slug={slug} moduleHref="/facilities" notice={<Callout title="A generic facility type">This profile is a teaching model. It does not describe any real site, and any diagram or example is fictional.</Callout>} />;
}
