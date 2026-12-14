import { bindDrawer, phone, closeDrawer } from './responsive.ts';
import { useLayoutEffect, useRef } from 'react';
import { Upload } from './Upload.tsx';
import { useSaveStatus } from './workspace.ts';
import {
  Files,
  FolderOpen,
  ListMusic,
  Settings2,
  PanelLeftClose,
  HardDrive
} from 'lucide-react';
import githubIcon from '../images/GitHub-Mark-Light-64px.png';
import { isZh } from './i18n.ts';
import { useUI } from './state.ts';
import { byId } from './dom.ts';
import { addFile, findDeletedFiles, loadDemo } from './file-manager.ts';
import {
  speakDocument,
  speakByLineFunc,
  doStop,
  cursorPosition,
  clickJumpToLine
} from './speech.ts';
import { FileExplorer } from './FileExplorer.tsx';
import { Settings } from './Settings.tsx';
export function Sidebar() {
  const sidebar = useUI(s => s.sidebar);
  const status = useSaveStatus(s => s.status);
  const zh = isZh();
  const captions = zh
    ? ['文件', '导入', '功能', '设置']
    : ['Files', 'Import', 'Tools', 'Settings'];
  const labels = isZh()
    ? ['文件管理', '导入文件', '功能列表', '设置']
    : ['Files', 'Import files', 'Tools', 'Settings'];
  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    document.body.classList.toggle('sidebar-open', !!sidebar);
    byId('left-sidebar').scrollTop = 0;
    const cleanup = bindDrawer();
    if (wasOpen.current && !sidebar && phone.matches)
      byId('open-sidebar').focus();
    wasOpen.current = !!sidebar;
    return cleanup;
  }, [sidebar]);
  return (
    <>
      {sidebar && (
        <div id="sidebar-scrim" aria-hidden="true" onClick={closeDrawer} />
      )}
      <div id="left-nav" role="navigation">
        <div id="mark" aria-hidden="true"></div>
        {labels.map((label, i) => {
          const id = 'sidebar-' + (i + 1);
          const Icon = [Files, FolderOpen, ListMusic, Settings2][i];
          return (
            <button
              key={id}
              className={'left-nav-button' + (sidebar === id ? ' active' : '')}
              id={'left-nav-button-' + (i + 1)}
              aria-controls={id}
              aria-expanded={sidebar === id}
              title={label}
              aria-label={label}
              onClick={() =>
                useUI.setState({ sidebar: sidebar === id ? '' : id })
              }
            >
              <Icon aria-hidden="true" />
              <span aria-hidden>{captions[i]}</span>
            </button>
          );
        })}
        <div id="github-link">
          <a
            href="https://github.com/luochang212/monaco-speech-editor"
            target="_blank"
          >
            <img src={githubIcon} alt="github" />
          </a>
        </div>
      </div>
      <div id="left-sidebar" role="complementary" inert={!sidebar}>
        <button
          id="close-sidebar"
          title={zh ? '收起侧栏' : 'Close sidebar'}
          aria-label={zh ? '收起侧栏' : 'Close sidebar'}
          onClick={() => {
            document
              .querySelector<HTMLButtonElement>('.left-nav-button.active')
              ?.focus();
            useUI.setState({ sidebar: '' });
          }}
        >
          <PanelLeftClose aria-hidden />
        </button>
        <div
          id="sidebar-1"
          style={{ display: sidebar === 'sidebar-1' ? 'block' : 'none' }}
          className="tabcontent"
        >
          <div className="sidebar-top-title">
            <p>Explorer</p>
            <button
              id="title-button-add"
              onClick={() => {
                addFile('', 'html', '');
                closeDrawer();
              }}
            />
          </div>
          <button
            className="nav-title"
            id="file-manager-title"
            aria-controls="file-manager"
            aria-expanded="true"
          >
            File manager
          </button>
          <div id="file-manager">
            <FileExplorer />
            <div className="save-state">
              <HardDrive aria-hidden />
              {status === 'saved'
                ? zh
                  ? '已保存到此浏览器'
                  : 'Saved in this browser'
                : status === 'ready'
                  ? zh
                    ? '已开启本地自动保存'
                    : 'Local autosave on'
                  : zh
                    ? '自动保存暂停'
                    : 'Autosave paused'}
            </div>
            <button id="versions"></button>
          </div>

          <button
            className="nav-title"
            id="demo-controller-title"
            aria-controls="demo-controller"
            aria-expanded="true"
          >
            Demo
          </button>
          <div className="navbar" id="demo-controller">
            <p id="load-demo-text">You can load demos from a JSON file.</p>
            <button id="load-demo" onClick={loadDemo}>
              Load Demo
            </button>
          </div>

          <button
            className="nav-title"
            id="tutorial-controller-title"
            aria-controls="tutorial-controller"
            aria-expanded="true"
          >
            Tutorial
          </button>
          <div className="navbar" id="tutorial-controller">
            <p id="audio-tutorial-text">
              Listen to the features of this application.
            </p>
            <button id="audio-tutorial">Quick Start</button>
          </div>
        </div>

        <div
          id="sidebar-2"
          style={{ display: sidebar === 'sidebar-2' ? 'block' : 'none' }}
          className="tabcontent"
        >
          <div className="sidebar-top-title">
            <p>{zh ? '导入文件' : 'Import files'}</p>
          </div>
          <Upload />
        </div>
        <div
          id="sidebar-3"
          style={{ display: sidebar === 'sidebar-3' ? 'block' : 'none' }}
          className="tabcontent"
        >
          <div className="sidebar-top-title">
            <p>Feature List</p>
          </div>
          <button
            className="nav-title"
            id="speach-controller-title"
            aria-controls="speach-controller"
            aria-expanded="true"
          >
            Speech Synthesis
          </button>
          <div className="navbar" id="speach-controller">
            <button id="speak-document" onClick={speakDocument}>
              Speak Document
            </button>
            <button id="speak-by-line" onClick={speakByLineFunc}>
              Speak By Line
            </button>
            <button id="speak-console-result">Speak Console Result</button>
            <button id="speak-console-log">Speak Console Log</button>
            <button id="stop-speaking" onClick={doStop}>
              Stop Speaking
            </button>
          </div>
          <button
            className="nav-title"
            id="position-controller-title"
            aria-controls="position-controller"
            aria-expanded="true"
          >
            Cursor Position
          </button>
          <div className="navbar" id="position-controller">
            <button id="search-cursor-position" onClick={cursorPosition}>
              Search Cursor Position
            </button>
            <button id="cursor-jump-to-line" onClick={clickJumpToLine}>
              Cursor Jump To Line
            </button>
          </div>

          <button
            className="nav-title"
            id="trash-controller-title"
            aria-controls="trash-controller"
            aria-expanded="true"
          >
            Trash
          </button>
          <div className="navbar" id="trash-controller">
            <button id="find-deleted-files" onClick={findDeletedFiles}>
              Find Deleted Files
            </button>
          </div>
        </div>
        <Settings />
      </div>
      {(status === 'error' || status === 'conflict') && (
        <div role="alert" id="save-alert">
          {status === 'error'
            ? zh
              ? '无法保存工作区，请下载文件备份。'
              : 'Cannot save workspace. Download your files as a backup.'
            : zh
              ? '其他标签页已修改工作区。请先下载当前文件再刷新。'
              : 'Another tab changed this workspace. Download your files before reloading.'}
        </div>
      )}
    </>
  );
}
