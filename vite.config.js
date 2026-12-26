import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages serves project sites below /<repository>/.
  // Keep URLs relative so the same build works under any path.
  base: './',
  build: {
    modulePreload: false,
    chunkSizeWarningLimit: 600
  }
});
