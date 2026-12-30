import { useMemo } from 'react'
import { Object3D } from 'three'

type SunProps = {
  readonly intensity?: number
  readonly ambient?: number
  /** 光の来る方向。 */
  readonly from?: readonly [number, number, number]
  readonly shadows?: boolean
  /** 影を落とす範囲の中心。ふたが遠くへ動くカットで、ふたの位置を渡す。 */
  readonly center?: readonly [number, number, number]
}

/** 昼の光。立てたふたの表に当たり、影が左奥へ落ちる向き。 */
export const Sun: React.FC<SunProps> = ({
  intensity = 3.4,
  ambient = 1.5,
  from = [13, 34, 19],
  shadows = true,
  center = [0, 0, 0],
}) => {
  const target = useMemo(() => new Object3D(), [])

  return (
    <>
      <hemisphereLight args={['#dcefff', '#8a8f98', ambient]} />
      <group position={[...center]}>
        <primitive object={target} />
        <directionalLight
          target={target}
          position={[...from]}
          intensity={intensity}
          color="#fff3dd"
          castShadow={shadows}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-16}
          shadow-camera-right={16}
          shadow-camera-top={16}
          // 穴の底（-30）まで影を届かせる。
          shadow-camera-bottom={-22}
          shadow-camera-near={1}
          shadow-camera-far={90}
          shadow-bias={-0.0005}
          shadow-normalBias={0.04}
        />
      </group>
    </>
  )
}
