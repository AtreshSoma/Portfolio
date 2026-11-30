import { renderToString } from 'react-dom/server'
import App from './App'

/** Build-time prerender: the full page HTML, hydrated on the client by main.tsx. */
export function render(): string {
  return renderToString(<App />)
}
