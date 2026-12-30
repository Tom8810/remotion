import { BackSide, DoubleSide, ExtrudeGeometry, Path, Shape } from 'three'

import {
  FRAME_SIZE,
  HOLE_SIZE,
  LID_THICKNESS,
  NECK_BOTTOM,
  SEAT_SIZE,
  SHAFT_BOTTOM,
  SHAFT_RADIUS,
} from './dimensions'
import { Ladder } from './Ladder'
import { traceOutline } from './outline'
import { getAsphaltTexture, getConcreteTexture } from './textures'
import { useGeometry } from './useGeometry'

const GROUND_SIZE = 900

type SlabProps = {
  readonly size: number
  readonly sizeRoundness: number
  readonly holeSize: number
  readonly holeRoundness: number
  readonly bottom: number
  readonly depth: number
  readonly children: React.ReactNode
}

/** 穴の開いた水平な板。 */
const Slab: React.FC<SlabProps> = ({
  size,
  sizeRoundness,
  holeSize,
  holeRoundness,
  bottom,
  depth,
  children,
}) => {
  const geometry = useGeometry(() => {
    const shape = traceOutline(new Shape(), size, sizeRoundness)
    shape.holes.push(traceOutline(new Path(), holeSize, holeRoundness))
    return new ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: 20,
    })
  }, [size, sizeRoundness, holeSize, holeRoundness, depth])

  return (
    <mesh
      geometry={geometry}
      position={[0, bottom, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      castShadow
      receiveShadow
    >
      {children}
    </mesh>
  )
}

type HoleProps = {
  /** 0 が四角、1 が丸。ふたと同じ値を渡す。 */
  readonly roundness: number
}

/** 穴の開いた道路と、その下のたて穴。 */
export const Hole: React.FC<HoleProps> = ({ roundness }) => {
  const shaftHeight = NECK_BOTTOM - SHAFT_BOTTOM

  return (
    <group>
      <Slab
        size={GROUND_SIZE}
        sizeRoundness={0}
        holeSize={FRAME_SIZE}
        holeRoundness={roundness}
        bottom={-LID_THICKNESS}
        depth={LID_THICKNESS}
      >
        <meshStandardMaterial map={getAsphaltTexture()} roughness={0.95} />
      </Slab>
      <Slab
        size={FRAME_SIZE}
        sizeRoundness={roundness}
        holeSize={SEAT_SIZE}
        holeRoundness={roundness}
        bottom={-LID_THICKNESS + 0.03}
        depth={LID_THICKNESS}
      >
        <meshStandardMaterial color="#8a95a2" roughness={0.5} metalness={0.25} />
      </Slab>
      <Slab
        size={SHAFT_RADIUS * 2.2}
        sizeRoundness={0}
        holeSize={HOLE_SIZE}
        holeRoundness={roundness}
        bottom={NECK_BOTTOM}
        depth={-LID_THICKNESS - NECK_BOTTOM}
      >
        <meshStandardMaterial color="#77818d" roughness={0.8} side={DoubleSide} />
      </Slab>

      <mesh position={[0, NECK_BOTTOM - shaftHeight / 2, 0]} receiveShadow>
        <cylinderGeometry
          args={[SHAFT_RADIUS, SHAFT_RADIUS, shaftHeight, 64, 1, true]}
        />
        <meshStandardMaterial
          map={getConcreteTexture()}
          roughness={0.9}
          side={BackSide}
        />
      </mesh>
      <mesh
        position={[0, SHAFT_BOTTOM, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[SHAFT_RADIUS, 64]} />
        <meshStandardMaterial color="#2b3846" roughness={0.35} />
      </mesh>

      {/* 見上げたときに見出しと重ならないよう +X 側に置く */}
      <group rotation={[0, -Math.PI / 2, 0]}>
        <Ladder count={8} />
      </group>
    </group>
  )
}
