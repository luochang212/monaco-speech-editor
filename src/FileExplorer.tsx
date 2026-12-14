import { closeDrawer } from './responsive.ts';
import { useRef, useState } from 'react';
import { Download, Trash2, Pencil, FileCode2 } from 'lucide-react';
import { useEditor, updateFile, type WorkspaceFile } from './state.ts';
import { activeEditor } from './editor.ts';
import { deleteFile, download } from './file-manager.ts';
import { isZh } from './i18n.ts';

function FileRow({ file, active }: { file: WorkspaceFile; active: boolean }) {
  const id = Number(file.fileId);
  const [draft, setDraft] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const zh = isZh();
  const editing = draft !== null;
  return (
    <li
      id={'li-' + id}
      className={active ? 'active' : ''}
      onClick={e => {
        if (e.currentTarget === e.target) {
          activeEditor(id);
          closeDrawer();
        }
      }}
    >
      <span
        className="input-span"
        onClick={() => {
          if (!editing) {
            activeEditor(id);
            closeDrawer();
          }
        }}
      >
        <FileCode2 aria-hidden />{' '}
        <input
          id={'file-list-input-' + id}
          aria-label={zh ? '文件名' : 'File name'}
          readOnly={!editing}
          ref={input}
          className={editing ? 'filename-modify' : 'filename-readonly'}
          value={draft ?? file.fileName}
          onChange={e => setDraft(e.target.value)}
          onBlur={() => {
            if (draft) updateFile(id, { fileName: draft });
            setDraft(null);
          }}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              if (editing) e.currentTarget.blur();
              else {
                activeEditor(id);
                closeDrawer();
                file.editor.focus();
              }
            }
            if (e.key === 'Escape') setDraft(null);
          }}
        />
      </span>
      <button
        className="save"
        title={zh ? '下载' : 'Download'}
        onClick={() => download(file.fileName, file.editor.getValue())}
      >
        <Download aria-hidden />
      </button>
      <button
        className="trash"
        title={zh ? '删除' : 'Delete'}
        onClick={() => deleteFile(id)}
      >
        <Trash2 aria-hidden />
      </button>
      <button
        className="editable"
        id={'file-list-edit-' + id}
        title={zh ? '改名' : 'Rename'}
        onClick={() => {
          setDraft(file.fileName);
          input.current?.focus();
          input.current?.select();
        }}
      >
        <Pencil aria-hidden />
      </button>
    </li>
  );
}
export function FileExplorer() {
  const files = useEditor(s => s.files);
  const active = useEditor(s => s.activeId);
  return (
    <ul id="my-file-list" className="file-list">
      {files
        .filter(f => !f.deleted)
        .map(file => (
          <FileRow
            key={file.fileId}
            file={file}
            active={Number(file.fileId) === active}
          />
        ))}
    </ul>
  );
}
