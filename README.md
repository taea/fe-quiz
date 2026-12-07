# カニと基本情報 🦀

基本情報技術者試験（FE）科目A の公開問題を、カニの与太話つきで 1 問ずつ解くクイズアプリ。

## 動かし方

```bash
npm install
npm run dev   # http://localhost:3000
```

その他: `npm run build` / `npm run lint` / `npx tsc --noEmit`

## できること

- 科目A 4択のランダム出題（キーボード 1〜4 で回答、Enter で次へ）
- 正誤判定 + 解説 + カニの一言
- 分野フィルタ（テクノロジ / マネジメント / ストラテジ）
- キタミ式（キタミ式イラストIT塾 基本情報技術者）の章で絞り込み。章ごとの問題数と正答率も出る
- 出題範囲フィルタ（ぜんぶ / まだ解いてない / 前回まちがえた）
- 正答率の記録（localStorage `fe-quiz:stats:v1`）。全体・分野別に表示
- ダークモード（昼 / おまかせ / 夜。localStorage `fe-quiz:theme`）

## 構成

- Next.js 16 (App Router) + Tailwind CSS v4 + TypeScript
- 問題データ: `src/data/questions.json`（型は `src/lib/types.ts`）
- 記録: `src/lib/stats.ts`（`useSyncExternalStore` で localStorage を購読）
- テーマ: `src/lib/theme.ts`（`<head>` のインラインスクリプトで描画前に `data-theme` を決める）

### 問題の足し方

`src/data/questions.json` の `questions` に 1 件足すだけ。`answer` は 0=ア … 3=エ。
表は `table`、SQL などは `code`、テキストで描ける図は `figure` に入れる。
キタミ式の対応する節は `kitami`（例: `"11-2"`）。章・節の一覧は `src/data/kitami.json`。

## 出典

問題文・選択肢は IPA（独立行政法人情報処理推進機構）が公開している過去問題から、個人学習目的で引用している。

- [令和8年度 基本情報技術者試験 科目A 公開問題](https://www.ipa.go.jp/shiken/mondai-kaiotu/sg_fe/koukai/2026r08.html) ©2026 IPA
- [令和7年度 基本情報技術者試験 科目A 公開問題](https://www.ipa.go.jp/shiken/mondai-kaiotu/sg_fe/koukai/2025r07.html) ©2025 IPA
- [令和元年度 秋期・平成31年度 春期 基本情報技術者試験 午前](https://www.ipa.go.jp/shiken/mondai-kaiotu/2019h31.html) ©2019 IPA
- [平成30年度 春期・秋期 基本情報技術者試験 午前](https://www.ipa.go.jp/shiken/mondai-kaiotu/2018h30.html) ©2018 IPA
- [平成29年度 春期・秋期 基本情報技術者試験 午前](https://www.ipa.go.jp/shiken/mondai-kaiotu/2017h29.html) ©2017 IPA

科目A 公開問題（R8・R7 各 20 問）から 38 問、旧・午前試験（H29〜R1 の 6 回分）から 76 問の計 114 問を収録。
図がないと解けない問題は除外するか、テキストで描き直している。表は HTML に再構成し、選択肢の形式を変えた問題もある。改変した問題は各問の出典に明記。
解説とカニの一言はこのアプリのオリジナル。
