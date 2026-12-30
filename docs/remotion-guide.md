# Remotion の読み方: 「マンホールのふたはなぜ丸い？」を題材に

30 秒の縦動画 `ManholeLid` を例に、Remotion の動画がどう組み立てられているかをなぞる解説です。3D の映像、文字、声、効果音、BGM がすべて入っています。

![ManholeLid の 5 つの場面](preview.png)

## 全体の構造

```
storyboards/ManholeLid.md        絵コンテ。文言、時刻、音の正解はここ
src/compositions/ManholeLid/
├── ManholeLid.tsx               10 カットを時間に並べる
├── Soundtrack.tsx               声、効果音、BGM を時間に並べる
├── narration.ts                 ナレーションの原稿
├── cuts/                        1 カットが 1 ファイル（CutA1 〜 CutD2）
├── scene/                       3D の部品（ふた、穴、道路、カメラなど）
├── text/                        文字の部品（見出し、ラベル、注記など）
└── CLAUDE.md                    この動画だけの決まりと注意点
```

動画は `src/Root.tsx` の `<Composition>` で登録します。尺は 900 フレーム、30fps なので 30 秒です。

## 新しい動画の参考にする

`ManholeLid` は、新しい動画を作るときの手本です。知りたいことに合わせて、次のファイルを見ます。

| 知りたいこと | 見るファイル |
| --- | --- |
| 絵コンテと「音」の章の書き方 | `storyboards/ManholeLid.md` |
| カットの並べ方 | `src/compositions/ManholeLid/ManholeLid.tsx` |
| 文字と動きのある 1 カット | `src/compositions/ManholeLid/cuts/CutA2.tsx` |
| Studio で直せる文字の部品 | `src/compositions/ManholeLid/text/Label.tsx` |
| 3D のカメラ | `src/compositions/ManholeLid/scene/Camera.tsx` |
| 原稿の書き方 | `src/compositions/ManholeLid/narration.ts` |
| 声、効果音、BGM の重ね方 | `src/compositions/ManholeLid/Soundtrack.tsx` |
| 動画ごとの決まりの残し方 | `src/compositions/ManholeLid/CLAUDE.md` |

- **まねるもの**: ファイルの分け方、カット番号の付け方、値を JSX に直接書くこと、音を 1 ファイルにまとめること。
- **まねないもの**: 色、寸法、文字の位置、3D の部品。この動画のために決めたものなので、新しい動画では絵コンテに合わせて決めます。3D が要らない動画なら `scene/` も要りません。
- 部品は `import` せず、必要なら新しい動画のフォルダに写して直します。手本を直したときに、ほかの動画の見た目が変わるのを防ぐためです。2 本以上で同じ部品が要ると分かったら、`src/components/` に移すことを検討します。

## カットを時間に並べる

`<Sequence>` は、中身を `from` のフレームから `durationInFrames` のあいだだけ表示します。

```tsx
// ManholeLid.tsx
<Sequence name="B-3 落ちる" from={11 * fps} durationInFrames={3 * fps}>
  <CutB3 />
</Sequence>
```

- 秒に `fps` を掛けて書くと、絵コンテの時刻とそのまま見比べられます。
- `<Sequence>` の中では、フレーム番号が 0 から数え直されます。カットは、自分が動画の何秒目にあるかを知らなくて済みます。
- `name` は Studio のタイムラインに出ます。絵コンテのカット番号を入れておきます。

## いちばん大事な原則

**動きは、フレーム番号から計算します。`useState` や `setTimeout` は使いません。**

Remotion は各フレームを独立に、並列で描きます。フレーム 100 が 99 より先に描かれることもあるので、前のフレームからの積み上げで動かすと壊れます。

A-2 でふたが丸から四角に変わる動きは、`useCurrentFrame()` の値を `interpolate()` で変換しているだけです。

```tsx
// cuts/CutA2.tsx
const frame = useCurrentFrame()
const roundness = interpolate(frame, [15, 36], [1, 0], {
  ...clamp,
  easing: Easing.inOut(Easing.cubic),
})
```

15 フレーム目までは丸（1）、36 フレーム目からは四角（0）です。`clamp` は、範囲の外で値が行き過ぎないようにする指定です。

乱数にも同じ注意が要ります。`Math.random()` はフレームごとに違う値になるので、道路の模様には、同じ種から同じ値を返す Remotion の `random()` を使っています。

## 3D を描く

3D は `@remotion/three` の `<ThreeCanvas>` の中に書きます。次は A-2 の抜粋です（`[...]` は省略）。

```tsx
<ThreeCanvas width={width} height={height} shadows="percentage">
  <Camera fov={44} position={[...]} target={[0, -0.6, 0]} />
  <Sun />
  <Street />
  <Hole roundness={roundness} />
  <Lid roundness={roundness} position={[...]} rotation={[...]} />
</ThreeCanvas>
```

