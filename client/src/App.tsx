import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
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
import { PetSpacePage } from '@/pages/PetSpacePage'

function AppFrame() {
  const { pathname } = useLocation()
  // 首页是四步「潮汐来信」沉浸流程，只留流程内的唯一主动作，不叠放站点头尾导航。
  const isTideFlow = pathname === '/'

  return (
    <>
      <ScrollToTop />
      <div className={isTideFlow ? 'app-shell app-shell--flow' : 'app-shell'}>
        <a href='#main' className='skip-link'>
          跳到主要内容
        </a>
        {isTideFlow ? null : <SiteHeader />}
        <main
          id='main'
          className={isTideFlow ? 'app-main app-main--flow' : 'app-main'}
          tabIndex={-1}
        >
          <Routes>
            <Route path='/' element={<HomePage />} />
            <Route path='/journal' element={<JournalPage />} />
            <Route path='/history' element={<HistoryPage />} />
            <Route path='/growth' element={<GrowthPage />} />
            <Route path='/pet-space' element={<PetSpacePage />} />
            <Route path='/memories' element={<MemoryPage />} />
            <Route path='*' element={<NotFoundPage />} />
          </Routes>
        </main>
        {isTideFlow ? null : <SiteFooter />}
        {isTideFlow ? null : <MobileDock />}
        {isTideFlow ? null : <LevelUpOverlay />}
        <StorageNotice />
      </div>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <SoulpetProvider>
        <AppFrame />
      </SoulpetProvider>
    </BrowserRouter>
  )
}
