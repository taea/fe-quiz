"use client";

import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { bank } from "@/lib/questions";
import { recordAnswer, useStats, type StatsData } from "@/lib/stats";
import { CATEGORIES, CATEGORY_LABEL, type Category, type Question } from "@/lib/types";
import { chapterOf } from "@/lib/kitami";
import { CATEGORY_STYLE } from "./CategoryBadge";
import { ChapterPicker } from "./ChapterPicker";
import { QuestionView } from "./QuestionView";
import { StatsPanel } from "./StatsPanel";
import { ThemeToggle } from "./ThemeToggle";

type CategoryFilter = "all" | Category;
type Pool = "all" | "unanswered" | "missed";
type Axis = "category" | "chapter";

type Session = {
  deck: Question[];
  index: number;
  selected: number | null;
  reaction: string | null;
  correct: number;
};

const POOL_LABEL: Record<Pool, string> = {
  all: "ぜんぶ",
  unanswered: "まだ解いてない",
  missed: "前回まちがえた",
};

const CORRECT_LINES = [
  "てやんでぇ、やるじゃねぇか！",
  "お見事。ハサミが冴えてるね。",
  "その調子だ。殻がひとまわり固くなった。",
  "正解！今夜のカニ鍋は豪華にしよう。",
  "ほぉ…さては予習してきたな？",
];

const WRONG_LINES = [
  "どんまい。間違えた問題ほど記憶に残るもんさ。",
  "惜しい！解説を読めば次は取れる。",
  "ここで間違えとくのが本番で効くんだ。",
  "カニだって横にしか歩けない。気にすんな。",
  "ひっかけにまんまと…いや、これは問題が意地悪だ。",
];

const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Filter = { axis: Axis; category: CategoryFilter; chapters: number[]; pool: Pool };

function filterQuestions({ axis, category, chapters, pool }: Filter, stats: StatsData): Question[] {
  return bank.questions.filter((q) => {
    if (axis === "category" && category !== "all" && q.category !== category) return false;
    if (axis === "chapter") {
      const no = chapterOf(q.kitami);
      if (no === null) return false;
      if (chapters.length > 0 && !chapters.includes(no)) return false;
    }
    const r = stats.records[q.id];
    if (pool === "unanswered") return !r;
    if (pool === "missed") return !!r && !r.lastCorrect;
    return true;
  });
}

