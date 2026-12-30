# Remotion Playground

React で動画をつくる [Remotion](https://www.remotion.dev/) の実験環境です。原本と絵コンテを渡し、AI と一緒に動画を実装する形に整えてあります。

![マンホールのふたはなぜ丸い？](docs/preview.png)

上は、この環境で作った 30 秒の動画「マンホールのふたはなぜ丸い？」（`ManholeLid`）です。以下の説明も、この動画を例にしています。

- AI への指示と書き込み権限: [CLAUDE.md](CLAUDE.md)
- この動画のコードを例にした Remotion の解説: [docs/remotion-guide.md](docs/remotion-guide.md)
- この動画の絵コンテ: [storyboards/ManholeLid.md](storyboards/ManholeLid.md)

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

`ManholeLid` は次の順で作りました。各段で人が確かめてから、次に進みます。

1. **絵コンテを書く**: 題材を伝えて、AI に `storyboards/<動画ID>.md` の下書きを作ってもらう（[ひな形](.claude/skills/video-from-storyboard/assets/storyboard-template.md)）。自前の録画を使うときは、先に `sources/projects/<動画ID>/` に置く
2. **承認する**: 文言と流れを直し、「状態: 承認済み」にする
3. **1 カットだけ試作する**: いちばん難しいカットを作り、見た目の方向を決める（`ManholeLid` では、ふたが落ちる B-3）
4. **残りを作る**: `/video-from-storyboard <動画ID>` で全カットを作り、Studio で確かめる
5. **音を決める**: 絵コンテに「音」の章を足し、原稿、効果音、BGM を承認する
6. **声を入れる**: [ナレーションを付ける](#ナレーションを付ける)
7. **効果音と BGM を入れる**: [素材を追加する](#素材を追加する)
8. **聴いて直し、書き出す**: 音は AI には聴こえないので、人が確かめる

動画 ID は `ManholeLid` のような Composition ID で、どのディレクトリでも同じ名前を使います。

## 素材を追加する

`sources/` と `public/` は、使う範囲で分けています。

| 場所 | 入れるもの | カタログ |
| --- | --- | --- |
| `library/{video,image,audio}/` | 複数の動画で使い回す素材（動画・画像・音で分ける） | `src/assets/library.ts` |
| `projects/<動画ID>/` | その動画だけの素材（自前の録画も外部素材も） | `src/compositions/<動画ID>/assets.ts` |

効果音や BGM は `sources/library/audio/` に置きます。ほかの素材で、使い回すか迷ったら `projects/` に置き、2 本目で使うときに `library/` へ移します。

1. ダウンロードしたファイルを `sources/` の該当する場所に置く（AI にダウンロードを頼んでもよい）
2. 変換する。名前は取得元の番号ではなく、内容がわかるものにする

   ```bash
   bash scripts/import-asset.sh sources/library/audio/ヒューンと落下.mp3 falling-whistle
   ```

3. カタログに、内容・取得元 URL・ライセンスを書く
4. `npm run check` で、置き忘れと書き忘れがないか確かめる

## ナレーションを付ける

声は [VOICEVOX](https://voicevox.hiroshiba.jp/) で作ります。無料で商用にも使えますが、公開するときはクレジットの表記が必要です。声ごとの規約も確認してください。

既定の声の青山龍星は、個人なら「VOICEVOX:青山龍星」の表記だけで商用にも使えます。企業が関わる動画では、「[ななはぴ](https://v.seventhh.com/contact/)」への事前確認が必要です（[利用規約](https://www.virvoxproject.com/voicevoxの利用規約)）。

1. 原稿を `src/compositions/<動画ID>/narration.ts` に書く（型は `src/assets/narration.ts`）
2. VOICEVOX を起動し、`voice` に `defaultVoice`（青山龍星）を書く。別の声にするときは、一覧から選んで直接書く

   ```bash
   npm run narration -- --voices
   ```

3. 声を作る。`public/projects/<動画ID>/narration/` に、カットごとの WAV ができる

   ```bash
   npm run narration -- <動画ID>
   ```

4. 動画に `<Audio>` で置く（例: `src/compositions/ManholeLid/Soundtrack.tsx`）

原稿を直したら、手順 3 をもう一度実行します。前の声はフォルダごと置き換わるので、このフォルダに別のファイルを置かないでください。声がカットの枠をはみ出したときと、作り直しを忘れたときは、`npm run check` がエラーにします。読み間違えるときは、`reading` にかなで書きます。

## Studio で作業する

```bash
npm run dev
```

ブラウザで Remotion Studio が開きます。ここが作業の中心です。

| 場所 | 内容 |
| --- | --- |
| 左 | コンポジション一覧。クリックで切り替え |
| 下 | タイムライン。`スペース` で再生、`←` `→` で 1 コマ送り |
| 右 | 選んだ要素の値。文字なら、文言や色を直せる |

コードを保存すると即座にホットリロードされます。

Studio で直した値がコードに書き戻されるのは、値を JSX に直接書いてあるところだけです。`ManholeLid` の文字は、この形で書いています。

## 動画を書き出す

```bash
npx remotion render ManholeLid out/ManholeLid.mp4
```

音のある動画は、このままだと音が小さめです。音量を上げて仕上げる手順は、[解説の「確かめて、書き出す」](docs/remotion-guide.md#確かめて書き出す)にあります。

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
npx remotion still ManholeLid work/thumb.png --frame=360
```

`--frame` で好きな瞬間を切り出せます（360 は、ふたが穴へ落ちる 12 秒目）。

## 動画の一覧

| ID | 解像度 | 尺 | 内容 |
| --- | --- | --- | --- |
| `ManholeLid` | 1080x1920 | 30 秒 | マンホールのふたはなぜ丸い？（3D、声、効果音、BGM） |

`ManholeLid` は、新しい動画を作るときの手本も兼ねています。何をまねるかは、[解説の「新しい動画の参考にする」](docs/remotion-guide.md#新しい動画の参考にする)にあります。

## コマンド一覧

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | Studio を起動 |
| `npm run check` | 型、テスト、素材の有無、ナレーションの長さ、共通ファイルへの動画固有名の混入をまとめて確認 |
| `npm run narration -- <動画ID>` | 原稿からナレーションの声を作る（VOICEVOX の起動が必要） |
| `bash scripts/import-asset.sh <原本> <名前>` | 素材を変換して `public/` に置く |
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

Studio はブラウザのフォントを使いますが、レンダリングは Chrome Headless Shell を使います。フォントが環境に依存する場合は `@remotion/google-fonts` で明示的に読み込んでください。

### 末尾が白く抜ける

背景に色がありません。全体を `<AbsoluteFill style={{ backgroundColor: '#000000' }}>` で包みます（例: `src/compositions/ManholeLid/ManholeLid.tsx`）。
