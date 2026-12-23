// 全站唯一的時間軸（D3 zoom，非線性）：臺灣／東亞／歐洲與地中海／其他地區，下面是技術軌與金融軌。
// 拉遠時（全覽）每個時代每條軌只放最重要的幾件，其餘收成「+N」（點了放大那個時代）；拉近才全部列出。
// 滑鼠移到卡上會連線到另一軌的對照卡；拖動紅線、點刻度列或空白處改變年代
import { startTransition, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { select } from 'd3-selection';
import { zoom as d3zoom, zoomIdentity, type ZoomTransform } from 'd3-zoom';
import type { Card, Econ, Storyline } from '../types';
import { scaleLinear, scaleLog } from 'd3-scale';
import { fmtEcon, ENTITY_COLORS } from '../lib/format';
import { makeBaseScale, BREAKS, MIN_YEAR, MAX_YEAR, ERAS, eraOf } from '../lib/timeScale';
import { fmtYear, yr, TYPE_COLOR, fmtRange } from '../lib/format';
import { tipHtml } from '../lib/tip';
import { EraBar } from './EraBar';
import { regionOf, REGION_LABEL } from '../lib/lane';

const AXIS_H = 26, ROW_H = 20, LANE_PAD = 6, LABEL_PX = 13.5, CHIP_W = 34;
type Track = 'tw' | 'ea' | 'eu' | 'other' | 'tech' | 'finance';
const TRACKS: Track[] = ['tw', 'ea', 'eu', 'other', 'tech', 'finance'];
const TRACK_LABEL: Record<Track, [string, string]> = { tw: ['臺灣', '臺灣'], ea: ['東亞', '東亞'], eu: [REGION_LABEL.eu, '歐洲'], other: [REGION_LABEL.other, '其他'], tech: ['技術', '技術'], finance: ['金融', '金融'] };
/** 全覽時每條軌放幾列 */
const OVERVIEW_ROWS: Record<Track, number> = { tw: 1, ea: 2, eu: 2, other: 1, tech: 1, finance: 1 };
// 技術卡、金融卡不分地區各自一條；臺灣另外一條；其餘依文明分類（lib/lane.ts）
const trackOf = (c: Card): Track => c.type === 'tech' || c.type === 'finance' ? c.type
  : c.learn?.track === '臺灣' || c.civPaths.some((p) => p.startsWith('東亞/臺灣')) ? 'tw' : regionOf(c);

interface Props {
  cards: Card[]; allCards: Card[]; year: number; setYear: (y: number) => void;
  selectedId: string | null; onOpen: (id: string) => void;
  /** 主題路徑：只亮這些卡，其餘變淡 */
  focusIds?: string[] | null;
  /** 深入專題：把畫面放大到這段年代 */
  range?: { start: number; end: number } | null;
  /** 深入專題：改用專題自己的軌道（依卡片類型分），不分地區 */
  lanesDef?: { name: string; types: string[] }[] | null;
  econ?: Econ; onEcon?: (series: string, point: number) => void; econSel?: { series: string; point: number } | null;
  /** 史前卡（整張卡都早於 MIN_YEAR）不畫在軸上，改成左上角一顆「史前」按鈕；點了打開史前的專題或清單 */
  onPrehistory?: () => void;
  /** 故事線用到越多次的卡，全覽時越優先列出 */
  stories?: Storyline[];
  /** 經濟曲線選哪個指標（null＝不畫） */
  metric: string | null; setMetric: (m: string | null) => void;
  /** 記住縮放範圍（離開首頁再回來要一樣） */
  memo?: MutableRefObject<{ range: [number, number] | null; sel: string | null } | null>;
  /** 使用者自己選了年代（拖紅線、點刻度或空白處）／按了時代 */
  onYear?: () => void; onEra?: (name: string) => void;
}

export function Timeline({ cards: cardsIn, allCards, year, setYear, selectedId, onOpen, econ, onEcon, econSel, focusIds, range, lanesDef, onPrehistory, stories, metric, setMetric, memo, onYear, onEra }: Props) {
  // 史前卡（例如 7 萬年前的認知革命）擠在軸的最左端會疊成一團，所以拿出來，另外放一顆按鈕
  const prehist = useMemo(() => cardsIn.filter((c) => c.time.end < MIN_YEAR), [cardsIn]);
  const cards = useMemo(() => cardsIn.filter((c) => c.time.end >= MIN_YEAR), [cardsIn]);
  const ECON_H = metric ? 150 : 0, EPAD = 14;
  const wrap = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(800);
  const [t, setT] = useState<ZoomTransform>(zoomIdentity);
  const dragging = useRef(false);
  // 目前選的時代；畫面寬度改變時重新套用，使用者自己縮放平移就取消
  const era = useRef<[number, number] | null>(memo?.current?.range ?? null);
  // 切換列上亮哪一顆：'all'＝全部、時代名稱、null＝自己縮放過
  const [eraSel, setEraSel] = useState<string | null>(memo?.current ? memo.current.sel : 'all');
  const lastT = useRef<ZoomTransform>(zoomIdentity);
  const [hover, setHover] = useState<string | null>(null);
  // 滑過或鍵盤聚焦事件時的提示框（小圖＋名稱＋年代）；位置用視窗座標，放得下就放上面
  const [tip, setTip] = useState<{ c: Card; x: number; y: number; below: boolean } | null>(null);
  const showTip = (c: Card, el: Element) => {
    const r = el.getBoundingClientRect(), win = el.ownerDocument.defaultView ?? window, below = r.top < 180;
    setHover(c.id); setTip({ c, x: Math.max(94, Math.min(win.innerWidth - 94, r.left + Math.min(r.width / 2, 90))), y: below ? r.bottom + 6 : r.top - 6, below });
  };
  const hideTip = () => { setHover(null); setTip(null); };

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(320, e.contentRect.width)));
    if (wrap.current) ro.observe(wrap.current);
    return () => ro.disconnect();
  }, []);

  // 左邊留一欄寫軌道名稱（專題軌道的名稱長短不一，另外寫在軌道上方）
  const narrow = width < 600;
  const G = lanesDef ? 22 : narrow ? 44 : 96, R = 28;
  const base = useMemo(() => makeBaseScale(allCards, width - G - R), [allCards, width, G]);
  const x = (y: number) => t.applyX(G + base(y));
  const yearAt = (px: number) => {
    const y = Math.round(base.invert(t.invertX(px) - G));
    return y === 0 ? 1 : y;
  };

  useEffect(() => {
    const svg = select(svgRef.current!);
    const z = d3zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 40])
      .translateExtent([[G, 0], [width, 0]])
      .extent([[G, 0], [width, 0]])
      .filter((ev: any) => !dragging.current && (ev.type === 'wheel' || ev.type.startsWith('touch') || (ev.type === 'mousedown' && !(ev.target as Element).closest('.cursor, .node'))))
      .on('zoom', (ev) => {
        // 使用者真的移動或縮放了畫面才算「自訂範圍」；只是點一下、或已在邊界上再拖，不取消目前時代
        const p = lastT.current, n = ev.transform;
        if (ev.sourceEvent && (Math.abs(n.k - p.k) > 1e-3 || Math.abs(n.x - p.x) > 1)) { era.current = null; setEraSel(null); }
        lastT.current = n; setT(n);
        if (memo && ev.sourceEvent) memo.current = { range: n.k > 1.001 ? [Math.round(base.invert(n.invertX(G) - G)), Math.round(base.invert(n.invertX(width - R) - G))] : null, sel: null };
      });
    svg.call(z).on('dblclick.zoom', null);
    (svg.node() as any).__zoom_reset = () => { era.current = null; setEraSel('all'); if (memo) memo.current = null; svg.call(z.transform, zoomIdentity); };
    // 跳到某個時代：讓 [a, b] 剛好填滿畫面
    const zoomTo = (svg.node() as any).__zoom_to = (a: number, b: number) => {
      era.current = [a, b];
      const k = Math.min(40, Math.max(1, (width - G - R) / Math.max(1, base(b) - base(a))));
      svg.call(z.transform, zoomIdentity.translate(G - (G + base(a)) * k, 0).scale(k));
    };
    // 寬度或刻度變了：有選時代就重新對準，否則回到全覽，避免畫面跑到別的年代
    if (era.current) zoomTo(...era.current); else { setEraSel('all'); svg.call(z.transform, zoomIdentity); }
    return () => { svg.on('.zoom', null); };
  }, [width, base]); // eslint-disable-line react-hooks/exhaustive-deps

  // 深入專題：打開時把畫面放大到專題年代；關掉時回到全覽
  const rangeKey = range ? `${range.start}:${range.end}` : '';
  useEffect(() => {
    const svg = svgRef.current as any;
    if (!svg) return;
    if (range) { if (range.start < MIN_YEAR) svg.__zoom_reset?.(); else svg.__zoom_to?.(range.start, range.end); setEraSel(null); }
    else if (rangeKey === '' && era.current) svg.__zoom_reset?.();
  }, [rangeKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // 依目前縮放排列：每條軌道內以貪婪法分列，避免重疊
  const overview = !lanesDef && t.k < 1.6 && (eraSel === 'all' || eraSel === null);
  const refs = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of stories ?? []) for (const st of s.stops) m.set(st.id, (m.get(st.id) ?? 0) + 1);
    return m;
  }, [stories]);
  const lanes = useMemo(() => {
    // 深入專題：依專題定義的軌道（卡片類型）分軌；沒對到的放「其他」
    const defs: { track: string; label: string; items: Card[]; max: number }[] = lanesDef
      ? (() => { const used = new Set<string>(); const out = lanesDef.map((l, i) => { const items = cards.filter((c) => l.types.includes(c.type)); items.forEach((c) => used.add(c.id)); return { track: `dive-${i % 2}`, label: l.name, items, max: 0 }; }); const rest = cards.filter((c) => !used.has(c.id)); if (rest.length) out.push({ track: `dive-${out.length % 2}`, label: '其他', items: rest, max: 0 }); return out; })()
      : TRACKS.map((track) => ({ track, label: TRACK_LABEL[track][narrow ? 1 : 0], items: cards.filter((c) => trackOf(c) === track), max: overview ? OVERVIEW_ROWS[track] : 0 })).filter((l) => l.items.length);
    return defs.map(({ track, label: laneLabel, items: all, max }) => {
      // 只排目前畫面內的卡：放大到某個時代時，軌道高度只依畫面內的卡數，技術軌與金融軌才不會被擠到下面看不到
      const items = all.filter((c) => x(Math.max(c.time.end, c.time.start)) >= G - 200 && x(c.time.start) <= width + 10)
        .sort(max
          ? (a, b) => score(b) - score(a) || a.time.start - b.time.start
          : (a, b) => a.time.start - b.time.start || b.time.end - a.time.end);
      // 每一列已經用掉的區間
      const rows: [number, number][][] = [];
      const chips: { x: number; n: number; name: string; a: number; b: number }[] = [];
      // 全覽：每個時代右端先留一個「+N」的位置（放在這條軌的最後一列）
      const chipX = (b: number) => Math.min(width - CHIP_W - 2, x(Math.min(b, MAX_YEAR)) - CHIP_W);
      if (max) { for (let i = 0; i < max; i++) rows.push([]); for (const e of ERAS) rows[max - 1].push([chipX(e.b) - 2, chipX(e.b) + CHIP_W]); }
      const hidden = new Map<string, number>();
      const placed: { c: Card; x0: number; x1: number; row: number; label: string; lx: number; left?: boolean; inside?: boolean }[] = [];
      for (const c of items) {
        const x0 = x(c.time.start), x1 = Math.max(x(c.time.end), x0 + 6);
        let label = c.name;
        // 橫條從軌道名稱那一欄外面開始時，文字改貼在欄的右緣，不要被蓋掉
        const lx = Math.max(x1 + 4, G + 4);
        // 全覽時，目前故事線／主題／選取的卡一定要畫出來：名稱縮短、放不下就多開一列、靠右邊緣的名稱改寫在左邊
        const must = !!max && (c.id === selectedId || !!focusIds?.includes(c.id));
        if (must && label.length > 8) label = `${label.slice(0, 8)}…`;
        let left = false;
        let end = lx + label.length * LABEL_PX + 8;
        // 全覽時橫條最長只佔一小段（長期的現象才不會一張就佔掉整列）
        const bx1 = max ? Math.min(x1, x0 + 28) : x1;
        const tx = max ? Math.max(bx1 + 4, G + 4) : lx;
        if (max) end = tx + label.length * LABEL_PX + 8;
        let row: number, inside = false;
        if (max) {
          let start = Math.max(x0, G);
          if (must && end > width + 4) { left = true; start = x0 - label.length * LABEL_PX - 8; end = Math.max(bx1, x0 + 6); }
          row = (must || end <= width + 4) && x1 >= G ? rows.findIndex((r) => r.every(([a, b]) => end <= a || start >= b)) : -1;
          if (row === -1 && must && x1 >= G) row = rows.push([]) - 1;
          if (row === -1) { const e = ERAS.find((q) => c.time.start < q.b) ?? ERAS[ERAS.length - 1]; hidden.set(e.name, (hidden.get(e.name) ?? 0) + 1); continue; }
          rows[row].push([start, end]);
        } else {
          // 放大後：名稱超出畫面右緣、橫條本身看得到時，改寫在橫條左邊（才不會被切掉）；
          // 左邊也放不下（橫條從畫面左邊外面或很靠左就開始、一路拉到右邊）時，寫在橫條看得到的那一段上。兩種都算進這一列佔掉的區間
          let start = x0;
          const w = label.length * LABEL_PX, leftStart = x0 - w - 8, from = Math.max(x0, G);
          if (end > width + 4 && x0 < width && x1 >= G) {
            if (leftStart >= G) { left = true; start = leftStart; end = x1; }
            else if (Math.min(x1, width) - from >= w + 8) { inside = true; end = x1; }
          }
          row = rows.findIndex((r) => r[0][1] <= start);
          if (row === -1) { row = rows.length; rows.push([[start, end]]); } else rows[row] = [[start, end]];
        }
        placed.push({ c, x0, x1: bx1, row, label, lx: left ? x0 - 4 : inside ? Math.max(x0, G) + 4 : tx, left, inside });
      }
      for (const e of ERAS) { const n = hidden.get(e.name); if (n && chipX(e.b) >= G) chips.push({ x: chipX(e.b), n, name: e.name, a: e.a, b: e.b }); }
      return { track, laneLabel, placed, chips, rows: Math.max(1, rows.length), chipRow: max ? max - 1 : Math.max(0, rows.length - 1) };
    });
    function score(c: Card) { return c.importance * 100 + (refs.get(c.id) ?? 0) * 10 + (focusIds?.includes(c.id) ? 1000 : 0) + (c.id === selectedId ? 2000 : 0); }
  }, [cards, t, base, overview, width, lanesDef, refs, focusIds, selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  // 東亞與歐洲兩軌等高：以列數較多的一軌為準，份量在畫面上相同；其他各自依列數（專題軌道則各自依卡數）
  // 專題軌道：軌道名稱自己佔一行（上方多留 12px），不再壓在第一列卡條上
  const topPad = lanesDef ? LANE_PAD + 12 : LANE_PAD;
  const pair = Math.max(0, ...lanes.filter((l) => l.track === 'ea' || l.track === 'eu').map((l) => l.rows));
  const laneHt = lanes.map((ln) => (ln.track === 'ea' || ln.track === 'eu' ? pair : ln.rows) * ROW_H + (lanesDef ? LANE_PAD : 2) + topPad - (lanesDef ? 0 : 3));
  const laneTop = laneHt.map((_, i) => laneHt.slice(0, i).reduce((a, b) => a + b, 0));
  const lanesTotal = laneHt.reduce((a, b) => a + b, 0);

  // 對照連線：滑鼠所在（或已選取）的卡 ↔ 另一軌的對照卡
  const focus = hover ?? selectedId;
  const pos = new Map<string, { x: number; y: number }>();
  lanes.forEach((ln, li) => ln.placed.forEach(({ c, x0, x1, row }) =>
    pos.set(c.id, { x: (x0 + Math.max(x1, x0 + 6)) / 2, y: AXIS_H + ECON_H + laneTop[li] + topPad + row * ROW_H + 2 + (ROW_H - 6) / 2 })));
  const fc = focus ? allCards.find((c) => c.id === focus) : undefined;
  const related = new Set(fc ? [...fc.counterparts.map((x) => x.id), ...fc.counterpart_of] : []);
  // 經濟曲線帶：共用同一條 x 刻度；只畫有來源的點與期間，不連線、不內插
  // 經濟帶放在刻度列正下方、兩條軌道之上，打開時一定看得到
  const econTop = AXIS_H;
  const m = econ?.metrics.find((x) => x.id === metric);
  const eSeries = (econ?.series ?? []).filter((s) => s.metric === metric);
  const eVals = eSeries.flatMap((s) => s.points.flatMap((p) => [p.value, p.low, p.high].filter((v): v is number => typeof v === 'number')));
  const ey = m?.scale === 'log'
    ? scaleLog().domain([Math.min(...eVals) * 0.7, Math.max(...eVals) * 1.4]).range([ECON_H - EPAD, EPAD])
    : scaleLinear().domain([0, Math.max(...eVals, 1) * 1.1]).range([ECON_H - EPAD, EPAD]);
  // 對數刻度的 d3 預設刻度太密（1、2、3…9、10…），只留 10 的次方；跨不到兩個次方時加上 2、5 倍
  const eTicks = m?.scale === 'log'
    ? (() => { const all = ey.ticks(); const p10 = all.filter((v) => Math.abs(Math.log10(v) % 1) < 1e-9 || Math.abs(Math.log10(v) % 1) > 1 - 1e-9);
        const out = p10.length >= 2 ? p10 : all.filter((v) => '125'.includes(v.toExponential()[0]));
        return out.length > 6 ? out.filter((_, i) => i % Math.ceil(out.length / 6) === 0) : out; })()
    : ey.ticks(4);
  const entities = [...new Set(eSeries.flatMap((s) => s.points.map((p) => p.entity)))];
  const ecolor = (e: string) => ENTITY_COLORS[entities.indexOf(e) % ENTITY_COLORS.length];
  const height = AXIS_H + ECON_H + lanesTotal + 4;

  // 刻度：縮放越大越細
  const span = base.invert(t.invertX(width) - G) - base.invert(t.invertX(G) - G);
  const step = span > 900 ? 100 : span > 400 ? 50 : span > 150 ? 25 : span > 60 ? 10 : 5;
  const ticks: number[] = [];
  for (let y = Math.ceil(MIN_YEAR / step) * step; y <= MAX_YEAR; y += step) ticks.push(y === 0 ? 1 : y);

  const startDrag = (e: React.PointerEvent) => {
    dragging.current = true;
    (e.target as Element).setPointerCapture(e.pointerId);
  };
  // 拖紅線：pointermove 一秒可達上百次，每次都 setYear 會讓地圖（疆域快照、標記）和清單跟著重算，拖起來一格一格卡。
  // 改成：每一影格最多更新一次；紅線用自己的 dragYear 立刻跟手，App 的 year 用 transition（低優先）更新，地圖慢一點沒關係。
  const raf = useRef<number | null>(null);
  const pendingX = useRef(0);
  const [dragYear, setDragYear] = useState<number | null>(null);
  const shownYear = dragYear ?? year;
  const onMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    pendingX.current = e.clientX;
    if (raf.current != null) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = null;
      if (!svgRef.current || !dragging.current) return;
      const r = svgRef.current.getBoundingClientRect();
      const y = Math.max(MIN_YEAR, Math.min(MAX_YEAR, yearAt(pendingX.current - r.left)));
      setDragYear(y);
      startTransition(() => setYear(y));
    });
  };
  const endDrag = () => {
    if (!dragging.current) return;
    dragging.current = false;
    // 放開時把最後的年份交給 App，並在同一個 transition 裡收掉 dragYear，紅線才不會先跳回舊年份再跳回來
    if (dragYear != null) onYear?.();
    startTransition(() => { setDragYear((d) => { if (d != null) setYear(d); return null; }); });
  };
  const clickAxis = (e: React.MouseEvent) => {
    const r = svgRef.current!.getBoundingClientRect();
    setYear(Math.max(MIN_YEAR, Math.min(MAX_YEAR, yearAt(e.clientX - r.left))));
    onYear?.();
  };

  const cx = x(shownYear);
  // 畫面左右兩端是哪一年（給「正在看」那行字用）
  const viewA = Math.round(base.invert(t.invertX(G) - G)), viewB = Math.round(base.invert(t.invertX(width - R) - G));
  // 紅線在畫面外時，年份標籤貼在邊緣並加箭頭，提醒「目前年代在左邊／右邊」
  const curOff = cx < G - 1 ? 'left' : cx > width - 4 ? 'right' : null;
  const badgeText = `${curOff === 'left' ? '◀ ' : ''}${shownYear < MIN_YEAR ? `${yr(shownYear)}（在軸外）` : fmtYear(shownYear)}${curOff === 'right' ? ' ▶' : ''}`;
  // 標籤框寬度依文字長度（中文約 11px、其他約 6.5px），「7 萬年前（在軸外）」才不會被裁掉
  const badgeW = Math.max(60, [...badgeText].reduce((a, ch) => a + (/[\u2E80-\uFFFF]/.test(ch) ? 11 : 6.5), 0) + 16);
  const badgeX = Math.max(badgeW / 2, Math.min(width - badgeW / 2, cx));
  const goEra = (name: string, a: number, b: number) => {
    (svgRef.current as any)?.__zoom_to?.(a, b); setEraSel(name); if (memo) memo.current = { range: [a, b], sel: name };
    if (year < a || year > b) setYear(a);
    onEra?.(name);
  };
  return (
    <div className="timeline" ref={wrap}>
      <div className="tl-head">
        <span className="tl-year" title="地圖與清單顯示的年代（紅線）">紅線：{yr(shownYear)}・{eraOf(shownYear)}</span>
        {prehist.length > 0 && <button className="chip tl-prehist" onClick={onPrehistory} disabled={!onPrehistory} title={`比前 800 年更早的 ${prehist.length} 張卡（${prehist.map((c) => c.name).join('、')}）：時間太長，畫在深入專題的「深時間軸」`}>◂ 史前 {prehist.length}</button>}
        <EraBar active={eraSel} range={[viewA, viewB]} onAll={() => (svgRef.current as any)?.__zoom_reset?.()} onEra={goEra} />
        <span className="tl-hint" title="滾輪縮放、拖曳平移；拖動紅線或點刻度列改變年代">ⓘ 怎麼操作</span>
        {econ && <label className="econ-toggle">經濟曲線
          <select value={metric ?? ''} onChange={(e) => setMetric(e.target.value || null)}>
            <option value="">不顯示</option>
            {econ.metrics.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </label>}
      </div>
      <svg ref={svgRef} width={width} height={height} onPointerMove={onMove} onPointerUp={endDrag} onPointerLeave={endDrag}>
        <defs><clipPath id="tl-clip"><rect x={lanesDef ? 0 : G} y={-4} width={Math.max(0, width - (lanesDef ? 0 : G))} height={3000} /></clipPath></defs>
        <g className="axis" onClick={clickAxis}>
          <rect x={0} y={0} width={width} height={AXIS_H} className="axis-bg" />
          {(() => { let lastLabel = -Infinity; return ticks.map((y) => {
            const px = x(y);
            if (px < G - 1 || px > width + 20) return null;
            const major = BREAKS.includes(y) || y % 100 === 0;
            return (
              <g key={y} transform={`translate(${px},0)`}>
                <line y1={AXIS_H - (major ? 8 : 4)} y2={height} className={major ? 'tick major' : 'tick'} />
                {(major || step <= 25) && px - lastLabel >= 50 && ((lastLabel = px), true) && <text y={13} textAnchor="middle">{fmtYear(y)}</text>}
              </g>
            );
          }); })()}
        </g>
        {lanes.map((ln, li) => {
          const top = AXIS_H + ECON_H + laneTop[li];
          const h = laneHt[li];
          return (
            <g key={`${ln.track}-${li}`} transform={`translate(0,${top})`}>
              <rect x={0} y={0} width={width} height={h} className={`lane lane-${ln.track}`} onClick={clickAxis} />
              {overview && ERAS.map((e) => { const a = Math.max(G, x(e.a)), b = Math.min(width, x(Math.min(e.b, MAX_YEAR)));
                return b > a && <rect key={e.name} x={a + 1} y={1} width={Math.max(0, b - a - 2)} height={h - 2} fill={e.color} opacity={0.22} className="tl-era-bg" />; })}
              {lanesDef && <rect x={0} y={0} width={3} height={h} className="lane-bar" />}
              <g clipPath="url(#tl-clip)">{ln.placed.map(({ c, x0, x1, row, label, lx, left, inside }) => {
                if (x1 < -200 || x0 > width + 10) return null;
                const y = topPad + row * ROW_H + 2;
                const sel = c.id === selectedId;
                const rel = related.has(c.id);
                return (
                  <g key={c.id} className={`node ${sel ? 'sel' : ''} ${rel ? 'rel' : ''} ${fc ? (!sel && !rel && c.id !== focus ? 'dim' : '') : focusIds && !focusIds.includes(c.id) ? 'dim' : focusIds && !lanesDef ? 'rel' : ''}`} onClick={() => { hideTip(); onOpen(c.id); }}
                    onMouseEnter={(e) => showTip(c, e.currentTarget)} onMouseLeave={hideTip} onFocus={(e) => showTip(c, e.currentTarget)} onBlur={hideTip}
                    tabIndex={0} role="button" aria-label={`${c.name}，${fmtRange(c.time.start, c.time.end)}`} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hideTip(); onOpen(c.id); } }} transform={`translate(${x0},${y})`}>
                    <rect width={x1 - x0} height={ROW_H - 6} rx={3} fill={TYPE_COLOR[c.type]} opacity={sel ? 1 : 0.85} />
                    <text className={inside ? 'in-bar' : undefined} x={left ? -4 : inside ? lx - x0 : Math.max(Math.max(x1 - x0, 6) + 4, lx - x0)} textAnchor={left ? 'end' : undefined} y={ROW_H - 9}>{label}</text>
                  </g>
                );
              })}
              {ln.chips.map((ch) => (
                <g key={ch.name} className="tl-more" transform={`translate(${ch.x},${topPad + ln.chipRow * ROW_H + 2})`} onClick={() => goEra(ch.name, ch.a, ch.b)} role="button" aria-label={`${ch.name}${ln.laneLabel}還有 ${ch.n} 件，放大看`}>
                  <title>{`${ch.name}・${ln.laneLabel}還有 ${ch.n} 件，點一下放大`}</title>
                  <rect width={CHIP_W - 2} height={ROW_H - 6} rx={7} /><text x={(CHIP_W - 2) / 2} y={ROW_H - 9} textAnchor="middle">+{ch.n}</text>
                </g>))}
              </g>
              <text x={4} y={lanesDef ? 12 : Math.min(h - 4, h / 2 + 4.5)} className="lane-label">{ln.laneLabel}</text>
            </g>
          );
        })}
        {fc && pos.has(fc.id) && [...related].map((id) => {
          const a = pos.get(fc.id)!, b = pos.get(id);
          if (!b) return null;
          return <line key={id} className="cp-link" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
        {m && (
          <g className="econ" transform={`translate(0,${econTop})`}>
            <rect x={0} y={0} width={width} height={ECON_H} className="lane lane-econ" />
            <text x={4} y={12} className="lane-label">{m.name}（{m.unit}{m.scale === 'log' ? '，對數刻度' : ''}）</text>
            {eTicks.map((v) => (
              <g key={v} transform={`translate(0,${ey(v)})`}>
                <line x1={G} x2={width} className="econ-grid" />
                <text x={width - 4} y={-2} textAnchor="end" className="econ-tick">{fmtEcon(v, m.id)}</text>
              </g>))}
            {eSeries.map((s) => s.points.map((p, i) => {
              const x0 = x(p.start), x1 = x(p.end);
              if (x1 < -10 || x0 > width + 10) return null;
              const c = ecolor(p.entity);
              const sel = econSel?.series === s.id && econSel.point === i;
              const val = p.value != null ? fmtEcon(p.value, m.id) : `${fmtEcon(p.low!, m.id)}–${fmtEcon(p.high!, m.id)}`;
              const tip = `${p.entity}｜${p.start === p.end ? fmtYear(p.start) : `${fmtYear(p.start)}–${fmtYear(p.end)}`} 年｜${val}\n${s.name}（${s.kind}・${p.verification}）${p.note ? `\n${p.note}` : ''}\n點一下看來源`;
              const span = x1 - x0 > 3;
              return (
                <g key={`${s.id}-${i}`} className={`epoint ${sel ? 'sel' : ''} kind-${s.kind}`} onClick={() => onEcon?.(s.id, i)}>
                  <title>{tip}</title>
                  {p.value != null
                    ? (span ? <line x1={x0} x2={x1} y1={ey(p.value)} y2={ey(p.value)} stroke={c} strokeWidth={sel ? 6 : 4} />
                            : <circle cx={x0} cy={ey(p.value)} r={sel ? 6 : 4.5} fill={s.kind === '登記' ? '#fff' : c} stroke={c} strokeWidth={2} />)
                    : (span ? <rect x={x0} width={x1 - x0} y={ey(p.high!)} height={Math.max(2, ey(p.low!) - ey(p.high!))} fill={c} opacity={0.35} stroke={c} />
                            : <line x1={x0} x2={x0} y1={ey(p.high!)} y2={ey(p.low!)} stroke={c} strokeWidth={sel ? 6 : 4} />)}
                </g>
              );
            }))}
          </g>
        )}
        {curOff !== 'left' && <g className="cursor" transform={`translate(${cx},0)`} onPointerDown={startDrag}>
          <line y1={0} y2={height} />
          <rect x={-7} y={0} width={14} height={height} className="cursor-hit" />
        </g>}
        <g className={`cursor-tag ${curOff ? 'off' : ''}`} transform={`translate(${badgeX},0)`}
          onPointerDown={curOff ? undefined : startDrag} onClick={curOff ? () => { const a = Math.max(MIN_YEAR, year - 50), b = Math.min(MAX_YEAR, year + 50); (svgRef.current as any)?.__zoom_to?.(a, b); setEraSel(null); } : undefined}>
          {curOff && <title>目前年代不在畫面上，點一下移過去</title>}
          <rect x={-badgeW / 2} y={3} width={badgeW} height={17} rx={8} className="cursor-badge" />
          <text y={16} textAnchor="middle">{badgeText}</text>
        </g>
      </svg>
      {tip && <div className={`tl-tip ${tip.below ? 'below' : ''}`} style={{ left: tip.x, top: tip.y }} role="tooltip" dangerouslySetInnerHTML={{ __html: tipHtml(tip.c) }} />}
      {m && <div className="econ-legend">
        {entities.map((e) => <span key={e}><i style={{ background: ecolor(e) }} />{e}</span>)}
        <span className="muted">● 估計／實測　○ 官方登記　橫條＝一段期間　方塊或直條＝數值範圍。只畫有來源的點，不連線、不補中間年份。</span>
      </div>}
    </div>
  );
}
