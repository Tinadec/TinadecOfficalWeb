import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'
import path from 'node:path'

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [vue(), tailwindcss(), cloudflare()],
  resolve: {
    alias: [
      { find: '@denv/denv-theme', replacement: path.resolve(__dirname, 'vendor/denv-theme/src') },
      { find: '@', replacement: path.resolve(__dirname, './src') },
    ],
    dedupe: ['vue'],
  },
  server: {
    port: 5190,
  },
})
