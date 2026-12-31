import { AbsoluteFill, Sequence, useVideoConfig } from 'remotion'

import { CutA1 } from './cuts/CutA1'
import { CutA2 } from './cuts/CutA2'
import { CutB1 } from './cuts/CutB1'
import { CutB2 } from './cuts/CutB2'
import { CutC1 } from './cuts/CutC1'
import { CutC2 } from './cuts/CutC2'
import { CutC3 } from './cuts/CutC3'
import { CutD1 } from './cuts/CutD1'
import { CutD2 } from './cuts/CutD2'
import { Soundtrack } from './Soundtrack'

/** 「ロシアはなぜアラスカを売ったのか」。絵コンテは storyboards/AlaskaPurchase.md。 */
export const AlaskaPurchase: React.FC = () => {
  const { fps } = useVideoConfig()

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <Sequence
        name="A-1 なぜアメリカ"
        from={0 * fps}
        durationInFrames={3 * fps}
      >
        <CutA1 />
      </Sequence>
      <Sequence
        name="A-2 もとはロシア領"
        from={3 * fps}
        durationInFrames={3.5 * fps}
      >
        <CutA2 />
      </Sequence>
      <Sequence
        name="B-1 守るお金がない"
        from={6.5 * fps}
        durationInFrames={4 * fps}
      >
        <CutB1 />
      </Sequence>
      <Sequence
        name="B-2 隣はイギリス領"
        from={10.5 * fps}
        durationInFrames={4 * fps}
      >
        <CutB2 />
      </Sequence>
      <Sequence
        name="C-1 アメリカに売る"
        from={14.5 * fps}
        durationInFrames={3.5 * fps}
      >
        <CutC1 />
      </Sequence>
      <Sequence
        name="C-2 720万ドル"
        from={18 * fps}
        durationInFrames={2.5 * fps}
      >
        <CutC2 />
      </Sequence>
      <Sequence
        name="C-3 日本の約4倍"
        from={20.5 * fps}
        durationInFrames={3.5 * fps}
      >
        <CutC3 />
      </Sequence>
      <Sequence
        name="D-1 スワードの愚行"
        from={24 * fps}
        durationInFrames={3.5 * fps}
      >
        <CutD1 />
      </Sequence>
      <Sequence
        name="D-2 金が見つかる"
        from={27.5 * fps}
        durationInFrames={2.5 * fps}
      >
        <CutD2 />
      </Sequence>

      <Soundtrack />
    </AbsoluteFill>
  )
}
