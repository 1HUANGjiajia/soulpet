import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/**
 * Structure adapted from satnaing/shadcn-admin (MIT).
 * Component-specific styling is composed in DiaryComposer (.diary-composer__textarea).
 */
function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea data-slot='textarea' className={cn('textarea', className)} {...props} />
}

export { Textarea }
