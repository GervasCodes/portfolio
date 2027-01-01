import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { visualizer } from 'rollup-plugin-visualizer';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backendUrl = env.VITE_API_URL || 'http://localhost:5222';

  // `--mode admin` builds the admin console (admin/) into dist/admin/, served at /admin.
  const isAdmin = mode === 'admin';

  return {
    ...(isAdmin && { root: 'admin', base: '/admin/', envDir: __dirname }),
    plugins: [
      react(),
      // Opt-in bundle composition report: run `ANALYZE=true npm run build`
      // to get frontend/stats.html (outside dist/, so it's never part of
      // what actually gets deployed) showing chunk sizes. Off by default
      // so ordinary builds/deploys don't spend time generating it.
      env.ANALYZE === 'true' && visualizer({
        filename: 'stats.html',
        gzipSize: true,
        brotliSize: true,
        open: false,
      }),
    ].filter(Boolean),
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      // Dev-only API proxy: mirrors the old next.config.js rewrites() so
      // /api/* calls made against the dev server reach the backend without
      // CORS preflight issues. In production the app calls VITE_API_URL
      // directly (see src/services/api.js), so this is a no-op there.
      proxy: {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: isAdmin ? path.resolve(__dirname, 'dist/admin') : 'dist',
      emptyOutDir: true,
      rollupOptions: {
        output: {
          // Split heavy, infrequently-changing vendor libs into their own
          // chunks. They're pulled in by different routes (charts only on
          // Skills/admin pages, markdown only on the blog), so on top of
          // route-level lazy-loading this keeps any single chunk well
          // under the 500kB warning threshold and lets browsers cache
          // each vendor bundle independently of app code changes.
          manualChunks: isAdmin ? undefined : {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-motion': ['framer-motion'],
            'vendor-markdown': ['react-markdown', 'remark-gfm'],
          },
        },
      },
    },
  };
});
