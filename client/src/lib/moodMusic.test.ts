import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  MOOD_MUSIC_CLIP_MAX_SEC,
  MOOD_MUSIC_FADE_IN_MS,
  MOOD_MUSIC_FADE_OUT_MS,
  MOOD_MUSIC_FILES,
  MOOD_MUSIC_TRACKS,
  MOOD_MUSIC_VOLUME,
  formatMoodMusicTitle,
  getMoodMusicTrack,
  getMoodMusicVolume,
  resolveMoodMusicClip,
} from './moodMusicConfig'
import {
  MOOD_MUSIC_NOTICE_BLOCKED,
  MOOD_MUSIC_NOTICE_MISSING,
  MoodMusicPlayer,
} from './moodMusicPlayer'
import type { MoodMusicAudio } from './moodMusicPlayer'
import { MOODS } from './moods'
import {
  STORAGE_KEYS,
  clearAllLocalData,
  loadMoodMusicEnabled,
  saveMoodMusicEnabled,
} from './storage'
import type { MoodId } from '../types'

class FakeAudio implements MoodMusicAudio {
  src = ''
  preload = 'none'
  currentTime = 0
  duration = 15
  volume = 1
  paused = true
  loadCalls = 0
  playCalls = 0
  pauseCalls = 0
  rejectWith: unknown = null
  private listeners = new Map<string, Set<() => void>>()

  load(): void {
    this.loadCalls += 1
  }

  play(): Promise<void> {
    this.playCalls += 1
    if (this.rejectWith) return Promise.reject(this.rejectWith)
    this.paused = false
    return Promise.resolve()
  }

  pause(): void {
    this.pauseCalls += 1
    this.paused = true
  }

  addEventListener(type: string, listener: () => void): void {
    const set = this.listeners.get(type) ?? new Set<() => void>()
    set.add(listener)
    this.listeners.set(type, set)
  }

  removeEventListener(type: string, listener: () => void): void {
    this.listeners.get(type)?.delete(listener)
  }

  emit(type: string): void {
    for (const listener of [...(this.listeners.get(type) ?? [])]) listener()
  }
}

function createHarness() {
  const audio = new FakeAudio()
  const createAudio = vi.fn(() => audio)
  let now = 0
  let nextFrame = 1
  const frames = new Map<number, (time: number) => void>()
  const player = new MoodMusicPlayer({
    createAudio,
    now: () => now,
    requestFrame: (callback) => {
      const id = nextFrame
      nextFrame += 1
      frames.set(id, callback)
      return id
    },
    cancelFrame: (id) => {
      frames.delete(id)
    },
  })

  const flush = async () => {
    await Promise.resolve()
    await Promise.resolve()
  }

  const stepFrame = (time: number) => {
    now = time
    const pending = [...frames.entries()]
    frames.clear()
    for (const [, callback] of pending) callback(time)
  }

  const start = async (mood: MoodId) => {
    player.play(mood)
    audio.emit('loadedmetadata')
    await flush()
  }

  return { audio, player, createAudio, flush, stepFrame, start, frames }
}

