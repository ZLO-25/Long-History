// 清單頁（延後載入）：上課的分段、我的、關於、XX史清單、全部的課、課綱對照；以及課封面上的年級與課綱小欄（UnitMeta）。
// 這些頁都只用 home.json 就有的欄位（史的 h.n、課的 level／curriculum），不必等卡片資料；課綱條目文字另抓 data/curriculum.json（lib/curriculum.ts）。
import { useMemo, useState } from 'react';
import type { History, Index, Storyline, Unit } from '../types';
import type { Progress } from './progress';
import { LevelTag, MysteryList } from './MysteryList';
import { hasLevels, levelMatch, mustMin, unitsOf, type LevelPick } from './util';
import { useCurriculum } from '../lib/curriculum';
import { LLink } from './nav';
import { homeReview } from './review';
import './home-extra.css';
import './review.css';

const GROUPS: [string, (h: History) => boolean][] = [
  ['臺灣', (h) => h.track === '臺灣'], ['東亞', (h) => h.track === '東亞'], ['世界', (h) => h.track === '世界' || h.track === '全部'], ['跨地區主題', (h) => h.track === '專題'],
];
const REGIONS: [string, string][] = [['all', '全部地區'], ['臺灣', '臺灣'], ['東亞', '東亞'], ['世界', '世界'], ['專題', '跨地區主題']];
const LEVEL_TABS: [LevelPick, string][] = [['all', '全部'], ['國中', '國中'], ['高中', '高中']];

/** 「上課」頁的三個分段 */
export function LessonTabs({ view, onTab }: { view: string; onTab: (k: 'lessons' | 'dives' | 'histories') => void }) {
  return (
    <div className="seg lesson-tabs" role="tablist" aria-label="上課">
      {([['lessons', '全部的課'], ['dives', '深入專題'], ['histories', '依地區與主題']] as const).map(([k, l]) =>
        <button key={k} role="tab" aria-selected={view === k} className={view === k ? 'on' : ''} onClick={() => view !== k && onTab(k)}>{l}</button>)}
    </div>
  );
}

/** 「我的」：複習、紀錄、地圖、段考、老師檢視的入口 */
export function MePage({ index, p, onGo }: { index: Index; p: Progress; onGo: (k: 'review' | 'record' | 'mymap' | 'exam' | 'teacher') => void }) {
  const rv = homeReview(p);
  const done = index.units.filter((u) => p.units[u.id]?.done).length;
  const cards = Object.keys(p.cards).length;
  const rows: [Parameters<typeof onGo>[0], string, string][] = [
    ['review', '🔁 今天的複習', rv.due > 0 ? `${rv.due} 題等著你，大約 3 分鐘` : rv.legacy > 0 ? `有 ${rv.legacy} 課該複習了` : '今天沒有要複習的'],
    ['record', '📒 學習紀錄', done ? `走完 ${done}／${index.units.length} 課；看作答與匯出` : '做過的課、寫過的回答都在這裡'],
    ['mymap', '🗺 我的歷史地圖', cards ? `你看過 ${cards} 張卡` : '看過的卡片會在地圖上亮起來'],
    ['exam', '📝 段考複習', '勾幾課，只出題'],
    ['teacher', '👩‍🏫 老師檢視', '貼上學生的分享碼，一次看全班'],
  ];
  return (
    <div className="lists-page">
      <h2>我的</h2>
      <p className="muted">學習紀錄只存在這台裝置的瀏覽器裡，不會上傳。</p>
      <div className="me-grid">
        {rows.map(([k, l, d]) => <button key={k} className="htile" onClick={() => onGo(k)}><b>{l}</b><span>{d}</span></button>)}
      </div>
    </div>
  );
}

