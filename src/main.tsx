import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { App } from './App.tsx';
import { byId } from './dom.ts';
import { initHistory } from './history.ts';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';

import * as monaco from 'monaco-editor';
import 'monaco-editor/min/vs/editor/editor.main.css';

self.MonacoEnvironment = {
  getWorker: function (_workerId, label) {
    switch (label) {
      case 'json':
        return new jsonWorker();
      case 'css':
      case 'scss':
      case 'less':
        return new cssWorker();
      case 'html':
      case 'handlebars':
      case 'razor':
        return new htmlWorker();
      case 'typescript':
      case 'javascript':
        return new tsWorker();
      default:
        return new editorWorker();
    }
  }
};

import { t, isZh } from './i18n.ts';
import { easySpeak } from './speech.ts';
import { initViewport } from './responsive.ts';
import { initWorkspace } from './workspace.ts';
import { readResult, getIframeDocument, consoleInit } from './console.ts';
import { initSpotlight } from './spotlight.ts';
import { initLinearIndex } from './linear-index.ts';
import { initKeyboard } from './keyboard.ts';
import { initVoiceCue, initSidebarNav, initChrome } from './ui.ts';
import { initRouter } from './router.ts';

flushSync(() => createRoot(byId('root')).render(<App />));

byId<HTMLInputElement>('night-mode-input').addEventListener(
  'click',
  function () {
    if (byId<HTMLInputElement>('night-mode-input').checked == true) {
      monaco.editor.setTheme('vs-dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      monaco.editor.setTheme('myTheme');
      document.documentElement.removeAttribute('data-theme');
    }
  }
);
for (const [id, other] of [
  ['result', 'log'],
  ['log', 'result']
]) {
  byId(id + '-area-input').onclick = () => {
    byId<HTMLInputElement>(other + '-area-input').checked = false;
  };
}
byId<HTMLButtonElement>('audio-tutorial').addEventListener(
  'click',
  function () {
    var val =
      "Welcome to Monaco Speech Editor! If you want to stop this audio, please press control, alt, and S, in windows system, or press control, option and S, on mac system. Monaco Speech Editor is an online code editor for visually impaired people. It provides several built-in functions to make it easy to read, edit and compile code. If you want to explore these features, please press control, option, and I, to open linear index.  Linear index is a feature list. When you open linear index,  please press arrow, up, or arrow down key to select the feature. Once a feature is selected, It will tell you the feature name and hotkey automatically. If you want to explore the setting of Monaco speech editor, please press control, option, and space to open spotlight. Spotlight is a list of setting. When you open spotlight, you can press arrow, up, or arrow down key to select different setting, press arrow left or arrow right key to toggle the switch. Considering that the spotlight won't tell you the status of a setting automatically when you toggle the switch. My advice is to open the voice cue. If you want to open voice cue, please open spotlight first, then press arrow left or arrow right key. If you want to quit spotlight or linear index, please press any key except direction keys. This is the end of the quick start, please enjoy yourself!";
    easySpeak(val);
  }
);
byId<HTMLButtonElement>('speak-console-result').addEventListener(
  'click',
  function () {
    readResult(text =>
      easySpeak(text || (isZh() ? '网页区为空' : 'Console result is empty'))
    );
  }
);
byId<HTMLButtonElement>('speak-console-log').addEventListener(
  'click',
  function () {
    var doc = getIframeDocument('log-iframe');
    var logger = doc.getElementById('logger');
    if (logger == null) {
      easySpeak('console log is empty');
    } else {
      easySpeak(logger.innerText);
    }
  }
);
// ── 初始化子模块（事件监听器） ──
initSpotlight();
initLinearIndex();
initKeyboard();
initVoiceCue();
initSidebarNav();
initHistory();

consoleInit();

// ── i18n：如果是中文，替换 UI 文本 ──
if (isZh()) {
  document.querySelectorAll('.nav-title, #line-number label').forEach(el => {
    for (const n of el.childNodes)
      if (n.nodeType === 3 && n.textContent?.trim())
        n.textContent = t(n.textContent.trim());
  });
  document.querySelectorAll('*').forEach(function (el) {
    // 只处理叶子节点（无子元素的文本节点包装在 span/button/p/label 中）
    if (el.children.length === 0 && el.textContent && el.textContent.trim()) {
      var txt = el.textContent.trim();
      var translated = t(txt);
      if (
        translated !== txt &&
        el.tagName !== 'OPTION' &&
        el.tagName !== 'SCRIPT'
      ) {
        el.textContent = translated;
      }
    }
  });
}

initViewport();
initChrome();
initRouter(initWorkspace());
