import type { DiaryEntry, GrowthSummary, MoodId, TideDay } from '../types'
import { getLastSevenDays, parseDate, shiftDateKey, toDateKey, todayKey } from './date'

export const XP_PER_ENTRY = 12
export const XP_PER_MOOD_DAY = 4
export const XP_PER_LEVEL = 100

export interface GrowthStage {
  level: number
  name: string
  note: string
}

export const GROWTH_STAGES: readonly GrowthStage[] = [
  {
    level: 1,
    name: '初遇的微光',
    note: '一切从一句「你好」开始。',
  },
  {
    level: 2,
    name: '岸边的低语',
    note: '你的心事，开始有了回声。',
  },
  {
    level: 3,
    name: '潮汐的同行者',
    note: '你们已经一起看过几次潮起潮落。',
  },
  {
    level: 4,
    name: '岛屿的守望者',
    note: '棉花糖的灯，会为更多夜晚亮着。',
  },
  {
    level: 5,
    name: '星海的灯塔',
    note: '每一封信，都让这座小岛更亮一点。',
  },
]

function stageForLevel(level: number): GrowthStage {
  const index = Math.min(Math.max(level, 1), GROWTH_STAGES.length) - 1
  return GROWTH_STAGES[index]
}

function uniqueActiveDates(
  entries: readonly DiaryEntry[],
  moodHistory: Readonly<Record<string, MoodId>>,
  now: Date,
): Set<string> {
  const dates = new Set<string>()
  const limit = toDateKey(now)

  for (const entry of entries) {
    const date = parseDate(entry.date)
    if (!date) continue
    const key = toDateKey(date)
    if (key <= limit) dates.add(key)
  }

  for (const key of Object.keys(moodHistory)) {
    if (key <= limit) dates.add(key)
  }

  return dates
}

function calculateStreak(activeDates: ReadonlySet<string>, now: Date): number {
  const today = todayKey(now)
  const yesterday = shiftDateKey(today, -1)
  const latestActive = activeDates.has(today)
    ? today
    : activeDates.has(yesterday)
      ? yesterday
      : null

  if (!latestActive) return 0

  let streak = 0
  let cursor = latestActive
  while (activeDates.has(cursor)) {
    streak += 1
    cursor = shiftDateKey(cursor, -1)
  }
  return streak
}

function countEntryDates(entries: readonly DiaryEntry[], now: Date): Set<string> {
  const dates = new Set<string>()
  const limit = toDateKey(now)

  for (const entry of entries) {
    const date = parseDate(entry.date)
    if (!date) continue
    const key = toDateKey(date)
    if (key <= limit) dates.add(key)
  }

  return dates
}

export function buildGrowthSummary(
  entries: readonly DiaryEntry[],
  moodHistory: Readonly<Record<string, MoodId>>,
  now = new Date(),
): GrowthSummary {
  const entriesCount = entries.length
  const moodDays = Object.keys(moodHistory).length
  const totalXp = entriesCount * XP_PER_ENTRY + moodDays * XP_PER_MOOD_DAY
  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1
  const xpInLevel = totalXp % XP_PER_LEVEL
  const stage = stageForLevel(level)
  const nextStage = GROWTH_STAGES.find((item) => item.level === level + 1) ?? null
  const activeDates = uniqueActiveDates(entries, moodHistory, now)
  const activeEntryDates = countEntryDates(entries, now)

  const week: TideDay[] = getLastSevenDays({
    now,
    activeEntryDates,
    moods: moodHistory,
  })

  return {
    entriesCount,
    moodDays,
    streak: calculateStreak(activeDates, now),
    totalXp,
    level,
    stageName: stage.name,
    stageNote: stage.note,
    xpInLevel,
    xpPerLevel: XP_PER_LEVEL,
    progress: xpInLevel / XP_PER_LEVEL,
    nextStageName: nextStage?.name ?? null,
    xpToNextLevel: XP_PER_LEVEL - xpInLevel,
    week,
  }
}

