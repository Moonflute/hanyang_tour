import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

export default defineConfig(({mode})=>({
  // GitHub Pages serves this under /hanyang_tour/. Keep asset URLs relative.
  base:'./',
  define: {
    __PAPER_WASM__: JSON.stringify(readFileSync(new URL('./native/paper.wasm', import.meta.url)).toString('base64'))
  },
  build:{
    modulePreload:mode==='offline'?false:{polyfill:false},
    rollupOptions:{
      output:mode==='offline'?{inlineDynamicImports:true}:{
        manualChunks:{three:['three']}
      }
    }
  }
}));
