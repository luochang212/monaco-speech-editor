import { isZh } from './i18n.js';
import { state } from './state.js';

function source() {
  const text = state.myEditor.getValue();
  return state.myEditor.getModel().getLanguageId() === 'javascript'
    ? '<script>' + text.replace(/<\/script/gi, '<\\/script') + '</script>'
    : text;
}

// Keep the preview in an opaque origin. Read its rendered text only on request.
function bridge() {
  const send = (type, text) =>
    window.parent.postMessage({ type, text: text.slice(0, 100000) }, '*');
  for (const method of ['log', 'info', 'warn', 'error']) {
    const original = console[method].bind(console);
    console[method] = (...args) => {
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
let pending;
export function readResult(callback) {
  if (
    document.getElementById('console-bar').classList.contains('only-log') ||
    !document.getElementById('result-iframe').srcdoc
  ) {
    callback('');
    return;
  }
  pending = callback;
  document
    .getElementById('result-iframe')
    .contentWindow.postMessage('read', '*');
}
window.addEventListener('message', event => {
  if (
    event.source !== document.getElementById('result-iframe').contentWindow ||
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
    if (logger && logger.textContent.length < 100000)
      logger.append(text.slice(0, 100000) + '\n');
  }
});

function workerHost(code) {
  const send = text =>
    window.parent.postMessage({ type: 'log', text: String(text) }, '*');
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
  worker.onerror = e => send(e.message);
  window.onpagehide = () => {
    worker.terminate();
    window.URL.revokeObjectURL(url);
  };
}
const el = id => document.getElementById(id);
let timer;
function stop() {
  window.clearTimeout(timer);
  pending = null;
  const old = el('result-iframe');
  const frame = old.cloneNode(false);
  frame.removeAttribute('srcdoc');
  old.replaceWith(frame);
  el('stop-run').hidden = true;
  el('run-status').textContent = isZh() ? '已停止' : 'Stopped';
}
export function consoleInit() {
  el('stop-run').onclick = stop;
  const syncLog = () => {
    getIframeDocument('log-iframe').documentElement.style.colorScheme =
      document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  };
  el('night-mode-input').addEventListener('click', syncLog);
  el('log-iframe').onload = syncLog;
  syncLog();
}
function show(open) {
  state.consoleToggle = open ? 's' : 'h';
  document.body.classList.toggle('output-open', open);
  el('open-console-input').checked = open;
  el('console-button').setAttribute('aria-expanded', String(open));
}
export function hideConsole() {
  show(state.consoleToggle !== 's');
}
export function run() {
  show(true);
  stop();
  const lang = state.myEditor.getModel().getLanguageId();
  const selected = el('runtime').value;
  const worker = selected === 'worker';
  const doc = getIframeDocument('log-iframe');
  const logger = doc.createElement('pre');
  logger.id = 'logger';
  logger.style.cssText =
    'white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.7 Menlo,Consolas,monospace;margin:8px';
  doc.body.replaceChildren(logger);
  const supported = lang === 'javascript' || (!worker && lang === 'html');
  el('console-bar').classList.toggle('only-log', worker || !supported);
  if (!supported) {
    el('run-status').textContent = worker
      ? isZh()
        ? 'Worker 仅支持 JavaScript'
        : 'JavaScript only'
      : isZh()
        ? '仅支持 HTML 和 JavaScript'
        : 'HTML and JavaScript only';
    logger.textContent = el('run-status').textContent;
    return;
  }
  const frame = el('result-iframe');
  frame.sandbox.add('allow-scripts');
  el('stop-run').hidden = false;
  const name = state.fileArray[state.findActiveEditor() - 1].fileName;
  el('run-status').textContent =
    name +
    ' · ' +
    (worker ? 'Worker' : lang === 'html' ? 'HTML' : 'JavaScript');
  if (worker) {
    const code = JSON.stringify(state.myEditor.getValue()).replaceAll(
      '<',
      '\\u003c'
    );
    frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; worker-src blob:"><script>(${workerHost.toString()})(${code})</script>`;
    timer = window.setTimeout(() => {
      stop();
      el('run-status').textContent = isZh()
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
function openPreview(features) {
  const win = window.open('', '_blank', features);
  if (!win) return;
  win.opener = null;
  const frame = win.document.createElement('iframe');
  frame.title = 'HTML preview';
  frame.style.cssText =
    'position:fixed;inset:0;border:0;width:100%;height:100%';
  frame.sandbox.add('allow-scripts');
  frame.srcdoc = source();
  win.document.body.append(frame);
}
export function openInNewWindow() {
  openPreview('popup,width=780,height=400');
}
export function openInNewTab() {
  openPreview();
}

export function getIframeDocument(iframe_id) {
  var iframe = document.getElementById(iframe_id);
  var doc = iframe.contentWindow.document;
  return doc;
}
