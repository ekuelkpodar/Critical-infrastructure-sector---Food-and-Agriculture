import { Card } from "@atlas/ui";

/* Conceptual teaching diagrams. They illustrate general food safety and worker safety ideas and describe no real farm, plant or company. */
const T = "fill-[var(--fg)] text-[11px]";
const M = "fill-[var(--muted)] text-[10px]";

export function SwissCheese() {
  const slices = ["Farm practices", "Supplier checks", "Preventive controls", "Sanitation", "Testing and recall"];
  return (
    <Card>
      <h3 className="font-semibold">Swiss cheese model</h3>
      <p className="mt-1 text-sm text-muted">Every protective layer has weaknesses (“holes”). A foodborne illness outbreak usually needs the holes in several layers to line up, from the field to the kitchen, which is why the food system relies on multiple independent layers and keeps each one healthy.</p>
      <svg viewBox="0 0 560 210" role="img" aria-label="Swiss cheese model: five protective layers, each with holes; a hazard passes only if holes align." className="mt-3 w-full">
        <line x1="10" y1="92" x2="550" y2="92" stroke="var(--danger)" strokeWidth="2" strokeDasharray="5 4" />
        <text x="10" y="80" className={M}>Hazard</text><text x="498" y="80" className={M}>Illness</text>
        {slices.map((s, i) => {
          const x = 70 + i * 92;
          return (
            <g key={s}>
              <rect x={x} y="20" width="56" height="150" rx="8" fill={`var(--series-${[1, 3, 4, 7, 6][i]})`} opacity="0.85" />
              {[[18, 48, 9], [38, 92, 10], [20, 128, 8], [40, 150, 6]].map(([cx, cy, r], k) => <circle key={k} cx={x + cx + ((i * 7 + k * 5) % 9) - 4} cy={cy + (k === 1 ? 0 : ((i * 11) % 14) - 7)} r={r} fill="var(--surface)" />)}
              <text x={x + 28} y="190" textAnchor="middle" className={M}>{s}</text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}

export function BowTie() {
  const left = ["Causes", "Contaminated input", "Sanitation lapse", "Temperature abuse"], right = ["Consequences", "Illness", "Recall", "Loss of trust"];
  return (
    <Card>
      <h3 className="font-semibold">Bow-tie analysis</h3>
      <p className="mt-1 text-sm text-muted">A bow-tie puts one unwanted event in the middle. Prevention barriers on the left stop causes from reaching it; mitigation barriers on the right limit the consequences if it happens.</p>
      <svg viewBox="0 0 560 210" role="img" aria-label="Bow-tie diagram: causes on the left pass through prevention barriers to a central event; mitigation barriers on the right limit consequences." className="mt-3 w-full">
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <line x1="120" y1={60 + i * 50} x2="250" y2="110" stroke="var(--line)" strokeWidth="2" /><line x1="310" y1="110" x2="440" y2={60 + i * 50} stroke="var(--line)" strokeWidth="2" />
            <rect x="10" y={44 + i * 50} width="110" height="32" rx="6" fill="var(--surface-2)" stroke="var(--line)" /><text x="65" y={64 + i * 50} textAnchor="middle" className={T}>{left[i + 1]}</text>
            <rect x="440" y={44 + i * 50} width="110" height="32" rx="6" fill="var(--surface-2)" stroke="var(--line)" /><text x="495" y={64 + i * 50} textAnchor="middle" className={T}>{right[i + 1]}</text>
          </g>
        ))}
        <rect x="168" y="38" width="10" height="144" rx="3" fill="var(--series-3)" /><rect x="208" y="60" width="10" height="100" rx="3" fill="var(--series-3)" />
        <rect x="342" y="60" width="10" height="100" rx="3" fill="var(--series-1)" /><rect x="382" y="38" width="10" height="144" rx="3" fill="var(--series-1)" />
        <circle cx="280" cy="110" r="34" fill="var(--danger-soft)" stroke="var(--danger)" strokeWidth="2" /><text x="280" y="107" textAnchor="middle" className={T}>Unsafe</text><text x="280" y="121" textAnchor="middle" className={T}>food</text>
        <text x="193" y="200" textAnchor="middle" className={M}>Prevention barriers</text><text x="367" y="200" textAnchor="middle" className={M}>Mitigation barriers</text>
        <text x="65" y="26" textAnchor="middle" className={M}>{left[0]}</text><text x="495" y="26" textAnchor="middle" className={M}>{right[0]}</text>
      </svg>
    </Card>
  );
}

export function ProtectionLayers() {
  const layers: [string, string][] = [["Public health surveillance and outbreak response", "Mitigate"], ["Recall and consumer notice", "Mitigate"], ["Traceability records", "Mitigate"], ["Verification testing and environmental monitoring", "Prevent"], ["Process controls (cook, chill, acidify)", "Prevent"], ["Sanitation, hygiene and allergen controls", "Prevent"], ["Supplier approval and good agricultural practices", "Prevent"]];
  return (
    <Card>
      <h3 className="font-semibold">Layers of food protection</h3>
      <p className="mt-1 text-sm text-muted">A food safety plan asks whether enough independent layers stand between a hazard and the people who eat the food. Inner layers prevent contamination; outer layers find problems and limit harm. A layer only counts if it is monitored, verified and recorded.</p>
      <ol className="mt-3 space-y-1" aria-label="Protection layers from the outermost to the innermost">
        {layers.map(([l, role], i) => (
          <li key={l} className="flex items-center justify-between gap-2 rounded-md border border-line bg-surface-2 px-3 py-1.5 text-sm" style={{ marginInline: `${i * 4}%`, borderLeft: `4px solid var(--series-${role === "Prevent" ? 1 : 3})` }}>
            <span>{l}</span><span className="shrink-0 text-xs text-muted">{role}</span>
          </li>
        ))}
        <li className="rounded-md border border-danger bg-danger-soft px-3 py-1.5 text-center text-sm font-medium" style={{ marginInline: "28%" }}>Food safety hazard</li>
      </ol>
    </Card>
  );
}

export function HierarchyOfControls() {
  const rows: [string, string][] = [["Elimination", "Remove the hazard"], ["Substitution", "Replace with something less hazardous"], ["Engineering controls", "Isolate people from the hazard"], ["Administrative controls", "Change how people work"], ["Protective equipment", "Protect the worker"]];
  return (
    <Card>
      <h3 className="font-semibold">Hierarchy of controls</h3>
      <p className="mt-1 text-sm text-muted">Controls nearer the top are generally more effective because they depend less on people doing the right thing every time. The same order applies to worker hazards on farms and in food plants, such as grain bins, machinery and refrigeration systems.</p>
      <svg viewBox="0 0 560 210" role="img" aria-label="Hierarchy of controls from most effective, elimination, to least effective, protective equipment." className="mt-3 w-full">
        {rows.map(([name, what], i) => {
          const w = 520 - i * 84;
          return <g key={name}><rect x={(560 - w) / 2} y={8 + i * 38} width={w} height="32" rx="5" fill={`var(--series-${[6, 3, 1, 4, 2][i]})`} opacity="0.9" />
            <text x="280" y={28 + i * 38} textAnchor="middle" className="text-[11px] font-semibold" fill="#0b1a30">{name}{w > 300 ? ` — ${what}` : ""}</text></g>;
        })}
        <text x="14" y="204" className={M}>Most effective at the top · least effective at the bottom</text>
      </svg>
    </Card>
  );
}
