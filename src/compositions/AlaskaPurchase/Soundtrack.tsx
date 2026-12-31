import { Audio } from '@remotion/media'
import { interpolate, staticFile, useVideoConfig } from 'remotion'

import { clamp } from './map/clamp'

/**
 * 声、効果音、BGM。時刻は動画の先頭からで、絵コンテの「音」と同じ。
 * 音量は声を 1 とした割合。volume に渡す関数の frame は、その音の始まりを 0 とする。
 */
export const Soundtrack: React.FC = () => {
  const { fps } = useVideoConfig()

  return (
    <>
      <Audio
        name="声 A-1"
        src={staticFile('projects/AlaskaPurchase/narration/A-1.wav')}
        from={0.2 * fps}
      />
      <Audio
        name="声 A-2"
        src={staticFile('projects/AlaskaPurchase/narration/A-2.wav')}
        from={3.2 * fps}
      />
      <Audio
        name="声 B-1"
        src={staticFile('projects/AlaskaPurchase/narration/B-1.wav')}
        from={6.7 * fps}
      />
      <Audio
        name="声 B-2"
        src={staticFile('projects/AlaskaPurchase/narration/B-2.wav')}
        from={10.7 * fps}
      />
      <Audio
        name="声 C-1"
        src={staticFile('projects/AlaskaPurchase/narration/C-1.wav')}
        from={14.7 * fps}
      />
      <Audio
        name="声 C-2"
        src={staticFile('projects/AlaskaPurchase/narration/C-2.wav')}
        from={18.2 * fps}
      />
      <Audio
        name="声 C-3"
        src={staticFile('projects/AlaskaPurchase/narration/C-3.wav')}
        from={20.7 * fps}
      />
      <Audio
        name="声 D-1"
        src={staticFile('projects/AlaskaPurchase/narration/D-1.wav')}
        from={24.2 * fps}
      />
      <Audio
        name="声 D-2"
        src={staticFile('projects/AlaskaPurchase/narration/D-2.wav')}
        from={27.7 * fps}
      />

      <Audio
        name="効果音 A-1 アラスカが光る"
        src={staticFile('library/audio/glass-chime.mp3')}
        from={0.8 * fps}
        volume={0.35}
      />
      {/* いちばん大きく鳴るところを、契約書が最も速く飛ぶ 16.4 秒に合わせる。 */}
      <Audio
        name="効果音 C-1 契約書が飛ぶ"
        src={staticFile('library/audio/page-flip.mp3')}
        from={16.2 * fps}
        trimBefore={14}
        volume={0.45}
      />
      {/* 鳴り始めの約 0.2 秒後から響く。最初の硬貨が着く 18.8 秒に合わせる。 */}
      <Audio
        name="効果音 C-2 硬貨"
        src={staticFile('library/audio/coins-jingle.mp3')}
        from={18.6 * fps}
        volume={0.5}
      />
      {/* 本体の音は鳴り始めの約 0.2 秒後。色が変わる 19.7 秒に合わせる。 */}
      <Audio
        name="効果音 C-2 青に変わる"
        src={staticFile('library/audio/cash-register-ding.mp3')}
        from={19.5 * fps}
        volume={0.4}
      />
      <Audio
        name="効果音 C-3 日本 1"
        src={staticFile('library/audio/soft-pop.mp3')}
        from={21.5 * fps}
        volume={0.35}
      />
      <Audio
        name="効果音 C-3 日本 2"
        src={staticFile('library/audio/soft-pop.mp3')}
        from={21.8 * fps}
        volume={0.35}
      />
      <Audio
        name="効果音 C-3 日本 3"
        src={staticFile('library/audio/soft-pop.mp3')}
        from={22.1 * fps}
        volume={0.35}
      />
      <Audio
        name="効果音 C-3 日本 4"
        src={staticFile('library/audio/soft-pop.mp3')}
        from={22.4 * fps}
        volume={0.35}
      />
      {/* 「バサッ」と鳴るところを、紙が目に見えて滑り込む 24.2 秒に合わせる。 */}
      <Audio
        name="効果音 D-1 新聞"
        src={staticFile('library/audio/newspaper-snap.mp3')}
        from={24 * fps}
        trimBefore={31}
        volume={0.35}
      />
      {/* 最後の暗転に合わせて消す。 */}
      <Audio
        name="効果音 D-2 金が光る"
        src={staticFile('library/audio/long-wind-chime.mp3')}
        from={28 * fps}
        durationInFrames={1.9 * fps}
        volume={(frame) => interpolate(frame, [36, 56], [0.6, 0], clamp)}
      />
      {/* 元の音が小さめの曲なので、目安の 0.15 より大きくする。 */}
      <Audio
        name="BGM"
        src={staticFile('library/audio/mysterious-piano-synth-bgm.mp3')}
        durationInFrames={30 * fps}
        volume={(frame) => interpolate(frame, [870, 898], [0.25, 0], clamp)}
      />
    </>
  )
}
