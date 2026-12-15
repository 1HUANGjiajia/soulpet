import type { MoodId } from '../types'

const WEEKDAY_LONG = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
const WEEKDAY_SHORT = ['日', '一', '二', '三', '四', '五', '六']

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function todayKey(now = new Date()): string {
  return toDateKey(now)
}

export function parseDate(value: string): Date | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function dateKeyToLocalDate(key: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key)
  if (!match) return null
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return Number.isNaN(date.getTime()) ? null : date
}

export function shiftDateKey(key: string, deltaDays: number): string {
  const date = dateKeyToLocalDate(key)
  if (!date) return key
  date.setDate(date.getDate() + deltaDays)
  return toDateKey(date)
}

export function formatTodayLabel(now = new Date()): string {
  return `${now.getMonth() + 1}月${now.getDate()}日 · ${WEEKDAY_LONG[now.getDay()]}`
}

export function formatTime(iso: string): string {
  const date = parseDate(iso)
  if (!date) return ''
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function formatEntryDate(value: string, now = new Date()): string {
  const date = parseDate(value)
  if (!date) return '日期未知'

  const sameYear = date.getFullYear() === now.getFullYear()
  const sameMonth = sameYear && date.getMonth() === now.getMonth()
  const sameDate = sameMonth && date.getDate() === now.getDate()

  if (sameDate) return `今天 ${formatTime(value)}`

  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()
  ) {
    return `昨天 ${formatTime(value)}`
  }

  if (sameYear) return `${date.getMonth() + 1}月${date.getDate()}日`
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}

export interface LastSevenDaysOptions {
  now?: Date
  activeEntryDates?: ReadonlySet<string>
  moods?: Readonly<Record<string, MoodId | null | undefined>>
}

export function getLastSevenDays({
  now = new Date(),
  activeEntryDates = new Set<string>(),
  moods = {},
}: LastSevenDaysOptions = {}) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now)
    date.setDate(now.getDate() - (6 - index))
    const key = toDateKey(date)
    const mood = moods[key]

    return {
      key,
      weekday: `周${WEEKDAY_SHORT[date.getDay()]}`,
      dateLabel: `${date.getMonth() + 1}/${date.getDate()}`,
      isToday: key === toDateKey(now),
      mood: mood ?? null,
      hasEntry: activeEntryDates.has(key),
    }
  })
}
