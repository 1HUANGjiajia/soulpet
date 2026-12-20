import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { once } from 'node:events'
import { createApp } from '../src/app.js'
import {
  normalizeChatBehavior,
  normalizeChatHistory,
  normalizeChatResult,
} from '../src/schema.js'

const NO_CLIENT_DIST = path.join(os.tmpdir(), 'soulpet-api-test-no-dist')

function closeServer(server) {
  return new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
    server.closeAllConnections?.()
  })
}

async function listen(server) {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  assert.ok(address && typeof address === 'object')
  return address.port
}

async function startApp(options = {}) {
  const app = createApp({ clientDist: NO_CLIENT_DIST, ...options })
  const server = http.createServer(app)
  const port = await listen(server)
  return { url: `http://127.0.0.1:${port}`, close: () => closeServer(server) }
}

async function startUpstream(handler) {
  const requests = []
  const server = http.createServer(async (req, res) => {
    let body = ''
    for await (const chunk of req) body += chunk
    const recorded = {
      method: req.method,
      url: req.url,
      headers: req.headers,
      body,
    }
    requests.push(recorded)
    const result = await handler(recorded)
    res.writeHead(result.status ?? 200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(result.body))
  })
  const port = await listen(server)
  return { url: `http://127.0.0.1:${port}`, requests, close: () => closeServer(server) }
}

function completion(content, model = 'deepseek-flash-test-model') {
  return {
    body: {
      id: 'chatcmpl-test',
      object: 'chat.completion',
      model,
      choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content } }],
    },
  }
}

