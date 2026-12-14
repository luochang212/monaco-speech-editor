import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { analyze } from './src/overview.js';
import { parts } from './src/music.js';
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
  await page.goto('http://localhost:4193/?lang=zh');
  const click = id => page.locator('#' + id).click();
  const press = k => page.keyboard.press(k);
  await click('left-nav-button-1');
  await page.waitForTimeout(350);

  await press('Control+Alt+Space');
  await press('ArrowDown');
  await press('ArrowRight');
  assert.ok(await page.locator('#character-mode-input').isChecked());
  await press('Escape');
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    'left-nav-button-1'
  );
  await press('Control+Alt+i');
  for (let i = 0; i < 11; i++) await press('ArrowDown');
  await press('Enter');
  assert.ok(await page.locator('#overview-mode-input').isChecked());
  await press('Control+Alt+d');

  assert.match(await page.evaluate(() => window.spoken.at(-1)), /函数/);
  await press('Control+Alt+m');
  await click('play');
  await page.waitForFunction(() =>
    window.spoken.some(s => s.includes('DOCTYPE'))
  );
  await press('Control+Alt+s');
  await press('Control+Alt+r');
  await page
    .frameLocator('#log-iframe')
    .locator('#logger')
    .filter({ hasText: 'Hi there' })
    .waitFor();
  await press('Control+Alt+e');
  await page.waitForFunction(() =>
    window.spoken.some(s => s.includes('What time'))
  );
  await press('Control+Alt+b');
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

  const result = await new AxeBuilder({ page }).analyze();
  assert.deepEqual(
    result.violations.map(x => [x.id, x.nodes[0].target]),
    []
  );
  await click('hide-header');
  await page.locator('#editable-textarea').fill('example.html');
  await press('Enter');
  assert.equal(await page.locator('#current-name').innerText(), 'example.html');
  await click('file-manager-title');
  assert.equal(await page.locator('#file-manager').isVisible(), false);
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
  await page.selectOption('#runtime', 'worker');
  await click('console-button-run');
  await page
    .frameLocator('#log-iframe')
    .locator('#logger')
    .filter({ hasText: 'answer 42' })
    .waitFor();
  await click('stop-run');
  assert.equal(await page.locator('#run-status').innerText(), '已停止');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
