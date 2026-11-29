import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { preventZoom } from './utils/noZoom'
import { unlockAudio } from './utils/sound'

preventZoom()

// Le son ne peut démarrer qu'après un geste de l'utilisateur (iPhone)
for (const type of ['pointerdown', 'touchend', 'click', 'keydown']) {
  document.addEventListener(type, unlockAudio, { passive: true })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
