import { useEffect, useRef, useState } from 'react'
import {
  CircleAlert,
  LoaderCircle,
  MailOpen,
  Moon,
  RefreshCw,
  Send,
  Sparkles,
} from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'
import { CompanionPortrait } from '@/components/art/CompanionPortrait'
import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DisplayText } from '@/components/ui/display-text'
import { useCompanionConnection } from '@/hooks/useCompanionConnection'
import { formatEntryDate } from '@/lib/date'
import { PET_DEFAULT_MOOD, getMoodDefinition, moodCssVars } from '@/lib/moods'
import type { CompanionConnection, CompanionEcho } from '@/types'

const CONNECTION_COPY: Record<CompanionConnection, string> = {
  checking: '正在寻找棉花糖',
  ready: '云鲸在线',
  unconfigured: '信使未配置',
  unreachable: '信使离线',
}

interface EchoLetterProps {
  echo: CompanionEcho
  modelFallback: string
}

function EchoLetter({ echo, modelFallback }: EchoLetterProps) {
  return (
    <article className='echo-letter'>
      <div className='echo-letter__meta'>
        <span className='echo-letter__label'>
          <Sparkles aria-hidden='true' />
          棉花糖的回信
        </span>
        <Badge variant='gold'>AI 生成</Badge>
      </div>
      <p className='echo-letter__text'>{echo.reply}</p>
      <div className='echo-letter__foot'>
        <span>DeepSeek · {echo.model || modelFallback}</span>
        <span>{formatEntryDate(echo.createdAt)}</span>
      </div>
    </article>
  )
}

function LoadingLetter() {
  return (
    <div className='echo-letter echo-letter--loading'>
      <div className='echo-letter__meta'>
        <span className='echo-letter__label'>
          <Sparkles aria-hidden='true' />
          棉花糖正在读信
        </span>
        <Badge variant='gold'>AI</Badge>
      </div>
      <div className='echo-letter__lines' aria-hidden='true'>
        <i />
        <i />
        <i />
      </div>
      <p className='echo-letter__loading-text'>潮水正把你的字句带到月光下…</p>
    </div>
  )
}

