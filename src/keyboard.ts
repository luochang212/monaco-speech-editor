import { zoomText } from './editor.ts';
import { byId } from './dom.ts';
import { useEditor, useSpeech, currentEditor } from './state.ts';
import * as monaco from 'monaco-editor';
import {
  play,
  doStop,
  backward,
  forward,
  speakDocument,
  cursorPosition,
  clickJumpToLine,
  easySpeak
} from './speech.ts';

export function initKeyboard() {
  // Prevent Monaco's multi-cursor commands from handling speech navigation first.
  document.addEventListener(
    'keydown',
    e => {
      if (
        e.ctrlKey &&
        e.altKey &&
        ['Equal', 'Minus', 'Digit0'].includes(e.code)
      ) {
        e.preventDefault();
        e.stopPropagation();
        zoomText(e.code === 'Equal' ? 1 : e.code === 'Minus' ? -1 : 0);
        return;
      }
      if (
        e.ctrlKey &&
        e.altKey &&
        ['ArrowUp', 'ArrowDown', 'Space', 'Enter'].includes(e.code) &&
        e.target instanceof Element &&
        !e.target.closest('[role=listbox]')
      ) {
        e.preventDefault();
        e.stopPropagation();
        if (e.code === 'Space' && !e.repeat)
          byId<HTMLInputElement>('spot-light-input').click();
      }
    },
    true
  );
  // keyup event
  // 快捷键设置
  document.addEventListener('keyup', e => {
    if (e.target instanceof Element && e.target.closest('[role=listbox]')) return;
    // e.preventDefault();
    if (e.ctrlKey && e.altKey && (e.which == 80 || e.which == 13)) {
      // 播放
      // enter or p
      play();
    } else if (e.ctrlKey && e.altKey && e.which == 83) {
      // 终止
      // s
      doStop();
      useSpeech.setState({ musicToggle: false });
    } else if (e.ctrlKey && e.altKey && e.which == 38) {
      // 光标移动到下一行，并自动播放当前行
      // arrow up
      backward();
    } else if (e.ctrlKey && e.altKey && e.which == 40) {
      // 光标移动到上一行，并自动播放当前行
      // arrow down
      forward();
    } else if (e.ctrlKey && e.altKey && e.which == 65) {
      // 切换到chracter mode
      // a
      byId<HTMLInputElement>('character-mode-input').click();
    } else if (e.ctrlKey && e.altKey && e.which == 79) {
      // 切换到code mode
      // o
      byId<HTMLInputElement>('code-mode-input').click();
    } else if (e.ctrlKey && e.altKey && e.which == 77) {
      // 切换到music mode
      // m
      byId<HTMLInputElement>('music-mode-input').click();
    } else if (e.ctrlKey && e.altKey && e.which == 86) {
      // 切换到overview mode
      // v
      byId<HTMLInputElement>('overview-mode-input').click();
    } else if (e.ctrlKey && e.altKey && e.which == 74) {
      // 光标聚焦到jump to line
      // j
      const field = byId<HTMLInputElement>('showLineNumber');
      if (field.getClientRects().length) field.focus();
      else clickJumpToLine();
    } else if (e.ctrlKey && e.altKey && e.which == 73) {
      // 打开linear index
      // i
      // 虽然这个失焦事件可以防止按键时光标到处跑，但当我蒙上眼睛测试以后发现，要回到焦点就真的很难
      // document.activeElement.blur();
      byId<HTMLInputElement>('linear-index-input').click();
    } else if (e.ctrlKey && e.altKey && e.which == 70) {
      // 打开voice feedback
      // f
      byId<HTMLInputElement>('voice-feedback-input').click();
    } else if (e.ctrlKey && e.altKey && e.which == 85) {
      // 打开voice cue
      // u
      byId<HTMLInputElement>('voice-cue-input').click();
    } else if (e.ctrlKey && e.altKey && e.which == 68) {
      // speak document
      // d
      speakDocument();
    } else if (e.ctrlKey && e.altKey && e.which == 69) {
      // 读console result
      // e
      byId<HTMLButtonElement>('speak-console-result').click();
    } else if (e.ctrlKey && e.altKey && e.which == 76) {
      // 读console log
      // l
      byId<HTMLButtonElement>('speak-console-log').click();
    } else if (e.ctrlKey && e.altKey && e.which == 67) {
      // 汇报光标位置
      // c
      cursorPosition();
    } else if (e.ctrlKey && e.altKey && e.which == 66) {
      // 打开console bar
      // b
      byId<HTMLButtonElement>('console-button').click();
    } else if (e.ctrlKey && e.altKey && e.which == 82) {
      // console bar 的运行按钮
      // r
      byId<HTMLButtonElement>('console-button-run').click();
    } else if (e.ctrlKey && e.altKey && e.which == 78) {
      // 打开夜间模式
      // n
      byId<HTMLInputElement>('night-mode-input').click();
    }
  });

  // 按下enter时光标移动，从这个函数我知道了keyup和keydown的区别，这里只能用keyup
  byId<HTMLInputElement>('showLineNumber').addEventListener(
    'keyup',
    handleEnter
  );
  byId<HTMLInputElement>('showLineNumber').addEventListener(
    'change',
    jumpToLine
  );

  function jumpToLine() {
    var x = byId<HTMLInputElement>('showLineNumber');
    const line = Number(x.value);
    if (
      Number.isInteger(line) &&
      line >= 1 &&
      line <= currentEditor().getModel()!.getLineCount()
    ) {
      useEditor.setState({ currentLineNumber: line });
      // cursorJumpToLine is imported from speech
      currentEditor().setSelection(new monaco.Selection(line, 1, line, 1));
      currentEditor().focus();
    } else {
      x.value = String(useEditor.getState().currentLineNumber);
      easySpeak('Your input is out of range');
      // alert("Input is out of range.");
    }
  }

  function handleEnter(e: KeyboardEvent) {
    if (e.keyCode == 13) {
      byId<HTMLInputElement>('showLineNumber').blur();
    }
  }
}
