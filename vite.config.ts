import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE_PATH is set in CI by actions/configure-pages (e.g. /Trello-Mock/)
// For local dev, defaults to /
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/',
});
