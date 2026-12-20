import type { DailyQuote, DailyQuoteTheme, DailyQuoteType } from '../types'
import { dateKeyToLocalDate } from './date'

export const DAILY_QUOTE_TYPES: readonly DailyQuoteType[] = [
  '名人名言',
  '文学摘录',
  '棉花糖寄语',
]

export const DAILY_QUOTE_THEMES: readonly DailyQuoteTheme[] = [
  '情绪疗愈与自我接纳',
  '勇气与成长',
  '生活感悟',
  '爱与陪伴',
  '希望与未来',
  '独立思考与人生哲理',
]

/**
 * 「每日一句」本地内容库。
 *
 * 收录原则：
 * - 中国古典与近现代公版作品，以及可核对原文的外国公版作品；
 * - 名人名言与文学摘录逐条核对作者、篇目与通行原文，不作改写；
 * - 外国作品的中文若为项目内翻译，明确标注「编者译」，否则注明译者；
 * - 棉花糖寄语为本项目原创，不归属给任何名人；
 * - 无法确认作者或出处的内容一律不收录。
 *
 * 内容修改只需增删条目并保持 id 唯一；选取按日期确定性轮转，无需其它配置。
 * 当前 36 条：名人名言、文学摘录、棉花糖寄语各 12 条，六类主题各 6 条。
 */
