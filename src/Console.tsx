import { RuntimeSelect } from './RuntimeSelect.tsx';
import { useEditor, useUI } from './state.ts';
import { isZh } from './i18n.ts';
import { useState, useEffect } from 'react';
import { zoomText, sizes } from './editor.ts';
import {
  X,
  Volume2,
  Minus,
  Plus,
  ChevronUp,
  ChevronDown,
  Eraser,
  Maximize2,
  Minimize2
} from 'lucide-react';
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
  const readLog = zh ? '朗读日志' : 'Read log';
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
  const size = useUI(s => s.fontSize);
  const toggle = open
    ? zh
      ? '收起输出'
      : 'Hide output'
    : zh
      ? '打开输出'
      : 'Open output';
  const close = zh ? '关闭输出面板' : 'Close output panel';
  const smaller = zh ? '缩小文字' : 'Decrease text size';
  const larger = zh ? '放大文字' : 'Increase text size';
  const reset = zh ? '恢复默认字号' : 'Reset text size';
  function dismiss() {
    hideConsole();
    document.getElementById('console-button')?.focus();
  }
  useEffect(() => {
    if (!open) setExpanded(false);
  }, [open]);
  return (
    <div
      onKeyDown={e => {
        if (
          open &&
          e.key === 'Escape' &&
          !e.defaultPrevented &&
          !document.querySelector('.picker-popup')
        ) {
          e.preventDefault();
          dismiss();
        }
      }}
      id="console-bar"
      role="region"
      aria-label={zh ? '运行输出' : 'Run output'}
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
          title={toggle + ' (Ctrl+Alt+B)'}
          aria-label={toggle}
          aria-keyshortcuts="Control+Alt+B"
          aria-expanded={open}
          aria-controls="console-result console-log"
        >
          {open ? <ChevronDown aria-hidden /> : <ChevronUp aria-hidden />}
          <span>{toggle}</span>
        </button>
        <RuntimeSelect />
        <span id="run-status" role="status"></span>
        <button id="stop-run" hidden>
          Stop
        </button>
        {open && (
          <>
            <button
              id="read-log"
              title={readLog + ' (Ctrl+Alt+L)'}
              aria-label={readLog}
              onClick={() =>
                document.getElementById('speak-console-log')?.click()
              }
            >
              <Volume2 aria-hidden />
            </button>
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
        <div
          id="text-zoom"
          role="group"
          aria-label={zh ? '代码和日志字号' : 'Code and log text size'}
        >
          <button
            aria-label={smaller}
            title={smaller + ' (Ctrl+Alt+-)'}
            disabled={size === sizes[0]}
            onClick={() => zoomText(-1)}
          >
            <Minus aria-hidden />
          </button>
          <button
            aria-label={size + ' px · ' + reset}
            title={reset + ' (Ctrl+Alt+0)'}
            onClick={() => zoomText(0)}
          >
            <span role="status">{size} px</span>
          </button>
          <button
            aria-label={larger}
            title={larger + ' (Ctrl+Alt+=)'}
            disabled={size === sizes.at(-1)}
            onClick={() => zoomText(1)}
          >
            <Plus aria-hidden />
          </button>
        </div>
        <CursorPosition />
        {open && (
          <button
            id="close-output"
            title={close}
            aria-label={close}
            onClick={dismiss}
          >
            <X aria-hidden />
          </button>
        )}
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
        <strong>{zh ? '网页预览' : 'Preview'}</strong>
        <iframe
          title="HTML preview"
          id="result-iframe"
          scrolling="auto"
        ></iframe>
      </div>
      <div id="console-log">
        <strong>{zh ? '控制台' : 'Console'}</strong>
        <iframe title="Console log" id="log-iframe" scrolling="auto"></iframe>
      </div>
    </div>
  );
}
