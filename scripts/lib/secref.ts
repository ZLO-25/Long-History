// 段落代碼（P3、A4、T6…）讀者看不懂：建置時換成『該段標題』。
// 代碼的字母就是卡片類型（fields.ts TYPE_PREFIX），所以指到別張卡的代碼（「見家康卡 P3」）也查得到標題。
// 只換「看得出是在指段落」的寫法（見／看／寫在／放在／在／本卡／某某卡…後面接代碼）；
// 期刊卷號、編號（A1 塔、B1 那座塔）這類不動。
import { SECTIONS, TYPE_PREFIX, type CardType } from './fields.ts';

const TITLES = new Map<string, string>();
for (const [type, defs] of Object.entries(SECTIONS)) for (const d of defs) {
  if (d.code.startsWith(TYPE_PREFIX[type as CardType])) TITLES.set(d.code, d.title);
}

const CODE = '[ABCDEFPT](?:1[0-9]|[1-9])(?![A-Za-z0-9(])';
const LIST = `${CODE}(?:\\s*(?:、|與|和|及|／)\\s*${CODE})*`;
const CUE = '見下方|見|看|寫在|放在|列在|在|回到|本卡|卡片的|卡的|卡|連到的|story\\s*與|(?<=[；。，])(?=[ABCDEFPT][1-9][0-9]?\\s*的)';
const REF = new RegExp(`(${CUE})(\\s*)(${LIST})(?!\\s*塔)( (?=[\\u3400-\\u9fff]))?`, 'g');
// 「受益者與受損者」（C5）：標題已經寫出來了，括號裡的代碼直接拿掉
const AFTER_TITLE = new RegExp(`」（${LIST}）`, 'g');
const EMPTY_PAREN = /[（(]\s*(?:詳見|參見|見|看)?\s*[）)]/g;

export function plainRefs(s: string): string {
  if (!/[ABCDEFPT][1-9]/.test(s) || /^https?:\/\//.test(s)) return s;
  let dropped = false;
  let out = s.replace(AFTER_TITLE, '」').replace(REF, (_m, cue: string, _sp: string, list: string) => {
    const names = list.match(new RegExp(CODE, 'g'))!.map((c) => TITLES.get(c)).filter(Boolean).map((t) => `『${t}』`);
    if (!names.length) { dropped = true; return cue; }
    return cue + names.join('、');
  });
  if (dropped) out = out.replace(EMPTY_PAREN, '');
  return out;
}

/** 整包資料裡的每一段文字都換掉（回傳新物件） */
export function plainRefsDeep<T>(v: T): T {
  if (typeof v === 'string') return plainRefs(v) as T;
  if (Array.isArray(v)) return v.map(plainRefsDeep) as T;
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plainRefsDeep(x)])) as T;
  return v;
}

/** 產出的資料裡不該再出現的寫法（build-index 最後檢查） */
export const LEFTOVER_REF = /(?:見|寫在)\s*[A-Z]\d+/;
