import { typescript } from 'monaco-editor';
import { byId } from './dom.ts';
import { isZh } from './i18n.ts';
import { useUI, currentEditor, activeFile } from './state.ts';

// Keep the preview in an opaque origin. Read its rendered text only on request.
function bridge() {
  const send = (type: string, text: string) =>
    window.parent.postMessage({ type, text: text.slice(0, 100000) }, '*');
  for (const method of ['log', 'info', 'warn', 'error'] as const) {
    const original = console[method].bind(console);
    console[method] = (...args: unknown[]) => {
      original(...args);
      send(
        'log',
        args
          .map(value => {
            try {
              return typeof value === 'object'
                ? JSON.stringify(value)
                : String(value);
            } catch {
              return '[object]';
            }
          })
          .join(' ')
      );
    };
  }
  window.addEventListener('error', e => send('log', e.message || 'Error'));
  window.addEventListener('unhandledrejection', e =>
    send('log', String(e.reason))
  );
  window.addEventListener('message', e => {
    if (e.source === window.parent && e.data === 'read')
      send('result', document.body?.innerText || '');
  });
}
let pending: ((text: string) => void) | null;
export function readResult(callback: (text: string) => void) {
  if (
    useUI.getState().logOnly ||
    !byId<HTMLIFrameElement>('result-iframe').srcdoc
  ) {
    callback('');
    return;
  }
  pending = callback;
  byId<HTMLIFrameElement>('result-iframe').contentWindow!.postMessage(
    'read',
    '*'
  );
}
window.addEventListener('message', event => {
  if (
    event.source !== byId<HTMLIFrameElement>('result-iframe').contentWindow ||
    typeof event.data?.text !== 'string'
  )
    return;
  const { type, text } = event.data;
  if (type === 'result' && pending) {
    const callback = pending;
    pending = null;
    callback(text);
  } else if (type === 'log') {
    const logger = getIframeDocument('log-iframe').getElementById('logger');
    if (logger) {
      const remaining = 100000 - logger.textContent.length;
      if (remaining > 0) logger.append((text + '\n').slice(0, remaining));
    }
  }
});

function workerHost(code: string) {
  const send = (text: string) =>
    window.parent.postMessage(
      { type: 'log', text: String(text).slice(0, 100000) },
      '*'
    );
  const prelude = `
 for(const key of ['log','error','warn','info']){
 console[key]=(...values)=>postMessage(values.map(x=>{
 try{return typeof x==='object'?JSON.stringify(x):String(x)}
 catch{return '[object]'}
 }).join(' '))
 }
 self.addEventListener('unhandledrejection',e=>console.error(e.reason))
 `;
  const url = window.URL.createObjectURL(
    new window.Blob([prelude, code], { type: 'text/javascript' })
  );
  const worker = new window.Worker(url);
  worker.onmessage = e => send(e.data);
  worker.onerror = e =>
    send(
      e.message +
        ' (line ' +
        Math.max(1, e.lineno - prelude.split('\n').length + 1) +
        ')'
    );
  window.onpagehide = () => {
    worker.terminate();
    window.URL.revokeObjectURL(url);
  };
}

