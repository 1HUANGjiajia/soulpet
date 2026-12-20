import type { MoodId } from '../types'
import {
  MOOD_MUSIC_CLIP_END_FADE_MS,
  MOOD_MUSIC_FADE_IN_MS,
  MOOD_MUSIC_FADE_OUT_MS,
  getMoodMusicTrack,
  getMoodMusicVolume,
  resolveMoodMusicClip,
} from './moodMusicConfig'

export type MoodMusicStatus = 'idle' | 'loading' | 'playing' | 'blocked' | 'missing' | 'failed'

export interface MoodMusicSnapshot {
  /** 当前真正在出声的情绪；淡出、加载中或失败时为 null。 */
  playingMood: MoodId | null
  status: MoodMusicStatus
  /** 给界面看的一句简短说明；正常播放或空闲时为 null。 */
  notice: string | null
  /** 被浏览器自动播放策略拦下的情绪，用户点击该卡片后可原样重试。 */
  blockedMood: MoodId | null
}

export const MOOD_MUSIC_NOTICE_BLOCKED = '浏览器拦下了自动播放，点一下卡片就能听到。'
export const MOOD_MUSIC_NOTICE_MISSING = '这段乐声还没接入音频文件，选潮色不受影响。'
export const MOOD_MUSIC_NOTICE_FAILED = '这段乐声暂时没能响起，选潮色不受影响。'

/** 只依赖播放器实际用到的那部分 Audio 能力，便于单元测试注入替身。 */
export interface MoodMusicAudio {
  src: string
  preload: string
  currentTime: number
  duration: number
  volume: number
  paused: boolean
  load: () => void
  play: () => Promise<void> | void
  pause: () => void
  addEventListener: (type: string, listener: () => void) => void
  removeEventListener: (type: string, listener: () => void) => void
}

export interface MoodMusicPlayerOptions {
  createAudio?: () => MoodMusicAudio | null
  now?: () => number
  requestFrame?: (callback: (time: number) => void) => number
  cancelFrame?: (handle: number) => void
}

interface FadeState {
  from: number
  to: number
  startedAt: number
  duration: number
  onDone?: () => void
}

const IDLE_SNAPSHOT: MoodMusicSnapshot = {
  playingMood: null,
  status: 'idle',
  notice: null,
  blockedMood: null,
}

function errorName(error: unknown): string {
  if (error && typeof error === 'object' && 'name' in error) {
    return String((error as { name?: unknown }).name ?? '')
  }
  return ''
}

function defaultAudio(): MoodMusicAudio | null {
  if (typeof Audio === 'undefined') return null
  return new Audio()
}

function defaultNow(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now()
  }
  return Date.now()
}

function defaultRequestFrame(callback: (time: number) => void): number {
  if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(callback)
  return 0
}

function defaultCancelFrame(handle: number): void {
  if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(handle)
}

/**
 * 情绪卡片悬停音乐的播放器。
 *
 * - 全站共用一个 Audio 实例：任何时刻最多只有一首在响，切歌前先暂停上一首；
 * - 每次播放带一个递增 token，加载 / play() 的异步结果回来时若已换歌或已离开，直接丢弃，避免快速移动鼠标的竞态；
 * - 开始播放时从 0 淡入到低音量；离开时用约 0.5 秒淡出后暂停；片段到达终点自动淡出停止，不循环；
 * - 浏览器拦截自动播放（NotAllowedError）或本地没有音频文件时只记录一句安静提示，不抛错、不影响选情绪。
 */
export class MoodMusicPlayer {
  private readonly createAudio: () => MoodMusicAudio | null
  private readonly now: () => number
  private readonly requestFrame: (callback: (time: number) => void) => number
  private readonly cancelFrame: (handle: number) => void

  private audio: MoodMusicAudio | null = null
  private snapshot: MoodMusicSnapshot = IDLE_SNAPSHOT
  private listeners = new Set<() => void>()

  /** 当前占用的情绪（加载、播放、被拦截或失败时都算），用于忽略迟到的离开事件。 */
  private activeMood: MoodId | null = null
  private pendingMood: MoodId | null = null
  private pendingToken = 0
  private token = 0
  private clipEndSec = 0
  private fade: FadeState | null = null
  private frame = 0

