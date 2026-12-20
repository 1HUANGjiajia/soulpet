import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '@fontsource-variable/manrope'
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import '@fontsource-variable/noto-serif-sc'
import '@fontsource/zcool-xiaowei/400.css'
import './styles/index.css'
import './styles/scene.css'
import './styles/site.css'
import './styles/home.css'
import './styles/pages.css'
import './styles/care.css'
import './styles/pet.css'
import './styles/pet-space.css'
import './styles/tide-flow.css'
import './styles/tide-archive.css'
import './styles/tide-dashboard.css'
import './styles/tide-growth.css'
import './styles/daily-quote.css'
import './styles/mood-music.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
