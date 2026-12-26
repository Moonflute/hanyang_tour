import { defineConfig } from 'vite';

export default defineConfig(({mode})=>({
  // GitHub Pages serves this under /hanyang_tour/. Keep asset URLs relative.
  base:'./',
  build:{
    modulePreload:mode==='offline'?false:{polyfill:false},
    rollupOptions:{
      output:mode==='offline'?{inlineDynamicImports:true}:{
        manualChunks:{three:['three']}
      }
    }
  }
}));
