import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { CircleAlert, LoaderCircle, RefreshCw, Send, Sparkles, X } from 'lucide-react'
import type { CompanionConnection, PetChatMessage } from '@/types'
import { formatTime } from '@/lib/date'
import { cn } from '@/lib/utils'

interface PetChatPanelProps {
  messages: readonly PetChatMessage[]
  connection: CompanionConnection
  model: string
  thinking: boolean
  error: string | null
  onSend: (text: string) => void
  onClose: () => void
  onRefreshConnection: () => void
}

const QUICK_PROMPTS = ['今天有点累', '想和你玩泡泡', '今天有一件开心的事']

const CONNECTION_HINT: Record<CompanionConnection, string> = {
  checking: '正在寻找棉花糖…',
  ready: 'AI 伙伴在线',
  unconfigured: 'AI 信使未配置',
  unreachable: '信使暂时离线',
}

export function PetChatPanel({
  messages,
  connection,
  model,
  thinking,
  error,
  onSend,
  onClose,
  onRefreshConnection,
}: PetChatPanelProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const endRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' })
  }, [messages.length, thinking])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const canSend = connection === 'ready' && !thinking && value.trim().length > 0

  const submit = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault()
    const text = value.trim()
    if (!text || connection !== 'ready' || thinking) return
    onSend(text)
    setValue('')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return
    if (event.nativeEvent.isComposing) return
    event.preventDefault()
    submit()
  }

  const applyPrompt = (prompt: string) => {
    setValue(prompt)
    inputRef.current?.focus()
  }

  return (
    <aside className='pet-chat' aria-labelledby='pet-chat-title'>
      <header className='pet-chat__head'>
        <div>
          <p className='pet-chat__kicker'>
            悄悄话 <em>a small talk</em>
          </p>
          <h2 id='pet-chat-title'>和棉花糖说说话</h2>
        </div>
        <button type='button' className='pet-chat__close' onClick={onClose} aria-label='收起聊天面板'>
          <X aria-hidden='true' />
        </button>
      </header>

      <div className='pet-chat__status' data-state={connection}>
        <i aria-hidden='true' />
        <span>{CONNECTION_HINT[connection]}</span>
        {connection === 'ready' ? <small>{model}</small> : null}
      </div>

      <div
        className='pet-chat__messages'
        role='log'
        aria-live='polite'
        aria-label='和棉花糖的对话'
      >
        {messages.length === 0 ? (
          <div className='pet-chat__empty'>
            <span className='pet-chat__empty-mark' aria-hidden='true'>
              <Sparkles />
            </span>
            <p>你们还没有说过话。</p>
            <span>短短一句就好，棉花糖在听。</span>
            <div className='pet-chat__quick'>
              {QUICK_PROMPTS.map((prompt) => (
                <button key={prompt} type='button' onClick={() => applyPrompt(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {messages.map((message) => (
          <article
            key={message.id}
            className={cn('pet-chat__message', `is-${message.role}`)}
            data-behavior={message.behavior ?? undefined}
          >
            <p>{message.text}</p>
            <span className='pet-chat__meta'>
              {message.role === 'assistant' ? '棉花糖' : '你'} · {formatTime(message.createdAt)}
            </span>
          </article>
        ))}

        {thinking ? (
          <div className='pet-chat__typing' role='status'>
            <span aria-hidden='true'>
              <i />
              <i />
              <i />
            </span>
            棉花糖正在想…
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      {connection === 'unconfigured' ? (
        <div className='pet-chat__notice' role='status'>
          <strong>信使还没有启程</strong>
          <p>
            服务端还没有配置 DeepSeek 密钥。摸摸它、玩泡泡和陪它休息都可以正常进行；配置后就能在这里聊天。
          </p>
        </div>
      ) : null}
      {connection === 'unreachable' ? (
        <div className='pet-chat__notice' role='status'>
          <strong>小岛暂时联系不上信使</strong>
          <p>请确认服务端正在运行，然后再试一次。你们写下的内容仍然安全地留在本机。</p>
          <button type='button' className='pet-chat__retry' onClick={onRefreshConnection}>
            <RefreshCw aria-hidden='true' />
            重新寻找信使
          </button>
        </div>
      ) : null}

      {error ? (
        <p className='pet-chat__error' role='alert'>
          <CircleAlert aria-hidden='true' />
          {error}
        </p>
      ) : null}

      <form className='pet-chat__form' onSubmit={submit}>
        <label className='sr-only' htmlFor='pet-chat-input'>
          对棉花糖说一句话
        </label>
        <textarea
          id='pet-chat-input'
          ref={inputRef}
          className='pet-chat__input'
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={300}
          rows={2}
          placeholder='想说什么，就对它说吧…'
          disabled={connection !== 'ready'}
        />
        <div className='pet-chat__form-foot'>
          <span>{value.length} / 300</span>
          <button type='submit' className='pet-chat__send' disabled={!canSend}>
            {thinking ? (
              <LoaderCircle className='animate-spin' aria-hidden='true' />
            ) : (
              <Send aria-hidden='true' />
            )}
            {thinking ? '在听' : '发送'}
          </button>
        </div>
        {connection === 'checking' ? (
          <p className='pet-chat__checking'>
            <LoaderCircle className='animate-spin' aria-hidden='true' />
            正在看看棉花糖有没有回到岛上…
          </p>
        ) : null}
      </form>

      <p className='pet-chat__foot'>
        棉花糖是住在小岛上的虚拟伙伴；回复由 DeepSeek 生成，对话只保存在这台设备的浏览器里。AI
        回应不能替代专业心理咨询。
      </p>
    </aside>
  )
}
