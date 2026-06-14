import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// createRoot: monta a aplicação React no elemento #root do index.html
// StrictMode: ativa verificações extras em desenvolvimento (detecta bugs)
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
