import { defineConfig } from 'vite';

// GitHub Pages serves the game from /<repo>/, so the deploy job sets BASE_PATH.
// Everywhere else (dev, preview, smoke) it stays at the root.
const base = `/${(process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');

export default defineConfig({
  base,
  plugins: [{
    // Vite rewrites asset URLs in index.html but leaves <a href="/..."> alone.
    name: 'base-path-links',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => html.replace(/(<a\b[^>]*?\shref=")\/(?!\/)([^"]*)/g,
        (all, head, path) => (`/${path}`.startsWith(base) && base !== '/' ? all : head + base + path)),
    },
  }],
});
