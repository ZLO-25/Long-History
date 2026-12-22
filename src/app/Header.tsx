// 整個網站共用的頁首：歷史長河｜地圖時間軸 上課 故事 我的｜搜尋｜版面 ▾｜Aa｜？（手機的四個主選單在底部分頁）
import type { Unit } from '../types';
import { AaPanel } from '../learn/AaPanel';
import { SkipLink } from '../components/SkipLink';
import { loadSearchLibs } from '../lib/search';
import { Menu, type MenuItem } from './Menu';

export type Section = 'home' | 'lessons' | 'stories' | 'me';
export const SECTIONS: [Section, string][] = [['home', '地圖時間軸'], ['lessons', '上課'], ['stories', '故事'], ['me', '我的']];

export function Header({ title, isMobile, section, onSection, query, setQuery, suggest, onUnit, layoutItems, fs, setFs, help }: {
  title: string; isMobile: boolean; section: Section | null; onSection: (s: Section) => void;
  query: string; setQuery: (q: string) => void; suggest: Unit[]; onUnit: (id: string) => void;
  /** 有地圖和時間軸的畫面（桌機）才有「版面 ▾」 */
  layoutItems: MenuItem[] | null; fs: number; setFs: (v: number) => void; help: MenuItem[];
}) {
  return (
    <header className="ltop">
      <SkipLink sel=".lcontent, .home-side, .m-home .home-panel" />
      <h1 className="sr-only">{title}</h1>
      <button className="brand" onClick={() => onSection('home')} title="回到首頁">歷史長河</button>
      {!isMobile && <nav className="mainnav" aria-label="主選單">
        {SECTIONS.map(([k, l]) => <button key={k} className={section === k ? 'on' : ''} aria-current={section === k ? 'page' : undefined} onClick={() => onSection(k)}>{l}</button>)}
      </nav>}
      <div className="lsearch-box">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} onFocus={() => { loadSearchLibs().catch(() => {}); }} placeholder={isMobile ? '想知道什麼？' : '想知道什麼？例：羅馬為什麼滅亡'} aria-label="搜尋" />
        {/* 點進搜尋框、還沒打字時的建議（CSS :focus-within 顯示） */}
        {!query && !isMobile && suggest.length > 0 && <div className="suggest" onMouseDown={(e) => e.preventDefault()}><span>試試：</span>{suggest.map((u) => <button key={u.id} className="link" onClick={(e) => { e.currentTarget.blur(); onUnit(u.id); }}>{u.mystery}</button>)}</div>}
      </div>
      {layoutItems && <Menu label="版面 ▾" title="版面：浮動、新視窗、交換位置、恢復預設" cls="layout-menu" items={layoutItems} />}
      <AaPanel fs={fs} setFs={setFs} />
      <Menu label="？" title="說明與更多" cls="help-menu" items={help} />
    </header>
  );
}
