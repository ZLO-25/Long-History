// 地圖點與時間軸事件的提示框：有圖就放小圖（160px 寬，打開提示框時才下載）＋名稱＋年代
import type { Card } from '../types';
import { fmtRange } from './format';
import { thumbUrl } from './thumb';

export const escHtml = (x: string) => x.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]!));
/** 給 Leaflet 提示框用的 HTML */
export const tipHtml = (c: Card) => `<span class="tip-card">${c.thumb ? `<img src="${escHtml(thumbUrl(c.thumb, 250))}" alt="" width="160" height="100" loading="lazy">` : ''}<b>${escHtml(c.name)}</b><small>${escHtml(fmtRange(c.time.start, c.time.end))}</small></span>`;