- カメラも `useCurrentFrame()` から位置を決めます。Three.js でよく使う `useFrame()` は、再生の時間で動くので使いません。
- ふたと穴は `roundness` ひとつで形が変わります。幅は変わらないので、「同じ 60cm の丸と四角」を正しく比べられます。
- 寸法は `scene/dimensions.ts` にまとめ、1 を 10cm としています。

### 見た目ではなく、計算で決める

C-3 では、丸いふたが穴に引っかかって止まります。止まる位置は目分量ではなく、ふたと穴の寸法から求めています（`scene/jam.ts`）。このような計算だけの関数は、`scene/geometry.test.ts` でテストしています。見た目のほうは、フレームを書き出して確かめます。

## 文字を Studio から直せるようにする

文字の部品は `Interactive.create()` で作っています。Studio で文字を選んで、文言や色を直せます。次は抜粋で、実物には現れるときの透明度の指定もあります。

```tsx
// cuts/CutA2.tsx
<Label name="緑ラベル" style={{ backgroundColor: '#0c6048' }}>
  同じ60cmで作ってみよう
</Label>
```

Studio が書き戻せるように、値は変数や別ファイルに集めず、JSX に直接書きます。

## 音を付ける

音は `Soundtrack.tsx` にまとめ、`@remotion/media` の `<Audio>` で置きます。

```tsx
<Audio
  name="効果音 B-3 落下"
  src={staticFile('library/audio/falling-whistle.mp3')}
  from={344}
  durationInFrames={35}
  trimBefore={4}
  volume={(frame) => interpolate(frame, [18, 34], [0.4, 0], clamp)}
/>
```

| 指定 | 意味 |
| --- | --- |
| `from` | 鳴らし始めるフレーム |
| `trimBefore` | 音の先頭を飛ばす長さ。無音が入っている素材で使う |
| `durationInFrames` | 鳴らす長さ |
| `volume` | 音量。関数にすると、途中で小さくできる。`frame` は、その音の始まりを 0 とする |

- **声**: `narration.ts` の原稿から、`npm run narration -- ManholeLid` で VOICEVOX の声を作ります。声がカットの枠をはみ出すと、`npm run check` がエラーにします。
- **効果音と BGM**: ほかの動画でも使えるように、`public/library/audio/` に置いています。取得元とライセンスは `src/assets/library.ts` にあります。

### 作って分かったこと

- **音は、動きが目に見える瞬間に合わせる。** 落下は 11.2 秒に始まりますが、最初はほとんど動きません。音を 11.2 秒に置くと早すぎたので、落ちて見える 11.5 秒に遅らせました。
- **効果音は、いちばん大きく鳴る瞬間を合わせる。** ふたがはまる音は、鳴り始めから本体の音まで約 8 フレームあります。先頭の 5 フレームを飛ばし、残りの 3 フレーム分だけ早く鳴らしています。
- **声と重なる効果音は小さくする。** はまる音は、最初は声と同じ大きさで、声が聞き取りにくくなっていました。
- **絵にない音は足さない。** 落ちたあとに「ガシャン」を入れましたが、ぶつかる絵がなく、合わなかったので外しました。
- **文字は、読み切れる長さにする。** B-3 は 3 秒に対して文字が多かったので、作り始める前に絵コンテで注記を短くしました（「丸いふたでも重さは40〜50kg（直径約60cm）」→「丸いふたでも40〜50kg」）。

## 確かめて、書き出す

数フレームだけ画像にすると、すぐに確認できます。

```bash
npx remotion render ManholeLid work/ManholeLid --frames=45,360,500 --image-format=png --sequence
```

動画全体は次のように書き出します。

```bash
npx remotion render ManholeLid work/ManholeLid/master.mp4 --crf=16
```

このままだと音が小さめ（約 -21.6 LUFS）なので、音だけを約 8dB 上げ、音割れしないように上限を付けて `out/` に置きます。映像は変えません。

```bash
ffmpeg -n -i work/ManholeLid/master.mp4 -c:v copy -af "volume=8.2dB,aresample=192000,alimiter=limit=0.79:attack=3:release=60:level=disabled,aresample=48000" -c:a aac -b:a 256k -movflags +faststart out/ManholeLid.mp4
```

## 使っている API

| API | 役割 | 使っている場所 |
| --- | --- | --- |
| `<Composition>` | 動画を登録する | `src/Root.tsx` |
| `<Sequence>` | 時間をずらして表示する | `ManholeLid.tsx` |
| `<AbsoluteFill>` | 画面全体に重ねる | `ManholeLid.tsx`、各カット |
| `useCurrentFrame()` | いまのフレーム番号 | 各カット |
| `useVideoConfig()` | fps、幅、高さ | `ManholeLid.tsx`、各カット |
| `interpolate()` / `Easing` | フレーム番号を、位置や透明度に変換する | 各カット、`Soundtrack.tsx` |
| `random()` | 毎回同じ値になる乱数 | `scene/textures.ts` |
| `Interactive.create()` | Studio で編集できる部品を作る | `text/` |
| `<ThreeCanvas>` | 3D を描く | 各カット |
| `<Audio>` / `staticFile()` | `public/` の音を鳴らす | `Soundtrack.tsx` |
