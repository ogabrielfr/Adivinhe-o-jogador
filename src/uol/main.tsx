import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './estilo.css'
import { AppUol } from './AppUol'

/** No iframe UOL o host injeta `#app`; na prévia, ele está em uol/index.html. */
const raiz = document.getElementById('app')
if (raiz) {
  createRoot(raiz).render(
    <StrictMode>
      <AppUol />
    </StrictMode>,
  )
}
