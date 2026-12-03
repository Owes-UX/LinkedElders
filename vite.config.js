import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' makes the build work on GitHub Pages under /casa_riposo_diffusa/
export default defineConfig({
  plugins: [react()],
  base: './',
})
