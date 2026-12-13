import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// La URL de la API se puede cambiar con VITE_API_URL (ver .env.example).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    define: {
      'process.env.VITE_API_URL': JSON.stringify(env.VITE_API_URL || 'http://localhost:3001'),
    },
    server: { port: 5173 },
  };
});
