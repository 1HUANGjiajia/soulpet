import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { SoulpetProvider } from '@/app/SoulpetProvider'
import { LevelUpOverlay } from '@/components/growth/LevelUpOverlay'
import { MobileDock } from '@/components/layout/MobileDock'
import { ScrollToTop } from '@/components/layout/ScrollToTop'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { StorageNotice } from '@/components/layout/StorageNotice'
import { GrowthPage } from '@/pages/GrowthPage'
import { HistoryPage } from '@/pages/HistoryPage'
import { HomePage } from '@/pages/HomePage'
import { JournalPage } from '@/pages/JournalPage'
import { MemoryPage } from '@/pages/MemoryPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export default function App() {
  return (
    <BrowserRouter>
      <SoulpetProvider>
        <ScrollToTop />
        <div className='app-shell'>
          <a href='#main' className='skip-link'>
            跳到主要内容
          </a>
          <SiteHeader />
          <main id='main' className='app-main' tabIndex={-1}>
            <Routes>
              <Route path='/' element={<HomePage />} />
              <Route path='/journal' element={<JournalPage />} />
              <Route path='/history' element={<HistoryPage />} />
              <Route path='/growth' element={<GrowthPage />} />
              <Route path='/memories' element={<MemoryPage />} />
              <Route path='*' element={<NotFoundPage />} />
            </Routes>
          </main>
          <SiteFooter />
          <MobileDock />
          <LevelUpOverlay />
          <StorageNotice />
        </div>
      </SoulpetProvider>
    </BrowserRouter>
  )
}
