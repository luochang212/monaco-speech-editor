import { state } from './state.js';
import { easySpeak, doStop } from './speech.js';
import { isZh, t } from './i18n.js';

export function bindPicker(prefix, overlayId, title, labels, activate) {
  const canvas = document.getElementById(prefix + '-canvas');
  const trigger = document.getElementById(prefix + '-input');
  const overlay = document.getElementById(overlayId);
  const items = Array.from(canvas.children).slice(1, -1);
  canvas.tabIndex = -1;
  canvas.setAttribute('role', 'listbox');
  canvas.setAttribute('aria-label', title);
  trigger.setAttribute('aria-controls', canvas.id);
  let selected = 0,
    previous;
  function display() {
    const text = labels();
    items.forEach((item, i) => {
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(i === selected));
      item.textContent = text[i];
    });
    canvas.setAttribute('aria-activedescendant', items[selected].id);
    canvas.scrollTop = items[selected].offsetTop - items[0].offsetTop;
    if (!state.mute) easySpeak(text[selected]);
  }
  function close() {
    canvas.style.display = overlay.style.display = 'none';
    trigger.checked = false;
    doStop();
    previous?.focus();
  }
  overlay.onclick = close;
  trigger.onclick = () => {
    if (!trigger.checked) {
      close();
      return;
    }
    previous = document.activeElement;
    selected = 0;
    canvas.style.display = overlay.style.display = 'block';
    display();
    canvas.focus();
  };
  items.forEach(
    (item, i) =>
      (item.onclick = () => {
        if (selected === i) activate(i, close, display);
        else {
          selected = i;
          display();
        }
      })
  );
  canvas.onkeydown = e => {
    if (['Control', 'Alt', 'Meta', 'Shift'].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    switch (e.key) {
      case 'ArrowUp':
        selected = Math.max(0, selected - 1);
        break;
      case 'ArrowDown':
        selected = Math.min(items.length - 1, selected + 1);
        break;
      case 'Home':
        selected = 0;
        break;
      case 'End':
        selected = items.length - 1;
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
        if (prefix === 'linear-index') break;
        return activate(selected, close, display);
      case ' ':
      case 'Enter':
        return activate(selected, close, display);
      default:
        return close();
    }
    display();
  };
}
export function initSpotlight() {
  const canvas = document.getElementById('spot-light-canvas');
  const switches = state.SLNameArray.map(id => document.getElementById(id));
  document
    .querySelectorAll('.navbar-toggle input[type=checkbox]')
    .forEach(input => {
      const label = input.closest('.navbar-toggle').firstChild;
      label.textContent = t(label.textContent.trim());
      input.setAttribute('aria-label', label.textContent);
    });
  for (let i = 0; i < switches.length + 2; i++) {
    const row = document.createElement('div');
    row.className = 'spot-light-div';
    row.id = 'spot-light-' + (i + 1);
    canvas.append(row);
  }
  bindPicker(
    'spot-light',
    'overlay',
    isZh()
      ? '聚焦设置，上下选择，左右切换'
      : 'Spotlight, up and down to select, left and right to toggle',
    () =>
      switches.map(
        input =>
          input.getAttribute('aria-label') +
          ', ' +
          (input.checked ? t('On') : t('Off'))
      ),
    (i, close, display) => {
      switches[i].click();
      display();
    }
  );
}
