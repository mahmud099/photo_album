import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // the build also works from a sub-folder (GitHub Pages etc.)
  esbuild: { jsx: 'automatic' },
});
