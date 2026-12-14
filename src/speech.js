import playIcon from '../images/play-solid.svg';
import pauseIcon from '../images/pause-solid.svg';
import { isZh } from './i18n.js';
import { overview } from './overview.js';
import { parts, chord, audioContext } from './music.js';
import { state } from './state.js';
import * as monaco from 'monaco-editor';

// ── 语音合成全局（模块内） ──

var synth = window.speechSynthesis;

var pauseResume = 'R';
var speechId = 0;
var voiceSelect = document.querySelector('.voice-select');

var pitch = document.querySelector('#pitch');
var pitchValue = document.querySelector('.pitch-value');
var rate = document.querySelector('#rate');
var rateValue = document.querySelector('.rate-value');

var voices = [];

function populateVoiceList() {
  if (!synth) return;
  voices = synth.getVoices().sort(function (a, b) {
    const aname = a.name.toUpperCase(),
      bname = b.name.toUpperCase();
    if (aname < bname) return -1;
    else if (aname == bname) return 0;
    else return +1;
  });
  var selectedIndex = voices.findIndex(
    v => v.name === voiceSelect.selectedOptions[0]?.dataset.name
  );
  if (selectedIndex < 0)
    selectedIndex = voices.findIndex(v =>
      v.lang.startsWith(isZh() ? 'zh' : 'en')
    );
  if (selectedIndex < 0)
    selectedIndex = Math.max(
      0,
      voices.findIndex(v => v.default)
    );
  voiceSelect.innerHTML = '';
  for (var i = 0; i < voices.length; i++) {
    var option = document.createElement('option');
    option.textContent = voices[i].name + ' (' + voices[i].lang + ')';

    if (voices[i].default) {
      option.textContent += ' -- DEFAULT';
    }

    option.setAttribute('data-lang', voices[i].lang);
    option.setAttribute('data-name', voices[i].name);
    voiceSelect.appendChild(option);
  }
  voiceSelect.selectedIndex = selectedIndex;
}

populateVoiceList();
if (synth) {
  speechSynthesis.onvoiceschanged = populateVoiceList;
}

pitch.onchange = function () {
  pitchValue.textContent = pitch.value;
};

rate.onchange = function () {
  rateValue.textContent = rate.value;
};

// ═══════════════════════════════════════════════════════════
//                         (/^▽^)/
//                      SPEECH SYNTHESIS!
// ═══════════════════════════════════════════════════════════

