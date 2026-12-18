import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Adapted from satnaing/shadcn-admin (MIT), with a project-specific theme layer.
 * See docs/licenses/shadcn-admin-LICENSE.txt.
 */
function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot='textarea'
      className={cn(
        'flex field-sizing-content min-h-36 w-full rounded-[1.35rem] border border-input/70 bg-card/45 px-5 py-4 font-serif text-base leading-[1.95] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] outline-none transition-[border-color,box-shadow,background-color] placeholder:text-muted-foreground/65 focus-visible:border-ring focus-visible:bg-card/70 focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-[1.02rem]',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
