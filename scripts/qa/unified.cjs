// node unified.cjs baseUrl [截圖資料夾] → 合成一個網站之後的檢查：
// 舊網址全部打開正確內容、卡片按上一頁回到首頁（年代與分頁保留）、畫面上沒有「學習模式／研究模式」、
// index.json 還沒到就能點今天的一課、舊的學習進度照常顯示。需先 npm run build（讀 dist/index.json 取 id）
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const base = process.argv[2];
const ix = JSON.parse(fs.readFileSync(path.join(__dirname, '../../public/index.json'), 'utf8'));
let fail = 0;
const ok = (cond, name, extra = '') => { console.log(`${cond ? '✓' : '✗'} ${name}${extra ? '　' + extra : ''}`); if (!cond) fail++; };
const IGNORE = /tile|openfreemap|ERR_TUNNEL|ERR_NAME|ERR_PROXY|ERR_FAILED|ERR_CONNECTION|favicon|Failed to load resource/;

const card = ix.cards.find((c) => c.id === 'building-acropolis') ?? ix.cards[0];
const unit = ix.units[0];
const dive = ix.dives[0];
const story = ix.storylines.find((s) => s.read) ?? ix.storylines[0];
const topic = ix.topicLayers[0].topics[0].name;
const hist = ix.histories.find((h) => h.id === 'japan') ?? ix.histories[1];
const chain = ix.chains[0];
const choke = ix.today.chokepoints[0];
const route = ix.routes[0];
const tag = ix.tagCategories[0].tags[0].tag;
const place = card.place.locations[0];
const q = encodeURIComponent;

// [舊網址, 應該出現的文字或選擇器]
const URLS = [
  ['', { sel: '.lhome .today-lesson' }],
  ['?mode=learn', { sel: '.lhome .today-lesson' }],
  ['?mode=research', { sel: '.lhome .today-lesson' }],
  [`?card=${card.id}`, { text: card.name }],
  [`?mode=research&card=${card.id}`, { text: card.name }],
  [`?mode=learn&card=${card.id}`, { text: card.name }],
  [`?unit=${unit.id}`, { text: unit.title }],
  [`?mode=learn&unit=${unit.id}`, { text: unit.title }],
  [`?mode=learn&unit=${unit.id}&step=1`, { text: unit.title }],
  [`?mode=learn&unit=${unit.id}&print=sheet`, { sel: '.lcontent', text: '學習單' }],
  [`?mode=learn&unit=${unit.id}&print=key`, { sel: '.lcontent', text: '解答' }],
  [`?dive=${dive.id}`, { sel: '.dive-view', text: dive.title }],
  [`?mode=research&dive=${dive.id}`, { sel: '.dive-view', text: dive.title }],
  [`?story=${story.id}`, { text: story.title }],
  [`?mode=learn&story=${story.id}&read=1`, { sel: '.sr-overlay', text: story.title }],
  [`?topic=${q(topic)}`, { text: `#${topic}` }],
  [`?history=${hist.id}`, { text: hist.name }],
  [`?mode=learn&history=${hist.id}`, { text: hist.name }],
  ['?view=lessons', { text: `全部 ${ix.units.length} 課` }],
  ['?mode=learn&view=lessons', { text: `全部 ${ix.units.length} 課` }],
  ['?view=histories', { sel: '.htiles' }],
  ['?view=curriculum', { text: '課綱對照' }],
  ['?view=stories', { text: '故事線' }],
  ['?view=dives', { text: '深入專題' }],
  ['?view=topics', { text: '#標籤' }],
  ['?mode=learn&view=mymap', { text: '我的歷史地圖' }],
  ['?mode=learn&view=record', { text: '學習紀錄' }],
  ['?mode=learn&view=review', { text: '複習' }],
  ['?mode=learn&view=exam', { text: '段考' }],
  ['?mode=learn&view=teacher', { text: '老師' }],
  [`?mode=learn&view=export&unit=${unit.id}`, { text: '匯出' }],
  ['?sim=bubble', { sel: '.lcontent' }],
  ['?year=-490', { sel: '.lhome', year: '前490' }],
  ['?mode=research&year=1600', { sel: '.lhome', year: '1600' }],
  [`?chain=${chain.id}`, { sel: '.chain-panel', text: chain.name }],
  [`?mode=research&today=${choke.id}`, { sel: '.today-panel', text: choke.name }],
  ['?today=1', { sel: '.today-mk' }],
  [`?q=${q('羅馬')}`, { sel: '.lcontent', text: '搜尋「羅馬」' }],
  ['?peoples=intro', { sel: '.people-panel' }],
  ['?mode=research&peoples=Taiwan', { sel: '.people-panel', text: '臺灣' }],
  [`?mode=research&tag=${q(tag)}`, { text: '找相似的歷史' }],
  [`?place=${place.key}`, { sel: '.results', text: card.name }],
  [`?route=${route.id}`, { sel: '.results', text: route.name }],
  ['?econ=' + ix.econ.series[0].id, { sel: '.econ-panel' }],
  ['?view=me', { text: '我的' }],
  ['?view=about', { text: '關於這個網站' }],
  ['?view=match', { text: '找相似的歷史' }],
];

