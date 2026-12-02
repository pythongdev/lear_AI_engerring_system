// Vẽ mọi hinh/*.mmd dưới một thư mục gốc thành .svg và .png cùng tên (Mermaid 11.4.1, Chromium qua playwright).
// Cách chạy: NODE_PATH=<node_modules có playwright> node ve-anh.cjs <thư mục gốc> <mermaid.min.js>
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = process.argv[2];
const lib = process.argv[3];
if (!root || !lib) {
  console.error('Cách chạy: node ve-anh.cjs <thư mục gốc> <mermaid.min.js>');
  process.exit(2);
}
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.mmd') && path.basename(d) === 'hinh') files.push(p);
  }
})(root);
files.sort();

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1800, height: 1200 }, deviceScaleFactor: 2 });
  await page.setContent('<html><body style="margin:0;background:#fff"><div id="o" style="display:inline-block;padding:16px;background:#fff"></div></body></html>');
  await page.addScriptTag({ path: lib });
  await page.evaluate(() => mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'default', htmlLabels: false, flowchart: { htmlLabels: false } }));
  let fail = 0;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const code = fs.readFileSync(f, 'utf8');
    const r = await page.evaluate(async ({ code, i }) => {
      try {
        const { svg } = await mermaid.render('d' + i, code);
        document.getElementById('o').innerHTML = svg;
        return { ok: true, svg };
      } catch (e) {
        return { ok: false, err: String((e && e.message) || e).slice(0, 300) };
      }
    }, { code, i });
    const rel = path.relative(root, f);
    if (!r.ok) { fail++; console.log(`FAIL ${rel}: ${r.err}`); continue; }
    fs.writeFileSync(f.replace(/\.mmd$/, '.svg'), r.svg + '\n');
    const el = await page.$('#o');
    await el.screenshot({ path: f.replace(/\.mmd$/, '.png') });
    console.log(`PASS ${rel}`);
  }
  console.log(`TONG so-do=${files.length} fail=${fail}`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
