import { useEffect, useState } from 'react'

function query(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null
  return window.matchMedia('(prefers-reduced-motion: reduce)')
}

/** 让交互层（泡泡生命周期、拖动等）也遵守系统的减少动态效果设置。 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => query()?.matches ?? false)

  useEffect(() => {
    const media = query()
    if (!media) return
    const handleChange = () => setReduced(media.matches)
    handleChange()
    media.addEventListener?.('change', handleChange)
    return () => media.removeEventListener?.('change', handleChange)
  }, [])

  return reduced
}
