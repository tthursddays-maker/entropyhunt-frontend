import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import { MissionConfigProvider } from './state/missionConfig'
import './styles/theme.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element not found')
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <MissionConfigProvider>
        <App />
      </MissionConfigProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
