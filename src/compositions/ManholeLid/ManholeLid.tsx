import { AbsoluteFill, Sequence, useVideoConfig } from 'remotion'

import { CutA1 } from './cuts/CutA1'
import { CutA2 } from './cuts/CutA2'
import { CutB1 } from './cuts/CutB1'
import { CutB2 } from './cuts/CutB2'
import { CutB3 } from './cuts/CutB3'
import { CutC1 } from './cuts/CutC1'
import { CutC2 } from './cuts/CutC2'
import { CutC3 } from './cuts/CutC3'
import { CutD1 } from './cuts/CutD1'
import { CutD2 } from './cuts/CutD2'
import { Soundtrack } from './Soundtrack'

/** 「マンホールのふたはなぜ丸い？」。絵コンテは storyboards/ManholeLid.md。 */
export const ManholeLid: React.FC = () => {
  const { fps } = useVideoConfig()

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <Sequence name="A-1 問いかけ" durationInFrames={3 * fps}>
        <CutA1 />
      </Sequence>
      <Sequence
        name="A-2 丸から四角へ"
        from={3 * fps}
        durationInFrames={3 * fps}
      >
        <CutA2 />
      </Sequence>
      <Sequence
        name="B-1 はまる"
        from={6 * fps}
        durationInFrames={2.5 * fps}
      >
        <CutB1 />
      </Sequence>
      <Sequence
        name="B-2 立てて回す"
        from={8.5 * fps}
        durationInFrames={2.5 * fps}
      >
        <CutB2 />
      </Sequence>
      <Sequence name="B-3 落ちる" from={11 * fps} durationInFrames={3 * fps}>
        <CutB3 />
      </Sequence>
      <Sequence name="C-1 対角線" from={14 * fps} durationInFrames={4 * fps}>
        <CutC1 />
      </Sequence>
      <Sequence name="C-2 丸の幅" from={18 * fps} durationInFrames={3 * fps}>
        <CutC2 />
      </Sequence>
      <Sequence
        name="C-3 落ちない"
        from={21 * fps}
        durationInFrames={3.5 * fps}
      >
        <CutC3 />
      </Sequence>
      <Sequence
        name="D-1 転がせる"
        from={24.5 * fps}
        durationInFrames={2.5 * fps}
      >
        <CutD1 />
      </Sequence>
      <Sequence name="D-2 坂道" from={27 * fps} durationInFrames={3 * fps}>
        <CutD2 />
      </Sequence>

      <Soundtrack />
    </AbsoluteFill>
  )
}
