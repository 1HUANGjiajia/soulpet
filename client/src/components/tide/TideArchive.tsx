import { useEffect, useRef, useState } from 'react'
import type { Variants } from 'motion/react'
import { motion } from 'motion/react'
import { ArrowLeft, MailOpen, Sparkles, Trash2 } from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'
import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { TideButton } from '@/components/tide/TideButton'
import { TideSky } from '@/components/tide/TideSky'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { DisplayText } from '@/components/ui/display-text'
import { getMoodDefinition, moodCssVars } from '@/lib/moods'
import {
  TIDE_ARCHIVE_EMPTY_COPY,
  TIDE_ARCHIVE_NO_REPLY_COPY,
  formatTideLetterDate,
  loadTideArchive,
  removeTideReply,
} from '@/lib/tideArchive'

const ARCHIVE_EASE: [number, number, number, number] = [0.22, 0.8, 0.26, 1]

const archiveVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.42, ease: ARCHIVE_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.28, ease: 'easeIn' },
  },
}

/**
 * 往日来信：覆盖在封面之上的独立页面，不改动四步流程的 step 切换。
 * 每次打开都从现有 soulpet-diaries 与回信记录重新读取，按时间倒序展示；
 * 每封信可以展开/收起对应回信，也可以经确认后删除（沿用项目现有 deleteEntry 清理规则）。
 */
