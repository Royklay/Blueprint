import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],

  // Use the port assigned by Vercel when running locally.
  server: {
    port: process.env.PORT
      ? Number(process.env.PORT)
      : 5173,
  },
})