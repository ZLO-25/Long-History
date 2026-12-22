// 一張卡一個頁面（兩個模式共用；規格 docs/unify-2026-12-plan.md「二」）。由淺到深：
// 大圖 → 一句話 → 故事 → 因果 → 完整段落 → 在哪些課與故事 → 「查更多」（預設收起）。
// 沒有 learn 的卡走同一頁、標「簡要版」，沒有的段落不顯示。課裡的卡片是另一個元件（learn/LearnCard.tsx）。
import { useMemo, useState, type ReactNode } from 'react';
import type { Card, History, Index } from '../types';
import { fmtRange, PRECISION_LABEL, TYPE_COLOR, TYPE_ICON, TYPE_VAR } from '../lib/format';
import { directLens } from '../lib/lens';
import { LearnText, SourceList, TermPop, type Term } from '../learn/LearnText';
import { tierOrder } from '../learn/util';
import { TopicChips } from './Topics';
import { CauseList, PathNav, pathsOf } from './Story';
import { PersonBlock } from './Person';
import { CardImages } from './Images';
import { PopCulture } from './PopCulture';
import { Counterparts } from './Counterparts';
import { TodayRefs } from './TodayPanel';
import { AliasList } from './AliasList';
import { Bi } from './Bi';
import { Markdown } from '../lib/markdown';

interface Props {
  card: Card; index: Index; history: History | null;
  onOpen: (id: string) => void; onTopic: (name: string) => void; onStory: (id: string) => void; onDive: (id: string) => void; onUnit: (id: string) => void;
  onHistory?: (id: string) => void;
  // 研究面板：畫面上有就直接打開；沒給（學習模式）就連到研究模式
  onTag?: (tag: string) => void; onPlace?: (key: string) => void; onRoute?: (id: string) => void; onChain?: (id: string) => void; onToday?: (id: string) => void;
}

const researchUrl = (key: string, value: string) => `${location.pathname}?mode=research&${key}=${encodeURIComponent(value)}`;

/** 有 callback 就是按鈕，沒有就是連到研究模式的連結 */
function Jump({ to, value, on, className, title, children }: { to: string; value: string; on?: (v: string) => void; className: string; title?: string; children: ReactNode }) {
  return on ? <button type="button" className={className} title={title} onClick={() => on(value)}>{children}</button>
    : <a className={className} title={title} href={researchUrl(to, value)}>{children}</a>;
}

