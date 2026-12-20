import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Heart, Sparkles } from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'
import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { PageTransition } from '@/components/layout/PageTransition'
import { PetChatPanel } from '@/components/pet/PetChatPanel'
import { PetScene } from '@/components/pet/PetScene'
import { DisplayText } from '@/components/ui/display-text'
import { useCompanionConnection } from '@/hooks/useCompanionConnection'
import { usePageTitle } from '@/hooks/usePageTitle'
import { requestPetChat } from '@/lib/ai'
import { getMoodDefinition, moodCssVars, PET_DEFAULT_MOOD } from '@/lib/moods'
import { selectRelevantMemories } from '@/lib/memory'
import { PET_STATE_META } from '@/lib/petBehavior'
import { pickPetGreeting } from '@/lib/petGreeting'
import { pickLatestAnalysis, REST_REWARD_MIN_MS } from '@/lib/petState'
import { cn } from '@/lib/utils'

export function PetSpacePage() {
  usePageTitle('小岛')
  const {
    petState,
    petBehavior,
    memories,
    analyses,
    growth,
    petCompanion,
    playWithBubble,
    enterPetRest,
    leavePetRest,
    claimPetRestReward,
    recordPetChatMessage,
    recordPetGreeting,
    releasePetTemporary,
  } = useSoulpet()
  const { connection, model, refresh } = useCompanionConnection()

  const [chatOpen, setChatOpen] = useState(false)
  const [chatBusy, setChatBusy] = useState(false)
  const [chatError, setChatError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const mountedRef = useRef(true)
  const greetingRef = useRef(false)
  const chatOpenRef = useRef(chatOpen)
  const petBehaviorRef = useRef(petBehavior)
  const latestStateRef = useRef({ petState, memories })
  const recordGreetingRef = useRef(recordPetGreeting)
  const initialPhraseAtRef = useRef(petState.lastPhraseAt)

  useEffect(() => {
    chatOpenRef.current = chatOpen
    petBehaviorRef.current = petBehavior
    latestStateRef.current = { petState, memories }
    recordGreetingRef.current = recordPetGreeting
  }, [chatOpen, petBehavior, petState, memories, recordPetGreeting])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      abortRef.current?.abort()
    }
  }, [])

  // 进入小岛时只主动说一句；若用户先动手互动，就不再覆盖成问候。
  useEffect(() => {
    if (greetingRef.current) return
    const timer = window.setTimeout(() => {
      if (greetingRef.current || chatOpenRef.current) return
      greetingRef.current = true
      const { petState: current, memories: currentMemories } = latestStateRef.current
      if (
        current.lastPhraseAt !== initialPhraseAtRef.current &&
        current.lastPhraseSource !== 'greeting'
      ) {
        return
      }
      const greeting = pickPetGreeting({
        now: new Date(),
        currentMood: current.currentMood,
        resting: current.resting,
        recentEmotion: current.recentEmotion,
        memories: currentMemories,
        lastGreetingId: current.lastGreetingId,
      })
      if (greeting) {
        recordGreetingRef.current({ id: greeting.id, text: greeting.text })
      }
    }, 720)
    return () => window.clearTimeout(timer)
  }, [])

  // 陪它休息满 30 秒后，才把这次休息算作一次真实互动。
  useEffect(() => {
    if (!petState.resting || petState.restRewardClaimed) return
    const started = Date.parse(petState.restStartedAt ?? '')
    const elapsed = Number.isFinite(started) ? Date.now() - started : 0
    const delay = Math.max(0, REST_REWARD_MIN_MS - elapsed) + 120
    const timer = window.setTimeout(() => {
      claimPetRestReward()
    }, delay)
    return () => window.clearTimeout(timer)
  }, [petState.resting, petState.restStartedAt, petState.restRewardClaimed, claimPetRestReward])

  const moodDefinition = getMoodDefinition(petState.currentMood) ?? getMoodDefinition(PET_DEFAULT_MOOD)
  const moodTone = moodDefinition ?? getMoodDefinition(PET_DEFAULT_MOOD)!
  const behaviorLabel = PET_STATE_META[petBehavior.behavior].label
  const energy = Math.round(petState.energy)

  const moments = useMemo(
    () => [
      { label: '摸摸', value: petState.interactions.petting },
      { label: '泡泡', value: petState.interactions.bubble },
      { label: '聊天', value: petState.interactions.chat },
      { label: '休息', value: petState.interactions.rest },
    ],
    [petState.interactions],
  )

  const handleBubble = () => {
    if (petState.resting) leavePetRest()
    playWithBubble()
  }

  const sendChat = async (text: string) => {
    if (chatBusy) return
    const snapshot = petState
    if (snapshot.resting) leavePetRest()
    setChatError(null)

    const history = snapshot.chat.slice(-6).map((message) => ({
      role: message.role,
      content: message.text,
    }))
    const relevantMemories = selectRelevantMemories(memories, text, new Date())
    const analysis = pickLatestAnalysis(analyses)?.record ?? null

    const recorded = recordPetChatMessage({ role: 'user', text })
    if (!recorded.ok) {
      setChatError(recorded.message ?? '消息没能写进本地存储，但棉花糖已经听见了。')
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setChatBusy(true)

    try {
      const result = await requestPetChat({
        message: text,
        mood: snapshot.currentMood,
        analysis,
        memories: relevantMemories,
        history,
        signal: controller.signal,
      })
      if (!mountedRef.current || controller.signal.aborted) return
      if (!result.ok) {
        if (result.aborted) return
        setChatError(result.message)
        if (result.notConfigured) refresh()
        // 只有当前仍是等待回复的 talking 时才撤回；用户中途摸摸它不会被一起打断。
        if (
          petBehaviorRef.current.source === 'chat' &&
          petBehaviorRef.current.behavior === 'talking'
        ) {
          releasePetTemporary()
        }
        return
      }

      const saved = recordPetChatMessage({
        role: 'assistant',
        text: result.data.reply,
        behavior: result.data.behavior,
      })
      if (!saved.ok) {
        setChatError(saved.message ?? '回复已经收到，但没能写入本地存储。')
      }
    } finally {
      if (mountedRef.current && abortRef.current === controller) {
        abortRef.current = null
        setChatBusy(false)
      }
    }
  }

  return (
    <PageTransition className='pet-space-page'>
      <section
        className='pet-space'
        aria-labelledby='pet-space-title'
        style={moodCssVars(moodTone)}
        data-resting={petState.resting}
      >
        <div className='pet-space__stars' aria-hidden='true' />
        <div className='pet-space__horizon' aria-hidden='true' />

        <div className='shell-container pet-space__inner'>
          <header className='pet-space__head'>
            <div className='pet-space__intro'>
              <p className='kicker'>
                棉花糖的小岛 <em>marshmallow&apos;s isle</em>
              </p>
              <h1 className='pet-space__title' id='pet-space-title'>
                <DisplayText text='来小岛，' />
                <br />
                <span>
                  <DisplayText text='和棉花糖待一会儿。' />
                </span>
              </h1>
              <p className='pet-space__lead'>
                它记得你最近的心情，也会认真回应你此刻的靠近。摸摸它、一起玩泡泡、陪它休息，或者只是说一句悄悄话。
              </p>
              <p className='pet-space__behavior' data-behavior={petBehavior.behavior}>
                <Sparkles aria-hidden='true' />
                棉花糖正在{behaviorLabel}
              </p>
            </div>

            <aside className='pet-space__side' aria-label='棉花糖现在的状态'>
              <dl className='pet-space__stats'>
                <div>
                  <dt>
                    <MoodGlyph glyph={moodTone.glyph} />
                    此刻心情
                  </dt>
                  <dd>{petState.currentMood}</dd>
                </div>
                <div>
                  <dt>成长阶段</dt>
                  <dd>
                    Lv.{growth.level}
                    <small> {growth.stageName}</small>
                  </dd>
                </div>
                <div>
                  <dt>
                    <Heart aria-hidden='true' />
                    亲密度
                  </dt>
                  <dd>{petState.intimacy}</dd>
                </div>
                <div>
                  <dt>精力</dt>
                  <dd>
                    {energy}
                    <small> / 100</small>
                  </dd>
                </div>
              </dl>
              <div
                className='pet-space__energy'
                role='progressbar'
                aria-label='棉花糖的精力'
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={energy}
              >
                <i style={{ width: `${Math.min(100, Math.max(0, energy))}%` }} />
              </div>
              <Link to='/growth' className='pet-space__growth-link'>
                看看一起游过的海域
                <ArrowUpRight aria-hidden='true' />
              </Link>
            </aside>
          </header>

          <div className={cn('pet-space__layout', chatOpen && 'is-chat-open')}>
            <PetScene
              behavior={petBehavior.behavior}
              resting={petState.resting}
              phrase={petState.lastPhrase}
              phraseSource={petState.lastPhraseSource}
              chatOpen={chatOpen}
              onPet={petCompanion}
              onBubble={handleBubble}
              onStartRest={enterPetRest}
              onEndRest={leavePetRest}
              onOpenChat={() => setChatOpen(true)}
            />

            {chatOpen ? (
              <PetChatPanel
                messages={petState.chat}
                connection={connection}
                model={model}
                thinking={chatBusy}
                error={chatError}
                onSend={(text) => void sendChat(text)}
                onClose={() => setChatOpen(false)}
                onRefreshConnection={refresh}
              />
            ) : null}
          </div>

          <p className='pet-space__moments'>
            共同经历 · 摸摸 {moments[0].value} 次 · 追过 {moments[1].value} 个泡泡 · 聊天{' '}
            {moments[2].value} 句 · 一起休息 {moments[3].value} 次
          </p>

          <p className='pet-space__foot'>
            棉花糖是住在小岛上的虚拟伙伴。互动、亲密度与聊天记录只保存在这台设备的浏览器里；AI
            回应由服务端代理，不会保存到服务器，也不能替代专业心理咨询。
          </p>
        </div>
      </section>
    </PageTransition>
  )
}