export const DAILY_QUOTES: readonly DailyQuote[] = [
  /* ------------------------------ 名人名言 ------------------------------ */
  {
    id: 'm-01',
    text: '合抱之木，生于毫末；九层之台，起于累土；千里之行，始于足下。',
    author: '老子',
    source: '《道德经》第六十四章',
    type: '名人名言',
    theme: '勇气与成长',
  },
  {
    id: 'm-02',
    text: '天行健，君子以自强不息。',
    author: '《周易》',
    source: '乾卦·象传',
    type: '名人名言',
    theme: '勇气与成长',
  },
  {
    id: 'm-03',
    text: '知者不惑，仁者不忧，勇者不惧。',
    author: '孔子',
    source: '《论语·子罕》',
    type: '名人名言',
    theme: '勇气与成长',
  },
  {
    id: 'm-04',
    text: '穷则独善其身，达则兼善天下。',
    author: '孟子',
    source: '《孟子·尽心上》',
    type: '名人名言',
    theme: '独立思考与人生哲理',
  },
  {
    id: 'm-05',
    text: '知人者智，自知者明。胜人者有力，自胜者强。',
    author: '老子',
    source: '《道德经》第三十三章',
    type: '名人名言',
    theme: '独立思考与人生哲理',
  },
  {
    id: 'm-06',
    text: '知是行之始，行是知之成。',
    author: '王阳明',
    source: '《传习录·卷上·徐爱录》',
    type: '名人名言',
    theme: '独立思考与人生哲理',
  },
  {
    id: 'm-07',
    text: '大人者，不失其赤子之心者也。',
    author: '孟子',
    source: '《孟子·离娄下》',
    type: '名人名言',
    theme: '情绪疗愈与自我接纳',
  },
  {
    id: 'm-08',
    text: '在隆冬深处，我终于明白，我身上有一个不可战胜的夏天。',
    author: '阿尔贝·加缪',
    source: '《重返蒂巴萨》（收于《夏》）· 编者译自法文',
    type: '名人名言',
    theme: '情绪疗愈与自我接纳',
  },
  {
    id: 'm-09',
    text: '知之者不如好之者，好之者不如乐之者。',
    author: '孔子',
    source: '《论语·雍也》',
    type: '名人名言',
    theme: '生活感悟',
  },
  {
    id: 'm-10',
    text: '老吾老，以及人之老；幼吾幼，以及人之幼。',
    author: '孟子',
    source: '《孟子·梁惠王上》',
    type: '名人名言',
    theme: '爱与陪伴',
  },
  {
    id: 'm-11',
    text: '穷则变，变则通，通则久。',
    author: '《周易》',
    source: '系辞下',
    type: '名人名言',
    theme: '希望与未来',
  },
  {
    id: 'm-12',
    text: '天地有大美而不言，四时有明法而不议，万物有成理而不说。',
    author: '庄子',
    source: '《庄子·知北游》',
    type: '名人名言',
    theme: '生活感悟',
  },

  /* ------------------------------ 文学摘录 ------------------------------ */
  {
    id: 'l-01',
    text: '如果你因失去了太阳而流泪，那么你也将失去群星了。',
    author: '泰戈尔',
    source: '《飞鸟集》第 6 则 · 郑振铎译',
    type: '文学摘录',
    theme: '情绪疗愈与自我接纳',
  },
  {
    id: 'l-02',
    text: '回首向来萧瑟处，归去，也无风雨也无晴。',
    author: '苏轼',
    source: '《定风波·莫听穿林打叶声》',
    type: '文学摘录',
    theme: '情绪疗愈与自我接纳',
  },
  {
    id: 'l-03',
    text: '希望是本无所谓有，无所谓无的。这正如地上的路；其实地上本没有路，走的人多了，也便成了路。',
    author: '鲁迅',
    source: '《故乡》',
    type: '文学摘录',
    theme: '勇气与成长',
  },
  {
    id: 'l-04',
    text: '“一年之计在于春”，刚起头儿，有的是工夫，有的是希望。',
    author: '朱自清',
    source: '《春》',
    type: '文学摘录',
    theme: '生活感悟',
  },
  {
    id: 'l-05',
    text: '行到水穷处，坐看云起时。',
    author: '王维',
    source: '《终南别业》',
    type: '文学摘录',
    theme: '生活感悟',
  },
  {
    id: 'l-06',
    text: '你是一树一树的花开，是燕在梁间呢喃，——你是爱，是暖，是希望，你是人间的四月天！',
    author: '林徽因',
    source: '《你是人间的四月天》',
    type: '文学摘录',
    theme: '爱与陪伴',
  },
  {
    id: 'l-07',
    text: '海上生明月，天涯共此时。',
    author: '张九龄',
    source: '《望月怀远》',
    type: '文学摘录',
    theme: '爱与陪伴',
  },
  {
    id: 'l-08',
    text: '海内存知己，天涯若比邻。',
    author: '王勃',
    source: '《送杜少府之任蜀州》',
    type: '文学摘录',
    theme: '爱与陪伴',
  },
  {
    id: 'l-09',
    text: '它们只是像冰一样凝结，而有一天会像花一样重开。',
    author: '戴望舒',
    source: '《偶成》',
    type: '文学摘录',
    theme: '希望与未来',
  },
  {
    id: 'l-10',
    text: '山重水复疑无路，柳暗花明又一村。',
    author: '陆游',
    source: '《游山西村》',
    type: '文学摘录',
    theme: '希望与未来',
  },
  {
    id: 'l-11',
    text: '长风破浪会有时，直挂云帆济沧海。',
    author: '李白',
    source: '《行路难·其一》',
    type: '文学摘录',
    theme: '希望与未来',
  },
  {
    id: 'l-12',
    text: '横看成岭侧成峰，远近高低各不同。不识庐山真面目，只缘身在此山中。',
    author: '苏轼',
    source: '《题西林壁》',
    type: '文学摘录',
    theme: '独立思考与人生哲理',
  },

  /* ---------------------------- 棉花糖原创寄语 ---------------------------- */
  {
    id: 'o-01',
    text: '今天不必急着变好。你可以先在这里停一会儿，像潮水退下去那样，什么都不用证明。',
    author: '棉花糖',
    source: '云鲸信使 · 原创寄语',
    type: '棉花糖寄语',
    theme: '情绪疗愈与自我接纳',
  },
  {
    id: 'o-02',
    text: '你不需要每一天都闪闪发光。偶尔暗一点也没关系，我会把月光挪近一些，陪你坐一会儿。',
    author: '棉花糖',
    source: '云鲸信使 · 原创寄语',
    type: '棉花糖寄语',
    theme: '情绪疗愈与自我接纳',
  },
  {
    id: 'o-03',
    text: '你学会一件事的时候，常常自己都没发现。等你回头，那些以为跨不过去的浪，已经留在身后了。',
    author: '棉花糖',
    source: '云鲸信使 · 原创寄语',
    type: '棉花糖寄语',
    theme: '勇气与成长',
  },
  {
    id: 'o-04',
    text: '不用一下子游到很远的地方。今天往前划一小下，也算数；我会在你旁边，不快不慢地跟着。',
    author: '棉花糖',
    source: '云鲸信使 · 原创寄语',
    type: '棉花糖寄语',
    theme: '勇气与成长',
  },
  {
    id: 'o-05',
    text: '岛上的灯不是每天都亮得一样。有时候只是煮了一壶热水，听它咕嘟咕嘟地响，也算今天很好。',
    author: '棉花糖',
    source: '云鲸信使 · 原创寄语',
    type: '棉花糖寄语',
    theme: '生活感悟',
  },
  {
    id: 'o-06',
    text: '日子多数时候没有大事发生。风把云推过来，又推走；你能好好吃完一顿饭，就已经在照顾自己了。',
    author: '棉花糖',
    source: '云鲸信使 · 原创寄语',
    type: '棉花糖寄语',
    theme: '生活感悟',
  },
  {
    id: 'o-07',
    text: '我记住你说过的话，不是为了提醒你什么，只是想让你知道：在这座岛上，你的声音不会落进空海里。',
    author: '棉花糖',
    source: '云鲸信使 · 原创寄语',
    type: '棉花糖寄语',
    theme: '爱与陪伴',
  },
  {
    id: 'o-08',
    text: '陪伴不一定要说很多话。你写你的，我在旁边漂着；你抬头的时候，我一直都在。',
    author: '棉花糖',
    source: '云鲸信使 · 原创寄语',
    type: '棉花糖寄语',
    theme: '爱与陪伴',
  },
  {
    id: 'o-09',
    text: '夜里看不见岸的时候，就先看近处的一点星光。明天不是要你现在就想明白的事，它会在你睡着的时候，慢慢靠近。',
    author: '棉花糖',
    source: '云鲸信使 · 原创寄语',
    type: '棉花糖寄语',
    theme: '希望与未来',
  },
  {
    id: 'o-10',
    text: '你写下的每一个字，都像放进海里的一只小瓶子。它们不会消失；总有一天，会有一封回信顺着潮水找到你。',
    author: '棉花糖',
    source: '云鲸信使 · 原创寄语',
    type: '棉花糖寄语',
    theme: '希望与未来',
  },
  {
    id: 'o-11',
    text: '别人说得很有道理的话，也可以先放在岸边吹吹风。真正属于你的答案，通常要你自己走进去，才会慢慢亮起来。',
    author: '棉花糖',
    source: '云鲸信使 · 原创寄语',
    type: '棉花糖寄语',
    theme: '独立思考与人生哲理',
  },
  {
    id: 'o-12',
    text: '你不必马上同意我，也不必马上想通。我陪着你，不是要替你决定海往哪边流，而是让你知道，你听自己的时候，我也不会走远。',
    author: '棉花糖',
    source: '云鲸信使 · 原创寄语',
    type: '棉花糖寄语',
    theme: '独立思考与人生哲理',
  },
]

