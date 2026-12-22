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
  [`?mode=research&tag=${q(tag)}`, { text: '結構對照' }],
  [`?place=${place.key}`, { sel: '.results', text: card.name }],
  [`?route=${route.id}`, { sel: '.results', text: route.name }],
  ['?econ=' + ix.econ.series[0].id, { sel: '.econ-panel' }],
  ['?view=me', { text: '我的' }],
  ['?view=about', { text: '關於這個網站' }],
  ['?view=match', { text: '結構對照' }],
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

  console.log(fail ? `${fail} 項失敗` : '全部通過');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
