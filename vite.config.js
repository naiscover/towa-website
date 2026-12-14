import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // GitHub Pages serves the site from https://naiscover.github.io/towa-website/
  base: command === 'build' ? '/towa-website/' : '/',
}))
