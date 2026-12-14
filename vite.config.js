import react from '@vitejs/plugin-react';
import { historyApi } from './history.mjs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// monaco-editor 0.56+ 重构了 exports 入口 (microsoft/monaco-editor#5155),
// rolldown 对其 exports 通配符的匹配有缺陷 (vitejs/vite#21426):
// worker 子路径会被解析成不存在的重复路径 esm/vs/esm/vs/...。
// 下面把 worker 与 CSS 的导入说明符映射到包内真实文件, 绕过 exports 解析。
// 用 RegExp 前缀匹配, 以保留 ?worker 查询后缀。
// 待上游修复后可删除这些别名, 恢复默认解析。
const monacoRoot = fileURLToPath(
  new URL('./node_modules/monaco-editor', import.meta.url)
);

const monacoAliases = [
  'esm/vs/editor/editor.worker',
  'esm/vs/language/json/json.worker',
  'esm/vs/language/css/css.worker',
  'esm/vs/language/html/html.worker',
  'esm/vs/language/typescript/ts.worker',
  'min/vs/editor/editor.main.css'
].map(subpath => ({
  find: new RegExp(`^monaco-editor/${subpath.replaceAll('.', '\\.')}`),
  replacement: `${monacoRoot}/${subpath}`
}));

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'history',
      configureServer: historyApi,
      configurePreviewServer: historyApi
    }
  ],
  base: './',
  resolve: {
    alias: monacoAliases
  },
  // monaco 的 ?worker 依赖经预打包后会丢失 default 导出 (worker 包装器未生效),
  // 排除后由 vite 的 worker 插件按原始模块处理, dev 与 build 行为一致。
  optimizeDeps: {
    exclude: ['monaco-editor']
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('monaco-editor')) return 'monaco';
        }
      }
    }
  }
});
