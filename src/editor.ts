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
    { token: 'metatag', foreground: '454C62' },
    { token: 'comment', foreground: '346333' }
  ],
  colors: {
    'editor.lineHighlightBackground': '#EDF4FF',
    'editorLineNumber.foreground': '#526780'
  }
});
monaco.editor.setTheme('myTheme');

// ── 默认代码 ──
var htmlCode =
  '<!DOCTYPE html>\n<html>\n<head>\n<meta http-equiv="Content-Type" content="text/html; charset=UTF-8">\n<title>What time is it?<' +
  '/title>\n<style type="text/css">\n	body {\n		font-family: "Source Han Sans", "San Francisco", "PingFang SC", "Hiragino Sans GB", "Droid Sans Fallback", "Microsoft YaHei", "sans-serif";\n		font-size: 14px;\n		color: #333;\n	}\n	p {\n		margin: 1em 0;\n	}\n	p:empty {\n		height: 1.5em;\n	}\n	main {\n		margin: 0 5em;\n		max-width: 48em;\n	}\n	h1 {\n		margin: 1em 0;\n		font-size: 24px;\n		font-weight: 300;\n	}\n	button {\n		background: #fff;\n		border: 1px solid #ccc;\n		border-radius: 2px;\n		line-height: 1;\n		padding: .5em;\n	}\n<' +
  '/style>\n<' +
  '/head>\n\n<body>\n<main>\n		\n	<h1>What time is it?<' +
  '/h1>\n	<p>© 2019 Chang Luo<' +
  '/p>\n	<hr>\n	\n	<p>Excuse me, what time is it now O_O ???<' +
  '/p>\n	<br>\n	\n	<button type="button" onclick="document.getElementById(\'time\').innerHTML = Date()">\n		Click Me\n	<' +
  '/button>\n\n	<p id="time"><' +
  '/p>\n	\n<' +
  '/main>' +
  '\n<script' +
  ">\n	console.log('Hi there! Welcome to Monaco Speech Editor.');\n	console.log('Monaco Speech Editor is an open source web application.');\n	console.log('The repo address is https://github.com/luochang212/monaco-speech-editor');\n	console.log(\"If you like this web application or think it's useful,\");\n	console.log('could you give me a star on GitHub (●°u°●)​ 」');\n<" +
  '/script>' +
  '\n<' +
  '/body>\n<' +
  '/html>';
var noCode = '';

// ═══════════════════════════════════════════════════════════

function compactOptions(): monaco.editor.IEditorOptions {
  return {
    wordWrap: phone.matches ? 'on' : 'off',
    lineNumbersMinChars: phone.matches ? 2 : 5,
    lineDecorationsWidth: phone.matches ? 6 : 10,
    folding: !phone.matches,
    glyphMargin: !phone.matches,
    scrollbar: { verticalScrollbarSize: phone.matches ? 6 : 14 }
  };
}
phone.addEventListener('change', () => {
  for (const { editor } of useEditor.getState().files)
    editor.updateOptions(compactOptions());
});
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
  htmlCode,
  noCode
};
