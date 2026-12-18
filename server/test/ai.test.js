import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { once } from 'node:events'
import { createApp } from '../src/app.js'
import {
  extractJsonObject,
  normalizeEmotionAnalysis,
  normalizeMemoryContext,
  parseMemoryCandidates,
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
    let recorded = { method: req.method, url: req.url, headers: req.headers, body }
    requests.push(recorded)
    const result = await handler(recorded)
    if (result.hang) return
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

function post(appUrl, route, payload) {
  return fetch(`${appUrl}${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

// ---------------------------------------------------------------------------
// Schema / normalization
// ---------------------------------------------------------------------------

test('extractJsonObject tolerates code fences and surrounding prose', () => {
  const parsed = extractJsonObject(
    '好的，结果如下：\n```json\n{"primaryEmotion":"焦虑","note":"含 } 的字符串"}\n```\n希望有帮助。',
  )
  assert.deepEqual(parsed, { primaryEmotion: '焦虑', note: '含 } 的字符串' })
  assert.equal(extractJsonObject('完全不是 JSON'), null)
  assert.equal(extractJsonObject('{"primaryEmotion":}'), null)
  assert.equal(extractJsonObject(null), null)
})

test('normalizeEmotionAnalysis clamps ranges and fixes invalid enums', () => {
  const analysis = normalizeEmotionAnalysis({
    primaryEmotion: '紧张',
    secondaryEmotions: ['担心', '焦虑', '不存在', '疲惫', '悲伤', 42],
    emotionIntensity: 9,
    emotionReason: '  「担心考试」  ',
    companionshipNeed: '想被安静地陪着',
    suggestedAction: '不知道做什么',
    responseStyle: '温柔、安静、不说教',
  })
  assert.deepEqual(analysis, {
    primaryEmotion: '焦虑',
    secondaryEmotions: ['担忧', '疲惫', '难过'],
    emotionIntensity: 5,
    emotionReason: '担心考试',
    companionshipNeed: '空间',
    suggestedAction: '星光安抚',
    responseStyle: '温柔安静',
  })

  const low = normalizeEmotionAnalysis({
    primaryEmotion: '疲惫',
    secondaryEmotions: '不是数组',
    emotionIntensity: -3,
    emotionReason: null,
  })
  assert.equal(low.emotionIntensity, 1)
  assert.deepEqual(low.secondaryEmotions, [])
  assert.equal(low.emotionReason, '')
  assert.equal(low.companionshipNeed, '空间')
  assert.equal(low.suggestedAction, '安静陪伴')
  assert.equal(low.responseStyle, '温柔安静')

  assert.equal(normalizeEmotionAnalysis(null), null)
  assert.equal(normalizeEmotionAnalysis({ emotionIntensity: 3 }), null)
  assert.equal(normalizeEmotionAnalysis({ primaryEmotion: '   ' }), null)
  assert.equal(normalizeEmotionAnalysis({ primaryEmotion: '焦虑', emotionIntensity: 'abc' }).emotionIntensity, 3)
})

test('normalizeEmotionAnalysis keeps pet actions consistent with the primary emotion', () => {
  const relaxed = normalizeEmotionAnalysis({
    primaryEmotion: '开心',
    emotionIntensity: 3,
    suggestedAction: '靠近陪伴',
    responseStyle: '轻松活泼',
  })
  assert.equal(relaxed.suggestedAction, '活泼互动')

  const calmHappy = normalizeEmotionAnalysis({
    primaryEmotion: '满足',
    emotionIntensity: 2,
    suggestedAction: '安静陪伴',
    responseStyle: '温柔安静',
  })
  assert.equal(calmHappy.suggestedAction, '开心游动')

  const sad = normalizeEmotionAnalysis({
    primaryEmotion: '难过',
    emotionIntensity: 3,
    suggestedAction: '活泼互动',
    responseStyle: '温柔安静',
  })
  assert.equal(sad.suggestedAction, '靠近陪伴')

  const anxious = normalizeEmotionAnalysis({
    primaryEmotion: '焦虑',
    emotionIntensity: 3,
    suggestedAction: '开心游动',
    responseStyle: '温柔安静',
  })
  assert.equal(anxious.suggestedAction, '温柔回应')

  const relieved = normalizeEmotionAnalysis({
    primaryEmotion: '平静',
    secondaryEmotions: ['开心'],
    emotionIntensity: 3,
    suggestedAction: '安静陪伴',
    responseStyle: '温柔安静',
  })
  assert.equal(relieved.suggestedAction, '开心游动')
})

test('parseMemoryCandidates filters junk, dedupes and caps at five', () => {
  const parsed = parseMemoryCandidates({
    memories: [
      { content: '用户写下了一篇日记', category: 'personal_fact', importance: 3 },
      { content: '你最近在准备期末考试，尤其担心西方经济学', category: 'concern', importance: 9 },
      { content: '你最近在准备期末考试，尤其担心西方经济学。', category: 'concern', importance: 4 },
      { content: '喜欢喝海盐拿铁', category: 'preference', importance: 2 },
      { content: '没有明确分类的事实', category: 'unknown', importance: 3 },
      { content: '你养了一只叫团子的橘猫', category: 'relationship', importance: 4 },
      { content: '你计划今年冬天去哈尔滨看雪', category: 'ongoing_goal', importance: 3 },
      { content: '你刚刚吃了一碗面', category: 'personal_fact', importance: 1 },
      { content: '你每周三晚上去游泳', category: 'preference', importance: 2 },
      { content: '你最近在学习吉他', category: 'ongoing_goal', importance: 3 },
    ],
  })

  assert.equal(parsed.length, 5)
  assert.deepEqual(parsed[0], {
    content: '你最近在准备期末考试，尤其担心西方经济学',
    category: 'concern',
    importance: 5,
  })
  assert.equal(parsed[1].content, '喜欢喝海盐拿铁')
  assert.equal(parsed.length, 5)

  assert.deepEqual(parseMemoryCandidates({ memories: [] }), [])
  assert.deepEqual(parseMemoryCandidates([]), [])
  assert.equal(parseMemoryCandidates({ nope: [] }), null)
  assert.equal(parseMemoryCandidates('text'), null)
})

test('normalizeMemoryContext caps at five entries and sanitizes fields', () => {
  const raw = Array.from({ length: 7 }, (_, index) => ({
    content: `  记忆 ${index}  `,
    category: index === 0 ? 'hack' : 'concern',
    importance: index === 0 ? 99 : 3,
    createdAt: index === 0 ? '2026-12-17T08:00:00.000Z' : 'bad-date',
    admin: true,
  }))
  const memories = normalizeMemoryContext(raw)
  assert.equal(memories.length, 5)
  assert.deepEqual(memories[0], {
    content: '记忆 0',
    category: 'personal_fact',
    importance: 5,
    createdAt: '2026-12-17',
  })
  assert.equal('createdAt' in memories[1], false)
  assert.equal('admin' in memories[0], false)
  assert.deepEqual(normalizeMemoryContext('nope'), [])
  assert.deepEqual(normalizeMemoryContext([{ content: '   ' }, null, 3]), [])
})

// ---------------------------------------------------------------------------
// /api/companion/analyze
// ---------------------------------------------------------------------------

test('analyze returns a normalized structured emotion reading', async () => {
  const upstream = await startUpstream(async () =>
    completion(
      '好的，我的分析是：\n```json\n' +
        JSON.stringify({
          primaryEmotion: '焦虑',
          secondaryEmotions: ['担忧', '疲惫'],
          emotionIntensity: 4,
          emotionReason: '对期末考试和西方经济学感到担忧，晚上睡得不太好',
          companionshipNeed: '安慰',
          suggestedAction: '温柔回应',
          responseStyle: '温柔安静',
        }) +
        '\n```',
    ),
  )
  const app = await startApp({ apiKey: 'server-secret-key', baseUrl: upstream.url })

  try {
    const response = await post(app.url, '/api/companion/analyze', {
      content: '最近一直在准备期末考试，感觉压力很大，尤其担心西方经济学，晚上也睡得不太好。',
      mood: '疲惫',
    })
    assert.equal(response.status, 200)
    const data = await response.json()
    assert.equal(data.analysis.primaryEmotion, '焦虑')
    assert.deepEqual(data.analysis.secondaryEmotions, ['担忧', '疲惫'])
    assert.equal(data.analysis.emotionIntensity, 4)
    assert.equal(data.analysis.companionshipNeed, '安慰')
    assert.equal(data.analysis.suggestedAction, '温柔回应')
    assert.match(data.analyzedAt, /^\d{4}-\d{2}-\d{2}T/)
    assert.equal(data.model, 'deepseek-flash-test-model')
    assert.equal(JSON.stringify(data).includes('server-secret-key'), false)

    assert.equal(upstream.requests.length, 1)
    const forwarded = upstream.requests[0]
    assert.equal(forwarded.url, '/chat/completions')
    assert.equal(forwarded.headers.authorization, 'Bearer server-secret-key')
    const payload = JSON.parse(forwarded.body)
    assert.equal(payload.temperature, 0.3)
    assert.equal(payload.max_tokens, 600)
    assert.equal(payload.thinking.type, 'disabled')
    assert.match(payload.messages[0].content, /情绪理解模块/)
    assert.match(payload.messages[0].content, /只输出一个 JSON 对象/)
    assert.match(payload.messages[1].content, /用户手动标记的心情：疲惫/)
    assert.match(payload.messages[1].content, /尤其担心西方经济学/)
  } finally {
    await app.close()
    await upstream.close()
  }
})

