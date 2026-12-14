import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const base = process.env.TEST_URL || 'http://127.0.0.1:4173/';
const studies = JSON.parse(readFileSync('public/studies.json', 'utf8').replace(/^\uFEFF/, ''));
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
const errors = [];
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
    for (const study of studies) {
      await page.goto(base + '#article/' + study.id);
      await page.getByRole('heading', { name: study.title, exact: true }).waitFor();
      await page.locator('article h2').first().waitFor();
      const body = await page.locator('main').innerText();
      assert.doesNotMatch(body, /\?{2,}|\uFFFD/);
      assert.ok(body.includes(study.status));
      assert.equal(body.split(study.summary).length, 2);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.equal(await page.locator('#toc button').count(), await page.locator('article h2,article h3').count());
      if (study.id === 'growth') {
        await page.locator('article table').waitFor();
        await page.waitForTimeout(700);
        if (!process.env.TEST_URL) await page.screenshot({path: 'evidence/growth-' + width + '.png', fullPage: true});
        await page.locator('#toc button').last().click();
        await page.waitForTimeout(700);
        assert.ok(await page.evaluate(() => scrollY > 0));
      }
    }
    await page.close();
    console.log(width, studies.length, 'articles passed');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
