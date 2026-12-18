import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Adapted from satnaing/shadcn-admin (MIT).
 * See docs/licenses/shadcn-admin-LICENSE.txt.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
