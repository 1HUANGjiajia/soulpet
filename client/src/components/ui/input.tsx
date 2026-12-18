import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Adapted from satnaing/shadcn-admin (MIT), with a project-specific theme layer.
 * See docs/licenses/shadcn-admin-LICENSE.txt.
 */
function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot='input'
      className={cn(
        'flex h-11 w-full min-w-0 rounded-full border border-input/75 bg-card/45 px-4 py-2 text-base text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] outline-none transition-[border-color,box-shadow,background-color] placeholder:text-muted-foreground/75 selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
        'focus-visible:border-ring focus-visible:bg-card/75 focus-visible:ring-[3px] focus-visible:ring-ring/30',
        'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
