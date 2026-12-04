import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
  ],
  server: {
    host: '127.0.0.1',
    port: 5174,
    allowedHosts: ['landlord.ciaonest.com', 'localhost', '127.0.0.1'],
  },
  preview: {
    host: '127.0.0.1',
    port: 5174,
    allowedHosts: ['landlord.ciaonest.com', 'localhost', '127.0.0.1'],
  },
  resolve: {
    alias: {
      'lucide-react': path.resolve(__dirname, 'node_modules/lucide-react'),
      'framer-motion': path.resolve(__dirname, 'node_modules/framer-motion'),
      react: path.resolve(__dirname, 'node_modules/react'),
      'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
    },
  },
})
