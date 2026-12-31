import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion'

import { cameraAlong, toScreen } from '../map/camera'
import { clamp } from '../map/clamp'
import { AMERICA_BLUE, BRITAIN_YELLOW, RUSSIA_RED } from '../map/colors'
import { VIEWS } from '../map/views'
import { WorldMap } from '../map/WorldMap'
import { Contract } from '../props/Contract'
import { Headline } from '../text/Headline'
import { PlaceName } from '../text/PlaceName'
import { Year } from '../text/Year'

/** C-1: 契約書が、アラスカからアメリカ本土へ弧を描いて飛ぶ。 */
export const CutC1: React.FC = () => {
  const frame = useCurrentFrame()
  const camera = cameraAlong(frame, [
    { at: 0, view: VIEWS.frontier },
    { at: 40, view: { ...VIEWS.southward, width: 6650 } },
    { at: 105, view: VIEWS.southward },
  ])
  const flight = interpolate(frame, [42, 74], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  })
  const [fromX, fromY] = toScreen(camera, [-152, 64])
  const [toX, toY] = toScreen(camera, [-108, 44.5])
  // 2 点の間を、海の側へふくらむ弧で結ぶ。
  const controlX = fromX - 40
  const controlY = toY - 60
  const arc = (t: number, a: number, b: number, c: number): number =>
    (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c

  return (
    <AbsoluteFill>
      <WorldMap
        camera={camera}
        territories={[
          { shape: 'russia', color: RUSSIA_RED },
          { shape: 'canada', color: BRITAIN_YELLOW },
          {
            shape: 'america',
            color: AMERICA_BLUE,
            opacity: interpolate(frame, [14, 28], [0, 1], clamp),
            glow: interpolate(
              frame,
              [14, 26, 44, 72, 78, 98],
              [0, 1, 0, 0, 1, 0],
              clamp,
            ),
          },
          { shape: 'alaska', color: RUSSIA_RED },
        ]}
        frontierGlow={interpolate(frame, [0, 14], [0.7, 0], clamp)}
      />
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        {Array.from({ length: 24 }, (_, i) => (i + 0.5) / 24)
          .filter((t) => t < flight)
          .map((t) => (
            <circle
              key={t}
              cx={arc(t, fromX, controlX, toX)}
              cy={arc(t, fromY, controlY, toY)}
              r={5}
              fill="#fff6d8"
              opacity={interpolate(frame, [90, 99], [0.9, 0], clamp)}
            />
          ))}
      </svg>
      <Contract
        style={{
          left: arc(flight, fromX, controlX, toX),
          top: arc(flight, fromY, controlY, toY),
          rotate: `${interpolate(flight, [0, 0.5, 1], [-8, 14, -4])}deg`,
          scale: interpolate(frame, [32, 40, 99, 105], [0, 1, 1, 0], clamp),
        }}
      />
      <Year
        name="表示 年号"
        style={{
          opacity: interpolate(frame, [2, 10, 99, 105], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        1867年
      </Year>
      <Headline
        name="上 見出し"
        style={{
          opacity: interpolate(frame, [2, 10, 99, 105], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        {'それなら、\nアメリカに売ろう'}
      </Headline>
      <PlaceName
        name="表示 アメリカ"
        style={{
          left: toScreen(camera, [-103, 34.8])[0],
          top: toScreen(camera, [-103, 34.8])[1],
          opacity: interpolate(frame, [22, 30, 99, 105], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        アメリカ
      </PlaceName>
    </AbsoluteFill>
  )
}
