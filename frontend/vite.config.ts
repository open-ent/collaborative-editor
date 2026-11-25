import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Proxy de dev vers l'ENT local (traefik :8090)
const proxyTarget = { target: 'http://localhost:8090', changeOrigin: false };

export default defineConfig(({ mode }) => ({
  // Servi sous /collaborativeeditor par entcore (vue générée : view/collaborativeeditor-react.html)
  base: mode === 'production' ? '/collaborativeeditor' : '',
  resolve: {
    dedupe: [
      'react',
      'react-dom',
      '@tanstack/react-query',
      'react-i18next',
      'i18next',
      'react-router-dom',
      '@open-ent/client',
      '@open-ent/react',
      '@open-ent/bootstrap',
      '@open-ent/explorer',
    ],
    alias: {
      // Illustrations du socle (écrans vides, erreur), comme dans blog / calendar.
      '@images': resolve(__dirname, 'node_modules/@open-ent/bootstrap/dist/images'),
      '~': resolve(__dirname, 'src'),
    },
  },
  build: {
    assetsDir: 'public',
    chunkSizeWarningLimit: 5000,
    commonjsOptions: { transformMixedEsModules: true },
    rollupOptions: {
      output: {
        // Tout porte une empreinte de contenu, y compris l'entrée (convention calendar / blog / wiki) :
        // la vue est GÉNÉRÉE par Vite (dist/index.html) et copiée dans view/ par build.sh et le CI.
        entryFileNames: 'public/[name]-[hash].js',
        chunkFileNames: 'public/[name]-[hash].js',
        assetFileNames: 'public/[name]-[hash][extname]',
      },
    },
  },
  server: {
    port: 4200,
    fs: { allow: ['../../'] },
    proxy: {
      '/collaborativeeditor': proxyTarget,
      '/explorer': proxyTarget,
      '/pad': proxyTarget,
      '^/(?=assets|theme|locale|i18n|skin)': proxyTarget,
      '^/(?=auth|appregistry|userbook|directory|communication|portal|session|timeline|workspace|infra|conf|applications-list|archive)':
        proxyTarget,
    },
  },
  plugins: [react()],
}));
