"use client";

import { bank } from "@/lib/questions";
import { rate, resetStats, tally, useStats } from "@/lib/stats";
import { CATEGORIES, CATEGORY_LABEL, type Category } from "@/lib/types";
import { CATEGORY_STYLE } from "./CategoryBadge";

const idsOf = (c?: Category) =>
  bank.questions.filter((q) => !c || q.category === c).map((q) => q.id);

function kaniComment(r: number | null, attempts: number): string {
  if (r === null) return "まだ白紙だ。まずは 1 問、ハサミ慣らしといこうぜ。";
  if (attempts < 10) return "滑り出しは上々。数をこなすと見えてくるもんがある。";
  if (r >= 80) return "おいおい、合格ラインの 6 割を軽く超えてるじゃねぇか。";
  if (r >= 60) return "合格ライン（6 割）の上。この調子で殻を固めていこう。";
  if (r >= 40) return "あと一押し。間違えた問題の解説を読み返すのが近道だ。";
  return "今は伸びしろしかない。解説でゲラゲラ笑えれば勝ちだ。";
}

export function StatsPanel() {
  const stats = useStats();
  const all = tally(stats, idsOf());
  const overall = rate(all);
  const total = bank.questions.length;

  return (
    <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-muted">これまでの戦績</h2>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold tabular-nums">
              {overall === null ? "—" : overall}
            </span>
            <span className="text-lg font-bold text-muted">%</span>
            <span className="ml-1 text-sm text-muted tabular-nums">
              {all.correct} / {all.attempts} 回正解
            </span>
          </p>
          <p className="mt-1 text-xs text-muted tabular-nums">
            解いた問題 {all.answered} / {total} 問
          </p>
        </div>
        {all.attempts > 0 && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm("記録をぜんぶ消すぜ。いいか？")) resetStats();
            }}
            className="shrink-0 rounded-full px-3 py-1 text-xs text-muted underline-offset-2 hover:underline"
          >
            記録をリセット
          </button>
        )}
      </div>

      <ul className="mt-5 space-y-3">
        {CATEGORIES.map((c) => {
          const t = tally(stats, idsOf(c));
          const r = rate(t);
          return (
            <li key={c}>
              <div className="flex items-baseline justify-between text-sm">
                <span className={`font-bold ${CATEGORY_STYLE[c].text}`}>{CATEGORY_LABEL[c]}</span>
                <span className="tabular-nums text-muted">
                  {r === null ? "未挑戦" : `${r}%（${t.correct}/${t.attempts}）`}
                </span>
              </div>
              <div className="relative mt-1 h-2.5 overflow-hidden rounded-full bg-surface-2">
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${CATEGORY_STYLE[c].bar}`}
                  style={{ width: `${r ?? 0}%` }}
                />
                {/* 合格ライン 60% */}
                <div
                  className="absolute inset-y-0 w-px bg-ink/40"
                  style={{ left: "60%" }}
                  aria-hidden
                />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-right text-[11px] text-muted">縦線＝合格ライン 60%</p>

      <p className="mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-sm">
        <span className="mr-1">🦀</span>
        {kaniComment(overall, all.attempts)}
      </p>
    </section>
  );
}
