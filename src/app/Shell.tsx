// 整個網站只有這一個 App：頁首＋（首頁｜左內容右地圖｜整頁內容）。所有畫面走同一套瀏覽紀錄。
// 網址與畫面種類見 ./views.ts；規格 docs/unify-2026-12-plan.md「一」。
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { Card, Filters, Index } from '../types';
import { DockLayout, useDock, layoutMenu, type PanelDef } from '../components/Dock';
import { useLayout, colSize } from '../lib/layout';
import { usePopouts } from '../lib/dock';
import { PEOPLE_INTRO } from '../lib/peoples';
import { createSearch, searchAll, useSearchLibs } from '../lib/search';
import { SearchResults } from '../components/SearchResults';
import { TopicView, TopicIndex, topicMarks, findTopic } from '../components/Topics';
import { findStory, storyMarks, keepRead } from '../lib/storyLite';
import { findDive, diveMarks, diveRoutes, diveRouteColors, hasPowerVisual, powerFor, diveYear, prehistDive } from '../lib/dive';
import { useIsMobile, useTabletPortrait } from '../lib/useIsMobile';
import { useProgress, withRecall, type RecallRec } from '../learn/progress';
import { scheduleUnit } from '../learn/review';
import { historyOf, inHistory, todayLesson } from '../learn/util';
import { LearnExtra } from '../learn/Extra';
import { ensureCards, ensureUnits, cardLoaded, unitLoaded, coreReady, loadMatch, matchLoaded } from '../lib/detail';
import { PeoplePanel, MapView, Timeline, HistoriesPage, LessonsPage, CurriculumPage, LessonTabs, MePage, AboutPage, UnitMeta, StorylineView, StorylineIndex, DiveView, DiveIndex, UnitPlayer, CardPage, HistoryPage, MyMap, LearnRecord, SimView, Capstone, PlacePanel, RoutePanel, ChainPanel, EconPanel, TodayPanel, StructureMatch, ChainList, TodayList, preload, TL_H } from '../chunks';
import { CoreWait, DetailWait, NotFound, Skel } from '../ui';
import { MIN_YEAR, MAX_YEAR, ERAS, eraOf } from '../lib/timeScale';
import { fmtYear } from '../lib/format';
import { Header, SECTIONS, type Section } from './Header';
import { HomePanel, type HomeTab } from './HomePanel';
import type { MenuItem } from './Menu';
import { initialStack, initialView, viewParams, layoutOf, sectionOf, VIEW_TITLE, type View } from './views';
import '../learn/learn.css';
import './app.css';

const NO_RECALL: Record<string, RecallRec> = {};
type HPanel = 'map' | 'side' | 'tl';
type CPanel = 'content' | 'map' | 'tl';
const H_PANELS: readonly HPanel[] = ['map', 'side', 'tl'];
const C_PANELS: readonly CPanel[] = ['content', 'map', 'tl'];
const NO_FILTERS: Filters = { types: [], fields: [], civs: [] };

// 每種畫面要預載的 chunk
const CHUNK_OF: Partial<Record<View['kind'], () => unknown>> = {
  unit: preload.unit, card: preload.card, history: preload.history, story: preload.story, stories: preload.story, dive: preload.dive, dives: preload.dive,
  peoples: preload.people, histories: preload.lists, lessons: preload.lists, curriculum: preload.lists, me: preload.lists, about: preload.lists,
  mymap: preload.misc, record: preload.misc, sim: preload.misc, place: preload.tools, route: preload.tools, match: preload.tools, chain: preload.tools, econ: preload.tools, today: preload.tools,
};
// 需要卡片資料（index.json）才畫得出來的畫面；首頁與清單頁用骨架資料（home.json）就能畫
const NEEDS_CORE = new Set<View['kind']>(['unit', 'card', 'history', 'mymap', 'record', 'sim', 'topic', 'story', 'dive', 'sheet', 'export', 'teacher', 'review', 'exam', 'place', 'route', 'match', 'chain', 'econ', 'today']);

// 瀏覽器上一頁：每次進到新畫面 pushState 一筆，state 裡存當時的畫面堆疊（stack）與選的史（hid），popstate 時原樣還原。
// 單元內換步、捲動、篩選不是新畫面，只 replaceState。i＝這一筆是站內第幾筆（0＝進站第一筆，「← 返回」到頭就回首頁而不是離站）。
// 離開一個畫面時，把捲到哪（sy）、紅線年代（y）、首頁右欄分頁（ht）記在那一筆上，回來時還原
interface LH { stack: View[]; hid: string | null; i: number }
interface HState { lh?: LH; storyRead?: number; sy?: number; y?: number; ht?: HomeTab }
const curLH = () => (history.state as HState | null)?.lh;

/** 捲動的那一塊：手機是 .lm-main，桌機是文字欄／整頁（.lcontent）或首頁右欄 */
const scroller = () => document.querySelector<HTMLElement>('.lm-main') ?? document.querySelector<HTMLElement>('.learn .lcontent, .learn .home-side');

