import { useCallback, useEffect, useState } from 'react'
import type { CompanionConnection } from '../types'

const DEFAULT_MODEL = 'deepseek-flash'

export function useCompanionConnection() {
  const [connection, setConnection] = useState<CompanionConnection>('checking')
  const [model, setModel] = useState(DEFAULT_MODEL)
  const [checkKey, setCheckKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function checkConnection() {
      try {
        const response = await fetch('/api/companion/status', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
          signal: controller.signal,
        })

        if (!response.ok) throw new Error('Status request failed')

        const data: unknown = await response.json()
        if (!active) return

        const record =
          data && typeof data === 'object' ? (data as Record<string, unknown>) : {}

        if (typeof record.model === 'string' && record.model.trim()) {
          setModel(record.model)
        }
        setConnection(record.configured === true ? 'ready' : 'unconfigured')
      } catch (error) {
        if (!active) return
        if (error instanceof DOMException && error.name === 'AbortError') return
        setConnection('unreachable')
      }
    }

    void checkConnection()

    return () => {
      active = false
      controller.abort()
    }
  }, [checkKey])

  const refresh = useCallback(() => {
    setConnection('checking')
    setCheckKey((value) => value + 1)
  }, [])

  return { connection, model, refresh }
}
