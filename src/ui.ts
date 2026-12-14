import { byId } from './dom.ts';
import {
  createElement,
  ChevronDown,
  ChevronUp,
  FileCode2,
  Plus,
  SkipBack,
  SkipForward,
  AudioLines,
  SquareTerminal,
  History
} from 'lucide';
import { isZh } from './i18n.ts';
import { useSpeech } from './state.ts';
import { easySpeak } from './speech.ts';

// ═══════════════════════════════════════════════════════════
// sidebar
// ═══════════════════════════════════════════════════════════

// collapse/expand section in sidebar
export function hideSection(evt: Event, id: string) {
  const panel = byId(id);
  panel.hidden = !panel.hidden;
  (evt.currentTarget as HTMLElement).setAttribute(
    'aria-expanded',
    String(!panel.hidden)
  );
}
export function initChrome() {
  function icon(
    button: HTMLElement,
    glyph: Parameters<typeof createElement>[0],
    after = false
  ) {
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
    versions: History
  }))
    icon(byId(id), glyph);
  icon(byId<HTMLButtonElement>('hide-header'), ChevronDown, true);
  byId<HTMLButtonElement>('title-button-add').replaceChildren();
  icon(byId<HTMLButtonElement>('title-button-add'), Plus);
  document.querySelectorAll<HTMLElement>('.nav-title').forEach(button => {
    button.onclick = e => hideSection(e, button.getAttribute('aria-controls')!);
    icon(button, ChevronDown, true);
  });
  document.addEventListener('keydown', e => {
    if (
      e.key === 'Escape' &&
      !document.querySelector('dialog[open]') &&
      byId('header').hidden &&
      !e.defaultPrevented &&
      e.target instanceof Element &&
      e.target.closest('#left-sidebar,#left-nav')
    ) {
      const active = document.querySelector<HTMLElement>(
        '.left-nav-button.active'
      );
      active?.click();
      active?.focus();
    }
  });
  document
    .querySelectorAll<HTMLElement>('.voice-controller button,#title-button-add')
    .forEach(b => (b.title = b.getAttribute('aria-label') ?? ''));
}
export function initVoiceCue() {
  // voice cue toggle
  byId<HTMLInputElement>('voice-cue-input').addEventListener(
    'click',
    function () {
      if (byId<HTMLInputElement>('voice-cue-input').checked === true) {
        useSpeech.setState({ voiceCueToggle: true });
      } else {
        useSpeech.setState({ voiceCueToggle: false });
        easySpeak('close voice cue');
      }
    }
  );

  // click switch
  byId('sidebar-4').addEventListener('click', function (evt) {
    if (useSpeech.getState().voiceCueToggle == true) {
      if (
        evt.target instanceof HTMLInputElement &&
        evt.target.id != 'rate' &&
        evt.target.id != 'pitch'
      ) {
        if (evt.target.checked == true) {
          // console.log(evt.target.parentElement!.parentElement!.innerText)
          easySpeak(
            'open' + evt.target.parentElement!.parentElement!.innerText
          );
        } else if (evt.target.checked == false) {
          easySpeak(
            'close' + evt.target.parentElement!.parentElement!.innerText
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
      if (useSpeech.getState().voiceCueToggle == true) {
        easySpeak((evt.currentTarget as HTMLElement).innerText + 'button');
      }
    });
  }
  // hover span
  for (var i = 0; i < allSpans.length; i++) {
    allSpans[i].addEventListener('mouseover', function (evt) {
      if (useSpeech.getState().voiceCueToggle == true) {
        easySpeak((evt.currentTarget as HTMLElement).innerText);
      }
    });
  }

  // 手动加的提示音
  // click
  byId<HTMLButtonElement>('left-nav-button-1').addEventListener(
    'click',
    function () {
      if (useSpeech.getState().voiceCueToggle == true) {
        easySpeak('you click explorer navigation button');
      }
    }
  );
  byId<HTMLButtonElement>('left-nav-button-2').addEventListener(
    'click',
    function () {
      if (useSpeech.getState().voiceCueToggle == true) {
        easySpeak('you click upload navigation button');
      }
    }
  );
  byId<HTMLButtonElement>('left-nav-button-3').addEventListener(
    'click',
    function () {
      if (useSpeech.getState().voiceCueToggle == true) {
        easySpeak('you click feature list navigation button');
      }
    }
  );
  byId<HTMLButtonElement>('left-nav-button-4').addEventListener(
    'click',
    function () {
      if (useSpeech.getState().voiceCueToggle == true) {
        easySpeak('you click setting navigation button');
      }
    }
  );
  byId<HTMLInputElement>('editable-textarea').addEventListener(
    'dblclick',
    function () {
      if (useSpeech.getState().voiceCueToggle == true) {
        easySpeak(
          'you can modify the file name now, click outside of the text box to submit your input.'
        );
      }
    }
  );

  // mouseover
  byId<HTMLButtonElement>('left-nav-button-1').addEventListener(
    'mouseover',
    function () {
      if (useSpeech.getState().voiceCueToggle == true) {
        easySpeak('explorer navigation button');
      }
    }
  );
  byId<HTMLButtonElement>('left-nav-button-2').addEventListener(
    'mouseover',
    function () {
      if (useSpeech.getState().voiceCueToggle == true) {
        easySpeak('upload navigation button');
      }
    }
  );
  byId<HTMLButtonElement>('left-nav-button-3').addEventListener(
    'mouseover',
    function () {
      if (useSpeech.getState().voiceCueToggle == true) {
        easySpeak('feature list navigation button');
      }
    }
  );
  byId<HTMLButtonElement>('left-nav-button-4').addEventListener(
    'mouseover',
    function () {
      if (useSpeech.getState().voiceCueToggle == true) {
        easySpeak('setting navigation button');
      }
    }
  );
  byId<HTMLInputElement>('editable-textarea').addEventListener(
    'mouseover',
    function () {
      if (useSpeech.getState().voiceCueToggle == true) {
        easySpeak('file name text area, double click to modify the file name');
      }
    }
  );
}

// ═══════════════════════════════════════════════════════════
// 事件监听器初始化（sidebar nav buttons, resize, etc.）
// ═══════════════════════════════════════════════════════════

export function initSidebarNav() {
  document.documentElement.lang = isZh() ? 'zh-CN' : 'en';
  for (const [selector, en, zh] of [
    ['#play', 'Play or pause', '播放或暂停'],
    ['#backward', 'Previous line', '上一行'],
    ['#forward', 'Next line', '下一行'],
    ['#title-button-add', 'New file', '新建文件'],

    ['#showLineNumber', 'Jump to line', '跳到行'],
    ['#editable-textarea', 'File name', '文件名']
  ])
    document
      .querySelector(selector)!
      .setAttribute('aria-label', isZh() ? zh : en);
}
