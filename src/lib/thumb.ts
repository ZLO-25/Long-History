// 縮圖網址。scripts/build-index.ts 只存精簡的一段（Commons 的「a/ab/檔名」）；不符合這個格式的圖存完整網址
export function thumbUrl(t: string, w: 120 | 250 | 500) {
  if (/^https?:/.test(t)) return t;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${t}/${w}px-${t.slice(t.lastIndexOf('/') + 1)}`;
}
