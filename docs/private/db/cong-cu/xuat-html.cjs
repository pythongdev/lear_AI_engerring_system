#!/usr/bin/env node
// Chuyển Markdown thành HTML offline. Không tải hay cài gói khi chạy.
// node xuat-html.cjs /duong/dan/toi/markdown-it
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const MarkdownIt = require(process.argv[2] || 'markdown-it');
const md = new MarkdownIt({html: false, linkify: false, typographer: false});
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'doi-chieu.json'), 'utf8'));
const esc = s => md.utils.escapeHtml(s);
const check = process.argv.includes('--check');
function save(file, content) {
  if (check) {
    if (fs.readFileSync(file,'utf8') !== content) throw new Error('HTML lệch Markdown: '+file);
  } else fs.writeFileSync(file,content);
}
const be = fs.readFileSync(path.resolve(root, '../be/index.html'), 'utf8');
const css = be.match(/<style>([\s\S]*?)<\/style>/)[1] + `
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(255px,1fr));gap:1rem;padding:2rem 0}.card{border:1px solid var(--line);border-radius:10px;padding:1.3rem;background:white}.card h2{font-size:1.3rem;margin:.5rem 0}.card .number{font-weight:750;color:var(--accent)}.pager{display:flex;flex-wrap:wrap;gap:1rem;padding:1.5rem 0}.home main{margin:auto;max-width:1200px}.home nav{position:static;width:auto;border:0}.source{font-size:.85rem;color:var(--muted)}
`;
const shell = (title, body, cls='') => `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Học database từng bước từ repo, đọc offline.">
<title>${esc(title)} · Học database</title>
<style>${css}</style>
</head>
<body class="${cls}">
${body}
</body>
</html>
`;
const pager = (st, i) => '<div class="pager"><a href="../index.html">Về lộ trình</a>' +
  (i ? `<a href="../${manifest.steps[i-1].folder}/index.html">← Bước ${i}: ${esc(manifest.steps[i-1].title)}</a>` : '') +
  (i+1 < manifest.steps.length ? `<a href="../${manifest.steps[i+1].folder}/index.html">Bước ${i+2}: ${esc(manifest.steps[i+1].title)} →</a>` : '') + '</div>';

function renderArticle(folder, file, title) {
  const source = fs.readFileSync(path.join(root, folder, file), 'utf8');
  const tokens = md.parse(source, {});
  let count = 0;
  const id = file.replace(/\.md$/, '');
  for (const token of tokens) {
    if (token.type === 'heading_open') {
      token.attrSet('id', `${id}-muc-${++count}`);
      token.tag = 'h' + Math.min(6, Number(token.tag.slice(1))+1);
    } else if (token.type === 'heading_close') {
      token.tag = 'h' + Math.min(6, Number(token.tag.slice(1))+1);
    }
  }
  let html = md.renderer.render(tokens, md.options, {});
  html = html.replace(/<p>(<img [^>]+>)<\/p>\s*<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g,
    (_,img,code) => `<figure><div class="diagram">${img}</div><details><summary>Mã nguồn Mermaid</summary><pre><code class="language-mermaid">${code}</code></pre></details></figure>`);
  html = html.replace(/<table>/g, '<div class="table-scroll"><table>').replace(/<\/table>/g, '</table></div>');
  // Liên kết giữa các bài của cùng trang dẫn tới mục đang đọc.
  html = html.replace(/href="((?:00|\d\d)-[^"/]+)\.md"/g, 'href="#$1"');
  return `<article id="${id}"><div class="source"><a href="${file}">Mở bài Markdown: ${esc(title)}</a></div>\n${html}</article>\n`;
}

for (const [i,st] of manifest.steps.entries()) {
  const files = [{file:'00-tong-quan.md',title:'Tổng quan'}, ...st.details];
  let body = '<a class="skip" href="#noi-dung">Đến nội dung</a>\n';
  body += `<nav aria-label="Mục lục bước ${st.number}"><div class="brand">Học database · Bước ${st.number}</div><p class="meta">2026-12-02 · nền 11a842f</p><p><a href="../index.html">← Lộ trình</a></p><ol>`;
  body += files.map(d => `<li><a href="#${d.file.replace(/\.md$/, '')}">${esc(d.title)}</a></li>`).join('');
  body += '</ol><p><a href="notebooklm.md">Nguồn nghe NotebookLM</a></p></nav>\n';
  body += `<main id="noi-dung"><header class="masthead"><div class="eyebrow">Bước ${String(st.number).padStart(2,'0')}</div><h1>${esc(st.title)}</h1><p>${esc(st.question)}</p></header>\n`;
  body += files.map(d=>renderArticle(st.folder,d.file,d.title)).join('');
  body += pager(st,i) + '<footer>Bộ bài không sở hữu fact; lệch thì owner thắng. Ảnh SVG và PNG được vẽ từ nguồn Mermaid trong thư mục hinh bằng Mermaid 11.4.1.</footer></main>';
  save(path.join(root,st.folder,'index.html'),shell(st.title,body));
}

const cards=manifest.steps.map(st=>`<section class="card"><div class="number">Bước ${String(st.number).padStart(2,'0')}</div><h2><a href="${st.folder}/index.html">${esc(st.title)}</a></h2><p>${esc(st.question)}</p><a href="${st.folder}/00-tong-quan.md">Đọc tổng quan Markdown</a></section>`).join('\n');
const home=`<a class="skip" href="#noi-dung">Đến nội dung</a><main id="noi-dung"><header class="masthead"><div class="eyebrow">Từng bước nhỏ · Đọc và nghe</div><h1>Hiểu database từ câu chuyện của quán</h1><p>Đọc tổng quan trước, rồi bóc tách từng ý. Bước 01–05 xây nền; bước 06–17 đi theo quá trình thiết kế.</p><p class="source">2026-12-02 · nền 11a842f. Bộ bài không sở hữu fact; lệch thì owner thắng.</p><nav aria-label="Các bản đọc"><a href="README.md">Lộ trình, bảng đối chiếu và cách dùng NotebookLM</a></nav></header><div class="cards">${cards}</div><footer>HTML đọc offline, không script hay tài nguyên mạng. Ảnh được vẽ bằng Mermaid 11.4.1; mã Mermaid nằm dưới mỗi hình. README hướng dẫn vẽ lại cả SVG và PNG khi sửa nguồn. Hai bài gốc được giữ nguyên làm bản đầy đủ.</footer></main>`;
save(path.join(root,'index.html'),shell('Lộ trình 17 bước',home,'home'));
console.log(`PASS ${check?'đối chiếu':'xuất'} ${manifest.steps.length+1} trang HTML từ Markdown; CSS theo bộ backend.`);
