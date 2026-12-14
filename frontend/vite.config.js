import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost',
        changeOrigin: true,
        rewrite: (path) =>
          path.replace(
            /^\/api/,
            '/Final Project/FP_5025251210_5025251199_Heymate/backend/api'
          ),
      },
      '/uploads': {
        target: 'http://localhost',
        changeOrigin: true,
        rewrite: (path) =>
          path.replace(
            /^\/uploads/,
            '/Final Project/FP_5025251210_5025251199_Heymate/backend/uploads'
          ),
      },
    },
  },
});