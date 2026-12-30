---
name: video-from-storyboard
description: 承認済みの絵コンテ（storyboards/<動画ID>.md）から Remotion の動画を実装する。「絵コンテから動画を作って」「C-3 を絵コンテに合わせて直して」で使う。Remotion の書き方そのものは remotion-best-practices を使う。
---

## 入力と出力

- 読む: `storyboards/<動画ID>.md`、`sources/projects/<動画ID>/`、`src/assets/library.ts`
- 書く: `src/compositions/<動画ID>/`、`src/Root.tsx`、`scripts/projects/<動画ID>/`、`work/`
- 参考に読んでよい: `docs/remotion-guide.md` と、その題材の動画（手本）。変更はしない
- 読まない: それ以外の動画のコード、絵コンテ、素材
- 追加だけ可: `sources/projects/<動画ID>/`（既存の原本は変更しない）
- 書かない: 共通の場所（ルートの `CLAUDE.md`、スキル、`src/theme/` など）。`public/` は `scripts/` を実行して作る

## 手順

1. 絵コンテを読む。ファイルがない、または「状態: 承認済み」でなければ、実装せずに伝える。絵コンテがなければ `assets/storyboard-template.md` を使って下書きを提案する。
2. 各カットの素材が揃っているか確かめる。録画は ffmpeg でカット単位に切り出すスクリプトを `scripts/projects/<動画ID>/` に作り、`public/projects/<動画ID>/clips/` へ出力する。その他の素材は `scripts/import-asset.sh` で変換する。使い回せる素材は `src/assets/library.ts` の `description` から選ぶ。足りない素材は一覧にして伝え、勝手に別のもので代用しない。
3. この動画で使う素材を `src/compositions/<動画ID>/assets.ts` に載せる（`export const assets: readonly Asset[]`。型は `import type` で `src/assets/types.ts` から読む）。
4. `remotion-best-practices` を読み、カットを 1 つずつ実装する。コメントにカット番号（例 `C-2`）を書く。既存の動画を直すときは、その動画の書き方に合わせる。
5. カットごとに 1 フレーム以上を `work/<動画ID>` へ書き出し、画像を見て絵コンテと照合する。動きのあるカットは、始まり・途中・終わりを見る。
6. `npm run check` を通す。

この動画だけの注意点や、人が決めたことは `src/compositions/<動画ID>/CLAUDE.md` に書く。

## 終わりの条件

- 絵コンテの全カットが、書かれた順番と尺で入っている。
- コピーの文言が絵コンテと一字一句同じである。
- `npm run check` が通る。
- 絵コンテから外れた点、推測で決めた点、人に決めてほしい点を最後に挙げる。

動画全体の書き出しは、頼まれたときだけ行う。
