import { sources } from './register.js';

export function citations(ids) {
  return [...new Set(ids)]
    .filter((k) => Object.hasOwn(sources, k))
    .map((k) => {
      const [name, url] = sources[k];
      return `<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`;
    })
    .join(' ');
}
