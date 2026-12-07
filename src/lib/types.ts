export type Category = "technology" | "management" | "strategy";

export type QuestionTable = {
  caption?: string;
  headers: string[];
  rows: string[][];
};

export type Question = {
  id: string;
  source: string;
  number: number;
  category: Category;
  topic: string;
  /** キタミ式の対応する節（例: "11-2"）。対応なしなら省略 */
  kitami?: string;
  question: string;
  /** 問題文に付く表 */
  table?: QuestionTable;
  /** SQL などのコード片 */
  code?: string;
  /** テキストで描いた図 */
  figure?: string;
  /** 図・表・選択肢の形式などを原文から改変したか（table / figure があれば自動で改変扱い） */
  modified?: boolean;
  /** ア〜エの順 */
  choices: [string, string, string, string];
  /** 正解の index（0=ア … 3=エ） */
  answer: 0 | 1 | 2 | 3;
  explanation: string;
  /** カニの一言 */
  kani: string;
};

export type Source = {
  id: string;
  label: string;
  url: string;
  copyright: string;
};

export type QuestionBank = {
  sources: Source[];
  questions: Question[];
};

export const CATEGORY_LABEL: Record<Category, string> = {
  technology: "テクノロジ",
  management: "マネジメント",
  strategy: "ストラテジ",
};

export const CATEGORIES: Category[] = ["technology", "management", "strategy"];

export const CHOICE_LABELS = ["ア", "イ", "ウ", "エ"] as const;
