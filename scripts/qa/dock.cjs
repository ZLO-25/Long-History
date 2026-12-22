// node dock.cjs baseUrl [截圖資料夾] → 三個區塊（首頁、內容頁）：「版面 ▾」選單的交換位置、浮動小窗、新視窗連動、效能、恢復預設、手機不受影響
const { chromium } = require('playwright');
const out = process.argv[3] || 'docs/screenshots/dock';
let fail = 0;
const ok = (name, cond, extra = '') => { console.log(`${cond ? '✓' : '✗'} ${name}${extra ? '　' + extra : ''}`); if (!cond) fail++; };
(async () => {
  const base = process.argv[2];
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e) + (process.env.STACK ? e.stack : '')));
  p.on('console', (m) => { if (m.type() === 'error' && !/tile|ERR_TUNNEL|ERR_NAME|ERR_PROXY|favicon|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  const cell = (id) => `.dock-cell[data-panel="${id}"]`;
  const slotOf = (page, id) => page.$eval(cell(id), (e) => e.dataset.slot ?? (e.classList.contains('floating') ? 'float' : '?')).catch(() => 'none');
  const center = async (page, sel) => { const bb = await (await page.$(sel)).boundingBox(); return [bb.x + bb.width / 2, bb.y + bb.height / 2, bb]; };
  const drag = async (page, sel, tx, ty) => {
    const [x, y] = await center(page, sel);
    await page.mouse.move(x, y); await page.mouse.down();
    await page.mouse.move((x + tx) / 2, (y + ty) / 2, { steps: 8 }); await page.mouse.move(tx, ty, { steps: 8 }); await page.mouse.up();
    await page.waitForTimeout(250);
  };

  // 「版面 ▾」選單
  const menu = async (label) => { await p.click('.layout-menu > .menu-btn'); await p.click(`.layout-menu .menu-pop button:has(b:text-is("${label}"))`); await p.waitForTimeout(300); };

  // ── 首頁（舊網址 ?mode=research 照開） ──
  await p.goto(base + '?mode=research', { waitUntil: 'networkidle' }); await p.waitForTimeout(1000);
  ok('首頁：初始 地圖=a 右欄=b 時間軸=c', (await slotOf(p, 'map')) === 'a' && (await slotOf(p, 'side')) === 'b' && (await slotOf(p, 'tl')) === 'c');
  ok('首頁：停靠的區塊沒有標題列', (await p.$$('.dock-bar')).length === 0);

  // 1. 交換位置
  await menu('左右交換');
  ok('首頁：左右交換 → 地圖和右欄換位置', (await slotOf(p, 'map')) === 'b' && (await slotOf(p, 'side')) === 'a');
  const mapW = (await (await p.$(`${cell('map')} .leaflet-container`)).boundingBox()).width;
  ok('首頁：換位後地圖重新量尺寸（沒有留白）', Math.abs(mapW - (await (await p.$(cell('map'))).boundingBox()).width) < 3, `地圖寬 ${Math.round(mapW)}`);
  await p.screenshot({ path: `${out}/home-swapped.png` });
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  ok('首頁：重新整理後記住新位置', (await slotOf(p, 'map')) === 'b');
  // 鍵盤：打開選單，Tab 到「上下交換」按 Enter
  await p.focus('.layout-menu > .menu-btn'); await p.keyboard.press('Enter');
  for (let i = 0; i < 20 && !(await p.evaluate(() => document.activeElement?.textContent?.startsWith('上下交換'))); i++) await p.keyboard.press('Tab');
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  ok('首頁：鍵盤也能用版面選單換位置', (await slotOf(p, 'side')) === 'c' && (await slotOf(p, 'tl')) === 'a');
  await menu('恢復預設版面');
  ok('首頁：恢復預設版面 → 位置恢復', (await slotOf(p, 'map')) === 'a' && (await slotOf(p, 'tl')) === 'c');

  // 2. 浮動小窗：時間軸變浮動、拖動、拉大小
  await menu('浮動時間軸');
  ok('首頁：時間軸變成浮動小窗', (await slotOf(p, 'tl')) === 'float');
  const mapH0 = (await (await p.$(cell('map'))).boundingBox()).height;
  ok('首頁：時間軸浮出後，地圖補滿高度', mapH0 > 700, `地圖高 ${Math.round(mapH0)}`);
  const fb0 = (await (await p.$(cell('tl'))).boundingBox());
  // 效能：拖動浮動小窗時量長任務（>50ms 會卡）與 React 是否重畫
  await p.evaluate(() => { window.__long = []; new PerformanceObserver((l) => window.__long.push(...l.getEntries().map((e) => e.duration))).observe({ type: 'longtask', buffered: false }); });
  const t0 = Date.now();
  const [hx, hy] = await center(p, `${cell('tl')} .dock-handle`);
  await p.mouse.move(hx, hy); await p.mouse.down();
  for (let i = 1; i <= 40; i++) await p.mouse.move(hx + i * 5, hy - i * 6);
  await p.mouse.up(); await p.waitForTimeout(250);
  const dragMs = Date.now() - t0;
  const longs = await p.evaluate(() => window.__long);
  const fb1 = (await (await p.$(cell('tl'))).boundingBox());
  ok('首頁：浮動小窗可以拖動', Math.abs(fb1.x - fb0.x) > 150 && Math.abs(fb1.y - fb0.y) > 150, `移動 (${Math.round(fb1.x - fb0.x)}, ${Math.round(fb1.y - fb0.y)})`);
  ok('效能：拖動 40 步沒有超過 50ms 的卡頓', longs.length === 0, `長任務 ${longs.length} 個、總耗時 ${dragMs}ms`);
  const [rx, ry] = await center(p, `${cell('tl')} .dock-resize`);
  await p.mouse.move(rx, ry); await p.mouse.down(); await p.mouse.move(rx + 120, ry + 60, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(200);
  const fb2 = (await (await p.$(cell('tl'))).boundingBox());
  ok('首頁：浮動小窗可以拉大小', fb2.width - fb1.width > 100 && fb2.height - fb1.height > 40, `${Math.round(fb1.width)}×${Math.round(fb1.height)} → ${Math.round(fb2.width)}×${Math.round(fb2.height)}`);
  await p.screenshot({ path: `${out}/home-floating.png` });
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  ok('首頁：重新整理後浮動小窗還在原位置', (await slotOf(p, 'tl')) === 'float' && Math.abs((await (await p.$(cell('tl'))).boundingBox()).x - fb2.x) < 3);
  // 連動：浮動時間軸上點一張卡 → 打開那張卡的頁面
  const nodeCount = (await p.$$(`${cell('tl')} g.node`)).length;
  await (await p.$(`${cell('tl')} g.node:not(.sel)`)).click({ force: true }); await p.waitForTimeout(500);
  const selId1 = await p.evaluate(() => new URLSearchParams(location.search).get('card'));
  ok('連動：點浮動時間軸上的卡 → 打開那張卡', !!selId1 && !!(await p.$(`${cell('content')} h1, ${cell('content')} h2`)), `card=${selId1}、時間軸 ${nodeCount} 件`);
  await p.goBack(); await p.waitForTimeout(600);
  await p.click(`${cell('tl')} .dock-btn:has-text("放回")`); await p.waitForTimeout(200);
  ok('首頁：⊟ 放回 → 時間軸回到下方', (await slotOf(p, 'tl')) === 'c');

  // 3. 新視窗：地圖拉出去
  const [pop] = await Promise.all([ctx.waitForEvent('page'), menu('地圖開新視窗')]);
  await pop.waitForTimeout(1500);
  ok('新視窗：地圖拉出成新視窗', !!(await pop.$('.popout .dock-cell[data-panel="map"] .leaflet-container')), `視窗標題「${await pop.title()}」`);
  ok('新視窗：主視窗剩下兩塊，卡片欄補滿寬度', !(await p.$(cell('map'))) && (await (await p.$(cell('side'))).boundingBox()).width > 1200);
  await p.click('.layout-menu > .menu-btn');
  ok('新視窗：版面選單出現「收回地圖」', !!(await p.$('.layout-menu .menu-pop b:text-is("收回地圖")')));
  await p.keyboard.press('Escape');
  const sz = await pop.evaluate(() => { const r = document.querySelector('.leaflet-container').getBoundingClientRect(); return [r.width, r.height]; });
  ok('新視窗：地圖填滿新視窗', sz[0] > 400 && sz[1] > 300, `${Math.round(sz[0])}×${Math.round(sz[1])}`);
  // 新視窗裡拖地圖（要靠事件轉送才拖得動）
  const tf0 = await pop.$eval('.leaflet-map-pane', (e) => e.style.transform);
  const box = await (await pop.$('.leaflet-container')).boundingBox();
  await pop.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await pop.mouse.down();
  await pop.mouse.move(box.x + box.width / 2 - 150, box.y + box.height / 2 - 80, { steps: 10 }); await pop.mouse.up(); await pop.waitForTimeout(300);
  const tf1 = await pop.$eval('.leaflet-map-pane', (e) => e.style.transform);
  ok('新視窗：地圖可以拖曳平移', tf0 !== tf1, `${tf0} → ${tf1}`);
  // 連動：新視窗的地圖上點一個地點 → 主視窗打開那張卡或地點清單
  const hit = await pop.evaluate(() => { const r0 = document.querySelector('.leaflet-container').getBoundingClientRect();
    for (const e of document.querySelectorAll('path.leaflet-interactive:not(.pulse)')) { if (!/a/.test(e.getAttribute('d') || '')) continue; const r = e.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2;
      if (r.width > 8 && x > r0.x + 40 && x < r0.right - 40 && y > r0.y + 80 && y < r0.bottom - 80 && document.elementFromPoint(x, y) === e) return [x, y]; } return null; });
  if (hit) { await pop.mouse.click(hit[0], hit[1]); await p.waitForTimeout(700); }
  ok('連動：新視窗地圖點地點 → 主視窗打開卡片或地點清單', !!hit && /[?&](card|place)=/.test(p.url()), p.url().split('?')[1] || '沒點到地點');
  ok('連動：新視窗的地圖標出那個地點', (await pop.$$('path.pulse')).length > 0);
  await p.goBack(); await p.waitForTimeout(600);
  // 效能：主視窗拉時間軸（年份一直變），新視窗地圖也在重畫時的長任務
  await p.evaluate(() => { window.__long = []; new PerformanceObserver((l) => window.__long.push(...l.getEntries().map((e) => e.duration))).observe({ type: 'longtask', buffered: false }); });
  const cur = await center(p, `${cell('tl')} .cursor-hit`);
  await p.mouse.move(cur[0], cur[1]); await p.mouse.down();
  for (let i = 1; i <= 30; i++) await p.mouse.move(cur[0] + i * 8, cur[1]);
  await p.mouse.up(); await p.waitForTimeout(300);
  const longs2 = await p.evaluate(() => window.__long);
  const yrMain = await p.$eval('.tl-year', (e) => e.textContent);
  ok('效能：新視窗開著時拖年份，沒有明顯卡頓', longs2.filter((d) => d > 200).length === 0, `長任務 ${longs2.length} 個（最長 ${Math.round(Math.max(0, ...longs2))}ms）、${yrMain}`);
  await p.screenshot({ path: `${out}/home-popout-main.png` });
  await pop.screenshot({ path: `${out}/home-popout-map.png` });
  // 關掉新視窗 → 自動收回
  await pop.close(); await p.waitForTimeout(400);
  ok('新視窗：直接關掉視窗 → 地圖自動回到主視窗', (await slotOf(p, 'map')) === 'a');
  // 拉出右欄＋時間軸浮動，再按恢復預設版面 → 全部歸位、新視窗關掉
  const [pop2] = await Promise.all([ctx.waitForEvent('page'), menu('右欄開新視窗')]);
  await pop2.waitForTimeout(500);
  ok('新視窗：右欄也能拉出去', !!(await pop2.$('.popout .home-panel')));
  await menu('浮動時間軸');
  await menu('恢復預設版面');
  ok('恢復預設版面：新視窗被關掉、浮動放回、全部回預設', pop2.isClosed() && (await slotOf(p, 'side')) === 'b' && (await slotOf(p, 'tl')) === 'c' && (await p.$$('.dock-bar')).length === 0);

  // ── 內容頁 ──
  await p.goto(base + '?mode=learn&history=taiwan', { waitUntil: 'networkidle' }); await p.waitForTimeout(1000);
  ok('內容頁：初始 文字欄=a 地圖=b 時間軸=c', (await slotOf(p, 'content')) === 'a' && (await slotOf(p, 'map')) === 'b' && (await slotOf(p, 'tl')) === 'c');
  await p.click(`${cell('tl')} .tl-toggle`); await p.waitForTimeout(700);
  await menu('上下交換');
  ok('內容頁：上下交換（時間軸到左邊、文字欄到下方）', (await slotOf(p, 'tl')) === 'a' && (await slotOf(p, 'content')) === 'c');
  await menu('恢復預設版面');
  await menu('左右交換');
  ok('內容頁：左右交換（地圖到左邊）', (await slotOf(p, 'map')) === 'a' && (await slotOf(p, 'content')) === 'b');
  await p.screenshot({ path: `${out}/page-swapped.png` });
  await menu('浮動地圖');
  ok('內容頁：地圖變成浮動小窗', (await slotOf(p, 'map')) === 'float');
  const [lpop] = await Promise.all([ctx.waitForEvent('page'), menu('時間軸開新視窗')]);
  await lpop.waitForTimeout(800);
  ok('內容頁：時間軸拉出成新視窗', !!(await lpop.$('.popout.learn .dock-cell[data-panel="tl"] svg')));
  await p.screenshot({ path: `${out}/page-float-pop.png` });
  await lpop.screenshot({ path: `${out}/page-popout-tl.png` });
  // 連動：新視窗時間軸點卡 → 主視窗文字欄打開那張卡
  const ln = await lpop.$('.popout svg g.node');
  if (ln) { await ln.click({ force: true }); await p.waitForTimeout(500); }
  ok('連動：新視窗時間軸點卡 → 主視窗打開卡片', (await p.evaluate(() => new URLSearchParams(location.search).get('card'))) != null);
  await menu('恢復預設版面');
  ok('內容頁：恢復預設版面 → 全部歸位', lpop.isClosed() && (await slotOf(p, 'content')) === 'a' && (await slotOf(p, 'map')) === 'b' && (await slotOf(p, 'tl')) === 'c');

  // ── 手機 ──
  const m = await b.newPage({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });
  await m.goto(base + '?mode=research', { waitUntil: 'networkidle' }); await m.waitForTimeout(500);
  const m1 = await m.$$('.dock-bar');
  await m.goto(base + '?mode=learn', { waitUntil: 'networkidle' }); await m.waitForTimeout(500);
  ok('手機：沒有區塊標題列、沒有版面選單，用底部分頁', !(await m.$('.layout-menu')) && !m1.length && !(await m.$$('.dock-bar')).length && !!(await m.$('.ltabs')));

  ok('console 沒有錯誤', errs.length === 0, errs.slice(0, 3).join(' / '));
  console.log(fail ? `${fail} 項失敗` : '全部通過');
  await b.close(); process.exit(fail ? 1 : 0);
})();
