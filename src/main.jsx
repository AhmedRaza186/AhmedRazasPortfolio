import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/index.css'
import App from './App.jsx'
import { savedPersona } from './context/PersonaContext'
import { warmDeveloper } from './utils/warmUp'

if (window.location.pathname === '/' && savedPersona() === 'developer') {
  import('./pages/Home').catch(() => {})
  warmDeveloper()
}

// The prerendered head tags are for crawlers that don't run JS. Once React runs,
// react-helmet renders its own set, so drop the static ones to avoid duplicates.
document.querySelectorAll('head [data-rh]').forEach((n) => n.remove());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
