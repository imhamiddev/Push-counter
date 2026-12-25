import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  build: { target: 'es2022' },
  server: { fs: { deny: ['.env', '.env.*', '**/.git/**', '**/data/**', '*.{crt,pem}'] } },
})
