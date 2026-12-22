// 首頁右欄（手機是地圖下面那一段）：兩個分頁「從這裡開始」「這個年代的事」。
// 「從這裡開始」只讀 home.json 就有的欄位，完整資料還沒到就能點；「這個年代的事」要卡片資料。
import { useState } from 'react';
import type { Card, Filters, Index, Unit } from '../types';
import type { Progress } from '../learn/progress';
import { mustMin, pickUnits, hasLevels, type LevelPick } from '../learn/util';
import { levelText, unitLevel } from '../learn/level';
import { LevelTag, MysteryList } from '../learn/MysteryList';
import { homeReview } from '../learn/review';
import { intent, coreReady } from '../lib/detail';
import { preload } from '../chunks';
import { thumbUrl } from '../lib/thumb';
import { FilterBar } from '../components/FilterBar';
import { Thumb } from '../components/Thumb';
import { CoreWait } from '../ui';
import { activeAt, fmtRange, yr, DEEP_YEAR, TYPE_COLOR, TYPE_ICON } from '../lib/format';
import { ERAS } from '../lib/timeScale';
import { Menu, type MenuItem } from './Menu';
import '../learn/home-extra.css';
import '../learn/review.css';
import './home.css';

export type HomeTab = 'start' | 'year';
const LEVEL_TABS: [LevelPick, string][] = [['all', '全部'], ['國中', '國中'], ['高中', '高中']];
const KIND_NOTE = { 當時: '當時留下的', 後世: '後人想像畫的', 今貌: '今天的樣子' };
// 最近動作的時間（毫秒）：有 ts 用 ts；舊進度只有日期（lastAt），當成那天 0 點，同一天沒時間戳的再看步數最多的
const when = (u: { ts?: number; lastAt?: string }) => u.ts ?? (u.lastAt ? Date.parse(u.lastAt) || 0 : 0);
/** 今天是第幾天（當地時間）：「今天的一課」每天換一課 */
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);

export interface HomePanelProps {
  index: Index; p: Progress; tab: HomeTab; setTab: (t: HomeTab) => void; tools: MenuItem[];
  onUnit: (id: string) => void; onCard: (id: string) => void; onIntroSeen: () => void; onRecord: () => void; onReview: () => void; onExam: () => void; onLessons: () => void;
  /** 「今天的一課」按了幾次「換一課」 */
  shuffle: number; setShuffle: (n: number) => void;
  /** 篩選後的卡片（地圖、時間軸同一批） */
  cards: Card[]; filters: Filters; setFilters: (f: Filters) => void;
  year: number; eraPick: string | null; allYears: boolean; setAllYears: (v: boolean) => void;
}

