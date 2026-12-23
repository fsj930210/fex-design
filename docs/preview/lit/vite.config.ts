import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  // 标准装饰器（@customElement / @property accessor）在 esnext 目标下不会被
  // esbuild 转译，降级到 es2022 由 esbuild 输出等价的运行时代码。
  esbuild: { target: 'es2022' },
  build: { target: 'es2022' },
})
