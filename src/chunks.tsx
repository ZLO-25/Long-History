// 程式碼分割：首屏只載 React、外殼、學習首頁；其他畫面各自一個 chunk，用到才載。
// 沒有背景預載：只有 ① 畫面用到時載入 ② 網址是深連結時 preloadForUrl ③ 滑鼠／手指移向入口時 intent 預載。
// chunk：learn（單元播放器、學習卡、史頁面，幾乎每次都用，合成一個）、misc（我的地圖、學習紀錄、模擬）、lists（清單頁）、
// tools（地點、路線、結構對照、物資鏈、經濟曲線、今日對照），以及真正大或少用的：地圖（Leaflet）、故事線、專題、人群、時間軸。
//
// 部署後舊頁面可能要一個已被刪掉的舊 chunk：載入失敗（vite:preloadError 或下面 lazyView 的 catch）就重新整理一次
// （30 秒內已經整理過就不再整理，改顯示錯誤框，避免無限重整）。
// 斷網（navigator.onLine === false）時不整理：整理會把還能用的畫面換成瀏覽器的錯誤頁；改在該區塊顯示「現在沒有網路」與重試鈕。
import { Component, createElement, Fragment, lazy, Suspense, useState, type ComponentType, type ReactNode } from 'react';
import { registerKeepRead } from './lib/storyLite';
import { Skel } from './ui';
import { initialView } from './app/views';

type Mod<P> = { default: ComponentType<P> };
/** preload：背景預載，失敗不丟錯；load：同一個載入，失敗會 reject（呼叫端要知道成敗時用） */
export type LazyView<P> = ((props: P & { fallback?: ReactNode }) => JSX.Element) & { preload: () => Promise<unknown>; load: () => Promise<unknown> };

/** 時間軸骨架的高度（px）：和真的時間軸一樣高，載入完成時版面不跳（量測值） */
export const TL_H = 260;

/** 載入 chunk 失敗（通常是剛部署、舊 chunk 已刪）：30 秒內沒整理過就整理一次，回傳 true；否則回傳 false，由呼叫端顯示錯誤框 */
function reloadOnce(): boolean {
  if (navigator.onLine === false) return false;
  try {
    const t = Number(sessionStorage.getItem('hr-reload') ?? 0);
    if (Date.now() - t < 30000) return false;
    sessionStorage.setItem('hr-reload', String(Date.now()));
  } catch { return false; }
  location.reload();
  return true;
}
window.addEventListener('vite:preloadError', () => { reloadOnce(); });

class ChunkBoundary extends Component<{ children: ReactNode; onRetry: () => void }, { err: boolean; offline: boolean; n: number }> {
  state = { err: false, offline: false, n: 0 };
  static getDerivedStateFromError() { return { err: true, offline: navigator.onLine === false }; }
  // 使用者按過重試：瀏覽器會記住「相依模組」載入失敗（例如地圖的 maplibre-gl），原地重試不一定成功；
  // 這時如果有網路卻又失敗，整理頁面一次（是使用者按了重試的結果，不是自動整理）
  retried = false;
  componentDidCatch() { if (this.retried && navigator.onLine !== false) location.reload(); }
  retry = () => { this.retried = true; this.props.onRetry(); this.setState((s) => ({ err: false, offline: false, n: s.n + 1 })); };
  render() {
    if (!this.state.err) return <Fragment key={this.state.n}>{this.props.children}</Fragment>;
    // 斷網：不整理頁面（會換成瀏覽器的錯誤頁），留在原畫面，網路回來後按重試
    if (this.state.offline) return (
      <div className="chunk-err" role="alert">
        <p>現在沒有網路，這一塊還沒下載。</p>
        <button className="btn" onClick={this.retry}>重試</button>
      </div>
    );
    // 有網路卻失敗：瀏覽器（Chrome）會記住失敗的 import，原地重試不一定有用；先讓人試一次，再不行就整理頁面
    return (
      <div className="chunk-err" role="alert">
        <p>這個畫面沒載入成功，可能是網路不穩，或網站剛更新。</p>
        <button className="btn" onClick={this.retry}>重試</button> <button className="btn" onClick={() => location.reload()}>重新整理頁面</button>
      </div>
    );
  }
}

