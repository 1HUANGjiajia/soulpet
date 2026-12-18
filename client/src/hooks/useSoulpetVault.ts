import { useCallback, useMemo, useState } from 'react'
import type { CompanionEcho, DiaryEntry, GrowthSummary, MoodId } from '../types'
import { buildGrowthSummary } from '../lib/growth'
import { isMoodId } from '../lib/moods'
import {
  MAX_DIARY_CHARS,
  appendDiaryEntry,
  createEntryId,
  deriveMoodHistoryFromEntries,
  loadDiaries,
  loadEchoes,
  loadMoodHistory,
  saveEcho,
  saveMoodHistory,
} from '../lib/storage'
import { todayKey } from '../lib/date'

interface VaultState {
  entries: DiaryEntry[]
  savedMoods: Record<string, MoodId>
  moodHistory: Record<string, MoodId>
  echoes: Record<string, CompanionEcho>
  diariesReadable: boolean
  diaryError: string | null
  warning: string | null
}

export type SaveDiaryResult =
  | { ok: true; entry: DiaryEntry }
  | { ok: false; message: string }

export type ActionResult = { ok: true } | { ok: false; message: string }

function loadVault(): VaultState {
  const diaries = loadDiaries()
  const storedMoods = loadMoodHistory()
  const derivedMoods = diaries.ok ? deriveMoodHistoryFromEntries(diaries.value) : {}
  const warnings = [diaries.ok ? null : diaries.error, storedMoods.ok ? null : storedMoods.error].filter(
    (item): item is string => Boolean(item),
  )

  return {
    entries: diaries.value,
    savedMoods: storedMoods.value,
    moodHistory: {
      ...derivedMoods,
      ...storedMoods.value,
    },
    echoes: loadEchoes(),
    diariesReadable: diaries.ok,
    diaryError: diaries.ok ? null : diaries.error,
    warning: warnings.length > 0 ? Array.from(new Set(warnings)).join(' ') : null,
  }
}

function messageFromError(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

export function useSoulpetVault() {
  const [state, setState] = useState<VaultState>(loadVault)
  const dateKey = todayKey()
  const todayMood = state.moodHistory[dateKey] ?? null

  const growth: GrowthSummary = useMemo(
    () => buildGrowthSummary(state.entries, state.moodHistory),
    [state.entries, state.moodHistory],
  )

  const selectMood = useCallback((mood: MoodId): ActionResult => {
    if (!isMoodId(mood)) {
      return { ok: false, message: '这个心情选项似乎不太对，请换一个试试。' }
    }

    const key = todayKey()

    const nextSaved = { ...state.savedMoods, [key]: mood }

    try {
      saveMoodHistory(nextSaved)
      setState((previous) => ({
        ...previous,
        savedMoods: nextSaved,
        moodHistory: { ...previous.moodHistory, [key]: mood },
      }))
      return { ok: true }
    } catch (error) {
      return {
        ok: false,
        message: messageFromError(error, '这次心情没有存进本地，请稍后再试。'),
      }
    }
  }, [state.savedMoods])

  const saveDiary = useCallback(
    (rawContent: string): SaveDiaryResult => {
      const content = rawContent.trim()

      if (!content) {
        return { ok: false, message: '先写下一点今天的心情，再把它收好。' }
      }

      if (content.length > MAX_DIARY_CHARS) {
        return {
          ok: false,
          message: `这封信有点长，请控制在 ${MAX_DIARY_CHARS} 字以内。`,
        }
      }

      if (!state.diariesReadable) {
        return {
          ok: false,
          message:
            state.diaryError ??
            '本机里的旧日记暂时无法读取。为了保护原来的内容，这次没有写入。',
        }
      }

      const entry: DiaryEntry = {
        id: createEntryId(),
        content,
        mood: todayMood,
        date: new Date().toISOString(),
      }

      try {
        const nextEntries = appendDiaryEntry(entry)
        setState((previous) => ({
          ...previous,
          entries: nextEntries,
        }))
        return { ok: true, entry }
      } catch (error) {
        return {
          ok: false,
          message: messageFromError(error, '这次没有保存成功，草稿还留着，请再试一次。'),
        }
      }
    },
    [state.diariesReadable, state.diaryError, todayMood],
  )

  const recordEcho = useCallback((entryId: string, echo: CompanionEcho): ActionResult => {
    setState((previous) => ({
      ...previous,
      echoes: { ...previous.echoes, [entryId]: echo },
    }))

    try {
      saveEcho(entryId, echo)
      return { ok: true }
    } catch (error) {
      return {
        ok: false,
        message: messageFromError(error, '回信已经显示，但没能写入本地存储。'),
      }
    }
  }, [])

  const dismissWarning = useCallback(() => {
    setState((previous) => ({ ...previous, warning: null }))
  }, [])

  return {
    entries: state.entries,
    moodHistory: state.moodHistory,
    todayMood,
    echoes: state.echoes,
    growth,
    warning: state.warning,
    diariesReadable: state.diariesReadable,
    diaryError: state.diaryError,
    selectMood,
    saveDiary,
    recordEcho,
    dismissWarning,
  }
}

export type SoulpetVaultValue = ReturnType<typeof useSoulpetVault>
