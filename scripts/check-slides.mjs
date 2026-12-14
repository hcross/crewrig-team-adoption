// Renders every slide in light and dark theme, runs the overflow audit
// embedded in assets/js/deck.js (?audit) and writes one PNG per slide.
// Usage: node scripts/check-slides.mjs [outDir]   (default: build/screenshots)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, serve, launch } from './lib-browser.mjs';

const out = path.resolve(process.argv[2] || path.join(ROOT, 'build/screenshots'));
fs.mkdirSync(out, { recursive: true });
const { server, base } = await serve();
const browser = await launch();
let failed = false;
try {
  for (const theme of ['light', 'dark']) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    await page.goto(`${base}index.html?audit&theme=${theme}`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForSelector('#audit-report');
    const report = await page.$eval('#audit-report', (el) => el.textContent);
    console.log(`[${theme}] ${report}`);
    if (report !== 'AUDIT-OK') failed = true;
    const total = await page.evaluate(() => Reveal.getTotalSlides());
    for (let i = 0; i < total; i++) {
      await page.evaluate((n) => Reveal.slide(n), i);
      await new Promise((r) => setTimeout(r, 150));
      await page.screenshot({ path: path.join(out, `${theme}-${String(i + 1).padStart(2, '0')}.png`) });
    }
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`Screenshots: ${out}`);
process.exit(failed ? 1 : 0);