export function CardPage({ card: c, index, history, onOpen, onTopic, onStory, onDive, onUnit, onHistory, onTag, onPlace, onRoute, onChain, onToday }: Props) {
  const [term, setTerm] = useState<Term | null>(null);
  const L = c.learn;
  const byId = useMemo(() => new Map(index.cards.map((x) => [x.id, x])), [index.cards]);
  // 從哪個史看：預設是目前選的史（如果這張卡屬於它）
  const views = (L?.histories ?? []).map((id) => index.histories.find((h) => h.id === id)).filter((h): h is History => !!h && !h.all && !h.theme);
  const [view, setView] = useState<string | null>(null);
  const viewId = view ?? (history && L?.histories.includes(history.id) && !history.all ? history.id : null);
  const persp = (L?.perspectives ?? []).find((p) => p.history === viewId || index.histories.find((h) => h.id === viewId)?.name === p.history);
  const tagTerms: Term[] = index.tagCategories.flatMap((cat) => cat.tags).filter((t) => c.structure_tags.includes(t.tag) && t.plain)
    .map((t) => ({ term: t.tag, plain: t.plain!, example: t.example! }));
  // 名詞小抄：結構標籤的白話解釋和卡片自己的名詞重複時（例如「主權違約」），只留卡片的
  const terms = [...(L?.key_terms ?? []), ...tagTerms.filter((t) => !L?.key_terms.some((k) => k.term === t.term))];
  const T = (t: string) => <LearnText text={t} sources={c.sources} terms={terms} onTerm={setTerm} />;
  const body = c.sections.filter((s) => s.text && s.role !== 'lens' && s.role !== 'today_hook' && s.role !== 'non_analogous');
  const today = c.sections.find((s) => s.role === 'today_hook')?.text;
  const nonAn = c.sections.find((s) => s.role === 'non_analogous')?.text;
  // 李彔、哈拉瑞：只留他們直接談到的；兩人都沒談就整塊不出現
  const thinkers = directLens(c.sections.find((s) => s.role === 'lens'));
  const primary = L?.primary_source ?? [];
  const inPaths = pathsOf(index, c.id).length > 0 || (index.dives ?? []).some((d) => d.cards.includes(c.id));

  // ---- 「查更多」裡有什麼（標題列照實寫出來） ----
  const chains = (index.chains ?? []).filter((x) => x.card === c.id);
  const fws = index.frameworks.filter((f) => c.frameworks.includes(f.id));
  const hasCp = c.counterparts.length > 0 || !!c.counterparts_none || c.counterpart_of.length > 0;
  const hasToday = index.today.chokepoints.some((p) => p.counterparts.some((x) => x.id === c.id)) || index.today.chains.some((x) => x.counterparts?.includes(c.id));
  // 已經寫在因果和同時代對照裡的卡，不在「相關卡片」重複列
  const shownIds = new Set([...(c.causes ?? []), ...(c.effects ?? []), ...c.counterparts].map((x) => x.id));
  const related = [...new Set([...c.links, ...c.backlinks])].filter((id) => !shownIds.has(id)).map((id) => byId.get(id)).filter((x): x is Card => !!x);
  const moreList = [
    hasCp && '同時代對照', c.structure_tags.length > 0 && '結構標籤', c.place.locations.length > 0 && '地點', c.routes.length > 0 && '路線', chains.length > 0 && '物資鏈',
    hasToday && '今日對照', fws.length > 0 && '框架提醒', c.aliases_show.length > 0 && '別名', related.length > 0 && '相關卡片', thinkers.length > 0 && '通俗作者怎麼說', '來源與查核',
  ].filter(Boolean);

  const anchor = (k: string) => `cp-${k}-${c.id}`;
  const toc: [string, string, boolean][] = [
    ['story', '📖 故事', !!L?.story],
    ['causal', '前因後果', (c.causes?.length ?? 0) + (c.effects?.length ?? 0) > 0],
    ['person', '人物小檔', c.type === 'person'],
    ['src', '📜 史料', primary.length > 0],
    ['body', L ? '完整段落' : '內容', body.length > 0],
    ['debate', '⚖ 史家怎麼吵', !!L?.historiography],
    ['terms', '名詞小抄', terms.length > 0],
    ['paths', '在哪些課與故事', inPaths],
    ['more', '查更多', true],
  ];
  const jump = (k: string) => {
    const el = document.getElementById(anchor(k));
    if (el instanceof HTMLDetailsElement) el.open = true;
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <article className="lcard card-page">
      <CardImages images={c.images} hero />
      <header className="lc-head" style={{ borderColor: TYPE_COLOR[c.type] }}>
        <span className="type-badge" style={{ background: TYPE_VAR[c.type] }}><span aria-hidden>{TYPE_ICON[c.type]}</span> {c.typeLabel}</span>
        {!L && <span className="badge brief" title="這張卡還沒有寫故事版，只有重點段落">簡要版</span>}
        <h2>{c.name}{c.person?.name_romaji && <span className="romaji" lang="ja-Latn">{c.person.name_romaji}</span>}</h2>
        <div className="lc-meta">{fmtRange(c.time.start, c.time.end)}{c.time.precision !== 'exact' && '（約略）'}・{L?.track ?? c.civilization.join('、')}
          {c.verification === '爭議' && <span className="badge dispute" title="不同來源說法不一，內文並列各方說法">有爭議</span>}</div>
        <p className="why">💡 {(L?.why_care ?? c.summary_line).replace(/\[s\d+\]/g, '')}</p>
        {views.length > 1 && (
          <div className="persp-switch">也可以從
            {views.map((h) => <button key={h.id} className={`chip ${viewId === h.id ? 'on' : ''}`} onClick={() => { setView(h.id); onHistory?.(h.id); }}>{h.name}</button>)}
            的角度看</div>
        )}
        {persp && <p className="persp">從<b>{index.histories.find((h) => h.id === viewId)?.name}</b>看：{persp.text}</p>}
      </header>

      <nav className="lc-toc" aria-label="這張卡的段落">{toc.filter((x) => x[2]).map(([k, label]) => <button key={k} type="button" className="chip" onClick={() => jump(k)}>{label}</button>)}</nav>

      {L?.story && <section className="lc-sec story" id={anchor('story')}><h3>📖 故事</h3>{T(L.story)}</section>}

      <div className="cp-causal" id={anchor('causal')}>
        <CauseList card={c} side="causes" index={index} onOpen={onOpen} />
        <CauseList card={c} side="effects" index={index} onOpen={onOpen} />
      </div>

      {c.type === 'person' && <div id={anchor('person')}><PersonBlock card={c} index={index} onOpen={onOpen} onPlace={onPlace} /></div>}

      {primary.map((p, i) => (
        <figure key={i} className="primary" id={i === 0 ? anchor('src') : undefined}>
          <blockquote>{p.text}</blockquote>
          <figcaption>— {p.from} <SourceList ids={[].concat(p.src as any)} sources={c.sources} /></figcaption>
        </figure>
      ))}
      {body.length > 0 && <div id={anchor('body')}>{body.map((s) => <section key={s.code} className="lc-sec"><h3>{s.title}</h3>{T(s.text)}</section>)}</div>}
      {L?.money_scale && <section className="lc-sec money"><h3>💰 換算成工作天</h3>{T(L.money_scale)}</section>}
      {L?.historiography && <section className="lc-sec debate" id={anchor('debate')}><h3>⚖ 史家怎麼吵</h3>{T(L.historiography)}</section>}
      {L?.exaggerated && <section className="lc-sec warn"><h3>⚠ 這個故事可能被誇大了</h3>{T(L.exaggerated)}</section>}
      {c.type === 'finance' && L?.hindsight && <section className="lc-sec warn"><h3>🔍 事後看很清楚的陷阱</h3>{T(L.hindsight)}<p className="muted small">本站內容是歷史學習，不構成投資建議。</p></section>}

      {(today || nonAn) && (
        <section className="lc-sec today-pair">
          <h3>今天有點像嗎？</h3>
          <div className="pair">
            {today && <div><h4>像的地方</h4>{T(today)}</div>}
            {nonAn && <div className="not"><h4>不能直接類比的地方</h4>{T(nonAn)}</div>}
          </div>
          {today && nonAn && <details><summary>想一想：這個類比哪裡不成立？</summary><p className="muted">先自己想，再對照「不能直接類比的地方」。類比可以幫我們提問，但不能拿來預測。</p></details>}
        </section>
      )}

      <PopCulture card={c} render={T} />
      {(L?.misconceptions ?? []).length > 0 && (
        <section className="lc-sec"><h3>常見誤解</h3>{L!.misconceptions!.map((m, i) => <div key={i}>{T(m)}</div>)}</section>
      )}
      {terms.length > 0 && (
        <section className="lc-sec" id={anchor('terms')}>
          <h3>名詞小抄</h3>
          <dl className="glossary">{terms.map((t) => <div key={t.term}><dt>{t.term}</dt><dd>{t.plain}<br /><span className="muted">例：{t.example}</span></dd></div>)}</dl>
        </section>
      )}

      {(inPaths || c.topics.length > 0) && (
        <div className="lc-sec" id={anchor('paths')}>
          <PathNav card={c} index={index} onOpen={onOpen} onUnit={onUnit} onStory={onStory} onDive={onDive} />
          <TopicChips card={c} index={index} onTopic={onTopic} />
        </div>
      )}

      <details className="lc-sec cp-more" id={anchor('more')}>
        <summary><b>查更多</b>（{moreList.join('、')}）</summary>
        {hasCp && <Counterparts card={c} byId={byId} onOpen={onOpen} />}
        <section className="cd-sec">
          <h3>基本資料</h3>
          <dl className="kv">
            {c.aliases_show.length > 0 && <><dt>別名</dt><dd><AliasList key={c.id} aliases={c.aliases_show} /></dd></>}
            <dt>文明</dt><dd>{c.civilization.join('、')}</dd>
            <dt>場域</dt><dd><b>{c.place.primary_field}</b>{c.place.secondary_fields.length > 0 && `（次：${c.place.secondary_fields.join('、')}）`}</dd>
            {c.place.locations.length > 0 && <><dt>地點</dt>
              <dd>
                <ul className="locs">
                  {c.place.locations.map((l, li) => (
                    <li key={`${l.key}-${li}`}>
                      <Jump to="place" value={l.key} on={onPlace} className="link"><Bi name={l.name_ancient} /></Jump>
                      <span className="muted">（今 <Bi name={l.name_modern} />）</span>
                      {l.role && <span> — {l.role}</span>}
                      {l.precision !== 'exact' && <span className="tag-muted">{PRECISION_LABEL[l.precision]}</span>}
                      {l.pleiades_id && <a className="muted small" href={`https://pleiades.stoa.org/places/${l.pleiades_id}`} target="_blank" rel="noreferrer"> Pleiades</a>}
                    </li>
                  ))}
                </ul>
              </dd></>}
            {c.routes.length > 0 && <><dt>路線</dt><dd>{c.routes.map((id) =>
              <Jump key={id} to="route" value={id} on={onRoute} className="chip">{index.routes.find((r) => r.id === id)?.name ?? id}</Jump>)}</dd></>}
            {chains.length > 0 && <><dt>物資鏈</dt><dd>{chains.map((x) =>
              <Jump key={x.id} to="chain" value={x.id} on={onChain} className="btn sm primary chain-btn">▶ 播放物資鏈：{x.name}</Jump>)}</dd></>}
            {c.structure_tags.length > 0 && <><dt title="發生了什麼樣的模式；點了做跨時代的結構對照">結構標籤</dt>
              <dd>{c.structure_tags.map((t) => <Jump key={t} to="tag" value={t} on={onTag} className="chip tag" title="用這個標籤做結構對照">{t}</Jump>)}</dd></>}
          </dl>
        </section>
        {hasToday && <TodayRefs card={c} index={index} onToday={onToday ?? ((id) => location.assign(researchUrl('today', id)))} onChain={onChain ?? ((id) => location.assign(researchUrl('chain', id)))} />}
        {fws.map((f) => (
          <section key={f.id} className="cd-sec framework">
            <h3>框架提醒：{f.name}</h3>
            <Markdown text={f.summary} sources={f.sources} />
            <p><b>主要批評</b></p>
            <ul>{f.critiques.map((cr, i) => <li key={i}><Markdown text={cr.text} sources={f.sources} /></li>)}</ul>
          </section>
        ))}
        {related.length > 0 && (
          <section className="cd-sec related">
            <h3>相關卡片<small className="muted">（有關，但不一定是因果）</small></h3>
            <div className="chips">{related.map((x) => <button key={x.id} className="chip" style={{ borderColor: TYPE_COLOR[x.type] }} onClick={() => onOpen(x.id)}>{TYPE_ICON[x.type]} {x.name}</button>)}</div>
          </section>
        )}
        {/* 通俗作者的看法放在後段：相關卡片之後，來源之前 */}
        {thinkers.length > 0 && (
          <section className="cd-sec thinkers">
            <h3>通俗作者怎麼說</h3>
            <p className="lens-status">⚠ 這是通俗作者的看法，不是史學界共識；摘要來自公開的二手資料，未逐字對照原書。</p>
            {thinkers.map(([k, t]) => <div key={k}><h4>{k}</h4>{T(t)}</div>)}
          </section>
        )}
        <section className="cd-sec">
          <h3>來源與查核</h3>
          <p className="muted small">{L ? (L.crosscheck?.result === '通過' ? `✓ 已交叉查核（${L.crosscheck.date}，${L.crosscheck.by}）` : '開發中：尚未查核') : `查核狀態：${c.verification}`}</p>
          <ol className="sources">
            {[...c.sources].sort(tierOrder).map((s) => (
              <li key={s.id}><span className="code">{s.id}</span><span className={`tier tier-${s.tier}`}>{s.tier}{s.tier_guess ? '（推測）' : ''}</span>
                <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a> <span className="muted small">（查閱 {s.accessed}）</span></li>
            ))}
          </ol>
          <p className="muted small">分級：一手＝當時的人留下的；學術＝學者研究；通論＝可靠機構的介紹；百科；摘要＝書摘或講稿整理。</p>
        </section>
      </details>
      <TermPop term={term} onClose={() => setTerm(null)} />
    </article>
  );
}
