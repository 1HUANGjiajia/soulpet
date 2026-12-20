/**
 * 服务端枚举与模型输出规范化。
 * 模型输出一律视为不可信输入：这里负责容错、裁剪、回退到合法默认值，
 * 无法修复的结构返回 null，由路由层给出明确失败响应。
 */

export const ALLOWED_MOODS = ['开心', '平静', '疲惫', '低落', '烦躁']

export const PRIMARY_EMOTIONS = [
  '开心',
  '平静',
  '满足',
  '期待',
  '焦虑',
  '担忧',
  '疲惫',
  '低落',
  '难过',
  '烦躁',
  '愤怒',
  '孤独',
  '迷茫',
  '愧疚',
  '其他',
]

export const COMPANIONSHIP_NEEDS = ['倾听', '陪伴', '安慰', '鼓励', '建议', '空间']

export const PET_ACTIONS = ['开心游动', '靠近陪伴', '安静陪伴', '温柔回应', '活泼互动', '星光安抚']

/** 客户端统一行为状态机的英文枚举；聊天接口只允许这些可回退到常驻底态的行为。 */
export const PET_BEHAVIORS = [
  'idle',
  'happy',
  'excited',
  'comfort',
  'sleepy',
  'playing',
  'petted',
  'talking',
  'resting',
]

export const CHAT_BEHAVIORS = ['idle', 'happy', 'excited', 'comfort', 'sleepy', 'playing', 'talking']

export const RESPONSE_STYLES = ['温柔安静', '温暖陪伴', '轻松活泼', '平稳克制', '简短有力']

const PET_BEHAVIOR_ALIASES = {
  happy: ['happy', '开心', '开心游动', '快乐', '高兴', '喜悦'],
  excited: ['excited', '兴奋', '兴奋跃起', '活泼互动', '雀跃'],
  comfort: ['comfort', '靠近陪伴', '安慰', '陪伴', '靠近', '安抚', '温柔回应', '星光安抚'],
  sleepy: ['sleepy', '疲惫', '安静打盹', '困', '想睡', '休息'],
  playing: ['playing', '追泡泡', '玩耍', '玩泡泡', '游戏'],
  talking: ['talking', '听你说话', '聊天', '倾听', '说话'],
  idle: ['idle', '平静', '安静陪伴', '安静', '浮游'],
  resting: ['resting', '陪你休息', '一起休息'],
  petted: ['petted', '被摸摸', '摸'],
}

export const MEMORY_CATEGORIES = [
  'important_event',
  'preference',
  'ongoing_goal',
  'relationship',
  'concern',
  'personal_fact',
]

const EMOTION_ALIASES = {
  快乐: '开心',
  喜悦: '开心',
  高兴: '开心',
  愉快: '开心',
  兴奋: '开心',
  幸福: '开心',
  满足: '满足',
  感恩: '满足',
  安心: '平静',
  放松: '平静',
  安宁: '平静',
  期待: '期待',
  希望: '期待',
  憧憬: '期待',
  紧张: '焦虑',
  压力: '焦虑',
  不安: '焦虑',
  焦躁: '焦虑',
  忐忑: '焦虑',
  担心: '担忧',
  忧虑: '担忧',
  挂念: '担忧',
  累: '疲惫',
  疲倦: '疲惫',
  劳累: '疲惫',
  精疲力尽: '疲惫',
  伤心: '难过',
  悲伤: '难过',
  心碎: '难过',
  委屈: '难过',
  低落: '低落',
  消沉: '低落',
  沮丧: '低落',
  空虚: '低落',
  失落: '低落',
  生气: '愤怒',
  恼火: '愤怒',
  气愤: '愤怒',
  暴躁: '愤怒',
  孤单: '孤独',
  寂寞: '孤独',
  孤立: '孤独',
  困惑: '迷茫',
  不知所措: '迷茫',
  无助: '迷茫',
  自责: '愧疚',
  内疚: '愧疚',
  后悔: '愧疚',
}

const ACTION_BY_EMOTION = {
  开心: '开心游动',
  满足: '开心游动',
  期待: '活泼互动',
  平静: '安静陪伴',
  焦虑: '温柔回应',
  担忧: '温柔回应',
  疲惫: '安静陪伴',
  低落: '靠近陪伴',
  难过: '靠近陪伴',
  孤独: '靠近陪伴',
  烦躁: '星光安抚',
  愤怒: '星光安抚',
  迷茫: '安静陪伴',
  愧疚: '温柔回应',
  其他: '安静陪伴',
}