export function QuizApp() {
  const stats = useStats();
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [pool, setPool] = useState<Pool>("all");
  const [axis, setAxis] = useState<Axis>("category");
  const [chapters, setChapters] = useState<number[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [finished, setFinished] = useState<{ correct: number; deck: Question[] } | null>(null);

  const candidates = useMemo(
    () => filterQuestions({ axis, category, chapters, pool }, stats),
    [axis, category, chapters, pool, stats],
  );

  const begin = (questions: Question[]) => {
    if (questions.length === 0) return;
    setFinished(null);
    setSession({ deck: shuffle(questions), index: 0, selected: null, reaction: null, correct: 0 });
    window.scrollTo({ top: 0 });
  };

  const answer = (i: number) => {
    if (!session || session.selected !== null) return;
    const q = session.deck[session.index];
    const ok = i === q.answer;
    recordAnswer(q.id, ok);
    setSession({
      ...session,
      selected: i,
      reaction: pick(ok ? CORRECT_LINES : WRONG_LINES),
      correct: session.correct + (ok ? 1 : 0),
    });
  };

  const next = () => {
    if (!session || session.selected === null) return;
    if (session.index + 1 >= session.deck.length) {
      setFinished({ correct: session.correct, deck: session.deck });
      setSession(null);
    } else {
      setSession({ ...session, index: session.index + 1, selected: null, reaction: null });
    }
    window.scrollTo({ top: 0 });
  };

  const quit = () => {
    setSession(null);
    setFinished(null);
  };

  // キーボード: 1〜4 で回答、Enter / → で次へ
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (!session || e.metaKey || e.ctrlKey || e.altKey) return;
    if (session.selected === null && ["1", "2", "3", "4"].includes(e.key)) {
      answer(Number(e.key) - 1);
    } else if (session.selected !== null && (e.key === "Enter" || e.key === "ArrowRight")) {
      e.preventDefault();
      next();
    }
  });
  const playing = session !== null;
  useEffect(() => {
    if (!playing) return;
    const handler = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [playing]);

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 pb-16 pt-6 sm:pt-10">
      <header className="mb-8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={quit}
          className="flex items-center gap-2 text-left"
          aria-label="トップに戻る"
        >
          <span className="crab-walk text-3xl" aria-hidden>
            🦀
          </span>
          <span>
            <span className="block text-lg font-extrabold leading-tight">カニと基本情報</span>
            <span className="block text-[11px] text-muted">FE 科目A 過去問クイズ</span>
          </span>
        </button>
        <ThemeToggle />
      </header>

      {session ? (
        <PlayScreen session={session} onAnswer={answer} onNext={next} onQuit={quit} />
      ) : finished ? (
        <ResultScreen
          result={{ correct: finished.correct, total: finished.deck.length }}
          onRetry={() => begin(finished.deck)}
          onMenu={() => setFinished(null)}
        />
      ) : (
        <div className="space-y-6">
          <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
            <p className="text-sm leading-relaxed">
              よう、来たな。<strong>基本情報 科目A</strong>
              （旧・午前）の過去問を、ゆるっと 1
              問ずつ片付けていこうぜ。解いたら解説とカニの与太話つきだ。
            </p>

            <div
              role="tablist"
              aria-label="切り口"
              className="mt-5 grid grid-cols-2 rounded-full border border-line bg-surface-2 p-1 text-sm font-bold"
            >
              {(
                [
                  ["category", "分野でえらぶ"],
                  ["chapter", "キタミ式の章でえらぶ"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={axis === value}
                  onClick={() => setAxis(value)}
                  className={`rounded-full px-3 py-1.5 transition-colors ${
                    axis === value ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {axis === "chapter" ? (
              <div className="mt-4">
                <ChapterPicker selected={chapters} onChange={setChapters} />
              </div>
            ) : (
              <fieldset className="mt-4">
                <legend className="text-xs font-bold text-muted">分野</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  <FilterChip active={category === "all"} onClick={() => setCategory("all")}>
                    ぜんぶ
                  </FilterChip>
                  {CATEGORIES.map((c) => (
                    <FilterChip
                      key={c}
                      active={category === c}
                      onClick={() => setCategory(c)}
                      activeClass={CATEGORY_STYLE[c].chip}
                    >
                      {CATEGORY_LABEL[c]}
                    </FilterChip>
                  ))}
                </div>
              </fieldset>
            )}

            <fieldset className="mt-4">
              <legend className="text-xs font-bold text-muted">出題範囲</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(POOL_LABEL) as Pool[]).map((p) => (
                  <FilterChip key={p} active={pool === p} onClick={() => setPool(p)}>
                    {POOL_LABEL[p]}
                  </FilterChip>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted tabular-nums">
                対象 <strong className="text-lg text-ink">{candidates.length}</strong> 問
              </p>
              <button
                type="button"
                onClick={() => begin(candidates)}
                disabled={candidates.length === 0}
                className="rounded-full bg-accent px-7 py-3 font-extrabold text-accent-ink shadow-sm transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {candidates.length === 0
                  ? pool === "missed"
                    ? "まちがえた問題なし🎉"
                    : "全部解いた🎉"
                  : "ランダムで出題"}
              </button>
            </div>
          </section>

          <StatsPanel />

          <SourceNote />
        </div>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
  activeClass = "bg-accent text-accent-ink",
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  activeClass?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-4 py-1.5 text-sm font-bold transition-colors ${
        active ? `border-transparent ${activeClass}` : "border-line text-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function PlayScreen({
  session,
  onAnswer,
  onNext,
  onQuit,
}: {
  session: Session;
  onAnswer: (i: number) => void;
  onNext: () => void;
  onQuit: () => void;
}) {
  const q = session.deck[session.index];
  const total = session.deck.length;
  const isLast = session.index + 1 >= total;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-sm">
        <span className="font-bold tabular-nums">
          {session.index + 1} / {total}
        </span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-300"
            style={{
              width: `${((session.index + (session.selected !== null ? 1 : 0)) / total) * 100}%`,
            }}
          />
        </div>
        <span className="tabular-nums text-muted">⭕ {session.correct}</span>
      </div>

      <QuestionView
        key={q.id}
        question={q}
        selected={session.selected}
        onSelect={onAnswer}
        reaction={session.reaction}
      />

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onQuit}
          className="rounded-full px-4 py-2 text-sm text-muted hover:text-ink"
        >
          やめる
        </button>
        {session.selected !== null ? (
          <button
            type="button"
            onClick={onNext}
            className="pop-in rounded-full bg-accent px-7 py-3 font-extrabold text-accent-ink shadow-sm transition hover:brightness-110 active:scale-[0.98]"
          >
            {isLast ? "結果を見る" : "次の問題へ →"}
          </button>
        ) : (
          <p className="text-xs text-muted">キーボードの 1〜4 でも答えられるぜ</p>
        )}
      </div>
    </div>
  );
}

function ResultScreen({
  result,
  onRetry,
  onMenu,
}: {
  result: { correct: number; total: number };
  onRetry: () => void;
  onMenu: () => void;
}) {
  const r = Math.round((result.correct / result.total) * 100);
  const line =
    r === 100
      ? "全問正解！てやんでぇ、こいつぁ本物だ。"
      : r >= 60
        ? "合格ライン越え。この調子で積み上げてこう。"
        : r >= 30
          ? "悪くねぇ。間違えた問題だけもう一周してみな。"
          : "今日は顔合わせの日だ。解説を読んだぶん確実に強くなってる。";

  return (
    <section className="pop-in rounded-3xl border border-line bg-surface p-7 text-center">
      <p className="crab-walk text-6xl" aria-hidden>
        🦀
      </p>
      <p className="mt-4 text-sm font-bold text-muted">今回の結果</p>
      <p className="mt-1 text-5xl font-extrabold tabular-nums">
        {result.correct}
        <span className="text-2xl text-muted"> / {result.total}</span>
      </p>
      <p className="mt-1 text-lg font-bold text-accent tabular-nums">{r}%</p>
      <p className="mt-4 leading-relaxed">{line}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full bg-accent px-6 py-3 font-extrabold text-accent-ink shadow-sm transition hover:brightness-110"
        >
          同じ問題でもう一周
        </button>
        <button
          type="button"
          onClick={onMenu}
          className="rounded-full border border-line px-6 py-3 font-bold hover:bg-surface-2"
        >
          メニューに戻る
        </button>
      </div>
    </section>
  );
}

function SourceNote() {
  return (
    <footer className="text-[11px] leading-relaxed text-muted">
      <p className="font-bold">出典</p>
      <ul className="mt-1 space-y-0.5">
        {bank.sources.map((s) => (
          <li key={s.id}>
            <a
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              {s.label}
            </a>{" "}
            {s.copyright}
          </li>
        ))}
      </ul>
      <p className="mt-1">
        問題文・選択肢は IPA
        公表の過去問題より個人学習目的で引用（図が必要な問題は除外するかテキストで描き直し、表は再構成。改変した問題は各問に明記）。解説とカニの与太話はこのアプリのオリジナル。
      </p>
    </footer>
  );
}
