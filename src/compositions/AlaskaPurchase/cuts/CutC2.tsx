import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion'

import { cameraAlong } from '../map/camera'
import { clamp } from '../map/clamp'
import { AMERICA_BLUE, BRITAIN_YELLOW, RUSSIA_RED } from '../map/colors'
import { VIEWS } from '../map/views'
import { WorldMap } from '../map/WorldMap'
import { CoinPile } from '../props/CoinPile'
import { Headline } from '../text/Headline'

/** C-2: 硬貨が積み上がった瞬間に、アラスカが赤から青に変わる。 */
export const CutC2: React.FC = () => {
  const frame = useCurrentFrame()
  const camera = cameraAlong(frame, [
    { at: 0, view: VIEWS.southward },
    { at: 22, view: { ...VIEWS.alaskaPriced, width: 3050 } },
    { at: 75, view: VIEWS.alaskaPriced },
  ])
  const others = interpolate(frame, [0, 16], [1, 0], clamp)

  return (
    <AbsoluteFill>
      <WorldMap
        camera={camera}
        dim={interpolate(frame, [0, 16], [0, 0.72], clamp)}
        territories={[
          { shape: 'russia', color: RUSSIA_RED, opacity: others },
          { shape: 'canada', color: BRITAIN_YELLOW, opacity: others },
          { shape: 'america', color: AMERICA_BLUE, opacity: others },
          { shape: 'alaska', color: RUSSIA_RED },
          {
            shape: 'alaska',
            color: AMERICA_BLUE,
            opacity: interpolate(frame, [51, 56], [0, 1], clamp),
            glow: interpolate(frame, [51, 55, 73], [0, 1, 0], clamp),
          },
        ]}
      />
      <AbsoluteFill
        style={{ opacity: interpolate(frame, [68, 75], [1, 0], clamp) }}
      >
        <CoinPile startAt={16} />
      </AbsoluteFill>
      <Headline
        name="上 見出し"
        style={{
          opacity: interpolate(frame, [2, 10, 69, 75], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        お値段、720万ドル
      </Headline>
    </AbsoluteFill>
  )
}
