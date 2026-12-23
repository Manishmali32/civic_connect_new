import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Where the Spring Boot backend runs during development.
  const backend = env.VITE_DEV_BACKEND_URL || 'http://localhost:8080'

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // Proxying keeps the browser on a single origin in dev, so the session
      // cookie and the CSRF cookie work without any cross-site cookie setup.
      proxy: {
        '/api': { target: backend, changeOrigin: false },
        '/uploads': { target: backend, changeOrigin: false },
      },
    },
  }
})
