# AlaskaPurchase

絵コンテは `storyboards/AlaskaPurchase.md`（映像、音とも 2026-12-31 承認）。

声、効果音、BGM の置き場所と音量は、すべて `Soundtrack.tsx` にある。効果音と BGM は共通の素材（`src/assets/library.ts`）を使う。原稿を直したら `npm run narration -- AlaskaPurchase` で声を作り直す。

## 地図の作り方

- `map/shapes.json` と `public/projects/AlaskaPurchase/image/relief.jpg` は、`node scripts/projects/AlaskaPurchase/build-map.ts` で作る。手で直さない。`relief.jpg` を作り直すときは、先に消す。
- 原本は `sources/projects/AlaskaPurchase/` に置く。どちらも Natural Earth（パブリックドメイン、表記不要）。
  - 国の形: https://naciscdn.org/naturalearth/50m/cultural/ne_50m_admin_0_countries.zip
  - 山の陰影: https://naciscdn.org/naturalearth/50m/raster/SR_50M.zip
- 地図の単位は km。`map/projection.ts` の図法は面積が正しいので、C-3 の広さの比較はそのまま正しい。日本だけは日本を中心に描き、縮尺は `pixelsPerKm()` で地図とそろえる。
- `MAP_CENTER` を変えたら、`shapes.json` と `relief.jpg` の両方を作り直す。

## 決めたこと

- カットのつなぎ目では、前後のカットが `map/views.ts` の同じ見え方を使う。片方だけ変えると地図が飛ぶ。
- 択捉島から南は、ロシアの色で塗らず、C-3 の日本の形に入れる。1855 年からの国境と、出典にした国土地理院の面積に合わせるため。Natural Earth のままではロシアに入っている。
- D-2 の光は、最初の 1 つがノームの位置。ほかは広がりを見せる絵で、金の見つかった場所ではない。
- D-1 の紙は実在の新聞ではないので、読める文字は見出しだけにする。
