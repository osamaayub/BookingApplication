import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Keeps the variable names already set on Vercel working after the move from Create React App.
  envPrefix: ['VITE_', 'REACT_APP_'],
  server: { port: 3000 }
})
