import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // React core — changes rarely, cache a long time
          'vendor-react': ['react', 'react-dom'],

          // Router — separate from React so nav changes don't bust react cache
          'vendor-router': ['react-router-dom'],

          // MUI core components — largest single dependency
          'vendor-mui': [
            '@mui/material',
            '@mui/system',
            '@mui/utils',
            '@emotion/react',
            '@emotion/styled',
          ],

          // MUI icons — can be large, keep separate
          'vendor-mui-icons': ['@mui/icons-material'],

          // State management — RTK + RTK Query
          'vendor-redux': [
            '@reduxjs/toolkit',
            'react-redux',
          ],

          // Form + validation
          'vendor-forms': ['react-hook-form', 'zod', '@hookform/resolvers'],

          // HTTP + utilities
          'vendor-utils': ['axios', 'react-toastify'],
        },
      },
    },
  },
})

