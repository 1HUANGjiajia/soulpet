import { useState } from 'react'
import { motion } from 'motion/react'
import type { MoodId } from '../../types'
import type { ActionResult } from '../../hooks/useSoulpetVault'
import { MOODS, moodCssVars } from '../../lib/moods'
import { SectionIntro } from '../ui/SectionIntro'
import { SparkleIcon } from '../ui/Icons'
import { Reveal } from '../ui/Reveal'
import { MoodGlyph } from './MoodGlyph'
import './mood.css'

interface MoodTideProps {
  selectedMood: MoodId | null
  onSelect: (mood: MoodId) => ActionResult
}

export function MoodTide({ selectedMood, onSelect }: MoodTideProps) {
  const [error, setError] = useState<string | null>(null)

  const handleSelect = (mood: MoodId) => {
    setError(null)
    const result = onSelect(mood)
    if (!result.ok) setError(result.message)
  }

  return (
    <section className="mood-tide" id="mood" aria-labelledby="mood-title">
      <span className="mood-tide__watermark" aria-hidden="true">
        tide
      </span>

      <div className="container mood-tide__inner">
        <Reveal>
          <SectionIntro
            titleId="mood-title"
            index="01"
            kicker="Today's tide"
            title={
              <>
                此刻，心里是什么<span className="accent-coral">天气</span>？
              </>
            }
            note={
              <>
                没有对错，只有真实的你。选一枚最接近的，
                <strong>棉花糖会跟着你换一种神情</strong>；今天的选择会留在这台设备里。
              </>
            }
          />
        </Reveal>

        <div className="mood-tide__orbs" role="group" aria-label="选择今日心情">
          {MOODS.map((mood) => {
            const selected = selectedMood === mood.id
            return (
              <button
                key={mood.id}
                type="button"
                className={`mood-orb${selected ? ' is-selected' : ''}`}
                data-mood={mood.id}
                style={moodCssVars(mood)}
                onClick={() => handleSelect(mood.id)}
                aria-pressed={selected}
              >
                <span className="mood-orb__visual">
                  <span className="mood-orb__orbit" aria-hidden="true" />
                  {selected ? (
                    <motion.span
                      className="mood-orb__halo"
                      layoutId="mood-selected-halo"
                      transition={{ type: 'spring', stiffness: 250, damping: 28 }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="mood-orb__stone">
                    <span className="mood-orb__gloss" aria-hidden="true" />
                    <MoodGlyph glyph={mood.glyph} />
                  </span>
                  {selected ? (
                    <span className="mood-orb__mark" aria-hidden="true">
                      <SparkleIcon />
                    </span>
                  ) : null}
                </span>
                <span className="mood-orb__label">{mood.id}</span>
                <span className="mood-orb__en">{mood.en}</span>
              </button>
            )
          })}
        </div>

        <div className="mood-tide__foot">
          <p
            className={`mood-tide__state${selectedMood ? ' is-selected' : ''}`}
            aria-live="polite"
          >
            <SparkleIcon />
            {selectedMood
              ? `今天的潮汐：${selectedMood}。想换一种，也可以随时点别的。`
              : '还没有落笔。不着急，先在这里停一会儿。'}
          </p>
        </div>

        {error ? (
          <p className="mood-tide__error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  )
}
