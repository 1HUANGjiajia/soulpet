import { createContext } from 'react'
import type { SoulpetVaultValue } from '@/hooks/useSoulpetVault'

export const SoulpetContext = createContext<SoulpetVaultValue | null>(null)
