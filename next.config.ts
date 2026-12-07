import type { NextConfig } from "next";

// GitHub Pages（taea.github.io/fe-quiz/）向けのビルドでだけ basePath を付ける。
// ローカルの `npm run dev` は今まで通り http://localhost:3000/ で動く。
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // 静的 HTML として out/ に書き出す（サーバー不要で GitHub Pages に置ける）
  output: "export",
  basePath,
  // cacheComponents / partialPrefetching は静的書き出し未対応なので使わない
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
