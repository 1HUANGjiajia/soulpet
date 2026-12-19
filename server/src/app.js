import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { requestChatCompletion } from './deepseek.js'
import {
  ALLOWED_MOODS,
  extractJsonObject,
  normalizeChatHistory,
  normalizeChatResult,
  normalizeEmotionAnalysis,
  normalizeMemoryContext,
  parseMemoryCandidates,
} from './schema.js'
import { buildAnalysisMessages } from './prompts/analysis.js'
import { buildCompanionMessages } from './prompts/reply.js'
import { buildMemoryMessages } from './prompts/memory.js'
import { buildChatMessages } from './prompts/chat.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_CLIENT_DIST = path.resolve(__dirname, '../../client/dist')

function errorBody(code, message) {
  return { error: { code, message } }
}

function createRateLimiter({ max, windowMs }) {
  const buckets = new Map()

  return (req, res, next) => {
    const now = Date.now()

    if (buckets.size > 500) {
      for (const [key, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(key)
      }
    }

    const key = req.ip || 'unknown'
    let bucket = buckets.get(key)

    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs }
      buckets.set(key, bucket)
    }

    if (bucket.count >= max) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))
      res.setHeader('Retry-After', String(retryAfter))
      return res.status(429).json(
        errorBody('RATE_LIMITED', '今天寄出的信有点多，让信使歇一会儿，稍后再试。'),
      )
    }

    bucket.count += 1
    next()
  }
}