let timer: number;
function stop() {
  window.clearTimeout(timer);
  pending = null;
  const old = byId<HTMLIFrameElement>('result-iframe');
  const frame = old.cloneNode(false) as HTMLIFrameElement;
  frame.removeAttribute('srcdoc');
  old.replaceWith(frame);
  byId<HTMLButtonElement>('stop-run').hidden = true;
  byId('run-status').textContent = isZh() ? '已停止' : 'Stopped';
}
export function consoleInit() {
  // Give each buffer its own scope in Monaco's shared TypeScript program.
  const defaults = typescript.typescriptDefaults;
  const options = {
    ...defaults.getCompilerOptions(),
    module: typescript.ModuleKind.ESNext,
    moduleDetection: 3 // ModuleDetectionKind.Force is absent from Monaco's typings.
  };
  defaults.setCompilerOptions(options);
  byId<HTMLButtonElement>('stop-run').onclick = stop;
  const syncLog = () => {
    getIframeDocument('log-iframe').documentElement.style.colorScheme =
      document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  };
  byId<HTMLInputElement>('night-mode-input').addEventListener('click', syncLog);
  byId<HTMLIFrameElement>('log-iframe').onload = syncLog;
  syncLog();
}
function show(open: boolean) {
  useUI.setState({ outputOpen: open });
  document.body.classList.toggle('output-open', open);
}
export function hideConsole() {
  show(!useUI.getState().outputOpen);
}
export async function run() {
  show(true);
  stop();
  const model = currentEditor().getModel()!;
  const lang = model.getLanguageId();
  const script = lang === 'javascript' || lang === 'typescript';
  const runtime = useUI.getState().runtime;
  const worker = runtime === 'worker' || (runtime === 'auto' && script);
  const doc = getIframeDocument('log-iframe');
  const logger = doc.createElement('pre');
  logger.id = 'logger';
  logger.style.cssText =
    'white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.7 Menlo,Consolas,monospace;margin:8px';
  logger.style.fontSize = useUI.getState().fontSize + 'px';
  doc.body.replaceChildren(logger);
  const supported = script || (!worker && lang === 'html');
  useUI.setState({ logOnly: worker || !supported });
  if (!supported) {
    byId('run-status').textContent = worker
      ? isZh()
        ? 'Worker 仅支持 JavaScript 和 TypeScript'
        : 'JavaScript / TypeScript only'
      : isZh()
        ? '仅支持 HTML、JavaScript 和 TypeScript'
        : 'HTML, JavaScript and TypeScript only';
    logger.textContent = byId('run-status').textContent;
    return;
  }
  const frame = byId<HTMLIFrameElement>('result-iframe');
  frame.sandbox.add('allow-scripts');
  byId<HTMLButtonElement>('stop-run').hidden = false;
  const name = activeFile().fileName;
  const status = byId('run-status');
  let source = model.getValue();
  if (lang === 'typescript') {
    status.textContent = isZh()
      ? '正在编译 TypeScript'
      : 'Compiling TypeScript';
    const version = model.getVersionId();
    try {
      const getWorker = await typescript.getTypeScriptWorker();
      const compiler = await getWorker(model.uri);
      const file = model.uri.toString();
      const [syntax, types, output] = await Promise.all([
        compiler.getSyntacticDiagnostics(file),
        compiler.getSemanticDiagnostics(file),
        compiler.getEmitOutput(file)
      ]);
      if (!frame.isConnected) return;
      if (
        model !== currentEditor().getModel() ||
        model.getVersionId() !== version ||
        model.getLanguageId() !== lang
      ) {
        stop();
        return;
      }
      const errors = [...syntax, ...types].filter(d => d.category === 1);
      if (errors.length) {
        throw new Error(
          errors
            .map(d => {
              const pos = model.getPositionAt(d.start ?? 0);
              const message =
                typeof d.messageText === 'string'
                  ? d.messageText
                  : d.messageText.messageText;
              return `(${pos.lineNumber},${pos.column}) TS${d.code}: ${message}`;
            })
            .join('\n')
        );
      }
      const js = output.outputFiles.find(f => f.name.endsWith('.js'));
      if (!js)
        throw new Error(isZh() ? '未生成 JavaScript' : 'No JavaScript emitted');
      // Both runtimes execute classic scripts. Remove the emitted scope marker.
      source = js.text.replace(/(?:^|\n)export \{\};\s*$/, '');
    } catch (error) {
      if (!frame.isConnected) return;
      stop();
      useUI.setState({ logOnly: true });
      status.textContent = isZh() ? '编译失败' : 'Compilation failed';
      logger.textContent = String(error);
      return;
    }
  }
  status.textContent =
    name + ' · ' + (worker ? 'Worker' : lang === 'html' ? 'HTML' : 'Browser');
  if (worker) {
    const code = JSON.stringify(source).replaceAll('<', '\\u003c');
    frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; worker-src blob:"><script>(${workerHost.toString()})(${code})</script>`;
    timer = window.setTimeout(() => {
      stop();
      byId('run-status').textContent = isZh()
        ? '已达到 10 秒时限'
        : '10 second limit';
    }, 10000);
    return;
  }
  const text = script
    ? '<body><script>' +
      source.replace(/<\/script/gi, '<\\/script') +
      '</script>'
    : source;
  const doctype = text.match(/^\s*<!doctype[^>]*>/i)?.[0] || '';
  frame.srcdoc =
    doctype +
    '<script>(' +
    bridge.toString() +
    ')()</script>' +
    text.slice(doctype.length);
}
export function clearLogs() {
  getIframeDocument('log-iframe').getElementById('logger')?.replaceChildren();
}
export function getIframeDocument(iframe_id: string) {
  var iframe = byId<HTMLIFrameElement>(iframe_id);
  var doc = iframe.contentWindow!.document;
  return doc;
}
