import type { ThreeElements } from '@react-three/fiber'
import { ExtrudeGeometry, Path, Shape } from 'three'

import { LID_SIZE, LID_THICKNESS } from './dimensions'
import { distanceToOutline, traceOutline } from './outline'
import { useGeometry } from './useGeometry'

const BEVEL = 0.06
const RIM_OUTER = 5.64
const RIM_INNER = 5.08
const BUMP_COUNT = 7
const BUMP_PITCH = 0.68

const createPlate = (roundness: number): ExtrudeGeometry =>
  new ExtrudeGeometry(
    traceOutline(new Shape(), LID_SIZE - BEVEL * 2, roundness),
    {
      depth: LID_THICKNESS - BEVEL * 2,
      bevelSize: BEVEL,
      bevelThickness: BEVEL,
      bevelSegments: 3,
      curveSegments: 20,
    },
  ).center()

const createRim = (roundness: number): ExtrudeGeometry => {
  const shape = traceOutline(new Shape(), RIM_OUTER, roundness)
  shape.holes.push(traceOutline(new Path(), RIM_INNER, roundness))
  return new ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: false,
    curveSegments: 20,
  }).center()
}

const bumps = Array.from({ length: BUMP_COUNT ** 2 }, (_, i) => ({
  x: ((i % BUMP_COUNT) - (BUMP_COUNT - 1) / 2) * BUMP_PITCH,
  y: (Math.floor(i / BUMP_COUNT) - (BUMP_COUNT - 1) / 2) * BUMP_PITCH,
}))

/** 縁に近い突起ほど小さくし、縁からはみ出すものは消す。 */
const bumpScale = (x: number, y: number, roundness: number): number =>
  Math.min(
    1,
    Math.max(0, (-distanceToOutline(x, y, RIM_INNER, roundness) - 0.12) / 0.2),
  )

/** 裏の補強の長さ。丸いふたでは、中心から離れるほど短い。 */
const ribLength = (offset: number, roundness: number): number => {
  const round = 2 * Math.sqrt(2.6 ** 2 - offset ** 2)
  return 5.2 + (round - 5.2) * roundness
}

type LidProps = Omit<ThreeElements['group'], 'children'> & {
  /** 0 が四角、1 が丸。 */
  readonly roundness: number
  readonly plateColor?: string
  readonly patternColor?: string
}

/**
 * マンホールのふた。何も回さなければ垂直に立ち、表の面が +Z を向く。
 * 模様は実在のデザインを避けた、単純な格子。
 */
export const Lid: React.FC<LidProps> = ({
  roundness,
  plateColor = '#46617c',
  patternColor = '#a3b8cb',
  ...group
}) => {
  const plate = useGeometry(() => createPlate(roundness), [roundness])
  const rim = useGeometry(() => createRim(roundness), [roundness])
  const front = LID_THICKNESS / 2

  return (
    <group {...group}>
      <mesh geometry={plate} castShadow receiveShadow>
        <meshStandardMaterial
          color={plateColor}
          roughness={0.5}
          metalness={0.25}
        />
      </mesh>
      <mesh geometry={rim} position={[0, 0, front]} castShadow receiveShadow>
        <meshStandardMaterial
          color={patternColor}
          roughness={0.5}
          metalness={0.25}
        />
      </mesh>

      {bumps
        .map((bump) => ({
          ...bump,
          scale: bumpScale(bump.x, bump.y, roundness),
        }))
        .filter(({ scale }) => scale > 0.05)
        .map(({ x, y, scale }) => (
          <mesh
            key={`${x},${y}`}
            position={[x, y, front]}
            rotation={[0, 0, Math.PI / 4]}
            scale={scale}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.36, 0.36, 0.14]} />
            <meshStandardMaterial
              color={patternColor}
              roughness={0.5}
              metalness={0.25}
            />
          </mesh>
        ))}

      {[-1.8, 0, 1.8].map((offset) => (
        <group key={offset}>
          <mesh
            position={[offset, 0, -front]}
            scale={[0.26, ribLength(offset, roundness), 0.3]}
            receiveShadow
          >
            <boxGeometry />
            <meshStandardMaterial color="#3a5068" roughness={0.5} />
          </mesh>
          <mesh
            position={[0, offset, -front]}
            scale={[ribLength(offset, roundness), 0.26, 0.3]}
            receiveShadow
          >
            <boxGeometry />
            <meshStandardMaterial color="#3a5068" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
