import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  CompanionEcho,
  DiaryEntry,
  EmotionAnalysisRecord,
  GrowthSummary,
  MemoryCandidate,
  MemoryExtractionState,
  MoodId,
  PetBehavior,
  PetBehaviorRecord,
  PetChatMessage,
  PetCompanionState,
  PetInteractionKind,
  SoulpetMeta,
  UserMemory,
} from '../types'
import { buildGrowthSummary } from '../lib/growth'
import { isMoodId } from '../lib/moods'
import { derivePetBehavior } from '../lib/pet'
import {
  getBehaviorPriority,
  mapAnalysisToBehavior,
  mapMoodToBehavior,
  normalizeBaseBehavior,
  PET_STATE_META,
  pickBehaviorPhrase,
  resolveUnlockedBehaviorFromList,
} from '../lib/petBehavior'
import {
  applyAnalysisReaction,
  applyMoodReaction,
  applyPetInteraction,
  appendPetChatMessage,
  claimRestReward,
  createDefaultPetState,
  createPetId,
  markPetGreeting,
  markRestEnd,
  markRestStart,
  migrateLegacyPetState,
  pickLatestAnalysis,
  recoverPetEnergy,
  removeEntryFromPetState,
  setPetPhrase,
  syncPetDaily,
  syncPetGrowth,
} from '../lib/petState'
import { buildCompanionUnlocks, countInteractions } from '../lib/experiences'
import { mergeMemoryCandidates } from '../lib/memory'
import {
  MAX_DIARY_CHARS,
  STORAGE_SCHEMA_VERSION,
  appendDiaryEntry,
  clearAllLocalData,
  clearMemoryStorage,
  createDefaultMeta,
  createEntryId,
  deleteMemoryById,
  deriveMoodHistoryFromEntries,
  loadAnalyses,
  loadDiaries,
  loadEchoes,
  loadMemories,
  loadMeta,
  loadMoodHistory,
  loadPetBehavior,
  loadPetState,
  migrateMeta,
  purgeEntry,
  saveAnalysisRecord,
  saveEcho,
  saveMemories,
  saveMeta,
  saveMoodHistory,
  savePetBehavior,
  savePetState,
} from '../lib/storage'
import { todayKey } from '../lib/date'
import { usePetBehaviorController } from './usePetBehaviorController'

interface LevelUpState {
  from: number
  to: number
}

interface VaultState {
  entries: DiaryEntry[]
  savedMoods: Record<string, MoodId>
  moodHistory: Record<string, MoodId>
  echoes: Record<string, CompanionEcho>
  analyses: Record<string, EmotionAnalysisRecord>
  memories: UserMemory[]
  /** 旧版行为记录，继续保存，避免旧版本逻辑失效。 */
  pet: PetBehaviorRecord | null
  /** 新的完整宠物状态：心情、亲密度、精力、互动、解锁动作与聊天。 */
  petState: PetCompanionState
  meta: SoulpetMeta
  diariesReadable: boolean
  diaryError: string | null
  warning: string | null
  levelUp: LevelUpState | null
}

export type SaveDiaryResult =
  | { ok: true; entry: DiaryEntry }
  | { ok: false; message: string }

export type ActionResult = { ok: true } | { ok: false; message: string }

export type MemoryExtractionResult =
  | { ok: true; added: number; merged: number }
  | { ok: false; message: string }

export interface PetInteractionActionResult {
  ok: boolean
  gain: number
  accepted: boolean
  phrase: string
  behavior: PetBehavior | null
  kind: PetInteractionKind
  count: number
  message?: string
}

const STALE_REST_MS = 6 * 60 * 60 * 1000

