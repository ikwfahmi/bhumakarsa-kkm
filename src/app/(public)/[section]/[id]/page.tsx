import { cache } from "react";
import { notFound } from "next/navigation";
import { getPublicContent } from "@/lib/data";
import type { ContentKind } from "@/lib/types";
import { StoryDetail } from "@/components/content";
const sections: Record<string, ContentKind> = { program: "program", kegiatan: "activity", blog: "article", galeri: "gallery", dokumen: "document", anggota: "profile" };
const getItem = cache(async (section: string, id: string) => {
  const kind = sections[section];
  if (!kind || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const item = (await getPublicContent(kind)).find(item => item.id === id);
  if (!item) notFound();
  return item;
});
export async function generateMetadata({ params }: { params: Promise<{ section: string; id: string }> }) {
  const { section, id } = await params;
  const item = await getItem(section, id);
  return { title: item.payload.title, description: item.payload.summary };
}
export default async function Page({ params }: { params: Promise<{ section: string; id: string }> }) {
  const { section, id } = await params;
  return <StoryDetail item={await getItem(section, id)} />;
}
