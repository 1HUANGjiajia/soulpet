export const NAV_ITEMS = [
  {
    to: '/',
    label: '岛屿',
    en: 'Island',
    chapter: '01',
    hint: '首页 · 回到棉花糖身边',
  },
  {
    to: '/journal',
    label: '日记',
    en: 'Letter',
    chapter: '02',
    hint: '写一封给今天的信',
  },
  {
    to: '/history',
    label: '历史',
    en: 'Archive',
    chapter: '03',
    hint: '翻阅被潮水收好的来信',
  },
  {
    to: '/growth',
    label: '成长',
    en: 'Garden',
    chapter: '04',
    hint: '看看你们一起长出的春天',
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