function lazyView<P extends object>(load: () => Promise<Mod<P>>, defaultFallback: ReactNode = <Skel />): LazyView<P> {
  let p: Promise<Mod<P>> | null = null;
  // 同一個 chunk 只抓一次；失敗：整理頁面一次（reloadOnce），不能整理就把錯誤丟給錯誤框
  const get = () => (p ??= load().catch((e) => { p = null; if (reloadOnce()) return new Promise<Mod<P>>(() => {}); throw e; }));
  // lazy 元件全站共用一個：載入過一次之後再掛載不會再閃一下骨架
  let L: ReturnType<typeof lazy<ComponentType<P>>> | null = null;
  function View(props: P & { fallback?: ReactNode }) {
    const { fallback, ...rest } = props;
    const [, bump] = useState(0);
    const C = (L ??= lazy(get));
    return (
      <ChunkBoundary onRetry={() => { p = null; L = null; bump((n) => n + 1); }}>
        <Suspense fallback={fallback ?? defaultFallback}>{createElement(C as ComponentType<any>, rest)}</Suspense>
      </ChunkBoundary>
    );
  }
  return Object.assign(View, { preload: () => get().catch(() => {}), load: () => get() });
}

// ---- 各個 chunk 的載入函式（同一個模組只 import 一次，多個元件共用）----
const mapMod = () => import('./components/MapView');
const storyMod = () => import('./components/Story').then(async (s) => { registerKeepRead((await import('./components/StoryReader')).keepRead); return s; });
const diveMod = () => import('./components/Dive');
const tlMod = () => import('./components/Timeline');
const learnMod = () => import('./learn/learnChunk');
const miscMod = () => import('./learn/miscChunk');
const listsMod = () => import('./learn/ListPages');
const peopleMod = () => import('./components/PeoplePanel');
const toolsMod = () => import('./app/toolsChunk');

// 類型沿用原元件的 props（用 ComponentProps 取），所以呼叫端的型別檢查和直接 import 一樣嚴
type P<T extends ComponentType<any>> = import('react').ComponentProps<T>;
export const MapView = lazyView<P<typeof import('./components/MapView').MapView>>(() => mapMod().then((m) => ({ default: m.MapView })), <div className="map-skel" />);
export const Timeline = lazyView<P<typeof import('./components/Timeline').Timeline>>(() => tlMod().then((m) => ({ default: m.Timeline })), <Skel h={TL_H} />);
export const UnitPlayer = lazyView<P<typeof import('./learn/learnChunk').UnitPlayer>>(() => learnMod().then((m) => ({ default: m.UnitPlayer })));
export const CardPage = lazyView<P<typeof import('./learn/learnChunk').CardPage>>(() => learnMod().then((m) => ({ default: m.CardPage })));
export const HistoryPage = lazyView<P<typeof import('./learn/learnChunk').HistoryPage>>(() => learnMod().then((m) => ({ default: m.HistoryPage })));
export const HistoriesPage = lazyView<P<typeof import('./learn/ListPages').HistoriesPage>>(() => listsMod().then((m) => ({ default: m.HistoriesPage })));
export const LessonsPage = lazyView<P<typeof import('./learn/ListPages').LessonsPage>>(() => listsMod().then((m) => ({ default: m.LessonsPage })));
export const CurriculumPage = lazyView<P<typeof import('./learn/ListPages').CurriculumPage>>(() => listsMod().then((m) => ({ default: m.CurriculumPage })));
export const UnitMeta = lazyView<P<typeof import('./learn/ListPages').UnitMeta>>(() => listsMod().then((m) => ({ default: m.UnitMeta })), null);
export const MyMap = lazyView<P<typeof import('./learn/miscChunk').MyMap>>(() => miscMod().then((m) => ({ default: m.MyMap })));
export const LearnRecord = lazyView<P<typeof import('./learn/miscChunk').LearnRecord>>(() => miscMod().then((m) => ({ default: m.LearnRecord })));
export const Capstone = lazyView<P<typeof import('./learn/miscChunk').Capstone>>(() => miscMod().then((m) => ({ default: m.Capstone })), null);
export const SimView = lazyView<P<typeof import('./learn/miscChunk').SimView>>(() => miscMod().then((m) => ({ default: m.SimView })));
export const PeoplePanel = lazyView<P<typeof import('./components/PeoplePanel').PeoplePanel>>(() => peopleMod().then((m) => ({ default: m.PeoplePanel })));
export const StorylineView = lazyView<P<typeof import('./components/Story').StorylineView>>(() => storyMod().then((m) => ({ default: m.StorylineView })));
export const StorylineIndex = lazyView<P<typeof import('./components/Story').StorylineIndex>>(() => storyMod().then((m) => ({ default: m.StorylineIndex })));
export const DiveView = lazyView<P<typeof import('./components/Dive').DiveView>>(() => diveMod().then((m) => ({ default: m.DiveView })));
export const DiveIndex = lazyView<P<typeof import('./components/Dive').DiveIndex>>(() => diveMod().then((m) => ({ default: m.DiveIndex })));
export const LessonTabs = lazyView<P<typeof import('./learn/ListPages').LessonTabs>>(() => listsMod().then((m) => ({ default: m.LessonTabs })), null);
export const MePage = lazyView<P<typeof import('./learn/ListPages').MePage>>(() => listsMod().then((m) => ({ default: m.MePage })));
export const AboutPage = lazyView<P<typeof import('./learn/ListPages').AboutPage>>(() => listsMod().then((m) => ({ default: m.AboutPage })));
export const PlacePanel = lazyView<P<typeof import('./app/toolsChunk').PlacePanel>>(() => toolsMod().then((m) => ({ default: m.PlacePanel })));
export const RoutePanel = lazyView<P<typeof import('./app/toolsChunk').RoutePanel>>(() => toolsMod().then((m) => ({ default: m.RoutePanel })));
export const ChainPanel = lazyView<P<typeof import('./app/toolsChunk').ChainPanel>>(() => toolsMod().then((m) => ({ default: m.ChainPanel })));
export const EconPanel = lazyView<P<typeof import('./app/toolsChunk').EconPanel>>(() => toolsMod().then((m) => ({ default: m.EconPanel })));
export const TodayPanel = lazyView<P<typeof import('./app/toolsChunk').TodayPanel>>(() => toolsMod().then((m) => ({ default: m.TodayPanel })));
export const StructureMatch = lazyView<P<typeof import('./app/toolsChunk').StructureMatch>>(() => toolsMod().then((m) => ({ default: m.StructureMatch })));
export const ChainList = lazyView<P<typeof import('./app/toolsChunk').ChainList>>(() => toolsMod().then((m) => ({ default: m.ChainList })));
export const TodayList = lazyView<P<typeof import('./app/toolsChunk').TodayList>>(() => toolsMod().then((m) => ({ default: m.TodayList })));


