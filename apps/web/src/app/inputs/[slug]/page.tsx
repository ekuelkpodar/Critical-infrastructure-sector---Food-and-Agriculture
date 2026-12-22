import { ContentDetailPage, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("materials", (await params).slug); }
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="materials" slug={slug} moduleHref="/inputs" order={["what_it_is", "role_in_agriculture", "typical_sources", "used_by", "resilience_considerations", "data_links"]} />;
}
