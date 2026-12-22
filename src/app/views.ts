// 整個網站只有一套畫面種類和一套網址參數。舊網址（?mode=learn…、?mode=research…）全部照開；mode 只讀不寫。
import type { ExtraView } from '../learn/Extra';

export type View =
  | { kind: 'home' } | { kind: 'history' } | { kind: 'unit'; id: string } | { kind: 'card'; id: string; section?: string }
  | { kind: 'mymap' } | { kind: 'record' } | { kind: 'sim'; id: string }
  | { kind: 'topic'; name: string } | { kind: 'topics' } | { kind: 'story'; id: string } | { kind: 'stories' }
  | { kind: 'dive'; id: string } | { kind: 'dives' } | { kind: 'peoples'; id: string }
  | ExtraView // 學習單／匯出作答／老師檢視／複習（Extra.tsx，延後載入）
  | { kind: 'histories' } | { kind: 'lessons' } | { kind: 'curriculum' } | { kind: 'me' } | { kind: 'about' }
  // 地圖與時間軸上的工具面板。id 是空字串＝清單
  | { kind: 'place'; key: string } | { kind: 'route'; id: string } | { kind: 'match'; tags: string[] } | { kind: 'chain'; id: string }
  | { kind: 'econ'; series: string; point: number } | { kind: 'today'; id: string }
  // 手機：蓋在目前畫面上的全螢幕地圖、時間軸（有自己的瀏覽紀錄，返回鍵回到原處）
  | { kind: 'map' } | { kind: 'timeline' };

/** 版面：home＝地圖＋右欄＋時間軸；split＝左內容右地圖；page＝整頁內容，沒有地圖和時間軸 */
export const layoutOf = (k: View['kind']) => k === 'home' ? 'home'
  : ['unit', 'card', 'story', 'dive', 'topic', 'place', 'route', 'chain', 'econ', 'today', 'peoples', 'match', 'history'].includes(k) ? 'split' : 'page';

/** 主選單四項，各包含哪些畫面（用來標示目前在哪裡） */
export const sectionOf = (k: View['kind']): 'home' | 'lessons' | 'stories' | 'me' | null =>
  k === 'home' ? 'home' : ['lessons', 'dives', 'histories', 'curriculum'].includes(k) ? 'lessons' : k === 'stories' ? 'stories'
    : ['me', 'review', 'record', 'mymap', 'exam', 'teacher'].includes(k) ? 'me' : null;

export function initialView(q: URLSearchParams): View {
  const g = (k: string) => q.get(k);
  switch (g('view')) {
    case 'teacher': return { kind: 'teacher' };
    case 'review': return { kind: 'review' };
    case 'exam': return { kind: 'exam', units: (g('units') ?? '').split(',').map((x) => x.trim()).filter(Boolean) };
    case 'export': if (g('unit')) return { kind: 'export', id: g('unit')! };
  }
  if (g('unit') && (g('print') === 'sheet' || g('print') === 'key')) return { kind: 'sheet', id: g('unit')!, key: g('print') === 'key' };
  if (g('peoples')) return { kind: 'peoples', id: g('peoples')! };
  if (g('unit')) return { kind: 'unit', id: g('unit')! };
  if (g('chain')) return { kind: 'chain', id: g('chain')! };
  if (g('tag')) return { kind: 'match', tags: [g('tag')!] };
  if (g('place')) return { kind: 'place', key: g('place')! };
  if (g('route')) return { kind: 'route', id: g('route')! };
  if (g('card')) return { kind: 'card', id: g('card')! };
  if (g('sim')) return { kind: 'sim', id: g('sim')! };
  if (g('topic')) return { kind: 'topic', name: g('topic')! };
  if (g('story')) return { kind: 'story', id: g('story')! };
  if (g('dive')) return { kind: 'dive', id: g('dive')! };
  if (g('today') && g('today') !== '1') return { kind: 'today', id: g('today')! }; // ?today=1 是「首頁並打開今日對照層」
  if (g('econ')) return { kind: 'econ', series: g('econ')!, point: Number(g('point')) || 0 };
  const v = g('view');
  if (v === 'stories' || v === 'dives' || v === 'topics' || v === 'histories' || v === 'lessons' || v === 'curriculum' || v === 'mymap' || v === 'record' || v === 'me' || v === 'about') return { kind: v };
  if (v === 'match') return { kind: 'match', tags: [] };
  if (v === 'chains') return { kind: 'chain', id: '' };
  if (v === 'today') return { kind: 'today', id: '' };
  if (g('history')) return { kind: 'history' };
  return { kind: 'home' };
}

/** 一開始的畫面堆疊：首頁打底，直接連進來按「← 返回」就回首頁 */
export function initialStack(q: URLSearchParams): View[] {
  const v = initialView(q);
  if (v.kind === 'home') return [v];
  return [{ kind: 'home' }, ...(v.kind === 'sheet' || v.kind === 'export' ? [{ kind: 'unit', id: v.id } as View] : []), v];
}

/** 目前畫面寫進網址的參數（不含 history、step、q、year，那些由 App 加） */
export function viewParams(view: View): Record<string, string> {
  switch (view.kind) {
    case 'unit': return { unit: view.id };
    case 'sheet': return { unit: view.id, print: view.key ? 'key' : 'sheet' };
    case 'export': return { view: 'export', unit: view.id };
    case 'exam': return { view: 'exam', ...(view.units.length ? { units: view.units.join(',') } : {}) };
    case 'card': return { card: view.id };
    case 'sim': return { sim: view.id };
    case 'topic': return { topic: view.name };
    case 'story': return { story: view.id };
    case 'dive': return { dive: view.id };
    case 'peoples': return { peoples: view.id };
    case 'place': return { place: view.key };
    case 'route': return { route: view.id };
    case 'match': return view.tags.length === 1 ? { tag: view.tags[0] } : { view: 'match' };
    case 'chain': return view.id ? { chain: view.id } : { view: 'chains' };
    case 'today': return view.id ? { today: view.id } : { view: 'today' };
    case 'econ': return { econ: view.series, ...(view.point ? { point: String(view.point) } : {}) };
    case 'home': case 'history': case 'map': case 'timeline': return {};
    default: return { view: view.kind };
  }
}

export const VIEW_TITLE: Record<View['kind'], string> = {
  home: '地圖時間軸', history: '史', unit: '課', card: '卡片', mymap: '我的歷史地圖', record: '我的學習紀錄', sim: '模擬', topic: '主題路徑', topics: '#標籤',
  story: '故事線', stories: '故事線', dive: '深入專題', dives: '深入專題', peoples: '人群', sheet: '學習單', export: '匯出作答', teacher: '老師檢視', review: '今天的複習', exam: '段考複習',
  histories: '依地區與主題', lessons: '全部的課', curriculum: '課綱對照', me: '我的', about: '關於這個網站',
  place: '地點', route: '路線', match: '找相似的歷史', chain: '物資鏈', econ: '經濟曲線', today: '今日對照', map: '地圖', timeline: '時間軸',
};
