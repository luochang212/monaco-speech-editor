import { byId } from './dom.ts';
// router
// 利用路由加载设置偏好

class Router {
  routes: Record<string, () => void> = {};
  currentUrl = '';
  route(path: string, callback: () => void) {
    this.routes[path] = callback;
  }
  refresh() {
    this.currentUrl = location.hash.slice(1) || '/';
    this.routes[this.currentUrl]?.();
  }
  init() {
    window.addEventListener('load', this.refresh.bind(this));
    window.addEventListener('hashchange', this.refresh.bind(this));
  }
}
declare global {
  interface Window {
    Router: Router;
  }
}
export function initRouter(restored: boolean) {
  var router = new Router();
  window.Router = router;
  router.init();

  router.route('/', function () {
    // do nothing
    // remove this function will cause an error
  });
  router.route('load-demo', function () {
    if (!restored) byId<HTMLButtonElement>('load-demo').click();
  });
  router.route('dark', function () {
    byId<HTMLInputElement>('night-mode-input').click();
  });
  router.route('full-screen', function () {
    document.querySelector<HTMLElement>('.left-nav-button.active')?.click();
  });
  router.route('run', function () {
    if (!restored) byId<HTMLButtonElement>('console-button-run').click();
  });
  router.route('tutorial', function () {
    setTimeout(() => {
      byId<HTMLButtonElement>('audio-tutorial').click();
    }, 1000);
  });
  router.route('spotlight', function () {
    byId<HTMLInputElement>('spot-light-input').click();
  });
  router.route('linear-index', function () {
    byId<HTMLInputElement>('linear-index-input').click();
  });
  router.route('character-mode', function () {
    byId<HTMLInputElement>('character-mode-input').click();
  });
  router.route('code-mode', function () {
    byId<HTMLInputElement>('code-mode-input').click();
  });
  router.route('music-mode', () =>
    byId<HTMLInputElement>('music-mode-input').click()
  );
  router.route('overview-mode', function () {
    byId<HTMLInputElement>('overview-mode-input').click();
  });
  router.route('voice-feedback', function () {
    byId<HTMLInputElement>('voice-feedback-input').click();
  });
  router.route('voice-cue', function () {
    byId<HTMLInputElement>('voice-cue-input').click();
  });
  router.route('mute', function () {
    byId<HTMLInputElement>('mute-input').click();
  });
  router.route('dark&run', function () {
    byId<HTMLInputElement>('night-mode-input').click();
    if (!restored) byId<HTMLButtonElement>('console-button-run').click();
  });
  router.route('dark&mute', function () {
    byId<HTMLInputElement>('night-mode-input').click();
    byId<HTMLInputElement>('mute-input').click();
  });
}