describe('情绪卡片悬停音乐配置', () => {
  it('五首歌曲与情绪的对应关系固定，文件路径都在本地 audio/moods 目录', () => {
    const expected: Record<MoodId, { label: string; src: string }> = {
      开心: { label: '汪苏泷《有点甜》', src: '/audio/moods/happy.mp3' },
      平静: { label: '《Hanabi》', src: '/audio/moods/calm.mp3' },
      疲惫: { label: '《情根儿》（求求这老天爷）', src: '/audio/moods/tired.mp3' },
      低落: { label: '《泪海》', src: '/audio/moods/low.mp3' },
      烦躁: { label: '《想自由》', src: '/audio/moods/restless.mp3' },
    }
    const seenSrc = new Set<string>()
    for (const mood of MOODS) {
      const track = getMoodMusicTrack(mood.id)
      expect(track.mood).toBe(mood.id)
      expect(formatMoodMusicTitle(track)).toBe(expected[mood.id].label)
      expect(track.src).toBe(expected[mood.id].src)
      expect(seenSrc.has(track.src)).toBe(false)
      seenSrc.add(track.src)
    }
    expect(MOOD_MUSIC_FILES).toHaveLength(5)
    expect(
      MOOD_MUSIC_FILES.every((file) =>
        MOODS.some((mood) => MOOD_MUSIC_TRACKS[mood.id].src.endsWith(`/${file}`)),
      ),
    ).toBe(true)
  })

  it('片段默认落在 10–15 秒以内，并按时长收拢，不越界', () => {
    for (const mood of MOODS) {
      const track = getMoodMusicTrack(mood.id)
      expect(track.clip.startSec).toBeGreaterThanOrEqual(0)
      const span = track.clip.endSec - track.clip.startSec
      expect(span).toBeGreaterThanOrEqual(10)
      expect(span).toBeLessThanOrEqual(MOOD_MUSIC_CLIP_MAX_SEC)
    }
    const track = getMoodMusicTrack('开心')
    expect(resolveMoodMusicClip(track, 240)).toEqual({ startSec: 0, endSec: 15 })
    expect(resolveMoodMusicClip(track, 11.2)).toEqual({ startSec: 0, endSec: 11.2 })
    expect(resolveMoodMusicClip(track)).toEqual({ startSec: 0, endSec: 15 })

    const laterClip = { ...track, clip: { startSec: 42, endSec: 90 } }
    expect(resolveMoodMusicClip(laterClip, 100)).toEqual({ startSec: 42, endSec: 57 })
    expect(resolveMoodMusicClip(laterClip, 48)).toEqual({ startSec: 42, endSec: 48 })
    expect(resolveMoodMusicClip(laterClip)).toEqual({ startSec: 42, endSec: 57 })

    const shortClip = { ...track, clip: { startSec: 30, endSec: 45 } }
    expect(resolveMoodMusicClip(shortClip, 6)).toEqual({ startSec: 5.5, endSec: 6 })
  })

  it('音量保持低水平，淡入 / 淡出时长符合约定', () => {
    expect(MOOD_MUSIC_VOLUME).toBeGreaterThan(0)
    expect(MOOD_MUSIC_VOLUME).toBeLessThanOrEqual(0.3)
    for (const mood of MOODS) {
      const volume = getMoodMusicVolume(getMoodMusicTrack(mood.id))
      expect(volume).toBeGreaterThan(0.1)
      expect(volume).toBeLessThanOrEqual(0.3)
    }
    expect(MOOD_MUSIC_FADE_IN_MS).toBeGreaterThanOrEqual(150)
    expect(MOOD_MUSIC_FADE_IN_MS).toBeLessThanOrEqual(500)
    expect(MOOD_MUSIC_FADE_OUT_MS).toBe(500)
  })
})

class FakeStorage implements Storage {
  private store = new Map<string, string>()

  get length() {
    return this.store.size
  }

  clear() {
    this.store.clear()
  }

  getItem(key: string) {
    return this.store.has(key) ? (this.store.get(key) as string) : null
  }

  key(index: number) {
    return Array.from(this.store.keys())[index] ?? null
  }

  removeItem(key: string) {
    this.store.delete(key)
  }

  setItem(key: string, value: string) {
    this.store.set(key, String(value))
  }
}

function installStorage(): FakeStorage {
  const storage = new FakeStorage()
  ;(globalThis as unknown as { window?: unknown }).window = { localStorage: storage }
  return storage
}

describe('悬停音乐开关的本地存储', () => {
  let storage: FakeStorage

  beforeEach(() => {
    storage = installStorage()
  })

  it('默认开启；关闭后写入独立键，刷新后保持', () => {
    expect(STORAGE_KEYS.moodMusicEnabled).toBe('soulpet-mood-music')
    expect(loadMoodMusicEnabled()).toBe(true)

    expect(saveMoodMusicEnabled(false)).toBe(true)
    expect(storage.getItem(STORAGE_KEYS.moodMusicEnabled)).toBe('off')
    expect(loadMoodMusicEnabled()).toBe(false)

    expect(saveMoodMusicEnabled(true)).toBe(true)
    expect(storage.getItem(STORAGE_KEYS.moodMusicEnabled)).toBe('on')
    expect(loadMoodMusicEnabled()).toBe(true)
  })

  it('异常值按开启处理，不改动旧数据，清空全部数据时一并清理', () => {
    storage.setItem(
      'soulpet-diaries',
      JSON.stringify([{ id: 'keep', content: '旧信', mood: '平静', date: new Date().toISOString() }]),
    )
    storage.setItem(STORAGE_KEYS.moodMusicEnabled, 'something-weird')
    expect(loadMoodMusicEnabled()).toBe(true)
    expect(storage.getItem('soulpet-diaries')).toContain('旧信')

    saveMoodMusicEnabled(false)
    clearAllLocalData()
    expect(storage.getItem(STORAGE_KEYS.moodMusicEnabled)).toBeNull()
    expect(loadMoodMusicEnabled()).toBe(true)
  })
})