export function Shell({ index }: { index: Index }) {
  // 平板直向也用單欄加分頁的版面（見 useTabletPortrait）；手機專用的省空間做法（compact）仍只給手機
  const phone = useIsMobile(), tablet = useTabletPortrait();
  const isMobile = phone || tablet;
  const params = useMemo(() => new URLSearchParams(location.search), []);
  const { p, update, markCard, setUnit, reset } = useProgress();
  const [hid, setHid] = useState<string | null>(() => params.get('history') ?? p.history ?? null);
  const h = historyOf(index, hid);
  const coreOk = coreReady(index);
  const [stack, setStack] = useState<View[]>(() => initialStack(params));
  const top = stack[stack.length - 1];
  const overlay = top.kind === 'map' || top.kind === 'timeline' ? top.kind : null;
  const view: View = overlay ? stack[stack.length - 2] ?? { kind: 'home' } : top;
  // 下一次網址更新是新增一筆瀏覽紀錄（push）還是改寫目前這筆（replace）；nav() 設定，寫網址的 effect 用完歸零
  const navMode = useRef<'push' | 'replace'>('replace');
  const stackRef = useRef(stack); stackRef.current = stack;
  const leave = useRef<HState>({}), restoreY = useRef<number | null>(null);
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const [lastCard, setLastCard] = useState<string | null>(view.kind === 'card' ? view.id : null);
  const [focus, setFocus] = useState<string | null>(null);
  // 學習單元「看人群地圖」那一步要在地圖上顯示的人群頁（離開單元就清掉）
  const [unitPeople, setUnitPeople] = useState<string | null>(null);
  const [peoplesOn, setPeoplesOn] = useState(() => params.has('peoples'));
  const [todayOn, setTodayOn] = useState(() => params.has('today') || (params.get('chain') ?? '').startsWith('today-'));
  const [chainT, setChainT] = useState(0);
  const byMap = useMemo(() => new Map(index.cards.map((c) => [c.id, c])), [index.cards]);
  const byId = useCallback((id: string) => byMap.get(id), [byMap]);

  // ---- 今天的一課 ----
  const [shuffle, setShuffle] = useState(0);
  const lesson = todayLesson(index.units, (id) => !!p.units[id]?.done, shuffle);
  // ---- 年代 ----
  const [year, setYearRaw] = useState(() => {
    const y = Number(params.get('year'));
    if (params.has('year') && Number.isFinite(y)) return y;
    const c = byId(params.get('card') ?? '');
    if (c) return c.time.start;
    const ch = index.chains.find((x) => x.id === params.get('chain'));
    if (ch) return ch.start;
    const dv = findDive(index, params.get('dive') ?? '');
    return dv ? diveYear(dv) : (initialView(params).kind === 'home' ? lesson?.at?.year : undefined) ?? 1;
  });
  const yearRef = useRef(year); yearRef.current = year;
  const setYear = useCallback((y: number) => setYearRaw(y), []);

  // ---- 首頁狀態（離開再回來要保留） ----
  const [homeTab, setHomeTab] = useState<HomeTab>('start');
  const homeTabRef = useRef(homeTab); homeTabRef.current = homeTab;
  const [eraPick, setEraPick] = useState<string | null>(null);
  const [allYears, setAllYears] = useState(false);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const mapMemo = useRef<{ center: [number, number]; zoom: number } | null>(null);
  const tlMemo = useRef<{ range: [number, number] | null; sel: string | null } | null>(null);
  const [econMetric, setEconMetric] = useState<string | null>(null);
  const userYear = useRef(false);
  // 首頁的地圖和年代跟著「今天的一課」走；網址帶了 year、或使用者自己動過地圖／年代之後就不再搶（按「換一課」除外，那是使用者要求的）
  const userMap = useRef(false);
  const followed = useRef<string>();
  const [panTo, setPanTo] = useState<{ lat: number; lng: number; done: boolean } | null>(null);
  useEffect(() => {
    const at = lesson?.at;
    if (view.kind !== 'home' || !at || followed.current === lesson.id) return;
    if (!shuffle && (userYear.current || userMap.current || params.has('year'))) return;
    followed.current = lesson.id;
    setYear(at.year);
    setPanTo({ lat: at.lat, lng: at.lng, done: false });
  }, [view.kind, lesson?.id, shuffle]); // eslint-disable-line react-hooks/exhaustive-deps
  // 使用者自己選了年代（拖紅線、點刻度、按時代）：右欄切到「這個年代的事」
  const pickYear = useCallback(() => { userYear.current = true; setEraPick(null); setAllYears(false); setHomeTab('year'); }, []);
  const pickEra = useCallback((name: string | null) => { userYear.current = true; setEraPick(name); setAllYears(!name); setHomeTab('year'); }, []);
  const passFilter = useCallback((c: Card) =>
    (!filters.types.length || filters.types.includes(c.type)) &&
    (!filters.fields.length || [c.place.primary_field, ...c.place.secondary_fields].some((f) => filters.fields.includes(f))) &&
    (!filters.civs.length || c.civPaths.some((v) => filters.civs.some((f) => v === f || v.startsWith(f + '/')))), [filters]);
  const filtering = filters.types.length + filters.fields.length + filters.civs.length > 0;
  const visible = useMemo(() => index.cards.filter(passFilter), [index.cards, passFilter]);

  const histCards = useMemo(() => index.cards.filter((c) => inHistory(c, h)), [index.cards, h]);
  const bgCards = useMemo(() => index.cards.filter((c) => !inHistory(c, h)), [index.cards, h]);
  // 選了某一條史，內容頁的地圖就先框住這條史的卡片所在範圍（世界通史維持原本視野）
  const histBox = useMemo(() => {
    if (!h || h.all || h.theme) return null;
    type B = [[number, number], [number, number]];
    // 臺灣、東亞用固定範圍：這些史的卡也會連到阿姆斯特丹、波托西等遠方，照卡片算會框成全世界
    if (h.track === '臺灣') return [[21.5, 119], [25.8, 122.5]] as B;
    if (h.track === '東亞') return [[0, 95], [45, 145]] as B;
    // 其他史：用卡片主要地點，去掉兩端各 15% 的離群點
    const ls = histCards.filter((c) => c.learn?.track === h.track).map((c) => c.place.locations[0]).filter(Boolean);
    if (!ls.length) return null;
    const cut = (v: number[]) => { const s = [...v].sort((a, b) => a - b), k = Math.floor(s.length * 0.15); return [s[k], s[s.length - 1 - k]]; };
    const [la0, la1] = cut(ls.map((l) => l.lat)), [ln0, ln1] = cut(ls.map((l) => l.lng));
    return [[la0, ln0], [la1, ln1]] as B;
  }, [h, histCards]);

  const unit = view.kind === 'unit' ? index.units.find((u) => u.id === view.id) : undefined;
  const selected = view.kind === 'card' ? byId(view.id) : view.kind === 'unit' && focus ? byId(focus) : undefined;
  const keepYear = useRef(params.has('year'));
  useEffect(() => {
    if (!selected) return;
    if (keepYear.current) { keepYear.current = false; return; }
    setYear(selected.time.start);
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const fs = p.fontScale ?? 1;

  // ---- 版面 ----
  const searching = !!query.trim();
  const kindLayout = layoutOf(view.kind);
  // 還沒選史的 ?view= 之類：history 畫面但沒有這個史，就當首頁
  const layout = searching ? 'page' : view.kind === 'history' && !h ? 'home' : kindLayout;
  const L = useLayout();
  const pops = usePopouts<HPanel | CPanel>();
  const homeDock = useDock('r', H_PANELS, L, pops);
  const dock = useDock('l', C_PANELS, L, pops);
  // 換版面時，這個版面沒有的區塊（右欄／文字欄）如果在另一個視窗，收回來
  useEffect(() => { if (layout !== 'home') pops.dock('side'); if (layout !== 'split') pops.dock('content'); }, [layout]); // eslint-disable-line react-hooks/exhaustive-deps
  const homeTlOpen = L.layout.rTlOpen ?? true;
  // 內容頁的時間軸預設收成底部一條，按了才展開並載入；經濟曲線就是畫在時間軸上，一律打開
  const tlOpen = view.kind === 'econ' || (p.timelineOpen ?? false);
  const toggleTl = () => update((o) => ({ ...o, timelineOpen: !(o.timelineOpen ?? false) }));

  // ---- 分頁標題 ----
  const pageTitle = searching ? `搜尋「${query.trim()}」` : view.kind === 'unit' ? unit?.title : view.kind === 'card' ? byId(view.id)?.name : view.kind === 'history' ? h?.name : view.kind === 'topic' ? `#${view.name}`
    : view.kind === 'story' ? findStory(index, view.id)?.title : view.kind === 'dive' ? findDive(index, view.id)?.title : view.kind === 'home' ? null : VIEW_TITLE[view.kind];
  const fullTitle = pageTitle ? `${pageTitle}｜歷史長河` : '歷史長河：國高中生的歷史學習';
  useEffect(() => { document.title = fullTitle; }, [fullTitle]);

  // ---- 狀態寫回網址，方便分享與重新整理；進新畫面時多放一筆瀏覽紀錄 ----
  const writeUrl = () => {
    const q = new URLSearchParams();
    // 回到首頁時不留 history=（除非正在看那個 XX史）
    if (hid && view.kind !== 'home') q.set('history', hid);
    for (const [k, v] of Object.entries(viewParams(view))) q.set(k, v);
    if (view.kind === 'unit') { // 單元播放器自己維護的 &step=（同一課才保留）
      const cs = new URLSearchParams(location.search);
      if (cs.get('unit') === view.id && cs.get('step')) q.set('step', cs.get('step')!);
    }
    if (view.kind === 'story' && keepRead(view.id)) q.set('read', '1');
    if (view.kind === 'home' && (userYear.current || params.has('year'))) q.set('year', String(year));
    if (query.trim()) q.set('q', query);
    const s = q.toString();
    return `${location.pathname}${s ? `?${s}` : ''}${view.kind === 'teacher' ? location.hash : ''}`; // 老師檢視頁自己讀完 #code= 再清掉
  };
  useEffect(() => {
    const mode = navMode.current; navMode.current = 'replace';
    const lh: LH = { stack, hid, i: (curLH()?.i ?? 0) + (mode === 'push' ? 1 : 0) };
    const url = writeUrl();
    if (mode === 'push') {
      history.replaceState({ ...(history.state as object | null), ...leave.current }, ''); // 目前這一筆（要離開的畫面）記下捲到哪、年代、分頁
      history.pushState({ lh }, '', url);
      if (top.kind !== 'map' && top.kind !== 'timeline') requestAnimationFrame(() => { const el = scroller(); if (el) el.scrollTop = 0; });
    }
    else history.replaceState({ ...(history.state as object | null), lh }, '', url);
  }, [hid, stack, query]); // eslint-disable-line react-hooks/exhaustive-deps
  // 首頁的年代寫進網址（拖紅線時一秒上百次，停下來才寫）
  useEffect(() => {
    if (view.kind !== 'home' || !userYear.current) return;
    const t = window.setTimeout(() => history.replaceState(history.state, '', writeUrl()), 400);
    return () => clearTimeout(t);
  }, [year]); // eslint-disable-line react-hooks/exhaustive-deps

  // 瀏覽器上一頁／下一頁：還原當時的畫面。故事閱讀頁自己放的那一筆（沒有 lh）由 Story.tsx 處理
  useEffect(() => {
    const onPop = () => {
      const st = history.state as HState | null;
      if (!st?.lh && st?.storyRead) return;
      let next: View[], nh: string | null | undefined;
      if (st?.lh) { next = st.lh.stack; nh = st.lh.hid; }
      else { const q = new URLSearchParams(location.search); next = initialStack(q); nh = q.get('history') ?? undefined; }
      if (nh !== undefined) setHid(nh);
      setQuery(new URLSearchParams(location.search).get('q') ?? ''); // 回到搜尋結果時把搜尋字放回去
      if (typeof st?.y === 'number') setYear(st.y);
      if (st?.ht) setHomeTab(st.ht);
      if (JSON.stringify(next) === JSON.stringify(stackRef.current)) return; // 例如關掉故事閱讀頁：畫面堆疊沒變
      restoreY.current = typeof st?.sy === 'number' ? st.sy : null;
      setStack(next);
      const t = next[next.length - 1];
      if (t.kind === 'card') setLastCard(t.id);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // 回到之前的畫面後，捲回原來的位置（內容可能晚一點才撐高，所以隔一下再試一次）
  useEffect(() => {
    const y = restoreY.current;
    if (y == null) return;
    restoreY.current = null;
    const go = () => { const el = scroller(); if (el) el.scrollTop = y; };
    requestAnimationFrame(go);
    const t1 = window.setTimeout(go, 150), t2 = window.setTimeout(go, 500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [stack]);

  // ---- 換畫面 ----
  const nav = (next: View[] | ((s: View[]) => View[]), mode: 'push' | 'replace' = 'push') => {
    if (mode === 'push') leave.current = { sy: scroller()?.scrollTop ?? 0, y: yearRef.current, ht: homeTabRef.current };
    navMode.current = mode; setStack(next);
  };
  // 點下去就開始載這個畫面的程式（和資料同時），資料還沒到也先記下來：stack 上有這一頁，資料到了自然顯示
  const push = (v: View) => { CHUNK_OF[v.kind]?.(); setQuery(''); nav((s) => [...s, v]); };
  /** 換掉最上面那一頁（同一種工具裡換一條、上課的三個分段） */
  const swap = (v: View) => { CHUNK_OF[v.kind]?.(); setQuery(''); nav((s) => [...s.slice(0, -1), v]); };
  const goHome = () => { setQuery(''); if (stack.length > 1) nav([{ kind: 'home' }]); else scroller()?.scrollTo?.(0, 0); };
  const goSection = (s: Section) => {
    if (s === 'home') return goHome();
    setQuery('');
    const v: View = s === 'lessons' ? { kind: 'lessons' } : s === 'stories' ? { kind: 'stories' } : { kind: 'me' };
    CHUNK_OF[v.kind]?.();
    if (view.kind !== v.kind || overlay) nav([{ kind: 'home' }, v]);
  };
  // 「← 返回」和瀏覽器上一頁結果一致：站內有上一筆紀錄就 history.back()；直接用連結進來（沒有上一筆）就回上一層，不離站
  const back = () => {
    if (stack.length <= 1) return;
    if ((curLH()?.i ?? 0) > 0) history.back(); else nav(stack.slice(0, -1), 'replace');
  };
  const openCard = (id: string, section?: string) => { markCard(id); setLastCard(id); if (view.kind === 'card' && view.id === id && !overlay) return; push({ kind: 'card', id, section }); };
  const openUnit = (id: string) => push({ kind: 'unit', id });
  const openTopic = (name: string) => push({ kind: 'topic', name });
  const openStory = (id: string) => push({ kind: 'story', id });
  const chooseHistory = (id: string) => { setHid(id); update((o) => ({ ...o, history: id })); push({ kind: 'history' }); };
  const openPlace = (key: string) => push({ kind: 'place', key });
  const openRoute = (id: string) => push({ kind: 'route', id });
  const openMatch = (tag: string) => push({ kind: 'match', tags: tag ? [tag] : [] });
  const openChain = (id: string) => {
    const ch = [...index.chains, ...index.today.chains].find((c) => c.id === id);
    if (ch && !ch.today && (year < ch.start || year > ch.end)) setYear(ch.start);
    if (ch?.today) setTodayOn(true);
    setChainT(0); push({ kind: 'chain', id });
  };
  const openToday = (id: string) => { setTodayOn(true); push({ kind: 'today', id }); };
  const openEcon = (series: string, point: number) => (view.kind === 'econ' ? swap : push)({ kind: 'econ', series, point });
  // 人群圖層：連點不同國家時換掉最上面那一頁，不一直疊
  const openPeople = (id: string) => { setPeoplesOn(true); (view.kind === 'peoples' && !overlay ? swap : push)({ kind: 'peoples', id }); };
  // 離開單元才清掉單元帶出的焦點與人群頁
  useEffect(() => { if (view.kind !== 'unit') { setUnitPeople(null); setFocus(null); } }, [view.kind]);
  // 經濟曲線頁：時間軸上顯示那個指標
  useEffect(() => { if (view.kind === 'econ') { const s = index.econ.series.find((x) => x.id === view.series); if (s) setEconMetric(s.metric); } }, [view, index.econ]);
  useEffect(() => { if (view.kind === 'today' || (view.kind === 'chain' && view.id.startsWith('today-'))) setTodayOn(true); }, [view]);

  // ---- 深入專題（docs/dives.md）：專題頁；勢力圖疊在地圖上 ----
  const [powerYear, setPowerYear] = useState<number | null>(() => { const dv = findDive(index, params.get('dive') ?? ''); return dv ? powerFor(dv, dv.range.start)?.year ?? null : null; });
  const [voyageSel, setVoyageSel] = useState<string | null>(null);
  const diveBelow = (() => { for (let i = stack.length - 1; i >= 0; i--) { const v = stack[i]; if (v.kind === 'dive') return v.id; if (v.kind !== 'card' && v.kind !== 'map' && v.kind !== 'timeline') return null; } return null; })();
  const activeDive = diveBelow ? findDive(index, diveBelow) ?? null : null;
  const activePower = activeDive && hasPowerVisual(activeDive) && powerYear != null ? activeDive.power_maps.find((x) => x.year === powerYear) ?? null : null;
  const initDive = (id: string) => {
    setVoyageSel(null);
    const dv = findDive(index, id);
    if (!dv) return;
    // 年代不在專題範圍內就跳到專題的第一張圖（沒有圖就跳到專題起點）；沒有圖的專題要清掉上一個專題殘留的年份
    if (year < dv.range.start || year > dv.range.end || (dv.focus_year != null && !dv.power_maps.length)) { const y0 = diveYear(dv); setYear(y0); setPowerYear(powerFor(dv, y0)?.year ?? null); }
    else setPowerYear(powerFor(dv, year)?.year ?? null);
  };
  // 勢力圖年份要看專題的 power_maps（完整資料才有）：骨架階段點開專題先只開頁，資料到了再補做
  const [diveInit, setDiveInit] = useState<{ id: string; deep: boolean } | null>(() => (params.get('dive') ? { id: params.get('dive')!, deep: true } : null));
  const openDive = (id: string) => {
    if (coreOk) initDive(id); else setDiveInit({ id, deep: false });
    push({ kind: 'dive', id });
  };
  useEffect(() => {
    if (!coreOk || !diveInit) return;
    setDiveInit(null);
    // 網址直接帶 ?dive= 的情形：從專題的第一張圖開始（不看目前年代）
    if (diveInit.deep) { const dv = findDive(index, diveInit.id); if (dv) { if (!params.has('year')) setYear(diveYear(dv)); setPowerYear(powerFor(dv, dv.range.start)?.year ?? null); } }
    else initDive(diveInit.id);
  }, [coreOk]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- 搜尋 ----
  const search = useMemo(() => createSearch(index.cards), [index.cards]);
  const libsReady = useSearchLibs(searching); // 套件載入後重算，簡轉繁與拼音即生效
  const dq = useDeferredValue(query);
  const result = useMemo(() => searchAll(index, search, dq), [index, search, dq, libsReady]); // eslint-disable-line react-hooks/exhaustive-deps
  const found = useMemo(() => (filtering ? { ...result, cards: result.cards.filter((x) => passFilter(x.card)) } : result), [result, filtering, passFilter]);
  // 沒結果時推薦、搜尋框的「試試：」：3 課還沒做完的課
  const suggestUnits = useMemo(() => { const pool = index.units.filter((u) => !p.units[u.id]?.done); return (pool.length >= 3 ? pool : index.units).slice(0, 3); }, [index.units, p.units]);

  // 網址帶的 id 不存在：顯示「找不到」＋「回首頁」，不要顯示「下載失敗」或默默回首頁
  const missing: [string, string] | null = (() => {
    switch (view.kind) {
      case 'sheet': case 'export': case 'unit': return index.units.some((x) => x.id === view.id) ? null : ['課', view.id];
      case 'card': return coreOk && !byId(view.id) ? ['卡片', view.id] : null;
      case 'story': return findStory(index, view.id) ? null : ['故事', view.id];
      case 'dive': return findDive(index, view.id) ? null : ['深入專題', view.id];
      case 'sim': return ['debase', 'bankrun', 'bubble'].includes(view.id) ? null : ['模擬', view.id]; // 模擬的 id 清單在 sims/SimView.tsx（延後載入的 chunk），這裡只列 id
      case 'route': return coreOk && !index.routes.some((x) => x.id === view.id) ? ['路線', view.id] : null;
      case 'place': return coreOk && !index.cards.some((c) => c.place.locations.some((l) => l.key === view.key)) ? ['地點', view.key] : null;
      case 'chain': return coreOk && view.id && ![...index.chains, ...index.today.chains].some((x) => x.id === view.id) ? ['物資鏈', view.id] : null;
      case 'today': return coreOk && view.id && !index.today.chokepoints.some((x) => x.id === view.id) ? ['今日對照', view.id] : null;
      case 'econ': return coreOk && !index.econ.series.some((x) => x.id === view.series) ? ['經濟曲線', view.series] : null;
      default: return null;
    }
  })();

  // ---- 內容 ----
  const activeChain = view.kind === 'chain' && view.id ? [...index.chains, ...index.today.chains].find((c) => c.id === view.id) ?? null : null;
  const activeToday = view.kind === 'today' && view.id ? index.today.chokepoints.find((c) => c.id === view.id) ?? null : null;
  const onMap = isMobile ? () => push({ kind: 'map' }) : undefined;
  const cardPage = (c: Card) => <CardPage key={c.id} card={c} index={index} history={h} onOpen={openCard} onHistory={(id) => setHid(id)} onTopic={openTopic} onStory={openStory} onUnit={openUnit} onDive={openDive}
    onTag={openMatch} onPlace={openPlace} onRoute={openRoute} onChain={openChain} onToday={openToday} />;
  const lessonTabs = <LessonTabs view={view.kind} onTab={(k) => swap({ kind: k })} />;
  const contentRaw = () => {
    if (searching) {
      if (!coreOk) return <div className="lsearch"><h2>搜尋「{query}」</h2><CoreWait index={index} /></div>;
      return <>
        {filtering && <p className="muted small">卡片套用了首頁的篩選。<button className="link" onClick={() => setFilters(NO_FILTERS)}>清除篩選</button></p>}
        <SearchResults query={query} result={found} suggest={suggestUnits} onUnit={openUnit} onStory={openStory} onDive={openDive} onCard={openCard} onTopic={openTopic} />
      </>;
    }
    if (missing) return <NotFound what={missing[0]} id={missing[1]} onHome={() => nav([{ kind: 'home' }], 'replace')} />;
    if (!coreOk && NEEDS_CORE.has(view.kind)) return <CoreWait index={index} />;
    switch (view.kind) {
      case 'histories': return <>{lessonTabs}<HistoriesPage index={index} p={p} onHistory={chooseHistory} /></>;
      case 'lessons': return <>{lessonTabs}<LessonsPage index={index} p={p} onUnit={openUnit} onCurriculum={() => push({ kind: 'curriculum' })} onExam={() => push({ kind: 'exam', units: [] })} /></>;
      case 'dives': return <>{lessonTabs}<DiveIndex index={index} onDive={openDive} /></>;
      case 'curriculum': return <CurriculumPage index={index} onUnit={openUnit} onStory={openStory} />;
      case 'me': return <MePage index={index} p={p} onGo={(k) => push(k === 'exam' ? { kind: 'exam', units: [] } : { kind: k })} />;
      case 'about': return <AboutPage index={index} onCurriculum={() => push({ kind: 'curriculum' })} />;
      case 'history': return h ? <HistoryPage index={index} h={h} cards={histCards} p={p} onUnit={openUnit} onCard={openCard} onHistory={chooseHistory} onSim={(id) => push({ kind: 'sim', id })} onDive={openDive} /> : null;
      case 'unit': return unit ? <UnitPlayer key={unit.id} unit={unit} meta={<UnitMeta unit={unit} />} index={index} prog={p.units[unit.id]} setProg={(x) => { setUnit(unit.id, x); if (x.done && !p.units[unit.id]?.done) update((o) => scheduleUnit(o, unit)); }}
        onCard={openCard} onUnit={openUnit} onSim={(id) => push({ kind: 'sim', id })} onFocus={setFocus} onHome={goHome} onTopic={openTopic} onStory={openStory} onDive={openDive} unitPeople={setUnitPeople} openPeople={openPeople} onMap={onMap} /> : null;
      case 'card': { const c = byId(view.id); return c ? cardPage(c) : null; }
      case 'mymap': return <MyMap index={index} cards={index.cards} p={p} onCard={openCard} onUnit={openUnit} onRecord={() => push({ kind: 'record' })} />;
      case 'record': return <LearnRecord index={index} p={p} update={update} onUnit={openUnit} onReset={() => { reset(); goHome(); }} />;
      case 'sheet': case 'export': case 'teacher': case 'review': case 'exam': return <LearnExtra view={view} index={index} p={p} update={update} onHome={goHome} />;
      case 'sim': return <SimView id={view.id} index={index} onCard={openCard} />;
      case 'topic': return <TopicView key={view.name} index={index} name={view.name} currentId={lastCard} onOpen={(id) => openCard(id)} onTopic={openTopic} onAll={() => push({ kind: 'topics' })} read={(id) => !!p.cards[id]} onMap={onMap} />;
      case 'topics': return <TopicIndex index={index} onTopic={openTopic} />;
      case 'story': return <StorylineView key={view.id} index={index} id={view.id} currentId={lastCard} onOpen={(id) => openCard(id)} onAll={() => push({ kind: 'stories' })}
        read={(id) => !!p.cards[id]} onStory={openStory} onDive={openDive} onMap={onMap}
        recallApi={{ saved: (sid) => p.stories?.[sid]?.recall ?? NO_RECALL, save: (sid, i, r) => update((o) => withRecall(o, sid, i, r)) }} />;
      case 'stories': return <StorylineIndex index={index} onStory={openStory} onTopics={() => push({ kind: 'topics' })} onDives={(index.dives ?? []).length ? () => push({ kind: 'dives' }) : undefined} />;
      case 'dive': return <DiveView key={view.id} index={index} id={view.id} year={year} setYear={setYear} currentId={lastCard} powerYear={powerYear} setPowerYear={setPowerYear} voyageSel={voyageSel} setVoyageSel={setVoyageSel}
        onOpen={(id) => openCard(id)} onStory={openStory} onAll={() => push({ kind: 'dives' })} onUnit={openUnit} onMap={onMap}
        renderCapstone={(dv) => <Capstone dive={dv} index={index} p={p} update={update} onUnit={openUnit} />} />;
      case 'peoples': return <PeoplePanel id={view.id} onPick={openPeople} onCard={openCard} />;
      case 'place': return <PlacePanel placeKey={view.key} cards={index.cards} onOpen={openCard} />;
      case 'route': return <RoutePanel route={index.routes.find((r) => r.id === view.id)!} cards={index.cards} onOpen={openCard} />;
      case 'match': return <StructureMatch index={index} initialTags={view.tags.length ? view.tags : undefined} onOpen={openCard} onToday={openToday} onPlace={openPlace} />;
      case 'chain': return activeChain ? <ChainPanel chain={activeChain} card={byId(activeChain.card)} t={chainT} setT={setChainT} onOpen={openCard} byId={byMap} /> : <ChainList index={index} onChain={openChain} />;
      case 'today': return activeToday ? <TodayPanel point={activeToday} index={index} byId={byMap} onOpen={openCard} onTag={openMatch} onChain={openChain} /> : <TodayList index={index} onToday={openToday} />;
      case 'econ': return <EconPanel econ={index.econ} seriesId={view.series} point={view.point} onPick={openEcon} />;
    }
    return null;
  };
  // 長內文（src/lib/detail.ts）：只有卡片、單元（那一個＋它用到的卡）、學習紀錄（寫過回答的單元）、結構對照真的用到；
  // 要用的小檔在頁面打開時抓（通常在滑鼠移上去時就開始了），到了才顯示，之前顯示「載入卡片內容…」
  const recordUnits = index.units.filter((u) => Object.entries(p.units[u.id]?.answers ?? {}).some(([k, v]) => /^(s|cs|xo|t)\d+(_\d+)?$/.test(k) && typeof v === 'string' && v.trim())).map((u) => u.id);
  const recordKey = recordUnits.join();
  useEffect(() => {
    if (view.kind === 'card') ensureCards([view.id]);
    else if (view.kind === 'unit' || view.kind === 'sheet' || view.kind === 'export') { if (index.units.some((u) => u.id === view.id)) ensureUnits([view.id]); }
    else if (view.kind === 'record') ensureUnits(recordUnits);
  }, [view, recordKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (view.kind === 'match' && coreOk) loadMatch(); }, [view.kind, coreOk]);
  const ready = searching || !coreOk || missing ? true : view.kind === 'card' ? cardLoaded(index, view.id) : view.kind === 'unit' || view.kind === 'sheet' || view.kind === 'export' ? unitLoaded(index, view.id)
    : view.kind === 'record' ? recordUnits.every((id) => unitLoaded(index, id)) : view.kind === 'match' ? matchLoaded(index) : true;

  // ---- 地圖 ----
  const topicName = view.kind === 'topic' ? view.name : null;
  const storyId = view.kind === 'story' ? view.id : null;
  const diveId = view.kind === 'dive' ? view.id : null;
  const hl = useMemo(() => {
    if (diveId) { const rs = diveRoutes(index, diveId), colors = diveRouteColors(index, diveId); return { keys: [], routes: rs, marks: diveMarks(index, diveId), colors, focus: voyageSel && rs.includes(voyageSel) ? voyageSel : null, dim: Object.keys(colors).length > 0 }; }
    if (storyId) return { keys: [], routes: [], marks: storyMarks(index, storyId) };
    if (topicName) return { keys: [], routes: [], marks: topicMarks(index, topicName) };
    if (view.kind === 'place') return { keys: [view.key], routes: [] };
    if (view.kind === 'route') return { keys: [], routes: [view.id] };
    return { keys: selected?.place.locations.map((l) => l.key) ?? [], routes: selected?.routes ?? [] };
  }, [topicName, storyId, diveId, view.kind === 'place' ? view.key : null, view.kind === 'route' ? view.id : null, selected?.id, index, voyageSel]); // eslint-disable-line react-hooks/exhaustive-deps
  const home = layout === 'home';
  const mapCards = home ? visible : histCards;
  const map = !coreOk ? <div className="map-skel" /> : <MapView index={index} cards={mapCards} bgCards={home ? undefined : bgCards} year={year} compact={phone} home={home ? null : histBox}
    memo={home ? mapMemo : undefined} highlight={hl}
    today={home && lesson?.at ? { ...lesson.at, title: lesson.title, onOpen: () => openUnit(lesson.id) } : null} panTo={home ? panTo : null} onUserMove={() => { userMap.current = true; }} power={activePower ? { file: activePower.file, title: activePower.title, legend: activeDive?.power_ui?.legend, files: activeDive?.power_maps.map((x) => x.file) } : null} onCard={(id) => openCard(id)}
    trail={selected?.type === 'person' ? selected.place.locations.filter((l) => typeof l.year === 'number').map((l) => ({ lat: l.lat, lng: l.lng, year: l.year!, name: l.name_ancient })) : null}
    onPlace={(key) => { const here = mapCards.filter((c) => c.place.locations.some((l) => l.key === key)); if (here.length === 1) openCard(here[0].id); else if (here.length) openPlace(key); }}
    onRoute={openRoute} chain={activeChain ? { chain: activeChain, t: chainT } : null}
    todayOn={todayOn} setTodayOn={setTodayOn} onToday={openToday} todaySel={activeToday?.id ?? null}
    peoples={{ on: peoplesOn || (view.kind === 'unit' && !!unitPeople), setOn: (v) => { setPeoplesOn(v); if (!v) setUnitPeople(null); if (!v && view.kind === 'peoples') back(); }, sel: view.kind === 'peoples' ? view.id : view.kind === 'unit' ? unitPeople : null, onPick: (id) => { if (isMobile && id === PEOPLE_INTRO && !home) return; openPeople(id); } }} />;

  // ---- 時間軸 ----
  const focusIds = view.kind === 'topic' ? findTopic(index, view.name)?.topic.cards ?? null : view.kind === 'story' ? findStory(index, view.id)?.stops.map((x) => x.id) ?? null : activeDive?.cards ?? null;
  const tlCards = activeDive ? index.cards.filter((c) => activeDive.cards.includes(c.id)) : home ? visible : index.cards;
  const timeline = !coreOk ? <Skel h={TL_H} label="時間軸載入中" /> : <Timeline cards={tlCards} allCards={index.cards} stories={index.storylines} year={year} setYear={setYear}
    selectedId={selected?.id ?? null} onOpen={openCard} focusIds={focusIds} range={activeDive ? activeDive.range : null} lanesDef={activeDive && !home ? activeDive.lanes : null}
    onPrehistory={prehistDive(index) ? () => openDive(prehistDive(index)!.id) : undefined}
    econ={index.econ} onEcon={openEcon} econSel={view.kind === 'econ' ? { series: view.series, point: view.point } : null} metric={econMetric} setMetric={setEconMetric}
    memo={home ? tlMemo : undefined} onYear={home ? pickYear : undefined} onEra={home ? pickEra : undefined} />;

  // ---- 選單 ----
  const tools: MenuItem[] = [
    { label: '找相似的歷史', desc: '勾幾個狀況，找出歷史上類似的事', onClick: () => push({ kind: 'match', tags: [] }) },
    { label: '#標籤', desc: '同一件事物從古到今的路徑', onClick: () => push({ kind: 'topics' }) },
    { label: '經濟曲線', desc: '白銀、人口、工資的長期變化', onClick: () => { const s = index.econ.series[0]; if (s) push({ kind: 'econ', series: s.id, point: 0 }); } },
    { label: '物資鏈', desc: '看一樣東西從產地走到哪裡', onClick: () => push({ kind: 'chain', id: '' }) },
    { label: '今日對照', desc: '今天的咽喉要道，對照歷史', onClick: () => { setTodayOn(true); push({ kind: 'today', id: '' }); } },
    { label: '人群', desc: '今天各地的人主要說哪一種語言', onClick: () => openPeople(PEOPLE_INTRO) },
  ];
  const help: MenuItem[] = [
    { label: '怎麼用', desc: '回首頁看操作說明', onClick: () => { update((o) => ({ ...o, seenIntro: false })); setHomeTab('start'); goHome(); } },
    { label: '關於這個網站', desc: '為什麼學歷史；目前講得深和還沒有的', onClick: () => push({ kind: 'about' }) },
    { label: '出處與授權', desc: '地圖、圖片、資料從哪裡來（新分頁）', href: `${import.meta.env.BASE_URL}credits.html` },
    { label: '老師檢視', desc: '貼上學生的分享碼，一次看全班', onClick: () => push({ kind: 'teacher' }) },
  ];
  const layoutItems = isMobile ? null
    : layout === 'home' ? layoutMenu(homeDock, { map: '地圖', side: '右欄', tl: '時間軸' })
      : layout === 'split' ? layoutMenu(dock, { content: '文字欄', map: '地圖', tl: '時間軸' }) : null;
  const section = searching ? null : sectionOf(view.kind);
  const header = <Header title={fullTitle} isMobile={isMobile} section={section} onSection={goSection} query={query} setQuery={setQuery} suggest={suggestUnits} onUnit={openUnit}
    layoutItems={layoutItems} fs={fs} setFs={(v) => update((o) => ({ ...o, fontScale: v }))} help={help} />;

  const homePanel = <HomePanel index={index} p={p} tab={homeTab} setTab={setHomeTab} tools={tools} onUnit={openUnit} onCard={openCard} onIntroSeen={() => update((o) => ({ ...o, seenIntro: true }))}
    onRecord={() => push({ kind: 'record' })} onReview={() => push({ kind: 'review' })} onExam={() => push({ kind: 'exam', units: [] })} onLessons={() => push({ kind: 'lessons' })}
    lesson={lesson} shuffle={shuffle} setShuffle={setShuffle} cards={visible} filters={filters} setFilters={setFilters} year={year} eraPick={eraPick} allYears={allYears} setAllYears={setAllYears} />;

  // 上課、故事、我的這幾個主選單頁不需要「← 返回」
  const showBack = stack.length > 1 && !searching && !['lessons', 'dives', 'histories', 'stories', 'me'].includes(view.kind);
  const crumbs = (showBack || (layout === 'split' && h && view.kind !== 'history') || (isMobile && layout === 'split')) && (
    <div className="crumbs">
      {showBack && <button className="back" onClick={back}>← 返回</button>}
      {layout === 'split' && h && view.kind !== 'history' && <button className="chip hist-chip" onClick={() => push({ kind: 'history' })} title="目前選的史">📚 {h.name}</button>}
      {isMobile && layout === 'split' && !inlineMapKind(view.kind) && <button className="btn sm to-map" onClick={onMap}>🗺 在地圖上看</button>}
    </div>
  );
  const content = layout === 'home' ? null : <>{crumbs}{ready ? contentRaw() : <DetailWait index={index} />}</>;
  const style = { ['--fs' as any]: fs };

  if (isMobile) return (
    <div className={`learn mobile ${tablet ? 'tablet' : ''}`} style={style}>
      {header}
      <main className="lm-main">
        {layout === 'home' ? (
          <div className="m-home">
            <div className="m-home-map">{map}</div>
            <YearSlider year={year} setYear={(y) => { setYear(y); pickYear(); }} />
            <button className="btn tl-full" onClick={() => push({ kind: 'timeline' })}>⤢ 放大時間軸</button>
            {homePanel}
          </div>
        ) : (
          <>
            {layout === 'split' && inlineMapKind(view.kind) && <div className="m-inline-map">{map}</div>}
            <div className="lcontent">{content}</div>
          </>
        )}
      </main>
      {overlay && (
        <div className="m-over" role="dialog" aria-label={overlay === 'map' ? '地圖' : '時間軸'}>
          <div className="m-over-bar"><button className="btn" onClick={back}>← 返回</button><b>{overlay === 'map' ? '地圖' : '時間軸'}</b></div>
          {overlay === 'map' ? <><YearSlider year={year} setYear={setYear} /><div className="lm-map">{map}</div></> : <div className="lm-tl">{timeline}</div>}
        </div>
      )}
      <nav className="ltabs" aria-label="主選單">
        {SECTIONS.map(([k, l]) => <button key={k} className={section === k ? 'on' : ''} aria-current={section === k ? 'page' : undefined} onClick={() => goSection(k)}>{l}</button>)}
      </nav>
    </div>
  );

  // 整頁：上課、故事、我的、搜尋結果、各種清單與列印頁
  if (layout === 'page') return (
    <div className="learn desktop plain" style={style}>
      {header}
      <main className={`lcontent lplain ${['sheet', 'export', 'teacher'].includes(view.kind) && !searching ? '' : 'page-center'}`}>{content}</main>
    </div>
  );

  const tlToggle = (open: boolean, onToggle: () => void) => <button className="tl-toggle" onClick={onToggle} aria-expanded={open}>{open ? '▾ 收起時間軸' : '▸ 展開時間軸'}</button>;
  // 首頁和內容頁的 <DockLayout> 在同一個位置、地圖與時間軸用同一個 key：切換畫面時地圖不重建
  if (layout === 'home') {
    const tlInC = homeDock.order[2] === 'tl' && !homeDock.float.tl && !homeDock.wins.tl;
    const panels: Record<HPanel, PanelDef> = {
      map: { title: '地圖', cls: 'ld-map', node: map },
      side: { title: '右欄', cls: 'home-side', node: homePanel },
      tl: { title: '時間軸', cls: 'ld-tl', extra: tlInC && tlToggle(homeTlOpen, () => L.set({ rTlOpen: !homeTlOpen })), node: (homeTlOpen || !tlInC) && timeline },
    };
    return (
      <div className={`learn desktop ${homeTlOpen ? '' : 'tl-closed'}`} style={style}>
        {header}
        <DockLayout dock={homeDock} mainClass="ld-main" panels={panels}
          colA={() => 'minmax(0, 1fr)'} colB={(px) => colSize(px, '360px', 300, 60)} colSized="b" colMin={300} colMaxPct={60}
          rowCDefault={(id) => (id === 'tl' ? '34%' : '38%')} cCollapsed={(id) => id === 'tl' && !homeTlOpen}
          popRoot={{ className: 'learn desktop popout', style }} />
      </div>
    );
  }
  const tlInC = dock.order[2] === 'tl' && !dock.float.tl && !dock.wins.tl;
  const panels: Record<CPanel, PanelDef> = {
    content: { title: VIEW_TITLE[view.kind], cls: 'lcontent', node: content },
    map: { title: '地圖', cls: 'ld-map', node: map },
    tl: { title: '時間軸', cls: 'ld-tl', extra: tlInC && view.kind !== 'econ' && tlToggle(tlOpen, toggleTl), node: (tlOpen || !tlInC) && timeline },
  };
  return (
    <div className={`learn desktop ${tlOpen ? '' : 'tl-closed'}`} style={style}>
      {header}
      <DockLayout dock={dock} mainClass="ld-main" panels={panels}
        colA={(px) => colSize(px, 'minmax(0, min(660px, 55%))', 320, 75)} colB={() => 'minmax(0, 1fr)'} colSized="a" colMin={320} colMaxPct={75}
        rowCDefault={(id) => (id === 'tl' ? 'auto' : '38%')} cCollapsed={(id) => id === 'tl' && !tlOpen}
        popRoot={{ className: 'learn desktop popout', style }} />
    </div>
  );
}

/** 手機上地圖直接放在內容上面的畫面（操作本身就在地圖上） */
const inlineMapKind = (k: View['kind']) => k === 'chain' || k === 'today' || k === 'peoples';

function YearSlider({ year, setYear }: { year: number; setYear: (y: number) => void }) {
  // 手機：滑桿上方放時代按鈕，目前年代落在哪個時代就亮哪一顆，點一下跳到該時代開頭
  const cur = eraOf(year);
  return (
    <div className="year-slider-wrap">
      <div className="era-seg m-era" role="group" aria-label="跳到時代">
        {ERAS.map((e) => <button key={e.name} className={cur === e.name ? 'on' : ''} aria-pressed={cur === e.name} onClick={() => setYear(e.a === 0 ? 1 : e.a)}>{e.name}</button>)}
      </div>
      <label className="year-slider">
        <span>年代 <b>{fmtYear(year)}</b></span>
        <input type="range" min={MIN_YEAR} max={MAX_YEAR} step={1} value={year} onChange={(e) => setYear(Number(e.target.value) || 1)} />
      </label>
    </div>
  );
}
