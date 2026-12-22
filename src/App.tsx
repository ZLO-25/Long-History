import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { setNameTable } from './lib/bilingual';
import type { Index } from './types';
import { Shell } from './app/Shell';
import { initStub, adoptCore, failCore } from './lib/detail';

// 首屏：home.json（小）和 index.json（卡片核心資料）同時抓。home.json 一到就畫首頁（骨架 index，coreReady:false），
// index.json 到了再無縫換成完整 index（App 不重新掛載，畫面狀態不丟）。src/lib/detail.ts 說明交接細節。
declare global { interface Window { __hrShell?: string } }
let booted = false;
const getJson = (f: string) => fetch(`${import.meta.env.BASE_URL}${f}`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
let homeP: Promise<any> | null = null, coreP: Promise<any> | null = null;
/** 開始抓 home.json 和 index.json（main.tsx 在入口程式一執行就呼叫，不等 React 掛載）。index.json 抓不到等一下重試一次（手機網路切換很常見） */
export function startFetch() {
  homeP ??= getJson('home.json');
  coreP ??= getJson('index.json').catch(() => new Promise((r) => setTimeout(r, 1500)).then(() => getJson('index.json')));
}
function boot(set: Dispatch<SetStateAction<Index | null>>, fatal: (msg: string) => void) {
  if (booted) return; // StrictMode 的 effect 會跑兩次；只抓一次
  booted = true;
  startFetch();
  const base = import.meta.env.BASE_URL;
  const msg = '讀不到 public/index.json。請先執行 npm run build:index（npm run dev 會自動執行）。';
  let coreFailed = false, homeFailed = false, coreDone = false;
  homeP!.then((h) => {
    if (coreDone) return; // 完整資料已經先到（不太可能），不用骨架
    const s = initStub(h, base, set);
    set(coreFailed ? { ...s, coreFailed: true } : s);
  }).catch(() => { homeFailed = true; if (coreFailed) fatal(msg); });
  coreP!.then((ix: Index) => {
    coreDone = true;
    setNameTable(ix.names);
    set(adoptCore(ix, base, set));
    performance.mark('hr:core', { detail: ix.generated });
  }).catch(() => { coreFailed = true; if (homeFailed) fatal(msg); else failCore(set); });
}

export default function App() {
  const [index, setIndex] = useState<Index | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { boot(setIndex, setError); }, []);
  if (error) return <div className="fatal">{error}</div>;
  // home.json 還沒到：畫和 index.html 裡一模一樣的靜態骨架（main.tsx 把它的 HTML 存下來），換成真畫面時不閃
  if (!index) return <div className="sk-keep" dangerouslySetInnerHTML={{ __html: window.__hrShell ?? '' }} />;
  return <Home index={index} />;
}

function Home({ index }: { index: Index }) {
  useEffect(() => { performance.mark('hr:home'); }, []); // 首頁（骨架或完整資料）第一次畫出來
  return <Shell index={index} />;
}
