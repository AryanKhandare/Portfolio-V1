import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  resolve: {
    alias: {
      three: fileURLToPath(new URL('./node_modules/three', import.meta.url)),
    },
    dedupe: ['three']
  },
  assetsInclude: ['**/*.glb'],
  build: {
    modulePreload: {
      resolveDependencies: (_filename, deps) =>
        deps.filter(
          (dep) =>
            !dep.includes('vendor-three') &&
            !dep.includes('Lanyard') &&
            !dep.includes('react-spline') &&
            !dep.includes('runtime-') &&
            !dep.includes('lottie_light_canvas')
        ),
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          const nId = id.replace(/\\/g, '/');
          if (!nId.includes('/node_modules/')) return;
          if (
            nId.includes('/node_modules/react/') ||
            nId.includes('/node_modules/react-dom/') ||
            nId.includes('/node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }
          if (nId.includes('/node_modules/three/') || nId.includes('/node_modules/@react-three/fiber/')) {
            return 'vendor-three';
          }
          if (
            nId.includes('/node_modules/framer-motion/') ||
            nId.includes('/node_modules/motion-dom/') ||
            nId.includes('/node_modules/motion-utils/')
          ) {
            return 'vendor-motion';
          }
          if (nId.includes('/node_modules/gsap/') || nId.includes('/node_modules/@gsap/')) {
            return 'vendor-gsap';
          }
          if (nId.includes('/node_modules/@supabase/')) {
            return 'vendor-supabase';
          }
        },
      },
    },
  },
})