/** 「？／關於這個網站」：為什麼要學歷史、目前講得深的和還沒有的 */
export function AboutPage({ index, onCurriculum }: { index: Index; onCurriculum?: () => void }) {
  return (
    <div className="lists-page about-page">
      <h2>關於這個網站</h2>
      <p>「歷史長河」把歷史放在地圖和時間軸上，給國中、高中生自己探索。每一課從一個問題開始，卡片上寫得到哪裡查證。</p>
      <details className="method-box" open>
        <summary>📜 為什麼要學歷史？這裡的課怎麼帶你讀</summary>
        <ol className="steps3">
          <li><b>先有問題</b><span>每一課從一個謎題（開頭的那個問題）開始。不是先背年代，而是先好奇「為什麼會這樣」。</span></li>
          <li><b>把自己放進去</b><span>做決定的那一步，先別看選項，寫下「如果我是他，只知道這些，我會怎麼做」。</span></li>
          <li><b>看成敗，也看代價</b><span>再看他實際怎麼做、後來怎樣、代價由誰付。盛的時候找衰的種子，衰的時候找轉機。</span></li>
          <li><b>回到自己</b><span>最後問：這段經驗，對我自己的選擇有什麼用？沒有標準答案。</span></li>
        </ol>
        <p className="muted small">這四步參考臺大歷史系呂世浩老師公開談過的讀史方法：「古人的歷史是拿來用的」（<a href="http://tedxtaipei.com/talks/2014-shih-hao-lu/" target="_blank" rel="noreferrer">TEDxTaipei 演講介紹</a>）；讀史要「觀史如身在其中……必掩卷自思，使我遇此等事，當作何處之」（他引宋代呂祖謙，<a href="https://www.5070.com.tw/i5070/userfiles/evtrpt/3cp/201406112.pdf" target="_blank" rel="noreferrer">〈《史記》中的智慧〉文稿</a>）；他也提醒思辨根本沒有「標準答案」，「不要把老師的答案當成是『標準答案』」（<a href="https://www.coursera.org/learn/qin-shi-huang" target="_blank" rel="noreferrer">Coursera 秦始皇課程介紹</a>）。把這些話整理成四個步驟，是本站自己的設計，不代表呂老師本人的課程安排。</p>
      </details>
      {index.coverage && (
        <section className="coverage">
          <h3>{index.coverage.title}</h3>
          <p className="muted small">目前共 {index.coverage.totals.units} 課、{index.coverage.totals.cards} 張學習卡、{index.coverage.totals.dives} 個深入專題、{index.coverage.totals.storylines} 條故事線。</p>
          <p><b>講得比較深：</b>{index.coverage.deep.map((d) => `${d.label}（${d.units} 課、${d.cards} 張卡${d.dives ? `、${d.dives} 個深入專題` : ''}）`).join('、')}。</p>
          <p><b>還沒有或很少（正在補）：</b>{index.coverage.gaps.map((g) => `${g.label}（${g.units ? `${g.units} 課` : '沒有課'}、${g.cards} 張卡）`).join('、')}。</p>
        <p className="muted small">{index.coverage.note}{onCurriculum && <> 想知道哪些課綱條目已經有對應的課？<button className="link" onClick={onCurriculum}>看課綱對照 →</button></>}</p>
        <p className="muted small">老師想派作業？每一課封面可以印學習單，學生做完可以產生分享碼。<LLink className="link" q={{ view: 'teacher' }}>👩‍🏫 老師檢視 →</LLink></p>
        </section>
      )}
    </div>
  );
}

