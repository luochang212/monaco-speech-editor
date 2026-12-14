import { useUI } from './state.ts';
import { byId } from './dom.ts';

export const phone = window.matchMedia('(max-width: 740px)');
export const drawer = window.matchMedia('(max-width: 1100px)');

export function closeDrawer() {
  if (drawer.matches) useUI.setState({ sidebar: '' });
}

// Keep editor and output controls inside the visible area when a software
// keyboard resizes the visual viewport. Leave browser zoom alone.
export function initViewport() {
  const viewport = window.visualViewport;
  if (!viewport) return;
  function resize() {
    if (!viewport || viewport.scale !== 1) return;
    const height = Math.min(window.innerHeight, viewport.height);
    document.documentElement.style.setProperty(
      '--screen-height',
      height + 'px'
    );
    document.body.classList.toggle('short-screen', height < 480);
  }
  resize();
  viewport.addEventListener('resize', resize);
  window.addEventListener('resize', resize);
}

export function bindDrawer() {
  const background = ['toolbar', 'monaco-speech-editor', 'console-bar'].map(
    id => byId(id)
  );
  function sync() {
    const modal = drawer.matches && !!useUI.getState().sidebar;
    for (const element of background) element.inert = modal;
    if (modal && !document.activeElement?.closest('#left-nav,#left-sidebar')) {
      document
        .querySelector<HTMLButtonElement>('.left-nav-button.active')
        ?.focus();
    }
  }
  sync();
  drawer.addEventListener('change', sync);
  phone.addEventListener('change', sync);
  return () => {
    drawer.removeEventListener('change', sync);
    phone.removeEventListener('change', sync);
    for (const element of background) element.inert = false;
  };
}