function postChat(appUrl, payload) {
  return fetch(`${appUrl}/api/companion/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

test('normalizeChatBehavior accepts safe behavior names and never returns resting/petted', () => {
  assert.equal(normalizeChatBehavior('comfort'), 'comfort')
  assert.equal(normalizeChatBehavior('开心'), 'happy')
  assert.equal(normalizeChatBehavior('活泼互动'), 'excited')
  assert.equal(normalizeChatBehavior('resting'), 'sleepy')
  assert.equal(normalizeChatBehavior('petted'), 'happy')
  assert.equal(normalizeChatBehavior('无法识别'), 'talking')
})

test('normalizeChatResult accepts JSON, fenced JSON and a plain-text fallback', () => {
  assert.deepEqual(normalizeChatResult('{"reply":"我在呢。","behavior":"comfort"}'), {
    reply: '我在呢。',
    behavior: 'comfort',
  })
  assert.deepEqual(
    normalizeChatResult('```json\n{"reply":"泡泡来啦。","behavior":"playing"}\n```'),
    { reply: '泡泡来啦。', behavior: 'playing' },
  )
  assert.deepEqual(normalizeChatResult('只是普通的一段回复。'), {
    reply: '只是普通的一段回复。',
    behavior: 'talking',
  })
  assert.equal(normalizeChatResult('{"reply":""}'), null)
  assert.equal(normalizeChatResult('{"broken":'), null)
  assert.equal(normalizeChatResult(''), null)
  assert.equal(normalizeChatResult(null), null)
})

test('normalizeChatHistory keeps only the last six valid short messages', () => {
  const history = [
    ...Array.from({ length: 8 }, (_, index) => ({ role: 'user', content: `第${index}句` })),
    { role: 'system', content: '不该进入' },
    { role: 'assistant', content: '   ' },
    { role: 'assistant', content: '他在听。' },
  ]
  const normalized = normalizeChatHistory(history)
  assert.equal(normalized.length, 6)
  assert.equal(normalized[0].content, '第3句')
  assert.equal(normalized.at(-1).content, '他在听。')
  assert.equal(normalized.every((item) => ['user', 'assistant'].includes(item.role)), true)
})

test('chat returns an honest 503 when no key is present', async () => {
  const app = await startApp({ apiKey: '' })
  try {
    const response = await postChat(app.url, { message: '今天还好。', mood: '平静' })
    assert.equal(response.status, 503)
    assert.equal((await response.json()).error.code, 'AI_NOT_CONFIGURED')
  } finally {
    await app.close()
  }
})

test('chat validates message and mood before calling DeepSeek', async () => {
  let upstreamCalled = false
  const app = await startApp({
    apiKey: 'test-key',
    baseUrl: 'http://127.0.0.1:9',
    fetchImpl: async () => {
      upstreamCalled = true
      throw new Error('fetch should not be called')
    },
  })
  try {
    const empty = await postChat(app.url, { message: '   ', mood: '平静' })
    assert.equal(empty.status, 400)
    assert.equal((await empty.json()).error.code, 'INVALID_MESSAGE')

    const tooLong = await postChat(app.url, { message: '字'.repeat(301), mood: '平静' })
    assert.equal(tooLong.status, 413)
    assert.equal((await tooLong.json()).error.code, 'MESSAGE_TOO_LONG')

    const badMood = await postChat(app.url, { message: '今天还好。', mood: '狂喜' })
    assert.equal(badMood.status, 400)
    assert.equal((await badMood.json()).error.code, 'INVALID_MOOD')

    assert.equal(upstreamCalled, false)
  } finally {
    await app.close()
  }
})

test('chat forwards message, memories, history and recent emotion to DeepSeek', async () => {
  const upstream = await startUpstream(async () =>
    completion('{"reply":"听起来你今天撑着走了很远。先歇一小会儿吧。","behavior":"comfort"}'),
  )
  const app = await startApp({
    apiKey: 'server-secret-key',
    baseUrl: upstream.url,
  })

  try {
    const response = await postChat(app.url, {
      message: '今天有点累，但我还是想把事情做完。',
      mood: '疲惫',
      analysis: {
        primaryEmotion: '疲惫',
        secondaryEmotions: ['焦虑'],
        emotionIntensity: 4,
        emotionReason: '赶进度',
        companionshipNeed: '安慰',
        suggestedAction: '安静陪伴',
        responseStyle: '温柔安静',
      },
      memories: [
        {
          content: '你最近在准备期末考试，尤其担心西方经济学',
          category: 'concern',
          importance: 4,
          createdAt: '2026-12-17',
        },
      ],
      history: [
        { role: 'user', content: '你好' },
        { role: 'assistant', content: '你来啦。' },
      ],
    })

    assert.equal(response.status, 200)
    const data = await response.json()
    assert.equal(data.reply, '听起来你今天撑着走了很远。先歇一小会儿吧。')
    assert.equal(data.behavior, 'comfort')
    assert.equal(data.model, 'deepseek-flash-test-model')
    assert.match(data.generatedAt, /^\d{4}-\d{2}-\d{2}T/)
    assert.equal(JSON.stringify(data).includes('server-secret-key'), false)

    assert.equal(upstream.requests.length, 1)
    const payload = JSON.parse(upstream.requests[0].body)
    assert.equal(payload.max_tokens, 450)
    assert.equal(payload.messages[0].role, 'system')
    assert.match(payload.messages[0].content, /虚拟的云鲸/)
    assert.match(payload.messages[0].content, /只输出一个 JSON 对象/)
    const prompt = payload.messages[1].content
    assert.match(prompt, /今天有点累，但我还是想把事情做完/)
    assert.match(prompt, /<emotion_reading>/)
    assert.match(prompt, /<long_term_memory>/)
    assert.match(prompt, /你最近在准备期末考试/)
    assert.match(prompt, /<recent_chat>/)
    assert.match(prompt, /棉花糖：你来啦。/)
  } finally {
    await app.close()
    await upstream.close()
  }
})

test('chat accepts plain text replies with a talking fallback behavior', async () => {
  const upstream = await startUpstream(async () => completion('我在听呢，慢慢说。'))
  const app = await startApp({ apiKey: 'test-key', baseUrl: upstream.url })
  try {
    const response = await postChat(app.url, { message: '今天想和你说说话。', mood: '平静' })
    assert.equal(response.status, 200)
    const data = await response.json()
    assert.equal(data.reply, '我在听呢，慢慢说。')
    assert.equal(data.behavior, 'talking')
  } finally {
    await app.close()
    await upstream.close()
  }
})

test('chat turns malformed model output into a retryable 502', async () => {
  const upstream = await startUpstream(async () => completion('{"reply":""}'))
  const app = await startApp({ apiKey: 'test-key', baseUrl: upstream.url })
  try {
    const response = await postChat(app.url, { message: '今天还好。', mood: '平静' })
    assert.equal(response.status, 502)
    assert.equal((await response.json()).error.code, 'AI_INVALID_CHAT')
  } finally {
    await app.close()
    await upstream.close()
  }
})

test('chat maps upstream authentication failures without leaking the key', async () => {
  const upstream = await startUpstream(async () => ({
    status: 401,
    body: { error: { message: 'Authentication Fails' } },
  }))
  const app = await startApp({ apiKey: 'wrong-key', baseUrl: upstream.url })
  try {
    const response = await postChat(app.url, { message: '今天还好。', mood: '平静' })
    assert.equal(response.status, 502)
    const data = await response.json()
    assert.equal(data.error.code, 'AI_AUTH_FAILED')
    assert.equal(JSON.stringify(data).includes('wrong-key'), false)
  } finally {
    await app.close()
    await upstream.close()
  }
})
