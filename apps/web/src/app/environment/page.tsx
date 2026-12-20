import Link from "next/link";
import type { Metadata } from "next";
import { Badge, Callout, Card, CardTitle } from "@atlas/ui";
import { LineChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { getObs, sourceLine, toSeries } from "@/lib/series";

export const metadata: Metadata = { title: "Environment and Resources", description: "The resources agriculture depends on and affects: fertilizer nutrients produced, imported and applied, land in crops, and farm spending on fertilizer, pesticides, fuel and electricity." };

const NUTRIENTS = [["nutrient:N", "Nitrogen (N)"], ["nutrient:P2O5", "Phosphate (P₂O₅)"], ["nutrient:K2O", "Potash (K₂O)"]] as const;
const FLOWS = [["fertilizer-production", "Production"], ["fertilizer-agricultural-use", "Agricultural use"], ["fertilizer-imports", "Imports"], ["fertilizer-exports", "Exports"]] as const;
const AREA = ["commodity:corn", "commodity:soybeans", "commodity:wheat", "commodity:cotton", "commodity:sorghum"];
const EXP = ["expense:fertilizer", "expense:pesticide", "expense:fuel", "expense:electricity"];

export default async function Page() {
  const [fao, area, exp] = await Promise.all([
    getObs("dataset=faostat-fertilizers-nutrient&region=US&limit=5000"),
    Promise.all(AREA.map((e) => getObs(`metric=area-harvested&entity=${e}&region=US&limit=200`))),
    Promise.all(EXP.map((e) => getObs(`metric=farm-production-expenses&entity=${e}&region=US&limit=200`))),
  ]);
  const src = sourceLine(fao.provenance["faostat-fertilizers-nutrient"]);
  const areaSeries = area.flatMap((r) => toSeries(r.rows)).map((s, i) => ({ ...s, slot: i }));
  const expSeries = exp.flatMap((r) => toSeries(r.rows)).map((s, i) => ({ ...s, slot: i }));
  return (
    <div className="space-y-6">
      <PageHeader title="Environment and Resources" crumbs={crumbsFor("/environment")} badges={<><Badge tone="accent">FAOSTAT and USDA ERS</Badge><Badge>National totals</Badge></>}
        description="Agriculture runs on soil, water, energy and nutrients, and its practices shape water quality, soil health and emissions. These national series show how much fertilizer the United States makes, imports and applies, how cropland is used, and what farms spend on resource-intensive inputs." />
      <Callout title="What is not here">No environmental release or emissions inventory is loaded for agriculture, and the Atlas holds no farm-level or field-level data. Water use, soil and greenhouse gas statistics are planned; see <Link className="link" href="/data">Data and methodology</Link>.</Callout>
      <section aria-labelledby="balance">
        <h2 id="balance" className="text-lg font-semibold">Fertilizer supply and use by nutrient</h2>
        <p className="mb-3 mt-1 max-w-[80ch] text-sm text-muted">One chart per nutrient, all in tonnes of nutrient, so they can be compared without a second axis. Potash stands out: the United States imports far more than it produces.</p>
        <div className="grid gap-5 xl:grid-cols-3">
          {NUTRIENTS.map(([key, label]) => (
            <Card key={key}>
              <CardTitle>{label}</CardTitle>
              <LineChart title={`${label}: production, use and trade, United States`} unit="tonnes" zeroBased height={280}
                series={FLOWS.map(([metric, name], i) => ({ name, slot: i, data: fao.rows.filter((r) => r.metric === metric && r.entity_key === key).map((r) => [r.period, r.value] as [string, number | null]) }))} source={src} />
            </Card>
          ))}
        </div>
      </section>
      <div className="grid gap-5 xl:grid-cols-2">
        {areaSeries.length > 0 && <Card>
          <CardTitle sub="Hectares harvested, major field crops (FAOSTAT)">How cropland is used</CardTitle>
          <LineChart title="Area harvested, major U.S. field crops" unit="hectares" zeroBased series={areaSeries} source={sourceLine(area[0].provenance["faostat-crops-livestock"])} />
        </Card>}
        {expSeries.length > 0 && <Card>
          <CardTitle sub="U.S. farm production expenses, nominal dollars (USDA ERS). The latest year is a forecast.">Spending on resource-intensive inputs</CardTitle>
          <LineChart title="Farm spending on fertilizer, pesticides, fuel and electricity" unit="USD" zeroBased series={expSeries} source={sourceLine(exp[0].provenance["ers-farm-income"])} />
        </Card>}
      </div>
      <Callout title="Reading these figures">FAOSTAT reports tonnes of nutrient, not tonnes of product, and some years contain estimated or imputed values (see the source flag in <Link className="link" href="/statistics?metric=fertilizer-production">National Statistics</Link>). Agricultural use is not the same as apparent consumption.</Callout>
      <Card>
        <h2 className="text-base font-semibold">Keep exploring</h2>
        <ul className="mt-2 flex flex-wrap gap-2 text-sm">
          {[["/inputs/nitrogen-fertilizer", "Nitrogen fertilizer"], ["/inputs", "All agricultural inputs"], ["/graph?path=from-gas-to-grain", "Guided path: from natural gas to grain"], ["/emerging-tech", "Precision agriculture and new technologies"], ["/regulations", "Environmental laws and programmes"]].map(([h, t]) => <li key={h}><Link href={h} className="rounded-full border border-line px-3 py-1 hover:border-accent">{t}</Link></li>)}
        </ul>
      </Card>
    </div>
  );
}
