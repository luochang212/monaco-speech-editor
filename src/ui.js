import {
  createElement,
  Files,
  CloudUpload,
  ListMusic,
  Settings2,
  ChevronDown,
  ChevronUp,
  FileCode2,
  Plus,
  SkipBack,
  SkipForward,
  AudioLines,
  SquareTerminal,
  History,
  ExternalLink,
  PanelsTopLeft
} from 'lucide';
import { isZh } from './i18n.js';
import { state } from './state.js';
import { easySpeak } from './speech.js';

// ═══════════════════════════════════════════════════════════
// sidebar
// ═══════════════════════════════════════════════════════════

function openLeftSideBar() {
  document.body.classList.add('sidebar-open');
}
function closeLeftSideBar() {
  document.body.classList.remove('sidebar-open');
  document
    .querySelectorAll('.left-nav-button')
    .forEach(x => x.classList.remove('active'));
}

export function clickLeftNav(evt, sidebarName) {
  // 选择对应tab的内容
  var i, tabcontent, tablinks;
  tabcontent = document.getElementsByClassName('tabcontent');
  for (i = 0; i < tabcontent.length; i++) {
    tabcontent[i].style.display = 'none';
  }

  document.getElementById(sidebarName).style.display = 'block';

  tablinks = document.getElementsByClassName('left-nav-button');
  for (var i = 0; i < tablinks.length; i++) {
    tablinks[i].className = tablinks[i].className.replace(' active', '');
  }

  evt.currentTarget.className += ' active';

  //控制sidebar的开关，因为closeLeftSideBar()内的语句，本节代码和上一节顺序不可对调
  state.leftSidebarSelected = state.leftSidebarSelect;
  state.leftSidebarSelect = sidebarName;
  if (state.leftSidebarStatus == 'c') {
    openLeftSideBar();
    state.leftSidebarStatus = 'o';
  } else if (state.leftSidebarSelected == state.leftSidebarSelect) {
    closeLeftSideBar();
    state.leftSidebarStatus = 'c';
    state.leftSidebarSelect = '';
  }
}

