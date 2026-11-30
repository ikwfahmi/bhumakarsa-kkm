import { notFound } from "next/navigation";
import { getDashboardData } from "@/lib/data";
import { CONTENT_KINDS, type ContentKind } from "@/lib/types";
import { ContentEditor } from "@/components/dashboard/ContentEditor";

export default async function EditorPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ jenis?: string }> }) {
  const [{ id }, query, data] = await Promise.all([params, searchParams, getDashboardData()]);
  if (!data) return null;
  const item = data.contents.find((entry) => entry.id === id);
  if (id !== "baru" && (!item || (data.member.role !== "owner" && item.author_id !== data.member.id))) notFound();
  const kind = item?.kind ?? (CONTENT_KINDS.includes(query.jenis as ContentKind) ? query.jenis as ContentKind : "article");
  return <ContentEditor key={item ? `${item.id}-${item.version}` : `new-${kind}`} member={data.member} item={item} kind={kind} programs={data.contents.filter((entry) => entry.kind === "program")} publication={data.publications.find((entry) => entry.id === id)} />;
}