test('analyze rejects unusable model output with a friendly 502', async () => {
  const garbage = await startUpstream(async () => completion('我觉得这封信挺复杂的，但我不太想说 JSON。'))
  const app = await startApp({ apiKey: 'test-key', baseUrl: garbage.url })
  try {
    const response = await post(app.url, '/api/companion/analyze', { content: '今天有点累。', mood: '疲惫' })
    assert.equal(response.status, 502)
    const data = await response.json()
    assert.equal(data.error.code, 'AI_INVALID_ANALYSIS')
    assert.equal(typeof data.error.message, 'string')
  } finally {
    await app.close()
    await garbage.close()
  }

  const missingPrimary = await startUpstream(async () =>
    completion(JSON.stringify({ primaryEmotion: '', emotionIntensity: 3 })),
  )
  const app2 = await startApp({ apiKey: 'test-key', baseUrl: missingPrimary.url })
  try {
    const response = await post(app2.url, '/api/companion/analyze', { content: '今天有点累。', mood: '疲惫' })
    assert.equal(response.status, 502)
    assert.equal((await response.json()).error.code, 'AI_INVALID_ANALYSIS')
  } finally {
    await app2.close()
    await missingPrimary.close()
  }
})

test('analyze validates input and maps upstream failures without leaking content', async () => {
  const app = await startApp({ apiKey: '' })
  try {
    const response = await post(app.url, '/api/companion/analyze', { content: '今天还好。', mood: '平静' })
    assert.equal(response.status, 503)
    assert.equal((await response.json()).error.code, 'AI_NOT_CONFIGURED')
  } finally {
    await app.close()
  }

  const calls = []
  const app2 = await startApp({
    apiKey: 'test-key',
    baseUrl: 'http://127.0.0.1:9',
    fetchImpl: async () => {
      calls.push(1)
      throw new Error('should not be called')
    },
  })
  try {
    const empty = await post(app2.url, '/api/companion/analyze', { content: '   ', mood: '平静' })
    assert.equal(empty.status, 400)
    assert.equal((await empty.json()).error.code, 'INVALID_CONTENT')

    const badMood = await post(app2.url, '/api/companion/analyze', { content: '今天写了一点。', mood: '狂喜' })
    assert.equal(badMood.status, 400)
    assert.equal((await badMood.json()).error.code, 'INVALID_MOOD')
    assert.equal(calls.length, 0)
  } finally {
    await app2.close()
  }

  const secretDiary = '这是绝不能被写进日志的私人日记内容。'
  const upstream = await startUpstream(async () => ({
    status: 500,
    body: { error: { message: 'internal' } },
  }))
  const app3 = await startApp({ apiKey: 'test-key', baseUrl: upstream.url })
  const logged = []
  const originalError = console.error
  console.error = (...args) => {
    logged.push(args.map((item) => (typeof item === 'string' ? item : JSON.stringify(item))).join(' '))
  }
  try {
    const response = await post(app3.url, '/api/companion/analyze', { content: secretDiary, mood: '低落' })
    assert.equal(response.status, 502)
    assert.equal((await response.json()).error.code, 'AI_UPSTREAM_ERROR')
    const joined = logged.join('\n')
    assert.equal(joined.includes(secretDiary), false)
    assert.equal(joined.includes('test-key'), false)
  } finally {
    console.error = originalError
    await app3.close()
    await upstream.close()
  }
})

