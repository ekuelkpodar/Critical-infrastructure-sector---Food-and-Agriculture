import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Resilience Intelligence", description: "Business and operational resilience for farms and food businesses: impact analysis, design for continuity, supply chain strategies, people and communication." };
export default function Page() {
  return <Library href="/resilience" table="guidance_topics" qs="?module=resilience" title="Resilience Intelligence" noun="topics" description="Business and operational resilience for farms and food businesses: impact analysis, design for continuity, supply chain strategies, people and communication."
    notice={<Callout title="General principles">Concepts and prompts for planning. Try the ideas on fictional systems in the Simulation Laboratory.</Callout>} />;
}
