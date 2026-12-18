import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, MailOpen, Search, Sparkles, Trash2 } from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'
import { CompanionRail } from '@/components/companion/CompanionRail'
import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { PageIntro } from '@/components/layout/PageIntro'
import { PageTransition } from '@/components/layout/PageTransition'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DisplayText } from '@/components/ui/display-text'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { usePageTitle } from '@/hooks/usePageTitle'
import { formatEntryDate, parseDate } from '@/lib/date'
import { intensityLabel } from '@/lib/emotion'
import { MOODS, getMoodDefinition, moodCssVars } from '@/lib/moods'
import type { ActionResult } from '@/hooks/useSoulpetVault'
import type { DiaryEntry, EmotionAnalysisRecord, MoodId } from '@/types'

type MoodFilter = 'all' | MoodId

const PAGE_SIZE = 8

const MOOD_FILTERS: { id: MoodFilter; label: string }[] = [
  { id: 'all', label: '全部' },
  ...MOODS.map((mood) => ({ id: mood.id as MoodFilter, label: mood.id })),
]

function dateParts(value: string) {
  const date = parseDate(value)
  if (!date) {
    return { day: '--', monthYear: '日期未知' }
  }
  return {
    day: String(date.getDate()).padStart(2, '0'),
    monthYear: `${date.getFullYear()} · ${String(date.getMonth() + 1).padStart(2, '0')}月`,
  }
}

function fullDateLabel(value: string) {
  const date = parseDate(value)
  if (!date) return '日期未知'
  const datePart = date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const weekday = date.toLocaleDateString('zh-CN', { weekday: 'long' })
  return `${datePart} · ${weekday}`
}

function ArchiveMood({ mood, small = false }: { mood: MoodId | null; small?: boolean }) {
  const definition = getMoodDefinition(mood)

  if (!definition) {
    return (
      <span className={`archive-mood is-empty${small ? ' archive-mood--small' : ''}`}>
        未标潮色
      </span>
    )
  }

  return (
    <span
      className={`archive-mood${small ? ' archive-mood--small' : ''}`}
      style={moodCssVars(definition)}
    >
      <MoodGlyph glyph={definition.glyph} />
      {definition.id}
    </span>
  )
}

