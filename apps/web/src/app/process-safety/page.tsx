import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";
import { BowTie, HierarchyOfControls, ProtectionLayers, SwissCheese } from "@/components/SafetyDiagrams";

export const metadata: Metadata = { title: "Process Safety", description: "How the chemical industry prevents major accidents: management systems, hazard analysis, protection layers, human factors and learning from incidents." };
export default function Page() {
  return <Library href="/process-safety" table="safety_controls" title="Process Safety" noun="topics"
    description="Process safety is about preventing fires, explosions and releases by managing hazards through design, engineering, operations and culture. Start with four ideas, then explore each topic."
    notice={<Callout title="Prevention-focused">This module explains how accidents are prevented. It contains no information on how to cause equipment failures or releases.</Callout>}
    before={() => <section aria-label="Core concepts" className="grid gap-5 lg:grid-cols-2"><SwissCheese /><BowTie /><ProtectionLayers /><HierarchyOfControls /></section>} />;
}
