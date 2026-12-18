import { useEffect } from 'react'

const SITE_TITLE = 'SoulPet 心屿'
const DEFAULT_TITLE = 'SoulPet 心屿 · 让心情在岛上开花'

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_TITLE}` : DEFAULT_TITLE
  }, [title])
}
