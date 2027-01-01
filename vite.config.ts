import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  plugins: [react()],
  define: { __BUILD_YEAR__: new Date().getFullYear() },
  build: {
    outDir: 'dist', 
    emptyOutDir: true 
  }
});
