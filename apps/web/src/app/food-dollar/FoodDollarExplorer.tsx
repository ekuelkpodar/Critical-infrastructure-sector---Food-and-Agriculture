"use client";
import Link from "next/link";
import { Badge, Callout, Card, CardTitle, DataTable, ErrorState, Loading, ProvenanceDetails, Select, SourceList, formatValue } from "@atlas/ui";
import { BarChart, LineChart } from "@/components/charts";
import { useApi } from "@/lib/client";
import { useUrlState } from "@/lib/urlstate";

type Group = { key: string; label: string; value: number | null; suppression_status: string; factors: { factor: string; label: string; value: number | null }[] };
type FD = {
  account: { code: string; label: string }; year: string; years: string[]; accounts: { code: string; label: string }[];
  farm_share: any; marketing_share: any; spending: Record<string, any>; industry_groups: Group[];
  industry_group_history: { key: string; label: string; series: { period: string; value: number | null }[] }[];
  farm_share_history: { period: string; value: number | null }[]; provenance: any; notes: string[]; sources: any[];
};
const UNIT = "cents per domestic food dollar";
const cents = (v: number | null | undefined) => (v == null ? "—" : `${v.toFixed(1)}¢`);

export function FoodDollarExplorer() {
  const [s, set] = useUrlState({ account: "Xf1000", year: "", group: "" });
  const d = useApi<FD>(`/food-dollar?account=${encodeURIComponent(s.account)}${s.year ? `&year=${s.year}` : ""}`);
  if (d.loading && !d.data) return <Loading label="Loading the food dollar" />;
  if (d.error || !d.data) return <ErrorState message={d.error ?? "Not available"} onRetry={d.reload} />;
  const f = d.data;
  const groups = f.industry_groups;
  const sel = groups.find((g) => g.key === s.group) ?? [...groups].sort((a, b) => (b.value ?? 0) - (a.value ?? 0))[0];
  const total = groups.reduce((t, g) => t + (g.value ?? 0), 0);
  const topHist = [...f.industry_group_history].sort((a, b) => (groups.find((g) => g.key === b.key)?.value ?? 0) - (groups.find((g) => g.key === a.key)?.value ?? 0)).slice(0, 5);
  const src = f.provenance ? `${f.provenance.source.publisher}, ${f.provenance.dataset.name} (retrieved ${f.provenance.version.retrieved_at})` : undefined;
  const top = f.accounts.filter((a) => /00$/.test(a.code));

  return (
    <div className="space-y-5">
      <Card className="no-print">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">Food category
            <select className="w-full rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm font-normal text-fg" value={f.account.code} onChange={(e) => set({ account: e.target.value, group: "" })}>
              {top.map((t) => (
                <optgroup key={t.code} label={t.label}>
                  {f.accounts.filter((a) => a.code === t.code || (!/00$/.test(a.code) && a.code.slice(0, 4) === t.code.slice(0, 4))).map((a) => <option key={a.code} value={a.code}>{a.code === t.code ? `${a.label} (all)` : a.label}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <Select label="Year" value={f.year} onChange={(v) => set({ year: v })} options={[...f.years].reverse().map((y) => ({ value: y, label: y }))} />
        </div>
      </Card>

      <section aria-label="Headline shares" className="grid gap-3 sm:grid-cols-3">
        <Card>
          <p className="text-xs text-muted">Farm share, {f.account.label}, {f.year}</p>
          <p className="num mt-1 text-3xl font-semibold">{cents(f.farm_share?.value)}</p>
          <p className="mt-1 text-xs text-muted">Paid to farms for raw commodities.</p>
          {f.farm_share && <details className="mt-2 text-xs"><summary className="cursor-pointer text-accent">Definition and source</summary><div className="mt-2"><ProvenanceDetails o={f.farm_share} /></div></details>}
        </Card>
        <Card>
          <p className="text-xs text-muted">Marketing share, {f.account.label}, {f.year}</p>
          <p className="num mt-1 text-3xl font-semibold">{cents(f.marketing_share?.value)}</p>
          <p className="mt-1 text-xs text-muted">Everything after the farm gate: processing, packaging, transport, retail, food service and more.</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Spending measured, {f.account.label}, {f.year}</p>
          <p className="num mt-1 text-3xl font-semibold">{formatValue(f.spending.total?.value ?? null, "USD")}</p>
          <p className="mt-1 text-xs text-muted">{f.spending.domestic?.value != null ? `Domestic ${formatValue(f.spending.domestic.value, "USD")} · imported ${formatValue(f.spending.imported?.value ?? null, "USD")}` : "Breakdown not available for this category."}</p>
        </Card>
      </section>

      {groups.length > 0 ? (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <Card>
            <CardTitle sub={`${f.account.label}, ${f.year}. Industry groups add up to about one dollar (here ${total.toFixed(1)}¢, with rounding). Select a bar to see what it pays for.`}>Where the dollar goes, by industry</CardTitle>
            <BarChart title={`Food dollar by industry group: ${f.account.label}, ${f.year}`} unit={UNIT} horizontal labels categories={groups.map((g) => g.label)}
              series={[{ name: `${f.year}`, data: groups.map((g) => g.value) }]} links={groups.map((g) => `/food-dollar?account=${f.account.code}&year=${f.year}&group=${g.key}`)} source={src} />
          </Card>
          <Card>
            <CardTitle sub={sel.factors.length ? "Split by primary factor: wages, profits and rents, taxes and imported inputs." : "Primary-factor detail is published for the top-level categories only (Food, Food at home, Food away from home and the alcohol totals)."}>
              {sel.label}: {cents(sel.value)}
            </CardTitle>
            <Select label="Industry group" value={sel.key} onChange={(v) => set({ group: v })} options={groups.map((g) => ({ value: g.key, label: `${g.label} (${cents(g.value)})` }))} />
            {sel.factors.length > 0 && (
              <div className="mt-3">
                <BarChart title={`${sel.label}: primary factors, ${f.account.label}, ${f.year}`} unit={UNIT} horizontal diverging labels height={200} categories={sel.factors.map((x) => x.label)}
                  series={[{ name: sel.label, data: sel.factors.map((x) => x.value) }]} source={src} />
                <p className="mt-2 text-xs text-muted">Output taxes are net of subsidies and can be negative.</p>
              </div>
            )}
          </Card>
        </div>
      ) : <Callout title="No industry-group detail">ERS does not publish an industry-group breakdown for this category and year.</Callout>}

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardTitle sub={`${f.account.label}, ${f.years[0]}–${f.years[f.years.length - 1]}`}>The farm share over time</CardTitle>
          <LineChart title={`Farm share of the food dollar: ${f.account.label}`} unit={UNIT} zeroBased series={[{ name: "Farm share", data: f.farm_share_history.map((p) => [p.period, p.value]) }]} source={src} />
        </Card>
        {topHist.length > 0 && (
          <Card>
            <CardTitle sub={`The five largest industry groups for ${f.account.label} in ${f.year}, every year`}>How the largest shares have changed</CardTitle>
            <LineChart title={`Largest industry-group shares over time: ${f.account.label}`} unit={UNIT} zeroBased series={topHist.map((h, i) => ({ name: h.label, slot: i, data: h.series.map((p) => [p.period, p.value]) }))} source={src} />
          </Card>
        )}
      </div>

      {groups.length > 0 && (
        <Card>
          <CardTitle sub="The same figures as the chart. A dash is a value not published, never zero.">Data table</CardTitle>
          <DataTable caption={`Food dollar by industry group, ${f.account.label}, ${f.year}`} rows={groups} dense pageSize={20} initialSort={{ key: "value", dir: "desc" }} columns={[
            { key: "label", header: "Industry group" },
            { key: "value", header: "Cents per dollar", align: "right", cell: (g) => cents(g.value), value: (g) => g.value },
          ]} />
        </Card>
      )}

      <Callout title="How to read the food dollar">
        <ul className="list-disc space-y-1 pl-5">{f.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        <p className="mt-2">See a food’s whole path on the <Link className="link" href="/journeys">farm-to-table journeys</Link>, or <Link className="link" href="/economy?metric=food-dollar-farm-share">explore every food dollar series</Link>.</p>
      </Callout>
      <Card><SourceList sources={f.sources} /><p className="mt-2 flex flex-wrap gap-1.5"><Badge>{f.provenance?.source?.license}</Badge></p></Card>
    </div>
  );
}
