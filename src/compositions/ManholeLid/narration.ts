// 声を作るスクリプトが Node で直接読むので、拡張子を省かない。
import { defaultVoice, type Narration } from '../../assets/narration.ts'

/** 文言と時刻は絵コンテの「ナレーション」の表と同じ。変えるときは両方を直す。 */
export const narration: Narration = {
  // 標準の速さだと D-2 が枠を 0.03 秒はみ出すので、少しだけ速くする。
  voice: { ...defaultVoice, speed: 1.05 },
  lines: [
    {
      cut: 'A-1',
      from: 0.2,
      until: 3,
      text: 'マンホールのふた、なぜ丸いんだろう？',
    },
    {
      cut: 'A-2',
      from: 3.2,
      until: 6,
      text: 'ためしに、四角で作ってみましょう。',
    },
    { cut: 'B-1', from: 6.5, until: 8.5, text: 'うん、ちゃんとはまりますね。' },
    { cut: 'B-2', from: 8.7, until: 11, text: 'ところが、向きを変えると…' },
    { cut: 'B-3', from: 11.8, until: 14, text: 'これは、危ない！' },
    {
      cut: 'C-1',
      from: 14.5,
      until: 18,
      text: '対角線が長いから、通り抜けるんです。',
    },
    {
      cut: 'C-2',
      from: 18.2,
      until: 21,
      text: 'でも円なら、どこでも同じ幅。',
      reading: 'でもえんなら、どこでもおなじはば。',
    },
    {
      cut: 'C-3',
      from: 21.2,
      until: 24.5,
      text: 'だから、どう傾けても引っかかります。',
    },
    { cut: 'D-1', from: 24.7, until: 27, text: 'しかも、転がして運べます。' },
    { cut: 'D-2', from: 27.2, until: 29.5, text: 'ただし、坂では要注意。' },
  ],
}
