import {
  CircleAlert,
  Eye,
  LoaderCircle,
  RefreshCw,
  Sparkles,
  Waves,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { EmotionAnalysisRecord } from '@/types'
import { COMPANIONSHIP_NEED_META, intensityLabel } from '@/lib/emotion'
import { PET_BEHAVIOR_META } from '@/lib/pet'

export type CompanionBusy = 'none' | 'analysis' | 'memory' | 'reply'

interface EmotionReadingProps {
  record?: EmotionAnalysisRecord
  modelFallback: string
  busy: CompanionBusy
  online: boolean
  analysisError: string | null
  memoryError: string | null
  memoryCount: number
  onAnalyze: () => void
  onRetryMemory: () => void
}

const INTENSITY_LEVELS = [1, 2, 3, 4, 5]

/**
 * 「棉花糖读到的情绪」：把 AI 结构化情绪解读融入回信面板，
 * 使用与信件同一套发光与潮位语言，而不是后台式信息卡片。
 */
export function EmotionReading({
  record,
  modelFallback,
  busy,
  online,
  analysisError,
  memoryError,
  memoryCount,
  onAnalyze,
  onRetryMemory,
}: EmotionReadingProps) {
  const analyzing = busy === 'analysis'
  const remembering = busy === 'memory'
  const disabled = busy !== 'none' || !online
  const state = analyzing ? 'loading' : record ? 'ready' : analysisError ? 'error' : 'empty'

  const memoryStatus = record?.memoryExtraction.status
  const memoryCountForEntry = record?.memoryExtraction.count ?? 0
  const needMeta = record ? COMPANIONSHIP_NEED_META[record.companionshipNeed] : null
  const behaviorMeta = record ? PET_BEHAVIOR_META[record.suggestedAction] : null

  return (
    <section
      className='emotion-reading'
      aria-labelledby='emotion-reading-title'
      data-state={state}
      aria-busy={analyzing || remembering}
    >
      <header className='emotion-reading__head'>
        <p className='emotion-reading__label' id='emotion-reading-title'>
          <Waves aria-hidden='true' />
          棉花糖读到的情绪
          <em>what the tide heard</em>
        </p>
        {record && !analyzing ? (
          <span className='emotion-reading__badge'>AI 解读</span>
        ) : null}
      </header>

      {analyzing ? (
        <div className='emotion-reading__loading' role='status'>
          <p>
            <LoaderCircle className='animate-spin' aria-hidden='true' />
            正在听字里行间的潮声…
          </p>
          <span className='emotion-reading__lines' aria-hidden='true'>
            <i />
            <i />
            <i />
          </span>
        </div>
      ) : record ? (
        <div className='emotion-reading__body'>
          <div className='emotion-reading__core'>
            <p className='emotion-reading__primary'>
              <span>此刻主要是</span>
              <strong>{record.primaryEmotion}</strong>
              {record.secondaryEmotions.length > 0 ? (
                <small>也有一点{record.secondaryEmotions.join('、')}</small>
              ) : null}
            </p>

            <div
              className='emotion-reading__intensity'
              role='img'
              aria-label={`情绪强度 ${record.emotionIntensity} / 5，${intensityLabel(record.emotionIntensity)}`}
            >
              <span className='emotion-reading__scale' aria-hidden='true'>
                {INTENSITY_LEVELS.map((level) => (
                  <i
                    key={level}
                    className={level <= record.emotionIntensity ? 'is-on' : undefined}
                  />
                ))}
              </span>
              <span className='emotion-reading__scale-label' aria-hidden='true'>
                {intensityLabel(record.emotionIntensity)} · {record.emotionIntensity}/5
              </span>
            </div>
          </div>

          <p className='emotion-reading__reason'>
            {record.emotionReason
              ? `“${record.emotionReason}”`
              : '信里没有写明具体的原因，但这份心情是真的。'}
          </p>

          <dl className='emotion-reading__needs'>
            <div>
              <dt>你需要的</dt>
              <dd>
                {record.companionshipNeed}
                <small>{needMeta?.hint}</small>
              </dd>
            </div>
            <div>
              <dt>棉花糖会</dt>
              <dd>
                {record.suggestedAction}
                <small>{behaviorMeta?.en}</small>
              </dd>
            </div>
          </dl>

          <div className='emotion-reading__memory' data-status={memoryStatus}>
            {remembering || memoryStatus === 'pending' ? (
              remembering ? (
                <p role='status'>
                  <LoaderCircle className='animate-spin' aria-hidden='true' />
                  正在把值得记住的事收进漂流瓶…
                </p>
              ) : (
                <>
                  <p>
                    <Sparkles aria-hidden='true' />
                    这封信里也许有值得记住的事，还没收进漂流瓶。
                  </p>
                  <button
                    type='button'
                    className='emotion-reading__inline-action'
                    onClick={onRetryMemory}
                    disabled={disabled}
                  >
                    把重要的事收好
                  </button>
                </>
              )
            ) : memoryStatus === 'failed' ? (
              <>
                <p role='status'>
                  <CircleAlert aria-hidden='true' />
                  {memoryError || record.memoryExtraction.message || '记忆这次没来得及收好。'}
                </p>
                <button
                  type='button'
                  className='emotion-reading__inline-action'
                  onClick={onRetryMemory}
                  disabled={disabled}
                >
                  再试一次
                </button>
              </>
            ) : memoryStatus === 'done' ? (
              <>
                <p role='status'>
                  <Sparkles aria-hidden='true' />
                  {memoryCountForEntry > 0
                    ? `替你记住了 ${memoryCountForEntry} 件事，收在岛上的漂流瓶里。`
                    : '这次没有需要特别记住的事，听你说完更重要。'}
                </p>
                {memoryCount > 0 ? (
                  <Link to='/memories' className='emotion-reading__memory-link'>
                    打开记忆收藏
                    <ArrowUpRight aria-hidden='true' />
                  </Link>
                ) : null}
              </>
            ) : null}
          </div>

          <div className='emotion-reading__foot'>
            <span className='emotion-reading__model'>
              DeepSeek · {record.model || modelFallback}
            </span>
            <button
              type='button'
              className='emotion-reading__again'
              onClick={onAnalyze}
              disabled={disabled}
            >
              <RefreshCw aria-hidden='true' />
              重新读懂这封信
            </button>
          </div>

          {analysisError ? (
            <p className='emotion-reading__error' role='alert'>
              <CircleAlert aria-hidden='true' />
              {analysisError}
            </p>
          ) : null}
        </div>
      ) : (
        <div className='emotion-reading__empty'>
          <p>
            {analysisError
              ? '这次没能读出这封信里的情绪，手记还安全地留在本机。'
              : '棉花糖还没读过这封信。它会先读懂字里行间的情绪，再决定怎么陪你。'}
          </p>
          {online ? (
            <button
              type='button'
              className='emotion-reading__start'
              onClick={onAnalyze}
              disabled={disabled}
            >
              <Eye aria-hidden='true' />
              {analysisError ? '再读一次' : '先读懂这封信'}
            </button>
          ) : null}
          {analysisError ? (
            <p className='emotion-reading__error' role='alert'>
              <CircleAlert aria-hidden='true' />
              {analysisError}
            </p>
          ) : null}
        </div>
      )}
    </section>
  )
}
