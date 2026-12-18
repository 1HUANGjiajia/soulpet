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
    tone: '#e5a95f',
    tint: '#f8e6c6',
    ink: '#6a471e',
    caption: '今天的你，像被第一缕晨光轻轻抱住。',
    selfPrompt: '今天，哪一件小事让你的心里亮了一点？',
  },
  {
    id: '平静',
    en: 'Still',
    glyph: 'leaf',
    tone: '#7fa28f',
    tint: '#e1ece3',
    ink: '#31513f',
    caption: '风停在叶尖上，我陪你再坐一会儿。',
    selfPrompt: '如果把此刻的平静装进一只瓶子，它是什么颜色的？',
  },
  {
    id: '疲惫',
    en: 'Tired',
    glyph: 'moon',
    tone: '#8ca1c1',
    tint: '#e4e9f3',
    ink: '#35465f',
    caption: '把脚步放慢也没关系，这里的云很软。',
    selfPrompt: '今天，有没有哪一刻你可以什么都不做，只是歇一歇？',
  },
  {
    id: '低落',
    en: 'Low',
    glyph: 'rain',
    tone: '#ab90bf',
    tint: '#ede3f1',
    ink: '#523c5d',
    caption: '云层偶尔会低下来，我替你提着灯。',
    selfPrompt: '如果给现在的难过一个形状，它会是什么样的？',
  },
  {
    id: '烦躁',
    en: 'Restless',
    glyph: 'wind',
    tone: '#df8e76',
    tint: '#f9e0d5',
    ink: '#743d2b',
    caption: '心里起风的时候，先在这里靠一靠。',
    selfPrompt: '这股烦躁，最想提醒你的是什么？',
  },
]

export const MOOD_BY_ID = Object.fromEntries(
  MOODS.map((mood) => [mood.id, mood]),
) as Record<MoodId, MoodDefinition>

export const PET_DEFAULT_MOOD: MoodId = '平静'
export const PET_NO_MOOD_CAPTION = '今天还没落笔。不急，我先替你看着花园。'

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
