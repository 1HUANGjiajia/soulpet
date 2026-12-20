import { useCallback, useEffect, useRef, useState } from 'react'
import type { PetBehavior } from '../types'
import {
  createPetBehaviorRuntime,
  enterRestMode,
  exitRestMode,
  expirePetBehavior,
  releaseTemporaryBehavior,
  setPetBaseBehavior,
  triggerPetBehavior,
} from '../lib/petBehavior'
import type {
  PetBehaviorRuntimeState,
  PetBehaviorSource,
  PetBehaviorTriggerOptions,
} from '../lib/petBehavior'

export interface PetBehaviorController {
  runtime: PetBehaviorRuntimeState
  trigger: (behavior: PetBehavior, options?: PetBehaviorTriggerOptions) => void
  setBase: (
    behavior: PetBehavior,
    options?: { priority?: number; source?: PetBehaviorSource; now?: number },
  ) => void
  enterRest: (now?: number) => void
  exitRest: (now?: number) => void
  releaseTemporary: (now?: number) => void
  reset: (baseBehavior?: PetBehavior, resting?: boolean) => void
}

/**
 * 把纯状态机接到 React 上：
 * - 统一管理定时器，临时动作结束后自动回到 baseBehavior / resting；
 * - 同一个 Provider 下首页、回信面板和宠物空间读取同一份运行时状态；
 * - 不在组件里散落 setTimeout 或动作优先级判断。
 */
export function usePetBehaviorController(
  initialBase: PetBehavior,
  initialResting: boolean,
): PetBehaviorController {
  const [runtime, setRuntime] = useState<PetBehaviorRuntimeState>(() =>
    createPetBehaviorRuntime(initialBase, initialResting),
  )
  const runtimeRef = useRef(runtime)

  const update = useCallback(
    (updater: (previous: PetBehaviorRuntimeState) => PetBehaviorRuntimeState) => {
      setRuntime((previous) => {
        const next = updater(previous)
        runtimeRef.current = next
        return next
      })
    },
    [],
  )

  useEffect(() => {
    runtimeRef.current = runtime
  }, [runtime])

  useEffect(() => {
    if (runtime.expiresAt === null) return
    const delay = Math.max(0, runtime.expiresAt - Date.now())
    const timer = window.setTimeout(() => {
      update((previous) => expirePetBehavior(previous, Date.now()))
    }, delay)
    return () => window.clearTimeout(timer)
  }, [runtime.expiresAt, update])

  const trigger = useCallback(
    (behavior: PetBehavior, options?: PetBehaviorTriggerOptions) => {
      update((previous) => triggerPetBehavior(previous, behavior, options))
    },
    [update],
  )

  const setBase = useCallback(
    (
      behavior: PetBehavior,
      options?: { priority?: number; source?: PetBehaviorSource; now?: number },
    ) => {
      update((previous) => setPetBaseBehavior(previous, behavior, options))
    },
    [update],
  )

  const enterRest = useCallback(
    (now = Date.now()) => update((previous) => enterRestMode(previous, now)),
    [update],
  )

  const exitRest = useCallback(
    (now = Date.now()) => update((previous) => exitRestMode(previous, now)),
    [update],
  )

  const releaseTemporary = useCallback(
    (now = Date.now()) => update((previous) => releaseTemporaryBehavior(previous, now)),
    [update],
  )

  const reset = useCallback(
    (baseBehavior: PetBehavior = 'idle', resting = false) => {
      update(() => createPetBehaviorRuntime(baseBehavior, resting))
    },
    [update],
  )

  return { runtime, trigger, setBase, enterRest, exitRest, releaseTemporary, reset }
}
