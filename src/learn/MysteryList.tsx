// 課的清單（首頁、全部的課、XX史頁共用）：小縮圖＋謎題＋年級、課名、時間
import type { Unit } from '../types';
import type { Progress } from './progress';
import { levelLabel, mustMin } from './util';
import { levelText, unitLevel } from './level';
import { intent } from '../lib/detail';
import { preload } from '../chunks';
import { Thumb } from '../components/Thumb';
import { Cover } from '../components/Cover';

/** 年級小標（國中／高中／國高中皆可）；沒有資料就不顯示 */
export const LevelTag = ({ level }: { level?: string }) => (level ? <span className={`lv-tag lv-${level === '皆可' ? 'any' : level === '國中' ? 'jr' : 'sr'}`}>{levelLabel(level)}</span> : null);

/** grid＝圖卡格（「上課」的全部的課）；否則是一列一列的小清單 */
export function MysteryList({ units, p, onUnit, grid }: { units: Unit[]; p: Progress; onUnit: (id: string) => void; grid?: boolean }) {
  return (
    <div className={`mysteries ${grid ? 'cover-grid' : ''}`}>
      {units.map((u) => (
        <button key={u.id} className={`mystery ${grid ? 'cover-card' : 'with-thumb'} ${p.units[u.id]?.done ? 'done' : ''}`} onClick={() => onUnit(u.id)} {...intent('unit', u.id, preload.unit)}>
          {grid ? <Cover t={u.img} type={u.ct} /> : <Thumb t={u.img} icon="❓" />}
          <span className={grid ? 'cover-text' : 'mystery-text'}>
            <span className="q">❓ {u.mystery}</span>
            <span className="meta">{u.level && <><LevelTag level={u.level} />・</>}{u.title}・必讀約 {mustMin(u)} 分鐘{p.units[u.id]?.done ? `・${levelText(unitLevel(u, p.units[u.id]) ?? 'walked')}` : p.units[u.id]?.step ? `・進行到第 ${(p.units[u.id]!.step ?? 0) + 1} 步` : ''}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
