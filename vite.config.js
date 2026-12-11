import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves this project beneath the repository path.
  base: '/SUNDAYKALE-DIGITAL-INVITATION/',
});
