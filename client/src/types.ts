export type MoodId = '开心' | '平静' | '疲惫' | '低落' | '烦躁'

export interface DiaryEntry {
  id: string
  content: string
  mood: MoodId | null
  date: string
}

export interface DiaryDraft {
  content: string
  updatedAt: string
}

export interface CompanionEcho {
  reply: string
  model: string
  createdAt: string
}

export interface TideDay {
  key: string
  weekday: string
  dateLabel: string
  isToday: boolean
  mood: MoodId | null
  hasEntry: boolean
}

export interface GrowthSummary {
  entriesCount: number
  moodDays: number
  streak: number
  totalXp: number
  level: number
  stageName: string
  stageNote: string
  xpInLevel: number
  xpPerLevel: number
  progress: number
  nextStageName: string | null
  xpToNextLevel: number
  week: TideDay[]
}

export type CompanionConnection =
  | 'checking'
  | 'ready'
  | 'unconfigured'
  | 'unreachable'

