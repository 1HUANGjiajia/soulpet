import { describe, expect, it } from 'vitest'
import { MOODS } from './moods'
import { createTideReply } from './tideReply'

const NOW = new Date('2026-12-19T14:00:00+08:00')

describe('createTideReply', () => {
  it('为五种潮色都生成一封完整、稳定的本地回信', () => {
    for (const mood of MOODS) {
      const reply = createTideReply({
        content: '今天路过海边，风很轻。',
        mood: mood.id,
        now: NOW,
      })

      expect(reply.mood).toBe(mood.id)
      expect(reply.paragraphs).toHaveLength(2)
      expect(reply.paragraphs.every((paragraph) => paragraph.length > 0)).toBe(true)
      expect(reply.closing.length).toBeGreaterThan(0)
      expect(reply.signature).toContain('棉花糖')
      expect(reply.createdAt).toBe(NOW.toISOString())
    }
  })

  it('相同的信与时间得到相同的回信', () => {
    const input = { content: '今天终于把拖了很久的事做完了。', mood: '开心' as const, now: NOW }
    expect(createTideReply(input)).toEqual(createTideReply(input))
  })

  it('会从信里认出具体的线索，而不是只按潮色套模板', () => {
    const work = createTideReply({
      content: '今天又加班到很晚。',
      mood: '疲惫',
      now: NOW,
    })
    const rain = createTideReply({
      content: '窗外下雨了，雨声很轻。',
      mood: '平静',
      now: NOW,
    })

    expect(work.paragraphs[1]).toContain('工作之外')
    expect(rain.paragraphs[1]).toContain('雨声很轻')
  })

  it('遇到危机表达时优先给出真实求助方向', () => {
    const reply = createTideReply({
      content: '我最近真的不想活了。',
      mood: '低落',
      now: NOW,
    })

    expect(reply.paragraphs[1]).toContain('紧急服务')
    expect(reply.closing).toContain('安全')
  })

  it('空内容也不会抛错', () => {
    const reply = createTideReply({ content: '   ', mood: '平静', now: NOW })
    expect(reply.paragraphs).toHaveLength(2)
  })
})
