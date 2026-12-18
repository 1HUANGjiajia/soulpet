import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/**
 * Structure adapted from satnaing/shadcn-admin (MIT).
 * Styling lives in the SoulPet design system (.badge in styles/index.css).
 */
type BadgeVariant = 'outline' | 'gold' | 'soft' | 'ink'

const VARIANT_CLASS: Record<BadgeVariant, string> = {
  outline: '',
  gold: 'badge--gold',
  soft: 'badge--gold',
  ink: 'badge--ink',
}

interface BadgeProps extends ComponentProps<'span'> {
  variant?: BadgeVariant
}

function Badge({ className, variant = 'outline', ...props }: BadgeProps) {
  return <span data-slot='badge' className={cn('badge', VARIANT_CLASS[variant], className)} {...props} />
}

export { Badge }
