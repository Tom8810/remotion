# ManholeLid

絵コンテは `storyboards/ManholeLid.md`（2026-12-30 承認）。

## いまの状態

全 10 カットを実装済み（30 秒、900 フレーム）。1 カットが `cuts/` の 1 ファイルで、並びと尺は `ManholeLid.tsx` に書く。

声は全 10 カットに入れてある（青山龍星、1.05 倍）。原稿は `narration.ts` にあり、直したら `npm run narration -- ManholeLid` で作り直す。始まりの時刻を変えるときは、`Soundtrack.tsx` の `from` も直す。

効果音と BGM も入れてある。声、効果音、BGM の置き場所と音量は、すべて `Soundtrack.tsx` にある。素材は共通のもの（`src/assets/library.ts`）を使う。

## 決めたこと

- 3D は `@remotion/three`。1 = 10cm。寸法は `scene/dimensions.ts` にまとめる。
- 映像には素材ファイルを使わない。道路や窓の模様は `scene/textures.ts` で描く。乱数は毎フレーム同じ絵になるよう、`remotion` の `random()` を使う。
- カメラは `scene/Camera.tsx` に位置と向きを渡して動かす。`useFrame()` は使わない。
- 文字は `text/` の `Headline` `Paper` `Label` `Callout` `Note`。位置と大きさの初期値は絵コンテの「文字」の表に合わせてある。
- ふた（`scene/Lid.tsx`）と穴（`scene/Hole.tsx`）は `roundness` で形が変わる。0 が四角、1 が丸。幅は変わらない。
- C-1 と C-2 は `scene/TopView.tsx` で真上から撮る。10cm が 100px、中心が画面の (540, 900) なので、寸法線は画面の座標で重ねる。
- C-3 で丸いふたが止まる位置は `scene/jam.ts` で計算する。手で決めた値に置き換えない。
- `ThreeCanvas` の影は `shadows="percentage"` にする。`shadows` だけだと、three が廃止済みの方式だと警告を出す。

## 注意点

- 映像は完成している。音を入れるときに、カットの尺や動きを変えない。
- B-2 の最後と B-3 の最初は、カメラとふたの位置がそろっている。片方を動かしたら、もう片方も合わせる。
- 書き出し時に出る `THREE.Clock` の警告は `@react-three/fiber` の中のもので、絵には影響しない。
