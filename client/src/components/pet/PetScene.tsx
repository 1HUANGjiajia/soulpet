import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  AnimationEvent as ReactAnimationEvent,
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from 'react'
import { Hand, MessageCircle, MoonStar, Sparkles, Sun, Wind } from 'lucide-react'
import { PetCharacter } from '@/components/art/PetCharacter'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { PET_STATE_META } from '@/lib/petBehavior'
import type { PetBehavior } from '@/types'
import { cn } from '@/lib/utils'

interface PetSceneProps {
  behavior: PetBehavior
  resting: boolean
  phrase: string
  phraseSource?: string | null
  chatOpen?: boolean
  onPet: () => void
  onBubble: () => void
  onStartRest: () => void
  onEndRest: () => void
  onOpenChat: () => void
}

interface SceneBubble {
  id: number
  x: number
  y: number
  size: number
  duration: number
  delay: number
  drift: number
  state: 'floating' | 'bumped'
}

interface SceneParticle {
  id: number
  x: number
  y: number
  dx: number
  dy: number
  delay: number
  size: number
  tone: 'gold' | 'sea'
}

const MAX_BUBBLES = 8
const INITIAL_BUBBLES: readonly SceneBubble[] = [
  { id: 1, x: 15, y: 30, size: 46, duration: 12, delay: 0, drift: 10, state: 'floating' },
  { id: 2, x: 83, y: 25, size: 34, duration: 10, delay: 1.1, drift: -8, state: 'floating' },
  { id: 3, x: 87, y: 61, size: 50, duration: 13, delay: 2.3, drift: -12, state: 'floating' },
  { id: 4, x: 17, y: 64, size: 30, duration: 11, delay: 0.8, drift: 8, state: 'floating' },
]

function randomBubble(id: number): SceneBubble {
  let x = 8 + Math.random() * 84
  const y = 12 + Math.random() * 58
  // 尽量不让新泡泡生成在鲸鱼身体正中央，给追逐和视觉中心留一点空间。
  if (x > 26 && x < 62 && y > 28 && y < 70) {
    x = x < 44 ? x - 20 : x + 20
    x = Math.min(90, Math.max(10, x))
  }
  return {
    id,
    x,
    y,
    size: 24 + Math.random() * 26,
    duration: 9 + Math.random() * 5,
    delay: Math.random() * 1.4,
    drift: -12 + Math.random() * 24,
    state: 'floating',
  }
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value))
}

