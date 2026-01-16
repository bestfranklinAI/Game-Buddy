import { createRoot } from 'react-dom/client'
import './index.css'
import './i18n'
import App from './App.tsx'
import { registerSW } from 'virtual:pwa-register'

// Register service worker for PWA offline support
registerSW({ 
  immediate: true,
  onRegistered() {
    console.log('Service Worker registered')
  },
  onRegisterError(error: Error) {
    console.error('Service Worker registration error', error)
  }
})

createRoot(document.getElementById('root')!).render(
  <App />,
)
