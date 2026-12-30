import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from 'remotion'

import { clamp } from '../scene/clamp'
import { LID_SIZE, LID_THICKNESS } from '../scene/dimensions'
import { Lid } from '../scene/Lid'
import { TopView } from '../scene/TopView'
import { Callout } from '../text/Callout'
import { DimensionLine, Leader } from '../text/DimensionLine'
import { Headline } from '../text/Headline'
import { Label } from '../text/Label'

const Scene: React.FC = () => {
  const frame = useCurrentFrame()
  const slide = { ...clamp, easing: Easing.inOut(Easing.cubic) }

  return (
    <TopView>
      <Lid
        roundness={0}
        position={[0, LID_THICKNESS / 2, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
      {/* 立てたふた。右上から入り、対角線の上に重なる */}
      {frame >= 60 && (
        <Lid
          roundness={0}
          plateColor="#e8622c"
          patternColor="#ffb48f"
          position={[
            interpolate(frame, [60, 84], [10, 0], slide),
            LID_THICKNESS + LID_SIZE / 2 + 0.1,
            interpolate(frame, [60, 84], [-6, 0], slide),
          ]}
          rotation={[
            0,
            interpolate(frame, [66, 84], [0, -Math.PI / 4], slide),
            0,
          ]}
        />
      )}
    </TopView>
  )
}

const Dimensions: React.FC = () => {
  const frame = useCurrentFrame()
  const grow = { ...clamp, easing: Easing.out(Easing.cubic) }

  return (
    <>
      <DimensionLine
        from={[240, 556]}
        to={[840, 556]}
        progress={interpolate(frame, [6, 20], [0, 1], grow)}
      />
      <DimensionLine
        from={[242, 602]}
        to={[838, 1198]}
        progress={interpolate(frame, [28, 46], [0, 1], grow)}
      />
      <Leader
        from={[740, 1262]}
        to={[796, 1156]}
        opacity={interpolate(frame, [42, 47], [0, 1], clamp)}
      />
    </>
  )
}

/** C-1: 対角線は辺より長い。だから、立てたふたが通ってしまう。 */
export const CutC1: React.FC = () => {
  const frame = useCurrentFrame()

  return (
    <AbsoluteFill>
      <Scene />
      <Dimensions />
      <Callout
        name="辺の長さ"
        style={{
          left: 540,
          top: 470,
          opacity: interpolate(frame, [14, 19], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        辺 60cm
      </Callout>
      <Callout
        name="対角線の長さ"
        style={{
          left: 740,
          top: 1290,
          opacity: interpolate(frame, [42, 47], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        対角線 約85cm
      </Callout>
      <Headline
        name="見出し"
        style={{
          opacity: interpolate(frame, [2, 6], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        斜めのほうが長い
      </Headline>
      <Label
        name="紺ラベル"
        style={{
          backgroundColor: '#06243c',
          opacity: interpolate(frame, [54, 59], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        対角線は辺の約1.4倍
      </Label>
    </AbsoluteFill>
  )
}
