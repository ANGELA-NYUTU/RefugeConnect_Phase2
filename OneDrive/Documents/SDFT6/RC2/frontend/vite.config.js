import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// vitest config will be provided in the exported defineConfig object

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 8000,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
})