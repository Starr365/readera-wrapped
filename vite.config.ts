import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath } from 'node:url'

// "preview" mode builds one self-contained HTML file for the chat preview link.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwindcss(), mode === 'preview' && viteSingleFile()].filter(Boolean),
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { outDir: mode === 'preview' ? 'dist-preview' : 'dist', target: 'es2022' },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
}))
