// 共用的搜尋結果（兩個模式都用）：課 → 故事與專題 → 卡片 → 標籤路徑，顯示命中原因與高亮。比對在 src/lib/search.ts searchAll
import { Fragment, type ReactNode } from 'react';
import type { Unit } from '../types';
import type { AllHits, Hit } from '../lib/search';
import { fmtRange, fmtYear, TYPE_ICON, TYPE_VAR } from '../lib/format';
import { intent } from '../lib/detail';

/** 把 text 裡的搜尋詞標起來 */
function mark(text: string, terms: string[]): ReactNode {
  const ts = terms.filter(Boolean).sort((a, b) => b.length - a.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!ts.length) return text;
  return text.split(new RegExp(`(${ts.join('|')})`, 'gi')).map((s, i) => (i % 2 ? <mark key={i}>{s}</mark> : s));
}

/** 命中原因：同一個欄位命中好幾個值（例：三個別名）併成一行 */
function Reasons({ hit, terms }: { hit: Hit; terms: string[] }) {
  const groups = hit.highlights.reduce<Record<string, string[]>>((m, x) => { const k = x.field + (x.via ? `（${x.via}）` : ''); if (!(m[k] ??= []).includes(x.value)) m[k].push(x.value); return m; }, {});
  return (
    <span className="r-hl">
      {Object.entries(groups).map(([k, vs]) => <span key={k} className="hl">{k}：{vs.slice(0, 3).map((v, i) => <Fragment key={v}>{i > 0 && '、'}{mark(v, terms)}</Fragment>)}{vs.length > 3 && `…等 ${vs.length} 個`}</span>)}
    </span>
  );
}

interface Props {
  query: string; result: AllHits;
  /** 什麼都找不到時推薦的課 */
  suggest: Unit[];
  onUnit: (id: string) => void; onStory: (id: string) => void; onDive: (id: string) => void; onCard: (id: string) => void; onTopic: (name: string) => void;
}

export function SearchResults({ query, result: r, suggest, onUnit, onStory, onDive, onCard, onTopic }: Props) {
  const q = query.trim();
  const unitBtn = (u: Unit) => (
    <button key={u.id} className="mystery" onClick={() => onUnit(u.id)}><span className="q">❓ {mark(u.mystery, r.terms)}</span><span className="meta">{mark(u.title, r.terms)}</span></button>
  );
  const none = !r.units.length && !r.paths.length && !r.cards.length && !r.topics.length;
  return (
    <div className="lsearch">
      <h2>搜尋「{q}」</h2>
      {(r.converted !== q || r.year !== null) && <p className="muted small">{r.converted !== q && <>已轉為繁體「{r.converted}」</>}{r.year !== null && <>年份搜尋：{fmtYear(r.year)} 年</>}</p>}
      {r.units.length > 0 && <section className="sg-units"><h3>課</h3>{r.units.map(unitBtn)}</section>}
      {r.paths.length > 0 && <section className="sg-paths"><h3>故事與專題</h3>{r.paths.map((x) => (
        <button key={x.id} className="mystery" onClick={() => (x.kind === 'story' ? onStory : onDive)(x.id)}>
          <span className="q">{mark(x.title, r.terms)}</span><span className="meta">{x.kind === 'story' ? '故事線' : '深入專題'}・{mark(x.question, r.terms)}</span></button>))}</section>}
      {r.cards.length > 0 && <section className="sg-cards"><h3>卡片<small>（{r.cards.length} 張）</small></h3>
        {r.cards.map((h, k) => <Fragment key={h.card.id}>
          {!h.exact && (k === 0 || r.cards[k - 1].exact) && <h3 className="suggest-h maybe-h">可能相關<small>（沒有直接寫到你打的字，是拼音或字形相近）</small></h3>}
          <button className={`lresult ${h.exact ? '' : 'maybe'}`} onClick={() => onCard(h.card.id)} {...intent('card', h.card.id)}>
            <span style={{ color: TYPE_VAR[h.card.type] }} title={h.card.typeLabel}>{TYPE_ICON[h.card.type]}</span>
            <span className="nm">{mark(h.card.name, r.terms)}</span>
            <span className="yr">{fmtRange(h.card.time.start, h.card.time.end)}</span>
            <span className="why">{mark((h.card.learn?.why_care ?? h.card.summary_line).replace(/\[s\d+\]/g, ''), r.terms)}</span>
            <Reasons hit={h} terms={r.terms} />
          </button></Fragment>)}
      </section>}
      {r.topics.length > 0 && <section className="sg-topics"><h3>標籤路徑</h3><div className="topic-suggest">{r.topics.map((t) => <button key={t.name} className="chip topic big" onClick={() => onTopic(t.name)}>#{t.name}<small>{t.n}</small></button>)}</div></section>}
      {none && <>
        <p className="muted">找不到「{q}」。換個說法試試：別名、今日地名、場域（如「港口」）或年份（如「前431」「1492」）。也可以試試下面的推薦課。</p>
        <h3 className="suggest-h">推薦課</h3>
        {suggest.map(unitBtn)}
      </>}
    </div>
  );
}
