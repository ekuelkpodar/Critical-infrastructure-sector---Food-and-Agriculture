"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { SimulationParam, SimulationResult } from "@atlas/types";
import { Badge, Button, Callout, Card, CardTitle, ErrorState, Loading, SyntheticBadge, cx, humanize, inputClass } from "@atlas/ui";
import { downloadBlob, toCsv } from "@atlas/visualizations";
import { BarChart, LineChart } from "@/components/charts";
import { apiSend, useApi } from "@/lib/client";
import { useUrlState } from "@/lib/urlstate";

type Model = { slug: string; name: string; category: string; summary: string; details: { method?: string; assumptions?: string[]; outputs?: string[]; limitations?: string }; parameters: SimulationParam[] };
type Sens = { base_result: number; rows: { parameter: string; title: string; low_setting: number; high_setting: number; low_result: number; high_result: number }[]; metric?: string; unit?: string };

const fmtNum = (v: unknown) => typeof v === "number" ? (Math.abs(v) >= 100 ? v.toLocaleString(undefined, { maximumFractionDigits: 0 }) : v.toLocaleString(undefined, { maximumFractionDigits: 3 })) : String(v);

export function SimulationLab() {
  const [u, setU] = useUrlState({ model: "supply-disruption", seed: "42", p: "" });
  const list = useApi<{ models: Model[]; notice: string; methods_available: string[]; methods_planned: string[] }>("/simulations");
  const model = list.data?.models.find((m) => m.slug === u.model) ?? list.data?.models[0];
  const fromUrl = useMemo(() => { const o: Record<string, number> = {}; for (const kv of u.p.split(",")) { const [k, v] = kv.split(":"); if (k && v !== undefined && !Number.isNaN(Number(v))) o[k] = Number(v); } return o; }, [u.p]);
  const [params, setParams] = useState<Record<string, number>>({});
  const [seed, setSeed] = useState(Number(u.seed) || 42);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [baseline, setBaseline] = useState<SimulationResult | null>(null);
  const [sens, setSens] = useState<Sens | null>(null);
  const [busy, setBusy] = useState<"run" | "sens" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [frame, setFrame] = useState<number | null>(null);   // null = show everything
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Reset when the model changes; parameters start from the defaults overlaid with any values in the URL.
  useEffect(() => {
    if (!model) return;
    const init: Record<string, number> = {};
    for (const p of model.parameters) init[p.name] = fromUrl[p.name] !== undefined ? Math.min(p.max, Math.max(p.min, fromUrl[p.name])) : p.default;
    setParams(init); setResult(null); setBaseline(null); setSens(null); setError(null); setFrame(null); setPlaying(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model?.slug]);

  useEffect(() => {
    if (!playing || !result) return;
    timer.current = setInterval(() => setFrame((f) => { const next = (f ?? 0) + Math.max(1, Math.round(result.time.length / 60)); if (next >= result.time.length - 1) { setPlaying(false); return null; } return next; }), 80);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [playing, result]);

  if (list.loading) return <Loading label="Loading models" />;
  if (list.error || !model) return <ErrorState message={list.error ?? "No simulation models are available"} onRetry={list.reload} />;

  const changed = model.parameters.filter((p) => params[p.name] !== undefined && params[p.name] !== p.default);
  const syncUrl = () => setU({ model: model.slug, seed: String(seed), p: changed.map((p) => `${p.name}:${params[p.name]}`).join(",") });

  async function run() {
    setBusy("run"); setError(null); setSens(null);
    try { const r = await apiSend<SimulationResult>("POST", `/simulations/${model!.slug}/run`, { params, seed }); setResult(r); setFrame(null); setPlaying(false); syncUrl(); }
    catch (e: any) { setError(e.message); } finally { setBusy(null); }
  }
  async function runSensitivity() {
    setBusy("sens"); setError(null);
    try { setSens(await apiSend<Sens>("POST", `/simulations/${model!.slug}/sensitivity`, { params, seed })); } catch (e: any) { setError(e.message); } finally { setBusy(null); }
  }
  function reset() { const init: Record<string, number> = {}; for (const p of model!.parameters) init[p.name] = p.default; setParams(init); setSeed(42); setResult(null); setBaseline(null); setSens(null); setFrame(null); setPlaying(false); setU({ model: model!.slug, seed: "42", p: "" }); }
  function exportResult(kind: "json" | "csv") {
    if (!result) return;
    if (kind === "json") return downloadBlob(`${result.model}-seed${result.seed}.json`, new Blob([JSON.stringify(result, null, 2)], { type: "application/json" }));
    const names = Object.keys(result.series);
    const cols = ["time", ...names.flatMap((n) => Object.keys(result.series[n]).map((b) => `${n}_${b}`))];
    downloadBlob(`${result.model}-seed${result.seed}.csv`, new Blob([`# SYNTHETIC DATA - ${result.notice}\n` + toCsv(cols, result.time.map((t, i) => [t, ...names.flatMap((n) => Object.values(result.series[n]).map((arr: any) => arr[i]))]))], { type: "text/csv" }));
  }
  const cut = (arr: number[] | undefined) => (arr ?? []).map((v, i) => (frame !== null && i > frame ? null : v));
  const xName = result?.time_label ?? "Day";

  return (
    <div className="space-y-5">
      <Callout tone="synthetic" title="Synthetic and illustrative">{list.data!.notice}</Callout>
      <div role="tablist" aria-label="Simulation model" className="no-print flex flex-wrap gap-2">
        {list.data!.models.map((m) => <button key={m.slug} role="tab" type="button" aria-selected={m.slug === model.slug} onClick={() => setU({ model: m.slug, p: "", seed: "42" })}
          className={cx("rounded-lg border px-3 py-2 text-left text-sm", m.slug === model.slug ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent")}><span className="block font-semibold">{m.name.replace(/\s*\(.+\)$/, "")}</span><span className="block text-xs text-muted">{m.category}</span></button>)}
      </div>

      <div className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Card>
            <div className="flex flex-wrap items-center gap-1.5"><SyntheticBadge /><Badge>{model.category}</Badge></div>
            <h2 className="mt-2 text-base font-semibold">{model.name}</h2>
            <p className="mt-1 text-sm text-muted">{model.summary}</p>
            {model.details.assumptions && <details className="mt-2 text-sm"><summary className="cursor-pointer font-medium text-accent">Method, assumptions and limits</summary>
              <div className="mt-2 space-y-2 text-muted">{model.details.method && <p>{model.details.method}</p>}<ul className="list-disc space-y-0.5 pl-5">{model.details.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>{model.details.limitations && <p><span className="font-medium text-fg">Limitations. </span>{model.details.limitations}</p>}</div></details>}
          </Card>
          <Card>
            <form onSubmit={(e) => { e.preventDefault(); run(); }}>
              <h2 className="text-base font-semibold">Assumptions</h2>
              <p className="mt-0.5 text-xs text-muted">Abstract units on a fictional system. <span className="font-medium text-positive">Resilience levers</span> are the defensive choices the sensitivity analysis varies.</p>
              <div className="mt-3 space-y-3">
                {model.parameters.map((p) => (
                  <div key={p.name}>
                    <label htmlFor={`p-${p.name}`} className="flex items-baseline justify-between gap-2 text-sm"><span className={cx("font-medium", p.lever && "text-positive")}>{p.title}</span><span className="num text-muted">{params[p.name] ?? p.default}</span></label>
                    <input id={`p-${p.name}`} type="range" className="mt-1 w-full accent-[var(--accent)]" min={p.min} max={p.max} step={p.step} value={params[p.name] ?? p.default} onChange={(e) => setParams((s) => ({ ...s, [p.name]: Number(e.target.value) }))} />
                  </div>
                ))}
                <label className="block text-sm"><span className="font-medium">Random seed</span>
                  <input type="number" min={0} max={2147483647} className={cx(inputClass, "mt-1")} value={seed} onChange={(e) => setSeed(Math.max(0, Math.floor(Number(e.target.value) || 0)))} />
                  <span className="mt-1 block text-xs text-muted">The same seed and assumptions always give the same result.</span></label>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button type="submit" variant="primary" disabled={busy !== null}>{busy === "run" ? "Running…" : "Run simulation"}</Button>
                <Button onClick={reset} disabled={busy !== null}>Reset to defaults</Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="min-w-0 space-y-5" aria-live="polite">
          {error && <ErrorState message={error} />}
          {!result && !error && <Card><p className="py-12 text-center text-sm text-muted">{busy ? "Running the model…" : "Set the assumptions and select “Run simulation” to see results."}</p></Card>}
          {result && (
            <>
              <Card>
                <CardTitle sub={`${result.units} · seed ${result.seed}`} action={<><Button size="sm" onClick={() => exportResult("csv")}>CSV</Button><Button size="sm" onClick={() => exportResult("json")}>JSON</Button></>}>Result <SyntheticBadge /></CardTitle>
                <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
                  <div><p className="text-sm text-muted">{result.headline.label}</p><p className="num text-3xl font-semibold">{result.headline.value === null ? "—" : fmtNum(result.headline.value)}<span className="ml-1 text-base font-normal text-muted">{result.headline.unit}</span></p></div>
                  {baseline && baseline.model === result.model && baseline.headline.value !== null && result.headline.value !== null && (
                    <div><p className="text-sm text-muted">Scenario A (saved)</p><p className="num text-xl font-semibold">{fmtNum(baseline.headline.value)}<span className="ml-1 text-sm font-normal text-muted">{baseline.headline.unit}</span>
                      <span className="ml-3 text-sm font-normal text-muted">difference {result.headline.value - baseline.headline.value >= 0 ? "+" : ""}{fmtNum(Number((result.headline.value - baseline.headline.value).toFixed(3)))}</span></p></div>
                  )}
                </div>
                <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {Object.entries(result.summary).map(([k, v]) => (
                    <div key={k} className="flex items-baseline justify-between gap-3 border-b border-line/60 py-1"><dt className="text-muted">{humanize(k)}</dt>
                      <dd className="num text-right font-medium">{v && typeof v === "object" ? <>{fmtNum((v as any).mean)} <span className="text-xs font-normal text-muted">(5th–95th: {fmtNum((v as any).p5)}–{fmtNum((v as any).p95)})</span></> : fmtNum(v)}</dd></div>
                  ))}
                </dl>
                <div className="no-print mt-4 flex flex-wrap items-center gap-2">
                  <Button size="sm" onClick={() => { if (frame === null) setFrame(0); setPlaying((p) => !p); }} aria-label={playing ? "Pause playback" : "Play through time"}>{playing ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}{playing ? "Pause" : "Play"}</Button>
                  <Button size="sm" onClick={() => { setPlaying(false); setFrame(null); }}><RotateCcw size={14} aria-hidden />Show all</Button>
                  <span className="text-xs text-muted">{frame !== null ? `${xName} ${result.time[frame]} of ${result.time[result.time.length - 1]}` : "Showing the full run"}</span>
                  <span className="ml-auto flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => setBaseline(result)} aria-pressed={baseline === result}>{baseline === result ? "Saved as scenario A" : "Save as scenario A"}</Button>
                    <Button size="sm" onClick={runSensitivity} disabled={busy !== null}>{busy === "sens" ? "Analysing…" : "Sensitivity analysis"}</Button>
                  </span>
                </div>
              </Card>
              <div className="grid gap-5 2xl:grid-cols-2">
                {Object.entries(result.series).map(([name, band]) => {
                  const base = baseline && baseline !== result && baseline.model === result.model ? baseline.series[name] : null;
                  const median = band.p50 ?? band.mean;
                  return (
                    <Card key={name}>
                      <CardTitle sub={band.p5 ? "Line: median of all runs. Shaded band: 5th to 95th percentile." : "Deterministic result"}>{humanize(name)}</CardTitle>
                      <LineChart title={`${humanize(name)} — synthetic simulation output`} xName={xName} height={260} zeroBased source="Synthetic model output, Food and Agriculture Intelligence Atlas (fictional system)"
                        series={[{ name: base ? "Current scenario" : humanize(name), slot: 0, data: result.time.map((t, i) => [t, cut(median)[i]] as [number, number | null]), band: band.p5 && band.p95 ? { low: cut(band.p5), high: cut(band.p95) } : undefined },
                          ...(base ? [{ name: "Scenario A", slot: 1, dashed: true, data: baseline!.time.map((t, i) => [t, (base.p50 ?? base.mean)[i]] as [number, number | null]) }] : [])]} />
                    </Card>
                  );
                })}
              </div>
              {result.network && <NetworkSketch net={result.network} />}
              {sens && (
                <Card>
                  <CardTitle sub={`Each resilience lever is moved from its lowest to its highest setting while the others stay fixed. Headline measure at current settings: ${fmtNum(sens.base_result)}.`}>Which levers matter most <SyntheticBadge /></CardTitle>
                  <BarChart title="One-at-a-time sensitivity of the headline measure" horizontal labels categories={sens.rows.map((r) => r.title)} source="Synthetic model output"
                    series={[{ name: "Lever at lowest setting", slot: 1, data: sens.rows.map((r) => r.low_result) }, { name: "Lever at highest setting", slot: 2, data: sens.rows.map((r) => r.high_result) }]} height={Math.max(220, sens.rows.length * 64 + 60)} />
                  <p className="mt-2 text-xs text-muted">Sensitivity is explored only for defensive choices. The model does not search for the most damaging disruption.</p>
                </Card>
              )}
              <Callout tone="synthetic">{result.notice}</Callout>
            </>
          )}
        </div>
      </div>
      <Card>
        <h2 className="text-base font-semibold">Methods</h2>
        <p className="mt-1 text-sm text-muted">Available now: {list.data!.methods_available.join(", ")}. Planned, not yet implemented: {list.data!.methods_planned.join(", ")}.</p>
      </Card>
    </div>
  );
}

function NetworkSketch({ net }: { net: NonNullable<SimulationResult["network"]> }) {
  const layers = Array.from(new Set(net.nodes.map((n) => n.layer))).sort((a, b) => a - b);
  const pos = new Map<string, [number, number]>();
  for (const l of layers) { const ns = net.nodes.filter((n) => n.layer === l); ns.forEach((n, i) => pos.set(n.id, [60 + layers.indexOf(l) * (480 / Math.max(1, layers.length - 1)), 24 + (i + 0.5) * (212 / ns.length)])); }
  const names = ["Suppliers", "Plants", "Hubs", "Customers"];
  return (
    <Card>
      <CardTitle sub="One randomly generated fictional network. Solid lines are baseline links; dashed teal lines are the redundant links added by the redundancy lever.">The fictional network <SyntheticBadge /></CardTitle>
      <svg viewBox="0 0 600 270" role="img" aria-label={`Fictional supply network with ${net.nodes.length} nodes in ${layers.length} tiers and ${net.edges.length} links, of which ${net.edges.filter((e) => e.added).length} are added redundant links.`} className="w-full">
        {net.edges.map((e, i) => { const a = pos.get(e.source), b = pos.get(e.target); return a && b ? <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={e.added ? "var(--series-3)" : "var(--line)"} strokeWidth={e.added ? 1.6 : 1} strokeDasharray={e.added ? "4 3" : undefined} /> : null; })}
        {net.nodes.map((n) => { const p = pos.get(n.id)!; return <circle key={n.id} cx={p[0]} cy={p[1]} r="5" fill={`var(--series-${[1, 2, 7, 4][layers.indexOf(n.layer) % 4]})`} stroke="var(--surface)" strokeWidth="1.5"><title>{n.label}</title></circle>; })}
        {layers.map((l, i) => <text key={l} x={60 + i * (480 / Math.max(1, layers.length - 1))} y="262" textAnchor="middle" className="fill-[var(--muted)] text-[11px]">{names[i] ?? `Tier ${i + 1}`}</text>)}
      </svg>
    </Card>
  );
}
