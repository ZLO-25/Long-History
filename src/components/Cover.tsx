// 16:9 的封面圖（課、故事線、深入專題的圖卡與大圖）。圖載不到或沒有圖：用卡片類型的顏色＋圖示做底
import { useState } from 'react';
import type { CardType } from '../types';
import { TYPE_COLOR, TYPE_ICON } from '../lib/format';
import { thumbUrl } from '../lib/thumb';
import './cover.css';

const KIND_NOTE = { 當時: '當時留下的', 後世: '後人想像畫的', 今貌: '今天的樣子' };

export function Cover({ t, type, alt = '', kind, by, lazy = true, className = '' }: {
  t?: string; type?: CardType; alt?: string; kind?: keyof typeof KIND_NOTE; by?: string; lazy?: boolean; className?: string;
}) {
  const [bad, setBad] = useState<string>();
  const ok = !!t && bad !== t;
  return (
    <span className={`cover ${className}`} style={ok ? undefined : { background: (type && TYPE_COLOR[type]) || '#6b7280' }}>
      {ok ? <>
        <img src={thumbUrl(t!, 500)} alt={alt} loading={lazy ? 'lazy' : undefined} decoding="async" onError={() => setBad(t)} />
        {kind && <span className="cover-kind">{KIND_NOTE[kind]}</span>}
        {by && <span className="cover-by">{by}・Wikimedia Commons</span>}
      </> : <span aria-hidden className="cover-icon">{(type && TYPE_ICON[type]) || '📖'}</span>}
    </span>
  );
}
