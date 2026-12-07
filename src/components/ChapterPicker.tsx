"use client";

import { bank } from "@/lib/questions";
import { chapterOf, kitami } from "@/lib/kitami";
import { rate, tally, useStats } from "@/lib/stats";

/** 章番号 → その章に振り分けた問題 ID */
const idsByChapter = new Map<number, string[]>();
for (const q of bank.questions) {
  const no = chapterOf(q.kitami);
  if (no === null) continue;
  idsByChapter.set(no, [...(idsByChapter.get(no) ?? []), q.id]);
}

type Props = {
  selected: number[];
  onChange: (chapters: number[]) => void;
};

export function ChapterPicker({ selected, onChange }: Props) {
  const stats = useStats();
  const toggle = (no: number) =>
    onChange(
      selected.includes(no)
        ? selected.filter((n) => n !== no)
        : [...selected, no].sort((a, b) => a - b),
    );

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-xs text-muted">
          📖 {kitami.book} の章（複数えらべる・何もえらばなきゃ全章）
        </p>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="shrink-0 text-xs text-muted underline-offset-2 hover:underline"
          >
            選択をはずす
          </button>
        )}
      </div>
      <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
        {kitami.chapters.map((c) => {
          const ids = idsByChapter.get(c.no) ?? [];
          const empty = ids.length === 0;
          const active = selected.includes(c.no);
          const r = rate(tally(stats, ids));
          return (
            <li key={c.no}>
              <button
                type="button"
                aria-pressed={active}
                disabled={empty}
                onClick={() => toggle(c.no)}
                className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  active ? "border-accent bg-accent-soft" : "border-line hover:border-accent"
                }`}
              >
                <span className="w-9 shrink-0 font-extrabold tabular-nums text-muted">
                  {c.no}章
                </span>
                <span className="min-w-0 flex-1 truncate font-bold" title={c.title}>
                  {c.title}
                </span>
                <span className="shrink-0 text-right text-[11px] leading-tight tabular-nums text-muted">
                  {empty ? (
                    "問題なし"
                  ) : (
                    <>
                      {ids.length}問
                      {r !== null && (
                        <>
                          <br />
                          {r}%
                        </>
                      )}
                    </>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
