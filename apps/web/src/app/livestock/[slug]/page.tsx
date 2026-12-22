import { CommodityPage } from "@/components/CommodityPage";
import { detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("commodities", (await params).slug); }
export default async function Page({ params }: P) {
  return <CommodityPage slug={(await params).slug} moduleHref="/livestock" />;
}
