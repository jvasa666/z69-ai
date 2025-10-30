import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    headers: {
      'Content-Security-Policy': [
        "default-src 'self'",
        "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https:",
        "font-src 'self' data:",
        "connect-src 'self' https://generativelanguage.googleapis.com",
        "frame-src 'none'",
        "object-src 'none'"
      ].join('; ')
    }
  },
  build: {
    target: ['chrome107', 'firefox104'],
    outDir: 'dist',
    assetsDir: 'assets',
    assetsInlineLimit: 4096,
    cssCodeSplit: true,
    cssTarget: 'chrome107',
    cssMinify: 'esbuild',
    minify: 'esbuild',
    sourcemap: 'hidden',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
        },
      },
    },
    chunkSizeWarningLimit: 600,
    manifest: true,
    emptyOutDir: true,
    copyPublicDir: true,
    reportCompressedSize: true,
    modulePreload: { polyfill: true },
  }
})