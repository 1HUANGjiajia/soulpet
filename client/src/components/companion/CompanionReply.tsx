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
import {
  requestCompanionReply,
  requestEmotionAnalysis,
  requestMemoryExtraction,
} from '@/lib/ai'
import { formatEntryDate } from '@/lib/date'
import { selectRelevantMemories } from '@/lib/memory'
import { PET_DEFAULT_MOOD, getMoodDefinition, moodCssVars } from '@/lib/moods'
import type { CompanionConnection, CompanionEcho, DiaryEntry, EmotionAnalysisRecord } from '@/types'
import { EmotionReading } from './EmotionReading'
import type { CompanionBusy } from './EmotionReading'

const CONNECTION_COPY: Record<CompanionConnection, string> = {
  checking: '正在寻找棉花糖',
  ready: '云鲸在线',
  unconfigured: '信使未配置',
  unreachable: '信使离线',
}

interface EchoLetterProps {
  echo: CompanionEcho
  modelFallback: string
  usedMemoryCount: number
}

function EchoLetter({ echo, modelFallback, usedMemoryCount }: EchoLetterProps) {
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
        <span className='echo-letter__foot-meta'>
          {usedMemoryCount > 0 ? (
            <em>想起了 {usedMemoryCount} 件旧事</em>
          ) : null}
          <span>{formatEntryDate(echo.createdAt)}</span>
        </span>
      </div>
    </article>
  )
}

