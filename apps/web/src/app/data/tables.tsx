"use client";
import { Badge, DataTable } from "@atlas/ui";

export function DatasetTable({ rows }: { rows: any[] }) {
  return <DataTable caption="Registered datasets" rows={rows} pageSize={20} columns={[
    { key: "name", header: "Dataset", cell: (r) => <span><span className="font-medium">{r.name}</span><span className="block text-xs text-muted">{r.description}</span></span>, value: (r) => r.name },
    { key: "source", header: "Source" },
    { key: "loaded", header: "Status", cell: (r) => r.loaded ? <Badge tone="positive">Loaded</Badge> : <Badge tone="caution">Not loaded</Badge>, value: (r) => (r.loaded ? 1 : 0) },
    { key: "rows", header: "Rows", align: "right", cell: (r) => r.versions.at(-1)?.row_count?.toLocaleString() ?? null, value: (r) => r.versions.at(-1)?.row_count ?? null },
    { key: "retrieved", header: "Retrieved", value: (r) => r.versions.at(-1)?.retrieved_at ?? null },
    { key: "verified", header: "Last verified", value: (r) => r.versions.at(-1)?.last_verified ?? null },
    { key: "update_frequency", header: "Updates" },
  ]} />;
}
export function MetricTable({ rows }: { rows: any[] }) {
  return <DataTable caption="Indicator definitions" rows={rows} pageSize={12} initialSort={{ key: "domain", dir: "asc" }} columns={[
    { key: "name", header: "Indicator", cell: (r) => <span><span className="font-medium">{r.name}</span><span className="block text-xs text-muted">{r.definition}</span></span>, value: (r) => r.name },
    { key: "unit", header: "Unit" }, { key: "domain", header: "Domain" },
    { key: "observations", header: "Observations", align: "right", cell: (r) => r.observations ? r.observations.toLocaleString() : <span className="text-caution">none loaded</span>, value: (r) => r.observations },
    { key: "limitations", header: "Limitations", cell: (r) => <span className="text-xs text-muted">{r.limitations}</span>, value: (r) => r.limitations },
  ]} />;
}
export function SourceTable({ rows }: { rows: any[] }) {
  return <DataTable caption="Source registry" rows={rows} pageSize={15} dense initialSort={{ key: "content_records_citing", dir: "desc" }} columns={[
    { key: "name", header: "Source", cell: (r) => r.url ? <a className="link" href={r.url} target="_blank" rel="noreferrer noopener">{r.name}</a> : r.name, value: (r) => r.name },
    { key: "publisher", header: "Publisher" }, { key: "license", header: "Licence or terms" }, { key: "access_method", header: "Access" },
    { key: "content_records_citing", header: "Records citing", align: "right" },
  ]} />;
}