/** 依地區與主題：所有「XX史」。沒有任何課的排到最後 */
export function HistoriesPage({ index, p, onHistory }: { index: Index; p: Progress; onHistory: (id: string) => void }) {
  const info = (h: History) => ({ h, us: unitsOf(index, h), n: h.n ?? 0 });
  const all = index.histories.map(info);
  const tile = ({ h, us, n }: ReturnType<typeof info>) => {
    const done = us.filter((u) => p.units[u.id]?.done).length;
    return (
      <button key={h.id} className={`htile ${us.length === 0 ? 'empty' : ''}`} onClick={() => onHistory(h.id)}>
        <b>{h.name}</b><span>{h.blurb}</span>
        <small>{us.length === 0 ? (n > 0 ? '還沒有課，只有卡片' : '還沒有課，內容還在補') : `${us.length} 課・${n} 張卡${done ? `・完成 ${done}` : ''}`}</small>
      </button>
    );
  };
  const empty = all.filter((x) => x.us.length === 0);
  return (
    <div className="lists-page">
      <h2>依地區與主題</h2>
      <p className="muted">同一件事常常同時屬於好幾個「XX史」，例如荷蘭人到臺灣，是臺灣史，也是歐洲擴張史和錢的歷史。挑一個你有興趣的看。</p>
      {GROUPS.map(([g, f]) => {
        const hs = all.filter((x) => f(x.h) && x.us.length > 0);
        return hs.length ? <div key={g} className="hgroup"><h3>{g}</h3><div className="htiles">{hs.map(tile)}</div></div> : null;
      })}
      {empty.length > 0 && <div className="hgroup"><h3>還沒有課，只有卡片</h3><div className="htiles">{empty.map(tile)}</div></div>}
      <details className="about-cat"><summary>為什麼要分成「XX史」？這樣分對嗎？</summary>
        <p>分類是人為的。同一件事常常同時屬於好幾個史：例如荷蘭人到臺灣，是臺灣史，也是歐洲擴張史和錢的歷史。從不同的史看，重點會不一樣，所以卡片上會寫「也可以從某某史的角度看」。</p>
        <p>時間軸分成「臺灣／東亞／世界」三條，也只是為了方便閱讀，不代表它們彼此無關。</p>
      </details>
    </div>
  );
}

/** 看全部 N 課：可依地區、年級篩選 */
export function LessonsPage({ index, p, onUnit, onCurriculum, onExam }: { index: Index; p: Progress; onUnit: (id: string) => void; onCurriculum?: () => void; onExam?: () => void }) {
  const [region, setRegion] = useState('all');
  const [lv, setLv] = useState<LevelPick>('all');
  const any = hasLevels(index.units);
  const tracks = (u: Unit) => new Set(u.histories.map((x) => index.histories.find((h) => h.id === x || h.name === x)?.track === '全部' ? '世界' : index.histories.find((h) => h.id === x || h.name === x)?.track));
  const list = useMemo(() => index.units.filter((u) => (region === 'all' || tracks(u).has(region as History['track'])) && levelMatch(u, lv, any)), [index.units, region, lv]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="lists-page">
      <h2>全部 {index.units.length} 課</h2>
      <p className="muted">每一課從一個問題開始，必讀約 {Math.min(...index.units.map(mustMin))}–{Math.max(...index.units.map(mustMin))} 分鐘。{onCurriculum && <button className="link" onClick={onCurriculum}>想對照課綱？看課綱對照 →</button>}</p>
      {onExam && <p><button className="btn" onClick={onExam}>📝 段考複習</button> <span className="muted small">勾幾課，只出題，不用讀卡片</span></p>}
      <div className="filter-row"><span className="muted small">地區</span>
        <div className="seg" role="group" aria-label="地區">{REGIONS.map(([k, l]) => <button key={k} className={region === k ? 'on' : ''} aria-pressed={region === k} onClick={() => setRegion(k)}>{l}</button>)}</div></div>
      <div className="filter-row"><span className="muted small">年級</span>
        <div className="seg" role="group" aria-label="年級">{LEVEL_TABS.map(([k, l]) => <button key={k} className={lv === k ? 'on' : ''} aria-pressed={lv === k} onClick={() => setLv(k)}>{l}</button>)}</div></div>
      {lv !== 'all' && !any && <p className="muted small">年級標示還在整理，先顯示全部。</p>}
      <p className="muted small" aria-live="polite">{list.length} 課</p>
      {list.length ? <MysteryList units={list} p={p} onUnit={onUnit} grid /> : <p className="muted">這個組合還沒有課。換一個地區或年級試試。</p>}
    </div>
  );
}

