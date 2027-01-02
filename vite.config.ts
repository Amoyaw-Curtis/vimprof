import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/vimprof/' : '/',
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'lezer-vendor',
              test: /node_modules\/@lezer\//,
            },
            {
              name: 'codemirror-lang',
              test: /node_modules\/@codemirror\/lang-/,
            },
            {
              name: 'codemirror-core',
              test: /node_modules\/(@codemirror\/|@replit\/codemirror-vim)/,
            },
            {
              name: 'react-vendor',
              test: /node_modules\/(react|react-dom|lucide-react)/,
            },
          ],
        },
      },
    },
  },
}))
