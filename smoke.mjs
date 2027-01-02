import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { analyze } from './src/overview.ts';
import { parts } from './src/music.ts';
import AxeBuilder from '@axe-core/playwright';
assert.deepEqual(
  [...parts('foo(x)tail', true)].map(x => x.text || x.notes),
  ['foo', [330, 370], 'x', [392, 330], 'tail']
);
assert.deepEqual([...parts('plain', true)], [{ text: 'plain' }]);
const data = analyze('<script>const f=x=>{if(x){let y=1}}</script>', 'html');
assert.equal(data.functions, 1);
assert.equal(data.variables, 2);
assert.deepEqual(
  data.scopes.map(x => x.name[0]),
  ['script', 'function f', 'if']
);
const loops = analyze('for (const x of xs) {} for (let k in obj) {}', 'typescript');
assert.equal(loops.variables, 2);
assert.equal(analyze('const obj = { run() {}, f: () => 1 }', 'javascript').functions, 2);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  });
  const page = await context.newPage();
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', e => {
    console.error(e);
    errors.push(e.message);
  });
  await page.addInitScript(() => {
    window.spoken = [];

    window.speechSynthesis.speak = u => {
      window.spoken.push(u.text);
      setTimeout(() => u.onend?.(), 5);
    };
  });
  await page.goto('http://localhost:4193/?lang=zh', { timeout: 30000 });
  const click = id => page.locator('#' + id).click();
  async function choose(selector, value) {
    await page.click(selector);
    await page.locator('.picker-item[data-value="' + value + '"]').click();
  }
  const press = k => page.keyboard.press(k);
  await click('left-nav-button-1');
  await page.waitForTimeout(350);

  await press('Control+Alt+Space');
  for (const arrow of ['ArrowDown', 'ArrowUp']) {
    await press('Control+Alt+' + arrow);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'spot-light-canvas');
  }
  await press('ArrowDown');
  await press('ArrowRight');
  assert.ok(await page.locator('#character-mode-input').isChecked());
  await press('Escape');
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    'left-nav-button-1'
  );
  await press('Control+Alt+i');
  for (const arrow of ['ArrowDown', 'ArrowUp']) {
    await press('Control+Alt+' + arrow);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'linear-index-canvas');
  }
  for (let i = 0; i < 11; i++) await press('ArrowDown');
  await press('Enter');
  assert.ok(await page.locator('#overview-mode-input').isChecked());
  assert.equal(
    await page.getAttribute('#reading-mode', 'data-value'),
    'overview'
  );
  await choose('#reading-mode', 'character');
  assert.ok(await page.isChecked('#character-mode-input'));
  await choose('#reading-mode', 'overview');
  await press('Control+Alt+d');

  assert.match(await page.evaluate(() => window.spoken.at(-1)), /函数/);
  await press('Control+Alt+m');
  await click('play');
  await page.waitForFunction(() =>
    window.spoken.some(s => s.includes('function'))
  );
  await press('Control+Alt+s');
  await press('Control+Alt+r');
  await page
    .frameLocator('#log-iframe')
    .locator('#logger')
    .filter({ hasText: '200 words per minute: 6 minutes' })
    .waitFor({ timeout: 15000 });
  await press('Control+Alt+b');
  await click('console-button');
  await click('resize-output');
  await click('close-output');
  assert.equal(
    await page.getAttribute('#console-button', 'aria-expanded'),
    'false'
  );
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    'console-button'
  );
  await click('forward');
  assert.match(await page.innerText('#show-line-column'), /第 2 行/);
  await press('Control+Alt+ArrowUp');
  assert.match(await page.innerText('#show-line-column'), /第 1 行/);
  await press('Control+Alt+s');
  await press('Control+Alt+Equal');
  assert.equal(await page.innerText('#text-zoom span'), '18 px');
  assert.equal(
    await page
      .frameLocator('#log-iframe')
      .locator('#logger')
      .evaluate(el => el.style.fontSize),
    '18px'
  );
  await press('Control+Alt+0');
  await click('versions');
  await click('versions-save');
  await page.locator('#versions-list button').first().click();
  assert.equal(await page.locator('#my-file-list li').count(), 2);
  await page.locator('.trash').last().click();
  await click('left-nav-button-3');
  await click('find-deleted-files');
  await page.locator('#trash-dialog button').first().click();
  await click('left-nav-button-1');
  assert.equal(await page.locator('#my-file-list li:visible').count(), 2);
  await click('load-demo');
  await page.waitForFunction(
    () => document.querySelectorAll('#my-file-list li').length > 2
  );

  await press('Control+Alt+r');
  const preview = page.frameLocator('#result-iframe');
  await page
    .frameLocator('#log-iframe')
    .locator('#logger')
    .filter({ hasText: 'Counter ready' })
    .waitFor();
  await preview.locator('button').click();
  await preview.locator('#count').filter({ hasText: '1' }).waitFor();
  await page.locator('#play').focus();
  await press('Control+Alt+e');
  await page.waitForFunction(() =>
    window.spoken.some(s => s.includes('Counter'))
  );
  await press('Control+Alt+b');
  const result = await new AxeBuilder({ page }).analyze();
  assert.deepEqual(
    result.violations.map(x => [x.id, x.nodes[0].target]),
    []
  );
  await click('hide-header');
  await page.locator('#editable-textarea').fill('example.html');
  await press('Enter');
  assert.equal(await page.locator('#current-name').innerText(), 'example.html');
  assert.equal(
    await page.locator('#my-file-list li.active input').inputValue(),
    'example.html'
  );
  await click('hide-header');
  await page.fill('#editable-textarea', 'discard.html');
  await press('Escape');
  assert.equal(await page.innerText('#current-name'), 'example.html');
  await click('file-manager-title');
  assert.equal(await page.locator('#file-manager').isVisible(), false);
  await click('left-nav-button-4');
  await page.locator('#rate').press('ArrowRight');
  assert.equal(await page.inputValue('#rate'), '1.1');
  await click('reset-voice');
  assert.equal(await page.inputValue('#rate'), '1');
  await click('preview-voice');
  await page.waitForFunction(() =>
    window.spoken.some(
      text => text.includes('朗读声音') || text.includes('reading voice')
    )
  );
  await click('left-nav-button-2');
  await page.locator('#upload').setInputFiles({
    name: 'compute.js',
    mimeType: 'text/javascript',
    buffer: Buffer.from("console.log('answer',6*7);while(true){}")
  });
  await page
    .locator('#current-name')
    .filter({ hasText: 'compute.js' })
    .waitFor();
  await choose('#runtime', 'worker');
  assert.equal(
    await page.getAttribute('#runtime-setting', 'data-value'),
    'worker'
  );
  await choose('#runtime', 'auto');
  await click('console-button-run');
  await page
    .frameLocator('#log-iframe')
    .locator('#logger')
    .filter({ hasText: 'answer 42' })
    .waitFor();
  await click('resize-output');
  assert.equal(await page.isVisible('#console-result'), false);
  await click('resize-output');
  await click('clear-log');
  assert.equal(
    await page.frameLocator('#log-iframe').locator('#logger').textContent(),
    ''
  );
  await click('stop-run');
  assert.equal(await page.locator('#run-status').innerText(), '已停止');
  for (const [name, source, expected] of [
    ['typed.ts', 'const answer: number = 42; console.log(answer)', '42'],
    ['another.ts', 'const answer: number = 73; console.log(answer)', '73'],
    ['missing.ts', 'console.log(answer)', 'TS2304'],
    [
      'dom.ts',
      'const el: HTMLElement = document.body; console.log(el.tagName)',
      'BODY'
    ],
    ['invalid.ts', 'const bad: number = "wrong";', 'TS2322']
  ]) {
    await page.setInputFiles('#upload', {
      name,
      mimeType: 'text/plain',
      buffer: Buffer.from(source)
    });
    await page.locator('#current-name').filter({ hasText: name }).waitFor();
    if (name === 'dom.ts') await choose('#runtime', 'page');
    await click('console-button-run');
    const log = page.frameLocator('#log-iframe').locator('#logger');
    await log
      .filter({ hasText: expected })
      .waitFor({ timeout: 15000 })
      .catch(async e => {
        console.error(await log.textContent());
        throw e;
      });
  }
  // Reload immediately, before the delayed autosave would normally run.
  const dialogs = [];
  page.on('dialog', async dialog => {
    dialogs.push(dialog.type());
    await dialog.accept();
  });
  const before = await page.locator('#my-file-list li').count();
  await page.setInputFiles(
    '#upload',
    ['one.js', 'two.py'].map(name => ({
      name,
      mimeType: 'text/plain',
      buffer: Buffer.from('hello')
    }))
  );
  await page.locator('#current-name').filter({ hasText: 'two.py' }).waitFor();
  const line = page.locator('.monaco-editor:visible .view-line').first();
  await line.click({ position: { x: 8, y: 7 } });
  await press('End');
  await page.keyboard.type('saved');
  await page.reload({ timeout: 30000 });
  await page
    .locator('#current-name')
    .filter({ hasText: 'two.py' })
    .waitFor({ timeout: 15000 });
  assert.equal(
    await page.getAttribute('.language-picker', 'data-value'),
    'python'
  );
  assert.equal(await page.locator('#my-file-list li').count(), before + 2);
  assert.equal(await line.innerText(), 'hellosaved');
  assert.deepEqual(dialogs, []);
  assert.deepEqual(errors, []);

  const mobile = await browser.newPage({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    isMobile: true
  });
  mobile.setDefaultTimeout(6000);
  mobile.on('pageerror', e => errors.push(e.message));
  await mobile.goto('http://localhost:4193/#load-demo', { timeout: 30000 });
  await mobile.tap('#open-sidebar');
  await mobile.tap('#left-nav-button-4');
  assert.equal(await mobile.isVisible('#voice-controller'), true);
  await mobile.keyboard.press('Escape');
  assert.equal(
    await mobile.evaluate(() => document.activeElement.id),
    'open-sidebar'
  );
  await mobile.tap('#more-tools');
  await mobile.tap('#reading-mode');
  await mobile.locator('.picker-item[data-value="music"]').tap();
  assert.equal(
    await mobile.getAttribute('#reading-mode', 'data-value'),
    'music'
  );
  await mobile.tap('#language');
  await mobile.keyboard.press('Escape');
  await mobile.locator('.picker-popup').waitFor({ state: 'hidden' });
  await mobile.keyboard.press('Escape');
  await mobile.locator('#toolbar-tools').waitFor({ state: 'hidden' });
  await mobile.tap('#console-button-run');
  await mobile.locator('#output-switch button').last().tap();
  await mobile
    .frameLocator('#log-iframe')
    .locator('#logger')
    .filter({ hasText: 'Counter ready' })
    .waitFor();
  assert.equal(await mobile.isVisible('#console-result'), false);
  await mobile.tap('#resize-output');
  await mobile.locator('#output-switch button').first().tap();
  await mobile.frameLocator('#result-iframe').locator('button').tap();
  await mobile.tap('#resize-output');
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [740, 360],
    [768, 1024],
    [1024, 720]
  ]) {
    await mobile.setViewportSize({ width, height });
    await mobile.waitForFunction(w => innerWidth === w, width);
    assert.ok(
      await mobile.locator('#toolbar').evaluate(el => el.clientHeight <= 64)
    );
    if (width <= 960)
      assert.equal(await mobile.isVisible('#console-log'), false);
    for (const id of ['toolbar', 'console-button-bar']) {
      assert.ok(
        await mobile
          .locator('#' + id)
          .evaluate(
            el =>
              el.scrollWidth <= el.clientWidth &&
              el.scrollHeight <= el.clientHeight + 1
          ),
        id + ' overflow at ' + width
      );
    }
  }
  await mobile.close();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
