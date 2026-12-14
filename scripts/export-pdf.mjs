// Exports the deck to PDF through reveal.js print mode (?print-pdf).
// Usage: node scripts/export-pdf.mjs [out.pdf] [--notes] [--dark]
import path from 'node:path';
import { ROOT, serve, launch } from './lib-browser.mjs';

const args = process.argv.slice(2);
const out = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(ROOT, 'pdf/crewrig-team-adoption.pdf'));
const query = ['print-pdf', args.includes('--notes') ? 'notes' : '', `theme=${args.includes('--dark') ? 'dark' : 'light'}`]
  .filter(Boolean).join('&');
const { server, base } = await serve();
const browser = await launch();
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto(`${base}index.html?${query}`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector('.pdf-page');
  await new Promise((r) => setTimeout(r, 500));
  await page.pdf({ path: out, width: '1280px', height: '720px', printBackground: true, preferCSSPageSize: true });
  console.log(`PDF: ${out}`);
} finally {
  await browser.close();
  server.close();
}
