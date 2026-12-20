import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const api = { '/v1': process.env.API_URL || 'http://localhost:8000' };

export default defineConfig({
  plugins: [react()],
  server: { proxy: api },
  preview: { proxy: api },
});
