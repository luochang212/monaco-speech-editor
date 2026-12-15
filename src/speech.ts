import { byId } from './dom.ts';
import playIcon from '../images/play-solid.svg';
import pauseIcon from '../images/pause-solid.svg';
import { isZh } from './i18n.ts';
import { overview } from './overview.ts';
import { parts, chord, audioContext } from './music.ts';
import { useEditor, useSpeech, currentEditor, activeFile } from './state.ts';
import * as monaco from 'monaco-editor';

// ── 语音合成全局（模块内） ──

var synth = window.speechSynthesis;

var speechId = 0;
// ═══════════════════════════════════════════════════════════
//                         (/^▽^)/
//                      SPEECH SYNTHESIS!
// ═══════════════════════════════════════════════════════════

function easySpeak(val: string) {
  start(val, false);
}

const punctuation = Object.fromEntries(
  Array.from(' !"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~').map((c, i) => [
    c,
    '空格 感叹号 双引号 井号 美元符 百分号 与号 单引号 左圆括号 右圆括号 星号 加号 逗号 减号 点 斜杠 冒号 分号 小于 等于 大于 问号 艾特 左方括号 反斜杠 右方括号 插入符 下划线 反引号 左花括号 竖线 右花括号 波浪号'.split(
      ' '
    )[i]
  ])
);
// character mode
function charSpeak(val: string) {
  if (isZh())
    return Array.from(
      val,
      c => punctuation[c] || (/[A-Z]/.test(c) ? '大写 ' + c : c)
    ).join(' ');
  var res = '';
  for (var i = 0; i < val.length; i++) {
    var temp = val[i];
    switch (temp) {
      case ' ':
        temp = 'space';
        break;
      case '!':
        temp = 'exclamation mark';
        break;
      case '\"':
        temp = 'quotation mark';
        break;
      case '#':
        temp = 'number sign';
        break;
      case '$':
        temp = 'dollar sign';
        break;
      case '%':
        temp = 'percent sign';
        break;
      case '&':
        temp = 'ampersand';
        break;
      case "'":
        temp = 'apostrophe';
        break;
      case '(':
        temp = 'left parenthesis';
        break;
      case ')':
        temp = 'right parenthesis';
        break;
      case '*':
        temp = 'asterisk';
        break;
      case '+':
        temp = 'plus sign';
        break;
      case ',':
        temp = 'comma';
        break;
      case '-':
        temp = 'hyphen';
        break;
      case '.':
        temp = 'full stop';
        break;
      case '/':
        temp = 'solidus';
        break;
      case ':':
        temp = 'colon';
        break;
      case ';':
        temp = 'semicolon';
        break;
      case '<':
        temp = 'less than sign';
        break;
      case '=':
        temp = 'equals sign';
        break;
      case '>':
        temp = 'greater than sign';
        break;
      case '?':
        temp = 'question mark';
        break;
      case '@':
        temp = 'at sign';
        break;
      case 'A':
        temp = 'capital a';
        break;
      case 'B':
        temp = 'capital b';
        break;
      case 'C':
        temp = 'capital c';
        break;
      case 'D':
        temp = 'capital d';
        break;
      case 'E':
        temp = 'capital e';
        break;
      case 'F':
        temp = 'capital f';
        break;
      case 'G':
        temp = 'capital g';
        break;
      case 'H':
        temp = 'capital h';
        break;
      case 'I':
        temp = 'capital i';
        break;
      case 'J':
        temp = 'capital j';
        break;
      case 'K':
        temp = 'capital k';
        break;
      case 'L':
        temp = 'capital l';
        break;
      case 'M':
        temp = 'capital m';
        break;
      case 'N':
        temp = 'capital n';
        break;
      case 'O':
        temp = 'capital o';
        break;
      case 'P':
        temp = 'capital p';
        break;
      case 'Q':
        temp = 'capital q';
        break;
      case 'R':
        temp = 'capital r';
        break;
      case 'S':
        temp = 'capital s';
        break;
      case 'T':
        temp = 'capital t';
        break;
      case 'U':
        temp = 'capital u';
        break;
      case 'V':
        temp = 'capital v';
        break;
      case 'W':
        temp = 'capital w';
        break;
      case 'X':
        temp = 'capital x';
        break;
      case 'Y':
        temp = 'capital y';
        break;
      case 'Z':
        temp = 'capital z';
        break;
      case '[':
        temp = 'left square bracket';
        break;
      case '\\':
        temp = 'reverse solidus';
        break;
      case ']':
        temp = 'right square bracket';
        break;
      case '^':
        temp = 'circumflex accent';
        break;
      case '_':
        temp = 'low line';
        break;
      case '`':
        temp = 'grave accent';
        break;
      case '{':
        temp = 'left curly bracket';
        break;
      case '|':
        temp = 'vertical line';
        break;
      case '}':
        temp = 'right curly bracket';
        break;
      case '~':
        temp = 'tilde';
        break;
      default:
        temp = val[i];
    }
    res += temp + ' ';
  }
  return res;
}

