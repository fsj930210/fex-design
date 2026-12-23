// Vite 的 `?inline` 后缀把编译后的 CSS 作为字符串导出（不注入 document）。
declare module '*.css?inline' {
  const css: string
  export default css
}
