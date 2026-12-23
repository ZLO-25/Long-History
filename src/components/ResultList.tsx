// 依年代排列的全部卡片（手機版的「垂直時間軸」）。搜尋結果在 SearchResults.tsx
import type { Card } from '../types';
import { activeAt, fmtYear, yr, DEEP_YEAR, TYPE_COLOR, whyLine } from '../lib/format';
import { intent } from '../lib/detail';

export function ResultList({ cards, year, onOpen }: { cards: Card[]; year: number; onOpen: (id: string) => void }) {
  // 依世紀分組
  const sorted = [...cards].sort((a, b) => a.time.start - b.time.start);
  const groups = new Map<string, Card[]>();
  for (const c of sorted) {
    // 一萬年以前不分世紀，合成一組
    const cent = c.time.start < DEEP_YEAR ? '史前（一萬年前以前）' : c.time.start < 0 ? `西元前 ${Math.ceil(-c.time.start / 100)} 世紀` : `西元 ${Math.ceil(c.time.start / 100)} 世紀`;
    groups.set(cent, [...(groups.get(cent) ?? []), c]);
  }
  return (
    <div className="results vlist">
      <p className="muted small">共 {cards.length} 張卡，依年代排列。亮色表示在目前年代（{yr(year)}）正在發生或已存在。</p>
      {[...groups].map(([g, list]) => (
        <div key={g} className="vgroup">
          <h4>{g}</h4>
          {list.map((c) => (
            <button key={c.id} className={`result compact ${activeAt(c, year) ? 'active' : ''}`} onClick={() => onOpen(c.id)} {...intent('card', c.id)}>
              <span className="dot" style={{ background: TYPE_COLOR[c.type] }} />
              <span className="r-time">{c.time.start < DEEP_YEAR && '約 '}{fmtYear(c.time.start)}</span>
              <span className="r-name">{c.name}<small className="muted r-why">{whyLine(c)}</small></span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