const watch = (p) => {
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error' && !IGNORE.test(m.text())) errs.push(m.text().slice(0, 200)); });
  return errs;
};
const offline = (ctx) => ctx.route(/openfreemap\.org|wikimedia\.org/, (r) => r.abort());

(async () => {
  const b = await chromium.launch();
  const modeWords = [];
  for (const [vw, vh, label] of [[1280, 800, '桌機'], [390, 844, '手機']]) {
    for (const [u, want] of URLS) {
      const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: vw < 500, isMobile: vw < 500 });
      await offline(ctx);
      const p = await ctx.newPage(), errs = watch(p);
      await p.goto(base + u);
      let got = true;
      try {
        await p.waitForFunction(({ sel, text }) => {
          const els = sel ? [...document.querySelectorAll(sel)] : [document.body];
          return els.some((e) => !text || e.textContent.includes(text));
        }, want, { timeout: 15000 });
      } catch { got = false; }
      // 年代寫在時間軸（桌機）或滑桿（手機）上；時間軸晚一點才載到，等它
      if (got && want.year) got = await p.waitForFunction((y) => document.querySelector('.tl-year, .year-slider')?.textContent.includes(y), want.year, { timeout: 15000 }).then(() => true, () => false);
      const notFound = await p.$('.notfound');
      await p.waitForTimeout(200);
      const words = await p.evaluate(() => (document.body.innerText.match(/學習模式|研究模式/g) || []).join());
      if (words) modeWords.push(`${label} ${u}：${words}`);
      ok(got && !notFound && !errs.length, `${label} 打開 ${u || '（首頁）'}`, errs.length ? errs.slice(0, 2).join(' / ') : got && !notFound ? '' : '沒看到預期的內容');
      await ctx.close();
    }
  }
  ok(!modeWords.length, '畫面上沒有「學習模式」「研究模式」字樣', modeWords.slice(0, 3).join('；'));

  // 卡片 → 上一頁：回到首頁，年代與右欄分頁保留
  for (const [vw, vh, label] of [[1280, 800, '桌機'], [390, 844, '手機']]) {
    const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: vw < 500, isMobile: vw < 500 });
    await offline(ctx);
    const p = await ctx.newPage(), errs = watch(p);
    await p.goto(base + '?year=1600', { waitUntil: 'networkidle' });
    await p.click('.hp-tabs button:has-text("這個年代的事")');
    await p.waitForSelector('.yl-row', { timeout: 15000 });
    const before = await p.$$eval('.yl-row', (x) => x.length);
    await p.locator('.yl-row').nth(3).click();
    await p.waitForFunction(() => new URLSearchParams(location.search).has('card'));
    await p.waitForTimeout(600);
    await p.goBack(); await p.waitForTimeout(800);
    const on = await p.$eval('.hp-tabs button.on', (e) => e.textContent).catch(() => '');
    const year = await p.$eval('.tl-year, .year-slider', (e) => e.textContent).catch(() => '');
    ok(on === '這個年代的事' && year.includes('1600') && (await p.$$eval('.yl-row', (x) => x.length)) === before, `${label}：卡片按上一頁回首頁，年代與分頁保留`, `分頁=${on}、${year.slice(0, 16)}`);
    await p.click('.yl-row >> nth=0'); await p.waitForTimeout(500);
    await p.click('.lcontent .back'); await p.waitForTimeout(800);
    ok((await p.$('.yl-row')) != null && !new URL(p.url()).searchParams.has('card'), `${label}：畫面上的「← 返回」也一樣`);
    ok(!errs.length, `${label}：來回沒有 console 錯誤`, errs.slice(0, 2).join(' / '));
    await ctx.close();
  }

  // index.json 還沒到：首頁就能點今天的一課
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
    await offline(ctx);
    let release; const gate = new Promise((r) => { release = r; });
    await ctx.route(/\/index\.json/, async (r) => { await gate; r.continue(); });
    const p = await ctx.newPage(), errs = watch(p);
    await p.goto(base, { waitUntil: 'domcontentloaded' });
    const tl = p.locator('.today-lesson .tl-card');
    await tl.waitFor({ timeout: 8000 }).catch(() => {});
    const q1 = await tl.locator('.q').textContent().catch(() => '');
    await tl.click({ timeout: 3000 }).catch(() => {});
    await p.waitForTimeout(500);
    const atUnit = new URL(p.url()).searchParams.get('unit');
    ok(!!q1 && !!atUnit, 'index.json 還沒到：可以點今天的一課', atUnit || q1);
    release();
    await p.waitForTimeout(1500);
    ok(q1.length > 2 && (await p.textContent('.lcontent')).includes(q1.replace(/^❓\s*/, '').slice(0, 12)), 'index.json 到了：課的內容接著出來');
    ok(!errs.length, '這個過程沒有 console 錯誤', errs.slice(0, 2).join(' / '));
    await ctx.close();
  }

  // 舊的學習進度照常顯示（localStorage 的鍵與格式沒變）
  {
    const u = ix.units[1], done = ix.units[2];
    const old = { units: { [u.id]: { step: 2, done: false, lastAt: '2026-10-01' }, [done.id]: { step: 9, done: true, lastAt: '2026-09-01' } }, cards: { [card.id]: true }, seenIntro: true };
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
    await offline(ctx);
    await ctx.addInitScript((v) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('history-river-learn-v1', v); localStorage.setItem('history-river-mode', 'research'); sessionStorage.setItem('seeded', '1'); } }, JSON.stringify(old));
    const p = await ctx.newPage(), errs = watch(p);
    await p.goto(base, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
    const resume = await p.textContent('.lhome .resume').catch(() => '');
    ok(resume.includes(u.title) && resume.includes('第 3'), '舊進度：首頁「接著做」是上次那一課', resume.slice(0, 60));
    ok((await p.textContent('.lhome')).includes('你已走完 1／'), '舊進度：完成課數照常顯示');
    ok((await p.$('.lhome .intro')) == null, '舊進度：看過說明的人不再顯示');
    await p.goto(base + '?view=me', { waitUntil: 'networkidle' });
    ok((await p.textContent('.lcontent')).includes('走完 1／') && (await p.textContent('.lcontent')).includes('看過 1 張卡'), '舊進度：「我的」頁照常顯示');
    const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('history-river-learn-v1')));
    ok(kept.units[u.id].step === 2 && kept.units[done.id].done && kept.cards[card.id], '舊進度：打開網站沒有改掉內容');
    ok(!errs.length, '舊進度：沒有 console 錯誤', errs.slice(0, 2).join(' / '));
    await ctx.close();
  }

  // ---- 2026-12 規劃者看畫面後的修正（1–7） ----
  {
    const must = (u) => u.minutes_must ?? u.minutes;
    const home = JSON.parse(fs.readFileSync(path.join(__dirname, '../../public/home.json'), 'utf8'));
    const thumbs = new Map(ix.cards.map((c) => [c.id, c.thumb]));
    const bad = home.units.filter((u) => { const t = thumbs.get(ix.units.find((x) => x.id === u.id).cover); return t && u.img !== t; });
    ok(!bad.length, '課的封面照 cover 指定的卡（那張卡沒圖才退回）', bad.map((u) => u.id).join());
    const open = async (vw, vh, url, touch = vw < 500) => {
      const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: touch, isMobile: touch });
      await offline(ctx);
      const p = await ctx.newPage();
      p.errs = watch(p);
      await p.goto(base + url, { waitUntil: 'networkidle' });
      await p.waitForTimeout(600);
      return p;
    };
    const lessonNow = (p) => p.evaluate(() => ({ q: document.querySelector('.today-lesson .q').textContent.replace('❓ ', ''), year: document.querySelector('.tl-year')?.textContent ?? '', pin: document.querySelector('.today-pin')?.getAttribute('aria-label') ?? '' }));
    const yearText = (y) => (y < 0 ? `前 ${-y}` : String(y));
    const check = async (p, label) => {
      const n = await lessonNow(p), u = home.units.find((x) => x.mystery === n.q);
      ok(u && must(u) <= 45 && (u.level === '國中' || u.level === '皆可') && !!u.img, `${label}：今天的一課必讀 45 分鐘內、國中或皆可、有封面圖`, u?.id);
      ok(n.year.replace(/\s/g, '').includes(yearText(u.at.year).replace(/\s/g, '')) && n.pin.includes(u.title), `${label}：年代和地圖標記跟著今天的一課`, `${n.year}｜${n.pin}｜${u.at.year}`);
      return u;
    };
    let p = await open(1280, 800, '');
    const u1 = await check(p, '一打開');
    await p.click('.today-lesson button:has-text("換一課")'); await p.waitForTimeout(1200);
    const u2 = await check(p, '換一課後');
    ok(u1.id !== u2.id, '換一課換成另一課', `${u1.id} → ${u2.id}`);
    const near = await p.evaluate(() => { const a = document.querySelector('.today-pin').getBoundingClientRect(), m = document.querySelector('.today-pin').closest('.leaflet-container').getBoundingClientRect(); return a.x >= m.x && a.x <= m.right && a.y >= m.y && a.y <= m.bottom; });
    ok(near, '換一課後地圖移到那一課的地點（標記在畫面內）');
    // 提示框：地圖點、時間軸事件（滑鼠與鍵盤）
    await p.goto(base + '?year=1600', { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    ok((await p.textContent('.tl-year')).includes('1600'), '網址帶 year：不被今天的一課搶走');
    const tipImg = (sel) => p.waitForSelector(sel, { timeout: 4000 }).then((e) => e.evaluate((x) => ({ w: x.getBoundingClientRect().width, lazy: x.getAttribute('loading') })), () => null);
    await p.locator('.leaflet-overlay-pane path[tabindex="0"]').first().focus();
    let t = await tipImg('.leaflet-tooltip .tip-card img');
    ok(t && Math.abs(t.w - 160) < 2 && t.lazy === 'lazy', '鍵盤聚焦地圖點：提示框有 160px 小圖（lazy）', JSON.stringify(t));
    const nodes = await p.$$('.timeline .node');
    let seen = null;
    for (const n of nodes.slice(0, 40)) { await n.focus(); if (await p.$('.tl-tip img')) { seen = await tipImg('.tl-tip img'); break; } }
    const tipText = seen ? await p.textContent('.tl-tip') : '';
    ok(seen && Math.abs(seen.w - 160) < 2 && /\d/.test(tipText), '鍵盤聚焦時間軸事件：小圖＋名稱＋年代', tipText);
    await p.evaluate(() => document.activeElement.blur());
    ok(!(await p.$('.tl-tip')), '離開焦點提示框收起');
    await nodes[0].hover(); ok(!!(await p.waitForSelector('.tl-tip', { timeout: 3000 }).catch(() => null)), '滑過時間軸事件有提示框');
    ok(!p.errs.length, '提示框：沒有 console 錯誤', p.errs.slice(0, 2).join(' / '));
    await p.context().close();
    // 手機：第一次點數字泡泡列出那一處的卡
    p = await open(390, 844, '?year=1600');
    const bubble = p.locator('.place-cluster').first();
    await bubble.tap(); await p.waitForTimeout(500);
    const rows = await p.$$eval('.cluster-pop button[data-id]', (x) => x.length).catch(() => 0);
    ok(rows >= 2 && (await p.$$('.cluster-pop button[data-id] img')).length >= 1, '手機第一次點數字泡泡：列出那一處的卡（帶小圖）', `${rows} 張`);
    await p.locator('.cluster-pop button[data-id]').first().click(); await p.waitForTimeout(600);
    ok(new URL(p.url()).searchParams.has('card'), '清單點一下開那張卡');
    await p.context().close();
    // 圖卡格：桌機 3 欄、平板 2 欄、手機 1 欄
    for (const [vw, cols] of [[1280, 3], [900, 2], [390, 1]]) for (const [view, sel] of [['lessons', '.mysteries.cover-grid'], ['stories', '.story-index .cover-grid'], ['dives', '.dive-index .cover-grid']]) {
      const pg = await open(vw, 844, `?view=${view}`);
      const g = await pg.$eval(sel, (e) => ({ cols: getComputedStyle(e).gridTemplateColumns.split(' ').length, n: e.children.length, covers: e.querySelectorAll('.cover').length, r: (() => { const c = e.querySelector('.cover').getBoundingClientRect(); return c.width / c.height; })(), q: [...e.querySelectorAll('.cover-icon')].some((x) => /[?？❓]/.test(x.textContent)), wide: document.documentElement.scrollWidth > innerWidth }));
      ok(g.cols === cols && g.n === g.covers && Math.abs(g.r - 16 / 9) < 0.05 && !g.q && !g.wide, `${vw}px ${view}：${cols} 欄圖卡、16:9 封面、沒有問號底`, JSON.stringify(g));
      await pg.context().close();
    }
    p = await open(1280, 800, '?view=lessons');
    const mins = home.units.map(must), range = `必讀約 ${Math.min(...mins)}–${Math.max(...mins)} 分鐘`;
    ok((await p.textContent('.lists-page')).includes(range), `全部的課寫的時間和資料一致（${range}）`);
    await p.context().close();
    // 課封面：手機第一屏看得到開始按鈕，順序是大圖、標題、謎題、按鈕、學完你會
    for (const u of home.units.slice().sort((a, z) => z.mystery.length - a.mystery.length).slice(0, 2).concat(u1)) {
      const pg = await open(390, 844, `?unit=${u.id}`);
      await pg.waitForSelector('.unit-intro .btn.primary');
      const r = await pg.evaluate(() => { const y = (s) => document.querySelector(s)?.getBoundingClientRect().top ?? -1; return { bottom: document.querySelector('.unit-intro .btn.primary').getBoundingClientRect().bottom, tabs: y('.ltabs'), order: [y('.unit-intro .cover'), y('.unit-intro h2'), y('.unit-intro .mystery-big'), y('.unit-intro .btn.primary'), y('.unit-intro h3')] }; });
      ok(r.bottom <= r.tabs && r.order.every((v, i) => v >= 0 && (!i || v > r.order[i - 1])), `手機 ${u.id}：第一屏看得到「開始」，順序正確`, JSON.stringify(r));
      await pg.context().close();
    }
    // 找相似的歷史
    p = await open(1280, 800, '?view=match');
    await p.waitForSelector('.match details.conds');
    const m = await p.evaluate(() => ({ h: document.querySelector('.match h2').textContent, open: [...document.querySelectorAll('.match details.conds')].map((d) => d.open), sum: [...document.querySelectorAll('.match details.conds summary')].map((x) => x.textContent) }));
    ok(m.h === '找相似的歷史' && m.open.filter(Boolean).length === 2 && m.open[0] && m.open[1] && m.sum.every((x) => /（\d+）/.test(x)), '找相似的歷史：只展開前兩組，其他顯示組名與數量', JSON.stringify(m.sum));
    await p.context().close();
  }

  // ---- 時間軸只寫卡名、💡 不是欄位串、內文沒有段落代碼 ----
  {
    const noLine = ix.cards.filter((c) => !c.learn?.why_care && !c.one_line);
    ok(!noLine.length, '沒有 why_care 的卡都有 one_line', noLine.slice(0, 5).map((c) => c.id).join());
    for (const [vw, vh, label] of [[1280, 800, '桌機'], [390, 844, '手機']]) {
      const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: vw < 500, isMobile: vw < 500 });
      await offline(ctx);
      const p = await ctx.newPage(), errs = watch(p);
      if (vw > 500) {
        await p.goto(base, { waitUntil: 'networkidle' });
        await p.click('.timeline .era-seg button:text-is("近代早期")'); await p.waitForTimeout(900);
        const t = await p.evaluate(() => {
          const svg = document.querySelector('.timeline svg'), R = svg.getBoundingClientRect();
          const nodes = [...svg.querySelectorAll('.node')].map((n) => ({ s: n.querySelector('text').textContent, t: n.querySelector('text').getBoundingClientRect(), bar: n.querySelector('rect').getBoundingClientRect() }));
          return { n: nodes.length, pipe: nodes.filter((o) => o.s.includes('｜')).map((o) => o.s), cut: nodes.filter((o) => o.t.right > R.right + 1 && (o.t.left < R.right || o.bar.left < R.right)).map((o) => o.s) };
        });
        ok(t.n > 10 && !t.pipe.length, `${label}：時間軸放大後只寫卡名（${t.n} 個）`, t.pipe.slice(0, 2).join('；'));
        ok(!t.cut.length, `${label}：時間軸名稱沒有被右緣切掉`, t.cut.slice(0, 3).join('；'));
      }
      const c = ix.cards.find((x) => x.id === 'commodity-silk');
      await p.goto(base + '?card=commodity-silk', { waitUntil: 'networkidle' });
      const why = await p.textContent('.card-page .why');
      ok(why === `💡 ${c.one_line}`, `${label}：卡片頁 💡 是一句話`, why);
      for (const url of [`?q=${q('絲綢')}`, `?history=${hist.id}`]) {
        await p.goto(base + url, { waitUntil: 'networkidle' });
        await p.waitForSelector('.lresult .why');
        const bad = await p.$$eval('.lresult .why', (x) => x.map((e) => e.textContent).filter((s) => s.includes('｜')));
        ok(!bad.length, `${label}：${url} 清單的說明不是欄位串`, bad[0] ?? '');
      }
      // 原本寫「見 P3」的卡：讀到的是段落標題
      await p.goto(base + '?card=person-alexander', { waitUntil: 'networkidle' });
      await p.waitForSelector('.card-page h2');
      await p.waitForTimeout(600);
      await p.$eval('.card-page .cp-more', (d) => { d.open = true; });
      const text = await p.textContent('.card-page');
      ok(!/(見|寫在)\s*[A-Z]\d+/.test(text) && /見『[^』]+』/.test(text), `${label}：內文沒有段落代碼，寫的是段落標題`);
      ok(!errs.length, `${label}：沒有 console 錯誤`, errs.slice(0, 2).join(' / '));
      await ctx.close();
    }
  }

  console.log(fail ? `${fail} 項失敗` : '全部通過');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
