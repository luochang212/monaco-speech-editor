import { create } from 'zustand';
import legacyStarter from '../data/legacy-starter.txt?raw';
import demos from '../data/code.json';
import { activeEditor } from './editor.ts';
import { addFile } from './file-manager.ts';
import { useEditor, updateFile } from './state.ts';

const key = 'monaco-speech:workspace:v1';
type Draft = {
  name: string;
  language: string;
  content: string;
  deleted: boolean;
};
type Snapshot = { files: Draft[]; activeId: number };
export const useSaveStatus = create(() => ({
  status: 'ready' as 'ready' | 'saved' | 'conflict' | 'error'
}));

function valid(data: Snapshot) {
  return (
    Array.isArray(data?.files) &&
    Number.isInteger(data.activeId) &&
    data.files.every(
      f =>
        f &&
        typeof f.name === 'string' &&
        typeof f.language === 'string' &&
        typeof f.content === 'string' &&
        typeof f.deleted === 'boolean'
    ) &&
    data.files[data.activeId - 1]?.deleted === false
  );
}

export function initWorkspace() {
  let previous: string | null = null;
  let restored = false;
  let migrated = false;
  let dirty = false;
  let timer: number | undefined;
  try {
    previous = localStorage.getItem(key);
    if (previous !== null) {
      const data: Snapshot = JSON.parse(previous);
      if (!valid(data)) throw Error('Invalid workspace');
      const first = data.files[0];
      if (
        !first.deleted &&
        first.name === 'Untitled-1' &&
        first.language === 'html' &&
        first.content === legacyStarter &&
        !data.files.some(f => f.name === 'reading-time.ts')
      ) {
        data.files[0] = {
          name: 'reading-time.ts',
          language: 'typescript',
          content: demos['reading-time.ts'],
          deleted: false
        };
        migrated = true;
      }
      for (const [i, file] of data.files.entries()) {
        addFile(file.content, file.language, file.name);
        if (file.deleted) updateFile(i + 1, { deleted: true });
      }
      activeEditor(data.activeId);
      restored = true;
      useSaveStatus.setState({ status: 'saved' });
    }
  } catch {
    useSaveStatus.setState({ status: 'error' });
  }
  if (!useEditor.getState().files.length)
    addFile(demos['reading-time.ts'], 'typescript', 'reading-time.ts');
  // A synchronous final write also covers reload during the debounce interval.
  function flush() {
    if (!dirty) return;
    window.clearTimeout(timer);
    try {
      const { files, activeId } = useEditor.getState();
      const snapshot: Snapshot = {
        activeId,
        files: files.map(f => ({
          name: f.fileName,
          language: f.editorLanguage,
          deleted: f.deleted,
          content: f.editor.getValue()
        }))
      };
      const next = JSON.stringify(snapshot);
      const latest = localStorage.getItem(key);
      if (latest !== previous && latest !== next) {
        useSaveStatus.setState({ status: 'conflict' });
        return;
      }
      localStorage.setItem(key, next);
      previous = next;
      dirty = false;
      window.removeEventListener('beforeunload', leave);
      useSaveStatus.setState({ status: 'saved' });
    } catch {
      useSaveStatus.setState({ status: 'error' });
    }
  }
  function leave(e: BeforeUnloadEvent) {
    flush();
    if (dirty) {
      e.preventDefault();
      e.returnValue = true;
    }
  }
  function schedule() {
    if (!dirty) window.addEventListener('beforeunload', leave);
    dirty = true;
    window.clearTimeout(timer);
    timer = window.setTimeout(flush, 350);
  }
  function observe() {
    const { files } = useEditor.getState();
    for (const file of files.slice(observed))
      file.editor.onDidChangeModelContent(schedule);
    observed = files.length;
  }
  let observed = 0;
  observe();
  useEditor.subscribe((state, old) => {
    if (state.files.length !== old.files.length) observe();
    if (state.files !== old.files || state.activeId !== old.activeId)
      schedule();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
  });
  window.addEventListener('pagehide', flush);
  if (restored && migrated) schedule();
  return restored;
}
