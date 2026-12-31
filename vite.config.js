import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// The built-in ?worker bundle has its own copy of every town and Three.js.
// Emit an ES module entry in the page's graph so the browser can reuse them.
// Dev keeps Vite's normal worker URL. The single HTML edition runs in-page.
function sharedSurvey(offline) {
  const id = '\0scenery-url';
  return {
    name: 'shared-scenery',
    apply: 'build',
    enforce: 'pre',
    resolveId(source) {
      if (source === './scenery.worker.js?worker&url') return id;
    },
    load(source) {
      if (source !== id) return;
      if (offline) return 'export default null';
      const entry = this.emitFile({
        type: 'chunk',
        id: fileURLToPath(new URL('./src/world/scenery.worker.js', import.meta.url))
      });
      return 'export default import.meta.ROLLUP_FILE_URL_' + entry;
    }
  };
}

export default defineConfig(({ mode }) => {
  const offline = mode === 'offline';
  return {
    // GitHub Pages serves this under /hanyang_tour/. Keep asset URLs relative.
    base: './',
    plugins: [sharedSurvey(offline), {
      name: 'refresh-paper-kernel',
      apply: 'serve',
      configureServer(server) {
        const path = fileURLToPath(new URL('./native/paper.wasm', import.meta.url));
        server.watcher.add(path);
        server.watcher.on('change', file => {
          if (file === path) void server.restart();
        });
      }
    }],
    define: {
      __PAPER_WASM__: JSON.stringify(readFileSync(new URL('./native/paper.wasm', import.meta.url)).toString('base64'))
    },
    build: {
      modulePreload: offline ? false : { polyfill: false },
      rollupOptions: {
        output: offline ? { inlineDynamicImports: true } : {
          manualChunks(id) {
            if (id.endsWith('/three/build/three.core.js')) return 'three-core';
          }
        }
      }
    }
  };
});
