import { Shape, ShapeGeometry } from 'three'

import { traceOutline } from './outline'
import { getAsphaltTexture } from './textures'
import { useGeometry } from './useGeometry'

type PlainRoadProps = {
  readonly size: number
}

/** 穴のない道路。模様の細かさは、穴のある道路と同じになる。 */
export const PlainRoad: React.FC<PlainRoadProps> = ({ size }) => {
  const geometry = useGeometry(
    () => new ShapeGeometry(traceOutline(new Shape(), size, 0)),
    [size],
  )

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial map={getAsphaltTexture()} roughness={0.95} />
    </mesh>
  )
}
