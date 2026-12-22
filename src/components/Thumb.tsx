// 清單裡的小縮圖：固定尺寸（載入前後版面不動）、lazy；圖載不到就留下類型圖示
import { useState } from 'react';
import { thumbUrl } from '../lib/thumb';
import './thumb.css';

export function Thumb({ t, icon }: { t?: string; icon: string }) {
  const [bad, setBad] = useState(false);
  return <span className="thumb" aria-hidden>{t && !bad ? <img src={thumbUrl(t, 120)} alt="" width={48} height={48} loading="lazy" decoding="async" onError={() => setBad(true)} /> : icon}</span>;
}
