// Leaflet 地圖：歷代疆域（示意）＋道路／航線＋卡片地點；隨年代同步更新
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Menu, type MenuItem } from '../app/Menu';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './map-base.css';
import type { Index, Card, Chain } from '../types';
import { posAt } from '../lib/chain';
import { addBasemap } from '../lib/basemap';
import { labelLayer } from '../lib/labelLayer';
import { biHtml, biParts, cardEn, setNameTable } from '../lib/bilingual';
import './peoples.css';
import { loadPeoples, loadPeopleGeo, loadPeopleLangs, PEOPLE_INTRO, PEOPLE_MIGS, MIG_PREFIX, isMigView, type Peoples, type PLang, type PFamily, type PMigration } from '../lib/peoples';
import { activeAt, fmtYear, KIND_LABEL, METHOD_LABEL, SEG_LABEL, ERA_LABEL, eraOf, roadInEra, TYPE_COLOR, TYPE_ICON, fmtRange } from '../lib/format';
import { tipHtml, escHtml } from '../lib/tip';
import { thumbUrl } from '../lib/thumb';

interface Props {
  index: Index; cards: Card[]; year: number;
  /** marks：主題路徑的編號（依年代排的第幾張卡），畫在該地點上 */
  /** colors：航線各自的顏色；focus：被選中的航線（其餘淡化、視野飛過去）；dim：專題頁時把不屬於專題的地點調淡 */
  highlight: { keys: string[]; routes: string[]; colors?: Record<string, string>; focus?: string | null; dim?: boolean; marks?: { key: string; n: number; name: string; en?: string; start?: number; hideFuture?: boolean }[] };
  onPlace: (key: string) => void; onRoute: (id: string) => void; compact?: boolean;
  chain?: { chain: Chain; t: number } | null;
  todayOn?: boolean; setTodayOn?: (v: boolean) => void; onToday?: (id: string) => void; todaySel?: string | null;
  // 目前選的史：其他史的卡淡化成背景小點；home＝一開始框住的範圍
  bgCards?: Card[]; home?: [[number, number], [number, number]] | null;
  /** 記住中心與縮放（首頁離開再回來要一樣） */
  memo?: MutableRefObject<{ center: [number, number]; zoom: number } | null>;
  /** 首頁：「今天的一課」的標記；panTo＝要移過去的地方（移過就標 done）；onUserMove＝使用者自己動過地圖 */
  today?: { lat: number; lng: number; name: string; title: string; onOpen: () => void } | null;
  panTo?: { lat: number; lng: number; done: boolean } | null; onUserMove?: () => void;
  // 深入專題：主視覺（勢力圖／領土圖，public/data/dives/<file>）；人物卡的人生軌跡（依年份連線）
  power?: { file: string; title: string; legend?: string; files?: string[] } | null; onCard?: (id: string) => void;
  trail?: { lat: number; lng: number; year: number; name: string }[] | null;
  // 人群圖層（今天）：國家依多數人母語的語系上色＋Glottolog 語言點；sel＝目前打開的國家（Natural Earth 國名）
  peoples?: { on: boolean; setOn: (v: boolean) => void; sel: string | null; onPick: (id: string) => void } | null;
}

// 「看哪裡 ▾」的視野
const VIEWS: { label: string; desc: string; bounds: [[number, number], [number, number]] }[] = [
  { label: '東亞', desc: '中國、朝鮮半島、日本、臺灣', bounds: [[0, 95], [45, 145]] },
  { label: '地中海', desc: '希臘、羅馬、埃及、西亞', bounds: [[29, -10], [48, 42]] },
  { label: '中國', desc: '黃河到長江流域', bounds: [[20, 95], [45, 125]] },
  { label: '歐亞', desc: '從歐洲一路到東亞', bounds: [[18, -10], [52, 125]] },
  { label: '全球', desc: '整個世界', bounds: [[-40, -120], [65, 150]] },
];
// 今日對照層的視野：大致涵蓋巴拿馬到東亞
const TODAY_VIEW: [[number, number], [number, number]] = [[-5, -85], [55, 125]];
const TAIWAN_VIEW: [[number, number], [number, number]] = [[21.8, 119.4], [25.4, 122.1]];
const esc = (x: string) => x.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]!));
const hue = (s: string) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
const borderCache = new Map<string, Promise<any>>();
const loadBorders = (file: string) => {
  if (!borderCache.has(file)) borderCache.set(file, fetch(`${import.meta.env.BASE_URL}data/borders/${file}`).then((r) => r.json()));
  return borderCache.get(file)!;
};

// 深入專題的勢力圖：每個檔案只下載、解析一次，切回去不用再等
const powerCache = new Map<string, Promise<any>>();
const loadPower = (file: string) => {
  if (!powerCache.has(file)) powerCache.set(file, fetch(`${import.meta.env.BASE_URL}data/dives/${file}`).then((r) => r.json()).catch((e) => { powerCache.delete(file); throw e; }));
  return powerCache.get(file)!;
};

// 古道資料（data/awmc-roads.geojson）的範圍：[南, 西], [北, 東]
const ROADS_BOUNDS = L.latLngBounds([23.9, -9.3], [56.6, 52.9]);

