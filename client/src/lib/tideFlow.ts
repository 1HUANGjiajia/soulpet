/**
 * 「潮汐来信」四步体验的状态定义。
 * 封面 → 情绪选择 → 写信 → 回信，全部由单一状态切换驱动，不新增路由。
 */
export type TideStep = 'cover' | 'mood' | 'write' | 'reply'
export type TideStage = Exclude<TideStep, 'cover'>

export const TIDE_RAIL_STEPS = [
  { id: 1, step: 'mood', label: '潮色' },
  { id: 2, step: 'write', label: '落笔' },
  { id: 3, step: 'reply', label: '回信' },
] as const

export const TIDE_STEP_TITLES: Record<TideStep, string> = {
  cover: '把心事轻轻放进潮汐',
  mood: '此刻的心，是哪一种潮色',
  write: '把心事写下来',
  reply: '潮水替你回了信',
}

export const TIDE_STEP_ANNOUNCEMENTS: Record<TideStep, string> = {
  cover: '已回到封面。',
  mood: '第一步，选择此刻的潮色。',
  write: '第二步，把心事写下来。',
  reply: '第三步，潮水带回了回信。',
}
