import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/orbit-crypto/',
  plugins: [react()],
  server: {
    proxy: {
      '/api/cg': {
        target: 'https://api.coingecko.com',
        changeOrigin: true,
        timeout: 20000,
        rewrite: (path) => path.replace(/^\/api\/cg/, '/api/v3'),
      },
      '/api/okx': {
        target: 'https://www.okx.com',
        changeOrigin: true,
        timeout: 20000,
        rewrite: (path) => path.replace(/^\/api\/okx/, ''),
      },
      '/api/binance': {
        target: 'https://data-api.binance.vision',
        changeOrigin: true,
        timeout: 20000,
        rewrite: (path) => path.replace(/^\/api\/binance/, ''),
      },
    },
  },
})