export function TideArchive({ onClose }: { onClose: () => void }) {
  const { deleteEntry } = useSoulpet()
  const [archive, setArchive] = useState(() => loadTideArchive())
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const confirmOpenRef = useRef(false)
  const restoreTitleFocusRef = useRef(false)
  const deleteTriggerRef = useRef<HTMLButtonElement | null>(null)

  const toggleReply = (entryId: string) => {
    setExpandedId((current) => (current === entryId ? null : entryId))
  }

  const openDeleteDialog = (entryId: string, trigger: HTMLButtonElement) => {
    confirmOpenRef.current = true
    deleteTriggerRef.current = trigger
    setDeleteError(null)
    setDeleteTargetId(entryId)
  }

  const handleDeleteDialogChange = (open: boolean) => {
    if (open) return
    confirmOpenRef.current = false
    setDeleteTargetId(null)
    setDeleteError(null)
  }

  const handleConfirmDelete = () => {
    if (!deleteTargetId) return

    const result = deleteEntry(deleteTargetId)
    if (!result.ok) {
      setDeleteError(result.message)
      return
    }

    try {
      removeTideReply(deleteTargetId)
    } catch {
      // 信和旧 AI 回信已由现有 deleteEntry 清理；新键回信清理失败时不让更新后的列表停住。
    }

    if (expandedId === deleteTargetId) setExpandedId(null)
    restoreTitleFocusRef.current = true
    confirmOpenRef.current = false
    setDeleteTargetId(null)
    setDeleteError(null)
    setArchive(loadTideArchive())
  }

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    titleRef.current?.focus({ preventScroll: true })

    const handleKeyDown = (event: KeyboardEvent) => {
      // 删除确认弹窗由 Radix Dialog 自己处理焦点与 Esc，避免与整页焦点陷阱打架。
      if (confirmOpenRef.current) return
      if (
        event.target instanceof Element &&
        event.target.closest('.tide-archive__confirm-dialog')
      ) {
        return
      }
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const node = rootRef.current
      if (!node) return
      const focusable = Array.from(
        node.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      )
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (active === titleRef.current || !node.contains(active)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
        return
      }
      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) {
        previousFocus.focus({ preventScroll: true })
      }
    }
  }, [onClose])

  return (
    <motion.div
      ref={rootRef}
      className='tide-archive'
      role='dialog'
      aria-modal='true'
      aria-labelledby='tide-archive-title'
      variants={archiveVariants}
      initial='initial'
      animate='animate'
      exit='exit'
    >
      <TideSky visible step='cover' mood={null} softened={false} />

      <div className='tide-archive__inner'>
        <header className='tide-archive__head'>
          <h1
            ref={titleRef}
            className='tide-archive__title'
            id='tide-archive-title'
            tabIndex={-1}
          >
            <DisplayText text='往日来信' />
          </h1>

          <TideButton
            className='btn btn--glass btn--sm tide-archive__back'
            onClick={onClose}
          >
            <ArrowLeft aria-hidden='true' />
            返回封面
          </TideButton>
        </header>

        {archive.ok ? (
          archive.letters.length > 0 ? (
            <ol className='tide-archive__list' aria-label='往日来信列表'>
              {archive.letters.map((entry, index) => {
                const mood = getMoodDefinition(entry.mood)
                const expanded = expandedId === entry.id
                const replyId = `tide-archive-reply-${index}`
                return (
                  <li key={entry.id}>
                    <article className='tide-archive__letter'>
                      <header className='tide-archive__letter-head'>
                        <time className='tide-archive__date'>
                          {formatTideLetterDate(entry.date)}
                        </time>
                        {mood ? (
                          <span
                            className='diary-stamp'
                            style={moodCssVars(mood)}
                          >
                            <MoodGlyph glyph={mood.glyph} />
                            {mood.id}
                          </span>
                        ) : null}
                      </header>
                      <p className='tide-archive__content'>{entry.content}</p>

                      <div className='tide-archive__actions'>
                        <button
                          type='button'
                          className='btn btn--outline btn--sm tide-archive__action'
                          aria-expanded={expanded}
                          aria-controls={replyId}
                          onClick={() => toggleReply(entry.id)}
                        >
                          <MailOpen aria-hidden='true' />
                          {expanded ? '收起回信' : '查看回信'}
                        </button>
                        <button
                          type='button'
                          className='btn btn--danger-outline btn--sm tide-archive__action tide-archive__action--delete'
                          onClick={(event) =>
                            openDeleteDialog(entry.id, event.currentTarget)
                          }
                        >
                          <Trash2 aria-hidden='true' />
                          删除这封信
                        </button>
                      </div>

                      {expanded ? (
                        <section
                          className='tide-archive__reply'
                          id={replyId}
                          aria-label='棉花糖的回信'
                        >
                          <p className='tide-archive__reply-label'>
                            <Sparkles aria-hidden='true' />
                            棉花糖的回信
                          </p>
                          {entry.reply ? (
                            <p className='tide-archive__reply-text'>{entry.reply}</p>
                          ) : (
                            <p className='tide-archive__reply-empty'>
                              {TIDE_ARCHIVE_NO_REPLY_COPY}
                            </p>
                          )}
                        </section>
                      ) : null}
                    </article>
                  </li>
                )
              })}
            </ol>
          ) : (
            <p className='tide-archive__empty' role='status'>
              {TIDE_ARCHIVE_EMPTY_COPY}
            </p>
          )
        ) : (
          <p className='tide-archive__empty tide-archive__empty--error' role='status'>
            {archive.error ?? TIDE_ARCHIVE_EMPTY_COPY}
          </p>
        )}
      </div>

      <Dialog open={deleteTargetId !== null} onOpenChange={handleDeleteDialogChange}>
        <DialogContent
          className='tide-archive__confirm-dialog'
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            if (restoreTitleFocusRef.current) {
              restoreTitleFocusRef.current = false
              deleteTriggerRef.current = null
              titleRef.current?.focus({ preventScroll: true })
              return
            }
            const trigger = deleteTriggerRef.current
            deleteTriggerRef.current = null
            if (trigger?.isConnected) {
              trigger.focus({ preventScroll: true })
            } else {
              titleRef.current?.focus({ preventScroll: true })
            }
          }}
        >
          <DialogHeader>
            <DialogTitle className='tide-archive__confirm-title'>
              <span className='tide-archive__confirm-line'>确定要删掉这封信吗？</span>
              <span className='tide-archive__confirm-line'>删除之后就找不回来了。</span>
            </DialogTitle>
            <DialogDescription className='sr-only'>
              确认后会删除这封信以及它对应的回信。
            </DialogDescription>
          </DialogHeader>
          {deleteError ? (
            <p className='tide-archive__delete-error' role='alert'>
              {deleteError}
            </p>
          ) : null}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant='outline'>取消</Button>
            </DialogClose>
            <Button className='btn--danger' onClick={handleConfirmDelete}>
              确定删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
