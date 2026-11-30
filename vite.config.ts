import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

/**
 * Public URL the site is served from. Used for canonical, Open Graph, sitemap and JSON-LD.
 * Override at build time: SITE_URL=https://example.com/ npm run build
 */
const SITE_URL = (process.env.SITE_URL ?? 'https://atreshsoma.github.io/Portfolio/').replace(/\/?$/, '/')

function siteUrl(): Plugin {
  return {
    name: 'site-url',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL),
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE_URL}</loc><changefreq>monthly</changefreq><priority>1.0</priority></url>\n</urlset>\n`,
      })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n` })
    },
  }
}

export default defineConfig({
  // Relative base works on GitHub Pages project sites, user sites and any static host.
  base: './',
  plugins: [react(), tailwindcss(), siteUrl()],
  build: {
    target: 'es2022',
    cssMinify: true,
    // three.js is reached only through a dynamic import, and Motion's feature bundle through
    // LazyMotion, so both split into their own async chunks without manual chunking.
    chunkSizeWarningLimit: 600,
  },
})
