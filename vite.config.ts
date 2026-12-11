import { copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * GitHub Pages has no server-side routing: a path it does not find gets 404.html, which then
 * redirects into the app. For the fixed routes we write a real copy of index.html at each path,
 * so those pages open directly with status 200. Dynamic routes (/news/:slug, /f/:slug, …) still
 * go through 404.html.
 */
const STATIC_ROUTES = [
  'about', 'news', 'events', 'activities', 'contact', 'f/membership',
  'admin', 'admin/login', 'admin/news', 'admin/events', 'admin/activities', 'admin/forms',
  'admin/messages', 'admin/team', 'admin/partners', 'admin/settings', 'admin/log', 'admin/account',
]
function staticRoutes(): Plugin {
  let outDir = 'dist'
  return {
    name: 'static-route-pages',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir },
    closeBundle() {
      for (const r of STATIC_ROUTES) {
        mkdirSync(join(outDir, r), { recursive: true })
        copyFileSync(join(outDir, 'index.html'), join(outDir, r, 'index.html'))
      }
    },
  }
}

// On GitHub Pages the site is served under /<repo>/ ; set VITE_BASE in CI.
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss(), staticRoutes()],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@tiptap') || id.includes('prosemirror')) return 'editor'
            if (id.includes('recharts') || id.includes('d3-')) return 'charts'
            if (id.includes('@supabase')) return 'supabase'
            if (id.includes('framer-motion') || id.includes('motion-dom')) return 'motion'
          }
        },
      },
    },
  },
})
