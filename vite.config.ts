import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const page = (name: string) => fileURLToPath(new URL(name, import.meta.url));

export default defineConfig({
  // GitHub Pages serves the site under the repository's name. The deploy workflow passes it in.
  base: process.env.BASE_PATH ?? '/CONFERENCE/',
  plugins: [react()],
  build: { rollupOptions: { input: { main: page('index.html'), callback: page('callback.html') } } },
});
