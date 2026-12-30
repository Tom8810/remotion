import { Audio } from '@remotion/media'
import { interpolate, staticFile, useVideoConfig } from 'remotion'

const clamp = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const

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
        src={staticFile('projects/ManholeLid/narration/A-1.wav')}
        from={0.2 * fps}
      />
      <Audio
        name="声 A-2"
        src={staticFile('projects/ManholeLid/narration/A-2.wav')}
        from={3.2 * fps}
      />
      <Audio
        name="声 B-1"
        src={staticFile('projects/ManholeLid/narration/B-1.wav')}
        from={6.5 * fps}
      />
      <Audio
        name="声 B-2"
        src={staticFile('projects/ManholeLid/narration/B-2.wav')}
        from={8.7 * fps}
      />
      <Audio
        name="声 B-3"
        src={staticFile('projects/ManholeLid/narration/B-3.wav')}
        from={11.8 * fps}
      />
      <Audio
        name="声 C-1"
        src={staticFile('projects/ManholeLid/narration/C-1.wav')}
        from={14.5 * fps}
      />
      <Audio
        name="声 C-2"
        src={staticFile('projects/ManholeLid/narration/C-2.wav')}
        from={18.2 * fps}
      />
      <Audio
        name="声 C-3"
        src={staticFile('projects/ManholeLid/narration/C-3.wav')}
        from={21.2 * fps}
      />
      <Audio
        name="声 D-1"
        src={staticFile('projects/ManholeLid/narration/D-1.wav')}
        from={24.7 * fps}
      />
      <Audio
        name="声 D-2"
        src={staticFile('projects/ManholeLid/narration/D-2.wav')}
        from={27.2 * fps}
      />

      <Audio
        name="効果音 A-2 変形"
        src={staticFile('library/audio/soft-pop.mp3')}
        from={3.5 * fps}
        volume={0.6}
      />
      {/* 本体の音は鳴り始めの約 8 フレーム後。ふたがはまる 208 フレーム目に合わせる。
          声の途中で鳴るので、当たった直後に小さくする。 */}
      <Audio
        name="効果音 B-1 はまる"
        src={staticFile('library/audio/iron-door-clank.mp3')}
        from={205}
        trimBefore={5}
        volume={(frame) => interpolate(frame, [6, 16], [0.45, 0.12], clamp)}
      />
      {/* ふたが目に見えて落ち始める 11.5 秒ごろに鳴らし、先頭の無音は飛ばす。
          遠ざかる音なので、ふたが迫ってくる後半（12.5 秒から）には残さない。 */}
      <Audio
        name="効果音 B-3 落下"
        src={staticFile('library/audio/falling-whistle.mp3')}
        from={344}
        durationInFrames={35}
        trimBefore={4}
        volume={(frame) => interpolate(frame, [18, 34], [0.4, 0], clamp)}
      />
      <Audio
        name="効果音 C-3 引っかかる 1"
        src={staticFile('library/audio/dull-metal-hit.mp3')}
        from={21.6 * fps}
        volume={0.28}
      />
      <Audio
        name="効果音 C-3 引っかかる 2"
        src={staticFile('library/audio/dull-metal-hit.mp3')}
        from={23.2 * fps}
        volume={0.28}
      />
      {/* D-2 に入ったら、遠ざかるように小さくする。 */}
      <Audio
        name="効果音 D-1 転がる"
        src={staticFile('library/audio/drum-can-rolling.mp3')}
        from={24.5 * fps}
        durationInFrames={5.5 * fps}
        volume={(frame) =>
          interpolate(frame, [0, 6, 75, 150, 164], [0, 0.4, 0.4, 0.1, 0], clamp)
        }
      />
      {/* 最後の暗転に合わせて消す。 */}
      <Audio
        name="BGM"
        src={staticFile('library/audio/playful-light-bgm.mp3')}
        durationInFrames={30 * fps}
        volume={(frame) => interpolate(frame, [870, 899], [0.12, 0], clamp)}
      />
    </>
  )
}
