import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'shared',
      filename: 'remoteEntry.js',
      exposes: {
        './index': './src/index.ts',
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
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
    modulePreload: false,
    lib: {
      entry: './src/index.ts',
      name: 'shared',
      fileName: 'index',
      formats: ['es']
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react-router-dom', '@auth0/auth0-react'],
    }
  },
});