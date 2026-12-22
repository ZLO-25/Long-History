// node card-page.cjs baseUrl [截圖資料夾] → 一張卡一個頁面（src/components/CardPage.tsx，規格 docs/unify-2026-12-plan.md「二」）：
// 有／沒有學習版、人物、有圖、物資卡，兩個模式、桌機與手機：沒有錯誤、沒有水平捲動、順序、首屏看得到故事、「查更多」預設收起、研究面板連結
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const base = process.argv[2], out = process.argv[3] || 'docs/screenshots/card-page';
  fs.mkdirSync(out, { recursive: true });
  const ix = await require('./load-index.cjs')(base);
  const byId = new Map(ix.cards.map((c) => [c.id, c]));
  const withImg = ix.cards.find((c) => c.learn && c.images?.length && c.type === 'building');
  const person = ix.cards.find((c) => c.learn && c.type === 'person' && !c.images?.length && c.place.locations.length > 1);
  const commodity = ix.cards.find((c) => c.learn && c.type === 'commodity' && ix.chains.some((x) => x.card === c.id));
  const IDS = ['event-228-incident', 'event-xinhai-revolution', 'war-an-lushan', 'tech-steam-engine', person.id, withImg.id, commodity.id];
  const b = await chromium.launch();
  let fail = 0;
  const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) fail++; };
  for (const [w, h] of [[1440, 900], [390, 844]]) for (const mode of ['learn', 'research']) for (const id of IDS) {
    const c = byId.get(id), tag = `[${mode} ${w}] ${id}`;
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|tile|openfreemap|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.route(/openfreemap/, (r) => r.abort());
    await p.goto(`${base}?mode=${mode}&card=${id}`, { waitUntil: 'networkidle' });
    await p.waitForSelector('.card-page h2', { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const q = (s) => document.querySelector(s), page = q('.card-page');
      if (!page) return null;
      const y = (s) => q(s)?.getBoundingClientRect().top ?? null;
      const scroller = q('.lm-main') ?? page.closest('.lcontent, .panel');
      return {
        name: q('.card-page h2').childNodes[0].textContent, brief: !!q('.card-page .badge.brief'), why: q('.card-page .why').textContent,
        story: y('.card-page .lc-sec.story p'), causal: y('.card-page .cp-causal .cause-list'), paths: y('.card-page .path-nav'), more: q('.card-page .cp-more').open,
        text: page.innerText, person: !!q('.card-page .person-block'), img: !!q('.card-page .card-images.hero'),
        wide: document.documentElement.scrollWidth > innerWidth || (!!scroller && scroller.scrollWidth > scroller.clientWidth + 1),
      };
    });
    ok(!!r && r.name === c.name, `${tag}：打得開`);
    if (!r) { await p.close(); continue; }
    ok(!r.wide, `${tag}：沒有水平捲動`);
    ok(r.brief === !c.learn && !/未填|完整度|cards\/|資料狀態/.test(r.text), `${tag}：${c.learn ? '完整版' : '簡要版'}，沒有「未填」與開發用資訊`);
    ok(!r.more, `${tag}：「查更多」預設收起`);
    if (c.learn) ok(r.story != null && (r.causal == null || r.story < r.causal) && (r.paths == null || r.story < r.paths), `${tag}：故事在因果與「在哪些課裡」之前`);
    if (c.learn && !c.images?.length && w === 1440 && mode === 'learn') ok(r.story != null && r.story < h - 30, `${tag}：首屏看得到故事開頭（y=${Math.round(r.story)}）`);
    if (c.type === 'person') ok(r.person, `${tag}：有人物小檔`);
    if (c.images?.length) ok(r.img, `${tag}：頂端大圖`);
    await p.screenshot({ path: `${out}/${mode}-${w}-${id}.png` });
    // 展開「查更多」
    await p.$eval('.card-page .cp-more', (d) => { d.open = true; d.scrollIntoView(); });
    await p.waitForTimeout(300);
    const m = await p.evaluate(() => ({ text: document.querySelector('.cp-more').innerText, links: [...document.querySelectorAll('.cp-more .kv a[href*="mode=research"]')].map((a) => a.getAttribute('href')), wide: document.documentElement.scrollWidth > innerWidth }));
    ok(m.text.includes('來源與查核') && !m.wide, `${tag}：查更多展開得了、沒有水平捲動`);
    ok(mode === 'learn' ? m.links.some((x) => x.includes('tag=') || x.includes('place=')) : !m.links.length, `${tag}：研究面板${mode === 'learn' ? '用連結連到研究模式' : '是按鈕'}`);
    await p.screenshot({ path: `${out}/${mode}-${w}-${id}-more.png` });
    ok(!errs.length, `${tag}：沒有錯誤${errs.length ? '：' + errs[0] : ''}`);
    await p.close();
  }
  // 學習模式的研究面板連結打得開對應的面板
  const c = byId.get(commodity.id), loc = c.place.locations[0];
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.route(/openfreemap/, (r) => r.abort());
  for (const [qs, sel, name] of [[`tag=${encodeURIComponent(c.structure_tags[0])}`, '.panel .match', '結構對照'], [`place=${encodeURIComponent(loc.key)}`, '.panel .result', '地點'], [`route=${ix.routes[0].id}`, '.panel h2', '路線']]) {
    await p.goto(`${base}?mode=research&${qs}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(900);
    ok(!!(await p.$(sel)), `?mode=research&${qs.split('=')[0]}= 打開${name}`);
  }
  await b.close();
  console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
  process.exit(fail ? 1 : 0);
})();