// collapse/expand section in sidebar
export function hideSection(evt, id) {
  const panel = document.getElementById(id);
  panel.hidden = !panel.hidden;
  evt.currentTarget.setAttribute('aria-expanded', String(!panel.hidden));
}
function rename(open) {
  const input = document.getElementById('editable-textarea');
  if (!open) input.blur();
  document.getElementById('header').hidden = !open;
  document
    .getElementById('hide-header')
    .setAttribute('aria-expanded', String(open));
  if (open) {
    input.readOnly = false;
    input.focus();
    input.select();
  }
}
export function hideHeader() {
  rename(document.getElementById('header').hidden);
}
export function initChrome() {
  const byId = id => document.getElementById(id);
  const zh = isZh();
  function icon(button, glyph, after = false) {
    const svg = createElement(glyph);
    svg.setAttribute('aria-hidden', 'true');
    if (after) button.append(svg);
    else button.prepend(svg);
  }
  for (const [id, glyph] of Object.entries({
    mark: AudioLines,
    'hide-header': FileCode2,
    'console-button-run': SquareTerminal,
    'console-button': ChevronUp,
    backward: SkipBack,
    forward: SkipForward,
    versions: History,
    'console-button-open-window': PanelsTopLeft,
    'console-button-open-tab': ExternalLink
  }))
    icon(byId(id), glyph);
  icon(byId('hide-header'), ChevronDown, true);
  byId('title-button-add').replaceChildren();
  icon(byId('title-button-add'), Plus);
  byId('sidebar-1')
    .querySelector('.sidebar-top-title')
    .append(byId('title-button-add'));
  document.querySelectorAll('.nav-title').forEach(button => {
    button.onclick = e => hideSection(e, button.getAttribute('aria-controls'));
    icon(button, ChevronDown, true);
  });
  byId('rename-done').onclick = () => {
    rename(false);
    byId('hide-header').focus();
  };
  byId('header').onkeydown = e => {
    if (e.key === 'Escape' || e.key === 'Enter') {
      e.preventDefault();
      if (e.key === 'Escape')
        byId('editable-textarea').value = byId('current-name').textContent;
      byId('rename-done').click();
    }
  };
  document.addEventListener('pointerdown', e => {
    if (!byId('header').hidden && !byId('filename').contains(e.target))
      rename(false);
  });
  byId('filename').onfocusout = e => {
    if (!byId('filename').contains(e.relatedTarget) && !byId('header').hidden)
      rename(false);
  };
  const reading = byId('reading-mode');
  reading.setAttribute('aria-label', zh ? '朗读模式' : 'Reading mode');
  byId('runtime').setAttribute('aria-label', zh ? '运行环境' : 'Runtime');
  if (zh) {
    Array.from(reading.options).forEach(
      (o, i) =>
        (o.textContent = [
          '自然朗读',
          '字符朗读',
          '代码朗读',
          '音乐朗读',
          '概览朗读'
        ][i])
    );
    Array.from(byId('runtime').options).forEach(
      (o, i) => (o.textContent = ['浏览器', 'JS Worker'][i])
    );
  }
  const engine = byId('runtime'),
    setting = byId('runtime-setting');
  setting.replaceChildren(
    ...Array.from(engine.options, o => o.cloneNode(true))
  );
  function choose(value) {
    engine.value = setting.value = value;
    byId('runtime-description').textContent =
      value === 'worker'
        ? zh
          ? '在独立线程中运行 JavaScript，无网页 DOM，10 秒后自动停止。'
          : 'Runs JavaScript without a DOM. Stops after 10 seconds.'
        : zh
          ? '在隔离的网页中运行 HTML 或 JavaScript，可操作 DOM。'
          : 'Runs HTML or JavaScript with a DOM in a sandboxed page.';
  }
  choose(engine.value);
  engine.onchange = () => choose(engine.value);
  setting.onchange = () => choose(setting.value);
  byId('font-size-input').onchange = e => {
    const fontSize = Number(e.target.value);
    for (const editor of state.editorArray)
      editor.updateOptions({
        fontSize,
        lineHeight: Math.round(fontSize * 1.6)
      });
  };
  document.addEventListener('keydown', e => {
    if (
      e.key === 'Escape' &&
      !document.querySelector('dialog[open]') &&
      byId('header').hidden &&
      !e.defaultPrevented &&
      e.target.closest('#left-sidebar,#left-nav')
    ) {
      const active = document.querySelector('.left-nav-button.active');
      active?.click();
      active?.focus();
    }
  });
  reading.onchange = () => {
    const active = document.querySelector('#mode-controller input:checked');
    const target = reading.value ? byId(reading.value + '-mode-input') : active;
    target?.click();
  };
  byId('mode-controller').addEventListener('click', () => {
    reading.value =
      document
        .querySelector('#mode-controller input:checked')
        ?.id.split('-')[0] || '';
  });
  document
    .querySelectorAll('.voice-controller button,#title-button-add')
    .forEach(b => (b.title = b.getAttribute('aria-label')));
}
export function initVoiceCue() {
  // voice cue toggle
  document
    .getElementById('voice-cue-input')
    .addEventListener('click', function () {
      if (document.getElementById('voice-cue-input').checked === true) {
        state.voiceCueToggle = true;
      } else {
        state.voiceCueToggle = false;
        easySpeak('close voice cue');
      }
    });

  // click switch
  document
    .getElementById('sidebar-4')
    .addEventListener('click', function (evt) {
      if (state.voiceCueToggle == true) {
        if (
          evt.target.tagName == 'INPUT' &&
          evt.target.id != 'rate' &&
          evt.target.id != 'pitch'
        ) {
          if (evt.target.checked == true) {
            // console.log(evt.target.parentElement.parentElement.innerText)
            easySpeak(
              'open' + evt.target.parentElement.parentElement.innerText
            );
          } else if (evt.target.checked == false) {
            easySpeak(
              'close' + evt.target.parentElement.parentElement.innerText
            );
          }
        }
      }
    });

  var allElem = document.all;
  var allBtns = [];
  var allSpans = [];
  var allLeftNavBtms = [];
  for (var i = 0; i < allElem.length; i++) {
    if (allElem[i].tagName == 'BUTTON') {
      // console.log(allElem[i].tagName);
      allBtns.push(allElem[i]);
    } else if (allElem[i].tagName == 'SPAN') {
      allSpans.push(allElem[i]);
    } else if (allElem[i].className == 'left-nav-button') {
      allLeftNavBtms.push(allElem[i]);
    }
  }
  // hover button
  for (var i = 0; i < allBtns.length; i++) {
    allBtns[i].addEventListener('mouseover', function (evt) {
      if (state.voiceCueToggle == true) {
        easySpeak(this.innerText + 'button');
      }
    });
  }
  // hover span
  for (var i = 0; i < allSpans.length; i++) {
    allSpans[i].addEventListener('mouseover', function (evt) {
      if (state.voiceCueToggle == true) {
        easySpeak(this.innerText);
      }
    });
  }

  // 手动加的提示音
  // click
  document
    .getElementById('left-nav-button-1')
    .addEventListener('click', function (evt) {
      if (state.voiceCueToggle == true) {
        easySpeak('you click explorer navigation button');
      }
    });
  document
    .getElementById('left-nav-button-2')
    .addEventListener('click', function (evt) {
      if (state.voiceCueToggle == true) {
        easySpeak('you click upload navigation button');
      }
    });
  document
    .getElementById('left-nav-button-3')
    .addEventListener('click', function (evt) {
      if (state.voiceCueToggle == true) {
        easySpeak('you click feature list navigation button');
      }
    });
  document
    .getElementById('left-nav-button-4')
    .addEventListener('click', function (evt) {
      if (state.voiceCueToggle == true) {
        easySpeak('you click setting navigation button');
      }
    });
  document
    .getElementById('editable-textarea')
    .addEventListener('dblclick', function (evt) {
      if (state.voiceCueToggle == true) {
        easySpeak(
          'you can modify the file name now, click outside of the text box to submit your input.'
        );
      }
    });

  // mouseover
  document
    .getElementById('left-nav-button-1')
    .addEventListener('mouseover', function (evt) {
      if (state.voiceCueToggle == true) {
        easySpeak('explorer navigation button');
      }
    });
  document
    .getElementById('left-nav-button-2')
    .addEventListener('mouseover', function (evt) {
      if (state.voiceCueToggle == true) {
        easySpeak('upload navigation button');
      }
    });
  document
    .getElementById('left-nav-button-3')
    .addEventListener('mouseover', function (evt) {
      if (state.voiceCueToggle == true) {
        easySpeak('feature list navigation button');
      }
    });
  document
    .getElementById('left-nav-button-4')
    .addEventListener('mouseover', function (evt) {
      if (state.voiceCueToggle == true) {
        easySpeak('setting navigation button');
      }
    });
  document
    .getElementById('editable-textarea')
    .addEventListener('mouseover', function (evt) {
      if (state.voiceCueToggle == true) {
        easySpeak('file name text area, double click to modify the file name');
      }
    });
}

