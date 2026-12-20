import Link from "next/link";
import type { Metadata } from "next";
import { Card, CardTitle } from "@atlas/ui";
import { LineChart } from "@/components/charts";
import { Library } from "@/components/Library";
import { getObs, sourceLine, toSeries } from "@/lib/series";

export const metadata: Metadata = { title: "Agricultural Inputs", description: "Seed, fertilizer, crop protection, feed, energy, water, labor, machinery and credit: what farms buy, where it comes from and what it costs, with ERS farm production expenses." };

const EXP = ["expense:feed", "expense:livestock-purchases", "expense:hired-labor", "expense:fertilizer", "expense:seed", "expense:fuel", "expense:pesticide", "expense:interest"];

export default async function Inputs() {
  const rows = (await Promise.all(EXP.map((e) => getObs(`metric=farm-production-expenses&entity=${e}&region=US&limit=500`)))).filter((r) => r.rows.length);
  const series = rows.flatMap((r) => toSeries(r.rows)).map((s, i) => ({ ...s, slot: i }));
  return <Library href="/inputs" table="materials" title="Agricultural Inputs" noun="inputs"
    description="What farms buy to grow crops and raise animals, where those inputs come from, and why their supply and price matter for the whole food system."
    before={() => series.length > 0 && (
      <Card>
        <CardTitle sub="U.S. farm production expenses by category, nominal dollars (USDA ERS). The latest year is a forecast." action={<Link className="link text-sm" href="/economy">Agricultural Economics</Link>}>What farms spend on inputs</CardTitle>
        <LineChart title="U.S. farm production expenses by input category" unit="USD" zeroBased series={series} source={sourceLine(rows[0].provenance["ers-farm-income"])} />
      </Card>
    )} />;
}
