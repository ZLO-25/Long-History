// 一層的下拉選單（版面、？、更多工具、看哪裡、圖層共用）：每一項一個名稱＋一句白話說明；Esc、點外面、焦點移開都會關
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import './menu.css';

export interface MenuItem { label: string; desc?: string; onClick?: () => void; href?: string; pressed?: boolean; cls?: string }

export function Menu({ label, title, items, cls = '', btnCls = 'btn sm', align = 'right' }: { label: ReactNode; title: string; items: MenuItem[]; cls?: string; btnCls?: string; align?: 'left' | 'right' }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const doc = box.current!.ownerDocument;
    const outside = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); box.current?.querySelector<HTMLButtonElement>('.menu-btn')?.focus(); } };
    doc.addEventListener('pointerdown', outside, true);
    doc.addEventListener('focusin', outside);
    doc.addEventListener('keydown', key);
    return () => { doc.removeEventListener('pointerdown', outside, true); doc.removeEventListener('focusin', outside); doc.removeEventListener('keydown', key); };
  }, [open]);
  const pick = (f?: () => void) => () => { setOpen(false); f?.(); };
  return (
    <div className={`menu ${cls}`} ref={box}>
      <button type="button" className={`menu-btn ${btnCls} ${open ? 'on' : ''}`} aria-expanded={open} aria-controls={open ? id : undefined} title={title} aria-label={title} onClick={() => setOpen((v) => !v)}>{label}</button>
      {open && (
        <ul className={`menu-pop ${align}`} id={id}>
          {items.map((it) => {
            const body = <><b>{it.label}{it.pressed ? ' ✓' : ''}</b>{it.desc && <span>{it.desc}</span>}</>;
            return <li key={it.label}>{it.href
              ? <a className={it.cls} href={it.href} target="_blank" rel="noopener" onClick={pick()}>{body}</a>
              : <button type="button" className={`${it.cls ?? ''} ${it.pressed ? 'on' : ''}`} aria-pressed={it.pressed} onClick={pick(it.onClick)}>{body}</button>}</li>;
          })}
        </ul>
      )}
    </div>
  );
}
