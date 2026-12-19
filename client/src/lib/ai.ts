import type { EmotionAnalysis, MemoryCandidate, PetBehavior, UserMemory } from '../types'
import { parseEmotionAnalysis } from './emotion'
import { sanitizeMemoryCandidates, toMemoryPromptContext } from './memory'
import { isPetBehavior } from './petBehavior'

export type AiResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string; aborted?: boolean; notConfigured?: boolean }

interface ErrorEnvelope {
  error?: { code?: unknown; message?: unknown }
}

const UNREACHABLE_MESSAGE =
  '信使暂时联系不上。请确认服务端已经启动，然后再试一次；手记还在本机。'

function isAbort(error: unknown): boolean {
  return (
    (typeof DOMException !== 'undefined' &&
      error instanceof DOMException &&
      error.name === 'AbortError') ||
    (typeof error === 'object' &&
      error !== null &&
      'name' in error &&
      (error as { name?: unknown }).name === 'AbortError')
  )
}

async function postJson<T>(
  url: string,
  body: unknown,
  signal: AbortSignal | undefined,
  fallbackMessage: string,
): Promise<AiResult<T>> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal,
    })

    const payload: unknown = await response.json().catch(() => null)

    if (!response.ok) {
      const errorObject =
        payload && typeof payload === 'object'
          ? (payload as ErrorEnvelope).error
          : undefined
      const code = typeof errorObject?.code === 'string' ? errorObject.code : 'AI_ERROR'
      const message =
        typeof errorObject?.message === 'string' ? errorObject.message : fallbackMessage
      return {
        ok: false,
        code,
        message,
        notConfigured: code === 'AI_NOT_CONFIGURED',
      }
    }

    return { ok: true, data: payload as T }
  } catch (error) {
    if (isAbort(error)) {
      return { ok: false, code: 'ABORTED', message: '', aborted: true }
    }
    return { ok: false, code: 'AI_UNREACHABLE', message: UNREACHABLE_MESSAGE }
  }
}

export interface AnalysisResultData {
  analysis: EmotionAnalysis
  model: string
  analyzedAt: string
}

export async function requestEmotionAnalysis(input: {
  content: string
  mood: string | null
  signal?: AbortSignal
}): Promise<AiResult<AnalysisResultData>> {
  const result = await postJson<Record<string, unknown>>(
    '/api/companion/analyze',
    { content: input.content, mood: input.mood },
    input.signal,
    '棉花糖这次没读懂这封信，请再试一次。',
  )
  if (!result.ok) return result

  const analysis = parseEmotionAnalysis(result.data?.analysis)
  if (!analysis) {
    return {
      ok: false,
      code: 'AI_INVALID_ANALYSIS',
      message: '棉花糖这次没读懂这封信，请再试一次。',
    }
  }

  return {
    ok: true,
    data: {
      analysis,
      model: typeof result.data.model === 'string' ? result.data.model : '',
      analyzedAt:
        typeof result.data.analyzedAt === 'string' && result.data.analyzedAt
          ? result.data.analyzedAt
          : new Date().toISOString(),
    },
  }
}

export interface MemoryExtractionData {
  memories: MemoryCandidate[]
  model: string
  extractedAt: string
}

export async function requestMemoryExtraction(input: {
  content: string
  mood: string | null
  analysis?: EmotionAnalysis | null
  signal?: AbortSignal
}): Promise<AiResult<MemoryExtractionData>> {
  const result = await postJson<Record<string, unknown>>(
    '/api/memory/extract',
    {
      content: input.content,
      mood: input.mood,
      ...(input.analysis ? { analysis: input.analysis } : {}),
    },
    input.signal,
    '信使这次没能把记忆收进漂流瓶，请稍后再试。',
  )
  if (!result.ok) return result

  if (!Array.isArray(result.data?.memories)) {
    return {
      ok: false,
      code: 'AI_INVALID_MEMORIES',
      message: '信使这次没能把记忆收进漂流瓶，请稍后再试。',
    }
  }

  const memories = sanitizeMemoryCandidates(result.data.memories)
  if (result.data.memories.length > 0 && memories.length === 0) {
    return {
      ok: false,
      code: 'AI_INVALID_MEMORIES',
      message: '信使这次没能把记忆收进漂流瓶，请稍后再试。',
    }
  }

  return {
    ok: true,
    data: {
      memories,
      model: typeof result.data.model === 'string' ? result.data.model : '',
      extractedAt:
        typeof result.data.extractedAt === 'string' && result.data.extractedAt
          ? result.data.extractedAt
          : new Date().toISOString(),
    },
  }
}

