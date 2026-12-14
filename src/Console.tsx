import { RuntimeSelect } from './RuntimeSelect.tsx';
import { useEditor, useUI } from './state.ts';
import { isZh } from './i18n.ts';
import { useState } from 'react';
import { Eraser, Maximize2, Minimize2 } from 'lucide-react';
import { hideConsole, clearLogs } from './console.ts';
function CursorPosition() {
  const line = useEditor(s => s.currentLineNumber);
  const column = useEditor(s => s.currentColumnNumber);
  return (
    <span id="show-line-column">
      {isZh()
        ? '第 ' + line + ' 行，第 ' + column + ' 列'
        : 'Ln ' + line + ', Col ' + column}
    </span>
  );
}
export function ConsolePanel() {
  const [logs, setLogs] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const zh = isZh();
  const clear = zh ? '清空控制台' : 'Clear console';
  const resize = expanded
    ? zh
      ? '还原面板'
      : 'Restore panel'
    : zh
      ? '展开面板'
      : 'Expand panel';
  const Resize = expanded ? Minimize2 : Maximize2;
  const logOnly = useUI(s => s.logOnly);
  const open = useUI(s => s.outputOpen);
  return (
    <div
      id="console-bar"
      role="region"
      aria-label="Console"
      className={
        'console' +
        (expanded && open ? ' expanded' : '') +
        (logOnly ? ' only-log' : '') +
        (logs ? ' viewing-log' : '')
      }
    >
      <div id="console-button-bar">
        <button
          id="console-button"
          onClick={hideConsole}
          aria-expanded={open}
          aria-controls="console-result console-log"
        >
          <span>{zh ? '运行与输出' : 'Run & output'}</span>
        </button>
        <RuntimeSelect />
        <span id="run-status" role="status"></span>
        <button id="stop-run" hidden>
          Stop
        </button>
        {open && (
          <>
            <button
              id="clear-log"
              onClick={clearLogs}
              title={clear}
              aria-label={clear}
            >
              <Eraser aria-hidden />
            </button>
            <button
              id="resize-output"
              onClick={() => setExpanded(!expanded)}
              title={resize}
              aria-label={resize}
              aria-pressed={expanded}
            >
              <Resize aria-hidden />
            </button>
          </>
        )}
        <CursorPosition />
      </div>
      {open && !logOnly && (
        <div
          id="output-switch"
          role="group"
          aria-label={zh ? '输出视图' : 'Output view'}
        >
          <button
            aria-pressed={!logs}
            aria-controls="console-result"
            onClick={() => setLogs(false)}
          >
            {zh ? '网页预览' : 'Preview'}
          </button>
          <button
            aria-pressed={logs}
            aria-controls="console-log"
            onClick={() => setLogs(true)}
          >
            {zh ? '控制台' : 'Console'}
          </button>
        </div>
      )}
      <div id="console-result" className="result">
        <strong>Preview</strong>
        <iframe
          title="HTML preview"
          id="result-iframe"
          scrolling="auto"
        ></iframe>
      </div>
      <div id="console-log">
        <strong>Console</strong>
        <iframe title="Console log" id="log-iframe" scrolling="auto"></iframe>
      </div>
    </div>
  );
}
