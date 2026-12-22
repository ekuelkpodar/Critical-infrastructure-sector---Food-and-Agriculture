import type { Metadata } from "next";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Sector Segments", description: "Every segment of the U.S. food system, from crop and animal production through inputs, processing, distribution, cold chain, retail, food service and food assistance." };

export default function Segments() {
  return <Library href="/segments" table="segments" title="Sector Segments" noun="segments"
    description="The food system as a chain of segments. Each profile explains what the segment does, how it connects to the others, and which NAICS categories hold its statistics." metaKeys={[]} />;
}
