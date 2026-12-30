import { useEffect, useMemo } from 'react'
import type { BufferGeometry } from 'three'

/** 形が変わるたびに作り直し、使い終わった形状を破棄する。 */
export const useGeometry = <T extends BufferGeometry>(
  create: () => T,
  dependencies: readonly unknown[],
): T => {
  const geometry = useMemo(create, dependencies)
  useEffect(() => () => geometry.dispose(), [geometry])
  return geometry
}