function loadVault(): VaultState {
  const now = new Date()
  const diaries = loadDiaries()
  const storedMoods = loadMoodHistory()
  const derivedMoods = diaries.ok ? deriveMoodHistoryFromEntries(diaries.value) : {}
  const warnings = [diaries.ok ? null : diaries.error, storedMoods.ok ? null : storedMoods.error].filter(
    (item): item is string => Boolean(item),
  )

  const entries = diaries.value
  const moodHistory: Record<string, MoodId> = {
    ...derivedMoods,
    ...storedMoods.value,
  }

  // 迁移旧数据：只补写版本号、lastSeenLevel 与已解锁动作，不触碰原有的日记 / 心情 / 回信。
  const growth = buildGrowthSummary(entries, moodHistory)
  const echoes = loadEchoes()
  const memories = loadMemories()
  const analyses = loadAnalyses()
  const petRecord = loadPetBehavior()
  const storedUnlocks = buildCompanionUnlocks(
    countInteractions({ entries, echoes, memories }),
  )
  const migrated = migrateMeta(
    loadMeta(),
    growth.level,
    storedUnlocks.filter((unlock) => unlock.unlocked).map((unlock) => unlock.id),
  )
  if (migrated.changed) {
    try {
      saveMeta(migrated.meta)
    } catch {
      // 元信息写入失败不影响本次读取；下次打开会再尝试迁移。
    }
  }

  // 宠物状态：先读新键；没有就只从旧记录推导初始值，不修改任何旧键。
  const petStateLoad = loadPetState(now)
  let petStateChanged: boolean
  let petState: PetCompanionState
  if (!petStateLoad.ok || !petStateLoad.value) {
    if (!petStateLoad.ok && petStateLoad.error) warnings.push(petStateLoad.error)
    petState = migrateLegacyPetState({
      now,
      todayMood: moodHistory[todayKey(now)] ?? null,
      legacyPet: petRecord,
      latestAnalysis: pickLatestAnalysis(analyses),
      growthLevel: growth.level,
      entryCount: entries.length,
      moodDayCount: Object.keys(moodHistory).length,
      echoCount: Object.keys(echoes).length,
      memoryCount: memories.length,
    })
    petStateChanged = true
  } else {
    petState = petStateLoad.value
    petStateChanged = petStateLoad.migrated
  }

  const growthSynced = syncPetGrowth(petState, growth.level)
  if (growthSynced !== petState) {
    petState = growthSynced
    petStateChanged = true
  }
  const dailySynced = syncPetDaily(petState, now)
  if (dailySynced !== petState) {
    petState = dailySynced
    petStateChanged = true
  }
  petState = recoverPetEnergy(petState, now)

  // 离开太久时不要把宠物永远留在休息模式，刷新后回到清醒状态。
  if (petState.resting) {
    const restStarted = Date.parse(petState.restStartedAt ?? '')
    if (!Number.isFinite(restStarted) || now.getTime() - restStarted > STALE_REST_MS) {
      petState = markRestEnd(petState, now)
      petStateChanged = true
    }
  }

  if (petStateChanged) {
    try {
      savePetState(petState)
    } catch (error) {
      warnings.push(messageFromError(error, '宠物状态没能写入本地存储。'))
    }
  }

  return {
    entries,
    savedMoods: storedMoods.value,
    moodHistory,
    echoes,
    analyses,
    memories,
    pet: petRecord,
    petState,
    meta: migrated.meta,
    diariesReadable: diaries.ok,
    diaryError: diaries.ok ? null : diaries.error,
    warning: warnings.length > 0 ? Array.from(new Set(warnings)).join(' ') : null,
    levelUp: null,
  }
}

