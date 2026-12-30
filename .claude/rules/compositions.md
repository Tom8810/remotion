---
paths:
  - "src/**/*.{ts,tsx}"
---

# 動画のコードの書き方

- Remotion 公式スキル（`remotion-best-practices`）に従う。食い違うときは、絵コンテとこのファイルを優先する（カットの分け方、文字の大きさなど）。
- 時間、スタイル、`defaultProps` は JSX に直接書く。Studio で編集できる形にするためで、「ハードコード禁止」の一般ルールより優先する。
- 1 カットを `cuts/` の 1 ファイルにし、`<動画ID>.tsx` で `<Sequence>` に並べる。`name` はカット番号で始める。
- 動画の埋め込みは `@remotion/media` の `<Video>`、音声は `<Audio>` を使う。音は `Soundtrack.tsx` にまとめる。
- 動きは `useCurrentFrame()` から計算する。`useState`、`setTimeout`、`Math.random()`、CSS アニメーションは使わない。
- `src/Root.tsx` の `fps` と `durationInFrames` は数字で直接書く。`npm run frames` などのスクリプトが読む。
- ほかの動画の色、寸法、部品を `import` しない。必要なら写して直す。
- パッケージの追加は `npx remotion add <pkg>`。Remotion 関連はすべて同じバージョンに揃える。
- 見た目のコンポーネントには単体テストを書かず、`npm run frames` の画像で確かめる（カバレッジ 80% の一般ルールの例外）。位置の計算など、計算だけの関数は Vitest で確かめる。

構成に迷ったら、`docs/remotion-guide.md` の「新しい動画の参考にする」を読む。
