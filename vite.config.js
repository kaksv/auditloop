import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vite configuration for AuditLoop
// Uses Tailwind CSS v4 with the Vite plugin for optimal builds
export default defineConfig({
  plugins: [react(), tailwindcss()],
})