// 流程圖示（docs/unify-2026-12-plan.md「五」）：抽象主題用「一件事怎麼一步步造成下一件事」畫出來，內容只取自卡片已有的事實。
// 窄畫面直排、寬畫面（4 個節點以內）橫排；畫面上的方塊和箭頭對螢幕報讀隱藏，另給一份照順序唸得通的清單。
import type { Diagram, Source } from '../types';
import { SourceList } from '../learn/LearnText';
import './flow.css';

export function FlowDiagram({ d, sources }: { d: Diagram; sources: Source[] }) {
  const label = new Map(d.nodes.map((n) => [n.id, n.label]));
  const next = (i: number) => (i + 1 < d.nodes.length ? d.edges.find((e) => e.from === d.nodes[i].id && e.to === d.nodes[i + 1].id) : undefined);
  // 不是「接到下一格」的箭頭（分岔、繞回）另外用一行字寫在圖下面
  const inline = new Set(d.nodes.map((_, i) => next(i)).filter(Boolean));
  const others = d.edges.filter((e) => !inline.has(e));
  return (
    <figure className="flow" aria-label={`流程圖：${d.title}`}>
      <figcaption className="flow-title">🔀 {d.title}</figcaption>
      <div className={`flow-row ${d.nodes.length <= 4 ? 'flow-h' : ''}`} aria-hidden>
        {d.nodes.map((n, i) => {
          const e = next(i);
          return [
            <div key={n.id} className="flow-node"><span className="flow-icon">{n.icon}</span><span className="flow-label">{n.label}</span></div>,
            i + 1 < d.nodes.length && <div key={`${n.id}-a`} className="flow-arrow">{e && <span className="flow-edge">{e.label}</span>}<span className={e ? 'flow-head' : 'flow-head none'} /></div>,
          ];
        })}
      </div>
      <ol className="sr-only">
        {d.edges.map((e, i) => <li key={i}>從「{label.get(e.from)}」到「{label.get(e.to)}」：{e.label}。</li>)}
      </ol>
      {others.map((e, i) => <p key={i} className="flow-other" aria-hidden>另外：{label.get(e.from)} → {label.get(e.to)}（{e.label}）</p>)}
      <div className="flow-note">{d.note && <p>{d.note}</p>}<details><summary>這張圖的來源（{d.src.length}）</summary><SourceList ids={d.src} sources={sources} /></details></div>
    </figure>
  );
}
