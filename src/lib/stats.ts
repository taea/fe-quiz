"use client";

import { useSyncExternalStore } from "react";

/** 1問ごとの記録 */
export type QuestionRecord = {
  attempts: number;
  correct: number;
  /** 直近の回答が正解だったか */
  lastCorrect: boolean;
  lastAt: number;
};

export type StatsData = {
  version: 1;
  records: Record<string, QuestionRecord>;
};

const KEY = "fe-quiz:stats:v1";
const EMPTY: StatsData = { version: 1, records: {} };

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedData: StatsData = EMPTY;

function read(): StatsData {
  let rawValue: string | null = null;
  try {
    rawValue = window.localStorage.getItem(KEY);
  } catch {
    return cachedData;
  }
  if (rawValue === cachedRaw) return cachedData;
  cachedRaw = rawValue;
  try {
    const parsed = rawValue ? (JSON.parse(rawValue) as StatsData) : EMPTY;
    cachedData = parsed?.records ? parsed : EMPTY;
  } catch {
    cachedData = EMPTY;
  }
  return cachedData;
}

function write(data: StatsData) {
  const rawValue = JSON.stringify(data);
  cachedRaw = rawValue;
  cachedData = data;
  try {
    window.localStorage.setItem(KEY, rawValue);
  } catch {
    // 保存できなくても、このタブの中では記録が生きている
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStats(): StatsData {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function recordAnswer(questionId: string, isCorrect: boolean) {
  const current = read();
  const prev = current.records[questionId];
  write({
    ...current,
    records: {
      ...current.records,
      [questionId]: {
        attempts: (prev?.attempts ?? 0) + 1,
        correct: (prev?.correct ?? 0) + (isCorrect ? 1 : 0),
        lastCorrect: isCorrect,
        lastAt: Date.now(),
      },
    },
  });
}

export function resetStats() {
  write(EMPTY);
}

export type Tally = { attempts: number; correct: number; answered: number };

export function tally(data: StatsData, ids: string[]): Tally {
  let attempts = 0;
  let correct = 0;
  let answered = 0;
  for (const id of ids) {
    const r = data.records[id];
    if (!r) continue;
    attempts += r.attempts;
    correct += r.correct;
    answered += 1;
  }
  return { attempts, correct, answered };
}

export function rate(t: Tally): number | null {
  return t.attempts === 0 ? null : Math.round((t.correct / t.attempts) * 100);
}
