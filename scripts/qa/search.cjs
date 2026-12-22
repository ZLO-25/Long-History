// node search.cjs baseUrl [截圖資料夾] → 全站搜尋（src/components/SearchResults.tsx）：規格 docs/unify-2026-12-plan.md「三」的驗收字、
// 分組順序、命中原因高亮、?q= 網址、清空回原畫面、返回回到搜尋結果
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const base = process.argv[2], out = process.argv[3] || 'docs/screenshots/search';
  fs.mkdirSync(out, { recursive: true });
  const ix = await require('./load-index.cjs')(base);
  const b = await chromium.launch();
  let fail = 0;
  const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) fail++; };
  const read = (p) => p.evaluate(() => {
    const all = (s) => [...document.querySelectorAll(s)];
    return {
      groups: all('.lsearch section').map((e) => e.className),
      units: all('.sg-units .mystery .meta').map((e) => e.textContent), paths: all('.sg-paths .mystery .q').map((e) => e.textContent),
      cards: all('.sg-cards .lresult .nm').map((e) => e.textContent), topics: all('.sg-topics .chip').length,
      reasons: all('.sg-cards .lresult .r-hl').filter((e) => e.textContent).length, marks: all('.lsearch mark').length,
      wide: document.documentElement.scrollWidth > innerWidth,
    };
  });
  const WORDS = ['羅馬為什麼滅亡', '1492', '蔡阿信', '辛亥革命', '赤壁', '工業革命', '白銀', '泉州', '罗马'];
  const ORDER = ['sg-units', 'sg-paths', 'sg-cards', 'sg-topics'];
  for (const [mode, box, vp] of [['learn', '.lsearch-box input', { width: 1440, height: 900 }], ['learn', '.lsearch-box input', { width: 390, height: 844 }], ['research', '.lsearch-box input', { width: 1440, height: 900 }], ['research', '.lsearch-box input', { width: 390, height: 844 }]]) {
    const tag = `${mode} ${vp.width}`;
    console.log(`\n== ${tag}`);
    const p = await b.newPage({ viewport: vp });
    const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|tile|openfreemap|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.route(/openfreemap|upload\.wikimedia/, (r) => r.abort());
    await p.goto(`${base}?mode=${mode}`, { waitUntil: 'networkidle' });
    for (const q of WORDS) {
      await p.fill(box, ''); await p.fill(box, q); await p.waitForTimeout(1500);
      const r = await read(p);
      const info = `課 ${r.units.length}、故事專題 ${r.paths.length}、卡 ${r.cards.length}（${r.cards.slice(0, 3).join('、')}）、標籤 ${r.topics}`;
      const order = r.groups.every((g, i) => !i || ORDER.indexOf(g) > ORDER.indexOf(r.groups[i - 1]));
      ok(r.cards.length > 0 && r.reasons === r.cards.length && r.marks > 0 && order && !r.wide && new URL(p.url()).searchParams.get('q') === q, `「${q}」有結果、分組順序、命中原因與高亮、?q=：${info}`);
      if (q === '羅馬為什麼滅亡') ok(/西羅馬為什麼會亡/.test(r.units[0] ?? ''), `西羅馬那一課排第一（${r.units[0]}）`);
      if (q === '1492') ok(r.units.length > 0 && r.cards.length === 24, `1492：有課、24 張卡（${r.units.length} 課、${r.cards.length} 張）`);
      if (q === '蔡阿信') ok(r.cards[0] === '蔡阿信', '蔡阿信（沒有學習版的人物卡）找得到');
      if (q === '辛亥革命') ok(/辛亥/.test(r.cards[0] ?? ''), '辛亥革命（沒有學習版的卡）找得到');
      if (q === '赤壁') ok(/赤壁/.test(r.cards[0] ?? ''), '赤壁之戰排第一');
      if (q === '羅馬為什麼滅亡' || q === '1492') await p.screenshot({ path: `${out}/${mode}-${vp.width}-${q === '1492' ? '1492' : 'rome'}.png` });
    }
    await p.fill(box, '辛亥革命'); await p.waitForTimeout(800);
    await p.locator('.sg-cards .lresult').first().click(); await p.waitForSelector('.card-page h2');
    ok((await p.textContent('.card-page .badge.brief')) === '簡要版', '點結果打開卡片頁（簡要版）');
    if (mode === 'learn') {
      await p.goBack(); await p.waitForSelector('.sg-cards', { timeout: 5000 }).catch(() => {});
      ok((await p.inputValue(box)) === '辛亥革命' && !!(await p.$('.sg-cards')), '上一頁回到搜尋結果');
    }
    await p.fill(box, ''); await p.waitForTimeout(600);
    ok(!(await p.$('.lsearch')) && !new URL(p.url()).searchParams.has('q'), '清空回到原畫面，網址拿掉 q');
    await p.goto(`${base}?mode=${mode}&q=${encodeURIComponent('赤壁')}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
    ok((await p.inputValue(box)) === '赤壁' && /赤壁/.test((await read(p)).cards[0] ?? ''), '直接開 ?q= 網址');
    ok(!errs.length, `沒有錯誤${errs.length ? '：' + errs[0] : ''}`);
    await p.close();
  }
  await b.close();
  console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
  process.exit(fail ? 1 : 0);
})();
