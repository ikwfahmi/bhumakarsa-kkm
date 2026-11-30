import { getPublicContent } from "@/lib/data";
import type { ContentKind } from "@/lib/types";
import { PageIntro } from "./content";
import { ContentBrowser } from "./content-browser";
export async function ListingPage({ kind, eyebrow, title, description }: { kind: ContentKind; eyebrow: string; title: string; description: string }) {
  const items = await getPublicContent(kind);
  return <><PageIntro eyebrow={eyebrow} title={title} description={description} /><section className="container page-content"><ContentBrowser items={items} kind={kind} /></section></>;
}