export function createApp(options = {}) {
  const {
    apiKey = '',
    baseUrl = 'https://api.deepseek.com',
    model = 'deepseek-flash',
    maxDiaryChars = 4000,
    maxChatChars = 300,
    rateLimitMax = 20,
    rateLimitWindowMs = 10 * 60 * 1000,
    clientDist = DEFAULT_CLIENT_DIST,
    fetchImpl = fetch,
    timeoutMs = 30_000,
  } = options

  const app = express()
  const cleanBaseUrl = String(baseUrl).replace(/\/+$/, '')
  const cleanApiKey = String(apiKey || '').trim()
  const aiLimiter = createRateLimiter({ max: rateLimitMax, windowMs: rateLimitWindowMs })

  app.disable('x-powered-by')
  app.use(express.json({ limit: '32kb' }))

  function sendNotConfigured(res) {
    return res.status(503).json(
      errorBody('AI_NOT_CONFIGURED', 'AI 信使还没有配置 DeepSeek 密钥。手记已经安全地留在本机。'),
    )
  }

  function sendChatFailure(res, result, emptyError) {
    switch (result.kind) {
      case 'timeout':
        return res.status(504).json(
          errorBody('AI_TIMEOUT', '潮水走得有点慢，信使没能及时回来。请稍后再试一次。'),
        )
      case 'auth':
        return res.status(502).json(
          errorBody('AI_AUTH_FAILED', 'AI 信使的身份验证没有通过，请检查服务端的 DeepSeek 密钥。'),
        )
      case 'busy':
        return res.status(503).json(
          errorBody('AI_BUSY', '信使这会儿有点忙，请过一会儿再寄信。'),
        )
      case 'empty':
        return res.status(502).json(errorBody(emptyError.code, emptyError.message))
      case 'network':
        return res.status(502).json(
          errorBody('AI_UPSTREAM_ERROR', '信使暂时联系不上 DeepSeek。手记还在本机，请稍后再试。'),
        )
      default:
        return res.status(502).json(
          errorBody('AI_UPSTREAM_ERROR', 'DeepSeek 暂时没有回应，请稍后再试。'),
        )
    }
  }

  /** 校验日记内容与心情；失败时直接写入错误响应并返回 null。 */
  function readDiaryInput(body, res) {
    const { content, mood } = body ?? {}

    if (typeof content !== 'string' || !content.trim()) {
      res.status(400).json(errorBody('INVALID_CONTENT', '请先写下一段想说的话，再寄给棉花糖。'))
      return null
    }

    if (content.length > maxDiaryChars) {
      res
        .status(413)
        .json(
          errorBody('CONTENT_TOO_LONG', `这封信有点长，请把内容控制在 ${maxDiaryChars} 字以内。`),
        )
      return null
    }

    if (mood != null && (typeof mood !== 'string' || !ALLOWED_MOODS.includes(mood))) {
      res.status(400).json(errorBody('INVALID_MOOD', '心情选项似乎不太对。'))
      return null
    }

    return { content: content.trim(), mood }
  }

  /** 校验宠物聊天消息；失败时直接写入错误响应并返回 null。 */
  function readChatInput(body, res) {
    const { message, mood } = body ?? {}

    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json(errorBody('INVALID_MESSAGE', '先对它说一句话吧，它正在听。'))
      return null
    }

    if (message.trim().length > maxChatChars) {
      res.status(413).json(
        errorBody('MESSAGE_TOO_LONG', `这句话有点长，请控制在 ${maxChatChars} 字以内。`),
      )
      return null
    }

    if (mood != null && (typeof mood !== 'string' || !ALLOWED_MOODS.includes(mood))) {
      res.status(400).json(errorBody('INVALID_MOOD', '心情选项似乎不太对。'))
      return null
    }

    return { message: message.trim(), mood }
  }

  function chat(messages, { temperature, maxTokens }) {
    return requestChatCompletion({
      fetchImpl,
      baseUrl: cleanBaseUrl,
      apiKey: cleanApiKey,
      model,
      messages,
      temperature,
      maxTokens,
      timeoutMs,
    })
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'soulpet-api', time: new Date().toISOString() })
  })

  app.get('/api/companion/status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.json({
      configured: Boolean(cleanApiKey),
      provider: 'deepseek',
      model,
    })
  })

  // 结构化情绪分析：返回严格校验过的情绪解读，不直接信任模型输出。
  app.post('/api/companion/analyze', aiLimiter, async (req, res) => {
    if (!cleanApiKey) return sendNotConfigured(res)

    const input = readDiaryInput(req.body, res)
    if (!input) return

    const result = await chat(buildAnalysisMessages(input), { temperature: 0.3, maxTokens: 600 })

    if (!result.ok) {
      return sendChatFailure(res, result, {
        code: 'AI_INVALID_ANALYSIS',
        message: '棉花糖这次没读懂这封信，请再试一次。',
      })
    }

    const parsed = extractJsonObject(result.content)
    const analysis = normalizeEmotionAnalysis(parsed)

    if (!analysis) {
      return res.status(502).json(
        errorBody('AI_INVALID_ANALYSIS', '棉花糖这次没读懂这封信，请再试一次。'),
      )
    }

    res.setHeader('Cache-Control', 'no-store')
    res.json({
      analysis,
      model: result.model,
      analyzedAt: new Date().toISOString(),
    })
  })

  // 从日记里提取值得长期记住的候选记忆；服务端不持久化任何记忆。
  app.post('/api/memory/extract', aiLimiter, async (req, res) => {
    if (!cleanApiKey) return sendNotConfigured(res)

    const input = readDiaryInput(req.body, res)
    if (!input) return

    const analysis = normalizeEmotionAnalysis(req.body?.analysis) ?? null
    const result = await chat(buildMemoryMessages({ ...input, analysis }), {
      temperature: 0.2,
      maxTokens: 700,
    })

    if (!result.ok) {
      return sendChatFailure(res, result, {
        code: 'AI_INVALID_MEMORIES',
        message: '信使这次没能把记忆收进漂流瓶，请稍后再试。',
      })
    }

    const parsed = extractJsonObject(result.content)
    const memories = parseMemoryCandidates(parsed)

    if (memories === null) {
      return res.status(502).json(
        errorBody('AI_INVALID_MEMORIES', '信使这次没能把记忆收进漂流瓶，请稍后再试。'),
      )
    }

    res.setHeader('Cache-Control', 'no-store')
    res.json({
      memories,
      model: result.model,
      extractedAt: new Date().toISOString(),
    })
  })

  // 回信：结合当前日记、手动心情、情绪解读与客户端检索出的少量历史记忆。
  app.post('/api/companion/reply', aiLimiter, async (req, res) => {
    if (!cleanApiKey) return sendNotConfigured(res)

    const input = readDiaryInput(req.body, res)
    if (!input) return

    const analysis = normalizeEmotionAnalysis(req.body?.analysis) ?? undefined
    const memories = normalizeMemoryContext(req.body?.memories)
    const messages = buildCompanionMessages({ ...input, analysis, memories })

    const result = await chat(messages, { temperature: 0.8, maxTokens: 800 })

    if (!result.ok) {
      return sendChatFailure(res, result, {
        code: 'AI_EMPTY_REPLY',
        message: '信使这次没有带回文字，请再寄一次。',
      })
    }

    res.setHeader('Cache-Control', 'no-store')
    res.json({
      reply: result.content,
      model: result.model,
      generatedAt: new Date().toISOString(),
    })
  })

  // 宠物空间聊天：只带当前消息、最近的对话与本机检索出的相关记忆，不持久化在服务端。
  app.post('/api/companion/chat', aiLimiter, async (req, res) => {
    if (!cleanApiKey) return sendNotConfigured(res)

    const input = readChatInput(req.body, res)
    if (!input) return

    const analysis = normalizeEmotionAnalysis(req.body?.analysis) ?? undefined
    const memories = normalizeMemoryContext(req.body?.memories)
    const history = normalizeChatHistory(req.body?.history)
    const messages = buildChatMessages({ ...input, analysis, memories, history })

    const result = await chat(messages, { temperature: 0.8, maxTokens: 450 })

    if (!result.ok) {
      return sendChatFailure(res, result, {
        code: 'AI_INVALID_CHAT',
        message: '棉花糖这次没听清，请再说一次。',
      })
    }

    const parsed = normalizeChatResult(result.content)
    if (!parsed) {
      return res.status(502).json(
        errorBody('AI_INVALID_CHAT', '棉花糖这次没听清，请再说一次。'),
      )
    }

    res.setHeader('Cache-Control', 'no-store')
    res.json({
      reply: parsed.reply,
      behavior: parsed.behavior,
      model: result.model,
      generatedAt: new Date().toISOString(),
    })
  })

  app.use('/api', (_req, res) => {
    res.status(404).json(errorBody('NOT_FOUND', '没有找到这个接口。'))
  })

  if (fs.existsSync(path.join(clientDist, 'index.html'))) {
    app.use(express.static(clientDist))
    app.use((req, res, next) => {
      if (req.method !== 'GET') return next()
      return res.sendFile(path.join(clientDist, 'index.html'))
    })
  } else {
    app.get('/', (_req, res) => {
      res
        .status(200)
        .type('text/plain; charset=utf-8')
        .send('SoulPet API 正在运行。请先在 client/ 中执行 npm run build，或使用 npm run dev 启动前端。')
    })
  }

  app.use((err, _req, res, _next) => {
    if (res.headersSent) return

    if (err?.type === 'entity.too.large') {
      return res.status(413).json(errorBody('PAYLOAD_TOO_LARGE', '这封信太大了。'))
    }

    if (err instanceof SyntaxError) {
      return res.status(400).json(errorBody('INVALID_JSON', '请求内容不是有效的 JSON。'))
    }

    console.error('[soulpet-api] Unexpected error', { reason: err?.name || 'UnknownError' })
    res.status(500).json(errorBody('INTERNAL_ERROR', '小岛遇到了一点意外，请稍后再试。'))
  })

  return app
}
