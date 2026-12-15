import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
// Las fuentes vienen instaladas con la app (no se descargan de Google al abrirla)
import '@fontsource-variable/unbounded'
import '@fontsource-variable/instrument-sans'
import './index.css'

// Punto de partida de la app: busca la caja con id "root" en index.html
// y le dice a React que dibuje la app ahí adentro.
const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('No encontré la caja "root" en index.html, así que no puedo mostrar la app.')
}

createRoot(rootElement).render(
  // StrictMode nos avisa de errores comunes mientras programamos (no afecta a los usuarios)
  <StrictMode>
    <App />
  </StrictMode>,
)
