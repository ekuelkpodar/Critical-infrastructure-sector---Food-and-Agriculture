"use client";
import { useEffect, useRef, useState } from "react";
import { useChartTheme } from "./theme";

type Style = "ball-and-stick" | "stick" | "space-filling";

/** Rotatable molecular structure drawn from a PubChem SDF record served by the Atlas API. */
export function MoleculeViewer({ sdfUrl, name, kind, height = 320 }: { sdfUrl: string; name: string; kind?: string | null; height?: number }) {
  const el = useRef<HTMLDivElement>(null);
  const viewer = useRef<any>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [message, setMessage] = useState("");
  const [style, setStyle] = useState<Style>("ball-and-stick");
  const [spin, setSpin] = useState(false);
  const theme = useChartTheme();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(sdfUrl);
        if (!res.ok) throw new Error(res.status === 404 ? "No structure record is available for this substance." : `Structure request failed (${res.status})`);
        const sdf = await res.text();
        const mod: any = await import("3dmol");
        const $3Dmol = mod.createViewer ? mod : mod.default;
        if (cancelled || !el.current) return;
        const v = $3Dmol.createViewer(el.current, { backgroundAlpha: 0, antialias: true });
        v.addModel(sdf, "sdf");
        viewer.current = v;
        applyStyle(v, "ball-and-stick");
        v.zoomTo(); v.zoom(0.9); v.render();
        setStatus("ready");
      } catch (e: any) { if (!cancelled) { setMessage(e?.message ?? "The structure viewer could not start."); setStatus("error"); } }
    })();
    return () => { cancelled = true; try { viewer.current?.clear(); } catch {} viewer.current = null; };
  }, [sdfUrl]);

  useEffect(() => { const v = viewer.current; if (v && status === "ready") { applyStyle(v, style); v.render(); } }, [style, status, theme]);
  useEffect(() => { const v = viewer.current; if (v && status === "ready") v.spin(spin ? "y" : false); }, [spin, status]);

  const btn = (active: boolean) => `rounded border px-2 py-1 text-xs font-medium ${active ? "border-transparent bg-accent text-accent-fg" : "border-line bg-surface text-muted hover:bg-surface-2 hover:text-fg"}`;
  return (
    <figure>
      <div className="relative overflow-hidden rounded-lg border border-line bg-surface-2" style={{ height }}>
        <div ref={el} className="absolute inset-0" role="img" aria-label={`Three-dimensional structure of ${name}. Drag to rotate, scroll to zoom.`} />
        {status === "loading" && <p role="status" className="absolute inset-0 grid place-items-center text-sm text-muted">Loading structure…</p>}
        {status === "error" && <p role="alert" className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-muted">{message}</p>}
      </div>
      {status === "ready" && (
        <div className="no-print mt-2 flex flex-wrap items-center gap-1.5">
          {(["ball-and-stick", "stick", "space-filling"] as Style[]).map((s) => <button key={s} type="button" className={btn(style === s)} aria-pressed={style === s} onClick={() => setStyle(s)}>{s === "ball-and-stick" ? "Ball and stick" : s === "stick" ? "Sticks" : "Space filling"}</button>)}
          <button type="button" className={btn(spin)} aria-pressed={spin} onClick={() => setSpin((v) => !v)}>{spin ? "Stop rotation" : "Rotate"}</button>
          <button type="button" className={btn(false)} onClick={() => { viewer.current?.zoomTo(); viewer.current?.zoom(0.9); viewer.current?.render(); }}>Reset view</button>
        </div>
      )}
      <figcaption className="mt-1.5 text-xs text-muted">
        {kind === "3d" ? "Computed 3D conformer" : kind === "2d" ? "2D structure record (no 3D conformer is published for this substance)" : "Structure"} from PubChem (National Library of Medicine). Atom colours follow the Jmol convention. A model, not a picture of a real sample.
      </figcaption>
    </figure>
  );
}

function applyStyle(v: any, style: Style) {
  const colorscheme = "Jmol";
  if (style === "stick") v.setStyle({}, { stick: { radius: 0.16, colorscheme } });
  else if (style === "space-filling") v.setStyle({}, { sphere: { colorscheme } });
  else v.setStyle({}, { stick: { radius: 0.13, colorscheme }, sphere: { scale: 0.28, colorscheme } });
}
