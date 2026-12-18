function readUpstreamErrorCode(payload) {
  if (!payload || typeof payload !== 'object') return ''
  if (typeof payload.error?.code === 'string') return payload.error.code
  if (typeof payload.error?.type === 'string') return payload.error.type
  return ''
}

/**
 * 调用 DeepSeek 的 chat/completions。只记录状态信息，绝不打印提示词、日记或记忆正文。
 * 返回 { ok: true, content, model } 或 { ok: false, kind, status }。
 */
export async function requestChatCompletion({
  fetchImpl = fetch,
  baseUrl,
  apiKey,
  model,
  messages,
  temperature = 0.7,
  maxTokens = 800,
  timeoutMs = 30_000,
}) {
  let upstream
  let payload = null

  try {
    upstream = await fetchImpl(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        thinking: { type: 'disabled' },
        stream: false,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    })
    payload = await upstream.json().catch(() => null)
  } catch (error) {
    const timedOut =
      error?.name === 'TimeoutError' ||
      error?.name === 'AbortError' ||
      error?.cause?.name === 'TimeoutError'
    console.error('[soulpet-api] DeepSeek request failed', {
      timedOut,
      reason: error?.name || 'UnknownError',
    })
    return { ok: false, kind: timedOut ? 'timeout' : 'network', status: 0 }
  }

  if (!upstream.ok) {
    console.error('[soulpet-api] DeepSeek returned an error', {
      status: upstream.status,
      upstreamCode: readUpstreamErrorCode(payload),
    })

    if (upstream.status === 401 || upstream.status === 403) {
      return { ok: false, kind: 'auth', status: upstream.status }
    }
    if (upstream.status === 429) {
      return { ok: false, kind: 'busy', status: upstream.status }
    }
    return { ok: false, kind: 'upstream', status: upstream.status }
  }

  const content = payload?.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) {
    return { ok: false, kind: 'empty', status: upstream.status }
  }

  return {
    ok: true,
    content: content.trim(),
    model: payload?.model || model,
  }
}
