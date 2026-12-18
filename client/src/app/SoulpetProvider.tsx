import type { ReactNode } from 'react'
import { useSoulpetVault } from '@/hooks/useSoulpetVault'
import { SoulpetContext } from './soulpet-context'

export function SoulpetProvider({ children }: { children: ReactNode }) {
  const value = useSoulpetVault()
  return <SoulpetContext.Provider value={value}>{children}</SoulpetContext.Provider>
}
