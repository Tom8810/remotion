// 声を作るスクリプトが Node で直接読むので、拡張子を省かない。
import { defaultVoice, type Narration } from '../../assets/narration.ts'

/** 文言と時刻は絵コンテの「ナレーション」の表と同じ。変えるときは両方を直す。 */
export const narration: Narration = {
  // C-2 は枠に余裕がないので、少しだけ速くする。
  voice: { ...defaultVoice, speed: 1.05 },
  lines: [
    {
      cut: 'A-1',
      from: 0.2,
      until: 3,
      text: 'アメリカには、大きな飛び地があります。',
    },
    {
      cut: 'A-2',
      from: 3.2,
      until: 6.5,
      text: '持ち主は、海をはさんだ隣の国でした。',
    },
    {
      cut: 'B-1',
      from: 6.7,
      until: 10.5,
      text: '戦争にも負け、軍を置く余裕がありません。',
    },
    {
      cut: 'B-2',
      from: 10.7,
      until: 14.5,
      text: 'イギリスの勢いは、なんとか抑えたい。',
    },
    {
      cut: 'C-1',
      from: 14.7,
      until: 18,
      text: 'そこで、ロシアから話を持ちかけました。',
    },
    {
      cut: 'C-2',
      from: 18.2,
      until: 20.5,
      text: '1ヘクタール、約5セント。',
      reading: 'いちヘクタール、やくごセント。',
    },
    {
      cut: 'C-3',
      from: 20.7,
      until: 24,
      text: '今も、アメリカで一番大きな州です。',
    },
    {
      cut: 'D-1',
      from: 24.2,
      until: 27.5,
      text: '「スワードの冷蔵庫」とも呼ばれました。',
    },
    {
      cut: 'D-2',
      from: 27.7,
      until: 29.7,
      text: '結果は、大当たり。',
    },
  ],
}
