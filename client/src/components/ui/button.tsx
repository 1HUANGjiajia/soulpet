import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/**
 * Adapted from satnaing/shadcn-admin (MIT), with a project-specific theme layer.
 * See docs/licenses/shadcn-admin-LICENSE.txt.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-sans text-sm font-semibold tracking-[0.02em] outline-none transition-[background-color,border-color,color,box-shadow,transform] duration-300 ease-out disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-[3px] focus-visible:ring-ring/45 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-[0_16px_34px_-22px_rgba(23,58,54,0.9)] hover:-translate-y-0.5 hover:bg-primary/92',
        sun: 'bg-sun text-deep shadow-[0_16px_34px_-22px_rgba(210,162,92,0.75)] hover:-translate-y-0.5 hover:bg-sun-deep',
        destructive:
          'bg-destructive text-destructive-foreground shadow-[0_16px_34px_-22px_rgba(183,87,69,0.7)] hover:bg-destructive/90',
        outline:
          'border border-border bg-card/35 text-foreground hover:-translate-y-0.5 hover:border-primary/30 hover:bg-card/75',
        secondary:
          'bg-secondary text-secondary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] hover:bg-secondary/80',
        ghost: 'text-foreground/75 hover:bg-primary/10 hover:text-foreground',
        link: 'h-auto rounded-none px-0 py-0 text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-11 px-5 py-2.5',
        sm: 'h-9 gap-1.5 px-4 text-xs',
        lg: 'h-12 px-7 text-[0.95rem]',
        icon: 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  type,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      data-slot='button'
      type={asChild ? undefined : (type ?? 'button')}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button }
