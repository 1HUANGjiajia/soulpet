import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { MoodId } from '../types'
import { moodMusicPlayer } from '../lib/moodMusicPlayer'
import {
  STORAGE_KEYS,
  loadMoodMusicEnabled,
  saveMoodMusicEnabled,
} from '../lib/storage'

type PointerKind = 'touch' | 'hover'

export interface MoodMusicController {
  /** 全局悬停音乐开关（存于 soulpet-mood-music，默认开启）。 */
  enabled: boolean
  /** 当前真正在播放的情绪；没有播放时为 null。 */
  playingMood: MoodId | null
  /** 给界面的一句轻提示（自动播放被拦、素材未接入等）；正常时为 null。 */
  notice: string | null
  /** 切换全局开关：关闭时立刻停止当前音乐并清除提示。 */
  toggle: () => void
  /** 指针进入卡片（仅鼠标 / 触控笔悬停；触屏忽略）。 */
  hoverStart: (mood: MoodId, pointerType: string) => void
  /** 指针离开卡片（仅鼠标 / 触控笔；忽略其它卡片迟到的离开）。 */
  hoverEnd: (mood: MoodId, pointerType: string) => void
  /** 记录本次点击来自触屏还是鼠标/键盘，供 select 判断触屏行为。 */
  rememberPointer: (pointerType: string) => void
  /** 点击 / 轻触卡片时调用（在原有选中逻辑之后）：触屏切换播放，桌面为被拦的自动播放重试。 */
  select: (mood: MoodId) => void
}

function isTouch(pointerType: string): boolean {
  return pointerType === 'touch'
}

/**
 * 首页情绪卡片的悬停音乐。
 * 播放器全站单例，hook 只负责开关偏好、指针语义和页面生命周期清理：
 * - 桌面：hover 播放，离开淡出，切换卡片先停上一首；
 * - 触屏：首次轻触播放，再次轻触同卡片停止，轻触别的卡片换歌；
 * - 页面隐藏、离开首页或组件卸载时立刻停止，不留下背景声音。
 */
export function useMoodMusic(): MoodMusicController {
  const snapshot = useSyncExternalStore(
    moodMusicPlayer.subscribe,
    moodMusicPlayer.getSnapshot,
    moodMusicPlayer.getSnapshot,
  )
  const [enabled, setEnabled] = useState<boolean>(() => loadMoodMusicEnabled())
  const pointerKind = useRef<PointerKind>('hover')

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') moodMusicPlayer.stopImmediate()
    }
    const handlePageHide = () => moodMusicPlayer.stopImmediate()

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('pagehide', handlePageHide)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('pagehide', handlePageHide)
      moodMusicPlayer.stopImmediate()
    }
  }, [])

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== STORAGE_KEYS.moodMusicEnabled) return
      const next = loadMoodMusicEnabled()
      setEnabled(next)
      if (!next) moodMusicPlayer.stopImmediate()
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const toggle = useCallback(() => {
    setEnabled((previous) => {
      const next = !previous
      if (!next) moodMusicPlayer.stopImmediate()
      saveMoodMusicEnabled(next)
      return next
    })
  }, [])

  const hoverStart = useCallback(
    (mood: MoodId, pointerType: string) => {
      if (isTouch(pointerType)) return
      if (!enabled) return
      moodMusicPlayer.play(mood)
    },
    [enabled],
  )

  const hoverEnd = useCallback((mood: MoodId, pointerType: string) => {
    if (isTouch(pointerType)) return
    moodMusicPlayer.stop(mood)
  }, [])

  const rememberPointer = useCallback((pointerType: string) => {
    pointerKind.current = isTouch(pointerType) ? 'touch' : 'hover'
  }, [])

  const select = useCallback(
    (mood: MoodId) => {
      if (!enabled) return
      if (pointerKind.current === 'touch') {
        if (snapshot.playingMood === mood) {
          moodMusicPlayer.stop(mood)
          return
        }
        moodMusicPlayer.play(mood)
        return
      }
      // 桌面 / 键盘：若之前被自动播放策略拦下，借这次点击的用户手势重试当前卡片。
      if (snapshot.status === 'blocked' && snapshot.blockedMood === mood) {
        moodMusicPlayer.play(mood)
      }
    },
    [enabled, snapshot.blockedMood, snapshot.playingMood, snapshot.status],
  )

  return {
    enabled,
    playingMood: snapshot.playingMood,
    notice: enabled ? snapshot.notice : null,
    toggle,
    hoverStart,
    hoverEnd,
    rememberPointer,
    select,
  }
}
