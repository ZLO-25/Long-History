// 課裡的卡片：必讀（故事＋focus 段落）直接展開，其他收成「想看更多」。單獨開一張卡是 components/CardPage.tsx
import { useMemo, useState } from 'react';
import type { Card, Index } from '../types';
import { fmtRange, TYPE_COLOR, TYPE_ICON, TYPE_VAR } from '../lib/format';
import { LearnText, SourceList, TermPop, type Term } from './LearnText';
import { tierOrder } from './util';
import { TopicChips } from '../components/Topics';
import { CauseList, PathNav } from '../components/Story';
import { PersonBlock } from '../components/Person';
import { CardImages } from '../components/Images';
import { PopCulture } from '../components/PopCulture';
import { directLens } from '../lib/lens';

interface Props {
  card: Card; index: Index;
  onOpen: (id: string) => void;
  onTopic?: (name: string) => void;
  /** 這張卡在哪些單元／故事線（上一站、下一站）；hereUnit＝正在讀的單元，不重複列 */
  onStory?: (id: string) => void; onUnit?: (id: string) => void; hereUnit?: string; onDive?: (id: string) => void;
  focus?: string[];
}

export function LearnCard({ card: c, index, onOpen, onTopic, onStory, onUnit, hereUnit, onDive, focus: wanted }: Props) {
  const compact = true;
  const [term, setTerm] = useState<Term | null>(null);
  const [more, setMore] = useState<Set<string>>(() => new Set()); // 課裡「想看更多」展開了哪些（不記）
  const L = c.learn!;
  const tagTerms: Term[] = useMemo(() => index.tagCategories.flatMap((cat) => cat.tags).filter((t) => c.structure_tags.includes(t.tag) && t.plain)
    .map((t) => ({ term: t.tag, plain: t.plain!, example: t.example! })), [index, c]);
  // 名詞小抄：結構標籤的白話解釋和卡片自己的名詞重複時（例如「主權違約」），只留卡片的
  const terms = [...L.key_terms, ...tagTerms.filter((t) => !L.key_terms.some((k) => k.term === t.term))];
  const sec = (code: string) => c.sections.find((s) => s.code === code);
  const today = c.sections.find((s) => s.role === 'today_hook');
  const nonAn = c.sections.find((s) => s.role === 'non_analogous');
  const lens = c.sections.find((s) => s.role === 'lens');
  const isFin = c.type === 'finance';
  // 李彔、哈拉瑞：只留他們直接談到的；兩人都沒談就整塊不出現
  const thinkers = directLens(lens);
  const causal = new Set([...(c.causes ?? []), ...(c.effects ?? [])].map((x) => x.id).filter(Boolean) as string[]);
  const ext = [...c.links, ...c.backlinks, ...c.counterparts.map((x) => x.id)].filter((id, i, a) => a.indexOf(id) === i && !causal.has(id))
    .map((id) => index.cards.find((x) => x.id === id)).filter((x): x is Card => !!x);
  const T = (t: string) => <LearnText text={t} sources={c.sources} terms={terms} onTerm={setTerm} />;

  const pathNav = onStory && <PathNav card={c} index={index} onOpen={onOpen} onUnit={onUnit} onStory={onStory} hereUnit={hereUnit} onDive={onDive} />;
  // ---- 單元裡的卡片：必讀（故事＋focus）直接展開，其他收成一排「想看更多」 ----
  // focus 寫「通俗作者怎麼說」段落的代號（如 C8）時，畫面上對應的是 'thinkers' 這一塊
  // 今日對照的兩段（today_hook、non_analogous；代號如 C9、C10）在畫面上合成一塊 'today'，所以寫哪一個代號都展開那一塊
  const focus = [...new Set((wanted ?? []).map((k) => (lens && k === lens.code ? 'thinkers' : (today && k === today.code) || (nonAn && k === nonAn.code) ? 'today' : k)))];
  type Part = { key: string; label: string; node: React.ReactNode };
  const parts: Part[] = [];
  const add = (key: string, label: string, node: React.ReactNode) => parts.push({ key, label, node });
  if (L.primary_source.length) add('sources', '📜 史料', <>{L.primary_source.map((p, i) => (
    <figure key={i} className="primary"><blockquote>{p.text}</blockquote><figcaption>— {p.from} <SourceList ids={[].concat(p.src as any)} sources={c.sources} /></figcaption></figure>))}</>);
  for (const s of c.sections) {
    if (!s.text || s.role === 'lens' || s.role === 'today_hook' || s.role === 'non_analogous') continue;
    add(s.code, s.title, <section className="lc-sec"><h3>{s.title}</h3>{T(s.text)}</section>);
  }
  if (L.money_scale) add('money', '💰 換算成工作天', <section className="lc-sec money"><h3>💰 換算成工作天</h3>{T(L.money_scale)}</section>);
  add('debate', '⚖ 史家怎麼吵', <section className="lc-sec debate"><h3>⚖ 史家怎麼吵</h3>{T(L.historiography)}</section>);
  if (L.exaggerated) add('exaggerated', '⚠ 可能被誇大', <section className="lc-sec warn"><h3>⚠ 這個故事可能被誇大了</h3>{T(L.exaggerated)}</section>);
  if (isFin && L.hindsight) add('hindsight', '🔍 事後看很清楚的陷阱', <section className="lc-sec warn"><h3>🔍 事後看很清楚的陷阱</h3>{T(L.hindsight)}<p className="muted small">本站內容是歷史學習，不構成投資建議。</p></section>);
  if (today?.text || nonAn?.text) add('today', '今日對照', <section className="lc-sec today-pair"><div className="pair">
    <div><h4>像的地方</h4>{today?.text ? T(today.text) : <p className="muted">（未填）</p>}</div>
    <div className="not"><h4>不能直接類比的地方</h4>{nonAn?.text ? T(nonAn.text) : <p className="muted">（未填）</p>}</div></div></section>);
  if ((L.misconceptions ?? []).length) add('misc', '常見誤解', <section className="lc-sec"><h3>常見誤解</h3>{(L.misconceptions ?? []).map((m, i) => <div key={i}>{T(m)}</div>)}</section>);
  if (terms.length) add('terms', '名詞小抄', <section className="lc-sec"><h3>名詞小抄</h3><dl className="glossary">{terms.map((t) => <div key={t.term}><dt>{t.term}</dt><dd>{t.plain}<br /><span className="muted">例：{t.example}</span></dd></div>)}</dl></section>);
  add('causal', '前因後果', <><CauseList card={c} side="causes" index={index} onOpen={onOpen} compact={compact} /><CauseList card={c} side="effects" index={index} onOpen={onOpen} compact={compact} /></>);
  if (c.type === 'person') add('person', '人物小檔', <PersonBlock card={c} index={index} onOpen={onOpen} compact={compact} />);
  add('pop', '流行文化', <PopCulture card={c} render={T} />);
  if (onStory) add('paths', '這張卡在哪些故事裡', <p className="muted small">下面的連結會離開這一課；要回來，按左上角「← 返回」。{pathNav}</p>);
  if (onTopic) add('topics', '相關主題', <div className="lc-sec"><p className="muted small">點了會離開這一課，可以按「← 返回」回來。</p><TopicChips card={c} index={index} onTopic={onTopic} /></div>);
  if (ext.length) add('ext', '延伸（相關，不一定是因果）', <div className="chips">{ext.map((x) => <button key={x.id} className="chip" onClick={() => onOpen(x.id)}>{TYPE_ICON[x.type]} {x.name}</button>)}</div>);
  // 通俗作者（李彔、哈拉瑞）的看法放在後段：史家怎麼吵、延伸之後，來源之前
  if (thinkers.length) add('thinkers', '通俗作者怎麼說', <section className="lc-sec thinkers"><h3>通俗作者怎麼說</h3><p className="muted small">這是通俗作者的看法，不是史學界共識；摘要來自公開的二手資料，未逐字對照原書。</p>{thinkers.map(([k, t]) => <div key={k}><h4>{k}</h4>{T(t)}</div>)}</section>);
  add('src', '來源與查核', <div className="lc-sec"><p className="muted small">{L.crosscheck?.result === '通過' ? `✓ 已交叉查核（${L.crosscheck.date}，${L.crosscheck.by}）` : '開發中：尚未查核'}</p>
    <SourceList ids={[...c.sources].sort(tierOrder).map((x) => x.id)} sources={c.sources} />
    <p className="muted small">分級：一手＝當時的人留下的；學術＝學者研究；通論＝可靠機構的介紹；百科；摘要＝書摘或講稿整理。</p></div>);
  const isOpen = (k: string) => focus.includes(k) || more.has(k);
  // 內容為空的部分（例如 focus 寫了、卡片沒有這一段）自然略過
  const shown = parts.filter((x) => focus.includes(x.key)), rest = parts.filter((x) => !focus.includes(x.key));
  return (
    <article className="lcard compact unit-card">
      <header className="lc-head" style={{ borderColor: TYPE_COLOR[c.type] }}>
        <span className="type-badge" style={{ background: TYPE_VAR[c.type] }}><span aria-hidden>{TYPE_ICON[c.type]}</span> {c.typeLabel}</span>
        <h2>{c.name}</h2>
        <div className="lc-meta">{fmtRange(c.time.start, c.time.end)}{c.time.precision !== 'exact' && '（約略）'}・{L.track}
          {c.verification === '爭議' && <span className="badge dispute" title="不同來源說法不一，內文並列各方說法">有爭議</span>}</div>
        <p className="why">💡 {L.why_care.replace(/\[s\d+\]/g, '')}</p>
      </header>
      <CardImages images={c.images} compact={compact} />
      <section className="lc-sec story" id={`lc-story-${c.id}`}><h3>📖 故事</h3>{T(L.story)}</section>
      {shown.map((x) => <div key={x.key} className="lc-focus">{x.node}</div>)}
      {rest.length > 0 && <div className="lc-more" role="group" aria-label="想看更多">
        <span className="lc-more-h">想看更多：</span>
        {rest.map((x) => <button key={x.key} type="button" className={`chip ${more.has(x.key) ? 'on' : ''}`} aria-expanded={more.has(x.key)}
          onClick={() => setMore((o) => { const n = new Set(o); if (n.has(x.key)) n.delete(x.key); else n.add(x.key); return n; })}>{more.has(x.key) ? '－ ' : '＋ '}{x.label}</button>)}
      </div>}
      {rest.filter((x) => isOpen(x.key)).map((x) => <div key={x.key} className="lc-opened">{x.node}</div>)}
      <TermPop term={term} onClose={() => setTerm(null)} />
    </article>
  );
}
