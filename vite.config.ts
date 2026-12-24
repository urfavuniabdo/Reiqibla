import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {defineConfig, loadEnv} from 'vite';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), 'IQIBLA_');
  const apiPort = process.env.IQIBLA_API_PORT || env.IQIBLA_API_PORT || '8103';
  const webPort = Number(process.env.IQIBLA_WEB_PORT || env.IQIBLA_WEB_PORT || 8102);
  const apiTarget = process.env.IQIBLA_API_TARGET || env.IQIBLA_API_TARGET || `http://127.0.0.1:${apiPort}`;
  const proxy = {
    '/api': { target: apiTarget, changeOrigin: true },
    '/uploads': { target: apiTarget, changeOrigin: true },
  };
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/src/assets so root-relative image URLs
      // like "/src/assets/images/..." used in the data files still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(projectRoot, 'dist');
          const srcAssets = path.resolve(projectRoot, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': projectRoot,
      },
    },
    server: {
      port: mode === 'api' ? webPort : 3000,
      strictPort: mode === 'api',
      watch: { ignored: ['**/backend/**', '**/.dotnet-home/**', '**/artifacts/**', '**/server/**'] },
      allowedHosts: true,
      proxy,
    },
    preview: { port: webPort, strictPort: true, proxy },
  };
});
