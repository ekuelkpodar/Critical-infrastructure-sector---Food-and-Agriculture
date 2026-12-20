import Link from "next/link";
import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Cybersecurity Intelligence", description: "Categories of cyber threat relevant to industrial organisations, explained with their business consequences and the defensive practices that address them." };
export default function Page() {
  return <Library href="/cyber" table="threat_categories" title="Cybersecurity Intelligence" noun="threat categories"
    description="The kinds of cyber threat farms, food processors, distributors and grocers plan for, what they can cost, and how prevention, detection, response and recovery work against each."
    notice={<Callout title="Defensive by design">Threats are described as categories with their defences. The Atlas contains no exploit code, no attack procedures, no scanning of real systems, and no information about weaknesses at any real organisation. To act on this material, start with the <Link className="link" href="/cyber-defense">Cyber Defense Center</Link> or the private <Link className="link" href="/assessment">self-assessment</Link>.</Callout>} />;
}
