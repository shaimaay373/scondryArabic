import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// npm run build        -> نسخة عادية في dist/
// npm run build:single -> ملف HTML واحد في dist-single/ (للعرض)
export default defineConfig(({ mode }) => ({
  base: './', // يشتغل على Netlify أو GitHub Pages
  plugins: [react(), ...(mode === 'artifact' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'artifact' ? 'dist-single' : 'dist' },
}))
