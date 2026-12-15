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
    tone: '#e2a15a',
    tint: '#f7e6c8',
    ink: '#6b4721',
    caption: '今天的你，像被晨光轻轻抱住了。',
    selfPrompt: '今天，哪一件小事让你的心里亮了一点？',
  },
  {
    id: '平静',
    en: 'Still',
    glyph: 'leaf',
    tone: '#7fa390',
    tint: '#e0ece4',
    ink: '#31503f',
    caption: '风很轻。我陪你在这里，慢慢待一会儿。',
    selfPrompt: '如果把此刻的平静装进一只瓶子，它是什么颜色的？',
  },
  {
    id: '疲惫',
    en: 'Tired',
    glyph: 'moon',
    tone: '#829bb6',
    tint: '#e1e8f1',
    ink: '#33465e',
    caption: '累了就把脚步放慢，我替你守着这片岸。',
    selfPrompt: '今天，有没有哪一刻你可以什么都不做，只是歇一歇？',
  },
  {
    id: '低落',
    en: 'Low',
    glyph: 'rain',
    tone: '#a78caf',
    tint: '#ebe1ee',
    ink: '#513c59',
    caption: '潮水也有退下去的时候。没关系，我等你。',
    selfPrompt: '如果给现在的难过一个形状，它会是什么样的？',
  },
  {
    id: '烦躁',
    en: 'Restless',
    glyph: 'wind',
    tone: '#d98c73',
    tint: '#f6dfd5',
    ink: '#733f2f',
    caption: '心里有小浪在翻。先在这里靠一会儿，好吗？',
    selfPrompt: '这股烦躁，最想提醒你的是什么？',
  },
]

export const MOOD_BY_ID = Object.fromEntries(
  MOODS.map((mood) => [mood.id, mood]),
) as Record<MoodId, MoodDefinition>

export const PET_DEFAULT_MOOD: MoodId = '平静'
export const PET_NO_MOOD_CAPTION = '今天的潮汐还没有落笔。不急，我先陪你待一会儿。'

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

