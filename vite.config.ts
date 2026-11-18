import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base: './' => chemins relatifs, compatible avec n'importe quel dépôt *.github.io/<repo>/
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
