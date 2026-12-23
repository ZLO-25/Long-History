// 流程圖示（docs/unify-2026-12-plan.md「五」）：抽象主題用「一件事怎麼一步步造成下一件事」畫出來，內容只取自卡片已有的事實。
// 三種形狀（shape）：chain 一路往下（窄畫面直排、寬畫面 4 格以內橫排）、loop 繞一圈（寬畫面排成方形迴路）、
// converge 幾個原因匯成一個結果（最後一格是結果）。畫面上的方塊和箭頭對螢幕報讀隱藏，另給一份照順序唸得通的清單。
import { Fragment, type CSSProperties } from 'react';
import type { Diagram, Source } from '../types';
import { SourceList } from '../learn/LearnText';
import './flow.css';

type Node = Diagram['nodes'][number];

// 窄格子裡換行時不要把一個詞切成兩半（例如「大量」變成「大／量」）：詞和詞之間才可以換行，配合 flow.css 的 keep-all
const seg = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('zh-Hant', { granularity: 'word' }) : null;
function Phrase({ text }: { text: string }) {
  if (!seg) return <>{text}</>;
  return <>{[...seg.segment(text)].map((w, i) => <Fragment key={i}>{i > 0 && w.isWordLike && <wbr />}{w.segment}</Fragment>)}</>;
}

function Box({ n, className = '', style }: { n: Node; className?: string; style?: CSSProperties }) {
  return <div className={`flow-node ${className}`} style={style}><span className="flow-icon">{n.icon}</span><span className="flow-label"><Phrase text={n.label} /></span></div>;
}

function Chain({ d }: { d: Diagram }) {
  const next = (i: number) => (i + 1 < d.nodes.length ? d.edges.find((e) => e.from === d.nodes[i].id && e.to === d.nodes[i + 1].id) : undefined);
  // 不是「接到下一格」的箭頭（分岔、繞回）另外用一行字寫在圖下面
  const inline = new Set(d.nodes.map((_, i) => next(i)).filter(Boolean));
  const label = new Map(d.nodes.map((n) => [n.id, n.label]));
  return (
    <>
      <div className={`flow-row ${d.nodes.length <= 4 ? 'flow-h' : ''}`} aria-hidden>
        {d.nodes.map((n, i) => {
          const e = next(i);
          return [
            <Box key={n.id} n={n} />,
            i + 1 < d.nodes.length && <div key={`${n.id}-a`} className="flow-arrow">{e && <span className="flow-edge"><Phrase text={e.label} /></span>}<span className={e ? 'flow-head' : 'flow-head none'} /></div>,
          ];
        })}
      </div>
      {d.edges.filter((e) => !inline.has(e)).map((e, i) => <p key={i} className="flow-other" aria-hidden>另外：{label.get(e.from)} → {label.get(e.to)}（{e.label}）</p>)}
    </>
  );
}

// 寬畫面的方形迴路：[節點的欄, 列, 欄寬] 與 [箭頭的欄, 列, 欄寬, 方向]，順時針
type Cell = [number, number, number];
const RING: Record<number, { nodes: Cell[]; edges: [number, number, number, 'r' | 'd' | 'l' | 'u'][] }> = {
  3: { nodes: [[1, 1, 1], [3, 1, 1], [1, 3, 3]], edges: [[2, 1, 1, 'r'], [3, 2, 1, 'd'], [1, 2, 1, 'u']] },
  4: { nodes: [[1, 1, 1], [3, 1, 1], [3, 3, 1], [1, 3, 1]], edges: [[2, 1, 1, 'r'], [3, 2, 1, 'd'], [2, 3, 1, 'l'], [1, 2, 1, 'u']] },
  5: { nodes: [[1, 1, 1], [3, 1, 1], [5, 1, 1], [5, 3, 1], [1, 3, 1]], edges: [[2, 1, 1, 'r'], [4, 1, 1, 'r'], [5, 2, 1, 'd'], [2, 3, 3, 'l'], [1, 2, 1, 'u']] },
};
const at = ([c, r, w]: readonly [number, number, number, ...unknown[]]) => ({ '--c': `${c} / span ${w}`, '--r': r }) as CSSProperties;

function Loop({ d }: { d: Diagram }) {
  const ring = RING[d.nodes.length];
  return (
    <div className={`flow-loop flow-loop-${d.nodes.length}`} aria-hidden>
      {d.nodes.map((n, i) => {
        const last = i === d.nodes.length - 1;
        return [
          <Box key={n.id} n={n} style={at(ring.nodes[i])} />,
          <div key={`${n.id}-a`} className={`flow-arrow flow-to-${ring.edges[i][3]} ${last ? 'flow-back' : ''}`} style={at(ring.edges[i])}>
            {last && <span className="flow-again">↺ 又回到「{d.nodes[0].label}」</span>}
            <span className="flow-edge"><Phrase text={d.edges[i].label} /></span><span className="flow-line" />
          </div>,
        ];
      })}
    </div>
  );
}

function Converge({ d }: { d: Diagram }) {
  return (
    <div className="flow-conv" aria-hidden>
      <div className="flow-causes">
        {d.nodes.slice(0, -1).map((n, i) => (
          <div key={n.id} className="flow-cause">
            <Box n={n} />
            <div className="flow-arrow flow-to-r"><span className="flow-edge"><Phrase text={d.edges[i].label} /></span><span className="flow-line" /></div>
          </div>
        ))}
      </div>
      <div className="flow-merge">↓</div>
      <Box n={d.nodes[d.nodes.length - 1]} className="flow-result" />
    </div>
  );
}

const SHAPE = { chain: { name: '流程圖', View: Chain }, loop: { name: '循環圖', View: Loop }, converge: { name: '匯流圖', View: Converge } };

export function FlowDiagram({ d, sources }: { d: Diagram; sources: Source[] }) {
  const label = new Map(d.nodes.map((n) => [n.id, n.label]));
  const { name, View } = SHAPE[d.shape ?? 'chain'];
  return (
    <figure className="flow" data-shape={d.shape ?? 'chain'} aria-label={`${name}：${d.title}`}>
      <figcaption className="flow-title">🔀 {d.title}</figcaption>
      <View d={d} />
      <ol className="sr-only">
        {d.edges.map((e, i) => <li key={i}>從「{label.get(e.from)}」到「{label.get(e.to)}」：{e.label}。</li>)}
      </ol>
      {d.shape === 'loop' && <p className="sr-only">這是一個循環：走完最後一步又回到「{d.nodes[0].label}」。</p>}
      {d.exit && <p className="flow-exit"><span aria-hidden>{d.exit.icon} </span>怎麼停下來：{d.exit.label}</p>}
      <div className="flow-note">{d.note && <p>{d.note}</p>}<details><summary>這張圖的來源（{d.src.length}）</summary><SourceList ids={d.src} sources={sources} /></details></div>
    </figure>
  );
}
