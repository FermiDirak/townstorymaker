import react from '@vitejs/plugin-react';
import { defineConfig } from 'electron-vite';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

const WEB_FIRST_EXTENSIONS = [
  '.web.tsx', '.web.ts', '.web.jsx', '.web.js',
  '.tsx', '.ts', '.jsx', '.mjs', '.js', '.json',
];

const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: tsmaker:",
  "font-src 'self' data:",
  'media-src blob:',
  'connect-src tsmaker: data: blob:',
  // The sound encoder runs in one of these.
  'worker-src blob:',
].join('; ');

const contentSecurityPolicy: Plugin = {
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [{
    tag: 'meta',
    attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
    injectTo: 'head-prepend',
  }],
};

export default defineConfig(({ mode }) => ({
  main: {
    build: {
      rollupOptions: {
        input: { index: resolve(__dirname, 'src/main/index.ts'), tsmaker: resolve(__dirname, '../cli/src/index.ts') },
        moduleTypes: { '.md': 'text' },
      },
    },
  },
  preload: {
    build: { rollupOptions: { output: { format: 'cjs', entryFileNames: '[name].cjs' } } },
  },
  renderer: {
    plugins: [react(), contentSecurityPolicy],
    define: { __DEV__: JSON.stringify(mode === 'development') },
    server: { fs: { allow: [resolve(__dirname, '..')] } },
    resolve: {
      alias: [{ find: /^react-native$/, replacement: 'react-native-web' }],
      extensions: WEB_FIRST_EXTENSIONS,
    },
  },
}));
