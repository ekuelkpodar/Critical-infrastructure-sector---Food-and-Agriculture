import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Physical Security", description: "Protective security principles for farms, food plants, warehouses and stores: governance, access, monitoring, people, materials and preparedness." };
export default function Page() {
  return <Library href="/physical-security" table="guidance_topics" qs="?module=physical-security" title="Physical Security" noun="topics" description="Protective security principles for farms, food plants, warehouses and stores: governance, access, monitoring, people, materials and preparedness."
    notice={<Callout title="General principles">Good-practice principles for organisations to adapt with qualified security professionals. The Atlas does not describe the security of any real site and contains nothing about bypassing protective measures.</Callout>} />;
}