export function isDailyQuoteType(value: unknown): value is DailyQuoteType {
  return typeof value === 'string' && (DAILY_QUOTE_TYPES as readonly string[]).includes(value)
}

export function isDailyQuoteTheme(value: unknown): value is DailyQuoteTheme {
  return typeof value === 'string' && (DAILY_QUOTE_THEMES as readonly string[]).includes(value)
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

/**
 * 把「本地日历上的年月日」换算成连续天序号。
 * 不用 Date.now() / 86400000，避免时区与夏令时把同一天切到两句话上。
 */
export function localDayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY)
}

function greatestCommonDivisor(a: number, b: number): number {
  let left = Math.abs(a)
  let right = Math.abs(b)
  while (right !== 0) {
    const remainder = left % right
    left = right
    right = remainder
  }
  return left
}

/**
 * 与内容库长度互质的步长：相邻两天会跳到不同主题/类型，连续 length 天后不重不漏。
 * 步长只由长度决定，不随时间变化，所以同一天刷新多少次都落在同一句。
 */
export function quoteRotationStride(length: number): number {
  if (length <= 1) return 0
  for (let step = Math.max(1, Math.floor(length * 0.38)); step >= 1; step -= 1) {
    if (greatestCommonDivisor(step, length) === 1) return step
  }
  return 1
}

/** 根据本地日期返回内容库下标；相同日期永远返回相同下标，不依赖随机数。 */
export function quoteIndexForDate(
  date: Date,
  length: number = DAILY_QUOTES.length,
): number {
  if (length <= 0) return 0
  const day = localDayNumber(date)
  const stride = quoteRotationStride(length)
  const offset = ((day % length) + length) % length
  return (offset * stride) % length
}

/** 当日句子：同一天内早晚调用结果一致；跨过本地零点后自然换成下一句。 */
export function getDailyQuote(
  now: Date = new Date(),
  quotes: readonly DailyQuote[] = DAILY_QUOTES,
): DailyQuote {
  if (quotes.length === 0) {
    throw new Error('DAILY_QUOTES 不能为空')
  }
  return quotes[quoteIndexForDate(now, quotes.length)]
}

/** 距离下一个本地零点还有多少毫秒（至少为 0），用于首页自动换句。 */
export function msUntilNextLocalMidnight(now: Date = new Date()): number {
  const next = new Date(now.getTime())
  next.setHours(24, 0, 0, 0)
  return Math.max(0, next.getTime() - now.getTime())
}

/** 把收藏日期格式化成「12月20日」；旧数据没有日期时返回空字符串。 */
export function formatQuoteSavedDate(savedDate: string): string {
  const date = dateKeyToLocalDate(savedDate)
  if (!date) return ''
  return `${date.getMonth() + 1}月${date.getDate()}日`
}