  constructor(options: MoodMusicPlayerOptions = {}) {
    this.createAudio = options.createAudio ?? defaultAudio
    this.now = options.now ?? defaultNow
    this.requestFrame = options.requestFrame ?? defaultRequestFrame
    this.cancelFrame = options.cancelFrame ?? defaultCancelFrame
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getSnapshot = (): MoodMusicSnapshot => this.snapshot

  private update(patch: Partial<MoodMusicSnapshot>): void {
    const current = this.snapshot
    const next: MoodMusicSnapshot = { ...current, ...patch }
    if (
      next.playingMood === current.playingMood &&
      next.status === current.status &&
      next.notice === current.notice &&
      next.blockedMood === current.blockedMood
    ) {
      return
    }
    this.snapshot = next
    for (const listener of this.listeners) listener()
  }

  private ensureAudio(): MoodMusicAudio | null {
    if (this.audio) return this.audio
    const audio = this.createAudio()
    if (!audio) return null
    audio.preload = 'none'
    audio.addEventListener('loadedmetadata', this.handleLoadedMetadata)
    audio.addEventListener('error', this.handleAudioError)
    audio.addEventListener('ended', this.handleEnded)
    this.audio = audio
    return audio
  }

  private cancelPendingFrame(): void {
    if (this.frame !== 0) {
      this.cancelFrame(this.frame)
      this.frame = 0
    }
  }

  private scheduleFrame(): void {
    if (this.frame !== 0) return
    const handle = this.requestFrame(this.tick)
    this.frame = handle === 0 ? 0 : handle
  }

  private cancelFade(): void {
    this.fade = null
  }

  /** 播放某个情绪歌曲的代表片段；会先立刻停掉上一首。 */
  play(mood: MoodId): void {
    const track = getMoodMusicTrack(mood)
    const token = ++this.token
    this.pendingToken = token
    this.pendingMood = mood
    this.activeMood = mood

    const audio = this.ensureAudio()
    this.cancelFade()
    this.cancelPendingFrame()

    if (!audio) {
      this.pendingMood = null
      this.update({
        playingMood: null,
        status: 'failed',
        notice: MOOD_MUSIC_NOTICE_FAILED,
        blockedMood: null,
      })
      return
    }

    // 单实例播放器：先暂停并静音上一首，再加载新的一首，避免叠音。
    audio.pause()
    try {
      audio.volume = 0
    } catch {
      /* 某些旧浏览器在未加载元数据时不允许写 volume，播放前会再设一次 */
    }

    this.clipEndSec = resolveMoodMusicClip(track).endSec
    this.update({ playingMood: null, status: 'loading', notice: null, blockedMood: null })

    audio.preload = 'auto'
    audio.src = track.src
    audio.load()
  }

  private handleLoadedMetadata = (): void => {
    const audio = this.audio
    const mood = this.pendingMood
    if (!audio || !mood) return
    const token = this.pendingToken
    if (token !== this.token) return

    const track = getMoodMusicTrack(mood)
    const duration =
      typeof audio.duration === 'number' && Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : undefined
    const clip = resolveMoodMusicClip(track, duration)
    this.clipEndSec = clip.endSec

    try {
      audio.currentTime = clip.startSec
    } catch {
      /* 极少数浏览器需要在 canplay 后才可定位，保持从 0 开始即可 */
    }
    try {
      audio.volume = 0
    } catch {
      /* 同上 */
    }

    let result: Promise<void> | void
    try {
      result = audio.play()
    } catch (error) {
      this.handlePlayRejection(error, mood, token)
      return
    }

    if (!result || typeof result.then !== 'function') {
      this.markPlaying(mood, token)
      return
    }
    result.then(
      () => this.markPlaying(mood, token),
      (error: unknown) => this.handlePlayRejection(error, mood, token),
    )
  }

  private markPlaying(mood: MoodId, token: number): void {
    if (token !== this.token || this.pendingMood !== mood) return
    const audio = this.audio
    if (!audio) return
    const track = getMoodMusicTrack(mood)
    this.update({ playingMood: mood, status: 'playing', notice: null, blockedMood: null })
    this.fade = {
      from: audio.volume,
      to: getMoodMusicVolume(track),
      startedAt: this.now(),
      duration: MOOD_MUSIC_FADE_IN_MS,
    }
    this.scheduleFrame()
  }

  private handlePlayRejection(error: unknown, mood: MoodId, token: number): void {
    if (token !== this.token || this.pendingMood !== mood) return
    const audio = this.audio
    this.cancelFade()
    this.cancelPendingFrame()
    this.pendingMood = null
    if (audio) {
      audio.pause()
      try {
        audio.volume = 0
      } catch {
        /* ignore */
      }
    }
    if (this.activeMood !== mood) return

    const name = errorName(error)
    if (name === 'NotAllowedError') {
      this.update({
        playingMood: null,
        status: 'blocked',
        notice: MOOD_MUSIC_NOTICE_BLOCKED,
        blockedMood: mood,
      })
      return
    }
    if (name === 'AbortError') {
      this.activeMood = null
      this.update({ playingMood: null, status: 'idle', notice: null, blockedMood: null })
      return
    }
    this.update({
      playingMood: null,
      status: 'failed',
      notice: MOOD_MUSIC_NOTICE_FAILED,
      blockedMood: null,
    })
  }

  private handleAudioError = (): void => {
    const mood = this.pendingMood ?? this.activeMood
    if (!mood || this.activeMood !== mood) return
    const audio = this.audio
    this.pendingMood = null
    this.cancelFade()
    this.cancelPendingFrame()
    if (audio) {
      audio.pause()
      try {
        audio.volume = 0
      } catch {
        /* ignore */
      }
    }
    this.update({
      playingMood: null,
      status: 'missing',
      notice: MOOD_MUSIC_NOTICE_MISSING,
      blockedMood: null,
    })
  }

  private handleEnded = (): void => {
    if (!this.activeMood) return
    this.pendingMood = null
    this.cancelFade()
    this.cancelPendingFrame()
    const audio = this.audio
    if (audio) {
      try {
        audio.volume = 0
      } catch {
        /* ignore */
      }
    }
    this.activeMood = null
    this.update({ playingMood: null, status: 'idle', notice: null, blockedMood: null })
  }

  /** 鼠标离开当前卡片：淡出并停止；传 mood 时忽略其它卡片迟到的 leave 事件。 */
  stop(mood?: MoodId): void {
    if (mood && this.activeMood !== mood) return
    this.token += 1
    this.pendingMood = null
    this.cancelPendingFrame()
    this.cancelFade()

    const audio = this.audio
    const wasPlaying = Boolean(audio && !audio.paused && this.snapshot.playingMood)

    if (wasPlaying && audio) {
      this.update({ playingMood: null, status: 'idle', blockedMood: null })
      this.fade = {
        from: audio.volume,
        to: 0,
        startedAt: this.now(),
        duration: MOOD_MUSIC_FADE_OUT_MS,
        onDone: () => {
          audio.pause()
          try {
            audio.volume = 0
          } catch {
            /* ignore */
          }
          this.activeMood = null
        },
      }
      this.scheduleFrame()
      return
    }

    if (audio) {
      audio.pause()
      try {
        audio.volume = 0
      } catch {
        /* ignore */
      }
    }
    this.activeMood = null

    const { status } = this.snapshot
    if (status === 'missing' || status === 'failed') {
      // 素材缺失 / 播放失败的提示留在原处，等人读完；下次悬停或关闭开关时清除。
      this.update({ playingMood: null, blockedMood: null })
      return
    }
    this.update({ playingMood: null, status: 'idle', notice: null, blockedMood: null })
  }

  /** 关闭开关、离开页面或切换步骤时立即静音并清空所有状态与提示。 */
  stopImmediate(): void {
    this.token += 1
    this.pendingMood = null
    this.activeMood = null
    this.cancelFade()
    this.cancelPendingFrame()
    const audio = this.audio
    if (audio) {
      audio.pause()
      try {
        audio.volume = 0
        audio.currentTime = 0
      } catch {
        /* ignore */
      }
    }
    this.update(IDLE_SNAPSHOT)
  }

  private startClipTailFade(): void {
    const audio = this.audio
    if (!audio || !this.activeMood) {
      this.activeMood = null
      this.update({ playingMood: null, status: 'idle', blockedMood: null })
      return
    }
    this.fade = {
      from: audio.volume,
      to: 0,
      startedAt: this.now(),
      duration: MOOD_MUSIC_CLIP_END_FADE_MS,
      onDone: () => {
        audio.pause()
        try {
          audio.volume = 0
        } catch {
          /* ignore */
        }
        this.activeMood = null
      },
    }
    this.scheduleFrame()
  }

  private tick = (frameTime: number): void => {
    this.frame = 0
    const audio = this.audio
    if (!audio) return

    if (this.fade) {
      const current = this.fade
      const progress =
        current.duration <= 0
          ? 1
          : Math.min(1, Math.max(0, (frameTime - current.startedAt) / current.duration))
      const eased = progress * progress * (3 - 2 * progress)
      const nextVolume = current.from + (current.to - current.from) * eased
      try {
        audio.volume = Math.min(1, Math.max(0, nextVolume))
      } catch {
        /* ignore */
      }
      if (progress >= 1) {
        this.fade = null
        current.onDone?.()
      }
    }

    if (this.snapshot.playingMood && this.activeMood && !audio.paused) {
      if (this.clipEndSec > 0 && audio.currentTime >= this.clipEndSec - 0.015) {
        this.token += 1
        this.pendingMood = null
        this.update({ playingMood: null, status: 'idle', blockedMood: null })
        this.cancelFade()
        this.startClipTailFade()
        return
      }
      this.scheduleFrame()
    } else if (this.fade) {
      this.scheduleFrame()
    }
  }
}

/** 全站唯一的播放器实例；多个组件同时使用也只会有一个 Audio。 */
export const moodMusicPlayer = new MoodMusicPlayer()
