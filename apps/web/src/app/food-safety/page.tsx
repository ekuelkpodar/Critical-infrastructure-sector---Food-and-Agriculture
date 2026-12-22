import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";
import { BowTie, HierarchyOfControls, ProtectionLayers, SwissCheese } from "@/components/SafetyDiagrams";

export const metadata: Metadata = { title: "Food Safety, Defense and Biosecurity", description: "How the food system prevents contamination, illness and animal and plant disease: hazard analysis, preventive controls, sanitation, traceability, recall readiness, food defense plans and on-farm biosecurity." };

export default function Page() {
  return <Library href="/food-safety" table="safety_controls" title="Food Safety, Defense and Biosecurity" noun="topics"
    description="Food safety prevents unintentional contamination, food defense protects against intentional adulteration, and biosecurity keeps animal and plant diseases out of farms. Start with four ideas, then explore each topic."
    notice={<Callout title="Prevention-focused">This module explains how contamination and disease are prevented, detected and contained. It contains nothing on how to contaminate food, water or feed, or how to introduce or spread disease. Report concerns to FDA, USDA or your State Veterinarian.</Callout>}
    before={() => <section aria-label="Core concepts" className="grid gap-5 lg:grid-cols-2"><SwissCheese /><BowTie /><ProtectionLayers /><HierarchyOfControls /></section>} />;
}
