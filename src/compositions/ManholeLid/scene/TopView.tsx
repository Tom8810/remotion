import { ThreeCanvas } from '@remotion/three'
import { useVideoConfig } from 'remotion'

import { Camera } from './Camera'
import { Sun } from './Sun'
import { getFloorTexture } from './textures'

type TopViewProps = {
  readonly children: React.ReactNode
}

/**
 * 紺の床を真上から見る、説明用の場面。
 * ふたの上の面で 1 単位（10cm）が 100px、原点が画面の (540, 900) になる。
 * 寸法線を画面の座標で重ねられるよう、遠くから狭い画角で撮って歪みをなくす。
 */
export const TopView: React.FC<TopViewProps> = ({ children }) => {
  const { width, height } = useVideoConfig()

  return (
    <ThreeCanvas width={width} height={height} shadows="percentage">
      <Camera
        fov={5}
        up={[0, 0, -1]}
        position={[0, 220.4, 0.6]}
        target={[0, 0, 0.6]}
      />
      {/* 影が寸法線の邪魔をしないよう、ほぼ真上から照らす */}
      <Sun intensity={2} ambient={1.4} from={[4, 40, 5]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial map={getFloorTexture()} roughness={0.9} />
      </mesh>
      {children}
    </ThreeCanvas>
  )
}
