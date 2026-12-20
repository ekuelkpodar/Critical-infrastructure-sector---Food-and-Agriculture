import Link from "next/link";
import { Callout, Card, DefinitionList } from "@atlas/ui";
import { MoleculeViewer } from "@atlas/visualizations";
import { ContentDetailPage, ExternalLinkRow, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("chemicals", (await params).slug); }

export default async function Chemical({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="chemicals" slug={slug} moduleHref="/chemicals"
    order={["classification", "physical_description", "industrial_applications", "consumer_applications", "hazard_communication", "occupational_safety", "environmental_considerations"]}
    notice={<Callout tone="caution" title="Safety information is general">This profile is for learning. For handling, storage, transport or emergency response, use the supplier’s Safety Data Sheet (SDS) and applicable regulations.</Callout>}
    aside={(d) => (
      <>
        <Card>
          <h2 className="mb-2 text-base font-semibold">Structure</h2>
          {d.has_structure ? <MoleculeViewer sdfUrl={`/api/v1/chemicals/${d.slug}/structure`} name={d.name} kind={d.structure_kind} height={260} />
            : <p className="rounded-md bg-surface-2 p-3 text-sm text-muted">No single molecular structure applies: this entry is a polymer or a material of variable composition, so no structure record is shown.</p>}
        </Card>
        <Card>
          <h2 className="mb-2 text-base font-semibold">Identifiers and properties</h2>
          <DefinitionList items={[
            ["Common name", d.name], ["IUPAC name", d.iupac_name], ["Synonyms", (d.synonyms ?? []).join(", ")], ["CAS number", d.cas],
            ["PubChem CID", d.pubchem_cid ? <ExternalLinkRow href={`https://pubchem.ncbi.nlm.nih.gov/compound/${d.pubchem_cid}`}>{d.pubchem_cid}</ExternalLinkRow> : "Not applicable"],
            ["Formula", d.molecular_formula], ["Molecular weight", d.molecular_weight ? `${d.molecular_weight} g/mol` : null], ["InChIKey", d.inchikey ? <span className="break-all font-mono text-xs">{d.inchikey}</span> : null],
          ]} />
          <p className="mt-2 text-xs text-muted">{d.properties_source === "pubchem" ? `Formula, weight, IUPAC name and InChIKey retrieved from PubChem on ${d.properties_retrieved}.` : "Computed properties are not available for this entry; identifiers are from editorial reference and should be verified."}</p>
        </Card>
        <Card>
          <h2 className="mb-2 text-base font-semibold">Families and industries</h2>
          <ul className="flex flex-wrap gap-1.5">
            {(d.family_names ?? []).map((f: any) => <li key={f.slug}><Link href={`/chemicals?family=${f.slug}`} className="rounded-full border border-line px-2.5 py-0.5 text-sm hover:border-accent">{f.name}</Link></li>)}
            {(d.details.industries ?? []).map((c: string) => <li key={c}><Link href={`/industries/${c}`} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-sm hover:border-accent">NAICS {c}</Link></li>)}
          </ul>
          {(d.details.safety_links ?? []).length > 0 && <div className="mt-3 space-y-1"><h3 className="text-sm font-semibold">Official safety information</h3>{d.details.safety_links.map((u: string) => <div key={u}><ExternalLinkRow href={u}>{new URL(u).hostname.replace("www.", "")}</ExternalLinkRow></div>)}</div>}
        </Card>
      </>
    )} />;
}
