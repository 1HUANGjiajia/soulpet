import type { MoodId } from '../types'

/**
 * 情绪卡片悬停音乐配置。
 *
 * 素材尚未随项目提供：请把 5 段本地音频放到 `client/public/audio/moods/` 下的对应文件名
 * （运行时 URL 为 `/audio/moods/<file>`）。文件、时长与压缩建议见 `docs/mood-music.md`。
 *
 * - 歌曲与情绪的对应关系是固定的，不要擅自互换；
 * - 每段只取 10–15 秒最有代表性的片段。若提供的文件本身已经剪好，保持 startSec: 0；
 *   若放入的是更长的音频，请把 startSec / endSec 调到代表段（秒）；
 * - gain 是这一首相对主音量的微调，最终音量始终低于 MOOD_MUSIC_VOLUME 的上限。
 */

export interface MoodMusicClip {
  /** 片段起点（秒）。 */
  startSec: number
  /** 片段终点（秒），会被限制在起点之后最多 15 秒。 */
  endSec: number
}

export interface MoodMusicTrack {
  mood: MoodId
  /** 歌名（不含书名号）。 */
  title: string
  /** 演唱者；题目未指定的歌曲留空。 */
  artist: string
  /** 歌名后的补充说明，例如「求求这老天爷」；没有则为空字符串。 */
  note: string
  /** 相对 `client/public` 的本地静态路径。 */
  src: string
  clip: MoodMusicClip
  /** 相对增益（0–1），与 MOOD_MUSIC_VOLUME 相乘。 */
  gain: number
}

/** 主音量：默认保持较低，避免突然出现过大的声音。 */
export const MOOD_MUSIC_VOLUME = 0.24
/** 悬停开始时的淡入时长。 */
export const MOOD_MUSIC_FADE_IN_MS = 280
/** 移开卡片时的淡出时长。 */
export const MOOD_MUSIC_FADE_OUT_MS = 500
/** 片段自然播完时的收尾淡出，避免尾部爆音。 */
export const MOOD_MUSIC_CLIP_END_FADE_MS = 180
/** 单段片段最长播放秒数；短于 10 秒的素材仍可播放，但建议提供 10–15 秒。 */
export const MOOD_MUSIC_CLIP_MAX_SEC = 15
export const MOOD_MUSIC_CLIP_MIN_RECOMMENDED_SEC = 10

/** 需要用户提供的 5 个音频文件（相对 `client/public/audio/moods/`）。 */
export const MOOD_MUSIC_FILES: readonly string[] = [
  'happy.mp3',
  'calm.mp3',
  'tired.mp3',
  'low.mp3',
  'restless.mp3',
]

export const MOOD_MUSIC_TRACKS: Record<MoodId, MoodMusicTrack> = {
  开心: {
    mood: '开心',
    title: '有点甜',
    artist: '汪苏泷',
    note: '',
    src: '/audio/moods/happy.mp3',
    clip: { startSec: 0, endSec: 15 },
    gain: 0.9,
  },
  平静: {
    mood: '平静',
    title: 'Hanabi',
    artist: '',
    note: '',
    src: '/audio/moods/calm.mp3',
    clip: { startSec: 0, endSec: 15 },
    gain: 0.92,
  },
  疲惫: {
    mood: '疲惫',
    title: '情根儿',
    artist: '',
    note: '求求这老天爷',
    src: '/audio/moods/tired.mp3',
    clip: { startSec: 0, endSec: 15 },
    gain: 0.88,
  },
  低落: {
    mood: '低落',
    title: '泪海',
    artist: '',
    note: '',
    src: '/audio/moods/low.mp3',
    clip: { startSec: 0, endSec: 15 },
    gain: 0.9,
  },
  烦躁: {
    mood: '烦躁',
    title: '想自由',
    artist: '',
    note: '',
    src: '/audio/moods/restless.mp3',
    clip: { startSec: 0, endSec: 15 },
    gain: 0.88,
  },
}

export function getMoodMusicTrack(mood: MoodId): MoodMusicTrack {
  return MOOD_MUSIC_TRACKS[mood]
}

/** 展示用标题：如「汪苏泷《有点甜》」「《情根儿》（求求这老天爷）」「《Hanabi》」。 */
export function formatMoodMusicTitle(track: MoodMusicTrack): string {
  const base = `《${track.title}》`
  const note = track.note ? `（${track.note}）` : ''
  return `${track.artist}${base}${note}`
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** 单个音频的实际音量：主音量 × 单曲增益，并封顶在安全范围。 */
export function getMoodMusicVolume(track: MoodMusicTrack): number {
  const gain = Number.isFinite(track.gain) ? clamp(track.gain, 0, 1) : 1
  return Math.round(clamp(MOOD_MUSIC_VOLUME * gain, 0, 0.3) * 1000) / 1000
}

/**
 * 把配置里的片段换算成实际可播区间：
 * - 有真实时长时，起点、终点都不越界，且最长播放 15 秒；
 * - 没有时长（元数据尚未就绪）时，按配置并限制最长 15 秒窗口。
 */
export function resolveMoodMusicClip(
  track: MoodMusicTrack,
  durationSec?: number,
): MoodMusicClip {
  const hasDuration =
    typeof durationSec === 'number' && Number.isFinite(durationSec) && durationSec > 0
  const duration = hasDuration ? (durationSec as number) : null
  const rawStart = Number.isFinite(track.clip.startSec) ? Math.max(0, track.clip.startSec) : 0
  const start = duration !== null ? clamp(rawStart, 0, Math.max(duration - 0.5, 0)) : rawStart
  const desiredEnd =
    Number.isFinite(track.clip.endSec) && track.clip.endSec > start
      ? track.clip.endSec
      : start + MOOD_MUSIC_CLIP_MAX_SEC
  const maxEnd = Math.min(start + MOOD_MUSIC_CLIP_MAX_SEC, duration ?? Number.POSITIVE_INFINITY)
  const end = Math.max(Math.min(desiredEnd, maxEnd), Math.min(start + 0.5, maxEnd))
  return { startSec: start, endSec: end }
}
