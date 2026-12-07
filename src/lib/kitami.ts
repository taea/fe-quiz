import raw from "@/data/kitami.json";

export type KitamiSection = { id: string; title: string };
export type KitamiChapter = { no: number; title: string; sections: KitamiSection[] };

export const kitami = raw as { book: string; chapters: KitamiChapter[] };

export function chapterOf(sectionId: string | undefined): number | null {
  if (!sectionId) return null;
  const n = Number(sectionId.split("-")[0]);
  return Number.isNaN(n) ? null : n;
}

export function sectionTitle(sectionId: string): string | undefined {
  const no = chapterOf(sectionId);
  return kitami.chapters.find((c) => c.no === no)?.sections.find((s) => s.id === sectionId)?.title;
}
