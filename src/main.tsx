import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/global.css'
import App from '@/ui/App'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

// Offline support and the share target. Skipped in the single-file chat preview.
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && import.meta.env.MODE !== 'preview') {
  navigator.serviceWorker.register('./sw.js').catch(() => undefined)
}
