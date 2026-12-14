import { state } from './state.js';
import { isZh } from './i18n.js';
import { addFile } from './file-manager.js';

export function initHistory() {
  const trigger = document.getElementById('versions');
  const dialog = document.getElementById('versions-dialog');
  const list = document.getElementById('versions-list');
  const status = document.getElementById('versions-status');
  const save = document.getElementById('versions-save');
  const zh = isZh();
  trigger.textContent = zh ? '本机版本记录' : 'Local versions';
  save.textContent = zh ? '保存当前版本' : 'Save version';
  dialog.querySelector(':scope > button:last-of-type').textContent = zh
    ? '关闭'
    : 'Close';
  let request = 0;
  async function load(write) {
    const sequence = ++request;
    const file = state.fileArray[state.findActiveEditor() - 1];
    const name = file.fileName;
    const language = file.editor.getModel().getLanguageId();
    const key = JSON.stringify(['versions', name, language]);
    list.replaceChildren();
    status.textContent = zh ? '读取中…' : 'Loading…';
    save.disabled = true;
    try {
      let id = window.localStorage.getItem(key);
      if (!id) {
        id = window.crypto.randomUUID();
        window.localStorage.setItem(key, id);
      }
      const res = await fetch('./api/history?id=' + id, {
        method: write ? 'POST' : 'GET',
        headers: { 'X-Editor': 'workspace' },
        body: write ? file.editor.getValue() : undefined
      });
      if (!res.ok) throw Error();
      const rows = await res.json();
      if (sequence !== request) return;
      status.textContent =
        name +
        ' · ' +
        (zh
          ? '同名同语言共享最近 20 版，打开为副本'
          : 'Last 20 by filename and language. Open as copy.');
      save.disabled = false;
      for (const row of rows) {
        const b = document.createElement('button');
        b.textContent =
          new Date(row.time).toLocaleString() +
          ' · ' +
          row.content.length +
          (zh ? ' 字符' : ' characters');
        b.onclick = () => {
          dialog.close();
          addFile(row.content, language, name);
          state.myEditor.focus();
        };
        list.append(b);
      }
    } catch {
      if (sequence === request)
        status.textContent = zh
          ? '请通过本机服务访问，文件上限 100 万字符。'
          : 'Use the local server. Limit one million characters.';
    }
  }
  trigger.onclick = () => {
    dialog.showModal();
    load(false);
  };
  save.onclick = () => load(true);
}
