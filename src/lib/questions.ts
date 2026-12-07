import raw from "@/data/questions.json";
import type { QuestionBank } from "./types";

export const bank = raw as QuestionBank;

export function sourceLabel(sourceId: string): string {
  return bank.sources.find((s) => s.id === sourceId)?.label ?? sourceId;
}
