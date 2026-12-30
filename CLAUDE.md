# Remotion Playground

React（Remotion）で動画を作るリポジトリ。原本と絵コンテから、`src/compositions/` の動画を作る。

## 流れ

`sources/`（原本）→ `storyboards/`（絵コンテ。人が承認する）→ `src/compositions/`（正本）→ `out/`（完成動画）

## ディレクトリと書き込み権限

| 場所 | 中身 | AI の書き込み |
| --- | --- | --- |
| `sources/` | 録画と、外部からダウンロードした素材。Git 管理外で、失うと戻せない | 新しいファイルの追加だけ可。既存のファイルは変更・上書き・移動・削除しない |
| `storyboards/` | 絵コンテ | 可。実装に進むのは人の承認後 |
| `src/` | 動画のコードと素材カタログ | 可 |
| `public/` | 変換済み素材。Git 管理外 | `scripts/` 経由のみ |
| `scripts/` | 変換と検査 | 可 |
| `work/` | 確認用の静止画など。Git 管理外で、消してよい | 可 |
| `out/` | 完成動画。Git 管理外 | 書き出しを頼まれたときだけ |

`sources/` と `public/` の中は、使う範囲で分ける。

- `library/{video,image,audio}/`: 複数の動画で使い回す素材。種類ごとに分け、直下には置かない
- `projects/<動画ID>/`: その動画だけの素材（自前の録画も外部素材も）。迷ったらこちらに置き、2 本目で使うときに `library/` へ移す

外部素材は、頼まれたときに AI ツールでダウンロードしてよい。人が URL を指定したものは確認済みとみなし、そのまま `sources/` に保存して、保存先を伝える。AI が探してきた素材は、ファイル名・取得元・容量・ライセンスを伝えて確認を取ってから保存する。どちらも、同じ動画がすでにあれば保存せず、既存のパスを伝える。別の素材と名前が重なったときだけ別名にする。取得元 URL とライセンスは、変換後にカタログへ書く。

`.claude/skills/remotion-*` は Remotion 公式のもので、編集せず `npx remotion skills update` で更新する。

## 動画ごとの情報を混ぜない

- 作業対象でない動画のコード、絵コンテ、`projects/` は、頼まれない限り読まない。例外は、手本の動画（`docs/remotion-guide.md` の題材）。書き方と構成の参考に読んでよいが、頼まれない限り変更しない。
- 1 本の動画だけに関わることは、このファイル・スキル・`src/theme/` などの共通の場所に書かず、次に置く。`npm run check` が動画 ID の混入を検出する。

| 内容 | 置き場所 |
| --- | --- |
| 注意点、決めたこと | `src/compositions/<動画ID>/CLAUDE.md` |
| 素材カタログ | `src/compositions/<動画ID>/assets.ts` |
| 色、寸法、専用の部品 | `src/compositions/<動画ID>/` |
| 切り出しなどのスクリプト | `scripts/projects/<動画ID>/`（`package.json` にコマンドを足さない） |

## ID

- 動画: Composition ID（例 `SpringSale`）。`sources/` `storyboards/` `src/compositions/` `public/` で同じ名前を使う。
- カット: 絵コンテの番号（例 `C-2`）。コードのコメントに書く。

## コマンド

- 検査（型・テスト・素材の有無・動画 ID の混入）: `npm run check`。作業を終える前に通す
- テスト 1 ファイルだけ: `npx vitest run <path>`
- コンポジション一覧: `npx remotion compositions`
- 数フレームだけ確認: `npx remotion render <ID> work/<ID> --frames=0,90,300 --image-format=png --sequence`
- 素材を変換する: `bash scripts/import-asset.sh <原本> <名前>`。出力先は原本の場所で決まる。続けてカタログに載せる（共有は `src/assets/library.ts`、動画だけのものは上の表の `assets.ts`）

見た目を変えたら、変えたカットのフレームを書き出して画像を見る。動画全体の書き出しは頼まれたときだけ行う。

## 書き方

- 新しい動画は、Remotion 公式スキルに従う。時間・スタイル・`defaultProps` は JSX に直接書く（Studio で編集できる形にするため）。「ハードコード禁止」の一般ルールより、こちらを優先する。
- 構成や書き方に迷ったら、`docs/remotion-guide.md` の「新しい動画の参考にする」を読む。手本の動画の色、寸法、部品は、その動画だけのものなので `import` しない。
- 動画の埋め込みは `@remotion/media` の `<Video>`、音声は `<Audio>` を使う。
- パッケージの追加は `npx remotion add <pkg>`。Remotion 関連はすべて同じバージョンに揃える。

## テスト

計算だけの関数と検査スクリプトは Vitest で確かめる。見た目のコンポーネントは単体テストを書かず、書き出したフレームで確かめる（カバレッジ 80% の一般ルールの例外）。

## 人が決めること

- 絵コンテの承認、コピーの文言、使う素材とライセンスの判断
- 動画全体の書き出しと公開
