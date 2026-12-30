# Remotion Playground

React で動画をつくる [Remotion](https://www.remotion.dev/) の実験環境です。原本と絵コンテを渡し、AI と一緒に動画を実装する形に整えてあります。

![PhysicsLecture のプレビュー](docs/preview.png)

- AI への指示と書き込み権限: [CLAUDE.md](CLAUDE.md)
- Remotion の基本の解説: [docs/remotion-guide.md](docs/remotion-guide.md)

## セットアップ

```bash
npm install
```

初回のレンダリング時に Chrome Headless Shell（約 150MB）が自動でダウンロードされます。

動作確認:

```bash
npm run check
npx remotion compositions
```

録画や外部素材は Git に入りません。コードが参照する素材が足りなければ、`npm run check` が報告します。素材の変換には ffmpeg が必要です。

## 動画を作る流れ

1. 録画など、その動画だけの原本を `sources/projects/<動画ID>/` に置く
2. 絵コンテを `storyboards/<動画ID>.md` に書き、確認できたら「状態: 承認済み」にする（[ひな形](.claude/skills/video-from-storyboard/assets/storyboard-template.md)）
3. Claude Code で `/video-from-storyboard <動画ID>` を実行する
4. Studio で確認し、直したい点を伝える
5. 動画を書き出す

動画 ID は `PhysicsLecture` のような Composition ID で、どのディレクトリでも同じ名前を使います。

## 素材を追加する

`sources/` と `public/` は、使う範囲で分けています。

| 場所 | 入れるもの | カタログ |
| --- | --- | --- |
| `library/` | 複数の動画で使い回す素材 | `src/assets/library.ts` |
| `projects/<動画ID>/` | その動画だけの素材（自前の録画も外部素材も） | `src/compositions/<動画ID>/assets.ts` |

迷ったら `projects/` に置き、2 本目で使うときに `library/` へ移します。

1. ダウンロードしたファイルを `sources/` の該当する場所に置く（AI にダウンロードを頼んでもよい）
2. 変換する。名前は取得元の番号ではなく、内容がわかるものにする

   ```bash
   bash scripts/import-asset.sh sources/library/12345.mov typing-hands-closeup
   ```

3. カタログに、内容・取得元 URL・ライセンスを書く
4. `npm run check` で、置き忘れと書き忘れがないか確かめる

## Studio で作業する

```bash
npm run dev
```

ブラウザで Remotion Studio が開きます。ここが作業の中心です。

| 場所 | 内容 |
| --- | --- |
| 左 | コンポジション一覧。クリックで切り替え |
| 下 | タイムライン。`スペース` で再生、`←` `→` で 1 コマ送り |
| 右 | Props パネル。zod スキーマから自動生成された GUI |

コードを保存すると即座にホットリロードされます。

Props パネルの変更をコードに書き戻せるのは、`defaultProps` を `<Composition>` に直接書いた動画だけです。サンプルの動画は `schema.ts` から読み込んでいるので、値を変えるときは `schema.ts` を編集します。

## 動画を書き出す

```bash
npm run render:physics
```

実体は次のコマンドです。

```bash
npx remotion render PhysicsLecture out/physics-lecture.mp4
```

### よく使うオプション

| 用途 | オプション |
| --- | --- |
| 確認用に軽く書き出す | `--scale=0.25` |
| 一部のフレームだけ | `--frames=0-30` |
| 品質を上げる（小さいほど高品質） | `--crf=18` |
| 透過つき WebM | `--codec=vp8 --image-format=png` |
| GIF | 出力先を `out/x.gif` にして `--every-nth-frame=2` |
| 連番 PNG | 出力先をディレクトリにして `--sequence` |

### 静止画 1 枚だけ

調整中はこちらのほうが速く、数秒で結果が見られます。

```bash
npx remotion still PhysicsLecture out/thumb.png --frame=100
```

`--frame` で好きな瞬間を切り出せます。上のプレビュー画像もこの方法で作りました。

## サンプル動画

| ID | 解像度 | 尺 | 内容 |
| --- | --- | --- | --- |
| `PhysicsLecture` | 1920x1080 | 5.00s | 単振動の力学的エネルギー保存則 |
| `HelloWorld` | 1920x1080 | 5.00s | 最小構成 |
| `ProductPromo` | 1920x1080 | 可変 | `Series` と `calculateMetadata` |
| `ProductPromoVertical` | 1080x1920 | 可変 | 同上の縦型 |

## コマンド一覧

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | Studio を起動 |
| `npm run check` | 型、テスト、素材の有無、共通ファイルへの動画固有名の混入をまとめて確認 |
| `npm run render:physics` / `render:hello` / `render:promo` | サンプルを書き出し |
| `npx remotion compositions` | すべての動画と尺を一覧 |
| `npx remotion add <pkg>` | Remotion パッケージを正しいバージョンで追加 |
| `npx remotion skills update` | Remotion 公式スキルを更新 |

## トラブルシュート

### バージョン不整合

Remotion 関連のパッケージは、すべて同じバージョンに揃える必要があります。`zod` も Remotion 側が要求するバージョンに合わせます（現在は `4.6.7` に固定）。

```bash
npx remotion versions
```

`All packages have the correct version.` と出れば正常です。パッケージを追加するときは `npm install` ではなく次を使ってください。

```bash
npx remotion add <package-name>
```

### レンダリング結果が Studio と違う

Studio はブラウザのフォントを使いますが、レンダリングは Chrome Headless Shell を使います。フォントが環境に依存する場合は `@remotion/google-fonts` で明示的に読み込むか、`Dotted` のように描画を自前で組んでください。

### 末尾が白く抜ける

`Stage` で包み忘れています。`src/components/Stage.tsx` を参照してください。