const NEED_BY_EMOTION = {
  开心: '陪伴',
  满足: '陪伴',
  期待: '鼓励',
  平静: '陪伴',
  焦虑: '安慰',
  担忧: '倾听',
  疲惫: '空间',
  低落: '陪伴',
  难过: '安慰',
  孤独: '陪伴',
  烦躁: '空间',
  愤怒: '倾听',
  迷茫: '倾听',
  愧疚: '鼓励',
  其他: '倾听',
}

function normalizeEmotionLabel(value) {
  if (typeof value !== 'string') return null
  const text = value.trim()
  if (!text) return null
  if (PRIMARY_EMOTIONS.includes(text)) return text
  if (EMOTION_ALIASES[text]) return EMOTION_ALIASES[text]

  // 模型偶尔会写成「焦虑、疲惫」这样的组合：按最长关键词匹配第一个合法情绪。
  const candidates = [...PRIMARY_EMOTIONS, ...Object.keys(EMOTION_ALIASES)].sort(
    (a, b) => b.length - a.length,
  )
  for (const candidate of candidates) {
    if (text.includes(candidate)) {
      return PRIMARY_EMOTIONS.includes(candidate) ? candidate : EMOTION_ALIASES[candidate]
    }
  }
  return null
}

function normalizeNeed(value, primaryEmotion) {
  if (typeof value === 'string') {
    const text = value.trim()
    if (COMPANIONSHIP_NEEDS.includes(text)) return text
    const rules = [
      [/倾听|听我|被听见/, '倾听'],
      [/安静|独处|空间|一个人|别打扰/, '空间'],
      [/陪伴|陪着|在一起/, '陪伴'],
      [/安慰|安抚|抱抱|温暖/, '安慰'],
      [/鼓励|支持|肯定|打气/, '鼓励'],
      [/建议|指导|方法|帮我/, '建议'],
    ]
    for (const [pattern, need] of rules) {
      if (pattern.test(text)) return need
    }
  }
  return NEED_BY_EMOTION[primaryEmotion] ?? '倾听'
}

function normalizeAction(value, primaryEmotion, intensity) {
  if (typeof value === 'string') {
    const text = value.trim()
    if (PET_ACTIONS.includes(text)) return text
    const rules = [
      [/开心|游动|欢快|雀跃/, '开心游动'],
      [/靠近|贴近|依偎/, '靠近陪伴'],
      [/安静|静静|守着|沉默/, '安静陪伴'],
      [/温柔|回应|轻拍|安抚地/, '温柔回应'],
      [/活泼|互动|玩耍|翻滚/, '活泼互动'],
      [/星光|安抚|稳定|平复/, '星光安抚'],
    ]
    for (const [pattern, action] of rules) {
      if (pattern.test(text)) return action
    }
  }
  if (intensity >= 5 && ['烦躁', '愤怒', '焦虑', '难过', '低落', '孤独'].includes(primaryEmotion)) {
    return '星光安抚'
  }
  return ACTION_BY_EMOTION[primaryEmotion] ?? '安静陪伴'
}

function normalizeStyle(value) {
  if (typeof value === 'string') {
    const text = value.trim()
    if (RESPONSE_STYLES.includes(text)) return text
    if (/活泼|轻松|俏皮|明快/.test(text)) return '轻松活泼'
    if (/简短|简洁|直接|干练/.test(text)) return '简短有力'
    if (/平稳|克制|冷静|理性/.test(text)) return '平稳克制'
    if (/温暖|陪伴|亲切|治愈/.test(text)) return '温暖陪伴'
    if (/温柔|安静|轻柔|不说教/.test(text)) return '温柔安静'
  }
  return '温柔安静'
}

function normalizeIntensity(value) {
  const numeric = typeof value === 'number' ? value : Number.parseFloat(String(value ?? ''))
  if (!Number.isFinite(numeric)) return 3
  return Math.min(5, Math.max(1, Math.round(numeric)))
}

