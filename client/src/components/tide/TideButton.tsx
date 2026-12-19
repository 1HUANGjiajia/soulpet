import { useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

interface Ripple {
  id: number
  x: number
  y: number
  size: number
}

/**
 * 沿用全站 .btn 外观的按钮，只在水波落点处多一圈扩散。
 * 涟漪在 pointerdown 时就开始，所以页面切换的淡出过程中也能看见。
 */
export function TideButton({
  children,
  className,
  disabled,
  type = 'button',
  onPointerDown,
  onClick,
  ...props
}: ComponentProps<'button'>) {
  const [ripples, setRipples] = useState<Ripple[]>([])
  const nextId = useRef(0)

  const pushRipple = (x: number, y: number, size: number) => {
    const id = nextId.current
    nextId.current += 1
    setRipples((current) => [...current.slice(-3), { id, x, y, size }])
  }

  return (
    <button
      {...props}
      type={type}
      className={cn('tide-button', className)}
      disabled={disabled}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (disabled || event.button !== 0) return
        const rect = event.currentTarget.getBoundingClientRect()
        pushRipple(
          event.clientX - rect.left,
          event.clientY - rect.top,
          Math.max(rect.width, rect.height) * 2.2,
        )
      }}
      onClick={(event) => {
        // 键盘（Enter / Space）触发时没有指针位置，让水波从按钮中心散开。
        if (!disabled && event.detail === 0) {
          const rect = event.currentTarget.getBoundingClientRect()
          pushRipple(
            rect.width / 2,
            rect.height / 2,
            Math.max(rect.width, rect.height) * 2.2,
          )
        }
        onClick?.(event)
      }}
    >
      <span className='tide-button__content'>{children}</span>
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className='tide-button__ripple'
          aria-hidden='true'
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size,
          }}
          onAnimationEnd={() =>
            setRipples((current) => current.filter((item) => item.id !== ripple.id))
          }
        />
      ))}
    </button>
  )
}
