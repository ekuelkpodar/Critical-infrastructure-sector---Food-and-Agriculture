import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Badge, Callout, Card, CardTitle, SourceList } from "@atlas/ui";
import { LineChart } from "@/components/charts";
import { DetailSections, RecordMeta, RelatedPanel, getDetail } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { SegmentStats } from "@/components/SegmentStats";
import { getObs, sourceLine } from "@/lib/series";

export const metadata: Metadata = { title: "Fertilizer Intelligence", description: "How nitrogen, phosphate and potash fertilizers are made, traded and used in the United States, with production and trade data since 1961." };

const NUTRIENTS = [["nutrient:N", "Nitrogen (N)"], ["nutrient:P2O5", "Phosphate (P₂O₅)"], ["nutrient:K2O", "Potash (K₂O)"]] as const;
const FLOWS = [["fertilizer-production", "Production"], ["fertilizer-agricultural-use", "Agricultural use"], ["fertilizer-imports", "Imports"], ["fertilizer-exports", "Exports"]] as const;

export default async function Fertilizer() {
  const [d, fao, ppi] = await Promise.all([
    getDetail("segments", "fertilizers"),
    getObs("dataset=faostat-fertilizers-nutrient&region=US&limit=5000"),
    getObs("metric=producer-price-index&region=US&limit=5000"),
  ]);
  if (!d) notFound();
  const src = sourceLine(fao.provenance["faostat-fertilizers-nutrient"]);
  const latest = fao.rows.reduce((m, r) => (r.period > m ? r.period : m), "");
  const val = (metric: string, ent: string) => fao.rows.find((r) => r.metric === metric && r.entity_key === ent && r.period === latest)?.value ?? null;
  const fertPpi = [["naics:325311", "Nitrogenous fertilizer"], ["naics:325312", "Phosphatic fertilizer"], ["naics:325", "All chemical manufacturing"]]
    .map(([k, name], i) => ({ name, slot: i, data: ppi.rows.filter((r) => r.entity_key === k).map((r) => [r.period, r.value] as [string, number | null]) })).filter((s) => s.data.length);
  return (
    <article className="space-y-6">
      <PageHeader title={d.name} description={d.summary} crumbs={crumbsFor("/fertilizer")} badges={<><RecordMeta d={d} /><Badge tone="accent">Data to {latest}</Badge></>} />
      <SegmentStats codes={d.naics ?? []} />

      <section aria-labelledby="balance">
        <h2 id="balance" className="text-lg font-semibold">Supply and use by nutrient</h2>
        <p className="mb-3 mt-1 max-w-[80ch] text-sm text-muted">One chart per nutrient, all on the same unit (tonnes of nutrient), so the three can be compared without a second axis. Potash stands out: the United States imports far more than it produces.</p>
        <div className="grid gap-5 xl:grid-cols-3">
          {NUTRIENTS.map(([key, label]) => {
            const imp = val("fertilizer-imports", key), prod = val("fertilizer-production", key);
            return (
              <Card key={key}>
                <CardTitle sub={imp != null && prod != null ? `${latest}: produced ${(prod / 1e6).toFixed(1)} Mt, imported ${(imp / 1e6).toFixed(1)} Mt` : undefined}>{label}</CardTitle>
                <LineChart title={`${label}: production, use and trade, United States`} unit="tonnes" zeroBased height={280}
                  series={FLOWS.map(([metric, name], i) => ({ name, slot: i, data: fao.rows.filter((r) => r.metric === metric && r.entity_key === key).map((r) => [r.period, r.value] as [string, number | null]) }))} source={src} />
              </Card>
            );
          })}
        </div>
      </section>

      {fertPpi.length > 1 && (
        <Card>
          <CardTitle sub="Producer Price Index by industry. Fertilizer prices swing far more than chemical prices overall, reflecting energy and commodity markets.">Fertilizer prices are volatile</CardTitle>
          <LineChart title="Producer price index: fertilizer manufacturing compared with all chemical manufacturing" unit="index" series={fertPpi} source={sourceLine(ppi.provenance["bls-chemical-series"])} />
        </Card>
      )}

      <Callout title="Reading these figures">FAOSTAT reports tonnes of nutrient, not tonnes of product, and some years contain estimated or imputed values (see the source flag in <Link className="link" href="/statistics?metric=fertilizer-production">Production Statistics</Link>). Agricultural use is not the same as apparent consumption.</Callout>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <Card><DetailSections details={d.details} order={["what_it_is", "why_it_matters", "major_product_families", "value_chain", "key_uses", "trends", "sustainability"]} /></Card>
          <RelatedPanel related={d.related} graphKey={d.key} />
        </div>
        <aside className="space-y-4">
          <Card>
            <h2 className="mb-2 text-base font-semibold">Keep exploring</h2>
            <ul className="space-y-1.5 text-sm">
              <li><Link className="link" href="/graph?path=from-gas-to-food">Guided path: from natural gas to the dinner table</Link></li>
              <li><Link className="link" href="/academy/introduction-to-fertilizers">Course: Introduction to fertilizers</Link></li>
              <li><Link className="link" href="/chemicals?family=fertilizers">Fertilizer chemicals in the encyclopedia</Link></li>
              <li><Link className="link" href="/cross-sector">Why agriculture depends on the chemical sector</Link></li>
              <li><Link className="link" href="/simulation?model=supply-disruption">Simulate a supply interruption (synthetic)</Link></li>
            </ul>
          </Card>
          <Card><SourceList sources={d.sources} /></Card>
        </aside>
      </div>
    </article>
  );
}