test('analyze turns an upstream timeout into 504 AI_TIMEOUT', async () => {
  const upstream = await startUpstream(async () => ({ hang: true }))
  const app = await startApp({ apiKey: 'test-key', baseUrl: upstream.url, timeoutMs: 40 })
  try {
    const response = await post(app.url, '/api/companion/analyze', { content: '今天有点累。', mood: '疲惫' })
    assert.equal(response.status, 504)
    assert.equal((await response.json()).error.code, 'AI_TIMEOUT')
  } finally {
    await app.close()
    await upstream.close()
  }
})

// ---------------------------------------------------------------------------
// /api/memory/extract
// ---------------------------------------------------------------------------

test('memory extraction returns filtered candidate memories', async () => {
  const upstream = await startUpstream(async () =>
    completion(
      JSON.stringify({
        memories: [
          { content: '你最近在准备期末考试，尤其担心西方经济学', category: 'concern', importance: 5 },
          { content: '你最近在准备期末考试，尤其担心西方经济学。', category: 'concern', importance: 4 },
          { content: '用户今天写了一篇日记', category: 'personal_fact', importance: 2 },
          { content: '你晚上睡不太好', category: 'concern', importance: 3 },
          { content: '错误分类', category: 'nonsense', importance: 3 },
        ],
      }),
    ),
  )
  const app = await startApp({ apiKey: 'test-key', baseUrl: upstream.url })

  try {
    const response = await post(app.url, '/api/memory/extract', {
      content: '最近一直在准备期末考试，感觉压力很大，尤其担心西方经济学，晚上也睡得不太好。',
      mood: '疲惫',
      analysis: { primaryEmotion: '焦虑', emotionIntensity: 4, responseStyle: '温柔安静' },
    })
    assert.equal(response.status, 200)
    const data = await response.json()
    assert.deepEqual(data.memories, [
      { content: '你最近在准备期末考试，尤其担心西方经济学', category: 'concern', importance: 5 },
      { content: '你晚上睡不太好', category: 'concern', importance: 3 },
    ])
    assert.match(data.extractedAt, /^\d{4}-\d{2}-\d{2}T/)

    const payload = JSON.parse(upstream.requests[0].body)
    assert.equal(payload.max_tokens, 700)
    assert.equal(payload.temperature, 0.2)
    assert.match(payload.messages[0].content, /记忆整理模块/)
    assert.match(payload.messages[1].content, /<emotion_reading>/)
    assert.match(payload.messages[1].content, /尤其担心西方经济学/)
  } finally {
    await app.close()
    await upstream.close()
  }
})

