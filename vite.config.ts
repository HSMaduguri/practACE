import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import * as esbuild from 'esbuild';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

function fastEsbuildProductionPlugin(): Plugin {
  const mainEntry = path.resolve(__dirname, 'src/main.tsx');
  return {
    name: 'fast-esbuild-production-bundle',
    apply: 'build',
    enforce: 'pre',
    load(id) {
      const cleanId = id.split('?')[0];
      if (cleanId === mainEntry || cleanId.endsWith('/src/main.tsx')) {
        return `import 'katex/dist/katex.min.css';\nimport './index.css';\n`;
      }
      return null;
    },
    async closeBundle() {
      if (process.env.VITE_SKIP_INLINE_ESBUILD === '1') {
        return;
      }
      await esbuild.build({
        entryPoints: { 'app-main': mainEntry },
        bundle: true,
        splitting: true,
        write: true,
        outdir: path.resolve(__dirname, 'dist/assets'),
        entryNames: '[name]',
        chunkNames: 'chunks/[name]-[hash]',
        publicPath: '/assets/',
        format: 'esm',
        target: 'es2020',
        jsx: 'automatic',
        minify: true,
        legalComments: 'none',
        define: {
          'process.env.NODE_ENV': '"production"',
          'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || ''),
          'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || ''),
        },
        alias: {
          '@': path.resolve(__dirname, '.'),
        },
        loader: {
          '.css': 'empty',
        },
      });
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        if (!html.includes('/assets/app-main.js')) {
          return html.replace(
            '</body>',
            '  <script type="module" crossorigin src="/assets/app-main.js"></script>\n  </body>',
          );
        }
        return html;
      },
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      fastEsbuildProductionPlugin(),
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',
        includeAssets: [
          'icon.svg',
          'icon-maskable.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'practACE — CA & CMA Study Workspace',
          short_name: 'practACE',
          description:
            'Offline-ready study workspace, MCQ practice arena, flashcards, question bank, and revision planner for CA & CMA aspirants.',
          theme_color: '#051424',
          background_color: '#051424',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          categories: ['education', 'productivity'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 12 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//, /^\/assets\/.*\.pdf$/i],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 15,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\/assets\/.*\.(?:js|css)$/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'practace-app-chunks',
                expiration: {
                  maxEntries: 80,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\/api\/question-bank.*/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'practace-question-bank-api',
                networkTimeoutSeconds: 4,
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 14,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR and Vite WebSocket server are disabled in AI Studio preview iframe to prevent flickering and WebSocket connection errors.
      hmr: false as const,
      ws: false as const,
      watch: null,
    },
    optimizeDeps: {
      holdUntilCrawlEnd: false,
    },
    build: {
      reportCompressedSize: false,
      chunkSizeWarningLimit: 5000,
      sourcemap: false,
    },
  };
});