// ---- 預載 ----
export const preload = {
  unit: () => learnMod().catch(() => {}),
  card: () => learnMod().catch(() => {}),
  map: () => mapMod().catch(() => {}),
  timeline: () => tlMod().catch(() => {}),
  tools: () => toolsMod().catch(() => {}),
  story: () => storyMod().catch(() => {}),
  dive: () => diveMod().catch(() => {}),
  history: () => learnMod().catch(() => {}),
  people: () => peopleMod().catch(() => {}),
  misc: () => miscMod().catch(() => {}),
  lists: () => listsMod().catch(() => {}),
};

/** 網址是深連結時，這個畫面需要的 chunk（和資料同時開始載，不等首頁畫完） */
export function preloadForUrl(search = location.search) {
  const v = initialView(new URLSearchParams(search)).kind;
  const jobs: (() => unknown)[] = [];
  if (v === 'unit') jobs.push(preload.unit);
  else if (v === 'card' || v === 'history') jobs.push(preload.card);
  else if (v === 'story' || v === 'stories') jobs.push(preload.story);
  else if (v === 'dive' || v === 'dives') jobs.push(preload.dive);
  else if (v === 'peoples') jobs.push(preload.people);
  else if (['histories', 'lessons', 'curriculum', 'me', 'about'].includes(v)) jobs.push(preload.lists);
  else if (['sim', 'mymap', 'record'].includes(v)) jobs.push(preload.misc);
  else if (['place', 'route', 'match', 'chain', 'econ', 'today'].includes(v)) jobs.push(preload.tools);
  // 首頁一定看得到時間軸（D3，很小）；地圖（Leaflet，較大）等地圖元件掛上時才載
  if (v === 'home') jobs.push(preload.timeline);
  jobs.forEach((f) => f());
}
