import { byId } from './dom.ts';
import demoUrl from '../data/code.json?url';
import { isZh } from './i18n.ts';
import { useEditor, currentEditor, updateFile } from './state.ts';
import { newEditor, activeEditor } from './editor.ts';

// ── 语言扩展名映射（消除重复） ──
export function langFromExt(ext: string) {
  var map: Record<string, string> = {
    json: 'json',
    js: 'javascript',
    php: 'php',
    html: 'html',
    java: 'java',
    py: 'python',
    go: 'go',
    css: 'css',
    cpp: 'cpp',
    mjs: 'javascript',
    cjs: 'javascript',
    jsx: 'javascript',
    tsx: 'typescript',
    htm: 'html',
    yaml: 'yaml',
    cxx: 'cpp',
    'c++': 'cpp',
    cc: 'cpp',
    c: 'c',
    rb: 'ruby',
    sh: 'shell',
    swift: 'swift',
    ts: 'typescript',
    r: 'r',
    md: 'markdown',
    yml: 'yaml',
    xml: 'xml'
  };
  return Object.hasOwn(map, ext) ? map[ext] : null;
}

function addFile(code: string, language: string, fn: string) {
  // console.log(fileCounter);
  // 新建一个container
  var new_container = document.createElement('DIV');
  new_container.id =
    'container-' + String(useEditor.getState().files.length + 1);
  // console.log(fileCounter);
  new_container.className = 'container';
  byId('monaco-speech-editor').appendChild(new_container);
  // 新建一个editor
  var editor = newEditor(new_container.id, code, language);

  // 新增编辑器向右移动
  // byId("container-" + fileCounter.toString(10)).style.marginLeft = "250px";

  // 更新对象的属性
  const id = useEditor.getState().files.length + 1;
  useEditor.setState(({ files }) => ({
    files: [
      ...files,
      {
        fileId: String(id),
        fileName: fn || 'Untitled-' + id,
        editor,
        editorLanguage: language,
        deleted: false
      }
    ]
  }));
  activeEditor(id);
}

export function deleteFile(id: number) {
  updateFile(id, { deleted: true });
  const { files, activeId } = useEditor.getState();
  if (activeId !== id) return;
  const next = files.findIndex(f => !f.deleted);
  if (next < 0) addFile('', 'html', '');
  else activeEditor(next + 1);
}

// download
// 下载功能
function download(filename: string, text: string) {
  var element = document.createElement('a');
  element.setAttribute(
    'href',
    'data:text/plain;charset=utf-8,' + encodeURIComponent(text)
  );
  element.setAttribute('download', filename);

  element.style.display = 'none';
  document.body.appendChild(element);

  element.click();

  document.body.removeChild(element);
}

// trash
// 垃圾桶功能
function findDeletedFiles() {
  const dialog = document.createElement('dialog');
  dialog.id = 'trash-dialog';
  const title = document.createElement('h2');
  const deleted = useEditor.getState().files.filter(f => f.deleted);
  title.textContent =
    (isZh() ? '已删除文件' : 'Deleted files') + ' · ' + deleted.length;
  dialog.setAttribute('aria-label', title.textContent);
  dialog.append(title);
  for (const f of deleted) {
    const b = document.createElement('button');
    b.textContent = (isZh() ? '恢复 ' : 'Restore ') + f.fileName;
    b.onclick = () => {
      updateFile(Number(f.fileId), { deleted: false });

      activeEditor(Number(f.fileId));
      dialog.close();
      currentEditor().focus();
    };
    dialog.append(b);
  }
  const close = document.createElement('button');
  close.textContent = isZh() ? '关闭' : 'Close';
  close.onclick = () => dialog.close();
  dialog.append(close);
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
}

// load demo
// 从json加载示例代码
function loadDemo() {
  fetch(demoUrl)
    .then(function (res) {
      return res.json();
    })
    .then(function (data) {
      Object.keys(data).forEach(function (key) {
        var val = data[key];
        var ext = key.toString().split('.').pop()!;
        var type: string | null;

        // 用于自动跳转语法高亮
        type = langFromExt(ext);

        if (type != null) {
          addFile(val, type, key);
        } else {
          addFile(val, 'html', key);
        }
      });
    });
}

export { addFile, download, findDeletedFiles, loadDemo };