// code mode
function codeSpeak(val: string) {
  if (isZh())
    return Array.from(val, c =>
      c !== ' ' && punctuation[c] ? ' ' + punctuation[c] + ' ' : c
    ).join('');
  // important symbols won't be ignored
  // 重要的符号不省略
  // 部分采取charSpeak的策略，但是没有在每个字符之间都加空格，只在转成文字的符号前后加了空格
  var res = '';
  for (var i = 0; i < val.length; i++) {
    var temp = val[i];
    switch (temp) {
      case '!':
        temp = ' exclamation ';
        break;
      case '\"':
        temp = ' quotation ';
        break;
      case '#':
        temp = ' number sign ';
        break;
      case '$':
        temp = ' dollar sign ';
        break;
      case '%':
        temp = ' percent ';
        break;
      case '&':
        temp = ' ampersand ';
        break;
      case "'":
        temp = ' apostrophe ';
        break;
      case '(':
        temp = ' left parenthesis ';
        break;
      case ')':
        temp = ' right parenthesis ';
        break;
      case '*':
        temp = ' asterisk ';
        break;
      case '+':
        temp = ' plus ';
        break;
      case ',':
        temp = ' comma ';
        break;
      case '-':
        temp = ' hyphen ';
        break;
      case '.':
        temp = ' full stop ';
        break;
      case '/':
        temp = ' solidus ';
        break;
      case ':':
        temp = ' colon ';
        break;
      case ';':
        temp = ' semicolon ';
        break;
      case '<':
        temp = ' less than ';
        break;
      case '=':
        temp = ' equals ';
        break;
      case '>':
        temp = ' greater than ';
        break;
      case '?':
        temp = ' question mark ';
        break;
      case '@':
        temp = ' at ';
        break;
      case '[':
        temp = ' left square bracket ';
        break;
      case '\\':
        temp = ' reverse solidus ';
        break;
      case ']':
        temp = ' right square bracket ';
        break;
      case '^':
        temp = ' circumflex accent ';
        break;
      case '_':
        temp = ' low line ';
        break;
      case '`':
        temp = ' grave accent ';
        break;
      case '{':
        temp = ' left curly bracket ';
        break;
      case '|':
        temp = ' vertical line ';
        break;
      case '}':
        temp = ' right curly bracket ';
        break;
      case '~':
        temp = ' tilde ';
        break;
      default:
        temp = val[i];
    }
    res += temp;
  }
  return res;
}

