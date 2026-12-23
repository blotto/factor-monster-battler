import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const basePath = process.env.VITE_BASE_PATH?.trim() || '/';

export default defineConfig({
  base: basePath,
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false,
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts'],
  },
});