function LoadingLetter({ label }: { label: string }) {
  return (
    <div className='echo-letter echo-letter--loading'>
      <div className='echo-letter__meta'>
        <span className='echo-letter__label'>
          <Sparkles aria-hidden='true' />
          {label}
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

const BUSY_LABEL: Record<Exclude<CompanionBusy, 'none'>, string> = {
  analysis: '棉花糖正在读你的情绪…',
  memory: '正在把重要的事收进漂流瓶…',
  reply: '棉花糖正在读你的信…',
}

export function CompanionReply() {
  const {
    entries,
    echoes,
    analyses,
    memories,
    pet,
    petState,
    petBehavior,
    recordEcho,
    saveAnalysis,
    beginDiaryReaction,
    updateMemoryExtraction,
    applyMemoryExtraction,
    growth,
    todayMood,
    unlockedActions,
    freshUnlocks,
  } = useSoulpet()
  const { connection, model, refresh } = useCompanionConnection()

  const [busy, setBusy] = useState<CompanionBusy>('none')
  const [replyError, setReplyError] = useState<string | null>(null)
  const [analysisError, setAnalysisError] = useState<string | null>(null)
  const [memoryError, setMemoryError] = useState<string | null>(null)
  const [storageMessage, setStorageMessage] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const entry = entries[0] ?? null
  const echo = entry ? (echoes[entry.id] ?? null) : null
  const record = entry ? analyses[entry.id] : undefined
  const moodDefinition = getMoodDefinition(entry?.mood)
  const selfPrompt =
    (moodDefinition ?? getMoodDefinition('平静'))?.selfPrompt ??
    '如果给此刻的心情一个形状，它会是什么样的？'
  const isLoading = busy !== 'none'
  const petMood = petState.currentMood ?? pet?.mood ?? todayMood ?? entry?.mood ?? PET_DEFAULT_MOOD
  const usedMemoryCount = echo?.usedMemoryIds
    ? echo.usedMemoryIds.filter((id) => memories.some((memory) => memory.id === id)).length
    : 0

  useEffect(
    () => () => {
      abortRef.current?.abort()
    },
    [],
  )

  const startController = () => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    return controller
  }

  /** 调记忆提取接口并把候选记忆合并进漂流瓶，更新这条解读的记忆状态。 */
  const rememberForRecord = async (
    target: DiaryEntry,
    analysisRecord: EmotionAnalysisRecord,
    controller: AbortController,
  ) => {
    setBusy('memory')
    const extraction = await requestMemoryExtraction({
      content: target.content,
      mood: target.mood,
      analysis: analysisRecord,
      signal: controller.signal,
    })
    if (controller.signal.aborted) return

    if (!extraction.ok) {
      if (extraction.aborted) return
      setMemoryError(extraction.message)
      const marked = updateMemoryExtraction(target.id, {
        status: 'failed',
        message: extraction.message,
      })
      if (!marked.ok) setStorageMessage(marked.message)
      return
    }

    const applied = applyMemoryExtraction(
      target.id,
      extraction.data.memories,
      extraction.data.extractedAt,
    )
    if (!applied.ok) {
      setMemoryError(applied.message)
      updateMemoryExtraction(target.id, { status: 'failed', message: applied.message })
    }
  }

  /** 分析情绪（保存解读并驱动宠物行为），成功后继续提取长期记忆。 */
  const analyzeAndRemember = async (
    target: DiaryEntry,
    controller: AbortController,
  ): Promise<EmotionAnalysisRecord | null> => {
    setAnalysisError(null)
    setMemoryError(null)
    setStorageMessage(null)
    setBusy('analysis')

    const analysisResult = await requestEmotionAnalysis({
      content: target.content,
      mood: target.mood,
      signal: controller.signal,
    })
    if (controller.signal.aborted) return null

    if (!analysisResult.ok) {
      if (analysisResult.aborted) return null
      setAnalysisError(analysisResult.message)
      if (analysisResult.notConfigured) void refresh()
      return null
    }

    const nextRecord: EmotionAnalysisRecord = {
      ...analysisResult.data.analysis,
      model: analysisResult.data.model || model,
      analyzedAt: analysisResult.data.analyzedAt || new Date().toISOString(),
      memoryExtraction: { status: 'pending' },
    }

    const saved = saveAnalysis(target.id, nextRecord)
    if (!saved.ok) setStorageMessage(saved.message)

    await rememberForRecord(target, nextRecord, controller)
    return nextRecord
  }

  /** 只读情绪 + 收记忆，不生成回信。 */
  const analyzeOnly = async () => {
    if (!entry || connection !== 'ready' || busy !== 'none') return
    beginDiaryReaction(entry)
    const controller = startController()
    setReplyError(null)
    try {
      await analyzeAndRemember(entry, controller)
    } finally {
      if (!controller.signal.aborted) setBusy('none')
    }
  }

  /** 只重试记忆提取（解读已存在）。 */
  const retryMemory = async () => {
    if (!entry || connection !== 'ready' || busy !== 'none') return
    const currentRecord = analyses[entry.id]
    if (!currentRecord) return
    const controller = startController()
    setMemoryError(null)
    setStorageMessage(null)
    try {
      await rememberForRecord(entry, currentRecord, controller)
    } finally {
      if (!controller.signal.aborted) setBusy('none')
    }
  }

  /** 主流程：缺解读先读懂 → 缺记忆先收好 → 检索相关旧记忆 → 生成回信。 */
  const requestReply = async () => {
    if (!entry || connection !== 'ready' || busy !== 'none') return

    const target = entry
    beginDiaryReaction(target)
    const controller = startController()
    setReplyError(null)
    setAnalysisError(null)
    setMemoryError(null)
    setStorageMessage(null)

    try {
      let currentRecord = analyses[target.id]

      if (!currentRecord) {
        const fresh = await analyzeAndRemember(target, controller)
        if (controller.signal.aborted) return
        if (!fresh) return
        currentRecord = fresh
      } else if (currentRecord.memoryExtraction.status === 'pending') {
        await rememberForRecord(target, currentRecord, controller)
        if (controller.signal.aborted) return
      }

      setBusy('reply')

      // 只用“过去”的记忆来回应此刻：排除这篇日记刚刚留下的同源记忆。
      const pastMemories = memories.filter((memory) => memory.sourceEntryId !== target.id)
      const relevantMemories = selectRelevantMemories(pastMemories, target.content, new Date())

      const replyResult = await requestCompanionReply({
        content: target.content,
        mood: target.mood,
        analysis: currentRecord,
        memories: relevantMemories,
        signal: controller.signal,
      })
      if (controller.signal.aborted) return

      if (!replyResult.ok) {
        if (replyResult.aborted) return
        setReplyError(replyResult.message)
        if (replyResult.notConfigured) void refresh()
        return
      }

      const nextEcho: CompanionEcho = {
        reply: replyResult.data.reply,
        model: replyResult.data.model || model,
        createdAt: replyResult.data.generatedAt || new Date().toISOString(),
        ...(relevantMemories.length > 0
          ? { usedMemoryIds: relevantMemories.map((memory) => memory.id) }
          : {}),
      }

      const saved = recordEcho(target.id, nextEcho)
      if (!saved.ok) setStorageMessage(saved.message)
    } finally {
      if (!controller.signal.aborted) setBusy('none')
    }
  }

  const showEmotionCard =
    entry && (record || connection === 'ready' || busy !== 'none' || analysisError)

  return (
    <aside className='reply-panel' id='echo' aria-labelledby='reply-title'>
      <div className='reply-panel__portrait'>
        <CompanionPortrait
          mood={petMood}
          level={growth.level}
          theme='dusk'
          behavior={petBehavior.behavior}
          action={pet?.action ?? null}
          unlocked={unlockedActions}
          fresh={freshUnlocks}
        />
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
          把最新的手记轻轻放进潮水，它会先读懂你的情绪，再带回一封短短的回信。不是完美的建议，只是一段认真的陪伴。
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

        {showEmotionCard ? (
          <EmotionReading
            record={record}
            modelFallback={model}
            busy={busy}
            online={connection === 'ready'}
            analysisError={analysisError}
            memoryError={memoryError}
            memoryCount={memories.length}
            onAnalyze={() => void analyzeOnly()}
            onRetryMemory={() => void retryMemory()}
          />
        ) : null}

        {entry ? (
          <div className='reply-response' aria-live='polite'>
            {busy === 'reply' ? (
              <LoadingLetter label='棉花糖正在读信' />
            ) : echo ? (
              <EchoLetter
                echo={echo}
                modelFallback={model}
                usedMemoryCount={usedMemoryCount}
              />
            ) : connection === 'checking' ? (
              <div className='reply-placeholder'>
                <LoaderCircle className='animate-spin' aria-hidden='true' />
                正在看看棉花糖有没有回到岛上…
              </div>
            ) : connection === 'ready' ? (
              <div className='reply-placeholder'>
                <Sparkles aria-hidden='true' />
                {record
                  ? '还差一封回信。把最新的一封轻轻放进潮水吧。'
                  : '还没有回信。棉花糖会先读懂情绪，再把回信带回来。'}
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
              {isLoading ? BUSY_LABEL[busy as Exclude<CompanionBusy, 'none'>] : echo ? '重新生成回信' : '请棉花糖回信'}
            </Button>
            <p className='reply-send-note'>
              点击后，这篇手记会先由 DeepSeek 读懂情绪，再结合相关的旧记忆生成回信；只有此时才会发送给
              AI，手记本身仍只保存在本机。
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

        {replyError ? (
          <p className='reply-error' role='alert'>
            <CircleAlert aria-hidden='true' />
            {replyError}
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
          AI 生成内容仅供参考，不能替代专业心理咨询。你写下的手记、情绪解读、棉花糖记住的事与收到的回信，都保存在这台设备的浏览器里。
        </p>
      </div>
    </aside>
  )
}
