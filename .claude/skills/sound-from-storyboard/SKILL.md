---
name: sound-from-storyboard
description: 動画にナレーション、効果音、BGM を付ける、または直す。「ナレーションを入れて」「音を付けて」「効果音のタイミングを直して」「原稿を書いて」で使う。映像は video-from-storyboard、素材の取り込みは asset-import。
argument-hint: <動画ID>
---

## 入力と出力

- 読む: `storyboards/<動画ID>.md`、対象の動画のコード、`src/assets/library.ts`
- 書く: 絵コンテの「音」の章、`src/compositions/<動画ID>/narration.ts`、同じ場所の `Soundtrack.tsx`
- 参考に読んでよい: 手本の動画（`docs/remotion-guide.md` の題材）の `narration.ts` と `Soundtrack.tsx`
- 変えない: 映像。カットの尺や動きを変えたいときは、先に人に聞く

文言と時刻は、絵コンテを正とする。変えるときは絵コンテ、`narration.ts`、`Soundtrack.tsx` の順に直す。

## 1. 音の設計（承認が要る）

1. `video-standard` の「音」を読む。
2. `npm run frames` で動きを見て、効果音を合わせる時刻を決める。動き始めではなく、目に見える瞬間を選ぶ。
3. 絵コンテに「音」の章を足す（ひな形は `assets/sound-template.md`）。章と表の列の名前は変えない。使わない章は「なし」と書く。
4. 音の状態を「下書き」にして見せ、原稿の文言、声、使う音を人に決めてもらう。承認されたら「承認済み（日付）」にする。

承認の前に、声の生成や配置へ進まない。

## 2. 声を作る

1. 原稿を `narration.ts` に書く（型は `src/assets/narration.ts`）。`voice` は、声を作る直前まで `null` にしておく。先に声を書くと、作るまで `npm run check` が通らず、ほかの動画の書き出しも止まる。
2. VOICEVOX が起動しているか、`npm run narration -- --voices` で確かめる。つながらなければ、`voice: null` のまま人に起動を頼む。
3. `voice` に声を書き（指定がなければ `defaultVoice`）、`npm run narration -- <動画ID>` で作る。枠をはみ出したら、原稿を短くする案を出す。速さで合わせるのは 1.1 倍まで。
4. 読み間違えそうな語は `reading` にかなで書く。

企業が関わる動画では、既定の声は事前確認が必要になる（README の「ナレーションを付ける」）。該当しそうなら人に伝える。

## 3. 置く

1. 足りない素材は `asset-import` で取り込む。
2. `Soundtrack.tsx` に、すべての音を `<Audio>` で並べ、`<動画ID>.tsx` の最後に `<Soundtrack />` を置く。
   - `src` は `staticFile('...')` に文字列で直接書き、`from` は `3.2 * fps` のように書く（検査が読む）。`<Sequence>` の中には入れない。
   - 声は音量 1 で置く。ほかの音は、声を 1 とした割合で決める。
   - 素材の先頭の無音は `trimBefore` で飛ばす。長い音は `volume` の関数で小さくして終わらせる。
3. `npm run measure -- <動画ID>` で確かめる。「声が入っていない」と出たら、`<Soundtrack />` の置き忘れか、時刻・長さ・音量の誤りを直す。「聴いて確かめる」と出たところは音量を下げるか、残す理由を人に伝える。
4. `npm run check` を通す。

## 終わりの条件

- `npm run check` が通り、`measure` の結果を伝えた。
- 音は AI には聴こえない。**人に聴いてもらう点**（タイミング、読み方、音の合い方）を、時刻と一緒に挙げる。
- 人に直されたことは、絵コンテの「音」に日付と一緒に残す。
- 「まだ作っていない」のような途中の記述が、絵コンテや動画の `CLAUDE.md` に残っていない。
