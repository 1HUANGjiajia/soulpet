import { SiteHeader } from './components/layout/SiteHeader'
import { MobileDock } from './components/layout/MobileDock'
import { SiteFooter } from './components/layout/SiteFooter'
import { Hero } from './components/hero/Hero'
import { MoodTide } from './components/mood/MoodTide'
import { Correspondence } from './components/journal/Correspondence'
import { GrowthSection } from './components/growth/GrowthSection'
import { CloseIcon } from './components/ui/Icons'
import { useActiveSection } from './hooks/useActiveSection'
import { useSoulpetVault } from './hooks/useSoulpetVault'
import { SECTION_IDS } from './lib/navigation'
import './App.css'

function App() {
  const vault = useSoulpetVault()
  const activeSection = useActiveSection(SECTION_IDS)

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>

      <SiteHeader activeId={activeSection} />

      <main id="main">
        <Hero mood={vault.todayMood} growth={vault.growth} />

        <MoodTide selectedMood={vault.todayMood} onSelect={vault.selectMood} />

        <Correspondence
          entries={vault.entries}
          todayMood={vault.todayMood}
          echoes={vault.echoes}
          diariesReadable={vault.diariesReadable}
          diaryError={vault.diaryError}
          onSave={vault.saveDiary}
          onRecordEcho={vault.recordEcho}
        />

        <GrowthSection growth={vault.growth} />
      </main>

      <SiteFooter />
      <MobileDock activeId={activeSection} />

      {vault.warning ? (
        <div className="storage-banner" role="status">
          <div className="storage-banner__inner">
            <p>
              <strong>小岛想先保护你的旧记录：</strong>
              {vault.warning}
            </p>
            <button
              type="button"
              className="storage-banner__close"
              onClick={vault.dismissWarning}
              aria-label="关闭提示"
            >
              <CloseIcon />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default App

