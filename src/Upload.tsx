import { closeDrawer } from './responsive.ts';
import { useRef, useState } from 'react';
import {
  FileCode2,
  FolderOpen,
  HardDrive,
  Check,
  TriangleAlert
} from 'lucide-react';
import { addFile, langFromExt } from './file-manager.ts';
import { isZh } from './i18n.ts';
import { activeEditor } from './editor.ts';
import { useEditor } from './state.ts';

type Result = { name: string; id?: number; size: number };
export function Upload() {
  const zh = isZh();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const files = useEditor(s => s.files);
  async function open(items: File[]) {
    if (busy || !items.length) return;
    setBusy(true);
    const rows: Result[] = [];
    for (const file of items) {
      const { name, size } = file;
      try {
        const text = await file.text();
        if (text.includes('\0')) throw Error('Binary file');
        const ext = name.split('.').pop()!.toLowerCase();
        addFile(text, langFromExt(ext) ?? 'plaintext', name);
        rows.push({ name, size, id: useEditor.getState().activeId });
      } catch {
        rows.push({ name, size });
      }
    }
    setResults(rows);
    setBusy(false);
  }
  const count = results.filter(r => r.id).length;
  return (
    <div id="upload-area">
      <input
        ref={input}
        id="upload"
        type="file"
        hidden
        multiple
        aria-label={zh ? '选择文件' : 'Choose files'}
        onChange={e => {
          void open(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
      <button
        id="myDropZone"
        className={drag ? 'dragging' : ''}
        disabled={busy}
        onClick={() => input.current?.click()}
        onDragOver={e => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={e => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null))
            setDrag(false);
        }}
        onDrop={e => {
          e.preventDefault();
          setDrag(false);
          const text = e.dataTransfer.getData('text/plain');
          if (e.dataTransfer.files.length)
            void open(Array.from(e.dataTransfer.files));
          else if (text) addFile(text, 'html', '');
        }}
      >
        <span className="file-art" aria-hidden>
          <FileCode2 />
        </span>
        <strong>
          {drag
            ? zh
              ? '松开即可导入'
              : 'Release to import'
            : zh
              ? '拖放文件到这里'
              : 'Drop files here'}
        </strong>
        <span>
          {zh ? '支持代码和纯文本文件' : 'Source code and plain text'}
        </span>
        <span className="choose-files">
          <FolderOpen aria-hidden />
          {zh ? '选择文件' : 'Choose files'}
        </span>
      </button>
      <p className="local-note">
        <HardDrive aria-hidden />
        {zh
          ? '仅在此浏览器中打开副本，不会修改原文件。'
          : 'Opens local copies in this browser. Your originals stay unchanged.'}
      </p>
      <div role="status">
        {busy
          ? zh
            ? '正在读取…'
            : 'Reading…'
          : results.length > 0 &&
            (zh
              ? '已导入 ' + count + ' / ' + results.length
              : 'Imported ' + count + ' of ' + results.length)}
      </div>
      {results.map(({ name, id, size }, i) =>
        id ? (
          <button
            key={i}
            className="import-row"
            disabled={files[id - 1].deleted}
            onClick={() => {
              activeEditor(id);
              closeDrawer();
              files[id - 1].editor.focus();
            }}
          >
            <Check aria-hidden />
            <span>{name}</span>
            <small>
              {size < 1024 ? size + ' B' : (size / 1024).toFixed(1) + ' KB'}
            </small>
          </button>
        ) : (
          <p key={i} className="import-row">
            <TriangleAlert aria-hidden />
            {name} {zh ? '无法读取为文本' : 'Could not read as text'}
          </p>
        )
      )}
    </div>
  );
}
