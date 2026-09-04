import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Репозиторий не корневой: GitHub Pages отдаёт сайт по адресу
  // https://<пользователь>.github.io/unit-economics-game/
  base: '/unit-economics-game/',
  plugins: [react(), tailwindcss()],
})
