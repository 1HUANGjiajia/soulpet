import { useContext } from 'react'
import { SoulpetContext } from './soulpet-context'
import type { SoulpetVaultValue } from '@/hooks/useSoulpetVault'

export function useSoulpet(): SoulpetVaultValue {
  const context = useContext(SoulpetContext)
  if (!context) {
    throw new Error('useSoulpet must be used inside a SoulpetProvider')
  }
  return context
}