function easySpeak(val) {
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
function charSpeak(val) {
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
function codeSpeak(val) {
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

let stopNotes;
function start(value, music) {
  doStop();
  const id = speechId;
  state.musicToggle = music;
  if (music && window.AudioContext) audioContext().resume();
  const stream = parts(value, music);
  state.clickNumber = 1;
  document.getElementById('play-pause').src = pauseIcon;
  function next() {
    if (id !== speechId) return;
    stopNotes = null;
    const part = stream.next().value;
    if (!part) {
      doStop();
      return;
    }
    if (part.notes && window.AudioContext) {
      stopNotes = chord(part.notes, Number(rate.value), next);
      return;
    }
    const text = music ? codeSpeak(part.text || 'symbol') : part.text;
    const fallback = () => {
      if (id === speechId) {
        document.getElementById('speech-status').textContent = text;
        doStop();
      }
    };
    if (!synth) {
      fallback();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices[voiceSelect.selectedIndex];
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || (isZh() ? 'zh-CN' : 'en-US');
    utterance.pitch = Number(pitch.value);
    utterance.rate = Number(rate.value);
    utterance.onend = next;
    utterance.onerror = fallback;
    synth.speak(utterance);
  }
  next();
}
function musicSpeak(value) {
  start(value, true);
}
function summary(line) {
  return overview(
    state.myEditor.getModel(),
    state.fileArray[state.findActiveEditor() - 1].fileName,
    isZh(),
    line
  );
}
function speakDocument() {
  // console.log(myEditor);
  if (state.modeController == 'easySpeak') {
    easySpeak(state.myEditor.getValue());
  } else if (state.modeController == 'charSpeak') {
    easySpeak(charSpeak(state.myEditor.getValue()));
  } else if (state.modeController == 'codeSpeak') {
    easySpeak(codeSpeak(state.myEditor.getValue()));
  } else if (state.modeController == 'overSpeak') {
    easySpeak(summary());
  } else if (state.modeController == 'musicSpeak') {
    musicSpeak(state.myEditor.getValue());
  } else {
    console.log('Something wrong in speakDocument()');
  }
}

function speakByLine(line_number) {
  if (state.modeController == 'easySpeak') {
    easySpeak(state.myEditor.getModel().getLineContent(line_number));
  } else if (state.modeController == 'charSpeak') {
    easySpeak(charSpeak(state.myEditor.getModel().getLineContent(line_number)));
  } else if (state.modeController == 'codeSpeak') {
    easySpeak(codeSpeak(state.myEditor.getModel().getLineContent(line_number)));
  } else if (state.modeController == 'overSpeak') {
    easySpeak(summary(Number(line_number)));
  } else if (state.modeController == 'musicSpeak') {
    musicSpeak(state.myEditor.getModel().getLineContent(line_number));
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
      n <= state.myEditor.getModel().getLineCount()
    )
      speakByLine(n);
    else easySpeak(isZh() ? '行号超出范围' : 'Line out of range');
  }
}

function cursorPosition() {
  easySpeak(
    'Line number is ' +
      state.myEditor.getPosition().lineNumber +
      'and column number is ' +
      state.myEditor.getPosition().column
  );
  // alert('Line number: ' + editor.getPosition().lineNumber);
}

// cursor focus
function cursorJumpToLine(line_number) {
  state.myEditor.setSelection(
    new monaco.Selection(line_number, 1, line_number, 1)
  );
  state.myEditor.focus();
}

function clickJumpToLine() {
  var lineNumber = prompt('Please input the line number:', '');
  var lineNumber_int = parseInt(lineNumber, 10); // parseInt: string to int
  if (lineNumber == null || lineNumber == '') {
    easySpeak("You didn't input anything");
  } else if (
    lineNumber_int < 1 ||
    lineNumber_int > state.myEditor.getModel().getLineCount()
  ) {
    easySpeak('Your input is out of range');
  } else {
    cursorJumpToLine(lineNumber_int);
  }
}

// 因为变量pauseResume无法传出，故把doPauseResume函数从script.js迁来这儿
function doPauseResume() {
  if (pauseResume == 'R') {
    synth?.pause();
    if (stopNotes) audioContext().suspend();
    document.getElementById('play-pause').src = playIcon;
    // document.getElementById('control-button').setAttribute("class", "play");
    pauseResume = 'P';
  } else if (pauseResume == 'P') {
    synth?.resume();
    if (stopNotes) audioContext().resume();
    document.getElementById('play-pause').src = pauseIcon;
    // document.getElementById('control-button').setAttribute("class", "pause");
    pauseResume = 'R';
  } else {
    console.log('Unknown state...');
  }
  return false;
}

function doStop() {
  pauseResume = 'R';
  speechId++; // 使当前 utterance 的 onend 失效，防止竞态
  state.musicToggle = false;
  stopNotes?.();
  stopNotes = null;
  synth?.cancel();
  if (synth?.paused) synth.resume();
  state.clickNumber = 0;
  document.getElementById('play-pause').src = playIcon;
  return false;
}

function play() {
  if (state.clickNumber) {
    doPauseResume();
    return;
  }
  const line = state.myEditor.getPosition().lineNumber;
  if (
    !state.myEditor.getModel().getLineContent(line).trim() &&
    state.modeController !== 'overSpeak'
  ) {
    easySpeak(isZh() ? '空行' : 'This line is empty');
    return;
  }
  speakByLine(line);
}

function backward() {
  doStop();
  if (state.currentLineNumber <= 1) {
    easySpeak('This is the first line');
    // alert("This is the first line.");
    return -1;
  } else {
    state.currentLineNumber--;
    cursorJumpToLine(state.currentLineNumber);
  }
  document.getElementById('showLineNumber').value = state.currentLineNumber;
}

function forward() {
  doStop();
  // 可恶，摩纳哥里的变量只能进不能出，我都忘了
  // 摩纳哥的这个限制让这里出了奇怪的bug
  // 啥bug呢？就是用快捷键换行的时候会迷之把play()当暂停使用，这是因为一个语音进程没有自然结束，clickNumber没有归零
  // 在doStop里手动置零就可以了
  // 整了半天才想起来这个设定
  // 我还呆呆地去script.js里加了一句clickNumber = 0;
  var maxLine = state.myEditor.getModel().getLineCount();
  if (state.currentLineNumber >= maxLine) {
    easySpeak('This is the last line');
    // alert("This is the last line.");
    return -1;
  } else {
    state.currentLineNumber++;
    cursorJumpToLine(state.currentLineNumber);
  }
  document.getElementById('showLineNumber').value = state.currentLineNumber;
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
  forward,
  // 纯函数也被 spotlight / linear-index 用
  populateVoiceList
};
