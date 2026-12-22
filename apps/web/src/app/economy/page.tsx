import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, Callout, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { StatExplorer } from "@/components/StatExplorer";

export const metadata: Metadata = { title: "Agricultural Economics", description: "Farm cash receipts, income, expenses and government payments; the food dollar; consumer food spending and prices; and establishments, employment and payroll in food industries." };

export default function Page() {
  return (
    <div>
      <PageHeader title="Agricultural Economics" crumbs={crumbsFor("/economy")} badges={<Badge tone="accent">Public statistics</Badge>} description="Farm cash receipts, income, expenses and government payments; the food dollar; consumer food spending and prices; and establishments, employment and payroll in food industries." />
      <div className="mb-5"><Callout title="Choose the right dataset">The same indicator can come from programmes that measure differently. Employment, for example, comes from County Business Patterns (mid-March, annual) and from the BLS Current Employment Statistics (a monthly estimate). Pick one dataset at a time: the Atlas does not splice them. ERS farm income values for the latest year are forecasts and carry a quality flag. All dollar values are nominal (not adjusted for inflation).</Callout></div>
      <Suspense fallback={<Loading />}><StatExplorer domains={["economic"]} defaultMetric="farm-cash-receipts" /></Suspense>
    </div>
  );
}
