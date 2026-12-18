import { useCallback, useEffect, useRef, useState } from 'react'
import { clearDraft, loadDraft, saveDraft } from '@/lib/storage'

export type DraftStatus = 'idle' | 'saving' | 'saved' | 'error'

/**
 * Keeps the unsaved letter in localStorage while typing, and flushes pending
 * edits when the journal page unmounts during client-side navigation.
 */
export function useDiaryDraft() {
  const [initialDraft] = useState(() => loadDraft())
  const [content, setContent] = useState(initialDraft?.content ?? '')
  const [status, setStatus] = useState<DraftStatus>(
    initialDraft?.content?.trim() ? 'saved' : 'idle',
  )
  const [updatedAt, setUpdatedAt] = useState<string | null>(
    initialDraft?.updatedAt ?? null,
  )
  const contentRef = useRef(initialDraft?.content ?? '')
  const persistedRef = useRef(initialDraft?.content ?? '')

  useEffect(() => {
    if (!content.trim()) return

    const timeout = window.setTimeout(() => {
      const stamp = new Date().toISOString()
      try {
        saveDraft({ content, updatedAt: stamp })
        persistedRef.current = content
        setStatus('saved')
        setUpdatedAt(stamp)
      } catch {
        setStatus('error')
      }
    }, 650)

    return () => window.clearTimeout(timeout)
  }, [content])

  useEffect(
    () => () => {
      const latest = contentRef.current
      if (latest.trim() && latest !== persistedRef.current) {
        try {
          saveDraft({ content: latest, updatedAt: new Date().toISOString() })
          persistedRef.current = latest
        } catch {
          // The page already shows the draft status; never block navigation.
        }
      }
    },
    [],
  )

  const change = useCallback((value: string) => {
    contentRef.current = value
    setContent(value)

    if (!value.trim()) {
      clearDraft()
      persistedRef.current = ''
      setStatus('idle')
      setUpdatedAt(null)
    } else {
      setStatus('saving')
    }
  }, [])

  const reset = useCallback(() => {
    clearDraft()
    contentRef.current = ''
    persistedRef.current = ''
    setContent('')
    setStatus('idle')
    setUpdatedAt(null)
  }, [])

  return { content, change, reset, status, updatedAt }
}
