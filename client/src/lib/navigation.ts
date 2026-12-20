export const NAV_ITEMS = [
  {
    to: '/',
    label: '岛屿',
    en: 'Island',
    hint: '首页 · 回到棉花糖身边',
  },
  {
    to: '/pet-space',
    label: '小岛',
    en: 'Isle',
    hint: '去棉花糖的小岛陪它待一会儿',
  },
  {
    to: '/journal',
    label: '日记',
    en: 'Letter',
    hint: '写一封给今天的信',
  },
  {
    to: '/history',
    label: '历史',
    en: 'Archive',
    hint: '翻阅被潮水收好的来信',
  },
  {
    to: '/growth',
    label: '成长',
    en: 'Tides',
    hint: '看看你们一起游过的海域',
  },
] as const

export type NavItem = (typeof NAV_ITEMS)[number]

export function getActiveNavItem(pathname: string): NavItem {
  return (
    NAV_ITEMS.find((item) =>
      item.to === '/' ? pathname === '/' : pathname.startsWith(item.to),
    ) ?? NAV_ITEMS[0]
  )
}