// ═══════════════════════════════════════════════════════════
// 事件监听器初始化（sidebar nav buttons, resize, etc.）
// ═══════════════════════════════════════════════════════════

export function initSidebarNav() {
  document.documentElement.lang = isZh() ? 'zh-CN' : 'en';
  const buttons = document.querySelectorAll('.left-nav-button');
  const labels = isZh()
    ? ['文件管理', '上传文件', '功能列表', '设置']
    : ['Explorer', 'Upload', 'Features', 'Settings'];
  buttons.forEach((b, i) => {
    b.title = labels[i];
    b.setAttribute('aria-label', labels[i]);
    const icon = createElement([Files, CloudUpload, ListMusic, Settings2][i]);
    icon.setAttribute('aria-hidden', 'true');
    b.append(icon);
    b.onclick = e => {
      clickLeftNav(e, b.getAttribute('aria-controls'));
      document.getElementById('left-sidebar').scrollTop = 0;
      document.getElementById('left-sidebar').inert =
        state.leftSidebarStatus === 'c';
      buttons.forEach(x =>
        x.setAttribute('aria-expanded', String(x.classList.contains('active')))
      );
    };
  });
  for (const [selector, en, zh] of [
    ['#play', 'Play or pause', '播放或暂停'],
    ['#backward', 'Previous line', '上一行'],
    ['#forward', 'Next line', '下一行'],
    ['#title-button-add', 'New file', '新建文件'],
    ['.language-picker', 'Language', '语言'],
    ['.voice-select', 'Voice', '语音'],
    ['#showLineNumber', 'Jump to line', '跳到行'],
    ['#editable-textarea', 'File name', '文件名']
  ])
    document
      .querySelector(selector)
      .setAttribute('aria-label', isZh() ? zh : en);
}
