import React from 'react'
import ReactDOM from 'react-dom/client'
import { QuickTextApp } from './features/reminders/QuickTextApp'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <QuickTextApp />
  </React.StrictMode>
)
