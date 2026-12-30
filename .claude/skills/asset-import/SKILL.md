---
name: asset-import
description: 動画・画像・効果音・BGM などの素材を sources/ に保存し、変換して public/ に置き、カタログに載せる。「この素材を使えるようにして」「効果音を追加して」「この URL の動画を取り込んで」「合う音を探して」で使う。ナレーションの声は対象外（sound-from-storyboard）。
---

## 入力と出力

- 読む: `sources/`、`src/assets/library.ts`、対象の動画の `assets.ts`
- 追加だけ可: `sources/`。既存のファイルは変更・上書き・移動・削除しない
- 書く: `src/assets/library.ts` か `src/compositions/<動画ID>/assets.ts`
- スクリプトだけが書く: `public/`

## 1. 保存する

置き場所は、使う範囲で決める。

- 複数の動画で使う: `sources/library/{video,image,audio}/`。効果音と BGM は、ふつうこちら
- その動画だけ: `sources/projects/<動画ID>/`。迷ったらこちら

素材の出どころで、確認の要否が変わる。

- **人がファイルを置いた、または URL を指定した**: 使ってよいと判断済みとみなす。確認を取り直さず保存し、保存先を伝える。
- **AI が探してきた**: ファイル名・取得元・容量・ライセンスを伝え、確認を取ってから保存する。

同じ素材がすでにあれば保存せず、既存のパスを伝える。別の素材と名前が重なったときだけ、別名にする。

効果音や BGM を探すときは、[効果音ラボ](https://soundeffect-lab.info/)と [DOVA-SYNDROME](https://dova-s.jp/) を先に見る。サイトの規約のページを読み、商用利用、クレジットの要否、加工の可否を確かめる。

## 2. 変換する

```bash
bash scripts/import-asset.sh sources/library/audio/<原本> <内容がわかる英語の名前>
```

名前は `iron-door-clank` のように、中身が分かる英小文字とハイフンにする。出力先は原本の場所で決まる。同じ名前があればエラーになるので、別の名前にする。

## 3. カタログに載せる

共有の素材は `src/assets/library.ts`、動画だけのものは `src/compositions/<動画ID>/assets.ts` に書く（`export const assets: readonly Asset[]`。型は `import type` で `src/assets/types.ts` から読む）。

- `description`: 次に選ぶ人が、開かずに選べるように書く。音は「何の音か、どう聞こえるか、鳴り始めから本体の音までの長さ」。
- `origin.url` と `origin.license`: 素材本体は Git に入らないので、集め直す手がかりになる。推測で書かず、分からなければ人に聞く。
- `origin.credit`: 表記が必要なら、概要欄にそのまま貼れる文。不要なら `null`。

## 終わりの条件

- `npm run check` が通る。
- 保存先、変換後のパス、ライセンス、クレジットの要否を伝えた。
