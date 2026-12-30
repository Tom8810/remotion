import { BackSide } from 'three'

import { getSkyTexture } from './textures'

export const Sky: React.FC = () => (
  <mesh>
    <sphereGeometry args={[1200, 48, 32]} />
    <meshBasicMaterial map={getSkyTexture()} side={BackSide} fog={false} />
  </mesh>
)
