import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  PenLine,
  Sparkles,
  Sprout,
  Sun,
} from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'
import { GardenIslandScene } from '@/components/art/GardenIslandScene'
import { MoodPicker } from '@/components/mood/MoodPicker'
import { Button } from '@/components/ui/button'
import { PageTransition } from '@/components/layout/PageTransition'
import { usePageTitle } from '@/hooks/usePageTitle'
import { formatEntryDate } from '@/lib/date'
import {
  PET_DEFAULT_MOOD,
  PET_NO_MOOD_CAPTION,
  getMoodDefinition,
} from '@/lib/moods'

export function HomePage() {
  usePageTitle()
  const { todayMood, growth, entries } = useSoulpet()
  const moodDefinition = getMoodDefinition(todayMood)
  const petMood = todayMood ?? PET_DEFAULT_MOOD
  const caption = moodDefinition?.caption ?? PET_NO_MOOD_CAPTION
  const latestEntry = entries[0] ?? null

  return (
    <PageTransition className='home-page'>
      <section className='home-hero' aria-labelledby='home-title'>
        <div className='home-hero__sun' aria-hidden='true' />
        <div className='home-hero__mist home-hero__mist--one' aria-hidden='true' />
        <div className='home-hero__mist home-hero__mist--two' aria-hidden='true' />

        <div className='shell-container home-hero__inner'>
          <div className='home-copy'>
            <p className='eyebrow'>A FLOATING GARDEN FOR YOUR FEELINGS</p>

            <h1 className='display-title home-title' id='home-title'>
              今天的心情，
              <br />
              <span>会在岛上开花。</span>
            </h1>

            <p className='script home-script'>a softer place to land</p>

            <p className='home-lead'>
              一座漂浮在云海上的小岛，一只会听你说话的云鹿。把今天的心事写下来，交给潮汐保管；等风回来时，会带回一封温柔的信。
            </p>

            <div className='home-actions'>
              <Button asChild size='lg'>
                <Link to='/journal'>
                  <PenLine aria-hidden='true' />
                  写一封信
                </Link>
              </Button>
              <Button asChild variant='outline' size='lg'>
                <Link to='/history'>
                  翻阅来信
                  <ArrowRight aria-hidden='true' />
                </Link>
              </Button>
            </div>

            <MoodPicker variant='hero' title='此刻的心，像什么？' />
          </div>

          <div className='home-visual'>
            <GardenIslandScene
              className='home-hero__scene'
              mood={petMood}
              level={growth.level}
            />

            <div className='pet-plate'>
              <span className='pet-plate__seal' aria-hidden='true'>
                <Sun />
              </span>
              <div className='pet-plate__copy'>
                <p className='pet-plate__name'>
                  棉花糖 <span>岛屿信使</span>
                </p>
                <p className='pet-plate__whisper' aria-live='polite'>
                  “{caption}”
                </p>
              </div>
              <div className='pet-plate__growth'>
                <div className='pet-plate__growth-top'>
                  <span>
                    Lv.{growth.level} · {growth.stageName}
                  </span>
                  <span>
                    {growth.xpInLevel} / {growth.xpPerLevel}
                  </span>
                </div>
                <div
                  className='pet-plate__meter'
                  role='progressbar'
                  aria-label='棉花糖的成长值'
                  aria-valuemin={0}
                  aria-valuemax={growth.xpPerLevel}
                  aria-valuenow={growth.xpInLevel}
                >
                  <i style={{ width: `${growth.progress * 100}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className='home-cue' aria-hidden='true'>
          <span>往下走，看看这座岛</span>
          <ArrowDown />
        </div>
      </section>

      <section className='home-doors' aria-labelledby='home-doors-title'>
        <div className='shell-container'>
          <div className='home-doors__head'>
            <div>
              <p className='eyebrow'>THREE DOORS ON THE ISLAND</p>
              <h2 className='display-title home-doors__title' id='home-doors-title'>
                岛上的三扇门
              </h2>
            </div>
            <p className='script home-doors__script'>where would you like to go?</p>
          </div>

          <div className='home-doors__grid'>
            <Link to='/journal' className='home-door'>
              <span className='home-door__no' aria-hidden='true'>
                02
              </span>
              <span className='home-door__icon' aria-hidden='true'>
                <PenLine />
              </span>
              <span className='home-door__eyebrow eyebrow'>LETTERS · 日记</span>
              <h3 className='home-door__name'>写一封给今天的信</h3>
              <span className='home-door__desc'>
                今天的天气、没有说完的话、一个突然想起的瞬间，都可以先放在信纸上。
              </span>
              <span className='home-door__meta'>
                {entries.length > 0 ? `已经收好 ${entries.length} 封信` : '第一封信还在等你'}
              </span>
              <ArrowUpRight className='home-door__arrow' aria-hidden='true' />
            </Link>

            <Link to='/history' className='home-door'>
              <span className='home-door__no' aria-hidden='true'>
                03
              </span>
              <span className='home-door__icon' aria-hidden='true'>
                <Sparkles />
              </span>
              <span className='home-door__eyebrow eyebrow'>ARCHIVE · 历史</span>
              <h3 className='home-door__name'>翻阅被潮水收好的信</h3>
              <span className='home-door__desc'>
                回头看看那些日子，你认真写下的每一行字，都有被好好收在这里。
              </span>
              <span className='home-door__meta'>
                {latestEntry
                  ? `最近一封 · ${formatEntryDate(latestEntry.date)}`
                  : '还没有来信'}
              </span>
              <ArrowUpRight className='home-door__arrow' aria-hidden='true' />
            </Link>

            <Link to='/growth' className='home-door'>
              <span className='home-door__no' aria-hidden='true'>
                04
              </span>
              <span className='home-door__icon' aria-hidden='true'>
                <Sprout />
              </span>
              <span className='home-door__eyebrow eyebrow'>GARDEN · 成长</span>
              <h3 className='home-door__name'>看看一起长出的春天</h3>
              <span className='home-door__desc'>
                每一次诚实的记录，都在悄悄长大。去看看棉花糖的鹿角，又开了几朵花。
              </span>
              <span className='home-door__meta'>
                Lv.{growth.level} · {growth.stageName}
              </span>
              <ArrowUpRight className='home-door__arrow' aria-hidden='true' />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  )
}