export function CompanionReply() {
  const { entries, echoes, recordEcho, growth, todayMood } = useSoulpet()
  const { connection, model, refresh } = useCompanionConnection()
  const [replyState, setReplyState] = useState<'idle' | 'loading' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [storageMessage, setStorageMessage] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const entry = entries[0] ?? null
  const echo = entry ? (echoes[entry.id] ?? null) : null
  const moodDefinition = getMoodDefinition(entry?.mood)
  const selfPrompt =
    (moodDefinition ?? getMoodDefinition('平静'))?.selfPrompt ??
    '如果给此刻的心情一个形状，它会是什么样的？'
  const isLoading = replyState === 'loading'
  const petMood = todayMood ?? entry?.mood ?? PET_DEFAULT_MOOD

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
          typeof data.generatedAt === 'string' ? data.generatedAt : new Date().toISOString(),
      }

      if (controller.signal.aborted) return

      const saved = recordEcho(entry.id, nextEcho)
      setReplyState('idle')
      if (!saved.ok) setStorageMessage(saved.message)
    } catch {
      if (controller.signal.aborted) return
      setReplyState('error')
      setErrorMessage('信使暂时联系不上。请确认服务端已经启动，然后再试一次；手记还在本机。')
    }
  }

  return (
    <aside className='reply-panel' id='echo' aria-labelledby='reply-title'>
      <div className='reply-panel__portrait'>
        <CompanionPortrait mood={petMood} level={growth.level} theme='dusk' />
        <span className='reply-panel__shade' aria-hidden='true' />
      </div>

      <div className='reply-panel__body'>
        <div className='reply-panel__top'>
          <p className='kicker'>
            来自深海的回音 <em>echoes from the shore</em>
          </p>
          <span className='reply-signal' data-state={connection}>
            <i aria-hidden='true' />
            {CONNECTION_COPY[connection]}
          </span>
        </div>

        <h2 className='reply-panel__title' id='reply-title'>
          <DisplayText text='棉花糖的回信' />
        </h2>
        <p className='reply-panel__lead'>
          把最新的手记轻轻放进潮水，它会带回一封短短的回信。不是完美的建议，只是一段认真的陪伴。
        </p>

        {entry ? (
          <div className='reply-target'>
            <div className='reply-target__meta'>
              <span>最新的一封 · {formatEntryDate(entry.date)}</span>
              {moodDefinition ? (
                <span className='reply-target__mood' style={moodCssVars(moodDefinition)}>
                  <MoodGlyph glyph={moodDefinition.glyph} />
                  {moodDefinition.id}
                </span>
              ) : (
                <span className='reply-target__mood is-empty'>未标潮色</span>
              )}
            </div>
            <p className='reply-target__excerpt'>{entry.content}</p>
          </div>
        ) : (
          <div className='reply-empty'>
            <span className='reply-empty__icon' aria-hidden='true'>
              <MailOpen />
            </span>
            <div>
              <strong>棉花糖的邮袋还是空的。</strong>
              <p>先写下今天的第一封信，它才有话可回。</p>
              <a className='reply-empty__link' href='#letter-editor'>
                去写第一封信
              </a>
            </div>
          </div>
        )}

        {entry ? (
          <div className='reply-response' aria-live='polite'>
            {isLoading ? (
              <LoadingLetter />
            ) : echo ? (
              <EchoLetter echo={echo} modelFallback={model} />
            ) : connection === 'checking' ? (
              <div className='reply-placeholder'>
                <LoaderCircle className='animate-spin' aria-hidden='true' />
                正在看看棉花糖有没有回到岛上…
              </div>
            ) : connection === 'ready' ? (
              <div className='reply-placeholder'>
                <Sparkles aria-hidden='true' />
                还没有回信。把最新的一封轻轻放进潮水吧。
              </div>
            ) : null}
          </div>
        ) : null}

        {entry && connection === 'ready' ? (
          <div className='reply-actions'>
            <Button
              variant='moon'
              size='lg'
              className='reply-send'
              onClick={() => void requestReply()}
              disabled={isLoading}
            >
              {isLoading ? (
                <LoaderCircle className='animate-spin' aria-hidden='true' />
              ) : (
                <Send aria-hidden='true' />
              )}
              {isLoading ? '棉花糖正在读你的信…' : echo ? '再听一次回信' : '请棉花糖回信'}
            </Button>
            <p className='reply-send-note'>
              点击后，这篇手记会发送给 DeepSeek，用于生成回信。
            </p>
          </div>
        ) : null}

        {entry && connection === 'unconfigured' ? (
          <>
            <div className='reply-callout' role='status'>
              <span className='reply-callout__icon' aria-hidden='true'>
                <Moon />
              </span>
              <div>
                <strong>信使还没有启程</strong>
                <p>
                  服务端还没有配置 DeepSeek 密钥。手记仍然安全地留在本机，配置后就能收到真正的
                  AI 回信。
                </p>
              </div>
            </div>
            <details className='reply-config'>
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
                当前模型：<code>{model}</code>。密钥只保存在服务端，永远不会进入浏览器。
              </p>
            </details>
          </>
        ) : null}

        {entry && connection === 'unreachable' ? (
          <div className='reply-callout' role='status'>
            <span className='reply-callout__icon' aria-hidden='true'>
              <RefreshCw />
            </span>
            <div>
              <strong>棉花糖暂时游远了</strong>
              <p>AI 服务还没有启动，或者暂时无法连接。请确认服务端正在运行，然后再试一次。</p>
              <button type='button' className='reply-retry' onClick={refresh}>
                <RefreshCw aria-hidden='true' />
                重新寻找信使
              </button>
            </div>
          </div>
        ) : null}

        {errorMessage ? (
          <p className='reply-error' role='alert'>
            <CircleAlert aria-hidden='true' />
            {errorMessage}
          </p>
        ) : null}
        {storageMessage ? (
          <p className='reply-storage-note' role='status'>
            {storageMessage}
          </p>
        ) : null}

        {entry && (connection === 'unconfigured' || connection === 'unreachable') ? (
          <div className='reply-self'>
            <span className='reply-self__label'>岛屿手记 · 非 AI</span>
            <p>{selfPrompt}</p>
          </div>
        ) : null}

        <p className='reply-panel__foot'>
          AI 生成内容仅供参考，不能替代专业心理咨询。你写下的手记与收到的回信，都保存在这台设备的浏览器里。
        </p>
      </div>
    </aside>
  )
}
