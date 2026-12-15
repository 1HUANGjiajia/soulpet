import { useEffect, useRef, useState } from 'react'
import type {
  CompanionConnection,
  CompanionEcho,
  DiaryEntry,
} from '../../types'
import type { ActionResult } from '../../hooks/useSoulpetVault'
import { useCompanionConnection } from '../../hooks/useCompanionConnection'
import { formatEntryDate } from '../../lib/date'
import { getMoodDefinition, moodCssVars } from '../../lib/moods'
import {
  ArrowUpRightIcon,
  EnvelopeIcon,
  MoonIcon,
  RefreshIcon,
  SendIcon,
  SparkleIcon,
} from '../ui/Icons'
import { MoodGlyph } from '../mood/MoodGlyph'
import './journal.css'

interface CompanionPanelProps {
  entry: DiaryEntry | null
  echoes: Record<string, CompanionEcho>
  onRecordEcho: (entryId: string, echo: CompanionEcho) => ActionResult
}

type ReplyState = 'idle' | 'loading' | 'error'

const CONNECTION_COPY: Record<CompanionConnection, string> = {
  checking: '正在寻找信使',
  ready: '信使在线',
  unconfigured: '信使未配置',
  unreachable: '信使离线',
}

interface EchoCardProps {
  echo: CompanionEcho
  modelFallback: string
}

function EchoCard({ echo, modelFallback }: EchoCardProps) {
  return (
    <article className="echo-card">
      <div className="echo-card__meta">
        <span className="echo-card__label">
          <SparkleIcon />
          棉花糖的回信
        </span>
        <span className="echo-card__tag">AI 生成</span>
      </div>
      <p className="echo-card__text">{echo.reply}</p>
      <div className="echo-card__foot">
        <span>DeepSeek · {echo.model || modelFallback}</span>
        <span>{formatEntryDate(echo.createdAt)}</span>
      </div>
    </article>
  )
}

function LoadingCard() {
  return (
    <div className="echo-card echo-card--loading">
      <div className="echo-card__meta">
        <span className="echo-card__label">
          <SparkleIcon />
          棉花糖正在读信
        </span>
        <span className="echo-card__tag">AI</span>
      </div>
      <div className="echo-lines" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <p className="echo-card__loading-text">潮水正在把你的字句带到岸边…</p>
    </div>
  )
}

