// node diagram.cjs baseUrl [截圖資料夾] → 流程圖示（src/components/FlowDiagram.tsx）：
// 三種形狀：chain（直排／4 格以內橫排）、loop（寬畫面繞成順時針一圈、窄畫面直排＋「又回到第一格」）、
// converge（寬畫面原因在左、結果在右且較大；窄畫面結果在最下面、有合流箭頭）。
// 每張有 diagram 的卡，桌機與 390px、淺色與深色：圖出現、字不重疊、不超出畫面、箭頭字 ≥ 12px、對比夠、有給螢幕報讀的清單、沒有主圖的卡圖在最上面。需先 npm run build
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const base = process.argv[2], out = process.argv[3];
if (out) fs.mkdirSync(out, { recursive: true });
const detail = JSON.parse(fs.readFileSync(path.join(__dirname, '../../public/index-detail.json'), 'utf8')).cards;
const cards = Object.entries(detail).filter(([, d]) => d.diagram).map(([id, d]) => ({ id, d: d.diagram, img: (d.images ?? []).length > 0 }));
let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) fail++; };
(async () => {
  const b = await chromium.launch();
  ok(cards.length >= 32, `有流程圖的卡 ${cards.length} 張`);
  for (const s of ['chain', 'loop', 'converge']) ok(cards.some((c) => (c.d.shape ?? 'chain') === s), `有 ${s} 形狀的圖 ${cards.filter((c) => (c.d.shape ?? 'chain') === s).length} 張`);
  for (const [w, h] of [[1280, 900], [390, 844]]) for (const theme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    await ctx.route(/openfreemap\.org|wikimedia\.org/, (r) => r.abort());
    await ctx.addInitScript((t) => localStorage.setItem('history-river-theme', t), theme);
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    for (const c of cards) {
      await p.goto(`${base}?card=${c.id}`, { waitUntil: 'networkidle' });
      const shown = await p.waitForSelector('.card-page .flow', { timeout: 10000 }).then(() => true, () => false);
      const tag = `[${w} ${theme}] ${c.id}`;
      if (!shown) { ok(false, `${tag}：圖沒有出現`); continue; }
      await p.locator('.card-page .flow').scrollIntoViewIfNeeded();
      const r = await p.evaluate(() => {
        const f = document.querySelector('.card-page .flow'), fr = f.getBoundingClientRect();
        const shownText = (e) => e.getClientRects().length > 0;
        const texts = [...f.querySelectorAll('.flow-title, .flow-icon, .flow-label, .flow-edge, .flow-again, .flow-other, .flow-exit, .flow-note p, .flow-note summary')].filter(shownText).map((e) => ({ e, s: e.textContent.slice(0, 16), r: e.getBoundingClientRect() }));
        const hits = [];
        for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i].r, c = texts[j].r;
          if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1) hits.push(`${texts[i].s} × ${texts[j].s}`);
        }
        const outside = texts.filter((t) => t.r.left < fr.left - 1 || t.r.right > fr.right + 1 || t.r.right > innerWidth + 1 || t.e.scrollWidth > t.e.clientWidth + 1 && getComputedStyle(t.e).display !== 'inline').map((t) => t.s);
        // 對比：文字色對最近的不透明底色
        const rgb = (s) => s.match(/[\d.]+/g).map(Number);
        const bg = (e) => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length < 4 || c[3] > 0.5) return c; } return [255, 255, 255]; };
        const lum = (c) => { const [r, g, b] = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const low = [...f.querySelectorAll('.flow-title, .flow-label, .flow-edge, .flow-again, .flow-exit, .flow-note p')].filter(shownText).filter((e) => { const x = lum(rgb(getComputedStyle(e).color)), y = lum(bg(e)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) < 4.5; }).map((e) => e.textContent.slice(0, 12));
        const nodes = [...f.querySelectorAll('.flow-node')].map((e) => e.getBoundingClientRect());
        const head = document.querySelector('.card-page .lc-head'), story = document.querySelector('.card-page .lc-sec.story');
        return {
          nodes: nodes.length, vertical: nodes.every((n, i) => !i || n.top > nodes[i - 1].top), horizontal: nodes.every((n, i) => !i || n.left > nodes[i - 1].left),
          hits, outside, low, wide: document.documentElement.scrollWidth > innerWidth,
          small: [...f.querySelectorAll('.flow-edge, .flow-again, .flow-exit')].filter(shownText).filter((e) => parseFloat(getComputedStyle(e).fontSize) < 12).length,
          sr: f.querySelectorAll('ol.sr-only li').length, srText: f.querySelector('ol.sr-only')?.textContent ?? '', label: f.getAttribute('aria-label') ?? '',
          // 形狀檢查用：節點與箭頭字的位置、看得到的箭頭字數
          boxes: nodes.map((n) => ({ x: n.x + n.width / 2, y: n.y + n.height / 2, l: n.left, r: n.right, t: n.top, b: n.bottom, w: n.width, h: n.height })),
          edgeTexts: [...f.querySelectorAll('.flow-edge')].filter(shownText).map((e) => e.textContent),
          again: [...f.querySelectorAll('.flow-again')].filter(shownText).map((e) => e.textContent),
          merge: [...f.querySelectorAll('.flow-merge')].filter(shownText).length,
          // 箭頭尖只能有兩邊框線（四邊都有會變成菱形）；寬畫面的「回第一格」不加框
          heads: [...f.querySelectorAll('.flow-line')].filter(shownText).map((e) => { const s = getComputedStyle(e, '::after'); return [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth].join(' '); }),
          backBorder: [...f.querySelectorAll('.flow-back')].map((e) => getComputedStyle(e).borderTopWidth)[0],
          theme: document.documentElement.dataset.theme,
          beforeHead: f.getBoundingClientRect().top < head.getBoundingClientRect().top, beforeStory: !story || f.getBoundingClientRect().top < story.getBoundingClientRect().top,
        };
      });
      ok(r.nodes === c.d.nodes.length && r.theme === theme, `${tag}：圖出現，${r.nodes} 個節點`);
      const shape = c.d.shape ?? 'chain', B = r.boxes;
      ok(c.d.edges.every((e) => r.edgeTexts.includes(e.label)), `${tag}：每個箭頭的字都看得到`);
      if (shape === 'chain') ok(w < 500 ? r.vertical : r.horizontal || r.vertical && c.d.nodes.length > 4, `${tag}：${w < 500 ? '直排' : c.d.nodes.length > 4 ? '直排（5 個以上）' : '橫排'}`);
      else if (shape === 'loop') {
        if (w < 500) ok(r.vertical && r.again.length === 1 && r.again[0].includes(c.d.nodes[0].label), `${tag}：直排，最後寫又回到第一格`);
        else {
          // 順時針繞一圈：各節點中心對全體中心的角度依序遞增，合計轉一圈
          const cx = B.reduce((s, n) => s + n.x, 0) / B.length, cy = B.reduce((s, n) => s + n.y, 0) / B.length;
          const ang = B.map((n) => Math.atan2(n.y - cy, n.x - cx));
          const steps = ang.map((a, i) => (ang[(i + 1) % ang.length] - a + 2 * Math.PI) % (2 * Math.PI));
          ok(Math.abs(steps.reduce((s, x) => s + x, 0) - 2 * Math.PI) < 0.01 && !r.again.length, `${tag}：繞成順時針一圈`);
        }
      } else {
        const res = B[B.length - 1], causes = B.slice(0, -1);
        if (w < 500) ok(r.vertical && r.merge === 1, `${tag}：原因直排、合流箭頭、結果在下`);
        else ok(causes.every((n, i) => n.r < res.l && (!i || n.t > causes[i - 1].b)) && res.h > causes[0].h && r.merge === 0, `${tag}：原因在左直排、結果在右較大`);
      }
      if (shape !== 'chain' && w >= 500) ok(r.heads.length === c.d.edges.length && r.heads.every((h) => h === '2px 2px 0px 0px') && (shape !== 'loop' || r.backBorder === '0px'), `${tag}：箭頭是箭頭、回頭那段不加框`);
      ok(!r.hits.length, `${tag}：文字不重疊${r.hits.length ? '：' + r.hits.slice(0, 3).join('；') : ''}`);
      ok(!r.outside.length && !r.wide, `${tag}：不超出畫面${r.outside.length ? '：' + r.outside.join('；') : ''}`);
      ok(!r.low.length && !r.small, `${tag}：對比 4.5:1、箭頭字 ≥12px${r.low.length ? '：' + r.low.join('；') : ''}`);
      ok(r.sr === c.d.edges.length && r.label.includes(c.d.title) && c.d.nodes.every((n) => r.srText.includes(n.label)), `${tag}：螢幕報讀有等效文字`);
      ok(c.img ? r.beforeStory && !r.beforeHead : r.beforeHead, `${tag}：${c.img ? '放在故事前面' : '沒有主圖，放最上面'}`);
      if (out && theme === 'light') await p.locator('.card-page .flow').screenshot({ path: `${out}/flow-${w}-${c.id}.png` });
      if (out && theme === 'dark' && cards.find((x) => (x.d.shape ?? 'chain') === (c.d.shape ?? 'chain')) === c) await p.locator('.card-page .flow').screenshot({ path: `${out}/flow-${w}-dark-${c.id}.png` });
    }
    ok(!errs.length, `[${w} ${theme}] 沒有頁面錯誤${errs.length ? '：' + errs[0] : ''}`);
    await ctx.close();
  }
  console.log(fail ? `${fail} 項失敗` : '全部通過');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
