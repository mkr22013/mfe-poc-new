import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'claimsMfe',
      filename: 'remoteEntry.js',
      exposes: {
        './mount': './src/mfeEntry.tsx',
      },
      shared: {
        'react': {
          // singleton: true,
          requiredVersion: '18.3.1',
          strictVersion: false,
          eager: true,
        },
        'react-dom': {
          // singleton: true,
          requiredVersion: '18.3.1',
          strictVersion: false,
          eager: true,
        },
        'react-router-dom': {
          singleton: true,
          requiredVersion: '6.22.0',
          strictVersion: false,
        },
        '@auth0/auth0-react': {
          singleton: true,
          requiredVersion: '2.2.4',
          strictVersion: false,
        },
      },
    }),
  ],
  server: {
    port: 3002,
    cors: true,
    strictPort: true,
  },
  preview: {
    port: 3002,
    cors: true,
    strictPort: true,
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
    modulePreload: false,
  },
});
