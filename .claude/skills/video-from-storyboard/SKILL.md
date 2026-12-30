---
name: video-from-storyboard
description: 承認済みの絵コンテ（storyboards/<動画ID>.md）から、Remotion の映像を作る、または直す。「絵コンテから動画を作って」「C-3 を絵コンテに合わせて直して」で使う。音は sound-from-storyboard、絵コンテ作りは storyboard-draft、Remotion の書き方そのものは remotion-best-practices。
argument-hint: <動画ID> [カット番号]
---

## 入力と出力

- 読む: `storyboards/<動画ID>.md`、`sources/projects/<動画ID>/`、`src/assets/library.ts`
- 書く: `src/compositions/<動画ID>/`、`src/Root.tsx`、`scripts/projects/<動画ID>/`、`work/`
- 参考に読んでよい: `docs/remotion-guide.md` と、その題材の動画（手本）。変更はしない
- 読まない: それ以外の動画のコード、絵コンテ、素材
- 書かない: 共通の場所（`README.md` の「動画の一覧」以外。ルートの `CLAUDE.md`、`.claude/`、`src/theme/` など）。`public/` は `scripts/` を実行して作る

## 手順

1. 絵コンテを読む。ファイルがない、または映像の状態が「承認済み」でなければ、実装せずに伝える。
2. 素材が揃っているか確かめる。使い回せる素材は `src/assets/library.ts` の `description` から選び、足りない素材は一覧にして伝える。勝手に別のもので代用しない。取り込みは `asset-import` を使う。録画をカット単位に切り出すときは、ffmpeg のスクリプトを `scripts/projects/<動画ID>/` に作り、`public/projects/<動画ID>/clips/` へ出力する。
3. `video-standard` を読む。Remotion の書き方は `remotion-best-practices` から `remotion-markup` を読み、ほかは要るときだけ読む（3D、地図、字幕など）。食い違うときは、絵コンテ、`.claude/rules/`、このスキルを優先する。
4. 新しい動画なら、**いちばん難しいカットを 1 つだけ作り、人に見せて方向を確かめる**。最初から全カットを頼まれていれば、続けて進めてよい。
5. 残りのカットを 1 つずつ作る。1 カットを `cuts/Cut<番号>.tsx` の 1 ファイルにし、`<動画ID>.tsx` で `<Sequence>` に並べる。既存の動画を直すときは、その動画の書き方に合わせる。
6. カットを作るたびに `npm run frames -- <動画ID> <カット番号>` を実行し、画像を見て絵コンテと照合する。動きの速いところは秒で細かく指定する。
7. つなぎ目を見る。前のカットの最後と次のカットの最初を並べて、位置や向きが飛んでいないか確かめる。
8. 新しい動画なら、`README.md` の「動画の一覧」に 1 行足す。
9. `npm run check` を通す。

この動画だけの注意点や、人が決めたことがあれば `src/compositions/<動画ID>/CLAUDE.md` に書く。絵コンテやコードを見れば分かることは書かない。

## 終わりの条件

- 絵コンテの全カット（頼まれた範囲）が、書かれた順番と尺で入っている。
- コピーの文言が絵コンテと一字一句同じである。
- `npm run check` が通る。
- 絵コンテから外れた点、推測で決めた点、人に決めてほしい点を最後に挙げる。静止画でしか確かめていないので、動きは再生して見てもらう。

書き出しは、頼まれたときだけ `npm run export` で行う。