export function PetScene({
  behavior,
  resting,
  phrase,
  phraseSource,
  chatOpen = false,
  onPet,
  onBubble,
  onStartRest,
  onEndRest,
  onOpenChat,
}: PetSceneProps) {
  const reduceMotion = usePrefersReducedMotion()
  const sceneRef = useRef<HTMLElement | null>(null)
  const whaleRef = useRef<HTMLDivElement | null>(null)
  const bubbleIdRef = useRef(10)
  const particleIdRef = useRef(100)
  const focusTimerRef = useRef<number | null>(null)
  const springTimerRef = useRef<number | null>(null)
  const poppedRef = useRef<Set<number>>(new Set())
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number } | null>(null)

  const [bubbles, setBubbles] = useState<SceneBubble[]>(() => [...INITIAL_BUBBLES])
  const [particles, setParticles] = useState<SceneParticle[]>([])
  const [focus, setFocus] = useState({ x: 0, y: 0 })
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [hasTouched, setHasTouched] = useState(false)

  useEffect(() => {
    return () => {
      if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current)
      if (springTimerRef.current !== null) window.clearTimeout(springTimerRef.current)
    }
  }, [])

  // 让场景里一直有可点的泡泡，但数量有上限；休息或减少动态时不再自动补充。
  useEffect(() => {
    if (resting || reduceMotion) return
    const timer = window.setInterval(() => {
      setBubbles((previous) => {
        if (previous.length >= MAX_BUBBLES) return previous
        const id = ++bubbleIdRef.current
        return [...previous, randomBubble(id)]
      })
    }, 3600)
    return () => window.clearInterval(timer)
  }, [resting, reduceMotion])

  const removeBubble = useCallback((id: number) => {
    setBubbles((previous) => previous.filter((bubble) => bubble.id !== id))
  }, [])

  const removeParticle = useCallback((id: number) => {
    setParticles((previous) => previous.filter((particle) => particle.id !== id))
  }, [])

  const spawnParticles = useCallback(
    (x: number, y: number, kind: 'bubble' | 'touch') => {
      if (reduceMotion) return
      const count = kind === 'bubble' ? 8 : 5
      const items: SceneParticle[] = Array.from({ length: count }, (_, index) => ({
        id: particleIdRef.current + index + 1,
        x,
        y,
        dx: (Math.random() * 2 - 1) * (kind === 'bubble' ? 78 : 50),
        dy: -26 - Math.random() * (kind === 'bubble' ? 64 : 42),
        delay: index * 28,
        size: 4 + Math.random() * 5,
        tone: index % 2 === 0 ? 'gold' : 'sea',
      }))
      particleIdRef.current += count + 1
      // 只保留一小段时间内的粒子，避免连续点击堆积节点。
      setParticles((previous) => [...previous.slice(-32), ...items])
    },
    [reduceMotion],
  )

  const spawnTouchParticles = useCallback(
    (clientX: number, clientY: number) => {
      const scene = sceneRef.current
      if (!scene) return
      const rect = scene.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const x = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100)
      const y = clamp(((clientY - rect.top) / rect.height) * 100, 0, 100)
      spawnParticles(x, y, 'touch')
    },
    [spawnParticles],
  )

  const petWhale = useCallback(() => {
    setHasTouched(true)
    onPet()
  }, [onPet])

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (reduceMotion) {
      petWhale()
      return
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    }
    setDragging(true)
    spawnTouchParticles(event.clientX, event.clientY)
    petWhale()
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    setDragOffset({
      x: clamp(event.clientX - drag.startX, -96, 96),
      y: clamp(event.clientY - drag.startY, -72, 72),
    })
  }

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    event.currentTarget.releasePointerCapture?.(event.pointerId)
    dragRef.current = null
    setDragging(false)
    if (springTimerRef.current !== null) window.clearTimeout(springTimerRef.current)
    springTimerRef.current = window.setTimeout(() => {
      setDragOffset({ x: 0, y: 0 })
      springTimerRef.current = null
    }, 240)
  }

  const handleWhaleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    const scene = sceneRef.current
    if (scene) {
      const rect = scene.getBoundingClientRect()
      spawnTouchParticles(rect.left + rect.width * 0.42, rect.top + rect.height * 0.48)
    }
    petWhale()
  }

  const moveTowardBubble = (bubble: SceneBubble) => {
    if (reduceMotion) return
    const scene = sceneRef.current
    const whale = whaleRef.current
    if (!scene || !whale) return
    const sceneRect = scene.getBoundingClientRect()
    const whaleRect = whale.getBoundingClientRect()
    if (!sceneRect.width || !sceneRect.height) return
    const bubbleX = sceneRect.left + (bubble.x / 100) * sceneRect.width
    const bubbleY = sceneRect.top + (bubble.y / 100) * sceneRect.height
    const whaleCenterX = whaleRect.left + whaleRect.width / 2
    const whaleCenterY = whaleRect.top + whaleRect.height / 2
    setFocus({
      x: clamp((bubbleX - whaleCenterX) * 0.32, -110, 110),
      y: clamp((bubbleY - whaleCenterY) * 0.24, -80, 80),
    })
    if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current)
    focusTimerRef.current = window.setTimeout(() => {
      setFocus({ x: 0, y: 0 })
      focusTimerRef.current = null
    }, 1550)
  }

  const handleBubbleClick = (bubble: SceneBubble) => {
    if (bubble.state !== 'floating' || poppedRef.current.has(bubble.id)) return
    poppedRef.current.add(bubble.id)
    setBubbles((previous) =>
      previous.map((item) => (item.id === bubble.id ? { ...item, state: 'bumped' } : item)),
    )
    spawnParticles(bubble.x, bubble.y, 'bubble')
    moveTowardBubble(bubble)
    onBubble()
    if (reduceMotion) {
      removeBubble(bubble.id)
      return
    }
    window.setTimeout(() => removeBubble(bubble.id), 300)
  }

  const handleBubbleAnimationEnd = (
    event: ReactAnimationEvent<HTMLButtonElement>,
    bubble: SceneBubble,
  ) => {
    if (event.target !== event.currentTarget) return
    removeBubble(bubble.id)
  }

  const blowBubbles = () => {
    setBubbles((previous) => {
      const room = MAX_BUBBLES - previous.length
      if (room <= 0) return previous
      const additions = Array.from({ length: Math.min(3, room) }, () => {
        const id = ++bubbleIdRef.current
        return randomBubble(id)
      })
      return [...previous, ...additions]
    })
  }

  const whaleTransform = `translate(-50%, -50%) translate(${dragOffset.x + focus.x}px, ${
    dragOffset.y + focus.y
  }px)`

  return (
    <section
      ref={sceneRef}
      className={cn(
        'pet-scene',
        `pet-scene--${behavior}`,
        resting && 'is-resting',
        chatOpen && 'is-chat-open',
      )}
      aria-label='棉花糖的小岛互动场景'
      data-behavior={behavior}
      data-resting={resting}
    >
      <div className='pet-scene__backdrop' aria-hidden='true'>
        <div className='pet-scene__sky' />
        <div className='pet-scene__stars' />
        <div className='pet-scene__moon' />
        <div className='pet-scene__island'>
          <img src='/art/pet-island.webp' alt='' decoding='async' />
        </div>
        <div className='pet-scene__sea' />
        <div className='pet-scene__rest-veil' />
      </div>

      <div className='pet-scene__top'>
        <div className='pet-scene__identity'>
          <span className='pet-scene__identity-dot' aria-hidden='true' />
          <strong>棉花糖</strong>
          <span>{PET_STATE_META[behavior].label}</span>
        </div>
        {!chatOpen ? (
          <button type='button' className='pet-scene__chat-trigger' onClick={onOpenChat}>
            <MessageCircle aria-hidden='true' />
            和它聊天
          </button>
        ) : null}
      </div>

      <p
        className='pet-scene__speech'
        data-source={phraseSource ?? undefined}
        aria-live='polite'
      >
        <span>棉花糖</span>
        {phrase}
      </p>

      <div className='pet-scene__bubbles'>
        {bubbles.map((bubble) => (
          <button
            key={bubble.id}
            type='button'
            className={cn('pet-bubble', bubble.state === 'bumped' && 'is-bumped')}
            style={
              {
                left: `${bubble.x}%`,
                top: `${bubble.y}%`,
                '--bubble-size': `${bubble.size}px`,
                '--bubble-duration': `${bubble.duration}s`,
                '--bubble-delay': `${bubble.delay}s`,
                '--bubble-drift': `${bubble.drift}px`,
              } as CSSProperties
            }
            onClick={() => handleBubbleClick(bubble)}
            onAnimationEnd={(event) => handleBubbleAnimationEnd(event, bubble)}
            aria-label='戳破泡泡，和棉花糖一起玩'
          >
            <span className='pet-bubble__shine' aria-hidden='true' />
          </button>
        ))}
      </div>

      <div
        ref={whaleRef}
        className={cn('pet-scene__whale', dragging && 'is-dragging')}
        style={{ transform: whaleTransform }}
        role='button'
        tabIndex={0}
        aria-label='摸摸棉花糖，按住还可以拖动它'
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={handleWhaleKeyDown}
      >
        <PetCharacter behavior={behavior} fit='meet' />
        {!hasTouched ? (
          <span className='pet-scene__touch-hint' aria-hidden='true'>
            <Hand />
            摸摸我
          </span>
        ) : null}
      </div>

      <div className='pet-scene__cloud' aria-hidden='true' />

      <div className='pet-scene__particles' aria-hidden='true'>
        {particles.map((particle) => (
          <i
            key={particle.id}
            className={cn('pet-scene__particle', `is-${particle.tone}`)}
            style={
              {
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                '--particle-dx': `${particle.dx}px`,
                '--particle-dy': `${particle.dy}px`,
                '--particle-delay': `${particle.delay}ms`,
                '--particle-size': `${particle.size}px`,
              } as CSSProperties
            }
            onAnimationEnd={() => removeParticle(particle.id)}
          />
        ))}
      </div>

      {resting ? (
        <div className='pet-scene__zzz' aria-hidden='true'>
          <span>z</span>
          <span>z</span>
          <span>z</span>
        </div>
      ) : null}

      <div className='pet-scene__dock'>
        <button
          type='button'
          className='pet-scene__control pet-scene__control--bubble'
          onClick={blowBubbles}
          disabled={bubbles.length >= MAX_BUBBLES}
        >
          <span className='pet-scene__control-icon' aria-hidden='true'>
            <Sparkles />
          </span>
          <span className='pet-scene__control-copy'>
            <strong>吹一串泡泡</strong>
            <em>{bubbles.length >= MAX_BUBBLES ? '泡泡已经够多啦' : 'blow bubbles'}</em>
          </span>
        </button>

        <button
          type='button'
          className={cn('pet-scene__control pet-scene__control--rest', resting && 'is-active')}
          onClick={resting ? onEndRest : onStartRest}
          aria-pressed={resting}
        >
          <span className='pet-scene__control-icon' aria-hidden='true'>
            {resting ? <Sun /> : <MoonStar />}
          </span>
          <span className='pet-scene__control-copy'>
            <strong>{resting ? '叫醒它' : '陪它休息'}</strong>
            <em>{resting ? 'wake up' : 'rest together'}</em>
          </span>
        </button>
      </div>

      {resting ? (
        <p className='pet-scene__rest-note' role='status'>
          <Wind aria-hidden='true' />
          灯暗下来了。你随时可以叫醒它。
        </p>
      ) : null}
    </section>
  )
}
