import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DailyQuote, QuoteFavorite } from '../types'
import { todayKey } from '../lib/date'
import { getDailyQuote, msUntilNextLocalMidnight } from '../lib/dailyQuotes'
import { STORAGE_KEYS, loadQuoteFavorites, saveQuoteFavorites } from '../lib/storage'

const FAVORITE_FALLBACK_ERROR = '收藏没能存进这台设备。请检查浏览器是否允许本地存储后再试。'

export interface QuoteFavoriteToggleResult {
  ok: boolean
  /** 成功时表示操作后的状态：true 为已收藏，false 为已取消。 */
  favorited: boolean
}

export interface DailyQuoteController {
  quote: DailyQuote
  dateKey: string
  favorites: QuoteFavorite[]
  isFavorite: boolean
  storageError: string | null
  toggleFavorite: () => QuoteFavoriteToggleResult
  removeFavorite: (quoteId: string) => boolean
}

function errorMessage(error: unknown): string {
  return error instanceof Error && error.message ? error.message : FAVORITE_FALLBACK_ERROR
}

/**
 * 每日一句的本地状态：
 * - 按本地日期确定性选出当天的一句；跨过零点、窗口重新聚焦或从后台回来时自动刷新；
 * - 收藏以整句快照写入 soulpet-quote-favorites，写入成功才更新界面，失败时保留原状并提示；
 * - 监听其它标签页对同一收藏键的修改，避免两个页面各自显示旧列表。
 */
export function useDailyQuote(): DailyQuoteController {
  const [now, setNow] = useState(() => new Date())
  const [favorites, setFavorites] = useState<QuoteFavorite[]>(() => loadQuoteFavorites())
  const favoritesRef = useRef(favorites)
  const [storageError, setStorageError] = useState<string | null>(null)

  const commitFavorites = useCallback((next: QuoteFavorite[]) => {
    favoritesRef.current = next
    setFavorites(next)
  }, [])

  useEffect(() => {
    let midnightTimer = 0

    const tick = () => {
      setNow(new Date())
      window.clearTimeout(midnightTimer)
      // 多等 80ms，确保定时器醒来时已经越过本地零点，而不是停在 23:59:59.999。
      midnightTimer = window.setTimeout(tick, msUntilNextLocalMidnight(new Date()) + 80)
    }

    const resync = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
      window.clearTimeout(midnightTimer)
      tick()
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== STORAGE_KEYS.quoteFavorites) return
      const next = loadQuoteFavorites()
      favoritesRef.current = next
      setFavorites(next)
    }

    midnightTimer = window.setTimeout(tick, msUntilNextLocalMidnight(new Date()) + 80)
    window.addEventListener('focus', resync)
    document.addEventListener('visibilitychange', resync)
    window.addEventListener('storage', handleStorage)

    return () => {
      window.clearTimeout(midnightTimer)
      window.removeEventListener('focus', resync)
      document.removeEventListener('visibilitychange', resync)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const dateKey = todayKey(now)
  const quote = useMemo(() => getDailyQuote(now), [now])
  const isFavorite = useMemo(
    () => favorites.some((item) => item.id === quote.id),
    [favorites, quote.id],
  )

  const toggleFavorite = useCallback((): QuoteFavoriteToggleResult => {
    const current = favoritesRef.current
    const existed = current.some((item) => item.id === quote.id)
    const next = existed
      ? current.filter((item) => item.id !== quote.id)
      : [
          {
            ...quote,
            savedAt: new Date().toISOString(),
            savedDate: dateKey,
          },
          ...current,
        ]

    try {
      saveQuoteFavorites(next)
    } catch (error) {
      setStorageError(errorMessage(error))
      return { ok: false, favorited: existed }
    }

    commitFavorites(next)
    setStorageError(null)
    return { ok: true, favorited: !existed }
  }, [commitFavorites, dateKey, quote])

  const removeFavorite = useCallback(
    (quoteId: string): boolean => {
      const current = favoritesRef.current
      const next = current.filter((item) => item.id !== quoteId)
      if (next.length === current.length) return true

      try {
        saveQuoteFavorites(next)
      } catch (error) {
        setStorageError(errorMessage(error))
        return false
      }

      commitFavorites(next)
      setStorageError(null)
      return true
    },
    [commitFavorites],
  )

  return {
    quote,
    dateKey,
    favorites,
    isFavorite,
    storageError,
    toggleFavorite,
    removeFavorite,
  }
}
