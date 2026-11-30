import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

// Two pages: the Rocket site lives in public/rocket (static, served at "/" via vercel.json),
// BigBrain Island is the Vite app at /island/.
export default defineConfig({
  build: {
    rollupOptions: {
      input: { island: fileURLToPath(new URL('./island/index.html', import.meta.url)) },
    },
  },
});
