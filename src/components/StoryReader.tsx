// 故事閱讀頁：每條故事線一篇 5–25 分鐘可以一口氣讀完的文章（docs/stories.md）。
// 預設「下拉」：一頁往下滑，寬螢幕右邊固定列出每一節的大標（目前讀到的那節會亮起）；「Aa 顯示」可以改成「翻頁」（像書一樣一頁一頁翻）。
// 上方有進度條、剩餘時間、目錄、顯示設定（下拉／翻頁、字級、出處）；每節結尾有「記住」一句話，文末有「考考自己」。
// 全文打開才下載（public/data/stories/<id>.json）。
import { lazy, memo, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { createPortal } from 'react-dom';
import type { Card, Index, StoryDoc, Storyline } from '../types';
import { fmtRange, TYPE_COLOR, TYPE_ICON } from '../lib/format';
import { THEME_LABEL, useThemePref, type ThemePref } from '../lib/theme';
import { CardImages } from './Images';
import { ensureCards } from '../lib/detail';
import { readStoryRecall, saveStoryRecall, type RecallRec } from '../learn/progress';
import './story-reader.css';
import './story-map.css';

// 故事地圖（StoryMap.tsx）：文字先出來，地圖的程式和陸地輪廓晚一點才下載
const StoryMap = lazy(() => import('./StoryMap'));
const WIDE = '(min-width: 1000px)';
function useWide() {
  const [m, setM] = useState(() => typeof matchMedia === 'function' && matchMedia(WIDE).matches);
  useEffect(() => { const mq = matchMedia(WIDE); const on = () => setM(mq.matches); mq.addEventListener('change', on); return () => mq.removeEventListener('change', on); }, []);
  return m;
}
/** 內文地名比對：長的名字先比，免得「雅典衛城」被拆成「雅典」 */
interface PlaceMatch { re: RegExp; idx: Map<string, number> }
function placeMatcher(doc: StoryDoc): PlaceMatch | null {
  const idx = new Map<string, number>();
  (doc.places ?? []).forEach((p, i) => p.k.forEach((k) => { if (!idx.has(k)) idx.set(k, i); }));
  if (!idx.size) return null;
  const keys = [...idx.keys()].sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return { re: new RegExp(`(${keys.join('|')})`), idx };
}

const READ_KEY = 'history-river-stories-read';
const SIZE_KEY = 'history-river-story-size';
const CITE_KEY = 'history-river-story-cite';
const MODE_KEY = 'history-river-story-mode-v2';
const HINT_KEY = 'history-river-story-hint';
// 存「讀到第幾個區塊｜進度 0–1」；翻頁與捲動共用，換模式、換字級、轉螢幕都回得到同一段
const posKey = (id: string) => `story-at-${id}`;

const lsGet = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* 無痕模式 */ } };
const ssGet = (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const ssSet = (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* 無痕模式 */ } };

/** 讀完的故事 id */
export function readStories(): Set<string> {
  try { const v = JSON.parse(lsGet(READ_KEY) ?? '[]'); return new Set(Array.isArray(v) ? v : []); } catch { return new Set(); }
}
const markRead = (id: string) => { const s = readStories(); if (!s.has(id)) { s.add(id); lsSet(READ_KEY, JSON.stringify([...s])); } };
/** 這次工作階段讀到哪裡（0–1）；沒讀過是 0 */
export const storyProgress = (id: string) => { const v = Number(ssGet(posKey(id))?.split('|')[1]); return Number.isFinite(v) ? v : 0; };

/** 網址是不是正開著這篇故事的閱讀頁（?story=…&read=1） */
let activeRead: string | null = null;
export const keepRead = (id: string) => { const q = new URLSearchParams(location.search); return activeRead === id || (q.get('story') === id && q.get('read') === '1'); };
/** 「下一個故事」：換到另一條故事線時直接進閱讀頁 */
let pendingRead: string | null = null;
export const openReading = (id: string) => { pendingRead = id; };
export const wantsRead = (id: string) => { const v = keepRead(id) || pendingRead === id; if (pendingRead === id) pendingRead = null; return v; };
export const setReadParam = (on: boolean) => {
  const q = new URLSearchParams(location.search);
  if (on) q.set('read', '1'); else q.delete('read');
  history.replaceState(null, '', `${location.pathname}?${q}`);
};