function EntryDialog({
  entry,
  analysis,
  memoryCount,
  echoText,
  echoModel,
  echoTime,
  onDelete,
  onClose,
}: {
  entry: DiaryEntry
  analysis?: EmotionAnalysisRecord
  memoryCount: number
  echoText?: string
  echoModel?: string
  echoTime?: string
  onDelete: () => ActionResult
  onClose: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const handleDelete = () => {
    setDeleteError(null)
    const result = onDelete()
    if (!result.ok) setDeleteError(result.message)
  }

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent className='diary-dialog'>
        <DialogHeader>
          <p className='kicker kicker--ink'>
            一封从潮水里捞起的信 <em>a letter from the archive</em>
          </p>
          <DialogTitle>{formatEntryDate(entry.date)} 的手记</DialogTitle>
          <DialogDescription>写于 {fullDateLabel(entry.date)}</DialogDescription>
        </DialogHeader>

        <div className='diary-dialog__mood'>
          <ArchiveMood mood={entry.mood} />
        </div>

        <div className='diary-dialog__letter'>{entry.content}</div>

        {analysis ? (
          <section className='diary-dialog__reading' aria-label='棉花糖读到的情绪'>
            <div className='diary-dialog__reading-head'>
              <span className='diary-dialog__reading-label'>棉花糖读到的情绪</span>
              <span className='diary-dialog__reading-tone'>
                {analysis.primaryEmotion} · 强度 {analysis.emotionIntensity}/5 ·{' '}
                {intensityLabel(analysis.emotionIntensity)}
              </span>
            </div>
            <p>
              {analysis.emotionReason
                ? `“${analysis.emotionReason}”`
                : '信里没有写明具体的原因，但这份心情是真的。'}
            </p>
            <small>
              需要{analysis.companionshipNeed} · 棉花糖会{analysis.suggestedAction}
              {memoryCount > 0 ? ` · 因此记住了 ${memoryCount} 件事` : ''}
            </small>
          </section>
        ) : null}

        {echoText ? (
          <section className='diary-dialog__echo' aria-label='棉花糖的回信'>
            <div className='diary-dialog__echo-head'>
              <span className='echo-letter__label'>
                <Sparkles aria-hidden='true' />
                棉花糖的回信
              </span>
              <Badge variant='gold'>AI 生成</Badge>
            </div>
            <p>{echoText}</p>
            <small>
              DeepSeek · {echoModel || 'companion'} · {echoTime || formatEntryDate(entry.date)}
            </small>
          </section>
        ) : (
          <p className='diary-dialog__no-echo'>这封信还静静地躺在岸上，没有请棉花糖读过。</p>
        )}

        {confirming ? (
          <div className='diary-dialog__confirm' role='alertdialog' aria-label='确认删除这封信'>
            <strong>要删除这封信吗？</strong>
            <p>
              删除后，这封信、棉花糖的回信、情绪解读
              {memoryCount > 0 ? `，以及由它留下的 ${memoryCount} 条记忆` : ''}
              会一起消失，无法恢复。
            </p>
            {deleteError ? (
              <p className='diary-dialog__confirm-error' role='alert'>
                {deleteError}
              </p>
            ) : null}
            <div className='diary-dialog__confirm-actions'>
              <Button
                variant='outline'
                onClick={() => {
                  setConfirming(false)
                  setDeleteError(null)
                }}
              >
                先留着这封信
              </Button>
              <Button className='btn--danger' onClick={handleDelete}>
                确认删除
              </Button>
            </div>
          </div>
        ) : (
          <DialogFooter className='diary-dialog__footer'>
            <Button
              variant='outline'
              className='btn--danger-outline diary-dialog__delete'
              onClick={() => setConfirming(true)}
            >
              <Trash2 aria-hidden='true' />
              删除这封信
            </Button>
            <DialogClose asChild>
              <Button variant='outline'>合上来信</Button>
            </DialogClose>
            <Button asChild>
              <Link to='/journal'>写一封新的信</Link>
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function HistoryPage() {
  usePageTitle('历史')
  const { entries, echoes, analyses, memories, deleteEntry } = useSoulpet()
  const [query, setQuery] = useState('')
  const [moodFilter, setMoodFilter] = useState<MoodFilter>('all')
  const [showAll, setShowAll] = useState(false)
  const [selected, setSelected] = useState<DiaryEntry | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()

    return entries.filter((entry) => {
      const matchesMood = moodFilter === 'all' || entry.mood === moodFilter
      if (!matchesMood) return false
      if (!needle) return true
      return (
        entry.content.toLowerCase().includes(needle) ||
        (entry.mood ?? '').toLowerCase().includes(needle)
      )
    })
  }, [entries, moodFilter, query])

  const visibleEntries = showAll ? filtered : filtered.slice(0, PAGE_SIZE)
  const hasActiveFilters = moodFilter !== 'all' || query.trim().length > 0
  const selectedEcho = selected ? echoes[selected.id] : undefined
  const selectedAnalysis = selected ? analyses[selected.id] : undefined
  const selectedMemoryCount = selected
    ? memories.filter((memory) => memory.sourceEntryId === selected.id).length
    : 0

  const handleDeleteEntry = (entryId: string): ActionResult => {
    const result = deleteEntry(entryId)
    if (!result.ok) return result
    setSelected(null)
    setNotice('已删除这封信，以及它的回信、情绪解读和由它留下的记忆。')
    return result
  }

  const clearFilters = () => {
    setQuery('')
    setMoodFilter('all')
    setShowAll(false)
  }

  return (
    <PageTransition className='page page--history'>
      <PageIntro
        label='潮水收好的来信'
        script='the tide remembers'
        titleId='history-title'
        title={
          <>
            <DisplayText text='被潮水' />
            <br className='page-intro__br' />
            <DisplayText text='收好的来信。' />
          </>
        }
        lead='回头看看那些日子。你认真写下的每一行字，都被好好地收在这里；想读哪一封，就轻轻打开它。'
        aside={
          <p className='page-note'>
            “潮水不会带走写下的东西。它只是替你，把它们暂时放在岸边。”
            <span>岛屿便笺</span>
          </p>
        }
      />

      <div className='page-body paper-surface'>
        <div className='shell-container'>
          <div className='content-split'>
            <CompanionRail />

            <section className='archive' aria-label='历史手记'>
              <div className='archive__toolbar'>
                <label className='archive-search'>
                  <span className='sr-only'>在手记中搜索</span>
                  <Search aria-hidden='true' />
                  <Input
                    type='search'
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value)
                      setShowAll(false)
                    }}
                    placeholder='在信里找找…'
                  />
                </label>

                <div className='archive-filters no-scrollbar' role='group' aria-label='按心情筛选'>
                  {MOOD_FILTERS.map((filter) => {
                    const active = moodFilter === filter.id
                    return (
                      <button
                        key={filter.id}
                        type='button'
                        className={`archive-filter${active ? ' is-active' : ''}`}
                        aria-pressed={active}
                        onClick={() => {
                          setMoodFilter(filter.id)
                          setShowAll(false)
                        }}
                      >
                        {filter.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className='archive__summary'>
                <p>
                  {hasActiveFilters
                    ? `找到 ${filtered.length} 封来信`
                    : `一共收好 ${entries.length} 封来信`}
                </p>
                {hasActiveFilters ? (
                  <button type='button' onClick={clearFilters} className='archive__clear'>
                    清除筛选
                  </button>
                ) : (
                  <span className='archive__sort'>按时间倒序</span>
                )}
              </div>

              {notice ? (
                <p className='archive__notice' role='status'>
                  <Sparkles aria-hidden='true' />
                  {notice}
                </p>
              ) : null}

              {entries.length === 0 ? (
                <div className='archive-empty'>
                  <span className='archive-empty__icon' aria-hidden='true'>
                    <MailOpen />
                  </span>
                  <h2><DisplayText text='岸边还没有信。' /></h2>
                  <p>第一封不需要写得很好，只要写下此刻正在想的事。</p>
                  <Button asChild>
                    <Link to='/journal'>去写第一封信</Link>
                  </Button>
                </div>
              ) : filtered.length === 0 ? (
                <div className='archive-empty'>
                  <span className='archive-empty__icon' aria-hidden='true'>
                    <Search />
                  </span>
                  <h2><DisplayText text='没有找到这样的信。' /></h2>
                  <p>换一个关键词，或者把潮色筛选调回「全部」看看。</p>
                  <Button variant='outline' onClick={clearFilters}>
                    清除筛选
                  </Button>
                </div>
              ) : (
                <>
                  <ol className='archive-list'>
                    {visibleEntries.map((entry) => {
                      const parts = dateParts(entry.date)
                      const echo = echoes[entry.id]

                      return (
                        <li key={entry.id}>
                          <button
                            type='button'
                            className='archive-item'
                            onClick={() => setSelected(entry)}
                            aria-label={`打开 ${formatEntryDate(entry.date)} 的手记`}
                          >
                            <span className='archive-item__date' aria-hidden='true'>
                              <strong>{parts.day}</strong>
                              <small>{parts.monthYear}</small>
                            </span>
                            <span className='archive-item__body'>
                              <span className='archive-item__meta'>
                                <ArchiveMood mood={entry.mood} small />
                                <span className='archive-item__time'>
                                  {formatEntryDate(entry.date)}
                                </span>
                                {echo ? (
                                  <span className='archive-item__echo'>
                                    <Sparkles aria-hidden='true' />
                                    有回音
                                  </span>
                                ) : null}
                              </span>
                              <span className='archive-item__excerpt'>{entry.content}</span>
                            </span>
                            <span className='archive-item__arrow' aria-hidden='true'>
                              <ArrowUpRight />
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ol>

                  {!showAll && filtered.length > PAGE_SIZE ? (
                    <div className='archive-more'>
                      <Button variant='outline' onClick={() => setShowAll(true)}>
                        再看看更早的信
                      </Button>
                      <span>还有 {filtered.length - PAGE_SIZE} 封</span>
                    </div>
                  ) : null}
                </>
              )}
            </section>
          </div>
        </div>
      </div>

      {selected ? (
        <EntryDialog
          entry={selected}
          analysis={selectedAnalysis}
          memoryCount={selectedMemoryCount}
          echoText={selectedEcho?.reply}
          echoModel={selectedEcho?.model}
          echoTime={selectedEcho?.createdAt ? formatEntryDate(selectedEcho.createdAt) : undefined}
          onDelete={() => handleDeleteEntry(selected.id)}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </PageTransition>
  )
}
