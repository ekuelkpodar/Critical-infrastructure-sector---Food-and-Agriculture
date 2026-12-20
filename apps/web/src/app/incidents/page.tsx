import Link from "next/link";
import type { Metadata } from "next";
import type { ContentListItem } from "@atlas/types";
import { Badge, Callout, Card } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Incident Intelligence", description: "Case studies of industrial accidents and cyber incidents, summarised from official investigations with the lessons they support." };
export default function Page() {
  return <Library href="/incidents" table="incidents" title="Incident Intelligence" noun="case studies" metaKeys={[{ key: "date", tone: "neutral" }]}
    description="What past incidents teach. Each case study separates documented facts from what remains unknown and links to the official investigation."
    notice={<Callout title="Documented findings only">Summaries rely on official investigation reports and primary sources. They do not speculate about causes, assign blame beyond the record, or describe methods in a way that could help repeat an event.</Callout>}
    before={(items: ContentListItem[]) => (
      <Card>
        <h2 className="text-base font-semibold">Timeline</h2>
        <ol className="mt-3 space-y-0 border-l-2 border-line pl-4">
          {[...items].sort((a, b) => String((a as any).date).localeCompare(String((b as any).date))).map((i) => (
            <li key={i.slug} className="relative pb-3 last:pb-0">
              <span aria-hidden className="absolute -left-[1.4rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-accent" />
              <span className="num mr-2 text-sm text-muted">{String((i as any).date ?? "").slice(0, 4)}</span>
              <Link href={i.route} className="link text-sm font-medium">{i.name}</Link> <Badge>{(i as any).incident_category}</Badge>
            </li>
          ))}
        </ol>
      </Card>
    )} />;
}
