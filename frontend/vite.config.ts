import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
    // Dev only: same-origin /api like nginx does in Docker
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
  plugins: [react(), basicSsl()],
  build: {
    // PDF/Word export libraries are big but only loaded with the (lazy) Agenda page
    chunkSizeWarningLimit: 1000,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
