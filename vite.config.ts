import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relative paths so the built bundle works when loaded via file:// from
  // Electron (or any other offline host).
  base: './',
  server: {
    port: 5173,
    open: true,
  },
})
