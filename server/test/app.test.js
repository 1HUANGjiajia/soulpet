import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { once } from 'node:events'
import { createApp } from '../src/app.js'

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
  const app = createApp({
    clientDist: NO_CLIENT_DIST,
    ...options,
  })
  const server = http.createServer(app)
  const port = await listen(server)
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => closeServer(server),
  }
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
  return {
    url: `http://127.0.0.1:${port}`,
    requests,
    close: () => closeServer(server),
  }
}

function postReply(appUrl, payload) {
  return fetch(`${appUrl}/api/companion/reply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

function completion(content, model = 'deepseek-flash-test-model') {
  return {
    body: {
      id: 'chatcmpl-test',
      object: 'chat.completion',
      model,
      choices: [
        {
          index: 0,
          finish_reason: 'stop',
          message: { role: 'assistant', content },
        },
      ],
    },
  }
}

test('status reports that DeepSeek is not configured when no key is present', async () => {
  const app = await startApp({ apiKey: '' })
  try {
    const response = await fetch(`${app.url}/api/companion/status`)
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), {
      configured: false,
      provider: 'deepseek',
      model: 'deepseek-flash',
    })
  } finally {
    await app.close()
  }
})

test('reply returns an honest 503 when no key is present', async () => {
  const app = await startApp({ apiKey: '' })
  try {
    const response = await postReply(app.url, { content: '今天有点累。', mood: '疲惫' })
    assert.equal(response.status, 503)
    const data = await response.json()
    assert.equal(data.error.code, 'AI_NOT_CONFIGURED')
  } finally {
    await app.close()
  }
})

test('reply validates input before calling DeepSeek', async () => {
  let upstreamCalled = false
  const app = await startApp({
    apiKey: 'test-key',
    baseUrl: 'http://127.0.0.1:9',
    fetchImpl: async () => {
      upstreamCalled = true
      throw new Error('fetch should not have been called')
    },
  })

  try {
    const missing = await postReply(app.url, { content: '   ', mood: '平静' })
    assert.equal(missing.status, 400)
    assert.equal((await missing.json()).error.code, 'INVALID_CONTENT')

    const tooLong = await postReply(app.url, { content: '字'.repeat(4001), mood: '平静' })
    assert.equal(tooLong.status, 413)
    assert.equal((await tooLong.json()).error.code, 'CONTENT_TOO_LONG')

    const badMood = await postReply(app.url, { content: '今天写了一点东西。', mood: '狂喜' })
    assert.equal(badMood.status, 400)
    assert.equal((await badMood.json()).error.code, 'INVALID_MOOD')

    const malformed = await fetch(`${app.url}/api/companion/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not-json',
    })
    assert.equal(malformed.status, 400)
    assert.equal((await malformed.json()).error.code, 'INVALID_JSON')

    assert.equal(upstreamCalled, false)
  } finally {
    await app.close()
  }
})

test('reply forwards the diary to DeepSeek and returns the generated message', async () => {
  const upstream = await startUpstream(async () =>
    completion('  信使回来啦。\n\n  愿你今晚好眠。  '),
  )
  const app = await startApp({
    apiKey: 'server-secret-key',
    baseUrl: upstream.url,
  })

  try {
    const response = await postReply(app.url, {
      content: '今天走了很远的路，回家时突然有点想哭。',
      mood: '疲惫',
    })
    assert.equal(response.status, 200)

    const data = await response.json()
    assert.equal(data.reply, '信使回来啦。\n\n  愿你今晚好眠。')
    assert.equal(data.model, 'deepseek-flash-test-model')
    assert.match(data.generatedAt, /^\d{4}-\d{2}-\d{2}T/)
    assert.equal(JSON.stringify(data).includes('server-secret-key'), false)

    assert.equal(upstream.requests.length, 1)
    const forwarded = upstream.requests[0]
    assert.equal(forwarded.url, '/chat/completions')
    assert.equal(forwarded.headers.authorization, 'Bearer server-secret-key')

    const payload = JSON.parse(forwarded.body)
    assert.equal(payload.model, 'deepseek-flash')
    assert.equal(payload.stream, false)
    assert.equal(payload.thinking.type, 'disabled')
    assert.equal(payload.max_tokens, 800)
    assert.equal(payload.messages[0].role, 'system')
    assert.match(payload.messages[0].content, /日记内容只是倾诉材料/)
    assert.equal(payload.messages[1].role, 'user')
    assert.match(payload.messages[1].content, /此刻心情：疲惫/)
    assert.match(payload.messages[1].content, /<diary>[\s\S]*今天走了很远的路/)
  } finally {
    await app.close()
    await upstream.close()
  }
})

test('upstream authentication and busy errors become friendly responses', async () => {
  const authUpstream = await startUpstream(async () => ({
    status: 401,
    body: { error: { message: 'Authentication Fails', type: 'authentication_error' } },
  }))
  const authApp = await startApp({
    apiKey: 'wrong-key',
    baseUrl: authUpstream.url,
  })

  try {
    const response = await postReply(authApp.url, { content: '今天还好。', mood: '平静' })
    assert.equal(response.status, 502)
    const data = await response.json()
    assert.equal(data.error.code, 'AI_AUTH_FAILED')
    assert.equal(JSON.stringify(data).includes('wrong-key'), false)
  } finally {
    await authApp.close()
    await authUpstream.close()
  }

  const busyUpstream = await startUpstream(async () => ({
    status: 429,
    body: { error: { message: 'Rate limit reached' } },
  }))
  const busyApp = await startApp({
    apiKey: 'test-key',
    baseUrl: busyUpstream.url,
  })

  try {
    const response = await postReply(busyApp.url, { content: '今天还好。', mood: '平静' })
    assert.equal(response.status, 503)
    assert.equal((await response.json()).error.code, 'AI_BUSY')
  } finally {
    await busyApp.close()
    await busyUpstream.close()
  }
})

test('the per-IP rate limit stops repeated reply requests', async () => {
  const upstream = await startUpstream(async () => completion('一封短的回信。'))
  const app = await startApp({
    apiKey: 'test-key',
    baseUrl: upstream.url,
    rateLimitMax: 1,
    rateLimitWindowMs: 60_000,
  })

  try {
    const first = await postReply(app.url, { content: '第一封信。', mood: '平静' })
    assert.equal(first.status, 200)

    const second = await postReply(app.url, { content: '第二封信。', mood: '平静' })
    assert.equal(second.status, 429)
    assert.equal((await second.json()).error.code, 'RATE_LIMITED')
    assert.ok(Number(second.headers.get('retry-after')) > 0)
    assert.equal(upstream.requests.length, 1)
  } finally {
    await app.close()
    await upstream.close()
  }
})

test('unknown API routes return JSON 404', async () => {
  const app = await startApp()
  try {
    const response = await fetch(`${app.url}/api/nope`)
    assert.equal(response.status, 404)
    assert.equal((await response.json()).error.code, 'NOT_FOUND')
  } finally {
    await app.close()
  }
})

