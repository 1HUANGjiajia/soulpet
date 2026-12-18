import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '@/lib/utils'

/**
 * Structure adapted from satnaing/shadcn-admin (MIT).
 * Styling lives in the SoulPet design system (.btn in styles/index.css).
 */
type ButtonVariant = 'default' | 'moon' | 'glass' | 'outline' | 'ghost' | 'ghostLight'
type ButtonSize = 'default' | 'sm' | 'lg' | 'icon'

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  default: 'btn--solid',
  moon: 'btn--moon',
  glass: 'btn--glass',
  outline: 'btn--outline',
  ghost: 'btn--ghost',
  ghostLight: 'btn--ghost-light',
}

const SIZE_CLASS: Record<ButtonSize, string> = {
  default: '',
  sm: 'btn--sm',
  lg: 'btn--lg',
  icon: 'btn--icon',
}

interface ButtonProps extends React.ComponentProps<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
  asChild?: boolean
}

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  type,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      data-slot='button'
      type={asChild ? undefined : (type ?? 'button')}
      className={cn('btn', VARIANT_CLASS[variant], SIZE_CLASS[size], className)}
      {...props}
    />
  )
}

export { Button }