let stopNotes: (() => void) | null;
function start(value: string, music: boolean) {
  doStop();
  const id = speechId;
  useSpeech.setState({ musicToggle: music });
  if (music && window.AudioContext) audioContext().resume();
  const stream = parts(value, music);
  useSpeech.setState({ playing: true });
  byId<HTMLImageElement>('play-pause').src = pauseIcon;
  function next() {
    if (id !== speechId) return;
    stopNotes = null;
    const part = stream.next().value;
    if (!part) {
      doStop();
      return;
    }
    if (part.notes && window.AudioContext) {
      stopNotes = chord(part.notes, useSpeech.getState().rate, next);
      return;
    }
    const text = music ? codeSpeak(part.text || 'symbol') : (part.text ?? '');
    const fallback = () => {
      if (id === speechId) {
        byId('speech-status').textContent = text;
        doStop();
      }
    };
    if (!synth) {
      fallback();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    const chinese =
      /\p{Script=Han}/u.test(text) || (!/[a-z]/i.test(text) && isZh());
    const lang = chinese ? 'zh-CN' : 'en-US';
    const preferred = chinese ? /婷婷|ting[ -]?ting/i : /samantha/i;
    const voice =
      useSpeech.getState().voice ??
      synth.getVoices().find(v => v.lang === lang && preferred.test(v.name));
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || lang;
    utterance.pitch = useSpeech.getState().pitch;
    utterance.rate = useSpeech.getState().rate;
    utterance.onend = next;
    utterance.onerror = fallback;
    synth.speak(utterance);
  }
  next();
}
function musicSpeak(value: string) {
  start(value, true);
}
function summary(line?: number) {
  return overview(
    currentEditor().getModel()!,
    activeFile().fileName,
    isZh(),
    line
  );
}
function speakDocument() {
  // console.log(myEditor);
  if (useSpeech.getState().modeController == 'easySpeak') {
    easySpeak(currentEditor().getValue());
  } else if (useSpeech.getState().modeController == 'charSpeak') {
    easySpeak(charSpeak(currentEditor().getValue()));
  } else if (useSpeech.getState().modeController == 'codeSpeak') {
    easySpeak(codeSpeak(currentEditor().getValue()));
  } else if (useSpeech.getState().modeController == 'overSpeak') {
    easySpeak(summary());
  } else if (useSpeech.getState().modeController == 'musicSpeak') {
    musicSpeak(currentEditor().getValue());
  } else {
    console.log('Something wrong in speakDocument()');
  }
}

function speakByLine(line_number: number) {
  if (useSpeech.getState().modeController == 'easySpeak') {
    easySpeak(currentEditor().getModel()!.getLineContent(line_number));
  } else if (useSpeech.getState().modeController == 'charSpeak') {
    easySpeak(
      charSpeak(currentEditor().getModel()!.getLineContent(line_number))
    );
  } else if (useSpeech.getState().modeController == 'codeSpeak') {
    easySpeak(
      codeSpeak(currentEditor().getModel()!.getLineContent(line_number))
    );
  } else if (useSpeech.getState().modeController == 'overSpeak') {
    easySpeak(summary(Number(line_number)));
  } else if (useSpeech.getState().modeController == 'musicSpeak') {
    musicSpeak(currentEditor().getModel()!.getLineContent(line_number));
  } else {
    console.log('Something wrong in speakByLine()');
  }
}

function speakByLineFunc() {
  var lineNumber = prompt('Please input the line number:', '');
  if (lineNumber == null || lineNumber == '') {
    easySpeak("You didn't input anything");
    // alert("Please input something!");
  } else {
    const n = Number(lineNumber);
    if (
      Number.isInteger(n) &&
      n >= 1 &&
      n <= currentEditor().getModel()!.getLineCount()
    )
      speakByLine(n);
    else easySpeak(isZh() ? '行号超出范围' : 'Line out of range');
  }
}

function cursorPosition() {
  easySpeak(
    'Line number is ' +
      currentEditor().getPosition()!.lineNumber +
      'and column number is ' +
      currentEditor().getPosition()!.column
  );
  // alert('Line number: ' + editor.getPosition()!.lineNumber);
}

// cursor focus
function cursorJumpToLine(line_number: number) {
  currentEditor().setSelection(
    new monaco.Selection(line_number, 1, line_number, 1)
  );
  currentEditor().focus();
}

function clickJumpToLine() {
  var lineNumber = prompt('Please input the line number:', '');
  var lineNumber_int = parseInt(lineNumber ?? '', 10); // parseInt: string to int
  if (lineNumber == null || lineNumber == '') {
    easySpeak("You didn't input anything");
  } else if (
    lineNumber_int < 1 ||
    lineNumber_int > currentEditor().getModel()!.getLineCount()
  ) {
    easySpeak('Your input is out of range');
  } else {
    cursorJumpToLine(lineNumber_int);
  }
}

// 因为变量pauseResume无法传出，故把doPauseResume函数从script.js迁来这儿
function doPauseResume() {
  if (!useSpeech.getState().paused) {
    synth?.pause();
    if (stopNotes) audioContext().suspend();
    byId<HTMLImageElement>('play-pause').src = playIcon;
    // byId('control-button').setAttribute("class", "play");
    useSpeech.setState({ paused: true });
  } else {
    synth?.resume();
    if (stopNotes) audioContext().resume();
    byId<HTMLImageElement>('play-pause').src = pauseIcon;
    // byId('control-button').setAttribute("class", "pause");
    useSpeech.setState({ paused: false });
  }
  return false;
}

function doStop() {
  useSpeech.setState({ paused: false });
  speechId++; // 使当前 utterance 的 onend 失效，防止竞态
  useSpeech.setState({ musicToggle: false });
  stopNotes?.();
  stopNotes = null;
  synth?.cancel();
  if (synth?.paused) synth.resume();
  useSpeech.setState({ playing: false });
  byId<HTMLImageElement>('play-pause').src = playIcon;
  return false;
}

function play() {
  if (useSpeech.getState().playing) {
    doPauseResume();
    return;
  }
  const editor = currentEditor();
  const selection = editor.getSelection();
  const mode = useSpeech.getState().modeController;
  if (selection && !selection.isEmpty() && mode !== 'overSpeak') {
    const text = editor.getModel()!.getValueInRange(selection);
    if (mode === 'musicSpeak') musicSpeak(text);
    else
      easySpeak(
        mode === 'charSpeak'
          ? charSpeak(text)
          : mode === 'codeSpeak'
            ? codeSpeak(text)
            : text
      );
    return;
  }
  const line = editor.getPosition()!.lineNumber;
  if (
    !currentEditor().getModel()!.getLineContent(line).trim() &&
    useSpeech.getState().modeController !== 'overSpeak'
  ) {
    easySpeak(isZh() ? '空行' : 'This line is empty');
    return;
  }
  speakByLine(line);
}

function backward() {
  doStop();
  if (useEditor.getState().currentLineNumber <= 1) {
    easySpeak(isZh() ? '已经是第一行' : 'This is the first line');
    // alert("This is the first line.");
    return -1;
  } else {
    useEditor.setState(s => ({ currentLineNumber: s.currentLineNumber - 1 }));
    cursorJumpToLine(useEditor.getState().currentLineNumber);
  }
  byId<HTMLInputElement>('showLineNumber').value = String(
    useEditor.getState().currentLineNumber
  );
}

function forward() {
  doStop();
  // 可恶，摩纳哥里的变量只能进不能出，我都忘了
  // 摩纳哥的这个限制让这里出了奇怪的bug
  // 啥bug呢？就是用快捷键换行的时候会迷之把play()当暂停使用，这是因为一个语音进程没有自然结束，clickNumber没有归零
  // 在doStop里手动置零就可以了
  // 整了半天才想起来这个设定
  // 我还呆呆地去script.js里加了一句clickNumber = 0;
  var maxLine = currentEditor().getModel()!.getLineCount();
  if (useEditor.getState().currentLineNumber >= maxLine) {
    easySpeak(isZh() ? '已经是最后一行' : 'This is the last line');
    // alert("This is the last line.");
    return -1;
  } else {
    useEditor.setState(s => ({ currentLineNumber: s.currentLineNumber + 1 }));
    cursorJumpToLine(useEditor.getState().currentLineNumber);
  }
  byId<HTMLInputElement>('showLineNumber').value = String(
    useEditor.getState().currentLineNumber
  );
}

// ═══════════════════════════════════════════════════════════
//  集中导出所有被外部模块调用的函数
// ═══════════════════════════════════════════════════════════

export {
  easySpeak,
  charSpeak,
  codeSpeak,
  musicSpeak,
  speakDocument,
  speakByLine,
  speakByLineFunc,
  cursorPosition,
  cursorJumpToLine,
  clickJumpToLine,
  doPauseResume,
  doStop,
  play,
  backward,
  forward
  // 纯函数也被 spotlight / linear-index 用
};