export function CompanionPanel({ entry, echoes, onRecordEcho }: CompanionPanelProps) {
  const { connection, model, refresh } = useCompanionConnection()
  const [replyState, setReplyState] = useState<ReplyState>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [storageMessage, setStorageMessage] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const echo = entry ? echoes[entry.id] ?? null : null
  const moodDefinition = getMoodDefinition(entry?.mood)
  const selfPrompt =
    (moodDefinition ?? getMoodDefinition('平静'))?.selfPrompt ??
    '如果给此刻的心情一个形状，它会是什么样的？'
  const isLoading = replyState === 'loading'

  useEffect(
    () => () => {
      abortRef.current?.abort()
    },
    [],
  )

  const requestReply = async () => {
    if (!entry || connection !== 'ready' || isLoading) return

    const controller = new AbortController()
    abortRef.current = controller
    setReplyState('loading')
    setErrorMessage(null)
    setStorageMessage(null)

    try {
      const response = await fetch('/api/companion/reply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ content: entry.content, mood: entry.mood }),
        signal: controller.signal,
      })

      const payload: unknown = await response.json().catch(() => null)

      if (!response.ok) {
        const errorObject =
          payload && typeof payload === 'object'
            ? (payload as { error?: { code?: unknown; message?: unknown } }).error
            : undefined
        const message =
          typeof errorObject?.message === 'string'
            ? errorObject.message
            : '信使这次没有带回回信，请稍后再试。'

        if (!controller.signal.aborted) {
          setReplyState('error')
          setErrorMessage(message)
          if (errorObject?.code === 'AI_NOT_CONFIGURED') void refresh()
        }
        return
      }

      const data =
        payload && typeof payload === 'object'
          ? (payload as { reply?: unknown; model?: unknown; generatedAt?: unknown })
          : {}

      if (typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('Empty reply')
      }

      const nextEcho: CompanionEcho = {
        reply: data.reply.trim(),
        model: typeof data.model === 'string' && data.model ? data.model : model,
        createdAt:
          typeof data.generatedAt === 'string'
            ? data.generatedAt
            : new Date().toISOString(),
      }

      if (controller.signal.aborted) return

      const saved = onRecordEcho(entry.id, nextEcho)
      setReplyState('idle')
      if (!saved.ok) setStorageMessage(saved.message)
    } catch {
      if (controller.signal.aborted) return
      setReplyState('error')
      setErrorMessage(
        '信使暂时联系不上。请确认服务端已经启动，然后再试一次；手记还在本机。',
      )
    }
  }

  return (
    <aside className="companion-panel" aria-labelledby="companion-title">
      <div className="companion-panel__top">
        <p className="companion-panel__kicker">ECHOES FROM THE SHORE</p>
        <span className="companion-signal" data-state={connection}>
          <i aria-hidden="true" />
          {CONNECTION_COPY[connection]}
        </span>
      </div>

      <h3 className="companion-panel__title" id="companion-title">
        棉花糖的<span>回信</span>
      </h3>
      <p className="companion-panel__lead">
        把最新的手记轻轻交出去，潮水会带回一封短短的回信。不是完美的建议，只是一段认真的陪伴。
      </p>

      {entry ? (
        <div className="companion-target">
          <div className="companion-target__meta">
            <span>最新的一封 · {formatEntryDate(entry.date)}</span>
            {moodDefinition ? (
              <span
                className="companion-target__mood"
                style={moodCssVars(moodDefinition)}
              >
                <MoodGlyph glyph={moodDefinition.glyph} />
                {moodDefinition.id}
              </span>
            ) : (
              <span className="companion-target__mood is-empty">未标心情</span>
            )}
          </div>
          <p className="companion-target__excerpt">{entry.content}</p>
        </div>
      ) : (
        <div className="companion-empty">
          <span className="companion-empty__icon" aria-hidden="true">
            <EnvelopeIcon />
          </span>
          <div>
            <strong>信使的邮袋里还是空的。</strong>
            <p>先写下一页，把手记收好，棉花糖才有信可读。</p>
            <a className="companion-empty__link" href="#diary-editor">
              去写第一封信
              <ArrowUpRightIcon />
            </a>
          </div>
        </div>
      )}

      {entry ? (
        <div className="companion-response" aria-live="polite">
          {isLoading ? (
            <LoadingCard />
          ) : echo ? (
            <EchoCard echo={echo} modelFallback={model} />
          ) : connection === 'checking' ? (
            <div className="companion-placeholder">
              <span className="spinner spinner--light" aria-hidden="true" />
              正在看看信使在不在岛上…
            </div>
          ) : connection === 'ready' ? (
            <div className="companion-placeholder">
              <SparkleIcon />
              还没有回信。把最新的一封手记轻轻交出去吧。
            </div>
          ) : null}
        </div>
      ) : null}

      {entry && connection === 'ready' ? (
        <div className="companion-actions">
          <button
            type="button"
            className="btn btn--sun companion-send"
            onClick={() => void requestReply()}
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="spinner" aria-hidden="true" />
            ) : (
              <SendIcon />
            )}
            {isLoading ? '信使正在读你的信…' : echo ? '再听一次回信' : '请棉花糖回信'}
          </button>
          <p className="companion-send-note">
            点击后，这篇手记会发送给 DeepSeek，用于生成回信。
          </p>
        </div>
      ) : null}

      {entry && connection === 'unconfigured' ? (
        <div className="companion-callout" role="status">
          <span className="companion-callout__icon" aria-hidden="true">
            <MoonIcon />
          </span>
          <div>
            <strong>信使还没有启程</strong>
            <p>
              服务端还没有配置 DeepSeek 密钥。手记仍安全地留在本机，配置后就能收到真正的
              AI 回信。
            </p>
          </div>
        </div>
      ) : null}

      {entry && connection === 'unconfigured' ? (
        <details className="companion-config">
          <summary>如何连接 DeepSeek？</summary>
          <ol>
            <li>
              把 <code>server/.env.example</code> 复制为 <code>server/.env</code>
            </li>
            <li>
              在 <code>DEEPSEEK_API_KEY</code> 中填入你的密钥
            </li>
            <li>
              重新运行 <code>npm run dev</code>
            </li>
          </ol>
          <p>
            当前模型：<code>{model}</code>。密钥只保存在服务端，永远不会进入前端代码。
          </p>
        </details>
      ) : null}

      {entry && connection === 'unreachable' ? (
        <div className="companion-callout" role="status">
          <span className="companion-callout__icon" aria-hidden="true">
            <RefreshIcon />
          </span>
          <div>
            <strong>信使暂时不在岛上</strong>
            <p>
              AI 服务还没有启动，或者暂时无法连接。请确认服务端正在运行，然后再试一次。
            </p>
            <button type="button" className="companion-retry" onClick={refresh}>
              <RefreshIcon />
              重新寻找信使
            </button>
          </div>
        </div>
      ) : null}

      {errorMessage ? (
        <p className="companion-error" role="alert">
          {errorMessage}
        </p>
      ) : null}
      {storageMessage ? (
        <p className="companion-storage-note" role="status">
          {storageMessage}
        </p>
      ) : null}

      {entry && (connection === 'unconfigured' || connection === 'unreachable') ? (
        <div className="companion-self">
          <span className="companion-self__label">岛屿手记 · 非 AI</span>
          <p>{selfPrompt}</p>
        </div>
      ) : null}

      <p className="companion-panel__foot">
        AI 生成内容仅供参考，不能替代专业心理咨询。你写下的手记与收到的回信，都保存在这台设备的浏览器里。
      </p>
    </aside>
  )
}
