import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Emergency Preparedness", description: "How organisations and communities prepare for, respond to and recover from emergencies: planning, coordination, communication, exercises and recovery." };
export default function Page() {
  return <Library href="/emergency" table="guidance_topics" qs="?module=emergency-preparedness" title="Emergency Preparedness" noun="topics" description="How organisations and communities prepare for, respond to and recover from emergencies: planning, coordination, communication, exercises and recovery."
    notice={<Callout title="General principles">Educational material about preparedness. In an emergency, follow local authorities and your organisation's own plan.</Callout>} />;
}
