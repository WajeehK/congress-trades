import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Builds the glass controls into web/static/glass/ (fixed names; index.html and sw.js add ?v=__BUILD__,
// the hash of web/ stamped by pipeline/export_static.py, so a refresh never mixes old and new files).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  base: './',
  build: {
    outDir: '../web/static/glass',
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: path.resolve(__dirname, 'src/main.tsx'),
      output: { format: 'es', entryFileNames: 'glass.js', chunkFileNames: 'glass-[name].js', assetFileNames: 'glass[extname]', inlineDynamicImports: true },
    },
  },
})
