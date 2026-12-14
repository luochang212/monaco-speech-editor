import { Picker } from './Picker.tsx';
import { useEditor, useSpeech, updateFile, useUI } from './state.ts';
import {
  Menu,
  SlidersHorizontal,
  AudioLines,
  CodeXml,
  Music2,
  LetterText,
  ListTree
} from 'lucide-react';
import { isZh } from './i18n.ts';
import { syntaxHighlight } from './editor.ts';
import { backward, play, forward } from './speech.ts';
import { run } from './console.ts';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import playIcon from '../images/play-solid.svg';
const languages = [
  'apex',
  'azcli',
  'bat',
  'c',
  'clojure',
  'coffeescript',
  'cpp',
  'csharp',
  'csp',
  'css',
  'dockerfile',
  'fsharp',
  'go',
  'graphql',
  'handlebars',
  'html',
  'ini',
  'java',
  'javascript',
  'json',
  'kotlin',
  'less',
  'lua',
  'markdown',
  'msdax',
  'mysql',
  'objective-c',
  'pascal',
  'perl',
  'pgsql',
  'php',
  'plaintext',
  'postiats',
  'powerquery',
  'powershell',
  'pug',
  'python',
  'r',
  'razor',
  'redis',
  'redshift',
  'ruby',
  'rust',
  'sb',
  'scheme',
  'scss',
  'shell',
  'sol',
  'sql',
  'st',
  'swift',
  'tcl',
  'typescript',
  'vb',
  'xml',
  'yaml'
].map(value => ({
  value,
  label:
    (
      {
        html: 'HTML',
        javascript: 'JavaScript',
        typescript: 'TypeScript',
        css: 'CSS',
        cpp: 'C++',
        csharp: 'C#',
        json: 'JSON',
        php: 'PHP',
        sql: 'SQL',
        xml: 'XML',
        yaml: 'YAML',
        plaintext: 'Plain text'
      } as Record<string, string>
    )[value] ?? value[0].toUpperCase() + value.slice(1)
}));
const modes = {
  easySpeak: 'text',
  charSpeak: 'character',
  musicSpeak: 'music',
  codeSpeak: 'code',
  overSpeak: 'overview'
} as const;
export function Toolbar() {
  const zh = isZh();
  const [more, setMore] = useState(false);
  const moreButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!more) return;
    function dismiss(e: Event) {
      if (
        e.target instanceof Element &&
        !e.target.closest(
          '#toolbar-tools,#more-tools,.picker-popup,[data-radix-popper-content-wrapper]'
        )
      )
        setMore(false);
    }
    function escape(e: KeyboardEvent) {
      if (
        e.key === 'Escape' &&
        !e.defaultPrevented &&
        !document.querySelector('.picker-popup')
      ) {
        setMore(false);
        moreButton.current?.focus();
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [more]);
  const sidebar = useUI(s => s.sidebar);
  const file = useEditor(s => s.files[s.activeId - 1]);
  const [draft, setDraft] = useState<string | null>(null);
  const renaming = draft !== null;
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (renaming) {
      input.current?.focus();
      input.current?.select();
    }
  }, [renaming]);
  function finish(commit: boolean) {
    if (commit && draft && file)
      updateFile(Number(file.fileId), { fileName: draft });
    setDraft(null);
  }
  const mode = useSpeech(s => s.modeController);
  return (
    <div id="toolbar" role="region" aria-label="Toolbar">
      <button
        id="open-sidebar"
        aria-expanded={!!sidebar}
        aria-controls="left-sidebar left-nav"
        aria-label={isZh() ? '打开侧栏' : 'Open sidebar'}
        onClick={() => useUI.setState({ sidebar: 'sidebar-1' })}
      >
        <Menu aria-hidden />
      </button>
      <div
        id="filename"
        onBlur={e => {
          if (renaming && !e.currentTarget.contains(e.relatedTarget))
            finish(true);
        }}
      >
        <button
          id="hide-header"
          ref={trigger}
          onClick={() => (renaming ? finish(true) : setDraft(file.fileName))}
          aria-labelledby="current-name rename-label"
          aria-controls="header"
          aria-expanded={renaming}
        >
          <span id="current-name">{file?.fileName ?? 'Untitled-1'}</span>
        </button>
        <div
          id="header"
          hidden={!renaming}
          onKeyDown={e => {
            if (
              (e.key === 'Escape' || e.key === 'Enter') &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              finish(e.key === 'Enter');
              trigger.current?.focus();
            }
          }}
        >
          <label id="rename-label" htmlFor="editable-textarea">
            Rename file
          </label>
          <input
            id="editable-textarea"
            ref={input}
            value={draft ?? file?.fileName ?? ''}
            onChange={e => setDraft(e.target.value)}
          />
          <button
            id="rename-done"
            onClick={() => {
              finish(true);
              trigger.current?.focus();
            }}
          >
            Done
          </button>
        </div>
      </div>
      <button id="play" onClick={play}>
        <img id="play-pause" src={playIcon} alt="" />
      </button>
      <button
        ref={moreButton}
        id="more-tools"
        aria-label={
          zh ? '更多编辑和朗读选项' : 'More editor and reading options'
        }
        aria-expanded={more}
        aria-controls="toolbar-tools"
        onClick={() => setMore(!more)}
      >
        <SlidersHorizontal aria-hidden />
      </button>
      <div id="toolbar-tools" data-open={more}>
        <label className="tool-caption" htmlFor="language">
          {zh ? '语言' : 'Language'}
        </label>
        <Picker
          id="language"
          className="language-picker"
          label={zh ? '语言' : 'Language'}
          options={languages}
          value={file?.editorLanguage ?? 'html'}
          onChange={syntaxHighlight}
        />
        <button id="backward" onClick={backward}>
          <span>{zh ? '上一行' : 'Previous'}</span>
        </button>
        <button id="forward" onClick={forward}>
          <span>{zh ? '下一行' : 'Next'}</span>
        </button>
        <label className="tool-caption" htmlFor="reading-mode">
          {zh ? '朗读模式' : 'Reading mode'}
        </label>
        <Picker
          id="reading-mode"
          label={zh ? '朗读模式' : 'Reading mode'}
          value={modes[mode]}
          options={[
            {
              value: 'text',
              label: zh ? '自然朗读' : 'Text',
              icon: AudioLines
            },
            {
              value: 'character',
              label: zh ? '字符朗读' : 'Character',
              icon: LetterText
            },
            { value: 'code', label: zh ? '代码朗读' : 'Code', icon: CodeXml },
            { value: 'music', label: zh ? '音乐朗读' : 'Music', icon: Music2 },
            {
              value: 'overview',
              label: zh ? '概览朗读' : 'Overview',
              icon: ListTree
            }
          ]}
          onChange={selected => {
            const modeController = (
              Object.keys(modes) as (keyof typeof modes)[]
            ).find(k => modes[k] === selected);
            if (modeController) useSpeech.setState({ modeController });
          }}
        />
        <span id="line-number">
          <label htmlFor="showLineNumber">Line</label>
          <input
            type="number"
            inputMode="numeric"
            min="1"
            id="showLineNumber"
            defaultValue="1"
          />
        </span>
      </div>
      <button id="console-button-run" onClick={run}>
        Run
      </button>
    </div>
  );
}
