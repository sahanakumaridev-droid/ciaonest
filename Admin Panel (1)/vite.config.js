import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
  ],
  server: {
    host: '127.0.0.1',
    port: 5173,
    allowedHosts: ['admin.ciaonest.com', 'localhost', '127.0.0.1'],
  },
  preview: {
    host: '127.0.0.1',
    port: 5173,
    allowedHosts: ['admin.ciaonest.com', 'localhost', '127.0.0.1'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('recharts')) return 'recharts';
            if (id.includes('@tanstack')) return 'tanstack';
            if (id.includes('react-dom') || id.includes('react-router')) return 'react-vendor';
          }
        },
      },
    },
  },
})