function messageFromError(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

export function useSoulpetVault() {
  const [state, setState] = useState<VaultState>(loadVault)
  // 所有写入都通过 commit 同步更新 ref，保证连续 await 的回调总能读到最新数据。
  const stateRef = useRef(state)

  const commit = useCallback((next: VaultState) => {
    stateRef.current = next
    setState(next)
  }, [])

  const dateKey = todayKey()
  const todayMood = state.moodHistory[dateKey] ?? null

  const growth: GrowthSummary = useMemo(
    () => buildGrowthSummary(state.entries, state.moodHistory),
    [state.entries, state.moodHistory],
  )

  // 学会的陪伴动作统一在这里算一次，首页 / 回信 / 成长页共用同一份结果。
  const interactions = useMemo(
    () =>
      countInteractions({
        entries: state.entries,
        echoes: state.echoes,
        memories: state.memories,
      }),
    [state.entries, state.echoes, state.memories],
  )
  const unlocks = useMemo(() => buildCompanionUnlocks(interactions), [interactions])
  const unlockedActions = useMemo(
    () => unlocks.filter((unlock) => unlock.unlocked).map((unlock) => unlock.id),
    [unlocks],
  )
  // 刚学会、还没播过首次展示动效的动作；老数据迁移时已对齐，不会一打开就重播。
  const freshUnlocks = useMemo(
    () => unlockedActions.filter((id) => !state.meta.celebratedUnlocks.includes(id)),
    [unlockedActions, state.meta.celebratedUnlocks],
  )

  const {
    runtime: petBehavior,
    trigger: triggerPetBehavior,
    setBase: setPetBehaviorBase,
    enterRest: enterPetRestMode,
    exitRest: exitPetRestMode,
    releaseTemporary: releasePetTemporary,
    reset: resetPetBehavior,
  } = usePetBehaviorController(state.petState.baseBehavior, state.petState.resting)

  /** 写入宠物状态并同步到 React；写入失败只提示，不打断用户正在做的事。 */
  const applyPetState = useCallback(
    (
      updater: (petState: PetCompanionState) => PetCompanionState,
      extra: Partial<VaultState> = {},
    ): { ok: boolean; state: PetCompanionState; message?: string } => {
      const current = stateRef.current
      const nextPetState = updater(current.petState)
      let message: string | undefined
      if (nextPetState !== current.petState) {
        try {
          savePetState(nextPetState)
        } catch (error) {
          message = messageFromError(error, '宠物状态没能写入本地存储。')
        }
      }
      commit({
        ...current,
        ...extra,
        petState: nextPetState,
        ...(message ? { warning: message } : {}),
      })
      return { ok: !message, state: nextPetState, ...(message ? { message } : {}) }
    },
    [commit],
  )

  useEffect(() => {
    if (freshUnlocks.length === 0) return
    const timer = setTimeout(() => {
      const current = stateRef.current
      const celebrated = Array.from(
        new Set([...current.meta.celebratedUnlocks, ...freshUnlocks]),
      )
      if (celebrated.length === current.meta.celebratedUnlocks.length) return
      const nextMeta: SoulpetMeta = {
        ...current.meta,
        schemaVersion: STORAGE_SCHEMA_VERSION,
        celebratedUnlocks: celebrated,
        updatedAt: new Date().toISOString(),
      }
      try {
        saveMeta(nextMeta)
      } catch {
        // 元信息写不进去时，本次会话内也不重播；下次打开再试。
      }
      commit({ ...current, meta: nextMeta })
    }, 3400)
    return () => clearTimeout(timer)
  }, [freshUnlocks, commit])

  // 等级提升时弹出一次成长动画；老数据迁移时 lastSeenLevel 已对齐当前等级，不会误触发。
  useEffect(() => {
    const current = stateRef.current
    if (current.levelUp) return
    if (
      current.meta.schemaVersion >= STORAGE_SCHEMA_VERSION &&
      current.meta.lastSeenLevel >= 1 &&
      growth.level > current.meta.lastSeenLevel
    ) {
      commit({ ...current, levelUp: { from: current.meta.lastSeenLevel, to: growth.level } })
    }
  }, [growth.level, state.meta.schemaVersion, state.meta.lastSeenLevel, state.levelUp, commit])

  // 成长等级变化时同步宠物阶段与已解锁动作；已学会的动作只增不减。
  useEffect(() => {
    const current = stateRef.current
    const nextPetState = syncPetGrowth(current.petState, growth.level)
    if (nextPetState === current.petState) return
    let warning: string | null = null
    try {
      savePetState(nextPetState)
    } catch (error) {
      warning = messageFromError(error, '宠物状态没能写入本地存储。')
    }
    commit({
      ...current,
      petState: nextPetState,
      ...(warning ? { warning } : {}),
    })
  }, [growth.level, commit])

  const selectMood = useCallback(
    (mood: MoodId): ActionResult => {
      if (!isMoodId(mood)) {
        return { ok: false, message: '这个心情选项似乎不太对，请换一个试试。' }
      }

      const now = new Date()
      const key = todayKey(now)
      const current = stateRef.current
      const nextSaved = { ...current.savedMoods, [key]: mood }

      try {
        saveMoodHistory(nextSaved)

        // 手动心情立即改变棉花糖的底态与一句低语；AI 真正读懂后还会再调整一次。
        const behavior = normalizeBaseBehavior(
          resolveUnlockedBehaviorFromList(
            mapMoodToBehavior(mood),
            current.petState.unlockedBehaviors,
          ),
        )
        const phrase = pickBehaviorPhrase(behavior, current.petState.interactions.mood + 1)
        const nextPet = applyPetInteraction(
          applyMoodReaction(current.petState, { mood, behavior, phrase, now }),
          'mood',
          { now },
        ).state

        let warning: string | null = null
        try {
          savePetState(nextPet)
        } catch (error) {
          warning = messageFromError(error, '宠物状态没能写入本地存储。')
        }

        commit({
          ...current,
          savedMoods: nextSaved,
          moodHistory: { ...current.moodHistory, [key]: mood },
          petState: nextPet,
          ...(warning ? { warning } : {}),
        })
        setPetBehaviorBase(behavior, { priority: 55, source: 'mood', now: now.getTime() })
        return { ok: true }
      } catch (error) {
        return {
          ok: false,
          message: messageFromError(error, '这次心情没有存进本地，请稍后再试。'),
        }
      }
    },
    [commit, setPetBehaviorBase],
  )

  /**
   * 日记的第一阶段反馈：不等待 AI，仅根据用户手动选择的心情立即行动。
   * 这条路径不读日记正文，也不产生任何 AI 调用。
   */
  const buildDiaryReaction = useCallback(
    (
      entry: DiaryEntry,
      now: Date,
    ): { state: PetCompanionState; behavior: PetBehavior | null; phrase: string } => {
      const current = stateRef.current
      let nextPet = current.petState
      let behavior: PetBehavior | null = null

      if (entry.mood) {
        behavior = normalizeBaseBehavior(
          resolveUnlockedBehaviorFromList(
            mapMoodToBehavior(entry.mood),
            nextPet.unlockedBehaviors,
          ),
        )
        const phrase = pickBehaviorPhrase(
          behavior,
          nextPet.interactions.diary + nextPet.interactions.mood + 1,
        )
        nextPet = applyMoodReaction(nextPet, {
          mood: entry.mood,
          behavior,
          phrase,
          now,
        })
      } else {
        nextPet = setPetPhrase(nextPet, {
          text: '信收好了。等你想让我读一读，我再靠近。',
          source: 'diary',
          now,
          entryId: entry.id,
        })
      }

      const interaction = applyPetInteraction(nextPet, 'diary', {
        now,
        sourceId: entry.id,
      })
      return { state: interaction.state, behavior, phrase: interaction.state.lastPhrase }
    },
    [],
  )

  /**
   * 用户点击「请棉花糖回信」时先播放第一阶段的即时反应（例如刚关掉 AI、网络很慢），
   * 同一个 entry 的亲密度只记一次；AI 返回后再由 saveAnalysis 做第二阶段调整。
   */
  const beginDiaryReaction = useCallback(
    (entry: DiaryEntry): ActionResult => {
      const now = new Date()
      const reaction = buildDiaryReaction(entry, now)
      let warning: string | null = null
      try {
        savePetState(reaction.state)
      } catch (error) {
        warning = messageFromError(error, '宠物状态没能写入本地存储。')
      }
      commit({
        ...stateRef.current,
        petState: reaction.state,
        ...(warning ? { warning } : {}),
      })
      if (reaction.behavior) {
        setPetBehaviorBase(reaction.behavior, {
          priority: 60,
          source: 'diary',
          now: now.getTime(),
        })
      }
      return warning ? { ok: false, message: warning } : { ok: true }
    },
    [buildDiaryReaction, commit, setPetBehaviorBase],
  )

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

      const current = stateRef.current
      if (!current.diariesReadable) {
        return {
          ok: false,
          message:
            current.diaryError ??
            '本机里的旧日记暂时无法读取。为了保护原来的内容，这次没有写入。',
        }
      }

      const now = new Date()
      const entry: DiaryEntry = {
        id: createEntryId(),
        content,
        mood: current.moodHistory[todayKey(now)] ?? null,
        date: now.toISOString(),
      }

      try {
        const nextEntries = appendDiaryEntry(entry)
        // 手记先安全落盘，再让棉花糖做即时反应；宠物状态写入失败也不会丢掉日记。
        const reaction = buildDiaryReaction(entry, now)
        let warning: string | null = null
        try {
          savePetState(reaction.state)
        } catch (error) {
          warning = messageFromError(error, '手记已经收好，但宠物状态没能写入本地存储。')
        }
        commit({
          ...current,
          entries: nextEntries,
          petState: reaction.state,
          ...(warning ? { warning } : {}),
        })
        if (reaction.behavior) {
          setPetBehaviorBase(reaction.behavior, {
            priority: 60,
            source: 'diary',
            now: now.getTime(),
          })
        }
        return { ok: true, entry }
      } catch (error) {
        return {
          ok: false,
          message: messageFromError(error, '这次没有保存成功，草稿还留着，请再试一次。'),
        }
      }
    },
    [buildDiaryReaction, commit, setPetBehaviorBase],
  )

  const recordEcho = useCallback(
    (entryId: string, echo: CompanionEcho): ActionResult => {
      const current = stateRef.current
      commit({ ...current, echoes: { ...current.echoes, [entryId]: echo } })

      try {
        saveEcho(entryId, echo)
        return { ok: true }
      } catch (error) {
        return {
          ok: false,
          message: messageFromError(error, '回信已经显示，但没能写入本地存储。'),
        }
      }
    },
    [commit],
  )

  /**
   * 第二阶段反馈：DeepSeek 真正读懂日记后，根据情绪、强度与陪伴需求更新宠物行为。
   * 分析失败时不会走到这里，第一阶段的手动心情反应会保留；日记本身已经安全存好。
   */
  const saveAnalysis = useCallback(
    (entryId: string, record: EmotionAnalysisRecord): ActionResult => {
      const now = new Date()
      const current = stateRef.current
      try {
        saveAnalysisRecord(entryId, record)
      } catch (error) {
        return {
          ok: false,
          message: messageFromError(error, '情绪解读已经出来，但没能写入本地存储。'),
        }
      }

      const nextPet = derivePetBehavior(record, entryId, now)
      try {
        savePetBehavior(nextPet)
      } catch {
        // 旧行为记录写入失败不阻止解读展示；新的宠物状态下面仍会尝试保存。
      }

      const requestedBehavior = mapAnalysisToBehavior(record)
      const behavior = resolveUnlockedBehaviorFromList(
        requestedBehavior,
        current.petState.unlockedBehaviors,
      )
      const baseBehavior = normalizeBaseBehavior(behavior)
      const nextPetState = applyAnalysisReaction(current.petState, {
        entryId,
        analysis: record,
        behavior,
        phrase: nextPet.message,
        now,
      })

      let warning: string | null = null
      try {
        savePetState(nextPetState)
      } catch (error) {
        warning = messageFromError(error, '情绪解读已经出来，但宠物状态没能写入本地存储。')
      }

      commit({
        ...current,
        analyses: { ...current.analyses, [entryId]: record },
        pet: nextPet,
        petState: nextPetState,
        ...(warning ? { warning } : {}),
      })

      // AI 结果覆盖第一阶段的乐观反应；如果它是一个短暂动作（兴奋），底态先用开心的常驻姿态。
      setPetBehaviorBase(behavior, {
        priority: 65,
        source: 'analysis',
        now: now.getTime(),
      })
      if (!current.petState.resting && behavior !== baseBehavior) {
        triggerPetBehavior(behavior, {
          priority: 66,
          source: 'analysis',
          temporary: true,
          durationMs: PET_STATE_META[behavior].temporaryMs ?? 3200,
          now: now.getTime(),
        })
      }
      return { ok: true }
    },
    [commit, setPetBehaviorBase, triggerPetBehavior],
  )

  const updateMemoryExtraction = useCallback(
    (entryId: string, memoryExtraction: MemoryExtractionState): ActionResult => {
      const current = stateRef.current
      const record = current.analyses[entryId]
      if (!record) return { ok: false, message: '还没有这封信的情绪解读。' }

      const nextRecord: EmotionAnalysisRecord = { ...record, memoryExtraction }
      try {
        saveAnalysisRecord(entryId, nextRecord)
      } catch (error) {
        return {
          ok: false,
          message: messageFromError(error, '记忆状态没能写入本地存储。'),
        }
      }

      commit({ ...current, analyses: { ...current.analyses, [entryId]: nextRecord } })
      return { ok: true }
    },
    [commit],
  )

  /** 把一次提取的候选记忆合并进漂流瓶，并记录这次提取的结果。 */
  const applyMemoryExtraction = useCallback(
    (
      entryId: string,
      candidates: readonly MemoryCandidate[],
      extractedAt: string,
    ): MemoryExtractionResult => {
      const current = stateRef.current
      const record = current.analyses[entryId]
      if (!record) return { ok: false, message: '还没有这封信的情绪解读。' }

      const now = new Date()
      const merged = mergeMemoryCandidates(current.memories, entryId, candidates, now)
      const nextRecord: EmotionAnalysisRecord = {
        ...record,
        memoryExtraction: {
          status: 'done',
          extractedAt,
          count: merged.added + merged.merged,
        },
      }

      try {
        saveMemories(merged.memories)
      } catch (error) {
        return { ok: false, message: messageFromError(error, '记忆没能写入本地存储。') }
      }

      try {
        saveAnalysisRecord(entryId, nextRecord)
      } catch (error) {
        // 回滚刚写入的记忆列表，避免“记忆在、状态却显示未完成”的错位。
        try {
          saveMemories(current.memories)
        } catch {
          // 回滚失败时保留现状，至少记忆数据没有丢失。
        }
        return { ok: false, message: messageFromError(error, '记忆状态没能写入本地存储。') }
      }

      commit({
        ...current,
        memories: merged.memories,
        analyses: { ...current.analyses, [entryId]: nextRecord },
      })
      return { ok: true, added: merged.added, merged: merged.merged }
    },
    [commit],
  )

  const deleteMemory = useCallback(
    (memoryId: string): ActionResult => {
      const current = stateRef.current
      try {
        const nextMemories = deleteMemoryById(memoryId)
        commit({ ...current, memories: nextMemories })
        return { ok: true }
      } catch (error) {
        return { ok: false, message: messageFromError(error, '这条记忆暂时没能删除，请再试一次。') }
      }
    },
    [commit],
  )

  const clearMemories = useCallback((): ActionResult => {
    const current = stateRef.current
    try {
      clearMemoryStorage()
      commit({ ...current, memories: [] })
      return { ok: true }
    } catch (error) {
      return { ok: false, message: messageFromError(error, '记忆暂时没能清空，请再试一次。') }
    }
  }, [commit])

  /** 删除一篇日记，同时清理它的回信、情绪解读、来源记忆以及由它触发的宠物状态。 */
  const deleteEntry = useCallback(
    (entryId: string): ActionResult => {
      const current = stateRef.current
      try {
        const result = purgeEntry(entryId)
        const now = new Date()
        const nextPetState = removeEntryFromPetState(current.petState, entryId, now)
        let warning: string | null = null
        try {
          savePetState(nextPetState)
        } catch (error) {
          warning = messageFromError(error, '宠物状态没能写入本地存储。')
        }
        commit({
          ...current,
          entries: result.entries,
          echoes: result.echoes,
          analyses: result.analyses,
          memories: result.memories,
          pet: result.pet,
          petState: nextPetState,
          levelUp: null,
          ...(warning ? { warning } : {}),
        })
        return { ok: true }
      } catch (error) {
        return { ok: false, message: messageFromError(error, '这封信暂时没能删除，请再试一次。') }
      }
    },
    [commit],
  )

  const clearAllData = useCallback((): ActionResult => {
    try {
      clearAllLocalData()
      const now = new Date()
      const meta = createDefaultMeta(now)
      const freshPetState = createDefaultPetState({ now, growthLevel: 1 })
      try {
        saveMeta(meta)
      } catch {
        // 清空后写入新的元信息失败也不影响清空结果。
      }
      try {
        savePetState(freshPetState)
      } catch {
        // 新宠物状态写入失败时仍以内存里的默认状态运行。
      }
      commit({
        entries: [],
        savedMoods: {},
        moodHistory: {},
        echoes: {},
        analyses: {},
        memories: [],
        pet: null,
        petState: freshPetState,
        meta,
        diariesReadable: true,
        diaryError: null,
        warning: null,
        levelUp: null,
      })
      resetPetBehavior('idle', false)
      return { ok: true }
    } catch (error) {
      return { ok: false, message: messageFromError(error, '本地数据暂时没能清空，请再试一次。') }
    }
  }, [commit, resetPetBehavior])

  const dismissLevelUp = useCallback(() => {
    const current = stateRef.current
    const currentGrowth = buildGrowthSummary(current.entries, current.moodHistory)
    const nextMeta: SoulpetMeta = {
      ...current.meta,
      schemaVersion: STORAGE_SCHEMA_VERSION,
      lastSeenLevel: Math.max(current.meta.lastSeenLevel, currentGrowth.level),
      updatedAt: new Date().toISOString(),
    }
    try {
      saveMeta(nextMeta)
    } catch {
      // 即使没能记住已读等级，也先关闭弹层。
    }
    commit({ ...current, meta: nextMeta, levelUp: null })
  }, [commit])

  const dismissWarning = useCallback(() => {
    const current = stateRef.current
    commit({ ...current, warning: null })
  }, [commit])

  /** 统一的互动入口：先记真实互动与防刷结果，再更新低语并触发对应行为。 */
  const performPetInteraction = useCallback(
    (
      kind: PetInteractionKind,
      options: {
        phraseBehavior: PetBehavior
        triggerBehavior?: PetBehavior | null
        triggerPriority?: number
        triggerDurationMs?: number
        sourceId?: string
      },
    ): PetInteractionActionResult => {
      const now = new Date()
      const current = stateRef.current
      const interaction = applyPetInteraction(current.petState, kind, {
        now,
        sourceId: options.sourceId,
      })
      const count = interaction.state.interactions[kind]
      const phrase = pickBehaviorPhrase(options.phraseBehavior, Math.max(0, count - 1))
      const nextPetState = setPetPhrase(interaction.state, {
        text: phrase,
        source: kind,
        now,
      })
      const saved = applyPetState(() => nextPetState)

      if (options.triggerBehavior) {
        triggerPetBehavior(options.triggerBehavior, {
          source: 'interaction',
          priority: options.triggerPriority ?? getBehaviorPriority(options.triggerBehavior),
          temporary: true,
          durationMs:
            options.triggerDurationMs ??
            PET_STATE_META[options.triggerBehavior].temporaryMs ??
            2400,
          now: now.getTime(),
        })
      }

      return {
        ok: saved.ok,
        gain: interaction.gain,
        accepted: interaction.accepted,
        phrase,
        behavior: options.triggerBehavior ?? null,
        kind,
        count,
        ...(saved.message ? { message: saved.message } : {}),
      }
    },
    [applyPetState, triggerPetBehavior],
  )

  /** 摸摸棉花糖：真实点击/拖动触发，petted 是最高优先级的用户互动。 */
  const petCompanion = useCallback(
    (): PetInteractionActionResult =>
      performPetInteraction('petting', {
        phraseBehavior: 'petted',
        triggerBehavior: 'petted',
        triggerPriority: 80,
        triggerDurationMs: PET_STATE_META.petted.temporaryMs ?? 2400,
      }),
    [performPetInteraction],
  )

  /** 点破泡泡：鲸鱼追过去并顶起泡泡，playing 的优先级高于普通安抚但低于被摸。 */
  const playWithBubble = useCallback(
    (): PetInteractionActionResult =>
      performPetInteraction('bubble', {
        phraseBehavior: 'playing',
        triggerBehavior: 'playing',
        triggerPriority: 75,
        triggerDurationMs: PET_STATE_META.playing.temporaryMs ?? 3600,
      }),
    [performPetInteraction],
  )

  const enterPetRest = useCallback((): ActionResult => {
    const current = stateRef.current
    if (current.petState.resting) return { ok: true }
    const now = new Date()
    const started = markRestStart(current.petState, now)
    const phrase = pickBehaviorPhrase('resting', started.interactions.rest)
    const nextPetState = setPetPhrase(started, { text: phrase, source: 'rest', now })
    const saved = applyPetState(() => nextPetState)
    enterPetRestMode(now.getTime())
    return saved.ok
      ? { ok: true }
      : { ok: false, message: saved.message ?? '宠物状态没能写入本地存储。' }
  }, [applyPetState, enterPetRestMode])

  const leavePetRest = useCallback((): ActionResult => {
    const current = stateRef.current
    if (!current.petState.resting) return { ok: true }
    const now = new Date()
    const ended = markRestEnd(current.petState, now)
    const nextPetState = setPetPhrase(ended, {
      text: '好，我醒了。刚刚的潮声很安稳。',
      source: 'rest',
      now,
    })
    const saved = applyPetState(() => nextPetState)
    exitPetRestMode(now.getTime())
    return saved.ok
      ? { ok: true }
      : { ok: false, message: saved.message ?? '宠物状态没能写入本地存储。' }
  }, [applyPetState, exitPetRestMode])

  const claimPetRestReward = useCallback((): {
    ok: boolean
    gain: number
    claimed: boolean
    message?: string
  } => {
    const now = new Date()
    const current = stateRef.current
    const result = claimRestReward(current.petState, now)
    if (!result.claimed) return { ok: true, gain: 0, claimed: false }
    const nextPetState =
      result.gain > 0
        ? setPetPhrase(result.state, {
            text: '和你一起躺了一会儿，我觉得更亮了一点。',
            source: 'rest',
            now,
          })
        : result.state
    const saved = applyPetState(() => nextPetState)
    return {
      ok: saved.ok,
      gain: result.gain,
      claimed: true,
      ...(saved.message ? { message: saved.message } : {}),
    }
  }, [applyPetState])

  /**
   * 聊天消息统一入口：用户消息先落盘并触发 talking，AI 回复落盘后按建议行为更新一次。
   * 聊天失败时不会碰到日记、情绪解读或原有关键数据。
   */
  const recordPetChatMessage = useCallback(
    (
      input: Pick<PetChatMessage, 'role' | 'text' | 'behavior'> & {
        id?: string
        createdAt?: string
      },
    ): { ok: boolean; messageId: string; gain: number; message?: string } => {
      const text = input.text.trim()
      const messageId = input.id?.trim() || createPetId('pet-chat')
      if (!text) {
        return { ok: false, messageId, gain: 0, message: '先说点什么吧，我在听。' }
      }

      const now = new Date()
      const current = stateRef.current
      let nextPetState = appendPetChatMessage(
        current.petState,
        {
          role: input.role,
          text,
          behavior: input.behavior,
          id: messageId,
          createdAt: input.createdAt ?? now.toISOString(),
        },
        now,
      )
      let gain = 0

      if (input.role === 'user') {
        const interaction = applyPetInteraction(nextPetState, 'chat', {
          now,
          sourceId: messageId,
        })
        gain = interaction.gain
        nextPetState = setPetPhrase(interaction.state, {
          text: pickBehaviorPhrase('talking', Math.max(0, interaction.state.interactions.chat - 1)),
          source: 'chat',
          now,
        })
      } else {
        const phraseBehavior = input.behavior
          ? resolveUnlockedBehaviorFromList(input.behavior, nextPetState.unlockedBehaviors)
          : null
        nextPetState = setPetPhrase(nextPetState, {
          text: phraseBehavior
            ? pickBehaviorPhrase(phraseBehavior, nextPetState.chat.length)
            : '嗯，我听见了。',
          source: 'chat',
          now,
        })
      }

      const saved = applyPetState(() => nextPetState)

      if (input.role === 'user') {
        triggerPetBehavior('talking', {
          source: 'chat',
          priority: 70,
          temporary: true,
          durationMs: PET_STATE_META.talking.temporaryMs ?? 15000,
          now: now.getTime(),
        })
      } else if (input.behavior && !current.petState.resting) {
        const behavior = resolveUnlockedBehaviorFromList(
          input.behavior,
          nextPetState.unlockedBehaviors,
        )
        triggerPetBehavior(behavior, {
          source: 'chat',
          priority: 72,
          temporary: true,
          durationMs: 6000,
          now: now.getTime(),
        })
      }

      return {
        ok: saved.ok,
        messageId,
        gain,
        ...(saved.message ? { message: saved.message } : {}),
      }
    },
    [applyPetState, triggerPetBehavior],
  )

  const recordPetGreeting = useCallback(
    (input: { id: string; text: string }): ActionResult => {
      const text = input.text.trim()
      if (!text) return { ok: false, message: '没有可以说的问候。' }
      const now = new Date()
      const nextPetState = markPetGreeting(stateRef.current.petState, {
        id: input.id,
        text,
        now,
      })
      const saved = applyPetState(() => nextPetState)
      return saved.ok
        ? { ok: true }
        : { ok: false, message: saved.message ?? '宠物状态没能写入本地存储。' }
    },
    [applyPetState],
  )

  return {
    entries: state.entries,
    moodHistory: state.moodHistory,
    todayMood,
    echoes: state.echoes,
    analyses: state.analyses,
    memories: state.memories,
    pet: state.pet,
    petState: state.petState,
    petBehavior,
    meta: state.meta,
    growth,
    interactions,
    unlocks,
    unlockedActions,
    freshUnlocks,
    warning: state.warning,
    diariesReadable: state.diariesReadable,
    diaryError: state.diaryError,
    levelUp: state.levelUp,
    selectMood,
    saveDiary,
    beginDiaryReaction,
    recordEcho,
    saveAnalysis,
    updateMemoryExtraction,
    applyMemoryExtraction,
    deleteMemory,
    clearMemories,
    deleteEntry,
    clearAllData,
    dismissLevelUp,
    dismissWarning,
    triggerPetBehavior,
    releasePetTemporary,
    petCompanion,
    playWithBubble,
    enterPetRest,
    leavePetRest,
    claimPetRestReward,
    recordPetChatMessage,
    recordPetGreeting,
  }
}

export type SoulpetVaultValue = ReturnType<typeof useSoulpetVault>