export function HomePanel(props: HomePanelProps) {
  const { tab, setTab, tools } = props;
  return (
    <div className="home-panel">
      <div className="hp-head">
        <div className="hp-tabs" role="tablist" aria-label="首頁內容">
          {([['start', '從這裡開始'], ['year', '這個年代的事']] as [HomeTab, string][]).map(([k, l]) =>
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
        </div>
        <Menu label="更多工具 ▾" title="更多工具" cls="tools-menu" items={tools} />
      </div>
      <div className="hp-body" role="tabpanel">{tab === 'start' ? <Start {...props} /> : <YearList {...props} />}</div>
    </div>
  );
}

function Start({ index, p, onUnit, onIntroSeen, onRecord, onReview, onExam, onLessons, shuffle, setShuffle }: HomePanelProps) {
  const [pick, setPick] = useState<LevelPick>('all');
  const resume = index.units.map((u) => [u, p.units[u.id]] as const).filter(([, x]) => x && !x.done && x.step > 0)
    .sort((a, b) => when(b[1]!) - when(a[1]!) || b[1]!.step - a[1]!.step)[0];
  const doneN = index.units.filter((u) => p.units[u.id]?.done).length;
  const rv = homeReview(p); // 只靠 localStorage 的進度算
  // 今天的一課：有大圖、還沒做完的課裡，每天輪一課
  const fresh = index.units.filter((u) => !p.units[u.id]?.done);
  const withImg = (fresh.length ? fresh : index.units).filter((u) => u.img);
  const pool = withImg.length ? withImg : index.units;
  const lesson: Unit | undefined = pool.length ? pool[(today() + shuffle * 7) % pool.length] : undefined;
  const picks = pickUnits(index.units.filter((u) => u.id !== lesson?.id), (id) => !!p.units[id]?.done, pick, 3);
  return (
    <div className="lhome">
      {!p.seenIntro && (
        <div className="intro">
          <span>點地圖上的點或時間軸上的事件，或從一課開始。</span>
          <button type="button" className="intro-x" onClick={onIntroSeen} aria-label="知道了，關掉這句說明">✕</button>
        </div>
      )}
      {resume && (
        <section className="resume">
          <div><small>接著做</small><b>❓ {resume[0].mystery}</b><span className="muted">{resume[0].title}・第 {resume[1]!.step + 1}／{resume[0].nsteps ?? resume[0].steps.length} 步</span></div>
          <div className="resume-act">
            <button className="btn primary" onClick={() => onUnit(resume[0].id)} {...intent('unit', resume[0].id, preload.unit)}>接著做 →</button>
            <button className="link small" onClick={onRecord}>這不是我？</button>
          </div>
        </section>
      )}
      <div id="home-review-slot">
        {rv.any && (rv.due > 0 || rv.legacy > 0 ? (
          <section className="home-review" aria-label="今天的 3 分鐘複習">
            <div><small>🔁 間隔複習</small>
              <b>{rv.due > 0 ? `今天的 3 分鐘複習：${rv.due} 題` : `有 ${rv.legacy} 課該複習了`}</b>
              <span className="muted">{rv.doneToday ? `今天已經做了 ${rv.doneToday.n} 題（答對 ${rv.doneToday.right}）。` : ''}{rv.due > 0 && rv.legacy > 0 ? `另外有 ${rv.legacy} 課該複習了。` : '做過的課，隔天、第 3、7、21 天各回來一次。'}</span></div>
            <div className="resume-act">
              <button className="btn" onClick={onReview}>{rv.doneToday ? '繼續複習 →' : '開始複習 →'}</button>
              <button className="link small" onClick={onExam}>📝 段考複習</button>
            </div>
          </section>
        ) : <p className="home-review-done muted small">{rv.doneToday ? `今天複習完了 ✓（答對 ${rv.doneToday.right}／${rv.doneToday.n}）。` : '今天沒有要複習的，明天再來。'} <button className="link" onClick={onExam}>📝 段考複習</button></p>)}
      </div>
      {lesson && (
        <section className="today-lesson" aria-labelledby="today-h">
          <h2 id="today-h">今天的一課</h2>
          <button className="tl-card" onClick={() => onUnit(lesson.id)} {...intent('unit', lesson.id, preload.unit)}>
            <LessonImage key={lesson.id} u={lesson} />
            <span className="q">❓ {lesson.mystery}</span>
            <span className="meta">{lesson.level && <><LevelTag level={lesson.level} />・</>}{lesson.title}・必讀約 {mustMin(lesson)} 分鐘{p.units[lesson.id]?.done ? `・${levelText(unitLevel(lesson, p.units[lesson.id]) ?? 'walked')}` : ''}</span>
          </button>
          <div className="tl-actions">
            <button className={`btn ${resume ? '' : 'primary'}`} onClick={() => onUnit(lesson.id)}>開始這一課 →</button>
            <button className="btn" onClick={() => setShuffle(shuffle + 1)} title="換另一課">🎲 換一課</button>
          </div>
        </section>
      )}
      <section className="home-pick">
        <div className="hp-sub">
          <h3>再看幾課</h3>
          <div className="seg" role="group" aria-label="年級">
            {LEVEL_TABS.map(([k, l]) => <button key={k} className={pick === k ? 'on' : ''} aria-pressed={pick === k} onClick={() => setPick(k)}>{l}</button>)}
          </div>
        </div>
        {pick !== 'all' && !hasLevels(index.units) && <p className="muted small">年級標示還在整理，先顯示全部。</p>}
        <MysteryList units={picks} p={p} onUnit={onUnit} />
        <button className="btn all-lessons" onClick={onLessons} onPointerEnter={() => { preload.lists(); }} onFocus={() => { preload.lists(); }}>看全部 {index.units.length} 課 →</button>
        {doneN > 0 && <p className="muted small">你已走完 {doneN}／{index.units.length} 課{(() => { const c = { mastered: 0, done: 0, walked: 0 }; index.units.forEach((u) => { const l = unitLevel(u, p.units[u.id]); if (l) c[l]++; }); return `（${levelText('mastered')} ${c.mastered}、${levelText('done')} ${c.done}、${levelText('walked')} ${c.walked}）`; })()}。<button className="link" onClick={onRecord}>看學習紀錄 →</button></p>}
      </section>
    </div>
  );
}

/** 今天的一課的大圖：固定比例的框先留好位置；圖上標圖的身分、作者與授權。載不到就只留一個圖示 */
function LessonImage({ u }: { u: Unit }) {
  const [bad, setBad] = useState(false);
  return (
    <span className="tl-img">
      {u.img && !bad ? <>
        <img src={thumbUrl(u.img, 500)} alt={u.imgAlt ?? ''} decoding="async" onError={() => setBad(true)} />
        {u.imgKind && <span className="tl-kind">{KIND_NOTE[u.imgKind]}</span>}
        <span className="tl-by">{u.imgBy}・Wikimedia Commons</span>
      </> : <span aria-hidden className="tl-noimg">🏛</span>}
    </span>
  );
}

function YearList({ index, cards, filters, setFilters, year, eraPick, allYears, setAllYears, onCard }: HomePanelProps) {
  if (!coreReady(index)) return <CoreWait index={index} />;
  const era = ERAS.find((e) => e.name === eraPick);
  const now = era ? `${era.name}（${yr(era.a)}–${yr(era.b)}）` : yr(year);
  const list = (allYears ? cards : cards.filter((c) => (era ? c.time.start < era.b && c.time.end >= era.a : activeAt(c, year)))).slice().sort((a, b) => a.time.start - b.time.start);
  const groups = new Map<string, Card[]>();
  for (const c of list) {
    const g = c.time.start < DEEP_YEAR ? '史前（一萬年前以前）' : c.time.start < 0 ? `西元前 ${Math.ceil(-c.time.start / 100)} 世紀` : `西元 ${Math.max(1, Math.ceil(c.time.start / 100))} 世紀`;
    groups.set(g, [...(groups.get(g) ?? []), c]);
  }
  return (
    <div className="year-list">
      <FilterBar index={index} filters={filters} setFilters={setFilters} />
      <div className="seg" role="group" aria-label="範圍">
        <button className={allYears ? '' : 'on'} aria-pressed={!allYears} onClick={() => setAllYears(false)}>{era ? era.name : yr(year)}</button>
        <button className={allYears ? 'on' : ''} aria-pressed={allYears} onClick={() => setAllYears(true)}>全部年代</button>
      </div>
      <p className="muted small" aria-live="polite">{allYears ? '全部年代' : era ? now : `${now}正在發生或已經存在`}：{list.length} 張卡{!allYears && '。拖時間軸的紅線可以換年代。'}</p>
      {[...groups].map(([g, cs]) => (
        <div key={g} className="vgroup">
          <h4>{g}</h4>
          {cs.map((c) => (
            <button key={c.id} className="yl-row" onClick={() => onCard(c.id)} {...intent('card', c.id)}>
              <span className="yl-thumb" style={{ borderColor: TYPE_COLOR[c.type] }}><Thumb t={c.thumb} icon={TYPE_ICON[c.type]} /></span>
              <span className="yl-name">{c.name}</span>
              <span className="yl-time">{c.typeLabel}・{fmtRange(c.time.start, c.time.end)}</span>
            </button>
          ))}
        </div>
      ))}
      {!list.length && <p className="muted">這裡沒有卡片。換個年代、清掉篩選，或看「全部年代」。</p>}
    </div>
  );
}
