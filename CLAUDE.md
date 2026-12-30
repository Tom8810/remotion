# Remotion Playground

React（Remotion）で動画を作るリポジトリ。原本と絵コンテから、`src/compositions/` の動画を作る。

## 流れ

各段で人が確かめてから次へ進む。手順はスキルにある。

| 段階 | 使うもの | できるもの |
| --- | --- | --- |
| 絵コンテ | `storyboard-draft` | `storyboards/<動画ID>.md` |
| 映像 | `video-from-storyboard` | `src/compositions/<動画ID>/` |
| 音 | `sound-from-storyboard` | 同じ場所の `narration.ts` と `Soundtrack.tsx` |
| 点検 | `video-review` | 指摘の一覧（直さない） |
| 書き出し | `npm run export -- <動画ID>` | `out/<動画ID>.mp4` |

素材を足すときは `asset-import`、良し悪しの基準は `video-standard` を使う。

## ディレクトリと書き込み権限

| 場所 | 中身 | AI の書き込み |
| --- | --- | --- |
| `sources/` | 録画と、外部からダウンロードした素材。Git 管理外で、失うと戻せない | 新しいファイルの追加だけ可。既存のファイルは変更・上書き・移動・削除しない |
| `storyboards/` | 絵コンテ | 可。実装に進むのは人の承認後 |
| `src/` | 動画のコードと素材カタログ | 可 |
| `public/` | 変換済み素材と、作った声。Git 管理外 | `scripts/` 経由のみ |
| `scripts/` | 変換、検査、測定、書き出し | 可 |
| `work/` | 確認用の静止画など。Git 管理外で、消してよい | 可 |
| `out/` | 完成動画。Git 管理外 | 頼まれたときだけ、`npm run export` で |

`sources/` と `public/` の中は、使う範囲で分ける。

- `library/{video,image,audio}/`: 複数の動画で使い回す素材。種類ごとに分け、直下には置かない
- `projects/<動画ID>/`: その動画だけの素材（自前の録画も外部素材も）。迷ったらこちらに置き、2 本目で使うときに `library/` へ移す

`.claude/skills/remotion-*` は Remotion 公式のもので、編集せず `npx remotion skills update` で更新する。

## 動画ごとの情報を混ぜない

- 作業対象でない動画のコード、絵コンテ、`projects/` は、頼まれない限り読まない。例外は、手本の動画（`docs/remotion-guide.md` の題材）。書き方と構成の参考に読んでよいが、頼まれない限り変更しない。
- 1 本の動画だけに関わることは、このファイル・`.claude/`・`src/theme/` などの共通の場所に書かず、次に置く。`npm run check` が動画 ID の混入を検出する。

| 内容 | 置き場所 |
| --- | --- |
| 注意点、決めたこと | `src/compositions/<動画ID>/CLAUDE.md` |
| 素材カタログ | `src/compositions/<動画ID>/assets.ts` |
| 色、寸法、専用の部品 | `src/compositions/<動画ID>/` |
| 切り出しなどのスクリプト | `scripts/projects/<動画ID>/`（`package.json` にコマンドを足さない） |

## ID

- 動画: Composition ID（例 `SpringSale`）。`sources/` `storyboards/` `src/compositions/` `public/` で同じ名前を使う。
- カット: 絵コンテの番号（例 `C-2`）。コードのコメント、`<Sequence>` の `name`、声のファイル名に使う。

## コマンド

- `npm run check`: 型、テスト、素材、ナレーション、絵コンテとのずれ、動画 ID の混入を確かめる。作業を終える前に通す
- `npm run frames -- <動画ID> [カット番号か秒 ...]`: コマを 1 枚に並べる。見た目を変えたら、変えたカットを見る
- `npm run measure -- <動画ID>`: 音量と、声と他の音の差を測る。音を変えたら実行する
- `npm run narration -- <動画ID>`: 原稿から声を作る（VOICEVOX の起動が必要）
- `bash scripts/import-asset.sh <原本> <名前>`: 素材を変換して `public/` に置く
- `npx vitest run <path>`: テスト 1 ファイルだけ

## 人が決めること

- 絵コンテの承認（映像と音は別々）、コピーと原稿の文言
- 使う素材とライセンスの判断。AI が探してきた素材は、保存する前に確認を取る
- 音の聴こえ方と、動きの気持ちよさ。AI には確かめられない
- 動画全体の書き出しと公開
