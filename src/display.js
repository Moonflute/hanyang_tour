// Select a drawing surface before allocating the full desktop textures.
// The original #view remains the input surface, even after a driver reset.
import { PaperRenderer } from './paper-renderer.js';

export async function openDisplay(canvas, forcePaper = false) {
  const display = { canvas, gpu: null, limit: 2048, slow: false, failed: false };
  if (forcePaper) return display;
  try {
    // In reduced-motion mode the street can stay still indefinitely. WebKit
    // may discard that one frame after compositing or an orientation change.
    const preserveDrawingBuffer = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const gl =
      canvas.getContext('webgl2', {
        powerPreference: 'high-performance',
        antialias: false,
        preserveDrawingBuffer
      }) || canvas.getContext('webgl2', { preserveDrawingBuffer });
    if (!gl || gl.isContextLost()) return display;
    const limit = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    if (!(limit >= 2048)) return display;
    display.limit = Math.min(4096, limit);
    // A rejected module request takes the same Canvas path as a blocked context.
    const { createRenderer } = await import('./webgl.js');
    if (gl.isContextLost()) return display;
    const renderer = createRenderer(canvas, gl);
    display.gpu = renderer;
    renderer.debug.onShaderError = (context, program) => {
      display.failed = true;
      console.warn('WebGL shader link failed', context.getProgramInfoLog(program));
    };
    canvas.addEventListener('webglcontextlost', (event) => {
      if (!display.gpu) return;
      event.preventDefault();
      display.failed = true;
      display.refresh?.();
    });
    // Some privacy settings deliberately hide this optional extension.
    try {
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      display.slow =
        !!info && /SwiftShader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    } catch {}
  } catch (error) {
    console.warn('WebGL initialization failed', error);
    display.gpu = null;
  }
  return display;
}

export function usePaper(display, art) {
  const canvas = display.canvas;
  // A canvas can only have a single type of rendering context in its lifetime.
  let ctx = display.gpu ? null : canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    const backing = document.createElement('canvas');
    backing.id = 'paperView';
    backing.setAttribute('aria-hidden', 'true');
    ctx = backing.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D unavailable');
    canvas.before(backing);
    canvas.style.opacity = '0';
    canvas.width = canvas.height = 1;
  }
  if (display.gpu) {
    try {
      display.gpu.dispose();
    } catch {}
    display.gpu = null;
  }
  display.failed = false;
  canvas.dataset.renderer = 'paper';
  const paper = new PaperRenderer(ctx, art);
  // Switching to Canvas is permanent. Its pixel sheets now own the image data.
  art.releaseSources?.();
  return paper;
}
