import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // Proxy: redireciona chamadas /api para o backend C#
  // Isso evita problemas de CORS durante o desenvolvimento.
  //
  // Quando o frontend faz: axios.post("/api/route/calculate")
  // O Vite intercepta e redireciona para: http://localhost:5062/api/route/calculate
  //
  // Assim o frontend nunca precisa saber a URL real do backend.
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5062',
        changeOrigin: true
      }
    }
  }
})
