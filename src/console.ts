import { byId } from './dom.ts';
import { isZh } from './i18n.ts';
import { useUI, currentEditor, activeFile } from './state.ts';

function source() {
  const text = currentEditor().getValue();
  return currentEditor().getModel()!.getLanguageId() === 'javascript'
    ? '<script>' + text.replace(/<\/script/gi, '<\\/script') + '</script>'
    : text;
}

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
export function run() {
  show(true);
  stop();
  const lang = currentEditor().getModel()!.getLanguageId();
  const runtime = useUI.getState().runtime;
  const worker =
    runtime === 'worker' || (runtime === 'auto' && lang === 'javascript');
  const doc = getIframeDocument('log-iframe');
  const logger = doc.createElement('pre');
  logger.id = 'logger';
  logger.style.cssText =
    'white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.7 Menlo,Consolas,monospace;margin:8px';
  doc.body.replaceChildren(logger);
  const supported = lang === 'javascript' || (!worker && lang === 'html');
  useUI.setState({ logOnly: worker || !supported });
  if (!supported) {
    byId('run-status').textContent = worker
      ? isZh()
        ? 'Worker 仅支持 JavaScript'
        : 'JavaScript only'
      : isZh()
        ? '仅支持 HTML 和 JavaScript'
        : 'HTML and JavaScript only';
    logger.textContent = byId('run-status').textContent;
    return;
  }
  const frame = byId<HTMLIFrameElement>('result-iframe');
  frame.sandbox.add('allow-scripts');
  byId<HTMLButtonElement>('stop-run').hidden = false;
  const name = activeFile().fileName;
  byId('run-status').textContent =
    name +
    ' · ' +
    (worker ? 'Worker' : lang === 'html' ? 'HTML' : 'JavaScript');
  if (worker) {
    const code = JSON.stringify(currentEditor().getValue()).replaceAll(
      '<',
      '\\u003c'
    );
    frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; worker-src blob:"><script>(${workerHost.toString()})(${code})</script>`;
    timer = window.setTimeout(() => {
      stop();
      byId('run-status').textContent = isZh()
        ? '已达到 10 秒时限'
        : '10 second limit';
    }, 10000);
    return;
  }
  const text = source();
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