test('memory extraction allows an empty list and rejects malformed payloads', async () => {
  const emptyUpstream = await startUpstream(async () => completion('{"memories":[]}'))
  const app = await startApp({ apiKey: 'test-key', baseUrl: emptyUpstream.url })
  try {
    const response = await post(app.url, '/api/memory/extract', {
      content: '今天天气不错，出门买了杯咖啡。',
      mood: '平静',
    })
    assert.equal(response.status, 200)
    assert.deepEqual((await response.json()).memories, [])
  } finally {
    await app.close()
    await emptyUpstream.close()
  }

  for (const bad of ['不是 JSON', '{"items": []}', '[] trailing']) {
    const upstream = await startUpstream(async () => completion(bad))
    const app2 = await startApp({ apiKey: 'test-key', baseUrl: upstream.url })
    try {
      const response = await post(app2.url, '/api/memory/extract', { content: '今天还好。', mood: '平静' })
      assert.equal(response.status, 502, `expected 502 for ${bad}`)
      assert.equal((await response.json()).error.code, 'AI_INVALID_MEMORIES')
    } finally {
      await app2.close()
      await upstream.close()
    }
  }
})

// ---------------------------------------------------------------------------
// /api/companion/reply with analysis + memories
// ---------------------------------------------------------------------------