const cache = new Map<string, Promise<StoryDoc>>();
const loadStory = (id: string) => {
  if (!cache.has(id)) {
    const p = fetch(`${import.meta.env.BASE_URL}data/stories/${id}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<StoryDoc>; });
    p.catch(() => cache.delete(id));
    cache.set(id, p);
  }
  return cache.get(id)!;
};

/** 預先下載故事全文（失敗就算了，打開時會再試） */
export const prefetchStory = (id: string) => { loadStory(id).catch(() => {}); };

/** 入口旁的小字：📖 約 N 分鐘（讀完打勾） */
export function ReadBadge({ s }: { s: Storyline }) {
  if (!s.read) return null;
  const done = readStories().has(s.id);
  return <span className={`sr-badge ${done ? 'done' : ''}`}>{done ? '✓ 讀過' : '📖 故事'}・約 {s.read.minutes} 分鐘</span>;
}

/** 內文：**粗體** 是關鍵詞；[^n] 是第 n 筆來源 */
function Inline({ text, doc, pm, seen }: { text: string; doc: StoryDoc; pm?: PlaceMatch | null; seen?: Set<number> }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[\^\d+\])/).filter(Boolean);
  // 地名：每段只標第一次出現，點了地圖會移過去（事件委派在 StoryBody 外層）
  const withPlaces = (t: string, key: number) => {
    if (!pm || !seen) return <span key={key}>{t}</span>;
    const bits = t.split(pm.re);
    if (bits.length === 1) return <span key={key}>{t}</span>;
    return <span key={key}>{bits.map((b, j) => {
      const at = j % 2 === 1 ? pm.idx.get(b) : undefined;
      if (at === undefined || seen.has(at)) return b;
      seen.add(at);
      return <span key={j} className="sr-pl" data-p={at} title="在地圖上看這個地方">{b}</span>;
    })}</span>;
  };
  return <>{parts.map((p, i) => {
    if (p.startsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
    const m = p.match(/^\[\^(\d+)\]$/);
    if (m) {
      const src = doc.sources[Number(m[1]) - 1];
      if (!src) return null;
      return <sup key={i} className="sr-cite"><a href={src.url} target="_blank" rel="noreferrer" title={`來源 ${m[1]}：${src.title}（卡片「${src.cardName}」）`} aria-label={`來源 ${m[1]}`}>{m[1]}</a></sup>;
    }
    return withPlaces(p, i);
  })}</>;
}
/** 這一段提到哪些地點（給地圖亮起來用） */
const placesIn = (text: string, pm: PlaceMatch | null) => {
  if (!pm) return '';
  const g = new RegExp(pm.re.source, 'g'), out = new Set<number>();
  for (const m of text.replace(/\[\^\d+\]/g, '').matchAll(g)) { const i = pm.idx.get(m[1]); if (i !== undefined) out.add(i); }
  return [...out].join(',');
};

/** 「考考自己」的題目怎麼分散：每 2–3 節後插 1 題（題目照原順序、平均分散）。回傳 小節序號 → 題號清單。
 *  題數比「節數 ÷ 2」多時（短故事），只插得下的題放在文中，其餘留在文末的「全部題目」。程式分配，資料格式不變 */
export function quizPlan(sections: number, questions: number): Map<number, number[]> {
  const plan = new Map<number, number[]>();
  if (!sections || !questions) return plan;
  const n = Math.min(questions, Math.max(1, Math.floor(sections / 2)));
  for (let j = 0; j < n; j++) {
    const q = Math.floor((j * questions) / n), at = Math.min(sections - 1, Math.floor(((j + 1) * sections) / n) - 1);
    plan.set(at, [...(plan.get(at) ?? []), q]);
  }
  return plan;
}
const SELF: { v: 0 | 1 | 2; t: string }[] = [{ v: 2, t: '我想得出來' }, { v: 1, t: '想到一部分' }, { v: 0, t: '沒想起來' }];
interface RecallProps { i: number; q: string; a: string; rec?: RecallRec; reveal: (i: number) => void; rate: (i: number, v: 0 | 1 | 2) => void; label?: string }
/** 一題「考考自己」：先想，按「想好了，看答案」，看完自評（存進學習進度） */
function RecallItem({ i, q, a, rec, reveal, rate, label }: RecallProps) {
  return <>
    {label && <span className="sr-quiz-no">{label}</span>}
    <span className="sr-recall-q">{q}</span>
    {rec
      ? <>
        <span className="sr-recall-a" role="status">{a}</span>
        <span className="sr-self" role="group" aria-label="自評：你剛才想得出來嗎？"><span className="sr-self-q">剛才想得出來嗎？</span>
          {SELF.map((o) => <button key={o.v} className={`sr-self-btn ${rec.s === o.v ? 'on' : ''}`} aria-pressed={rec.s === o.v} onClick={() => rate(i, o.v)}>{o.t}</button>)}</span>
      </>
      : <button className="sr-recall-btn" onClick={() => reveal(i)}>想好了，看答案</button>}
  </>;
}

interface BodyProps {
  doc: StoryDoc; byId: Map<string, Card>; stopNo: Map<string, number>; pm: PlaceMatch | null;
  onOpen: (id: string) => void;
  rec: Record<string, RecallRec>; reveal: (i: number) => void; rate: (i: number, v: 0 | 1 | 2) => void;
  /** 每一節要附圖的那張卡（卡片內文到了才畫得出來） */
  pics: (string | null)[];
}
/** 全文各節：捲動時工具列與進度一直在變，這一塊用 memo 擋住，不跟著重畫 */
const StoryBody = memo(function StoryBody({ doc, byId, stopNo, pm, onOpen, rec, reveal, rate, pics }: BodyProps) {
  const plan = useMemo(() => quizPlan(doc.sections.length, doc.recall?.length ?? 0), [doc]);
  const stopChip = (id: string) => {
    const c = byId.get(id);
    if (!c) return null;
    const label = <><b className="sr-stop-n">{stopNo.get(id)}</b><span aria-hidden>{TYPE_ICON[c.type]}</span> {c.name}<small>{fmtRange(c.time.start, c.time.end)}</small></>;
    return <button key={id} className="sr-stop" style={{ borderLeftColor: TYPE_COLOR[c.type] }} onClick={() => onOpen(id)} title="打開這張卡看完整內容與來源（之後可以回來接著讀）">{label}</button>;
  };
  return <>{doc.sections.map((s, i) => (
    <section key={i} className="sr-sec" aria-labelledby={`sr-h-${i}`}>
      <h2 id={`sr-h-${i}`} data-b=""><span className="sr-sec-n" aria-hidden>{i + 1}</span>{s.title}</h2>
      {s.cards.length > 0 && <div className="sr-stops" aria-label="這一節講的站">{s.cards.map(stopChip)}</div>}
      {(() => { const im = byId.get(pics[i] ?? '')?.images?.[0]; return im && <div className="sr-img"><CardImages images={[im]} compact /></div>; })()}
      {s.blocks.map((b, j) => b.kind === 'quote'
        ? <blockquote key={j} data-b="" data-pl={placesIn(b.text, pm)}><Inline text={b.text} doc={doc} pm={pm} seen={new Set()} /></blockquote>
        : b.kind === 'key'
          ? <p key={j} className="sr-key" data-b=""><b>記住</b><span><Inline text={b.text} doc={doc} /></span></p>
          : <p key={j} data-b="" data-pl={placesIn(b.text, pm)}><Inline text={b.text} doc={doc} pm={pm} seen={new Set()} /></p>)}
      {(plan.get(i) ?? []).map((qi) => (
        <aside key={`q${qi}`} className="sr-quiz" data-b="" aria-label={`考考自己第 ${qi + 1} 題`}>
          <RecallItem i={qi} q={doc.recall![qi].q} a={doc.recall![qi].a} rec={rec[qi]} reveal={reveal} rate={rate} label={`考考自己 ${qi + 1}／${doc.recall!.length}`} />
        </aside>))}
    </section>
  ))}</>;
});

interface EndProps {
  doc: StoryDoc; rec: Record<string, RecallRec>; srcOpen: boolean; reveal: (i: number) => void; rate: (i: number, v: 0 | 1 | 2) => void; toggleSrc: () => void;
  onClose: () => void; next?: Storyline; onStory?: (id: string) => void;
  dive?: { id: string; title: string }; onDive?: (id: string) => void;
}
/** 結尾：考考自己、記住、想一想、出處 */
const StoryEnd = memo(function StoryEnd({ doc, rec, srcOpen, reveal, rate, toggleSrc, onClose, next, onStory, dive, onDive }: EndProps) {
  return (
    <footer className="sr-end">
      {!!doc.recall?.length && (
        <section className="sr-box recall" aria-labelledby="sr-recall" data-b="">
          <h2 id="sr-recall">考考自己・全部題目</h2>
          <p className="sr-box-how">文中每隔幾節停下來問過一題；這裡是全部的題目，沒看過的現在補上。先不要往回翻，在心裡回答，再點開看答案，看完自評。自己想過一次，比再讀一遍記得久。</p>
          <ol>{doc.recall.map((x, i) => (
            <li key={i}><RecallItem i={i} q={x.q} a={x.a} rec={rec[i]} reveal={reveal} rate={rate} /></li>
          ))}</ol>
          {Object.keys(rec).length > 0 && <p className="sr-score" role="status">{(() => { const v = doc.recall.map((_, i) => rec[i]?.s); const n = (k: number) => v.filter((x) => x === k).length; return <>看過答案 {v.filter((_, i) => rec[i]).length}／{doc.recall.length} 題；自評：想得出來 <b>{n(2)}</b>、想到一部分 <b>{n(1)}</b>、沒想起來 <b>{n(0)}</b>。</>; })()}</p>}
        </section>
      )}
      <section className="sr-box remember" aria-labelledby="sr-remember" data-b="">
        <h2 id="sr-remember">記住這幾件事</h2>
        <ol>{doc.remember.map((x, i) => <li key={i}>{x}</li>)}</ol>
      </section>
      <section className="sr-box think" aria-labelledby="sr-think" data-b="">
        <h2 id="sr-think">想一想</h2>
        <ul>{doc.think.map((x, i) => <li key={i}>{x}</li>)}</ul>
      </section>
      <div className="sr-tail" data-b="">
        <p className="sr-note">故事只走了其中一條路：每一站通常還有別的原因和別的後果。想看每兩站之間的因果說明和來源，回到故事線一站一站看。</p>
        <div className="sr-actions">
          <button className="sr-act primary" onClick={onClose}>一站一站看因果 →</button>
          {dive && onDive && <button className="sr-act dive" onClick={() => onDive(dive.id)}>到專題看全貌<small>〈{dive.title}〉</small></button>}
          {next && onStory && <button className="sr-act" onClick={() => { openReading(next.id); onStory(next.id); }}>下一個故事：{next.title}<small>約 {next.read!.minutes} 分鐘</small></button>}
        </div>
        <button className="sr-sources-btn" aria-expanded={srcOpen} onClick={toggleSrc}>{srcOpen ? '▾' : '▸'} 這篇故事的出處（{doc.sources.length} 筆，都來自各站卡片上的來源）</button>
      </div>
      {srcOpen && <ol className="sr-sources">{doc.sources.map((x, i) => <li key={i}><a href={x.url} target="_blank" rel="noreferrer">{x.title}</a><small>（卡片「{x.cardName}」）</small></li>)}</ol>}
    </footer>
  );
});

interface ReaderProps {
  story: Storyline; index: Index;
  onClose: () => void;
  /** 打開某一站的卡片（會離開閱讀頁；回來時接著讀） */
  onOpen: (id: string) => void;
  onStory?: (id: string) => void;
  onDive?: (id: string) => void;
  /** 考考自己的作答存進學習進度（saved＝這篇故事已存的；save＝存一題，null＝清掉）。沒給時閱讀頁自己讀寫 localStorage */
  recall?: { saved: Record<string, RecallRec>; save: (i: number, rec: RecallRec | null) => void };
}

const SIZES = ['s', 'm', 'l', 'xl'] as const;
const SIZE_NAME = ['小', '中', '大', '特大'];
const year = (y: number) => (y < 0 ? `前 ${-y}` : `${y}`);

export function StoryReader({ story, index, onClose, onOpen, onStory, onDive, recall }: ReaderProps) {
  const [doc, setDoc] = useState<StoryDoc | null>(null);
  const [failed, setFailed] = useState(false);
  const [size, setSize] = useState(() => { const raw = lsGet(SIZE_KEY), v = Number(raw); return raw !== null && raw !== '' && v >= 0 && v <= 3 && Number.isInteger(v) ? v : 1; });
  const [cite, setCite] = useState(() => lsGet(CITE_KEY) !== '0');
  const [paged, setPaged] = useState(() => lsGet(MODE_KEY) === 'page');
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [sec, setSec] = useState(0);
  const [resumed, setResumed] = useState(false);
  const [menu, setMenu] = useState<'' | 'toc' | 'view'>('');
  const [hint, setHint] = useState(() => lsGet(HINT_KEY) !== '1');
  const [themePref, setThemePref] = useThemePref();
  const [recLocal, setRecLocal] = useState<Record<string, RecallRec>>(() => readStoryRecall(story.id));
  const rec = recall?.saved ?? recLocal;
  const [srcOpen, setSrcOpen] = useState(false);
  // 地圖：hot＝正在讀的段落提到的地點；focus＝讀者點的地點；sheet＝窄螢幕或翻頁時從下方拉出的地圖
  const [hot, setHot] = useState('');
  const [focus, setFocus] = useState<number | null>(null);
  const [sheet, setSheet] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const wide = useWide();
  // 翻頁：目前第幾頁、共幾頁、一頁的位移（欄寬＋欄距）
  const [pg, setPg] = useState({ page: 0, pages: 1, step: 0 });
  const pgRef = useRef(pg);
  const overlay = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const pageEl = useRef<HTMLElement>(null);
  /** 目前畫面上第一個區塊（[data-b] 的順序）；重新排版後回到它 */
  const anchor = useRef(0);
  const restored = useRef(false);
  const byId = useMemo(() => new Map(index.cards.map((c) => [c.id, c])), [index]);
  const stopNo = useMemo(() => new Map(story.stops.map((x, i) => [x.id, i + 1])), [story]);

  // 每一節自動帶入對應卡片的第一張圖；一篇裡同一張圖只出現一次
  const pics = useMemo(() => {
    const used = new Set<string>();
    return (doc?.sections ?? []).map((s) => {
      const id = s.cards.find((c) => { const t = byId.get(c)?.thumb; return t && !used.has(t); });
      if (id) used.add(byId.get(id)!.thumb!);
      return id ?? null;
    });
  }, [doc, byId]);
  useEffect(() => { ensureCards(pics, true); }, [pics]);
  const picsN = pics.filter((id) => byId.get(id ?? '')?.images?.length).length;
  useEffect(() => { let on = true; setDoc(null); setFailed(false); restored.current = false; anchor.current = 0; setRecLocal(readStoryRecall(story.id)); setSrcOpen(false); setResumed(false); setFocus(null); setHot(''); loadStory(story.id).then((d) => on && setDoc(d)).catch(() => on && setFailed(true)); return () => { on = false; }; }, [story.id]);

  // 讓外層寫網址時知道閱讀頁開著（子元件的 effect 先跑，外層才寫網址）
  useEffect(() => { activeRead = story.id; return () => { if (activeRead === story.id) activeRead = null; }; }, [story.id]);

  const blocks = () => [...(pageEl.current?.querySelectorAll<HTMLElement>('[data-b]') ?? [])];
  // 只在值真的改變時才 set，避免捲動時整頁一直重畫
  const lastSec = useRef(0), lastProg = useRef(0), lastDone = useRef(false);
  const putSec = useCallback((v: number) => { if (lastSec.current !== v) { lastSec.current = v; setSec(v); } }, []);
  const putProg = useCallback((v: number) => { if (lastProg.current !== v) { lastProg.current = v; setProgress(v); } }, []);
  const putDone = useCallback((v: boolean) => { if (lastDone.current !== v) { lastDone.current = v; setDone(v); } }, []);
  const lastHot = useRef('');
  const putHot = useCallback((v: string) => { if (lastHot.current !== v) { lastHot.current = v; setHot(v); } }, []);
  // 讀到哪裡存在 sessionStorage：捲動時最多每 500ms 寫一次，離開或藏起來時補寫
  const pend = useRef<{ k: string; v: string } | null>(null), lastW = useRef(0), wTimer = useRef(0);
  const flush = useCallback(() => {
    clearTimeout(wTimer.current); wTimer.current = 0;
    if (pend.current) { ssSet(pend.current.k, pend.current.v); pend.current = null; lastW.current = Date.now(); }
  }, []);
  const save = useCallback((p: number, now = false) => {
    pend.current = { k: posKey(story.id), v: `${anchor.current}|${p.toFixed(3)}` };
    const wait = 500 - (Date.now() - lastW.current);
    if (now || wait <= 0) flush(); else if (!wTimer.current) wTimer.current = window.setTimeout(flush, wait);
  }, [story.id, flush]);
  useEffect(() => {
    const onHide = () => flush();
    const onVis = () => { if (document.visibilityState === 'hidden') flush(); };
    window.addEventListener('pagehide', onHide); document.addEventListener('visibilitychange', onVis);
    return () => { window.removeEventListener('pagehide', onHide); document.removeEventListener('visibilitychange', onVis); flush(); };
  }, [flush, story.id]);
  // 版面位置快取（相對 .sr-view 內容頂端）：只在排版改變時重算，捲動時不碰 getBoundingClientRect
  const lay = useRef<{ blocks: number[]; secs: number[]; end: number; pl: string[] } | null>(null);
  const compute = useCallback(() => {
    const v = view.current, el = pageEl.current;
    if (!v || !el) return;
    const vt = v.getBoundingClientRect().top, st = v.scrollTop;
    const rel = (e: Element) => e.getBoundingClientRect().top - vt + st;
    const end = el.querySelector('.sr-end');
    const bs = blocks();
    lay.current = { blocks: bs.map(rel), secs: [...el.querySelectorAll('.sr-sec')].map(rel), end: end ? rel(end) : -1, pl: bs.map((b) => b.dataset.pl ?? '') };
  }, []);
  const animRaf = useRef(0), animOff = useRef<(() => void) | null>(null), animating = useRef(false);

  // ---------- 翻頁 ----------
  /** 某個元素在第幾頁（用它和整篇文章左緣的距離算；位移動畫中也算得準） */
  const pageOf = (el: Element, step: number) => {
    const base = pageEl.current!.getBoundingClientRect().left;
    return Math.max(0, Math.floor((el.getBoundingClientRect().left - base + 2) / step));
  };
  const settle = useCallback((page: number, pages: number, step: number, keepAnchor = false) => {
    const el = pageEl.current;
    if (!el) return;
    const p = Math.max(0, Math.min(pages - 1, page));
    pgRef.current = { page: p, pages, step };
    setPg(pgRef.current);
    const bs = blocks();
    if (!keepAnchor) { let a = 0; bs.forEach((b, i) => { if (pageOf(b, step) <= p) a = i; }); anchor.current = a; }
    let cur = 0;
    el.querySelectorAll<HTMLElement>('.sr-sec').forEach((h, i) => { if (pageOf(h, step) <= p) cur = i; });
    putSec(cur);
    const end = el.querySelector('.sr-end');
    const endPage = end ? pageOf(end, step) : pages - 1;
    const isDone = p >= endPage;
    const prog = endPage > 0 ? Math.min(1, p / endPage) : 1;
    putProg(prog); putDone(isDone);
    save(prog, true);
    if (isDone) markRead(story.id);
  }, [story.id, save, putSec, putProg, putDone]);

  /** 重新量頁數，並回到原本讀到的那一段 */
  const relayout = useCallback(() => {
    const el = pageEl.current;
    if (!el || !paged) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = el.getBoundingClientRect().width + gap;
    if (step <= 0) return;
    const pages = Math.max(1, Math.round((el.scrollWidth + gap) / step));
    const b = blocks()[anchor.current];
    settle(b ? pageOf(b, step) : 0, pages, step, true);
  }, [paged, settle]);

  const go = useCallback((page: number) => {
    setMenu('');
    if (hint) { setHint(false); lsSet(HINT_KEY, '1'); }
    const cur = pgRef.current;
    if (cur.step > 0) settle(page, cur.pages, cur.step);
  }, [settle, hint]);
  const turn = useCallback((d: number) => go(pgRef.current.page + d), [go]);

  // ---------- 捲動 ----------
  const measure = useCallback(() => {
    const v = view.current;
    if (!v || !pageEl.current || paged) return;
    if (!lay.current) compute();
    const L = lay.current;
    if (!L) return;
    const st = v.scrollTop, ch = v.clientHeight, max = v.scrollHeight - ch;
    // 進度以「記住這幾件事」為終點（後面還有很長的來源清單）
    const endAt = L.end >= 0 ? Math.max(1, L.end - ch * 0.6) : max;
    const p = max > 0 ? Math.min(1, st / Math.min(max, endAt)) : 1;
    let cur = 0;
    for (let i = 0; i < L.secs.length; i++) if (L.secs[i] < st + ch * 0.4) cur = i;
    let a = 0, lo = 0, hi = L.blocks.length - 1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (L.blocks[m] <= st + 24) { a = m; lo = m + 1; } else hi = m - 1; }
    anchor.current = a;
    // 正在讀的段落：畫面上方三分之一處那一段
    let r = 0; lo = 0; hi = L.blocks.length - 1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (L.blocks[m] <= st + ch * 0.33) { r = m; lo = m + 1; } else hi = m - 1; }
    if (!animating.current) { putSec(cur); putHot(L.pl[r] ?? ''); }
    putProg(Math.round(p * 100) / 100);
    if (p >= 0.999 && !lastDone.current) markRead(story.id);
    putDone(p >= 0.999);
    save(p);
  }, [paged, story.id, compute, save, putSec, putProg, putDone, putHot]);

  /** 結束自己的捲動動畫 */
  const endAnim = useCallback((remeasure: boolean) => {
    cancelAnimationFrame(animRaf.current);
    if (animOff.current) { animOff.current(); animOff.current = null; }
    if (animating.current) { animating.current = false; if (remeasure) measure(); }
  }, [measure]);
  /** 下拉模式的跳轉：自己控制，220ms ease-out；太遠先跳到一個畫面外；使用者一動手就停 */
  const scrollToY = useCallback((target: number) => {
    const v = view.current;
    if (!v) return;
    endAnim(false);
    const h = v.clientHeight, y = Math.max(0, Math.min(v.scrollHeight - h, target));
    let from = v.scrollTop;
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || Math.abs(y - from) < 1) { v.scrollTop = y; measure(); return; }
    if (Math.abs(y - from) > 3 * h) { from = y + (from > y ? h : -h); v.scrollTop = from; }
    animating.current = true;
    const stop = () => endAnim(true);
    v.addEventListener('wheel', stop, { passive: true }); v.addEventListener('touchstart', stop, { passive: true }); document.addEventListener('keydown', stop, true);
    animOff.current = () => { v.removeEventListener('wheel', stop); v.removeEventListener('touchstart', stop); document.removeEventListener('keydown', stop, true); };
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - t0) / 220));
      v.scrollTop = from + (y - from) * (1 - (1 - t) ** 3);
      if (t < 1) animRaf.current = requestAnimationFrame(step); else endAnim(true);
    };
    animRaf.current = requestAnimationFrame(step);
  }, [endAnim, measure]);
  useEffect(() => () => endAnim(false), [endAnim]);

  // 排版：內容、字級、出處、模式、展開答案或來源改變時重排；第一次排好後回到上次讀到的地方
  const layoutKey = useRef('');
  useLayoutEffect(() => {
    if (!doc || !pageEl.current || !view.current) return;
    if (!restored.current) {
      restored.current = true;
      const a = Number(ssGet(posKey(story.id))?.split('|')[0]);
      if (Number.isInteger(a) && a > 3) { anchor.current = a; setResumed(true); }
    }
    if (paged) { layoutKey.current = ''; view.current.scrollTop = 0; relayout(); }
    else {
      // 展開答案或來源只是內容變長，畫面留在原地；換字級、出處、模式或剛載入才回到原本那一段
      const key = `${story.id}|${size}|${cite}|${paged}|${picsN}`;
      const moved = key !== layoutKey.current; layoutKey.current = key;
      endAnim(false); compute();
      const t = lay.current?.blocks[anchor.current];
      if (moved && t !== undefined && anchor.current > 0) view.current.scrollTop = t;
      measure();
    }
  }, [doc, size, cite, paged, rec, srcOpen, picsN, relayout, measure, compute, endAnim, story.id]);

  useEffect(() => {
    const v = view.current;
    if (!v || !doc) return;
    let raf = 0;
    if (paged) {
      const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(relayout); };
      const ro = new ResizeObserver(on); ro.observe(v);
      // 焦點跑到別頁的連結時，瀏覽器會自己橫向捲動：拉回來，改成翻到那一頁
      const fix = () => { if (v.scrollLeft || v.scrollTop) { v.scrollLeft = 0; v.scrollTop = 0; } };
      const onFocus = (e: FocusEvent) => { fix(); const t = e.target as Element, cur = pgRef.current; if (cur.step > 0 && pageEl.current?.contains(t)) { const p = pageOf(t, cur.step); if (p !== cur.page) settle(p, cur.pages, cur.step); } };
      v.addEventListener('scroll', fix); v.addEventListener('focusin', onFocus);
      document.fonts?.ready.then(on).catch(() => {});
      return () => { cancelAnimationFrame(raf); ro.disconnect(); v.removeEventListener('scroll', fix); v.removeEventListener('focusin', onFocus); };
    }
    let raf2 = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };
    const re = () => { cancelAnimationFrame(raf2); raf2 = requestAnimationFrame(() => { compute(); measure(); }); };
    v.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', re);
    const ro = new ResizeObserver(re); ro.observe(v); if (pageEl.current) ro.observe(pageEl.current);
    document.fonts?.ready.then(re).catch(() => {});
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(raf2); ro.disconnect(); v.removeEventListener('scroll', on); window.removeEventListener('resize', re); };
  }, [doc, paged, relayout, measure, settle, compute]);

  // 鍵盤：Esc 關閉；翻頁模式用 ← → 空白鍵 PageUp/PageDown；焦點留在閱讀頁裡
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    view.current?.focus({ preventScroll: true });
    return () => { prev?.focus?.(); };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // 地圖放大成全螢幕時，Esc 交給地圖（縮回），不要關掉整個故事
      if (e.key === 'Escape' && document.querySelector('.smap.full')) return;
      if (e.key === 'Escape') { e.stopPropagation(); if (menu) setMenu(''); else onClose(); return; }
      const root = overlay.current;
      if (!root) return;
      if (e.key === 'Tab') {
        const f = [...root.querySelectorAll<HTMLElement>('button, a[href], summary, [tabindex="0"]')].filter((x) => x.offsetParent !== null && !(x as HTMLButtonElement).disabled);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === view.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        return;
      }
      if (!paged || e.altKey || e.ctrlKey || e.metaKey) return;
      const onControl = !!(e.target as Element)?.closest?.('button, a, summary, input, select, textarea');
      const k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.shiftKey && !onControl)) { e.preventDefault(); turn(1); }
      else if (k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && e.shiftKey && !onControl)) { e.preventDefault(); turn(-1); }
      else if (k === 'Home') { e.preventDefault(); go(0); }
      else if (k === 'End') { e.preventDefault(); go(1e6); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [onClose, paged, turn, go, menu]);

  // 滑鼠滾輪、觸控：翻頁模式下滾一下翻一頁；手機左右滑，或點畫面左右兩側
  useEffect(() => {
    const v = view.current;
    if (!v || !paged || !doc) return;
    let acc = 0, lock = 0, sx = 0, sy = 0, st = 0;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      const now = Date.now();
      if (now < lock) return;
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      acc += d;
      if (Math.abs(acc) > 40) { turn(acc > 0 ? 1 : -1); acc = 0; lock = now + 380; }
    };
    const ts = (e: TouchEvent) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); };
    const te = (e: TouchEvent) => {
      const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { turn(dx < 0 ? 1 : -1); return; }
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10 || Date.now() - st > 350) return;
      if ((e.target as Element).closest('a, button, summary, .sr-recall-a')) return;
      if (window.getSelection()?.toString()) return;
      const r = v.getBoundingClientRect(), x = (t.clientX - r.left) / r.width;
      if (x > 0.62) turn(1); else if (x < 0.3) turn(-1);
    };
    v.addEventListener('wheel', wheel, { passive: false });
    v.addEventListener('touchstart', ts, { passive: true });
    v.addEventListener('touchend', te, { passive: true });
    return () => { v.removeEventListener('wheel', wheel); v.removeEventListener('touchstart', ts); v.removeEventListener('touchend', te); };
  }, [paged, doc, turn]);

  const jumpTo = (el: Element | null | undefined, i?: number) => {
    setMenu('');
    if (!el) return;
    if (paged) { if (pg.step > 0) settle(pageOf(el, pg.step), pg.pages, pg.step); return; }
    const v = view.current;
    if (!v) return;
    if (i !== undefined) putSec(i); // 大標欄高亮、上方「第 N 節」立刻變
    scrollToY(el.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop - 12);
  };
  const jump = (i: number) => jumpTo(pageEl.current?.querySelectorAll('.sr-sec')[i], i);
  const restart = () => { setResumed(false); if (paged) go(0); else view.current?.scrollTo({ top: 0 }); };
  const bump = (d: number) => setSize((v) => { const n = Math.max(0, Math.min(SIZES.length - 1, v + d)); lsSet(SIZE_KEY, String(n)); return n; });
  const toggleCite = () => setCite((v) => { lsSet(CITE_KEY, v ? '0' : '1'); return !v; });
  const setMode = (p: boolean) => { lsSet(MODE_KEY, p ? 'page' : 'scroll'); setPaged(p); };
  // 考考自己：看答案、自評都立刻存（App 給的 useProgress；沒給就直接寫 localStorage）
  const recallRef = useRef(recall); recallRef.current = recall; // 函式身分要穩定（StoryBody 是 memo，捲動時不重畫）
  const saveRec = useCallback((i: number, r: RecallRec | null) => {
    if (recallRef.current) recallRef.current.save(i, r); else { saveStoryRecall(story.id, i, r); setRecLocal(readStoryRecall(story.id)); }
  }, [story.id]);
  const recRef = useRef(rec); recRef.current = rec;
  const reveal = useCallback((i: number) => saveRec(i, { ...(recRef.current[i]?.s != null ? { s: recRef.current[i]!.s } : {}), t: new Date().toISOString() }), [saveRec]);
  const rate = useCallback((i: number, v: 0 | 1 | 2) => saveRec(i, { s: v, t: new Date().toISOString() }), [saveRec]);
  const toggleSrc = useCallback(() => setSrcOpen((v) => !v), []);

  const left = doc ? Math.max(1, Math.ceil(doc.minutes * (1 - progress))) : 0;
  const all = index.storylines ?? [];
  const withStory = all.filter((x) => x.read);
  const next0 = withStory.length > 1 ? withStory[(withStory.findIndex((x) => x.id === story.id) + 1) % withStory.length] : undefined;
  const next1 = next0 && next0.id !== story.id ? next0 : undefined;
  // 帶 dive 的故事線：優先推薦同專題裡、與本線站點重複最少的一條（避免剛看過的站又重看）
  const next = (() => {
    const dv = story.dive ? (index.dives ?? []).find((d) => d.id === story.dive) : undefined;
    if (!dv) return next1;
    const mine = new Set(story.stops.map((x) => x.id));
    const sibs = (dv.storylines ?? []).map((id) => withStory.find((x) => x.id === id)).filter((x): x is Storyline => !!x && x.id !== story.id);
    if (!sibs.length) return next1;
    const dup = (x: Storyline) => x.stops.reduce((n, st) => n + (mine.has(st.id) ? 1 : 0), 0);
    return sibs.reduce((a, b) => (dup(b) < dup(a) ? b : a));
  })();
  const first = byId.get(story.stops[0].id), last = byId.get(story.stops[story.stops.length - 1].id);
  const secOf = (id: string) => doc?.sections.findIndex((s) => s.cards.includes(id)) ?? -1;

  const pm = useMemo(() => (doc ? placeMatcher(doc) : null), [doc]);
  const hotList = useMemo(() => (hot ? hot.split(',').map(Number) : []), [hot]);
  // 讀到下一節就回到那一節的地點；剛點地名（拉出地圖會讓畫面變矮、節數跳動）的 1.5 秒內不算
  const focusAt = useRef(0);
  useEffect(() => { if (Date.now() - focusAt.current > 1500) setFocus(null); }, [sec]);
  // 地圖晚一點才載入：文字先排好、使用者可以開始讀，空閒時才下載地圖
  useEffect(() => {
    if (!doc?.hasMap) { setMapReady(false); return; }
    const w = window as any;
    const id = w.requestIdleCallback ? w.requestIdleCallback(() => setMapReady(true), { timeout: 1500 }) : window.setTimeout(() => setMapReady(true), 400);
    return () => { if (w.cancelIdleCallback) w.cancelIdleCallback(id); else clearTimeout(id); };
  }, [doc]);
  const sideMap = wide && !paged;
  const onArticleClick = (e: ReactMouseEvent) => {
    const t = (e.target as Element).closest?.('.sr-pl') as HTMLElement | null;
    if (!t) return;
    focusAt.current = Date.now();
    setFocus(Number(t.dataset.p));
    if (!sideMap && !sheet) {
      setSheet(true); setMapReady(true);
      // 地圖從下方拉出後，把剛點的那個字捲回畫面中間，不要被地圖蓋住
      requestAnimationFrame(() => requestAnimationFrame(() => { if (!paged) t.scrollIntoView({ block: 'center' }); }));
    }
  };
  const mapEl = (compact: boolean) => doc?.hasMap && mapReady ? (
    <Suspense fallback={<div className="smap sm-wait"><p className="sm-msg">地圖載入中…</p></div>}>
      <StoryMap doc={doc} byId={byId} sec={sec} hot={hotList} focus={focus} onFocus={setFocus} onSection={(i) => { setSheet(false); jump(i); }} compact={compact} />
    </Suspense>
  ) : null;

  const lastPage = pg.page >= pg.pages - 1;
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  // App 外殼已經有（螢幕報讀用的）h1；閱讀頁是浮在上面的對話框，標題降成 h2，整頁維持只有一個 h1
  const Title = (typeof document !== 'undefined' && document.querySelector('.learn') ? 'h2' : 'h1') as 'h1' | 'h2';
  const article = (
    <article className="sr-page" ref={pageEl} onClick={onArticleClick} style={paged ? { transform: `translate3d(${-pg.page * pg.step}px,0,0)` } : undefined}>
      <div className="sr-head" data-b="">
        <p className="sr-kicker">故事線</p>
        <Title>{story.title}</Title>
        <p className="sr-question">{story.question}</p>
        <p className="sr-meta">
          {doc ? <>約 {doc.minutes} 分鐘・{doc.chars.toLocaleString()} 字・</> : null}{story.stops.length} 站{first && last && <>・{fmtRange(first.time.start, last.time.end)}</>}
        </p>
        {resumed && <p className="sr-resumed" role="status">已回到你上次讀到的地方。<button className="link" onClick={restart}>從頭讀</button></p>}
        {failed && <p className="sr-fail" role="alert">故事載入失敗，請檢查網路後再試一次。<button className="link" onClick={() => { setFailed(false); loadStory(story.id).then(setDoc).catch(() => setFailed(true)); }}>重試</button></p>}
        {!doc && !failed && <p className="muted" role="status">載入故事…</p>}
        {doc && (
          <nav className="sr-route" aria-label="這篇故事會走過的站">
            <b>這篇故事會走過</b>
            <ol>{story.stops.map((x, i) => { const c = byId.get(x.id); if (!c) return null; const at = secOf(x.id); return <li key={x.id}><button onClick={() => at >= 0 && jump(at)} title={`跳到「${doc.sections[at]?.title ?? ''}」`}><i>{i + 1}</i>{c.name}<small>{year(c.time.start)}</small></button></li>; })}</ol>
          </nav>
        )}
      </div>

      {doc && <StoryBody doc={doc} byId={byId} stopNo={stopNo} pm={pm} onOpen={onOpen} rec={rec} reveal={reveal} rate={rate} pics={pics} />}

      {doc && <StoryEnd doc={doc} rec={rec} srcOpen={srcOpen} reveal={reveal} rate={rate} toggleSrc={toggleSrc} onClose={onClose} next={next} onStory={onStory} dive={onDive ? (index.dives ?? []).find((d) => d.id === story.dive) : undefined} onDive={onDive} />}
    </article>
  );
  return createPortal(
    <div className={`sr-overlay sr-size-${SIZES[size]} ${cite ? '' : 'sr-nocite'} ${paged ? 'sr-paged' : 'sr-scroll'} ${sheet && !sideMap ? 'sr-sheet-open' : ''}`} role="dialog" aria-modal="true" aria-label={`故事：${story.title}`} ref={overlay}>
      <header className="sr-bar">
        <button className="sr-close" onClick={onClose} aria-label="關閉故事，回到故事線">✕<span>關閉</span></button>
        <div className="sr-bar-mid" aria-live="off">
          <span className="sr-bar-title">{story.title}</span>
          {doc && <span className="sr-bar-meta">{done ? '讀完了' : `第 ${sec + 1}／${doc.sections.length} 節・還剩約 ${left} 分鐘`}</span>}
        </div>
        <div className="sr-tools">
          {doc && <button className={`sr-tool ${menu === 'toc' ? 'on' : ''}`} onClick={() => setMenu((v) => (v === 'toc' ? '' : 'toc'))} aria-expanded={menu === 'toc'} aria-controls="sr-toc" title="目錄">☰<span>目錄</span></button>}
          <button className={`sr-tool ${menu === 'view' ? 'on' : ''}`} onClick={() => setMenu((v) => (v === 'view' ? '' : 'view'))} aria-expanded={menu === 'view'} aria-controls="sr-view-menu" title="顯示設定：下拉或翻頁、字級、外觀（淺色／深色）、出處">Aa<span>顯示</span></button>
        </div>
        <div className="sr-progress" role="progressbar" aria-label="閱讀進度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}><i style={{ transform: `scaleX(${progress})` }} /></div>
        {menu === 'toc' && doc && (
          <nav className="sr-pop sr-toc" id="sr-toc" aria-label="目錄">
            <ol>{doc.sections.map((s, i) => <li key={i}><button className={i === sec ? 'here' : ''} onClick={() => jump(i)}>{s.title}</button></li>)}</ol>
            <button className="sr-toc-end" onClick={() => jumpTo(pageEl.current?.querySelector('.sr-end'))}>考考自己・記住這幾件事</button>
          </nav>
        )}
        {menu === 'view' && (
          <div className="sr-pop sr-view-menu" id="sr-view-menu" role="group" aria-label="顯示設定">
            <div className="sr-opt"><span>閱讀方式</span>
              <div className="sr-seg" role="group" aria-label="閱讀方式">
                <button className={!paged ? 'on' : ''} aria-pressed={!paged} onClick={() => setMode(false)}>下拉</button>
                <button className={paged ? 'on' : ''} aria-pressed={paged} onClick={() => setMode(true)}>翻頁</button>
              </div>
            </div>
            <div className="sr-opt"><span>字級<small>{SIZE_NAME[size]}</small></span>
              <div className="sr-seg">
                <button onClick={() => bump(-1)} disabled={size === 0} aria-label="字小一點">A−</button>
                <button onClick={() => bump(1)} disabled={size === SIZES.length - 1} aria-label="字大一點">A＋</button>
              </div>
            </div>
            <div className="sr-opt"><span id="sr-theme-h">外觀</span>
              <div className="sr-seg" role="radiogroup" aria-labelledby="sr-theme-h">
                {(['auto', 'light', 'dark'] as ThemePref[]).map((v) => <button key={v} role="radio" aria-checked={themePref === v} className={themePref === v ? 'on' : ''} onClick={() => setThemePref(v)}>{THEME_LABEL[v]}</button>)}
              </div>
            </div>
            <div className="sr-opt"><span>出處小數字</span>
              <div className="sr-seg">
                <button className={cite ? 'on' : ''} aria-pressed={cite} aria-label="顯示出處的小數字" onClick={() => { if (!cite) toggleCite(); }}>顯示</button>
                <button className={!cite ? 'on' : ''} aria-pressed={!cite} aria-label="隱藏出處的小數字" onClick={() => { if (cite) toggleCite(); }}>隱藏</button>
              </div>
            </div>
            <p className="sr-opt-tip">{paged ? '翻頁：按 → 或空白鍵、滾滑鼠、點「下一頁」；手機可以左右滑或點畫面右側。' : '下拉：像一般網頁一樣往下滑；寬螢幕右邊有大標，點一下就跳到那一節。'}</p>
          </div>
        )}
      </header>

      <div className="sr-view" ref={view} tabIndex={-1} onClick={() => menu && setMenu('')}>
        {paged ? article : (
          <div className="sr-wrap">
            {article}
            {doc && (
              sideMap && doc.hasMap ? (
                // 右欄整欄是地圖；大標縮成地圖下方一排編號（目前那節的標題寫在編號上面）
                <aside className="sr-side has-map" aria-label="故事地圖與各節">
                  <div className="sr-side-map">{mapEl(true) ?? <div className="smap sm-wait"><p className="sm-msg">地圖載入中…</p></div>}</div>
                  <nav className="sr-strip" aria-label="這篇故事的各節">
                    <p className="sr-strip-now">{done ? <><span>讀完了</span>考考自己・記住這幾件事</> : <><span>第 {sec + 1}／{doc.sections.length} 節</span>{doc.sections[sec]?.title}<small className="sr-strip-left">・還剩約 {left} 分鐘</small></>}</p>
                    <ol>
                      {doc.sections.map((x, i) => (
                        <li key={i}><button className={`${i === sec && !done ? 'here' : ''} ${i < sec || done ? 'past' : ''}`} aria-current={i === sec && !done ? 'true' : undefined} onClick={() => jump(i)} title={`第 ${i + 1} 節：${x.title}`} aria-label={`第 ${i + 1} 節：${x.title}`}>{i + 1}</button></li>
                      ))}
                      <li><button className={`end ${done ? 'here' : ''}`} onClick={() => jumpTo(pageEl.current?.querySelector('.sr-end'))} title="考考自己・記住這幾件事">考考自己</button></li>
                    </ol>
                  </nav>
                </aside>
              ) : (
              <aside className="sr-side" aria-label="這篇故事的大標">
                <p className="sr-side-left">{done ? '讀完了' : `還剩約 ${left} 分鐘`}</p>
                <h2 className="sr-side-h">這篇故事</h2>
                <ol>
                  {doc.sections.map((x, i) => (
                    <li key={i}><button className={`${i === sec && !done ? 'here' : ''} ${i < sec || done ? 'past' : ''}`} aria-current={i === sec && !done ? 'true' : undefined} onClick={() => jump(i)}><span className="sr-side-n" aria-hidden>{i + 1}</span><span>{x.title}</span></button></li>
                  ))}
                  <li><button className={`end ${done ? 'here' : ''}`} aria-current={done ? 'true' : undefined} onClick={() => jumpTo(pageEl.current?.querySelector('.sr-end'))}><span className="sr-side-n" aria-hidden>考</span><span>考考自己・記住這幾件事</span></button></li>
                </ol>
              </aside>
              )
            )}
          </div>
        )}
      </div>

      {doc?.hasMap && !sideMap && (sheet
        ? <section className="sr-sheet" aria-label="故事地圖">
            <button className="sr-sheet-x" onClick={() => setSheet(false)} aria-label="收起地圖">收起地圖 ▾</button>
            {mapEl(false)}
          </section>
        : <button className={`sr-mapbtn ${paged ? 'paged' : ''}`} onClick={() => { setSheet(true); setMapReady(true); }} aria-label="打開故事地圖">🗺<span>地圖</span></button>)}

      {paged && doc && (
        <footer className="sr-pager">
          <button className="sr-turn" onClick={() => turn(-1)} disabled={pg.page === 0} aria-label="上一頁">‹<span>上一頁</span></button>
          <span className="sr-pageno" aria-live="polite">第 {pg.page + 1}／{pg.pages} 頁{hint && pg.page === 0 && <small>{coarse ? '左右滑，或點畫面右側翻頁' : '按 → 或空白鍵翻頁'}</small>}</span>
          <button className="sr-turn next" onClick={() => turn(1)} disabled={lastPage} aria-label="下一頁"><span>下一頁</span>›</button>
        </footer>
      )}
    </div>,
    document.body,
  );
}
