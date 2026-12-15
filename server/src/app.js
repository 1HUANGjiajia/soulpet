import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALLOWED_MOODS, buildCompanionMessages } from './prompt.js'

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

function readUpstreamErrorCode(payload) {
  if (!payload || typeof payload !== 'object') return ''
  if (typeof payload.error?.code === 'string') return payload.error.code
  if (typeof payload.error?.type === 'string') return payload.error.type
  return ''
}

export function createApp(options = {}) {
  const {
    apiKey = '',
    baseUrl = 'https://api.deepseek.com',
    model = 'deepseek-flash',
    maxDiaryChars = 4000,
    rateLimitMax = 20,
    rateLimitWindowMs = 10 * 60 * 1000,
    clientDist = DEFAULT_CLIENT_DIST,
    fetchImpl = fetch,
  } = options

  const app = express()
  const cleanBaseUrl = String(baseUrl).replace(/\/+$/, '')
  const cleanApiKey = String(apiKey || '').trim()

  app.disable('x-powered-by')
  app.use(express.json({ limit: '24kb' }))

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

  app.post(
    '/api/companion/reply',
    createRateLimiter({ max: rateLimitMax, windowMs: rateLimitWindowMs }),
    async (req, res) => {
      if (!cleanApiKey) {
        return res.status(503).json(
          errorBody(
            'AI_NOT_CONFIGURED',
            'AI 信使还没有配置 DeepSeek 密钥。手记已经安全地留在本机。',
          ),
        )
      }

      const { content, mood } = req.body ?? {}

      if (typeof content !== 'string' || !content.trim()) {
        return res
          .status(400)
          .json(errorBody('INVALID_CONTENT', '请先写下一段想说的话，再寄给棉花糖。'))
      }

      if (content.length > maxDiaryChars) {
        return res.status(413).json(
          errorBody(
            'CONTENT_TOO_LONG',
            `这封信有点长，请把内容控制在 ${maxDiaryChars} 字以内。`,
          ),
        )
      }

      if (mood != null && (typeof mood !== 'string' || !ALLOWED_MOODS.includes(mood))) {
        return res.status(400).json(errorBody('INVALID_MOOD', '心情选项似乎不太对。'))
      }

      const messages = buildCompanionMessages({ content: content.trim(), mood })
      let upstream
      let upstreamPayload = null
      let timedOut = false

      try {
        upstream = await fetchImpl(`${cleanBaseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${cleanApiKey}`,
          },
          body: JSON.stringify({
            model,
            messages,
            temperature: 0.8,
            max_tokens: 800,
            thinking: { type: 'disabled' },
            stream: false,
          }),
          signal: AbortSignal.timeout(30_000),
        })
        upstreamPayload = await upstream.json().catch(() => null)
      } catch (error) {
        timedOut =
          error?.name === 'TimeoutError' ||
          error?.name === 'AbortError' ||
          error?.cause?.name === 'TimeoutError'
        console.error('[soulpet-api] DeepSeek request failed', {
          timedOut,
          reason: error?.name || 'UnknownError',
        })
        return res.status(timedOut ? 504 : 502).json(
          errorBody(
            timedOut ? 'AI_TIMEOUT' : 'AI_UPSTREAM_ERROR',
            timedOut
              ? '潮水走得有点慢，信使没能及时回来。请稍后再试一次。'
              : '信使暂时联系不上 DeepSeek。手记还在本机，请稍后再试。',
          ),
        )
      }

      if (!upstream.ok) {
        console.error('[soulpet-api] DeepSeek returned an error', {
          status: upstream.status,
          upstreamCode: readUpstreamErrorCode(upstreamPayload),
        })

        if (upstream.status === 401 || upstream.status === 403) {
          return res.status(502).json(
            errorBody(
              'AI_AUTH_FAILED',
              'AI 信使的身份验证没有通过，请检查服务端的 DeepSeek 密钥。',
            ),
          )
        }

        if (upstream.status === 429) {
          return res.status(503).json(
            errorBody('AI_BUSY', '信使这会儿有点忙，请过一会儿再寄信。'),
          )
        }

        return res.status(502).json(
          errorBody('AI_UPSTREAM_ERROR', 'DeepSeek 暂时没有回应，请稍后再试。'),
        )
      }

      const reply = upstreamPayload?.choices?.[0]?.message?.content

      if (typeof reply !== 'string' || !reply.trim()) {
        return res.status(502).json(
          errorBody('AI_EMPTY_REPLY', '信使这次没有带回文字，请再寄一次。'),
        )
      }

      res.setHeader('Cache-Control', 'no-store')
      res.json({
        reply: reply.trim(),
        model: upstreamPayload?.model || model,
        generatedAt: new Date().toISOString(),
      })
    },
  )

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

