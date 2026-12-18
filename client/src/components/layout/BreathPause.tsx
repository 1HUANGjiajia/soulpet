import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Wind } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { DisplayText } from '@/components/ui/display-text'

/**
 * The breathing rhythm and pause/resume idea are adapted from
 * Sani-Mohibur/mental-health-tracker (MIT), then rebuilt with accessible
 * dialog markup, requestAnimationFrame timing and original visuals.
 * See docs/licenses/mental-health-tracker-LICENSE.txt.
 */
const PHASES = [
  { label: '慢慢吸气', duration: 4000, from: 0.87, to: 1.16 },
  { label: '轻轻停留', duration: 2000, from: 1.16, to: 1.16 },
  { label: '缓缓呼气', duration: 5000, from: 1.16, to: 0.87 },
  { label: '再停一会儿', duration: 2000, from: 0.87, to: 0.87 },
] as const

const CYCLE_MS = PHASES.reduce((total, phase) => total + phase.duration, 0)

function easeInOutSine(value: number) {
  return -(Math.cos(Math.PI * value) - 1) / 2
}

function BreathingContent() {
  const reduceMotion = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const [phaseIndex, setPhaseIndex] = useState(0)
  const orbRef = useRef<HTMLDivElement>(null)
  const elapsedRef = useRef(0)
  const phaseIndexRef = useRef(0)

  useEffect(() => {
    if (paused || reduceMotion) return

    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      elapsedRef.current = (elapsedRef.current + (now - last)) % CYCLE_MS
      last = now

      let cursor = 0
      for (let index = 0; index < PHASES.length; index += 1) {
        const phase = PHASES[index]
        if (elapsedRef.current < cursor + phase.duration) {
          const progress = (elapsedRef.current - cursor) / phase.duration
          const scale = phase.from + (phase.to - phase.from) * easeInOutSine(progress)
          if (orbRef.current) {
            orbRef.current.style.transform = `scale(${scale.toFixed(3)})`
          }
          if (phaseIndexRef.current !== index) {
            phaseIndexRef.current = index
            setPhaseIndex(index)
          }
          break
        }
        cursor += phase.duration
      }

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [paused, reduceMotion])

  return (
    <div className={cn('breath-stage', reduceMotion && 'is-static')}>
      <div className='breath-orb' ref={orbRef} aria-hidden='true'>
        <span className='breath-orb__halo' />
        <span className='breath-orb__core'>
          <Wind />
        </span>
      </div>

      <div className='breath-copy'>
        <p className='breath-phase' aria-hidden='true'>
          {reduceMotion ? '慢慢呼吸' : PHASES[phaseIndex].label}
        </p>
        <p className='breath-hint'>
          {reduceMotion
            ? '跟着自己的节奏，轻轻吸气，再慢慢呼出。'
            : '让肩膀松下来，跟着它的节奏。'}
        </p>
      </div>

      {!reduceMotion ? (
        <button
          type='button'
          className='breath-toggle'
          onClick={() => setPaused((value) => !value)}
          aria-pressed={paused}
        >
          {paused ? <Play aria-hidden='true' /> : <Pause aria-hidden='true' />}
          {paused ? '继续' : '暂停'}
        </button>
      ) : null}
    </div>
  )
}

interface BreathPauseProps {
  triggerClassName?: string
  showLabel?: boolean
}

export function BreathPause({ triggerClassName, showLabel = false }: BreathPauseProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type='button'
          className={triggerClassName}
          aria-label='停一停，做一次呼吸'
        >
          <Wind aria-hidden='true' />
          {showLabel ? <span className='header-pause__label'>停一停</span> : null}
        </button>
      </DialogTrigger>

      <DialogContent className='dialog-content--dark breath-dialog'>
        <DialogHeader>
          <p className='kicker'>停一停 <em>a small pause</em></p>
          <DialogTitle>
            <DisplayText text='和海一起，' />
            <br className='breath-br' />
            <DisplayText text='慢慢呼吸。' />
          </DialogTitle>
          <DialogDescription>
            跟着那枚月亮：吸气 4 秒，停留 2 秒，呼气 5 秒，再停留 2 秒。不需要做得完美，只要把注意力放回呼吸上。
          </DialogDescription>
        </DialogHeader>
        <BreathingContent />
      </DialogContent>
    </Dialog>
  )
}
