import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Anchor, ShieldCheck, Sparkles, Trash2 } from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'
import { CompanionRail } from '@/components/companion/CompanionRail'
import { PageIntro } from '@/components/layout/PageIntro'
import { PageTransition } from '@/components/layout/PageTransition'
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
import { usePageTitle } from '@/hooks/usePageTitle'
import { formatEntryDate } from '@/lib/date'
import { MEMORY_CATEGORY_LIST, MEMORY_CATEGORY_META } from '@/lib/emotion'
import type { MemoryCategory, UserMemory } from '@/types'

type MemoryFilter = 'all' | MemoryCategory

interface Feedback {
  tone: 'ok' | 'error'
  text: string
}

const IMPORTANCE_LEVELS = [1, 2, 3, 4, 5]

function shortContent(content: string, max = 18): string {
  return content.length > max ? `${content.slice(0, max)}…` : content
}

export function MemoryPage() {
  usePageTitle('记忆')
  const {
    entries,
    echoes,
    analyses,
    memories,
    deleteMemory,
    clearMemories,
    clearAllData,
  } = useSoulpet()

  const [filter, setFilter] = useState<MemoryFilter>('all')
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [confirmClearMemories, setConfirmClearMemories] = useState(false)
  const [confirmClearAll, setConfirmClearAll] = useState(false)
  const [acknowledged, setAcknowledged] = useState(false)

  const entryById = useMemo(
    () => new Map(entries.map((entry) => [entry.id, entry])),
    [entries],
  )

  const filtered = useMemo(
    () => (filter === 'all' ? memories : memories.filter((item) => item.category === filter)),
    [filter, memories],
  )

  const handleDelete = (memory: UserMemory) => {
    const result = deleteMemory(memory.id)
    if (!result.ok) {
      setFeedback({ tone: 'error', text: result.message })
      return
    }
    setFeedback({ tone: 'ok', text: `已把「${shortContent(memory.content)}」这只漂流瓶放回海里。` })
  }

  const handleClearMemories = () => {
    const result = clearMemories()
    setConfirmClearMemories(false)
    if (!result.ok) {
      setFeedback({ tone: 'error', text: result.message })
      return
    }
    setFilter('all')
    setFeedback({ tone: 'ok', text: '所有漂流瓶都已经放回海里，日记和回信还留在原处。' })
  }

  const handleClearAll = () => {
    const result = clearAllData()
    setConfirmClearAll(false)
    setAcknowledged(false)
    if (!result.ok) {
      setFeedback({ tone: 'error', text: result.message })
      return
    }
    setFilter('all')
    setFeedback({ tone: 'ok', text: '这台设备上的 SoulPet 数据已经全部清空，岛重新安静下来了。' })
  }

  return (
    <PageTransition className='page page--memory'>
      <PageIntro
        label='岛屿记忆收藏'
        script='bottles on the shore'
        titleId='memory-title'
        title={
          <>
            <DisplayText text='棉花糖替你' />
            <br className='page-intro__br' />
            <DisplayText text='收好的漂流瓶。' />
          </>
        }
        lead='那些你认真说过、值得被记住的事，会被装进漂流瓶收在岛上。它们只保存在这台设备的浏览器里，你可以随时看看，也可以随时放回海里。'
        aside={
          <p className='page-note'>
            “被记住不是为了提醒你，而是为了在某个需要的时候，有人轻轻想起你曾说过的话。”
            <span>岛屿便笺</span>
          </p>
        }
      />

      <div className='page-body page-body--dark'>
        <div className='page-body__stars' aria-hidden='true' />
        <div className='shell-container'>
          <div className='content-split content-split--dark'>
            <CompanionRail />

            <div className='memory-vault'>
              <section className='memory-summary' aria-labelledby='memory-list-title'>
                <div className='memory-summary__head'>
                  <div>
                    <p className='kicker'>
                      漂流瓶 <em>what marshmallow remembers</em>
                    </p>
                    <h2 className='memory-summary__title' id='memory-list-title'>
                      {memories.length === 0 ? '瓶子还空着。' : '被潮水留下的漂流瓶。'}
                    </h2>
                  </div>
                  <p className='memory-summary__privacy'>
                    <ShieldCheck aria-hidden='true' />
                    记忆只保存在这台设备的浏览器里，不会自动上传云端；只有你请求回信时，相关的几条才会交给
                    DeepSeek。
                  </p>
                </div>

                {memories.length > 0 ? (
                  <div className='memory-filters' role='group' aria-label='按类别筛选漂流瓶'>
                    <button
                      type='button'
                      className={`archive-filter${filter === 'all' ? ' is-active' : ''}`}
                      aria-pressed={filter === 'all'}
                      onClick={() => setFilter('all')}
                    >
                      全部
                      <span className='memory-filter-count'>{memories.length}</span>
                    </button>
                    {MEMORY_CATEGORY_LIST.map((meta) => {
                      const count = memories.filter((item) => item.category === meta.id).length
                      return (
                        <button
                          key={meta.id}
                          type='button'
                          className={`archive-filter${filter === meta.id ? ' is-active' : ''}`}
                          aria-pressed={filter === meta.id}
                          onClick={() => setFilter(meta.id)}
                        >
                          {meta.label}
                          <span className='memory-filter-count'>{count}</span>
                        </button>
                      )
                    })}
                  </div>
                ) : null}
              </section>

              {feedback ? (
                <p
                  className={`memory-feedback is-${feedback.tone}`}
                  role={feedback.tone === 'error' ? 'alert' : 'status'}
                >
                  <Sparkles aria-hidden='true' />
                  {feedback.text}
                </p>
              ) : null}

              {memories.length === 0 ? (
                <div className='memory-empty'>
                  <span className='memory-empty__icon' aria-hidden='true'>
                    <Anchor />
                  </span>
                  <h2>还没有漂流瓶。</h2>
                  <p>
                    写完一封信后，请棉花糖读一读。那些值得长期记住的事，会被它轻轻收进这里；没有值得记住的事时，瓶子也会保持空着。
                  </p>
                  <Button asChild>
                    <Link to='/journal'>去写一封信</Link>
                  </Button>
                </div>
              ) : filtered.length === 0 ? (
                <div className='memory-empty'>
                  <span className='memory-empty__icon' aria-hidden='true'>
                    <Anchor />
                  </span>
                  <h2>这一类还没有漂流瓶。</h2>
                  <p>换一个类别看看，或者回到「全部」。</p>
                  <Button variant='outline' onClick={() => setFilter('all')}>
                    看全部记忆
                  </Button>
                </div>
              ) : (
                <ol className='memory-list'>
                  {filtered.map((memory, index) => {
                    const meta = MEMORY_CATEGORY_META[memory.category]
                    const source = entryById.get(memory.sourceEntryId)
                    const sourceLabel = source
                      ? `来自 ${formatEntryDate(source.date)} 的信`
                      : memory.sourceEntryId
                        ? '来源信件已删除'
                        : '来源未记录'
                    return (
                      <li
                        key={memory.id}
                        className='memory-bottle'
                        data-category={memory.category}
                        style={{ animationDelay: `${Math.min(index, 6) * 60}ms` }}
                      >
                        <div className='memory-bottle__top'>
                          <span className='memory-bottle__seal'>
                            {meta.label}
                            <em>{meta.en}</em>
                          </span>
                          <span
                            className='memory-bottle__stars'
                            role='img'
                            aria-label={`重要度 ${memory.importance} / 5`}
                          >
                            {IMPORTANCE_LEVELS.map((level) => (
                              <i
                                key={level}
                                className={level <= memory.importance ? 'is-on' : undefined}
                              />
                            ))}
                          </span>
                        </div>

                        <p className='memory-bottle__content'>{memory.content}</p>

                        <div className='memory-bottle__foot'>
                          <span className={`memory-bottle__source${source ? '' : ' is-missing'}`}>
                            {sourceLabel}
                          </span>
                          <span className='memory-bottle__time'>
                            记于 {formatEntryDate(memory.createdAt)}
                          </span>
                          <button
                            type='button'
                            className='memory-bottle__delete'
                            onClick={() => handleDelete(memory)}
                            aria-label={`删除这条记忆：${memory.content}`}
                          >
                            <Trash2 aria-hidden='true' />
                            放回海里
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ol>
              )}

              <section className='memory-danger' aria-labelledby='memory-danger-title'>
                <p className='kicker'>
                  整理岛上的收藏 <em>keep only what feels safe</em>
                </p>
                <h2 id='memory-danger-title'>想放下一些，或者重新开始？</h2>
                <p className='memory-danger__lead'>
                  记住和忘记都听你的。下面这些操作只影响这台设备上的 SoulPet 数据，一旦执行就无法撤销。
                </p>
                <div className='memory-danger__actions'>
                  <Button
                    variant='outline'
                    onClick={() => setConfirmClearMemories(true)}
                    disabled={memories.length === 0}
                  >
                    <Trash2 aria-hidden='true' />
                    清空全部记忆
                  </Button>
                  <Button
                    variant='outline'
                    className='btn--danger-outline'
                    onClick={() => {
                      setAcknowledged(false)
                      setConfirmClearAll(true)
                    }}
                  >
                    <Trash2 aria-hidden='true' />
                    清空本机全部数据
                  </Button>
                </div>
                <p className='memory-danger__detail'>
                  清空全部数据会移除：{entries.length} 封信、{Object.keys(echoes).length} 封回信、
                  {Object.keys(analyses).length} 份情绪解读、{memories.length} 条记忆、心情记录、草稿，以及棉花糖的行为状态。
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={confirmClearMemories} onOpenChange={setConfirmClearMemories}>
        <DialogContent className='memory-confirm'>
          <DialogHeader>
            <p className='kicker kicker--ink'>
              放回海里 <em>let the bottles drift</em>
            </p>
            <DialogTitle>清空全部记忆？</DialogTitle>
            <DialogDescription>
              这会删除全部 {memories.length} 条记忆，也就是棉花糖收好的所有漂流瓶。你的日记、回信和情绪解读会保留下来。清空后无法恢复。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className='diary-dialog__footer'>
            <DialogClose asChild>
              <Button variant='outline'>先留着</Button>
            </DialogClose>
            <Button className='btn--danger' onClick={handleClearMemories}>
              确认清空记忆
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={confirmClearAll}
        onOpenChange={(open) => {
          setConfirmClearAll(open)
          if (!open) setAcknowledged(false)
        }}
      >
        <DialogContent className='memory-confirm'>
          <DialogHeader>
            <p className='kicker kicker--ink'>
              重新开始 <em>a quiet reset</em>
            </p>
            <DialogTitle>清空本机上的全部数据？</DialogTitle>
            <DialogDescription>
              这会删除这台设备上的全部 SoulPet 数据：日记、草稿、回信、情绪解读、记忆、心情记录和棉花糖的行为状态。删除后无法恢复，也无法找回。
            </DialogDescription>
          </DialogHeader>
          <label className='memory-confirm__ack'>
            <input
              type='checkbox'
              checked={acknowledged}
              onChange={(event) => setAcknowledged(event.target.checked)}
            />
            <span>我确认要清空这台设备上的全部 SoulPet 数据</span>
          </label>
          <DialogFooter className='diary-dialog__footer'>
            <DialogClose asChild>
              <Button variant='outline'>先不清理</Button>
            </DialogClose>
            <Button
              className='btn--danger'
              onClick={handleClearAll}
              disabled={!acknowledged}
            >
              确认清空全部数据
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageTransition>
  )
}