test('reply injects emotion reading and at most five memories into the prompt', async () => {
  const upstream = await startUpstream(async () => completion('考完啦，先好好休息一下。'))
  const app = await startApp({ apiKey: 'test-key', baseUrl: upstream.url })

  const memories = Array.from({ length: 8 }, (_, index) => ({
    content: `记忆条目${index}：你之前提到过的事情`,
    category: 'concern',
    importance: 4,
    createdAt: '2026-12-17T09:00:00.000Z',
  }))

  try {
    const response = await post(app.url, '/api/companion/reply', {
      content: '今天终于考完了，感觉整个人轻松了不少。',
      mood: '开心',
      analysis: {
        primaryEmotion: '开心',
        secondaryEmotions: ['满足'],
        emotionIntensity: 3,
        emotionReason: '考试结束了',
        companionshipNeed: '陪伴',
        suggestedAction: '开心游动',
        responseStyle: '轻松活泼',
      },
      memories,
    })
    assert.equal(response.status, 200)
    assert.equal((await response.json()).reply, '考完啦，先好好休息一下。')

    const payload = JSON.parse(upstream.requests[0].body)
    const userMessage = payload.messages[1].content
    assert.match(userMessage, /<emotion_reading>/)
    assert.match(userMessage, /"primaryEmotion":"开心"/)
    assert.match(userMessage, /<long_term_memory>/)
    assert.match(userMessage, /记忆条目0/)
    assert.match(userMessage, /记忆条目4/)
    assert.equal(userMessage.includes('记忆条目5'), false)
    assert.match(userMessage, /轻松活泼/)
    assert.match(userMessage, /记于 2026-12-17/)
    assert.match(payload.messages[0].content, /不要生硬地说「我记得你……」/)
  } finally {
    await app.close()
    await upstream.close()
  }
})

test('reply without analysis or memories keeps the original prompt contract', async () => {
  const upstream = await startUpstream(async () => completion('一封普通的回信。'))
  const app = await startApp({ apiKey: 'test-key', baseUrl: upstream.url })
  try {
    const response = await post(app.url, '/api/companion/reply', {
      content: '今天有点累。',
      mood: '疲惫',
      memories: [{ content: '   ' }, { nope: true }],
    })
    assert.equal(response.status, 200)
    const userMessage = JSON.parse(upstream.requests[0].body).messages[1].content
    assert.match(userMessage, /此刻心情：疲惫/)
    assert.match(userMessage, /<diary>\n今天有点累。\n<\/diary>/)
    assert.equal(userMessage.includes('<emotion_reading>'), false)
    assert.equal(userMessage.includes('<long_term_memory>'), false)
    assert.match(userMessage, /请写一封回给写信人的短信|只输出回信正文/)
  } finally {
    await app.close()
    await upstream.close()
  }
})

test('one shared rate limiter covers analyze and reply', async () => {
  const upstream = await startUpstream(async () => completion('{"primaryEmotion":"平静"}'))
  const app = await startApp({
    apiKey: 'test-key',
    baseUrl: upstream.url,
    rateLimitMax: 2,
    rateLimitWindowMs: 60_000,
  })
  try {
    const first = await post(app.url, '/api/companion/analyze', { content: '第一封。', mood: '平静' })
    assert.equal(first.status, 200)
    const second = await post(app.url, '/api/companion/reply', { content: '第一封。', mood: '平静' })
    assert.equal(second.status, 200)
    const third = await post(app.url, '/api/companion/analyze', { content: '第二封。', mood: '平静' })
    assert.equal(third.status, 429)
    assert.equal((await third.json()).error.code, 'RATE_LIMITED')
    assert.equal(upstream.requests.length, 2)
  } finally {
    await app.close()
    await upstream.close()
  }
})
