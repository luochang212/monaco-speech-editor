import { phone } from './responsive.ts';
import { byId } from './dom.ts';
import {
  useEditor,
  useUI,
  useSpeech,
  currentEditor,
  activeFile,
  updateFile
} from './state.ts';
import * as monaco from 'monaco-editor';
import { easySpeak, charSpeak } from './speech.ts';

// ── Monaco 主题 ──
monaco.editor.defineTheme('myTheme', {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'tag', foreground: '553A9D' },
    { token: 'tag.html', foreground: '553A9D' },
    { token: 'attribute.name.css', foreground: '246075' },
    { token: 'attribute.value.css', foreground: '93432A' },
    { token: 'keyword', foreground: '663AA0' },
    { token: 'metatag.content', foreground: '414D61' },
    { token: 'string', foreground: '9A193D' },
    { token: 'number', foreground: '056044' },
    { token: 'delimiter', foreground: '414D61' },
    { token: 'delimiter.html', foreground: '414D61' },
    { token: 'attribute.name', foreground: 'A1172D' },
    { token: 'attribute.value', foreground: '123A98' },
    { token: 'metatag.html', foreground: '454C62' },
    { token: 'metatag.content.html', foreground: '414D61' },
    { token: 'metatag', foreground: '454C62' },
    { token: 'comment', foreground: '346333' }
  ],
  colors: {
    'editor.lineHighlightBackground': '#EDF4FF',
    'editorLineNumber.foreground': '#526780'
  }
});
monaco.editor.setTheme('myTheme');

var noCode = '';

// ═══════════════════════════════════════════════════════════

function compactOptions(): monaco.editor.IEditorOptions {
  return {
    wordWrap: phone.matches || useUI.getState().fontSize >= 24 ? 'on' : 'off',
    lineNumbersMinChars: 2,
    lineDecorationsWidth: phone.matches ? 6 : 10,
    folding: !phone.matches,
    glyphMargin: false,
    scrollbar: { verticalScrollbarSize: phone.matches ? 6 : 14 }
  };
}
phone.addEventListener('change', () => {
  for (const { editor } of useEditor.getState().files)
    editor.updateOptions(compactOptions());
});
export const sizes = [12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 56, 64];
export function resizeText(size: number) {
  if (!sizes.includes(size)) return;
  useUI.setState({ fontSize: size });
  for (const { editor } of useEditor.getState().files) {
    editor.updateOptions({
      ...compactOptions(),
      fontSize: size,
      lineHeight: Math.round(size * 1.6)
    });
    editor.revealPositionInCenterIfOutsideViewport(editor.getPosition()!);
  }
  const log = document
    .querySelector<HTMLIFrameElement>('#log-iframe')
    ?.contentDocument?.getElementById('logger');
  if (log) log.style.fontSize = size + 'px';
  try {
    localStorage.setItem('monaco-speech:size', String(size));
  } catch {
    /* Session only */
  }
}
try {
  const size = Number(localStorage.getItem('monaco-speech:size'));
  if (sizes.includes(size)) useUI.setState({ fontSize: size });
} catch {
  /* Use default */
}
export function zoomText(delta: number) {
  const index = sizes.indexOf(useUI.getState().fontSize);
  resizeText(delta === 0 ? 16 : sizes[index + delta]);
}
function newEditor(container_id: string, code: string, language: string) {
  var model = monaco.editor.createModel(code, language);
  const size = useUI.getState().fontSize;
  var editor = monaco.editor.create(byId(container_id), {
    model: model,
    theme:
      document.documentElement.dataset.theme === 'dark' ? 'vs-dark' : 'myTheme',
    ...compactOptions(),
    automaticLayout: true,
    fontSize: size,
    lineHeight: Math.round(size * 1.6),
    fontFamily: '"SF Mono", Menlo, Consolas, monospace',
    padding: { top: 16, bottom: 16 },
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    accessibilitySupport: 'on',
    tabFocusMode: true,
    ariaLabel: 'Monaco Speech Editor'
    // fontSize: editorFontSize
    // theme: "vs-dark"
  });
  editor.onDidFocusEditorText(() =>
    editor.updateOptions({
      ariaLabel: activeFile().fileName + ' · Monaco Speech Editor'
    })
  );
  return editor;
}
export function syntaxHighlight(language: string) {
  monaco.editor.setModelLanguage(currentEditor().getModel()!, language);
  updateFile(useEditor.getState().activeId, { editorLanguage: language });
}
function updateLineColumnNumber() {
  const { lineNumber, column } = currentEditor().getPosition()!;
  useEditor.setState({
    currentLineNumber: lineNumber,
    currentColumnNumber: column
  });
}
function valueChangeWithCursor() {
  var x = byId<HTMLInputElement>('showLineNumber');
  x.value = String(useEditor.getState().currentLineNumber);
}

function updateCursorPosition() {
  updateLineColumnNumber();

  valueChangeWithCursor();
}

// 激活编辑器（核心：切换文件标签）
let cursorSubscription: monaco.IDisposable | undefined;
function activeEditor(index: number) {
  // editor跳转
  // 被选中的文件的display设置为block，其他设为none
  var allContainer = document.querySelectorAll<HTMLElement>('.container');
  for (var i = 0; i < allContainer.length; i++) {
    allContainer[i].style.display = 'none';
  }
  // 获取container序号(int)
  byId('container-' + index.toString(10)).style.display = 'block';

  // 将读屏功能相关的函数绑定到该active的editor上
  useEditor.setState({ activeId: index });

  // 注册光标移动事件，每次移动触发更新
  var char;
  cursorSubscription?.dispose();
  updateCursorPosition();
  cursorSubscription = currentEditor().onDidChangeCursorPosition(() => {
    // console.log(JSON.stringify(e));
    updateCursorPosition();
    // 输入文字时触发语音反馈 voice feedback，会念出刚刚输入的文字
    if (
      useSpeech.getState().voiceFeedback === true &&
      useEditor.getState().currentColumnNumber > 1
    ) {
      char = currentEditor()
        .getModel()!
        .getValueInRange({
          startLineNumber: useEditor.getState().currentLineNumber,
          startColumn: useEditor.getState().currentColumnNumber - 1,

          endLineNumber: useEditor.getState().currentLineNumber,
          endColumn: useEditor.getState().currentColumnNumber
        });
      easySpeak(charSpeak(char));
    }
  });

  currentEditor().layout();
}
export {
  newEditor,
  activeEditor,
  updateCursorPosition,
  valueChangeWithCursor,
  noCode
};
