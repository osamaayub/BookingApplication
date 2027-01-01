import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Keep in step with "paths" in tsconfig.json.
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Keeps the variable names already set on Vercel working after the move from Create React App.
  envPrefix: ['VITE_', 'REACT_APP_'],
  server: { port: 3000 }
})
