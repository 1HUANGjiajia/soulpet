export const NAV_ITEMS = [
  { id: 'island', label: '岛屿', en: 'Island' },
  { id: 'mood', label: '潮汐', en: 'Tide' },
  { id: 'journal', label: '手记', en: 'Letters' },
  { id: 'growth', label: '成长', en: 'Growth' },
] as const

export const SECTION_IDS = NAV_ITEMS.map((item) => item.id)
