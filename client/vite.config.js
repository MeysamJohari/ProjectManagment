import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

// loadEnv so VITE_* vars from the ROOT .env (one level up) are available.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '..', '');
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      // `@shared` → repo-root shared module (single source of truth for log/time logic).
      alias: { '@shared': path.resolve(repoRoot, 'shared') },
    },
    define: {
      'import.meta.env.VITE_API_TOKEN': JSON.stringify(env.VITE_API_TOKEN || ''),
      'import.meta.env.VITE_API_URL': JSON.stringify(env.VITE_API_URL || ''),
    },
    server: {
      port: 5173,
      strictPort: true,
      open: true,
      // Allow Vite to serve the shared module that lives outside client/.
      fs: { allow: [repoRoot] },
      proxy: {
        '/api': {
          target: env.VITE_API_URL || 'http://localhost:4001',
          changeOrigin: true,
        },
      },
    },
  };
});
