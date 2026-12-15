import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from 'tailwindcss'
import { defineConfig } from 'vite'
import tailwindConfig from './tailwind.config.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  css: {
    postcss: {
      plugins: [tailwindcss(tailwindConfig)],
    },
  },
  server: {
    // In development /api goes to the backend, so the browser sees a single origin (no CORS)
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
