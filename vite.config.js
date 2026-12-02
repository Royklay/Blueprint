// Import the Vite configuration helper
import { defineConfig } from 'vite'

// Import the React plugin
import react from '@vitejs/plugin-react'

// Import the Tailwind CSS plugin
import tailwindcss from '@tailwindcss/vite'

// Configure the plugins used by our project
export default defineConfig({
  plugins: [
    react(),       // Allows Vite to work with React
    tailwindcss(), // Allows us to use Tailwind CSS
  ],
})