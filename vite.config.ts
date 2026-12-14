import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type {} from 'vite-react-ssg'

const proxy = process.env.FLIMANDO_PHP
  ? { '/send_message.php': process.env.FLIMANDO_PHP }
  : undefined

export default defineConfig({
  plugins: [react()],
  appType: 'mpa',
  server: { proxy },
  preview: { proxy },
  ssgOptions: {
    entry: 'src/main.tsx',
    dirStyle: 'flat',
    formatting: 'none',
    includedRoutes: (paths) =>
      paths.filter(
        (path) =>
          !path.endsWith('.html') && path !== '/index' && path !== 'index' && !path.includes('*'),
      ),
  },
})
