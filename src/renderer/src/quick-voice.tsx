import React from 'react'
import ReactDOM from 'react-dom/client'
import { QuickVoiceApp } from './features/reminders/QuickVoiceApp'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <QuickVoiceApp />
  </React.StrictMode>
)