function normalizeReason(value) {
  if (typeof value !== 'string') return ''
  return value
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[「『“"'‘]+|[」』”"'’]+$/g, '')
    .trim()
    .slice(0, 120)
}

/**
 * 从模型文本中取出第一个完整的 JSON 对象，容忍代码块围栏或前后解释文字。
 */
export function extractJsonObject(text) {
  if (typeof text !== 'string') return null
  let source = text.trim()
  if (!source) return null

  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(source)
  if (fenced) source = fenced[1].trim()

  const start = source.indexOf('{')
  if (start === -1) return null

  let depth = 0
  let inString = false
  let escaped = false

  for (let index = start; index < source.length; index += 1) {
    const char = source[index]
    if (inString) {
      if (escaped) escaped = false
      else if (char === '\\') escaped = true
      else if (char === '"') inString = false
      continue
    }
    if (char === '"') {
      inString = true
      continue
    }
    if (char === '{') depth += 1
    else if (char === '}') {
      depth -= 1
      if (depth === 0) {
        try {
          return JSON.parse(source.slice(start, index + 1))
        } catch {
          return null
        }
      }
    }
  }
  return null
}

function alignActionWithEmotion(primaryEmotion, secondaryEmotions, intensity, style, action) {
  const positive = ['开心', '满足']
  const light = ['开心游动', '活泼互动']
  const hasLightSecondary = secondaryEmotions.some((label) => ['开心', '满足', '期待'].includes(label))

  if (positive.includes(primaryEmotion) && !light.includes(action)) {
    return intensity >= 4 || style === '轻松活泼' ? '活泼互动' : '开心游动'
  }
  if (primaryEmotion === '期待' && !light.includes(action)) {
    return '活泼互动'
  }
  // 「松了一口气」「轻松了不少」常被模型判成平静 + 次要开心：此时动作应当轻快起来。
  if (primaryEmotion === '平静' && hasLightSecondary && !light.includes(action)) {
    return style === '轻松活泼' || intensity >= 4 ? '活泼互动' : '开心游动'
  }
  if (primaryEmotion === '平静' && !['安静陪伴', '温柔回应', '开心游动', '活泼互动'].includes(action)) {
    return '安静陪伴'
  }
  if (primaryEmotion === '疲惫' && light.includes(action)) {
    return '安静陪伴'
  }
  if (['低落', '难过', '孤独'].includes(primaryEmotion) && light.includes(action)) {
    return '靠近陪伴'
  }
  if (['焦虑', '担忧', '迷茫', '愧疚', '其他'].includes(primaryEmotion) && light.includes(action)) {
    return '温柔回应'
  }
  if (['烦躁', '愤怒'].includes(primaryEmotion) && light.includes(action)) {
    return intensity >= 4 ? '星光安抚' : '温柔回应'
  }
  return action
}

export function normalizeEmotionAnalysis(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const record = raw
  if (typeof record.primaryEmotion !== 'string' || !record.primaryEmotion.trim()) return null

  const primaryEmotion = normalizeEmotionLabel(record.primaryEmotion) ?? '其他'
  const secondaryEmotions = []
  if (Array.isArray(record.secondaryEmotions)) {
    for (const item of record.secondaryEmotions) {
      const label = normalizeEmotionLabel(item)
      if (!label || label === '其他' || label === primaryEmotion) continue
      if (secondaryEmotions.includes(label)) continue
      secondaryEmotions.push(label)
      if (secondaryEmotions.length >= 3) break
    }
  }

  const emotionIntensity = normalizeIntensity(record.emotionIntensity)
  const responseStyle = normalizeStyle(record.responseStyle)
  const suggestedAction = alignActionWithEmotion(
    primaryEmotion,
    secondaryEmotions,
    emotionIntensity,
    responseStyle,
    normalizeAction(record.suggestedAction, primaryEmotion, emotionIntensity),
  )

  return {
    primaryEmotion,
    secondaryEmotions,
    emotionIntensity,
    emotionReason: normalizeReason(record.emotionReason),
    companionshipNeed: normalizeNeed(record.companionshipNeed, primaryEmotion),
    suggestedAction,
    responseStyle,
  }
}

/**
 * 聊天接口的行为建议只允许能自然回落到常驻底态的几种：
 * resting 属于用户的休息模式，petted 属于用户触摸，不交给模型自由决定。
 */
export function normalizeChatBehavior(value, fallback = 'talking') {
  if (typeof value !== 'string') return fallback
  const text = value.trim().toLowerCase()
  if (!text) return fallback
  if (CHAT_BEHAVIORS.includes(text)) return text
  if (text === 'resting') return 'sleepy'
  if (text === 'petted') return 'happy'
  for (const [behavior, aliases] of Object.entries(PET_BEHAVIOR_ALIASES)) {
    if (!CHAT_BEHAVIORS.includes(behavior)) continue
    for (const alias of aliases) {
      if (text === alias.toLowerCase() || text.includes(alias.toLowerCase())) return behavior
    }
  }
  return fallback
}

/**
 * 解析聊天回复。优先接受约定的 JSON { reply, behavior }；如果模型只写了普通文本，
 * 仍把它当作 reply 并把行为回退到 talking，但不接受空回复或格式损坏的 JSON。
 */
export function normalizeChatResult(content) {
  if (typeof content !== 'string') return null
  const trimmed = content.trim()
  if (!trimmed) return null

  const parsed = extractJsonObject(trimmed)
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const reply = typeof parsed.reply === 'string' ? parsed.reply.trim() : ''
    if (!reply) return null
    return {
      reply: reply.slice(0, 1200),
      behavior: normalizeChatBehavior(parsed.behavior),
    }
  }

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) return null
  const plain = trimmed
    .replace(/^```(?:text)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim()
  if (!plain) return null
  return { reply: plain.slice(0, 1200), behavior: 'talking' }
}

export function normalizeChatHistory(raw) {
  if (!Array.isArray(raw)) return []
  const messages = []
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const role = item.role === 'user' || item.role === 'assistant' ? item.role : null
    if (!role) continue
    const content =
      typeof item.content === 'string' ? item.content.replace(/\s+/g, ' ').trim().slice(0, 400) : ''
    if (!content) continue
    messages.push({ role, content })
  }
  return messages.slice(-6)
}

const JUNK_MEMORY_PATTERNS = [
  /^(用户|对方|写信人)?(今天|今天也|最近)?(写下|写了|写|记录|记录下|分享|表达)了?(一篇|一段|自己的)?(日记|心情|情绪|文字)/,
  /^(用户|对方|写信人)?(今天)?的?(心情|情绪|状态)(不错|很好|不好|一般|复杂|低落|开心|疲惫|平静|烦躁)$/,
  /^(这篇|这封)?(日记|信)(里)?(没有|未|并未)(提到|写明|透露)/,
  /^(没有|暂无|无)(值得|可|需要|特别)?(记住|保存|提取|记录)?(的)?(信息|内容|记忆|事情)?$/,
]

function normalizeMemoryContent(value) {
  if (typeof value !== 'string') return ''
  return value
    .replace(/\s+/g, ' ')
    .replace(/^[-–—·•*\d.、)\s]+/, '')
    .replace(/^[「『“"'‘]+|[」』”"'’]+$/g, '')
    .trim()
}

/**
 * 解析记忆提取结果。返回 null 表示整体结构不可用（路由层报错，不伪造成功）。
 */
export function parseMemoryCandidates(parsed) {
  if (!parsed || typeof parsed !== 'object') return null
  let list
  if (Array.isArray(parsed)) list = parsed
  else if (Array.isArray(parsed.memories)) list = parsed.memories
  else return null

  const candidates = []
  const seen = new Set()

  for (const item of list) {
    if (candidates.length >= 5) break
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue

    const content = normalizeMemoryContent(item.content)
    if (content.length < 5) continue
    if (JUNK_MEMORY_PATTERNS.some((pattern) => pattern.test(content))) continue

    if (!MEMORY_CATEGORIES.includes(item.category)) continue

    const numeric = Number(item.importance)
    const importance = Number.isFinite(numeric) ? Math.min(5, Math.max(1, Math.round(numeric))) : 3
    const clipped = content.slice(0, 80)
    const key = clipped.toLowerCase().replace(/[\s，。,.！!？?、：:；;“”"'‘’（）()]/g, '')
    if (!key || seen.has(key)) continue
    seen.add(key)

    candidates.push({
      content: clipped,
      category: item.category,
      importance,
    })
  }

  return candidates
}

/**
 * 回信接口里客户端提交的历史记忆上下文：只保留必要字段并限制数量。
 */
export function normalizeMemoryContext(raw) {
  if (!Array.isArray(raw)) return []
  const memories = []

  for (const item of raw) {
    if (memories.length >= 5) break
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const content = normalizeMemoryContent(item.content)
    if (!content) continue

    const category = MEMORY_CATEGORIES.includes(item.category) ? item.category : 'personal_fact'
    const numeric = Number(item.importance)
    const importance = Number.isFinite(numeric) ? Math.min(5, Math.max(1, Math.round(numeric))) : 3
    const createdAt =
      typeof item.createdAt === 'string' && /^\d{4}-\d{2}-\d{2}/.test(item.createdAt)
        ? item.createdAt.slice(0, 10)
        : ''

    memories.push({
      content: content.slice(0, 160),
      category,
      importance,
      ...(createdAt ? { createdAt } : {}),
    })
  }

  return memories
}