describe('悬停音乐播放器', () => {
  it('只用单个 Audio 实例，加载后从 0 淡入到低音量并播放', async () => {
    const { audio, player, createAudio, stepFrame } = createHarness()
    expect(player.getSnapshot()).toMatchObject({ playingMood: null, status: 'idle', notice: null })

    player.play('开心')
    expect(player.getSnapshot().status).toBe('loading')
    expect(audio.src).toBe('/audio/moods/happy.mp3')
    expect(audio.paused).toBe(true)
    expect(audio.loadCalls).toBe(1)
    expect(createAudio).toHaveBeenCalledTimes(1)

    audio.emit('loadedmetadata')
    await Promise.resolve()
    await Promise.resolve()

    expect(player.getSnapshot()).toMatchObject({
      playingMood: '开心',
      status: 'playing',
      notice: null,
    })
    expect(audio.paused).toBe(false)
    expect(audio.volume).toBe(0)

    stepFrame(140)
    const mid = audio.volume
    const target = getMoodMusicVolume(getMoodMusicTrack('开心'))
    expect(mid).toBeGreaterThan(0)
    expect(mid).toBeLessThan(target)

    stepFrame(280)
    expect(audio.volume).toBeCloseTo(target, 5)
    expect(audio.volume).toBeLessThanOrEqual(0.24)
  })

  it('切歌时先暂停上一首，同一时刻只有一首在响', async () => {
    const { audio, player, createAudio, start } = createHarness()
    await start('开心')
    expect(player.getSnapshot().playingMood).toBe('开心')

    const pausesBefore = audio.pauseCalls
    player.play('平静')
    expect(audio.pauseCalls).toBeGreaterThan(pausesBefore)
    expect(audio.paused).toBe(true)
    expect(audio.volume).toBe(0)
    expect(player.getSnapshot()).toMatchObject({ playingMood: null, status: 'loading' })
    expect(audio.src).toBe('/audio/moods/calm.mp3')

    audio.emit('loadedmetadata')
    await Promise.resolve()
    await Promise.resolve()
    expect(player.getSnapshot().playingMood).toBe('平静')
    expect(createAudio).toHaveBeenCalledTimes(1)
  })

  it('快速移动鼠标时，过期的那次加载或播放结果会被丢弃', async () => {
    const { audio, player, flush, start } = createHarness()
    player.play('开心')
    player.play('烦躁')
    // 第一次加载的元数据事件已过期：此时只应为「烦躁」加载
    audio.emit('loadedmetadata')
    await flush()
    expect(audio.src).toBe('/audio/moods/restless.mp3')
    expect(player.getSnapshot().playingMood).toBe('烦躁')

    // 旧的 play() Promise 在被切走后拒绝 / 解析，都不应改变当前状态
    await start('低落')
    expect(player.getSnapshot().playingMood).toBe('低落')
  })

  it('离开卡片用 0.5 秒淡出后暂停；其它卡片迟到的 leave 会被忽略', async () => {
    const { audio, player, start, stepFrame } = createHarness()
    await start('低落')
    stepFrame(300)
    expect(audio.volume).toBeGreaterThan(0)

    player.stop('开心')
    expect(player.getSnapshot().playingMood).toBe('低落')

    player.stop('低落')
    expect(player.getSnapshot().playingMood).toBeNull()
    expect(audio.paused).toBe(false)

    stepFrame(550)
    const during = audio.volume
    expect(during).toBeGreaterThan(0)
    expect(during).toBeLessThan(getMoodMusicVolume(getMoodMusicTrack('低落')))

    stepFrame(800)
    expect(audio.paused).toBe(true)
    expect(audio.volume).toBe(0)
    expect(player.getSnapshot().status).toBe('idle')
  })

  it('片段播到终点自动淡出停止，不循环', async () => {
    const { audio, player, start, stepFrame, frames } = createHarness()
    await start('开心')
    stepFrame(280)
    expect(audio.volume).toBeGreaterThan(0)

    audio.currentTime = 14.99
    stepFrame(300)
    expect(player.getSnapshot().playingMood).toBeNull()
    expect(player.getSnapshot().status).toBe('idle')

    stepFrame(480)
    expect(audio.paused).toBe(true)
    expect(audio.volume).toBe(0)
    expect(frames.size).toBe(0)
    expect(audio.currentTime).toBe(14.99)
  })

  it('真实时长更短时，片段终点跟随音频时长', async () => {
    const { audio, player, start, stepFrame } = createHarness()
    audio.duration = 10.4
    await start('平静')
    stepFrame(280)
    audio.currentTime = 10.2
    stepFrame(300)
    expect(player.getSnapshot().playingMood).toBe('平静')
    audio.currentTime = 10.39
    stepFrame(320)
    expect(player.getSnapshot().playingMood).toBeNull()
  })

  it('浏览器拦截自动播放时优雅提示，点击重试可恢复', async () => {
    const { audio, player, flush, frames } = createHarness()
    audio.rejectWith = Object.assign(new Error('blocked'), { name: 'NotAllowedError' })
    player.play('开心')
    audio.emit('loadedmetadata')
    await flush()

    expect(player.getSnapshot()).toMatchObject({
      playingMood: null,
      status: 'blocked',
      notice: MOOD_MUSIC_NOTICE_BLOCKED,
      blockedMood: '开心',
    })
    expect(audio.paused).toBe(true)

    audio.rejectWith = null
    player.play('开心')
    audio.emit('loadedmetadata')
    await flush()
    expect(player.getSnapshot()).toMatchObject({
      playingMood: '开心',
      status: 'playing',
      notice: null,
      blockedMood: null,
    })
    expect(frames.size).toBeGreaterThan(0)
  })

  it('没有音频文件或加载失败时只给出提示，不显示正在播放', () => {
    const { audio, player } = createHarness()
    player.play('疲惫')
    audio.emit('error')
    expect(player.getSnapshot()).toMatchObject({
      playingMood: null,
      status: 'missing',
      notice: MOOD_MUSIC_NOTICE_MISSING,
    })
    expect(audio.paused).toBe(true)

    // 离开卡片后提示仍在；别的卡片 leave 不影响
    player.stop('开心')
    expect(player.getSnapshot().notice).toBe(MOOD_MUSIC_NOTICE_MISSING)
    player.stop('疲惫')
    expect(player.getSnapshot().notice).toBe(MOOD_MUSIC_NOTICE_MISSING)

    // 再次悬停别的卡片会清除旧提示
    player.play('开心')
    expect(player.getSnapshot()).toMatchObject({ status: 'loading', notice: null })
    audio.emit('loadedmetadata')
    expect(audio.src).toBe('/audio/moods/happy.mp3')
  })

  it('加载途中离开会取消本次播放，且关闭开关立即静音清空状态', async () => {
    const { audio, player, flush } = createHarness()
    player.play('烦躁')
    player.stop('烦躁')
    expect(player.getSnapshot().status).toBe('idle')
    audio.emit('loadedmetadata')
    await flush()
    expect(audio.playCalls).toBe(0)

    player.play('开心')
    audio.emit('loadedmetadata')
    await flush()
    expect(player.getSnapshot().playingMood).toBe('开心')

    player.stopImmediate()
    expect(player.getSnapshot()).toEqual({
      playingMood: null,
      status: 'idle',
      notice: null,
      blockedMood: null,
    })
    expect(audio.paused).toBe(true)
    expect(audio.volume).toBe(0)
  })

  it('订阅者在状态变化时收到通知，取消订阅后不再通知', async () => {
    const { player, start, audio } = createHarness()
    const listener = vi.fn()
    const unsubscribe = player.subscribe(listener)
    await start('开心')
    expect(listener).toHaveBeenCalled()
    const callsAfterPlay = listener.mock.calls.length
    player.stopImmediate()
    expect(listener.mock.calls.length).toBeGreaterThan(callsAfterPlay)
    unsubscribe()
    const callsAfterUnsubscribe = listener.mock.calls.length
    player.play('平静')
    audio.emit('error')
    expect(listener.mock.calls.length).toBe(callsAfterUnsubscribe)
  })
})
