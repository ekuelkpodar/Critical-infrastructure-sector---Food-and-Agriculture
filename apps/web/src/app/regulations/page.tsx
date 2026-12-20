import Link from "next/link";
import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Regulatory Intelligence", description: "Laws, regulations, programs, standards and guidance relevant to the Food and Agriculture Sector, each with its current status, issuing authority and official source." };
const TYPES = [["law", "Law"], ["regulation", "Regulation"], ["program", "Program"], ["voluntary_standard", "Voluntary standard"], ["guidance", "Guidance"]];
export default function Page() {
  return <Library href="/regulations" table="regulatory_documents" title="Regulatory Intelligence" noun="documents" metaKeys={[{ key: "issuing_authority", tone: "neutral" }]}
    facets={[{ key: "doc_type", label: "Type", values: TYPES.map(([value, label]) => ({ value, label })) }, { key: "category", label: "Area" }]}
    description="The laws, regulations, programs, voluntary standards and guidance that shape food safety, food defense, animal and plant health, agricultural markets, nutrition assistance and the sector's cybersecurity. Every entry records its current status and when that status was last verified."
    notice={<>
      <Callout tone="caution" title="Status changes to watch (verified 20 December 2026)">
        <ul className="list-disc space-y-1 pl-5">
          <li><Link className="link" href="/regulations/fsma-food-traceability">Food Traceability Rule</Link>: requirements unchanged, but the compliance date moved from 20 January 2026 to 20 July 2028.</li>
          <li><Link className="link" href="/regulations/circia">CIRCIA</Link>: the law is enacted, but reporting obligations wait on a final rule that had not been published.</li>
          <li><Link className="link" href="/regulations/farm-bill">Farm Bill</Link>: a new five-year bill passed both chambers in December 2026; enactment was not confirmed when last verified.</li>
        </ul>
      </Callout>
      <Callout tone="caution" title="Not legal advice">Summaries are educational. Standards are described, not reproduced. Nothing in the Atlas determines whether an organisation complies with any requirement.</Callout>
    </>} />;
}
