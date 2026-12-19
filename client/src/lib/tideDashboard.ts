import { getLastSevenDays, toDateKey } from '@/lib/date'
import { isMoodId, MOODS } from '@/lib/moods'
import { loadDiaries } from '@/lib/storage'
import type { DiaryEntry, MoodId } from '@/types'

export interface TideDashboardDay {
  key: string
  weekday: string
  dateLabel: string
  fullDateLabel: string
  count: number
  barPercent: number
  isToday: boolean
}

export interface TideDashboardData {
  days: TideDashboardDay[]
  total: number
  activeDays: number
  moodCounts: Record<MoodId, number>
  moodlessCount: number
  rangeLabel: string
}

export interface TideDashboardLoadResult {
  ok: boolean
  data: TideDashboardData | null
  error: string | null
}

function createMoodCounts(): Record<MoodId, number> {
  const counts = {} as Record<MoodId, number>
  for (const mood of MOODS) counts[mood.id] = 0
  return counts
}

/**
 * 统计最近 7 个自然日（含今天）的信件。
 * 只使用传入的信件数据，不读取其它来源；没有信件的日期保持 0。
 * 缺少或不合法的情绪统一归入 moodlessCount，日期无法解析的记录直接跳过。
 */
export function buildTideDashboard(
  entries: readonly DiaryEntry[],
  now = new Date(),
): TideDashboardData {
  const moodCounts = createMoodCounts()
  const days: TideDashboardDay[] = getLastSevenDays({ now }).map((day) => ({
    key: day.key,
    weekday: day.weekday,
    dateLabel: day.dateLabel,
    fullDateLabel: `${day.dateLabel.replace('/', '月')}日`,
    count: 0,
    barPercent: 0,
    isToday: day.isToday,
  }))
  const daysByKey = new Map(days.map((day) => [day.key, day]))
  let total = 0
  let moodlessCount = 0

  for (const entry of entries) {
    const date = new Date(entry.date)
    if (Number.isNaN(date.getTime())) continue

    const day = daysByKey.get(toDateKey(date))
    if (!day) continue

    day.count += 1
    total += 1
    if (entry.mood && isMoodId(entry.mood)) moodCounts[entry.mood] += 1
    else moodlessCount += 1
  }

  const maxCount = days.reduce((max, day) => Math.max(max, day.count), 0)
  for (const day of days) {
    day.barPercent = maxCount > 0 ? (day.count / maxCount) * 100 : 0
  }

  return {
    days,
    total,
    activeDays: days.filter((day) => day.count > 0).length,
    moodCounts,
    moodlessCount,
    rangeLabel: `${days[0].fullDateLabel} — ${days[6].fullDateLabel}`,
  }
}

/** 每次打开都从现有 soulpet-diaries 重新读取，删除信件后自动反映新数据。 */
export function loadTideDashboard(now = new Date()): TideDashboardLoadResult {
  const loaded = loadDiaries()
  if (!loaded.ok) {
    return { ok: false, data: null, error: loaded.error }
  }
  return { ok: true, data: buildTideDashboard(loaded.value, now), error: null }
}
