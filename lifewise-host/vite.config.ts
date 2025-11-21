import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'lifewise-host',
      remotes: {
        shared: 'http://localhost:3003/assets/remoteEntry.js',
        benefitsMfe: 'http://localhost:3001/assets/remoteEntry.js',
        claimsMfe: 'http://localhost:3002/assets/remoteEntry.js',
      },
      shared: {
        // 'react': {
        //   singleton: true,
        //   requiredVersion: '18.3.1',
        //   strictVersion: false,
        //   eager: true,
        // },
        // 'react-dom': {
        //   singleton: true,
        //   requiredVersion: '18.3.1',
        //   strictVersion: false,
        //   eager: true,
        // },
        'react-router-dom': {
         // singleton: true,
          requiredVersion: '6.22.0',
          //strictVersion: false,
        },
        '@auth0/auth0-react': {
          //singleton: true,
          requiredVersion: '2.2.4',
         // strictVersion: false,
        },
      },
    }),
  ],
  server: {
    port: 6005,
    cors: true,
  },
  preview: {
    port: 6005,
    cors: true,
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
  },
});