type Linked = { kind: 'unit' | 'story'; id: string; title: string; level?: string };

/** 課綱對照：依國中／高中、主題分組列出每個條目，底下列對應的課與故事 */
export function CurriculumPage({ index, onUnit, onStory }: { index: Index; onUnit: (id: string) => void; onStory?: (id: string) => void }) {
  const { items, failed } = useCurriculum();
  const byCode = useMemo(() => {
    const m = new Map<string, Linked[]>();
    const add = (code: string, x: Linked) => m.set(code, [...(m.get(code) ?? []), x]);
    index.units.forEach((u) => (u.curriculum ?? []).forEach((c) => add(c, { kind: 'unit', id: u.id, title: u.mystery, level: u.level })));
    (index.storylines ?? []).forEach((s: Storyline) => (s.curriculum ?? []).forEach((c) => add(c, { kind: 'story', id: s.id, title: s.title, level: s.level })));
    return m;
  }, [index.units, index.storylines]);
  return (
    <div className="lists-page curriculum-page">
      <h2>課綱對照</h2>
      <p className="muted">這一頁把十二年國教歷史課綱的學習內容條目，對到這個網站裡可以讀的課和故事。沒有對應內容的條目標「還沒有」，表示這個網站還沒講到，請以課本和老師為準。</p>
      {!items && !failed && <p className="muted">載入中…</p>}
      {failed && <p className="muted">課綱條目沒載入成功，請稍後再試。</p>}
      {items && items.length === 0 && <p className="muted cur-wip">整理中：課綱條目還在整理，整理好之後這裡會依國中、高中與主題列出每個條目，以及可以對照的課和故事。</p>}
      {items && items.length > 0 && (['國中', '高中'] as const).map((stage) => {
        const its = items.filter((x) => x.stage === stage);
        if (!its.length) return null;
        const themes = [...new Set(its.map((x) => x.theme))];
        return (
          <section key={stage} className="cur-stage">
            <h3>{stage}</h3>
            {themes.map((th) => (
              <div key={th} className="cur-theme">
                <h4>{th}</h4>
                {its.filter((x) => x.theme === th).map((it) => {
                  const ls = byCode.get(it.code) ?? [];
                  return (
                    <div key={it.code} className={`cur-item ${ls.length ? '' : 'none'}`}>
                      <p><span className="code">{it.code}</span> {it.text}</p>
                      {ls.length ? (
                        <ul>{ls.map((l) => <li key={l.kind + l.id}><button className="link" onClick={() => (l.kind === 'unit' ? onUnit(l.id) : onStory?.(l.id))}>{l.kind === 'unit' ? '課' : '故事'}：{l.title}</button>{l.level && <> <LevelTag level={l.level} /></>}</li>)}</ul>
                      ) : <p className="muted small">還沒有</p>}
                    </div>
                  );
                })}
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}

/** 課封面上方的小欄：年級小標＋可收合的「對應課綱」（代碼＋條目文字）。沒有 level 也沒有 curriculum 就什麼都不畫 */
export function UnitMeta({ unit }: { unit: Pick<Unit, 'level' | 'curriculum'> }) {
  const codes = unit.curriculum ?? [];
  const { items } = useCurriculum(codes.length > 0);
  if (!unit.level && !codes.length) return null;
  return (
    <div className="unit-meta">
      {unit.level && <p className="small"><LevelTag level={unit.level} /></p>}
      {codes.length > 0 && (
        <details className="unit-curriculum">
          <summary>對應課綱（{codes.length} 條）</summary>
          <ul>{codes.map((c) => <li key={c}><span className="code">{c}</span> {items?.find((x) => x.code === c)?.text ?? (items ? '' : '…')}</li>)}</ul>
        </details>
      )}
    </div>
  );
}
