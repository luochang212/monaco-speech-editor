import { byId } from './dom.ts';
import { bindPicker } from './spotlight.ts';
import { isZh, t } from './i18n.ts';
import { backward, forward, play } from './speech.ts';

export function initLinearIndex() {
  const actions = [
    'speak-document',
    'play',
    () => {
      if (forward() !== -1) play();
    },
    () => {
      if (backward() !== -1) play();
    },
    'speak-console-result',
    'speak-console-log',
    'stop-speaking',
    'search-cursor-position',
    'character-mode-input',
    'code-mode-input',
    'music-mode-input',
    'overview-mode-input',
    'voice-feedback-input',
    'voice-cue-input',
    'console-button',
    'console-button-run',
    'night-mode-input'
  ];
  const labels = Array.from(document.querySelectorAll('.linear-index-div'))
    .slice(1, -1)
    .map(row => {
      const [name, shortcut] = row.textContent.trim().split(' (');
      return t(name) + ' (' + shortcut;
    });
  bindPicker(
    'linear-index',
    'overlay-2',
    isZh()
      ? '线性索引，上下选择，回车执行'
      : 'Linear Index, arrows to select, Enter to run',
    () => labels,
    (i, close) => {
      close();
      const action = actions[i];
      if (typeof action === 'function') action();
      else byId(action).click();
    }
  );
}
