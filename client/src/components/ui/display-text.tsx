import type { ReactNode } from 'react'

const PUNCTUATION = new Set(['，', '。', '？', '！', '、', '：', '；'])
// 「回」在 ZCOOL XiaoWei 中是实心方块；「己」该字体未收录，会回退成细体无衬线字。
const SERIF_FIX = new Set(['回', '己'])

/**
 * 标题字体 ZCOOL XiaoWei 的全角标点自带较宽的右侧留白，「回」字字形异常，
 * 「己」字缺失。这里把标点收紧，并让这两个字改用思源宋体，
 * 保证大字号标题的呼吸感与完整性。
 */
export function DisplayText({ text }: { text: string }) {
  const nodes: ReactNode[] = Array.from(text).map((char, index) => {
    if (SERIF_FIX.has(char)) {
      return (
        <span key={index} className='glyph-fix'>
          {char}
        </span>
      )
    }
    if (PUNCTUATION.has(char)) {
      return (
        <span key={index} className='punct'>
          {char}
        </span>
      )
    }
    return char
  })

  return <>{nodes}</>
}
