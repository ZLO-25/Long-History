// 「更多工具」進來、還沒選哪一條／哪一個時的清單
import type { Index } from '../types';
import { fmtRange } from '../lib/format';
import { AsOf } from '../components/TodayPanel';

export function ChainList({ index, onChain }: { index: Index; onChain: (id: string) => void }) {
  return (
    <div className="results">
      <h2>物資鏈</h2>
      <p className="muted">挑一條，在地圖上看一樣東西從產地走到哪裡。</p>
      {[...index.chains, ...index.today.chains].map((c) => (
        <button key={c.id} className="result" onClick={() => onChain(c.id)}>
          <span className="r-type">{c.today ? '◆ 今日' : '物資鏈'}</span><span className="r-name">{c.name}</span>
          <span className="r-time">{c.today ? `資料截至 ${c.data_as_of}` : fmtRange(c.start, c.end)}</span>
        </button>
      ))}
    </div>
  );
}

export function TodayList({ index, onToday }: { index: Index; onToday: (id: string) => void }) {
  return (
    <div className="results">
      <h2>今日對照</h2>
      <p className="muted">今天的咽喉要道，對照歷史上結構相似的事。挑一個看。</p>
      {index.today.chokepoints.map((p) => (
        <button key={p.id} className="result today" onClick={() => onToday(p.id)}>
          <span className="r-type">◆ 今日咽喉</span><span className="r-name">{p.name}</span><span className="r-time"><AsOf date={p.data_as_of} stale={p.stale} /></span>
        </button>
      ))}
    </div>
  );
}
