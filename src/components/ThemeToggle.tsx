"use client";

import { setThemePref, useThemePref, type ThemePref } from "@/lib/theme";

const OPTIONS: { value: ThemePref; label: string; icon: string }[] = [
  { value: "light", label: "昼（ライト）", icon: "☀️" },
  { value: "system", label: "おまかせ（システム設定）", icon: "🌗" },
  { value: "dark", label: "夜（ダーク）", icon: "🌙" },
];

export function ThemeToggle() {
  const pref = useThemePref();
  return (
    <div
      role="radiogroup"
      aria-label="テーマ"
      className="inline-flex rounded-full border border-line bg-surface p-0.5"
    >
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={pref === o.value}
          title={o.label}
          aria-label={o.label}
          onClick={() => setThemePref(o.value)}
          className={`h-8 w-8 rounded-full text-sm transition-colors ${
            pref === o.value ? "bg-accent-soft" : "opacity-60 hover:opacity-100"
          }`}
        >
          {o.icon}
        </button>
      ))}
    </div>
  );
}
