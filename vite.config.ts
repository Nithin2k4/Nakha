import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  root: 'src',
  publicDir: '../public',
  build: {
    emptyOutDir: true,
    outDir: '../dist',
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./src/index.html', import.meta.url)),
        shipping: fileURLToPath(new URL('./src/shipping.html', import.meta.url)),
        collection: fileURLToPath(new URL('./src/collection.html', import.meta.url)),
        product: fileURLToPath(new URL('./src/product.html', import.meta.url)),
      },
    },
  },
})
