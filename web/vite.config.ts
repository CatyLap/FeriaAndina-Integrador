import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // Todo lo que empieza con /api va a la API (docs/api-contract.md). Así no hay problemas de CORS.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
