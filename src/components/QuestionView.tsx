"use client";

import type { Question } from "@/lib/types";
import { CHOICE_LABELS } from "@/lib/types";
import { sourceLabel } from "@/lib/questions";
import { sectionTitle } from "@/lib/kitami";
import { CategoryBadge } from "./CategoryBadge";

type Props = {
  question: Question;
  selected: number | null;
  onSelect: (index: number) => void;
  reaction: string | null;
};

export function QuestionView({ question: q, selected, onSelect, reaction }: Props) {
  const answered = selected !== null;
  const isCorrect = selected === q.answer;

  return (
    <article className="rounded-3xl border border-line bg-surface p-5 sm:p-7">
      <header className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <CategoryBadge category={q.category} />
        <span className="font-bold">{q.topic}</span>
        {q.kitami && (
          <span className="ml-auto rounded-full border border-line px-2 py-0.5">
            📖 キタミ式 {q.kitami} {sectionTitle(q.kitami)}
          </span>
        )}
      </header>

      <p className="mt-4 whitespace-pre-line text-[17px] leading-relaxed">{q.question}</p>

      {q.figure && (
        <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-2xl bg-surface-2 p-4 font-mono text-sm leading-relaxed">
          {q.figure}
        </pre>
      )}

      {q.table && (
        <div className="mt-4 overflow-x-auto">
          {q.table.caption && <p className="mb-1 text-xs font-bold text-muted">{q.table.caption}</p>}
          <table className="w-full min-w-max border-collapse text-sm">
            <thead>
              <tr>
                {q.table.headers.map((h) => (
                  <th
                    key={h}
                    className="border border-line bg-surface-2 px-3 py-1.5 text-left font-bold"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {q.table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} className="border border-line px-3 py-1.5 tabular-nums">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {q.code && (
        <pre className="mt-4 overflow-x-auto rounded-2xl bg-surface-2 p-4 font-mono text-[13px] leading-relaxed">
          {q.code}
        </pre>
      )}

      <ol className="mt-6 space-y-2.5">
        {q.choices.map((choice, i) => {
          const isAnswer = i === q.answer;
          const isPicked = i === selected;
          let tone = "border-line hover:border-accent hover:bg-accent-soft/50";
          if (answered) {
            if (isAnswer) tone = "border-ok bg-ok-soft";
            else if (isPicked) tone = "border-ng bg-ng-soft";
            else tone = "border-line opacity-55";
          }
          return (
            <li key={i}>
              <button
                type="button"
                disabled={answered}
                onClick={() => onSelect(i)}
                className={`flex w-full items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors disabled:cursor-default ${tone}`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                    answered && isAnswer
                      ? "bg-ok text-surface"
                      : answered && isPicked
                        ? "bg-ng text-surface"
                        : "bg-surface-2"
                  }`}
                >
                  {CHOICE_LABELS[i]}
                </span>
                <span className="min-w-0 flex-1 break-words leading-relaxed">{choice}</span>
                {answered && isAnswer && <span aria-label="正解">⭕</span>}
                {answered && isPicked && !isAnswer && <span aria-label="不正解">❌</span>}
              </button>
            </li>
          );
        })}
      </ol>

      {answered && (
        <section className="pop-in mt-6 space-y-4" aria-live="polite">
          <div
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 font-bold ${
              isCorrect ? "bg-ok-soft text-ok" : "bg-ng-soft text-ng"
            }`}
          >
            <span className="crab-walk text-3xl" aria-hidden>
              🦀
            </span>
            <div>
              <p className="text-lg">
                {isCorrect ? "正解！" : `残念、正解は「${CHOICE_LABELS[q.answer]}」`}
              </p>
              {reaction && <p className="text-sm font-normal text-ink">{reaction}</p>}
            </div>
          </div>

          <div className="rounded-2xl border border-line p-4">
            <h3 className="text-sm font-bold text-muted">解説</h3>
            <p className="mt-1.5 leading-relaxed">{q.explanation}</p>
          </div>

          <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm">
            <span className="font-bold">カニの与太話：</span>
            {q.kani}
          </p>
        </section>
      )}

      <footer className="mt-6 text-[11px] text-muted">
        出典：{sourceLabel(q.source)} 問{q.number}
        {(q.modified || q.table || q.figure) && "（表・図・選択肢の形式を再構成するため一部改変）"}
      </footer>
    </article>
  );
}