export function MapView({ index, cards, year, highlight, onPlace, onRoute, compact, chain, todayOn, setTodayOn, onToday, todaySel, bgCards, home, memo, power, onCard, trail, peoples, today, panTo, onUserMove }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>();
  const topicZoom = useRef<() => void>(() => {});
  const yearRef = useRef(year); yearRef.current = year;
  const memoRef = useRef(memo); memoRef.current = memo;
  const layers = useRef<{ borders: L.LayerGroup; routes: L.LayerGroup; itinere: L.LayerGroup; awmc: L.LayerGroup; places: L.LayerGroup; hl: L.LayerGroup; topic: L.LayerGroup; chain: L.LayerGroup; mover: L.LayerGroup; today: L.LayerGroup; power: L.LayerGroup; trail: L.LayerGroup; peoples: L.LayerGroup; plangs: L.LayerGroup; ptribes: L.LayerGroup; pmig: L.LayerGroup }>();
  const canvasR = useRef<{ borders: L.Canvas; roads: L.Canvas; peoples: L.Canvas; plangs: L.Canvas }>();
  const cb = useRef({ onPlace, onRoute, onToday, onCard, onPeople: peoples?.onPick });
  cb.current = { onPlace, onRoute, onToday, onCard, onPeople: peoples?.onPick };
  const userMove = useRef(onUserMove); userMove.current = onUserMove;
  const todayRef = useRef(today); todayRef.current = today;
  const peoplesOn = !!peoples?.on;
  const peopleSel = peoples?.sel ?? null;
  const migView = peoplesOn && isMigView(peopleSel);
  // 疆域快照的狀態：標籤文字在畫面上才組（要用目前選的年份，不是快照自己的年份）
  const [snapInfo, setSnapInfo] = useState<{ today: boolean; year: number; covered: boolean; none?: boolean }>({ today: false, year: 0, covered: false });
  const snapLabel = peoplesOn ? '人群圖層：今天的國界（已隱藏古代疆域）' : snapInfo.today ? '今日對照層：已隱藏古代疆域'
    : snapInfo.none ? `${fmtYear(year)}：還沒有國家，不畫疆域`
    : `疆域示意：${fmtYear(year)} 年${snapInfo.year && snapInfo.year !== year ? `（用最接近的 ${fmtYear(snapInfo.year)} 年世界疆域快照）` : ''}${snapInfo.covered ? '（深入專題地圖範圍內以該地圖為準）' : ''}`;
  const [powerBox, setPowerBox] = useState<L.LatLngBounds | null>(null);
  const [legendOpen, setLegendOpen] = useState(false);
  // 打開專題勢力圖時圖例先收起來，免得蓋住主角區域（顏色說明在專題頁）
  const legendPower = power?.file ?? null;
  useEffect(() => { if (legendPower) setLegendOpen(false); }, [legendPower]);
  // 地圖上的名稱一律「繁中＋英文」：先載入對照表
  useMemo(() => setNameTable(index.names), [index]);

  // 地圖還藏著（手機在別的分頁，容器大小是 0）時算不出該縮放到哪裡：先記下來，等地圖顯示出來再移過去
  const pendingFly = useRef<(() => void) | null>(null);
  const flyB = (b: L.LatLngBoundsExpression, o: L.FitBoundsOptions & { duration?: number; floor?: number }) => {
    const m = map.current; if (!m) return;
    m.invalidateSize({ animate: false }); // 先重新量容器：剛掛上地圖時 Leaflet 記的可能是版面還沒排好的舊大小
    const s = m.getSize();
    if (s.x < 60 || s.y < 60) { pendingFly.current = () => flyB(b, { ...o, duration: 0 }); return; }
    pendingFly.current = null;
    // 範圍太大、螢幕太窄（手機看橫跨半個地球的遷徙）時，硬塞進畫面會縮到整個世界只剩一條、站名全疊在一起：
    // 最小只縮到 floor 指定的級數，以範圍中心為準，其餘讓使用者自己拖
    const bb = L.latLngBounds(b as L.LatLngBoundsLiteral);
    if (o.floor != null && m.getBoundsZoom(bb) < o.floor) m.flyTo(bb.getCenter(), o.floor, { duration: o.duration });
    else m.flyToBounds(b, o);
  };
  useEffect(() => {
    const m = L.map(el.current!, { zoomControl: true, worldCopyJump: true, preferCanvas: false, zoomSnap: 0.5 }).setView(memo?.current?.center ?? (compact ? [38, 18] : [39, 20]), memo?.current?.zoom ?? 4);
    m.on('moveend', () => { const r = memoRef.current; if (!r || m.getSize().x <= 60) return; const c = m.getCenter(); r.current = { center: [c.lat, c.lng], zoom: m.getZoom() }; });
    m.setMaxZoom(12);
    for (const ev of ['pointerdown', 'wheel', 'keydown']) m.getContainer().addEventListener(ev, () => userMove.current?.(), { passive: true });
    // 底圖不帶文字，地名由 labelLayer 畫成繁中＋英文（見 lib/basemap.ts、lib/labelLayer.ts）
    m.attributionControl.setPrefix(false).addAttribution('疆域 historical-basemaps｜古道 AWMC／Barrington Atlas｜古地名 Pleiades');
    addBasemap(m);
    performance.mark('hr:map');
    labelLayer().addTo(m);
    m.createPane('borders').style.zIndex = '350';
    m.createPane('power').style.zIndex = '360';
    m.createPane('peoples').style.zIndex = '355';
    const noteZoom = () => { m.getContainer().dataset.zoom = m.getZoom().toFixed(2); }; m.on('zoomend moveend', noteZoom); noteZoom(); // 給自動測試讀目前縮放
    // 效能：疆域（一個年代上千個多邊形）和古道網改畫在 canvas，不再產生數千個 SVG 節點
    canvasR.current = { borders: L.canvas({ pane: 'borders', padding: 0.3 }), roads: L.canvas({ padding: 0.3 }), peoples: L.canvas({ pane: 'peoples', padding: 0.3 }), plangs: L.canvas({ padding: 0.3 }) };
    layers.current = {
      borders: L.layerGroup().addTo(m), awmc: L.layerGroup().addTo(m), itinere: L.layerGroup().addTo(m), routes: L.layerGroup().addTo(m),
      places: L.layerGroup().addTo(m), hl: L.layerGroup().addTo(m), topic: L.layerGroup().addTo(m), chain: L.layerGroup().addTo(m), mover: L.layerGroup().addTo(m), today: L.layerGroup().addTo(m),
      power: L.layerGroup().addTo(m), trail: L.layerGroup().addTo(m), peoples: L.layerGroup().addTo(m), plangs: L.layerGroup().addTo(m), ptribes: L.layerGroup().addTo(m), pmig: L.layerGroup().addTo(m),
    };
    map.current = m;
    // 區塊被拖曳改大小時，馬上讓 Leaflet 重新量容器，地圖才不會留白或偏掉
    const ro = new ResizeObserver(() => { m.invalidateSize({ animate: false }); const s = m.getSize(); if (pendingFly.current && s.x >= 60 && s.y >= 60) { const f = pendingFly.current; pendingFly.current = null; f(); } });
    ro.observe(el.current!);
    // 縮放動畫還沒結束就拆掉地圖時，Leaflet 的收尾計時器會讀已經不存在的圖層：先把旗標關掉
    return () => { ro.disconnect(); m.off('zoomend', topicZoom.current); (m as unknown as { _animatingZoom: boolean })._animatingZoom = false; m.remove(); map.current = undefined; };
  }, []);

  // 首頁和內容頁共用同一張地圖：回到首頁時，移回離開前的位置
  const wasHome = useRef(!!memo);
  useEffect(() => {
    const m = map.current, back = memo?.current;
    if (memo && !wasHome.current && m && back) { m.stop(); m.invalidateSize({ animate: false }); m.setView(back.center, back.zoom, { animate: false }); }
    wasHome.current = !!memo;
  }, [!!memo]); // eslint-disable-line react-hooks/exhaustive-deps

  // 「今天的一課」：第一次直接移過去，按「換一課」時飛過去
  const panned = useRef(false);
  useEffect(() => {
    const m = map.current;
    if (!m || !panTo || panTo.done) return;
    panTo.done = true;
    const z = Math.min(Math.max(m.getZoom(), 4), 5);
    if (panned.current && m.getSize().x > 60) m.flyTo([panTo.lat, panTo.lng], z, { duration: 0.6 });
    else m.setView([panTo.lat, panTo.lng], z, { animate: false });
    panned.current = true;
  }, [panTo]);
  useEffect(() => {
    const m = map.current;
    if (!m || !today) return;
    const label = `今天的一課：${today.title}（${today.name}）`;
    const pin = L.marker([today.lat, today.lng], { icon: L.divIcon({ className: 'today-pin', html: '<span class="tp"><span class="tp-label">📖 今天的一課</span><span class="tp-pin"></span></span>', iconSize: [0, 0] }), zIndexOffset: 1000, keyboard: true })
      .bindTooltip(escHtml(label), { direction: 'bottom', offset: [0, 10] }).on('click', () => todayRef.current?.onOpen()).addTo(m);
    pin.getElement()?.setAttribute('aria-label', label);
    return () => { pin.remove(); };
  }, [today?.lat, today?.lng, today?.title]); // eslint-disable-line react-hooks/exhaustive-deps

  // 疆域：選「不晚於目前年代」的最近快照
  const snap = useMemo(() => {
    const s = [...index.borders.snapshots].sort((a, b) => a.year - b.year);
    // 比最早的快照還早 200 年以上（例如史前）就不畫疆域，免得把後來的國家畫到幾萬年前
    return s.filter((x) => x.year <= year).pop() ?? (s[0] && year >= s[0].year - 200 ? s[0] : null);
  }, [index.borders, year]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let cancelled = false;
    // 今日對照層打開時，不畫古代疆域，避免把古代邊界誤認為今天的國界
    if (todayOn || peoplesOn) { layers.current?.borders.clearLayers(); setSnapInfo((s) => ({ ...s, today: !!todayOn })); return; }
    const box = powerBox?.pad(0.2) ?? null;
    let covered = 0;
    if (!snap) { layers.current?.borders.clearLayers(); setSnapInfo({ today: false, year: 0, covered: false, none: true }); return; }
    loadBorders(snap.file).then((gj) => {
      if (cancelled || !layers.current) return;
      const g = layers.current.borders;
      g.clearLayers();
      L.geoJSON(gj, {
        pane: 'borders',
        ...({ renderer: canvasR.current?.borders } as L.GeoJSONOptions),
        style: (f) => {
          const h = hue(f?.properties?.name ?? '');
          // 專題地圖打開時，完全落在專題地圖範圍內的疆域多邊形只留淡邊線，不再疊一層填色（以專題地圖為準）
          if (box && f && box.contains(L.geoJSON(f as any).getBounds())) { covered++; return { color: `hsl(${h},45%,40%)`, weight: 0.5, opacity: 0.3, fillOpacity: 0, dashArray: '3 3' }; }
          return { color: `hsl(${h},45%,40%)`, weight: 1, fillColor: `hsl(${h},60%,55%)`, fillOpacity: 0.16, dashArray: '3 3' };
        },
        onEachFeature: (f, layer) => layer.bindTooltip(`${f.properties.zh ?? ''} <span class="en">${f.properties.name}</span>（疆界示意）`, { sticky: true }),
      }).addTo(g);
      setSnapInfo({ today: false, year: snap.year, covered: covered > 0 });
    });
    return () => { cancelled = true; };
  }, [snap, todayOn, peoplesOn, powerBox, snap ? 0 : year]); // eslint-disable-line react-hooks/exhaustive-deps

  // Itiner-e 精細道路（若已用 npm run roads 下載）
  useEffect(() => {
    if (!index.itinere || !layers.current) return;
    fetch(`${import.meta.env.BASE_URL}data/itinere.geojson`).then((r) => r.json()).then((gj) => {
      L.geoJSON(gj, { renderer: canvasR.current?.roads, style: { color: '#8b5a2b', weight: 1, opacity: 0.55 }, interactive: false } as L.GeoJSONOptions).addTo(layers.current!.itinere);
    });
  }, [index.itinere]);
  useEffect(() => {
    const m = map.current, g = layers.current?.itinere;
    if (!m || !g) return;
    const show = year >= -312 && year <= 500;
    if (show && !m.hasLayer(g)) g.addTo(m); else if (!show && m.hasLayer(g)) m.removeLayer(g);
  }, [year]);

  // AWMC 古代道路網（巴林頓地圖集）：依地圖集標註的時代顯示
  const [awmc, setAwmc] = useState<any>(null);
  const era = eraOf(year);
  // 效能：古道檔很大（gzip 後約 0.5 MB、解析約 2 MB），只在「可能看得到」時才下載：
  // 年代落在會畫古道的時代、縮放 ≥ 5、而且目前地圖範圍和古道資料的範圍有交集。載入後就留著。
  const wantRoads = era !== 'M';
  useEffect(() => {
    const m = map.current;
    if (!wantRoads || awmc || !m) return;
    let dead = false, started = false;
    const check = () => {
      if (dead || started || m.getZoom() < 5 || !m.getBounds().intersects(ROADS_BOUNDS)) return;
      started = true;
      fetch(`${import.meta.env.BASE_URL}data/awmc-roads.geojson`).then((r) => r.json()).then((gj) => { if (!dead) setAwmc(gj); }).catch(() => { started = false; });
    };
    check();
    m.on('moveend zoomend', check);
    return () => { dead = true; m.off('moveend zoomend', check); };
  }, [wantRoads, awmc]);
  useEffect(() => {
    const g = layers.current?.awmc;
    if (!g || !awmc) return;
    g.clearLayers();
    L.geoJSON(awmc, {
      ...({ renderer: canvasR.current?.roads } as L.GeoJSONOptions),
      filter: (f) => roadInEra(f.properties.t, era),
      style: (f) => ({ color: '#8b5a2b', weight: f?.properties.m ? 1.6 : 0.9, opacity: f?.properties.t ? 0.6 : 0.4, dashArray: f?.properties.k ? undefined : '4 3' }),
      onEachFeature: (f, layer) => layer.bindTooltip(`${biHtml(f.properties.n || '古道')}（巴林頓地圖集；${f.properties.k ? '路線確定' : '大致路線'}；${f.properties.t ? `時代 ${f.properties.t}` : '未標時代'}）`, { sticky: true }),
    }).addTo(g);
  }, [awmc, era]);

  // 主要道路、航線與長城（沿古道網描線／依史料經停港計算）
  useEffect(() => {
    const g = layers.current?.routes;
    if (!g) return;
    g.clearLayers();
    for (const r of index.routes) {
      const on = r.start <= year && year <= r.end;
      const hl = highlight.routes.includes(r.id);
      if (!on && !hl) continue;
      const focus = highlight.focus, isFocus = !!focus && r.id === focus, faded = !!focus && hl && !isFocus;
      const color = (hl && highlight.colors?.[r.id]) || (r.kind === 'migration' ? '#a21caf' : r.method === 'stations' ? '#555' : r.kind === 'sea' ? '#2b6cb0' : r.kind === 'wall' ? '#6b2737' : '#8b4513');
      const base = isFocus ? 7 : faded ? 2.5 : hl ? (highlight.routes.length > 3 ? 3.5 : 6) : r.kind === 'sea' ? 2.5 : r.kind === 'wall' ? 4.5 : 3.5;
      const tip = `${biHtml(r.name)}（${KIND_LABEL[r.kind]}・${METHOD_LABEL[r.method]}）`;
      for (const sg of r.segments) {
        const line = L.polyline(sg.coords, {
          color, opacity: faded ? 0.4 : on || (hl && highlight.colors) ? 0.9 : 0.45,
          weight: sg.kind === 'gap' ? Math.max(2, base - 1.5) : base,
          dashArray: r.kind === 'migration' ? '3 7' : sg.kind === 'unknown' ? '1 7' : r.kind === 'sea' ? '6 6' : sg.kind === 'approx' ? '8 4' : sg.kind === 'gap' ? '2 5' : undefined,
        });
        line.bindTooltip(`${tip}${r.kind === 'road' || sg.kind === 'unknown' ? `：${SEG_LABEL[sg.kind]}` : ''}`, { sticky: true });
        line.on('click', () => cb.current.onRoute(r.id));
        line.addTo(g);
      }
      if ((hl && !faded) || r.method === 'stations') for (const st of r.stations) L.circleMarker([st.lat, st.lng], { radius: 3, color, weight: 1, fillOpacity: 1 }).bindTooltip(biHtml(st.name)).addTo(g);
    }
  }, [index.routes, year, highlight]); // eslint-disable-line react-hooks/exhaustive-deps

  // 地點：同一地點合併成一個點，點擊列出所有卡片
  const places = useMemo(() => {
    const m = new Map<string, { key: string; lat: number; lng: number; name: string; modern: string; cards: Card[]; precision: string }>();
    for (const c of cards) for (const l of c.place.locations) {
      const p = m.get(l.key) ?? { key: l.key, lat: l.lat, lng: l.lng, name: l.name_ancient, modern: l.name_modern, cards: [], precision: l.precision };
      if (!p.cards.includes(c)) p.cards.push(c);
      m.set(l.key, p);
    }
    return [...m.values()];
  }, [cards]);
  const dimKeys = useMemo(() => (highlight.dim && (highlight.marks ?? []).length ? new Set((highlight.marks ?? []).map((x) => x.key)) : null), [highlight]);
  // 縮小時只畫「這一年正在發生」的地點，靠得太近的併成一顆數字泡泡；放大（5 級以上）才把其他年代的地點淡淡畫出來
  const [zoom, setZoom] = useState(memo?.current?.zoom ?? 4);
  useEffect(() => { const m = map.current!; const z = () => setZoom(m.getZoom()); z(); m.on('zoomend', z); return () => { m.off('zoomend', z); }; }, []);
  useEffect(() => {
    const g = layers.current?.places, m = map.current;
    if (!g || !m) return;
    g.clearLayers();
    m.closePopup();
    const touch = window.matchMedia('(hover: none)').matches || !!compact;
    // 不屬於目前這個史的卡，只畫灰色小點當背景
    const own = new Set(places.map((p) => p.key));
    if (zoom >= 5) for (const c of bgCards ?? []) for (const l of c.place.locations) {
      if (own.has(l.key)) continue;
      L.circleMarker([l.lat, l.lng], { radius: 3, color: '#999', weight: 1, fillColor: '#bbb', fillOpacity: 0.6, interactive: true })
        .bindTooltip(`${tipHtml(c)}<span class="en">${cardEn(c)}</span>（其他史）`).addTo(g);
    }
    const marker = (p: (typeof places)[number], on: boolean, off: boolean) => {
      const act = p.cards.filter((c) => activeAt(c, year));
      const main = (act[0] ?? p.cards[0]).type;
      const mk = L.circleMarker([p.lat, p.lng], {
        radius: off ? 3 : on ? 7 + Math.min(4, p.cards.length) : 3.5,
        color: '#fff', weight: off || !on ? 0.5 : 1.5, fillColor: TYPE_COLOR[main], fillOpacity: off ? 0.18 : on ? 0.95 : 0.3,
        dashArray: p.precision === 'schematic' ? '2 2' : undefined,
      });
      const shown = act.find((c) => c.thumb) ?? act[0] ?? p.cards.find((c) => c.thumb) ?? p.cards[0];
      mk.bindTooltip(`${tipHtml(shown)}${biHtml(p.name)}（今 ${biHtml(p.modern)}）・${p.cards.length} 張卡${p.precision === 'schematic' ? '・位置示意' : ''}`, { direction: 'top' });
      mk.on('click', () => cb.current.onPlace(p.key));
      mk.addTo(g);
      // 目前這一年的點可以用鍵盤 Tab 到（焦點上去就出現提示框，Enter 打開）
      const el = on && !off ? (mk.getElement() as SVGElement | undefined) : undefined;
      el?.setAttribute('tabindex', '0'); el?.setAttribute('role', 'button'); el?.setAttribute('aria-label', `${p.name}：${shown.name}`);
    };
    if (dimKeys) for (const p of places) marker(p, p.cards.some((c) => activeAt(c, year)), !dimKeys.has(p.key)); // 專題頁：不屬於專題的地點調淡
    else {
      const on: typeof places = [];
      for (const p of places) if (p.cards.some((c) => activeAt(c, year))) on.push(p); else if (zoom >= 5) marker(p, false, false);
      const groups: { pt: L.Point; items: typeof places }[] = [];
      for (const p of on.sort((a, b) => b.cards.length - a.cards.length)) {
        const pt = m.project([p.lat, p.lng], zoom);
        const near = zoom < 6 ? groups.find((q) => q.pt.distanceTo(pt) < 28) : undefined;
        if (near) near.items.push(p); else groups.push({ pt, items: [p] });
      }
      for (const q of groups) {
        if (q.items.length === 1) { marker(q.items[0], true, false); continue; }
        const n = new Set(q.items.flatMap((p) => p.cards.filter((c) => activeAt(c, year)))).size;
        const first = q.items[0];
        if (n === 1) { marker(first, true, false); continue; } // 同一張卡的幾個地點靠在一起：畫一個點就好
        const here = [...new Set(q.items.flatMap((p) => p.cards.filter((c) => activeAt(c, year))))];
        const zoomIn = () => { m.closePopup(); m.flyToBounds(L.latLngBounds(q.items.map((p) => [p.lat, p.lng] as [number, number])), { maxZoom: Math.min(8, zoom + 2), padding: [60, 60], duration: 0.6 }); };
        const mk = L.marker([first.lat, first.lng], { icon: L.divIcon({ className: 'place-cluster', html: `<span>${n}</span>`, iconSize: [30, 30] }), keyboard: true });
        if (touch) {
          // 手機：第一次點先列出這一處的卡（可直接開），再點一次泡泡（或按「放大地圖」）才放大
          const popup = L.popup({ maxHeight: 180, minWidth: 220, className: 'cluster-pop', autoPanPaddingTopLeft: [8, 62], autoPanPaddingBottomRight: [8, 8] });
          mk.on('click', () => {
            if (popup.isOpen()) return zoomIn();
            const box = document.createElement('div');
            box.innerHTML = here.map((c) => `<button type="button" data-id="${escHtml(c.id)}">${c.thumb ? `<img src="${escHtml(thumbUrl(c.thumb, 120))}" alt="" width="48" height="48" loading="lazy">` : `<i aria-hidden="true">${TYPE_ICON[c.type]}</i>`}<span><b>${escHtml(c.name)}</b><small>${escHtml(fmtRange(c.time.start, c.time.end))}</small></span></button>`).join('') + '<button type="button" class="cp-zoom">🔍 放大地圖</button>';
            box.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest('button'); if (!b) return; if (b.dataset.id) cb.current.onCard?.(b.dataset.id); else zoomIn(); });
            popup.setLatLng(mk.getLatLng()).setContent(box).openOn(m);
          });
        } else {
          const shown = here.find((c) => c.thumb) ?? here[0];
          mk.bindTooltip(`${shown ? tipHtml(shown) : ''}${q.items.slice(0, 4).map((p) => biHtml(p.name)).join('、')}${q.items.length > 4 ? '…' : ''}：${n} 張卡，點一下放大`, { direction: 'top', offset: [0, -14] }).on('click', zoomIn);
        }
        mk.addTo(g);
        mk.getElement()?.setAttribute('aria-label', `${q.items[0].name}一帶：${n} 張卡`);
      }
    }
    // 鍵盤：只有目前年代的大點和數字泡泡放進 Tab 順序（上面標了 role=button 的）；其他淡點不放
    g.eachLayer((l) => { const e = (l as L.Path).getElement?.(); if (e && e.getAttribute('role') !== 'button') e.setAttribute('tabindex', '-1'); });
  }, [places, year, bgCards, dimKeys, zoom]);

  // 學習模式：換一條史時，先框住這條史的範圍
  const homeKey = home ? home.flat().join() : '';
  useEffect(() => {
    if (!home) return;
    // 等版面排好（容器有大小）再框，否則 Leaflet 會算出整個世界
    const id = setTimeout(() => { const m = map.current; if (!m) return; m.invalidateSize(); m.fitBounds(home, { padding: [24, 24], maxZoom: 6 }); }, 120);
    return () => clearTimeout(id);
  }, [homeKey]);

  // 高亮並移動視角
  useEffect(() => {
    const g = layers.current?.hl, m = map.current;
    if (!g || !m) return;
    g.clearLayers();
    const pts: L.LatLngExpression[] = [];
    for (const k of highlight.keys) {
      const p = places.find((x) => x.key === k) ?? index.cards.flatMap((c) => c.place.locations).find((l) => l.key === k);
      if (!p) continue;
      pts.push([p.lat, p.lng]);
      L.circleMarker([p.lat, p.lng], { radius: 16, color: '#e53e3e', weight: 3, fill: false, className: 'pulse' }).addTo(g);
    }
    for (const id of highlight.routes) {
      if (highlight.focus && id !== highlight.focus) continue; // 選了一條航線：視野只對準那一條
      const r = index.routes.find((x) => x.id === id);
      if (r) pts.push(...r.coords);
    }
    // 主題路徑：編號標在地圖上；靠得太近的點（例如布魯日、安特衛普、阿姆斯特丹）合併成「1・2・3」，縮放時重新合併
    const marks = (highlight.marks ?? []).map((mk) => {
      const p = places.find((x) => x.key === mk.key) ?? index.cards.flatMap((c) => c.place.locations).find((l) => l.key === mk.key);
      return p ? { ...mk, ll: L.latLng(p.lat, p.lng) } : null;
    }).filter((x): x is NonNullable<typeof x> => !!x);
    // 深入專題：還沒發生的卡（start 晚於目前年代）——讀書專題不畫、其他專題調淡；年代改變時重畫（見下面的 year effect）
    const future = (mk: (typeof marks)[number]) => mk.start != null && mk.start > yearRef.current;
    for (const mk of marks) if (!(mk.hideFuture && future(mk))) pts.push(mk.ll);
    const drawMarks = () => {
      const tg = layers.current?.topic; if (!tg) return;
      tg.clearLayers();
      const groups: { pt: L.Point; ll: L.LatLng; items: typeof marks; future: boolean }[] = [];
      for (const mk of marks) {
        const fu = future(mk);
        if (fu && mk.hideFuture) continue;
        const pt = m.latLngToLayerPoint(mk.ll);
        const g0 = groups.find((g) => g.future === fu && g.pt.distanceTo(pt) < 26);
        if (g0) g0.items.push(mk); else groups.push({ pt, ll: mk.ll, items: [mk], future: fu });
      }
      for (const g of groups) {
        const ns = [...new Set(g.items.map((x) => x.n))].sort((a, b) => a - b);
        const label = ns.length > 4 ? `${ns[0]}…${ns[ns.length - 1]}` : ns.join('・');
        const w = Math.max(22, label.length * 8 + 10);
        L.marker(g.ll, { icon: L.divIcon({ className: `topic-mark${g.future ? ' future' : ''}`, html: label, iconSize: [w, 22], iconAnchor: [w / 2, 11] }), keyboard: false, zIndexOffset: g.future ? 400 : 500 })
          .bindTooltip((g.future ? '（目前年代之後）<br>' : '') + g.items.map((x) => `${x.n}. ${esc(x.name)}${x.en ? ` <span class="en">${esc(x.en)}</span>` : ''}`).join('<br>'))
          .addTo(tg);
      }
    };
    drawMarks();
    m.off('zoomend', topicZoom.current); topicZoom.current = drawMarks; if (marks.length) m.on('zoomend', drawMarks); else layers.current?.topic.clearLayers();
    if (powerOn.current && marks.length > 1) return; // 專題開著勢力圖時，視野以勢力圖為準（卡片編號可能散到朝鮮、臺灣）
    if (pts.length === 1) m.flyTo(pts[0], Math.max(m.getZoom(), 6), { duration: 0.6 });
    else if (pts.length > 1) flyB(L.latLngBounds(pts).pad(0.3), { duration: 0.6, maxZoom: 7 });
  }, [highlight, places, index.cards, index.routes]); // eslint-disable-line react-hooks/exhaustive-deps
  // 年代改變時只重畫編號（不移動視角）
  const hasFutureMarks = (highlight.marks ?? []).some((x) => x.start != null);
  useEffect(() => { if (hasFutureMarks) topicZoom.current?.(); }, [year, hasFutureMarks]);

  // 物資鏈：沿路線的段落畫實線（橘），沒有路線或只知站點的段落畫點線；節點編號
  const ch = chain?.chain;
  useEffect(() => {
    const g = layers.current?.chain, m = map.current;
    if (!g || !m) return;
    g.clearLayers();
    if (!ch) return;
    const pts: [number, number][] = [];
    ch.legs.forEach((leg) => leg.parts.forEach((p) => {
      pts.push(...p.coords);
      L.polyline(p.coords, { color: '#dd6b20', weight: p.kind === 'route' ? 5 : 3, opacity: 0.9, dashArray: p.kind === 'route' ? undefined : '2 8', className: `chain-${p.kind}` })
        .bindTooltip(p.kind === 'route' ? `${biHtml(ch.name)}：沿已畫路線` : `${biHtml(ch.name)}：路線示意（實際走法不詳）`, { sticky: true }).addTo(g);
    }));
    ch.steps.forEach((s, i) => {
      L.marker([s.lat, s.lng], { icon: L.divIcon({ className: 'chain-step', html: `<span>${i + 1}</span>`, iconSize: [22, 22] }) })
        .bindTooltip(`${i + 1}. ${biHtml(s.name)}（${s.role}）`).addTo(g);
    });
    flyB(L.latLngBounds(pts).pad(0.2), { duration: 0.6, maxZoom: 8 });
  }, [ch]);
  // 移動中的紅點：同一個標記只更新位置，不每格重畫
  const mover = useRef<L.CircleMarker>();
  useEffect(() => {
    const g = layers.current?.mover;
    if (!g) return;
    if (!chain) { g.clearLayers(); mover.current = undefined; return; }
    const at = posAt(chain.chain, chain.t);
    // 開發模式下地圖會被重建一次，舊標記不在新圖層裡就重新建立
    if (!mover.current || !g.hasLayer(mover.current)) mover.current = L.circleMarker(at, { radius: 8, color: '#fff', weight: 2, fillColor: '#c53030', fillOpacity: 1, className: 'chain-mover' }).addTo(g);
    else mover.current.setLatLng(at);
  }, [chain]);

  // 深入專題：主視覺（勢力圖／領土圖）。每個區塊一個顏色，名稱標在最大一塊的中央；縮小時只標主要區塊，放大才全部標；點名稱打開對應的卡
  const powerFile = power?.file ?? null;
  const powerRef = useRef(power); powerRef.current = power;
  const powerOn = useRef(false); powerOn.current = !!powerFile;
  const legendRef = useRef(''); legendRef.current = power?.legend ?? '';
  const powerZoom = useRef<() => void>(() => {});
  useEffect(() => {
    const g = layers.current?.power, m = map.current;
    if (!g || !m) return;
    m.off('zoomend', powerZoom.current);
    // 切換時先不清舊圖，等新圖準備好才換掉（不會閃一下空白）；只有關掉主視覺才立刻清
    if (!powerFile) { g.clearLayers(); setPowerBox(null); return; }
    let cancelled = false;
    loadPower(powerFile).then((gj) => {
      if (cancelled) return;
      g.clearLayers();
      const all: L.LatLng[] = [];
      const labels: { ll: L.LatLng; major: boolean; size: number; mk: L.Marker }[] = [];
      L.geoJSON(gj, {
        pane: 'power',
        style: (f) => ({ color: f?.properties.color ?? '#888', weight: 1.2, opacity: 0.9, fillColor: f?.properties.color ?? '#888', fillOpacity: 0.38 }),
        onEachFeature: (f, layer) => {
          layer.bindTooltip(`${f.properties.name} <span class="en">${f.properties.en ?? ''}</span><br><small>${legendRef.current ? legendRef.current + '：' : ''}${f.properties.provinces ?? ''}</small><br><small>示意範圍，不是確切界線</small>`, { sticky: true });
          if (f.properties.card) layer.on('click', () => cb.current.onCard?.(f.properties.card));
          // 名稱放在面積最大的那一塊多邊形的框中央
          const geom = f.geometry as any;
          const polys: number[][][] = (geom.type === 'MultiPolygon' ? geom.coordinates : [geom.coordinates]).map((p: number[][][]) => p[0]);
          const boundsOf = (ring: number[][]) => L.latLngBounds(ring.map(([x, y]) => [y, x] as [number, number]));
          const size = (ring: number[][]) => { const b = boundsOf(ring); return b.getSouthWest().distanceTo(b.getNorthEast()); };
          const big = polys.reduce((a, b) => (size(b) > size(a) ? b : a), polys[0]);
          if (!big) return;
          const bb = boundsOf(big);
          all.push(bb.getSouthWest(), bb.getNorthEast());
          const short = String(f.properties.name).replace(/（.*）/, '');
          const major = !f.properties.minor && size(big) > 120000;
          const mk = L.marker(bb.getCenter(), { icon: L.divIcon({ className: `power-label ${major ? 'major' : 'minor'}`, html: `${short}${m.getSize().x < 500 ? '' : `<small>${f.properties.en ? String(f.properties.en).replace(/\s*\(.*\)$/, '') : ''}</small>`}`, iconSize: undefined as any }), keyboard: false, interactive: !!f.properties.card, zIndexOffset: 300 })
            .on('click', () => { if (f.properties.card) cb.current.onCard?.(f.properties.card); });
          labels.push({ ll: bb.getCenter(), major, size: size(big), mk });
        },
      }).addTo(g);
      // 縮得越小標得越少：zoom<6 只標最大的 6 個主要勢力，6 標全部主要勢力，7 以上全標
      labels.sort((a, b) => b.size - a.size);
      // 標籤依面積由大到小放，和已放好的標籤相交（留 4px）就拿掉，避免互相壓住
      const draw = () => {
        const z = m.getZoom();
        // 先把該顯示的全部加上去、該拿掉的拿掉（只寫不讀），再一次讀完所有框，最後才拿掉互相壓到的（避免讀寫交錯、反覆重排版）
        const shown: typeof labels = [];
        labels.forEach((l, i) => {
          const show = z >= 7 || (l.major && (z >= 6 || i < 6));
          if (!show) { if (g.hasLayer(l.mk)) g.removeLayer(l.mk); return; }
          if (!g.hasLayer(l.mk)) l.mk.addTo(g);
          shown.push(l);
        });
        const rects = shown.map((l) => l.mk.getElement()?.getBoundingClientRect());
        const placed: DOMRect[] = []; const drop: L.Marker[] = [];
        shown.forEach((l, i) => {
          const r = rects[i]; if (!r) return;
          if (placed.some((q) => r.left < q.right + 4 && r.right > q.left - 4 && r.top < q.bottom + 4 && r.bottom > q.top - 4)) drop.push(l.mk); else placed.push(r);
        });
        drop.forEach((mk) => g.removeLayer(mk));
      };
      draw();
      powerZoom.current = draw; m.on('zoomend', draw);
      if (all.length) { const bb = gj.view ? L.latLngBounds(gj.view) : L.latLngBounds(all); setPowerBox(bb); flyB(bb, { duration: 0.6, maxZoom: 7, paddingBottomRight: [0, compact ? 40 : 90] }); }
      // 顯示完之後，閒置時順便把同一專題的其他勢力圖先載好（切換時就是 0 等待）
      const idle = (window as any).requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 300));
      idle(() => { for (const f of powerRef.current?.files ?? []) if (f !== powerFile) loadPower(f).catch(() => {}); });
    }).catch(() => {});
    return () => { cancelled = true; m.off('zoomend', powerZoom.current); };
  }, [powerFile]);

  // 人物卡：人生軌跡。依年份把地點連成虛線，每個點標年份
  useEffect(() => {
    const g = layers.current?.trail;
    if (!g) return;
    g.clearLayers();
    if (!trail || trail.length < 2) return;
    const pts = [...trail].sort((a, b) => a.year - b.year);
    L.polyline(pts.map((p) => [p.lat, p.lng] as [number, number]), { color: '#8a5a00', weight: 3, opacity: 0.85, dashArray: '6 5', className: 'trail-line' })
      .bindTooltip('人生軌跡 <span class="en">Life path</span>（依年份連線，只是先後順序，不是實際走的路）', { sticky: true }).addTo(g);
    // 年份標籤：畫面上距離小於 34px 的點合併成一個標籤（1・1534／3・1567），縮放時重算
    const m = map.current;
    const drawYears = () => {
      g.eachLayer((l) => { if ((l as any).options?.className !== 'trail-line' && !(l instanceof L.Polyline)) g.removeLayer(l); });
      const groups: { x: number; y: number; lat: number; lng: number; items: string[] }[] = [];
      pts.forEach((p, i) => {
        const pt = m ? m.latLngToContainerPoint([p.lat, p.lng]) : { x: 0, y: 0 };
        const gr = m ? groups.find((q) => Math.hypot(q.x - pt.x, q.y - pt.y) < 34) : undefined;
        const lab = `${i + 1}・${fmtYear(p.year)}`;
        if (gr) gr.items.push(lab); else groups.push({ x: pt.x, y: pt.y, lat: p.lat, lng: p.lng, items: [lab] });
      });
      groups.forEach((q) => L.marker([q.lat, q.lng], { icon: L.divIcon({ className: 'trail-year', html: q.items.join('<br>'), iconSize: undefined as any, iconAnchor: [0, 22 + (q.items.length - 1) * 16] }), keyboard: false, interactive: false, zIndexOffset: 400 }).addTo(g));
    };
    drawYears();
    m?.on('zoomend', drawYears);
    return () => { m?.off('zoomend', drawYears); };
  }, [trail]);

  // 人群圖層（今天）：國家依語系上色、語言點、臺灣各族名稱（放大到臺灣才顯示）
  const [pd, setPd] = useState<Peoples | null>(null);
  const [langsOn, setLangsOn] = useState(true);
  const pgeo = useRef<L.GeoJSON | null>(null);
  const pBuilt = useRef<(() => void) | null>(null);
  useEffect(() => {
    const g = layers.current?.peoples, gl = layers.current?.plangs, gt = layers.current?.ptribes, m = map.current;
    if (!g || !gl || !gt || !m) return;
    // 效能：175 國＋7,600 個語言點只建一次；之後開關圖層只是把整組加回／拿掉地圖（原本每次開都重建，畫面會凍約 1 秒）
    if (!peoplesOn) { for (const x of [g, gl, gt]) if (m.hasLayer(x)) m.removeLayer(x); return; }
    if (!m.hasLayer(g)) g.addTo(m);
    if (pBuilt.current) { const z0 = pBuilt.current; z0(); m.on('zoomend', z0); return () => { m.off('zoomend', z0); }; }
    let cancelled = false;
    Promise.all([loadPeoples(), loadPeopleGeo(), loadPeopleLangs()]).then(([d, geo, langs]: [Peoples, any, PLang[]]) => {
      if (cancelled) return;
      setPd(d);
      const fam = new Map<string, PFamily>(d.families.map((f) => [f.id, f]));
      pgeo.current = L.geoJSON(geo, {
        pane: 'peoples', ...({ renderer: canvasR.current?.peoples } as L.GeoJSONOptions),
        style: (f) => { const fm = fam.get(f?.properties.f); return { color: fm?.hatch ? '#777' : '#fff', weight: fm?.hatch ? 1.2 : 0.8, dashArray: fm?.hatch ? '4 3' : undefined, fillColor: fm?.color ?? '#999', fillOpacity: fm?.hatch ? 0.3 : 0.42 }; },
        onEachFeature: (f, layer) => {
          const c = d.countries[f.properties.n]; const fm = fam.get(f.properties.f);
          layer.bindTooltip(`${c?.zh ?? ''} <span class="en">${f.properties.n}</span>：${fm?.zh ?? ''}<br><small>點一下看族群與語言</small>`, { sticky: true });
          layer.on('click', () => cb.current.onPeople?.(f.properties.n));
        },
      }).addTo(g);
      // 語言點畫在國家上面：點到語言點時，也當作點了它底下的那個國家（否則密集的地方怎麼點都沒反應）
      const pickUnder = (e: L.LeafletMouseEvent) => {
        const pt = m.latLngToLayerPoint(e.latlng); let hit: string | null = null;
        pgeo.current?.eachLayer((l: any) => { if (!hit && l._containsPoint?.(pt)) hit = l.feature?.properties.n ?? null; });
        if (hit) cb.current.onPeople?.(hit);
      };
      for (const [name, lat, lng, fid] of langs) {
        const fm = fam.get(fid);
        L.circleMarker([lat, lng], { renderer: canvasR.current?.peoples, pane: 'peoples', radius: 2.4, weight: 0.6, color: '#fff', fillColor: fm?.color ?? '#888', fillOpacity: 0.95 })
          .bindTooltip(`${name}・${fm?.zh ?? ''}<br><small>語言的代表位置（Glottolog），不是人數</small>`).on('click', pickUnder).addTo(gl);
      }
      for (const t of [...d.taiwan.tribes, ...d.taiwan.plains]) {
        if (t.lat == null || t.lng == null) continue;
        const plain = d.taiwan.plains.includes(t);
        L.marker([t.lat, t.lng], { icon: L.divIcon({ className: `tribe-label ${plain ? 'plain' : ''}`, html: `${t.zh}<small>${t.en}</small>`, iconSize: undefined as any }), keyboard: false, zIndexOffset: 600 })
          .bindTooltip(`${t.zh} ${t.en}${plain ? '（平埔族群，尚未認定）' : ''}<br><small>${t.schematic ? '示意位置' : '族語的代表位置（Glottolog）'}，不是族人住的範圍</small>`)
          .on('click', () => cb.current.onPeople?.('Taiwan')).addTo(gt);
      }
      // 放大到臺灣（6 級以上）才顯示族名；標籤互相壓到時，依清單順序（官方承認的在前）保留前面的
      const marks: L.Marker[] = []; gt.eachLayer((l) => marks.push(l as L.Marker));
      const z = () => {
        const show = m.getZoom() >= 6;
        if (show && !m.hasLayer(gt)) gt.addTo(m); else if (!show && m.hasLayer(gt)) m.removeLayer(gt);
        if (!show) return;
        const placed: DOMRect[] = [];
        for (const mk of marks) {
          const el = mk.getElement(); if (!el) continue;
          el.style.visibility = 'visible'; el.classList.toggle('compact', m.getZoom() < 8);
          const r = el.getBoundingClientRect();
          if (placed.some((q) => r.left < q.right + 2 && r.right > q.left - 2 && r.top < q.bottom + 2 && r.bottom > q.top - 2)) el.style.visibility = 'hidden'; else placed.push(r);
        }
      };
      pBuilt.current = z;
      z(); m.on('zoomend', z);
      cleanup = () => m.off('zoomend', z);
    }).catch(() => {});
    let cleanup = () => {};
    return () => { cancelled = true; cleanup(); };
  }, [peoplesOn]);
  useEffect(() => {
    const m = map.current, gl = layers.current?.plangs;
    if (!m || !gl) return;
    const show = peoplesOn && langsOn && !migView;
    if (show && !m.hasLayer(gl)) gl.addTo(m); else if (!show && m.hasLayer(gl)) m.removeLayer(gl);
  }, [peoplesOn, langsOn, migView]);
  // 人群圖層打開時，先收起案例地點、路線、古道（圓點太像語言點，容易看混）
  useEffect(() => {
    const m = map.current, ls = layers.current;
    if (!m || !ls) return;
    m.getContainer().classList.toggle('peoples-on', peoplesOn); // 人群圖層開著時，上層的古道 canvas 不攔滑鼠（見 styles.css）
    for (const g of [ls.places, ls.routes, ls.awmc, ls.hl, ls.topic]) { if (peoplesOn && m.hasLayer(g)) m.removeLayer(g); else if (!peoplesOn && !m.hasLayer(g)) g.addTo(m); }
  }, [peoplesOn]);
  // 打開的國家加粗外框，並把視野移過去（臺灣直接放大到能看到各族名稱）；看遷徙時國家顏色變淡
  useEffect(() => {
    const m = map.current, geo = pgeo.current;
    if (!m || !peoplesOn) return;
    geo?.eachLayer((l: any) => {
      const hatch = l.options?.dashArray;
      l.setStyle?.({ ...(l.feature?.properties.n === peopleSel && peopleSel !== 'Taiwan' ? { color: '#111', weight: 2.5 } : { color: hatch ? '#777' : '#fff', weight: hatch ? 1.2 : 0.8 }), fillOpacity: migView ? 0.14 : hatch ? 0.3 : 0.42 });
    });
    if (migView) return;
    if (peopleSel === 'Taiwan') flyB(TAIWAN_VIEW, { duration: 0.6 });
    else if (peopleSel && geo) { let b: L.LatLngBounds | null = null; geo.eachLayer((l: any) => { if (l.feature?.properties.n === peopleSel) b = l.getBounds(); }); if (b) flyB(b, { duration: 0.6, maxZoom: 5, padding: [20, 20] }); }
  }, [peopleSel, peoplesOn, pd, migView]);

  // 遷徙（第 2 期）：清單頁畫全部八條，單條頁只畫這一條，並可用下方的時間軸播放
  const migSel: PMigration | null = migView && pd && peopleSel !== PEOPLE_MIGS ? pd.migrations.find((x) => MIG_PREFIX + x.id === peopleSel) ?? null : null;
  const [migT, setMigT] = useState<number | null>(null);
  const [migPlay, setMigPlay] = useState(false);
  useEffect(() => { setMigT(null); setMigPlay(false); }, [peopleSel]);
  // 進入遷徙頁時先收起圖例，免得蓋住南半球的路線（圖例按鈕還在，可以再打開）
  useEffect(() => { if (migView) setLegendOpen(false); }, [migView]);
  // 學習模式點到人群圖層的某一頁（例如單元裡的臺灣放大鏡）：圖例也先收起，免得蓋住要看的地方
  useEffect(() => { if (peopleSel && peopleSel !== PEOPLE_INTRO) setLegendOpen(false); }, [peopleSel]);
  useEffect(() => {
    if (!migPlay || !migSel) return;
    const years = [...new Set(migSel.stations.map((s) => s.year))].sort((a, b) => a - b);
    let i = Math.max(0, years.findIndex((y) => y > (migT ?? -Infinity)));
    if (migT == null || migT >= years[years.length - 1]) i = 0;
    const tick = () => { setMigT(years[i]); i++; if (i >= years.length) { setMigPlay(false); return; } h = window.setTimeout(tick, 1100); };
    let h = window.setTimeout(tick, 50);
    return () => window.clearTimeout(h);
  }, [migPlay, migSel]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const g = layers.current?.pmig, m = map.current;
    if (!g || !m) return;
    g.clearLayers();
    if (!migView || !pd) return;
    const list = migSel ? [migSel] : pd.migrations;
    const all: L.LatLng[] = [];
    const stops: { mk: L.Marker; ll: L.LatLng }[] = []; // 單條遷徙的站名標籤（依站序），畫完後做防重疊
    for (const mg of list) {
      // 跨換日線的站（例如斐濟→夏威夷）往同一側展開，線才不會繞地球一圈
      const pos = new Map<string, L.LatLng>();
      for (const st of mg.stations) {
        const froms = [st.from ?? []].flat();
        const ref = froms.length ? pos.get(froms[0]) : null;
        let lng = st.lng;
        if (ref) { while (lng - ref.lng > 180) lng -= 360; while (lng - ref.lng < -180) lng += 360; }
        pos.set(st.key, L.latLng(st.lat, lng));
      }
      const t = migSel ? migT ?? Infinity : Infinity;
      const tip = (txt: string) => `<b>${esc(mg.name)}</b> <span class="en">${esc(mg.en)}</span><br>${txt}<br><small>位置示意，線不是實際走的路</small>`;
      const stName = (s?: { name: string; en?: string }) => s ? `${esc(s.name)}${s.en ? ` <span class="en">${esc(s.en)}</span>` : ''}` : '';
      for (const st of mg.stations) {
        if (st.year > t) continue;
        const to = pos.get(st.key)!; all.push(to);
        for (const f of [st.from ?? []].flat()) {
          const from = pos.get(f)!;
          const line = L.polyline([from, to], { color: mg.color, weight: migSel ? 4 : 2.6, opacity: migSel ? 0.95 : 0.8, dashArray: '3 7', lineCap: 'round' })
            .bindTooltip(tip(`${stName(mg.stations.find((x) => x.key === f))} → ${stName(st)}`), { sticky: true });
          if (!migSel) line.on('click', () => cb.current.onPeople?.(MIG_PREFIX + mg.id));
          line.addTo(g);
          // 箭頭：用墨卡托投影（第 0 級）算方向，放大縮小都一樣
          const a = m.project(from, 0), b = m.project(to, 0), deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
          L.marker(to, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'mig-arrow', html: `<b style="--mc:${mg.color};transform:rotate(${deg}deg) translateX(-7px)"></b>`, iconSize: [0, 0] }) }).addTo(g);
        }
        L.circleMarker(to, { radius: migSel ? 5 : 3.5, color: '#fff', weight: 1.2, fillColor: mg.color, fillOpacity: 1 })
          .bindTooltip(tip(`${stName(st)}：${esc(st.when)}`)).on('click', () => { if (!migSel) cb.current.onPeople?.(MIG_PREFIX + mg.id); }).addTo(g);
        if (migSel) { const mk = L.marker(to, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'mig-stop', html: `<span style="--mc:${mg.color}">${st.name.replace(/（.*）$/, '')}</span>`, iconSize: undefined as any }) }).addTo(g); stops.push({ mk, ll: to }); }
      }
    }
    // 站名標籤防重疊：起點、終點先放，其餘依站序；右／左／上／下各試一次，第一個不壓到已放的標籤、站點圓點、播放列、右上角按鈕與縮放鈕的就用，都不行就藏起來（圓點的提示還是看得到名字）
    const PLACES = ['pl-r', 'pl-l', 'pl-t', 'pl-b'];
    const hitR = (a: { left: number; right: number; top: number; bottom: number }, q: { left: number; right: number; top: number; bottom: number }, pad: number) => a.left < q.right + pad && a.right > q.left - pad && a.top < q.bottom + pad && a.bottom > q.top - pad;
    const placeStops = () => {
      if (!stops.length) return;
      const box = m.getContainer(), cr = box.getBoundingClientRect();
      const dots = stops.map((s) => { const pt = m.latLngToContainerPoint(s.ll); return { left: cr.left + pt.x - 7, right: cr.left + pt.x + 7, top: cr.top + pt.y - 7, bottom: cr.top + pt.y + 7 }; });
      const bars = ['.mig-play', '.map-views', '.leaflet-control-zoom'].map((q) => box.parentElement?.querySelector(q)?.getBoundingClientRect()).filter(Boolean) as DOMRect[];
      const order = [0, ...(stops.length > 1 ? [stops.length - 1] : []), ...stops.map((_, i) => i).slice(1, -1)];
      const placed: DOMRect[] = [];
      for (const i of order) {
        const e = stops[i].mk.getElement(); if (!e) continue;
        let done = false;
        for (const pl of PLACES) {
          e.classList.remove(...PLACES); e.classList.add(pl);
          const r = e.getBoundingClientRect();
          if (placed.some((q) => hitR(r, q, 4)) || dots.some((q) => hitR(r, q, 1)) || bars.some((q) => hitR(r, q, 4))) continue;
          placed.push(r); done = true; break;
        }
        e.style.visibility = done ? 'visible' : 'hidden';
      }
    };
    placeStops();
    if (stops.length) m.on('moveend', placeStops);
    if (migT == null && all.length) flyB(L.latLngBounds(all).pad(0.15), { duration: 0.6, maxZoom: 5, paddingBottomRight: [0, 56], floor: 2 }); // 右下角留給播放列
    return () => { m.off('moveend', placeStops); };
  }, [migView, pd, migSel, migT]); // eslint-disable-line react-hooks/exhaustive-deps
  const migYears = migSel ? [...new Set(migSel.stations.map((s) => s.year))].sort((a, b) => a - b) : [];
  const migIdx = migSel ? (migT == null ? migYears.length - 1 : Math.max(0, migYears.findIndex((y) => y >= migT))) : 0;

  // 今日對照層：菱形標記＋「資料截至」；與歷史年代無關，打開就一直顯示
  useEffect(() => {
    const g = layers.current?.today, m = map.current;
    if (!g || !m) return;
    g.clearLayers();
    if (!todayOn) return;
    for (const p of index.today.chokepoints) {
      const sel = p.id === todaySel;
      L.marker([p.lat, p.lng], { icon: L.divIcon({ className: `today-mk ${p.stale ? 'stale' : ''} ${sel ? 'sel' : ''}`, html: `<i></i><span>${p.name.replace(/（.*）/, '')} <small class="en">${biParts(p.name).en.replace(/\s*\(.*\)$/, '')}</small><em>截至 ${p.data_as_of}</em></span>`, iconSize: [16, 16], iconAnchor: [8, 8] }), zIndexOffset: 1000 })
        .bindTooltip(`今日咽喉：${biHtml(p.name)}・資料截至 ${p.data_as_of}${p.stale ? '（可能過時）' : ''}`)
        .on('click', () => cb.current.onToday?.(p.id)).addTo(g);
    }
  }, [todayOn, index.today, todaySel]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const m = map.current, p = index.today.chokepoints.find((x) => x.id === todaySel);
    if (m && p) m.flyTo([p.lat, p.lng], Math.max(m.getZoom(), 5), { duration: 0.6 });
  }, [todaySel]);

  useEffect(() => { const t = setTimeout(() => map.current?.invalidateSize(), 50); return () => clearTimeout(t); });

  const layerItems: MenuItem[] = [];
  if (peoples) layerItems.push({ label: '◎ 人群', desc: '今天各地的人主要說哪一種語言', cls: 'peoples-toggle', pressed: peoplesOn, onClick: () => { const v = !peoplesOn; peoples.setOn(v); if (v) { peoples.onPick(PEOPLE_INTRO); map.current?.flyToBounds([[-40, -120], [65, 150]], { duration: 0.6 }); } } });
  if (setTodayOn) layerItems.push({ label: '◆ 今日對照層', desc: '今天的咽喉要道（每筆標資料截至）', cls: 'today-toggle', pressed: !!todayOn, onClick: () => { const v = !todayOn; setTodayOn(v); if (v) map.current?.flyToBounds(TODAY_VIEW, { duration: 0.6 }); } });

  return (
    <div className="map">
      <div ref={el} className="map-canvas" />
      <div className="map-views">
        <Menu label="看哪裡 ▾" title="看哪裡：把地圖移到一個地區" cls="view-menu" items={VIEWS.map((v) => ({ label: v.label, desc: v.desc, onClick: () => map.current?.flyToBounds(v.bounds, { duration: 0.6 }) }))} />
        {(peoples || setTodayOn) && <Menu label={`圖層 ▾${peoplesOn || todayOn ? '（開）' : ''}`} title="圖層：在地圖上多疊一層資料" cls="layer-menu" items={layerItems} />}
      </div>
      {migSel && migYears.length > 1 && <div className="mig-play" role="group" aria-label="遷徙時間播放">
        <button className="btn sm" onClick={() => setMigPlay((v) => !v)} aria-pressed={migPlay}>{migPlay ? '❚❚ 暫停' : '▶ 播放'}</button>
        <input type="range" min={0} max={migYears.length - 1} step={1} value={migIdx} aria-label="時間" aria-valuetext={`${fmtYear(migYears[migIdx])} 年`} onChange={(e) => { setMigPlay(false); const i = Number(e.target.value); setMigT(i >= migYears.length - 1 ? null : migYears[i]); }} />
        <output>{fmtYear(migYears[migIdx])} 年</output>
      </div>}
      <div className={`map-legend ${legendOpen ? '' : 'closed'}`}>
        <button className="ml-toggle" aria-expanded={legendOpen} onClick={() => setLegendOpen((v) => !v)}>圖例 {legendOpen ? '▾' : '▸'}</button>
        {legendOpen && <>
        <div>{snapLabel}</div>
        <div className="map-names-note">地名：中文＋英文（灰字＝今天的國家、城市）</div>
        {!peoplesOn && <div className="learn-map-note">疆域都是示意：古代國界不像今天是一條清楚的線，很多地方是勢力越往外越淡，或好幾方都說是自己的。</div>}
        {!peoplesOn && <><div><i className="lg road" />主要大道 <i className="lg sea" />航線 <i className="lg wall" />長城 <i className="lg unknown" />路線不詳（只知道經過哪些站）</div>
        {era !== 'M' && <div><i className="lg awmc" />巴林頓地圖集古道（{ERA_LABEL[era]}）・虛線＝大致路線</div>}
        {(highlight.routes.some((id) => index.routes.find((r) => r.id === id)?.kind === 'migration') || year < -3000) && <div><i className="lg migr" />史前遷徙（示意）：只連有遺址根據的點，線不是實際走法</div>}</>}
        {peoplesOn && pd && <div className="lg-peoples">
          <div><b>人群（今天）</b>：顏色＝多數人母語的語系（主要，不是全部）<label className="lg-langs"><input type="checkbox" checked={langsOn} onChange={(e) => setLangsOn(e.target.checked)} /> 語言點</label></div>
          {migView && <div><i className="lg migr" />遷徙（示意）：只連來源寫到的地方與年代，線不是實際走的路；國家顏色暫時變淡</div>}
          <div className="lg-fams">{pd.families.slice(0, 13).map((f) => <span key={f.id} className={f.hatch ? 'hatch' : ''} style={{ ['--fc' as any]: f.color }}><i />{f.zh}</span>)}<span className="muted">…完整圖例見「◎ 人群圖層說明」</span></div>
        </div>}
        {todayOn && <div><i className="lg today" />今日咽喉要道（灰色＝資料可能過時）</div>}
        {power && <div><i className="lg power" />深入專題示意（顏色見該深入專題頁的圖例）：{power.title}（示意範圍，不是確切界線）</div>}
        {trail && trail.length > 1 && <div><i className="lg trail" />人生軌跡：依年份連線（先後順序，不是實際路線）</div>}
        {ch && <div><i className="lg chain" />物資鏈（實線＝沿已畫路線，點線＝路線示意）</div>}
        </>}
      </div>
    </div>
  );
}
