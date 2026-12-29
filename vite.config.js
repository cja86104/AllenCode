import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { vercelPreview } from './tools/prerender/vercelPreview.mjs';

export default defineConfig({
  // vercelPreview: `vite preview` answers like Vercel for the prebuilt pages (Phase 9, vercel.json).
  plugins: [react(), vercelPreview()],
  build: {
    rollupOptions: {
      output: {
        // GSAP and Lenis in one named chunk, shared by the code field and the Code World, so each has a
        // stable budget line (Code World W1.3). Neither is loaded before first paint.
        manualChunks(id) {
          // Both journeys read these choices. Keep the 3D fork independent of the Studio home bundle.
          if (id.endsWith('/src/door/doors.js')) return 'door-choices';
          if (/node_modules\/(gsap|lenis)\//.test(id)) return 'vendor-scroll';
          if (/\/src\/world\/(gateways|journeyProgress)\.js$/.test(id)) return 'world-gateways';
          if (id.endsWith('/src/world/places.js')) return 'world-places';
          if (id.endsWith('/src/world/city.js')) return 'business-city';
          if (id.endsWith('/src/world/aircraft.js')) return 'aircraft';
          if (id.endsWith('/src/world/terrain.js')) return 'world-terrain';
          return undefined;
        },
      },
    },
  },
  // The year a prebuilt page's footer shows until it hydrates (src/ssr/buildYear.js); the same value in
  // the browser bundle and the server bundle, so the two agree.
  define: {
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
});
