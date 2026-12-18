import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/**
 * Structure adapted from satnaing/shadcn-admin (MIT).
 * Styling lives in the SoulPet design system (.input in styles/index.css).
 */
function Input({ className, type, ...props }: ComponentProps<'input'>) {
  return <input type={type} data-slot='input' className={cn('input', className)} {...props} />
}

export { Input }
