import type { CSSProperties } from 'react'
import type { MoodId } from '../types'

export type MoodGlyphName = 'sun' | 'leaf' | 'moon' | 'rain' | 'wind'

export interface MoodDefinition {
  id: MoodId
  en: string
  glyph: MoodGlyphName
  tone: string
  tint: string
  ink: string
  caption: string
  selfPrompt: string
}

export const MOODS: readonly MoodDefinition[] = [
  {
    id: '开心',
    en: 'Bright',
    glyph: 'sun',
    tone: '#f0c36a',
    tint: '#f7e8c6',
    ink: '#5c421b',
    caption: '今天的你，像月亮身边最亮的那圈潮光。',
    selfPrompt: '今天，哪一件小事让你的心里亮了一点？',
  },
  {
    id: '平静',
    en: 'Still',
    glyph: 'leaf',
    tone: '#7fc2b2',
    tint: '#deeee8',
    ink: '#1f5049',
    caption: '海面很平，我陪你慢慢浮一会儿。',
    selfPrompt: '如果把此刻的平静装进一只瓶子，它是什么颜色的？',
  },
  {
    id: '疲惫',
    en: 'Tired',
    glyph: 'moon',
    tone: '#93a4d4',
    tint: '#e3e8f5',
    ink: '#34446e',
    caption: '把鳍收起来也没关系，洋流会托住你。',
    selfPrompt: '今天，有没有哪一刻你可以什么都不做，只是歇一歇？',
  },
  {
    id: '低落',
    en: 'Low',
    glyph: 'rain',
    tone: '#a892cc',
    tint: '#eae3f3',
    ink: '#4a3a63',
    caption: '潮水退下去的时候，我替你守着那盏灯。',
    selfPrompt: '如果给现在的难过一个形状，它会是什么样的？',
  },
  {
    id: '烦躁',
    en: 'Restless',
    glyph: 'wind',
    tone: '#e28f77',
    tint: '#f7e1d8',
    ink: '#6e3d2e',
    caption: '心里起浪的时候，先在我身边靠一靠。',
    selfPrompt: '这股烦躁，最想提醒你的是什么？',
  },
]

export const MOOD_BY_ID = Object.fromEntries(
  MOODS.map((mood) => [mood.id, mood]),
) as Record<MoodId, MoodDefinition>

export const PET_DEFAULT_MOOD: MoodId = '平静'
export const PET_NO_MOOD_CAPTION = '今天还没落笔。不急，我先替你守着这片海。'

export function isMoodId(value: unknown): value is MoodId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(MOOD_BY_ID, value)
}

export function getMoodDefinition(mood: MoodId | null | undefined): MoodDefinition | null {
  return mood && isMoodId(mood) ? MOOD_BY_ID[mood] : null
}

export function moodCssVars(mood: MoodDefinition): CSSProperties {
  return {
    '--mood-tone': mood.tone,
    '--mood-tint': mood.tint,
    '--mood-ink': mood.ink,
  } as CSSProperties
}
