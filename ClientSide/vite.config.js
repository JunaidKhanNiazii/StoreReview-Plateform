import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  define: {
    'import.meta.env.VITE_USE_MOCK': JSON.stringify('false'),
    'import.meta.env.VITE_API_URL': JSON.stringify(
      mode === 'production' ? 'https://api.yourdomain.com/api' : 'http://localhost:5000/api'
    ),
  },
}))