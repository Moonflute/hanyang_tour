import { WebGLRenderer } from 'three';

// Only download the GL implementation after a usable WebGL 2 probe.
export function createRenderer(canvas, context) {
  const renderer = new WebGLRenderer({ canvas, context, antialias: false, alpha: false });
  renderer.setClearColor(0xffffff, 0);
  return renderer;
}
