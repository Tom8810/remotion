import type { Asset } from './types'

/**
 * 複数の動画で使い回す素材のカタログ。public/library/ と対応する。
 * 1 本の動画でしか使わない素材はここに載せず、
 * src/compositions/<動画ID>/assets.ts に同じ形で書く。
 *
 * 記入例:
 *   {
 *     kind: 'video',
 *     file: 'library/video/typing-hands-closeup.mp4',
 *     original: 'library/video/12345.mov',
 *     description: 'ノート PC で文字を打つ手元のアップ。明るいオフィス、人物の顔なし',
 *     origin: {
 *       type: 'external',
 *       url: 'https://example.com/videos/12345',
 *       license: 'Example License（商用可・クレジット不要）',
 *       credit: null,
 *     },
 *     width: 3840,
 *     height: 2160,
 *     durationInSeconds: 12.4,
 *   },
 */
export const assets: readonly Asset[] = [
  {
    kind: 'audio',
    file: 'library/audio/soft-pop.mp3',
    original: 'library/audio/決定ボタンを押す34.mp3',
    description:
      '「ポン」という柔らかく短い電子音。変化や切り替えに合う',
    origin: {
      type: 'external',
      url: 'https://soundeffect-lab.info/sound/button/mp3/decision34.mp3',
      license:
        '効果音ラボ利用規約（商用可・クレジット不要・ファイルの再配布不可・Content ID 登録不可）',
      credit: null,
    },
    durationInSeconds: 1.0,
  },
  {
    kind: 'audio',
    file: 'library/audio/iron-door-clank.mp3',
    original: 'library/audio/鉄の扉を閉める.mp3',
    description:
      '鉄の扉が「ガシャン」と閉まる音。鳴り始めから本体の音まで約 0.27 秒ある',
    origin: {
      type: 'external',
      url: 'https://soundeffect-lab.info/sound/various/mp3/iron-door-close1.mp3',
      license:
        '効果音ラボ利用規約（商用可・クレジット不要・ファイルの再配布不可・Content ID 登録不可）',
      credit: null,
    },
    durationInSeconds: 1.22,
  },
  {
    kind: 'audio',
    file: 'library/audio/falling-whistle.mp3',
    original: 'library/audio/ヒューンと落下.mp3',
    description:
      '物が「ヒューン」と落ちる音。先頭に約 0.14 秒の無音がある',
    origin: {
      type: 'external',
      url: 'https://soundeffect-lab.info/sound/anime/mp3/hyun1.mp3',
      license:
        '効果音ラボ利用規約（商用可・クレジット不要・ファイルの再配布不可・Content ID 登録不可）',
      credit: null,
    },
    durationInSeconds: 2.54,
  },
  {
    kind: 'audio',
    file: 'library/audio/metal-crash.mp3',
    original: 'library/audio/巨大ロボットが倒れる.mp3',
    description:
      '大きな金属が倒れる「ガシャーン」という音。余韻が長い',
    origin: {
      type: 'external',
      url: 'https://soundeffect-lab.info/sound/machine/mp3/giant-robot-down1.mp3',
      license:
        '効果音ラボ利用規約（商用可・クレジット不要・ファイルの再配布不可・Content ID 登録不可）',
      credit: null,
    },
    durationInSeconds: 3.31,
  },
  {
    kind: 'audio',
    file: 'library/audio/dull-metal-hit.mp3',
    original: 'library/audio/ロボットを殴る1.mp3',
    description:
      '金属をたたく短く鈍い音',
    origin: {
      type: 'external',
      url: 'https://soundeffect-lab.info/sound/battle/mp3/machine-hit1.mp3',
      license:
        '効果音ラボ利用規約（商用可・クレジット不要・ファイルの再配布不可・Content ID 登録不可）',
      credit: null,
    },
    durationInSeconds: 1.01,
  },
  {
    kind: 'audio',
    file: 'library/audio/drum-can-rolling.mp3',
    original: 'library/audio/ドラム缶が転がる.mp3',
    description:
      'ドラム缶が「ゴロゴロ」と転がり続ける音',
    origin: {
      type: 'external',
      url: 'https://soundeffect-lab.info/sound/various/mp3/drum-roll1.mp3',
      license:
        '効果音ラボ利用規約（商用可・クレジット不要・ファイルの再配布不可・Content ID 登録不可）',
      credit: null,
    },
    durationInSeconds: 9.61,
  },
  {
    kind: 'audio',
    file: 'library/audio/playful-light-bgm.mp3',
    original: 'library/audio/どれにしよう.mp3',
    description:
      'BGM「どれにしよう」（いまたく）。日常系で音数が少なく、語りの下に敷ける。約 5 秒ごとに短い休みが入る',
    origin: {
      type: 'external',
      url: 'https://dova-s.jp/bgm/detail/12361',
      license:
        'DOVA-SYNDROME 音源利用ライセンス（商用可・クレジットは原則不要・Content ID 登録不可）',
      credit: null,
    },
    durationInSeconds: 116.33,
  },
]
