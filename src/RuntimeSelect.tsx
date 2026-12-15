import { Picker } from './Picker.tsx';
import { WandSparkles, AppWindow, Braces } from 'lucide-react';
import { useUI } from './state.ts';
import { isZh } from './i18n.ts';
export function RuntimeSelect({ settings = false }: { settings?: boolean }) {
  const runtime = useUI(s => s.runtime);
  const zh = isZh();
  return (
    <Picker
      id={settings ? 'runtime-setting' : 'runtime'}
      label={zh ? '运行环境' : 'Runtime'}
      value={runtime}
      options={[
        { value: 'auto', label: zh ? '自动' : 'Auto', icon: WandSparkles },
        { value: 'page', label: zh ? '浏览器' : 'Browser', icon: AppWindow },
        { value: 'worker', label: 'JS Worker', icon: Braces }
      ]}
      onChange={value =>
        useUI.setState({
          runtime:
            value === 'worker' ? 'worker' : value === 'page' ? 'page' : 'auto'
        })
      }
    />
  );
}
export function RuntimeDescription() {
  const runtime = useUI(s => s.runtime);
  const zh = isZh();
  return (
    <p id="runtime-description">
      {runtime === 'auto'
        ? zh
          ? 'HTML 在网页中预览，JavaScript 和 TypeScript 在独立线程中运行，限时 10 秒。需要 DOM 时请选择浏览器。'
          : 'HTML opens in preview. JavaScript and TypeScript run in a worker for up to 10 seconds. Choose Browser for DOM access.'
        : runtime === 'worker'
          ? zh
            ? '在独立线程中运行 JavaScript 和 TypeScript，无网页 DOM，10 秒后自动停止。'
            : 'Runs JavaScript or TypeScript without a DOM. Stops after 10 seconds.'
          : zh
            ? '在隔离的网页中运行 HTML、JavaScript 或 TypeScript，可操作 DOM。'
            : 'Runs HTML, JavaScript or TypeScript with a DOM in a sandboxed page.'}
    </p>
  );
}