export interface ReplyResultData {
  reply: string
  model: string
  generatedAt: string
}

export interface PetChatResultData {
  reply: string
  behavior: PetBehavior
  model: string
  generatedAt: string
}

/** 宠物空间聊天：复用已有的相关记忆检索结果，服务端只返回这一轮回复与建议行为。 */
export async function requestPetChat(input: {
  message: string
  mood: string | null
  analysis?: EmotionAnalysis | null
  memories?: readonly UserMemory[]
  history?: readonly { role: 'user' | 'assistant'; content: string }[]
  signal?: AbortSignal
}): Promise<AiResult<PetChatResultData>> {
  const result = await postJson<Record<string, unknown>>(
    '/api/companion/chat',
    {
      message: input.message,
      mood: input.mood,
      ...(input.analysis ? { analysis: input.analysis } : {}),
      ...(input.memories && input.memories.length > 0
        ? { memories: toMemoryPromptContext(input.memories) }
        : {}),
      ...(input.history && input.history.length > 0 ? { history: input.history } : {}),
    },
    input.signal,
    '棉花糖这次没有听清，请再说一次。',
  )
  if (!result.ok) return result

  const reply = result.data?.reply
  if (typeof reply !== 'string' || !reply.trim()) {
    return {
      ok: false,
      code: 'AI_EMPTY_REPLY',
      message: '棉花糖这次没有回应，请再说一次。',
    }
  }
  if (!isPetBehavior(result.data.behavior)) {
    return {
      ok: false,
      code: 'AI_INVALID_CHAT',
      message: '棉花糖这次没听清，请再说一次。',
    }
  }

  return {
    ok: true,
    data: {
      reply: reply.trim(),
      behavior: result.data.behavior,
      model: typeof result.data.model === 'string' ? result.data.model : '',
      generatedAt:
        typeof result.data.generatedAt === 'string' && result.data.generatedAt
          ? result.data.generatedAt
          : new Date().toISOString(),
    },
  }
}

export async function requestCompanionReply(input: {
  content: string
  mood: string | null
  analysis?: EmotionAnalysis | null
  memories?: readonly UserMemory[]
  signal?: AbortSignal
}): Promise<AiResult<ReplyResultData>> {
  const result = await postJson<Record<string, unknown>>(
    '/api/companion/reply',
    {
      content: input.content,
      mood: input.mood,
      ...(input.analysis ? { analysis: input.analysis } : {}),
      ...(input.memories && input.memories.length > 0
        ? { memories: toMemoryPromptContext(input.memories) }
        : {}),
    },
    input.signal,
    '信使这次没有带回回信，请稍后再试。',
  )
  if (!result.ok) return result

  const reply = result.data?.reply
  if (typeof reply !== 'string' || !reply.trim()) {
    return {
      ok: false,
      code: 'AI_EMPTY_REPLY',
      message: '信使这次没有带回文字，请再寄一次。',
    }
  }

  return {
    ok: true,
    data: {
      reply: reply.trim(),
      model: typeof result.data.model === 'string' ? result.data.model : '',
      generatedAt:
        typeof result.data.generatedAt === 'string' && result.data.generatedAt
          ? result.data.generatedAt
          : new Date().toISOString(),
    },
  }
}
