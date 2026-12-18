import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'

export function PageTransition({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 0.8, 0.26, 1] }}
    >
      {children}
    </motion.div>
  )
}
