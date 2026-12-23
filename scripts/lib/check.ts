// 卡片檢查規則（validate 與 build-index 共用）
import fs from 'node:fs';
import path from 'node:path';
import {
  SECTIONS, TYPE_LABEL, TYPE_PREFIX, FIELD_OPTIONS, VERIFICATION, LENS_STATUS, TIME_PRECISION,
  LOC_PRECISION, SCALES, TRACKS, SOURCE_TIERS, RELATION_KINDS, type CardType,
} from './fields.ts';
import { ROOT, refsOf, loadTopicVocab, type RawCard } from './cards.ts';

export interface Issue { level: 'error' | 'warning'; file: string; msg: string }

const LENS_KEYS = ['李彔', '哈拉瑞'];
// 前因／後果的關係類型（由強到弱）；說明見 docs/causes.md
export const CAUSE_RELS = ['直接引發', '促成', '背景', '回應'];
const PAGE_RE = /第\s*[一二三四五六七八九十百\d]+\s*章|第\s*\d+\s*頁|p{1,2}\.\s*\d+/;

export function checkCards(
  cards: RawCard[],
  ctx: { tags: Set<string>; routes: Set<string>; frameworks: Set<string>; histories?: Set<string>; topics?: Set<string> },
): Issue[] {
  const issues: Issue[] = [];
  const ids = new Map<string, string>();
  for (const c of cards) if (c.fm?.id) ids.set(c.fm.id, c.file);
  // 被別張卡的 causes／effects 指到的卡（畫面上會自動出現在「從哪裡來／往哪裡去」）
  const linkedIn = new Set<string>();
  for (const c of cards) for (const k of ['causes', 'effects']) for (const x of (Array.isArray(c.fm?.[k]) ? c.fm[k] : [])) if (x?.id) linkedIn.add(x.id);

  for (const c of cards) {
    const err = (msg: string) => issues.push({ level: 'error', file: c.file, msg });
    const warn = (msg: string) => issues.push({ level: 'warning', file: c.file, msg });
    const f = c.fm;
    if (!f) { err('找不到 YAML frontmatter（檔案開頭需要 --- 區塊）'); continue; }

    // ---- 核心欄位 ----
    const type = f.type as CardType;
    if (!(type in TYPE_LABEL)) err(`type 必須是 ${Object.keys(TYPE_LABEL).join('|')}，目前是「${f.type}」`);
    if (!/^(war|commodity|event|building|tech|finance|social|person)-[a-z0-9]+(-[a-z0-9]+)*$/.test(f.id ?? '')) err(`id 格式錯誤：「${f.id}」`);
    else if (!f.id.startsWith(type + '-')) err(`id 前綴應為「${type}-」`);
    if (f.id && path.basename(c.file, '.md') !== f.id) err(`檔名應為 ${f.id}.md`);
    if ([...cards].filter((x) => x.fm?.id === f.id).length > 1) err(`id 重複：${f.id}`);
    if (!f.name) err('缺少 name');
    if (!Array.isArray(f.aliases) || !f.aliases.length) err('aliases 至少要有 1 個');
    else for (const a of f.aliases) if (typeof a !== 'string') warn(`別名 ${a} 會被 YAML 讀成數字，請加引號寫成字串`);
    if (f.aliases_main !== undefined) {
      if (!Array.isArray(f.aliases_main)) err('aliases_main 要寫成清單，例如 [美國內戰, American Civil War]（現在建議直接調整 aliases 的順序）');
      else for (const a of f.aliases_main) if (!(f.aliases ?? []).map(String).includes(String(a))) warn(`aliases_main 的「${a}」不在 aliases 裡，會被略過`);
    }
    if (!Array.isArray(f.civilization) || !f.civilization.length) err('缺少 civilization');
    if (!TRACKS.includes(f.track)) err(`track 必須是 ${TRACKS.join('|')}`);

    const srcIds = new Set<string>();
    if (!Array.isArray(f.sources) || !f.sources.length) err('sources 至少要有 1 筆');
    else for (const s of f.sources) {
      if (!s.id || !/^s\d+$/.test(s.id)) err(`來源 id 必須是 s1、s2… 格式：${JSON.stringify(s.id)}`);
      if (srcIds.has(s.id)) err(`來源 id 重複：${s.id}`);
      srcIds.add(s.id);
      if (!s.title) err(`來源 ${s.id} 缺少 title`);
      if (!/^https?:\/\//.test(s.url ?? '')) err(`來源 ${s.id} 的 url 不是有效網址`);
      if (!s.accessed) err(`來源 ${s.id} 缺少 accessed（查閱日期）`);
      if (s.tier !== undefined && !SOURCE_TIERS.includes(s.tier)) err(`來源 ${s.id} 的 tier 必須是 ${SOURCE_TIERS.join('|')}`);
    }
    const usedRefs = new Set<string>();
    const needRefs = (refs: string[] | undefined, where: string) => {
      if (!Array.isArray(refs) || !refs.length) { err(`${where} 沒有來源代號`); return; }
      for (const r of refs) { usedRefs.add(r); if (!srcIds.has(r)) err(`${where} 引用了不存在的來源 ${r}`); }
    };

    const t = f.time;
    if (!t || typeof t.start !== 'number' || typeof t.end !== 'number') err('time.start / time.end 必須是數字（西元前用負數）');
    else {
      if (t.start > t.end) err('time.start 不可晚於 time.end');
      if (t.start === 0 || t.end === 0) err('沒有西元 0 年：西元前 1 年寫 -1，西元 1 年寫 1');
    }
    if (!TIME_PRECISION.includes(t?.precision)) err(`time.precision 必須是 ${TIME_PRECISION.join('|')}`);
    needRefs(t?.src, 'time');

    const p = f.place ?? {};
    if (!FIELD_OPTIONS.includes(p.primary_field)) err(`place.primary_field 必須是場域選項之一，目前是「${p.primary_field}」`);
    if (Array.isArray(p.primary_field)) err('主場域只能選 1 個');
    for (const s of p.secondary_fields ?? []) if (!FIELD_OPTIONS.includes(s)) err(`次場域「${s}」不在選項內`);
    if (!SCALES.includes(p.scale)) err(`place.scale 必須是 ${SCALES.join('|')}`);
    if (!Array.isArray(p.locations) || !p.locations.length) err('place.locations 至少要有 1 個地點');
    else p.locations.forEach((l: any, i: number) => {
      const w = `locations[${i}]（${l.name_ancient ?? '?'}）`;
      if (!l.name_ancient || !l.name_modern) err(`${w} 需要 name_ancient 與 name_modern`);
      if (typeof l.lat !== 'number' || typeof l.lng !== 'number') err(`${w} 缺少座標`);
      if (!LOC_PRECISION.includes(l.precision)) err(`${w} precision 必須是 ${LOC_PRECISION.join('|')}`);
      if (l.pleiades_id !== undefined && typeof l.pleiades_id !== 'string') err(`${w} pleiades_id 要加引號寫成字串`);
      if (!l.pleiades_id) needRefs(l.src, `${w}（無 Pleiades ID 時需 src）`);
      else if (l.src) needRefs(l.src, w);
      if (l.year !== undefined && typeof l.year !== 'number') err(`${w} year 必須是數字`);
      if (type === 'person' && typeof l.year !== 'number') err(`${w} 人物卡每個地點都要有 year（他哪一年在這裡），地圖才能畫人生軌跡`);
      else if (type === 'person' && t && (l.year < t.start || l.year > t.end)) err(`${w} year ${l.year} 不在生卒年 ${t.start}–${t.end} 之間`);
    });
    // ---- 人物卡（深入專題）：person 區塊與 relations ----
    if (type === 'person') {
      const P = f.person ?? {};
      if (!f.person) err('人物卡要有 person 區塊（role、faction、name_romaji）');
      else {
        if (!P.role) err('person.role：一句話說他是誰（例：戰國大名、天下人）');
        if (!P.name_romaji) err('person.name_romaji：羅馬字拼音（例：Oda Nobunaga）');
        if (P.born !== undefined && P.born !== t?.start) err('person.born 要等於 time.start（生年）');
        if (P.died !== undefined && P.died !== t?.end) err('person.died 要等於 time.end（卒年）');
      }
      const rels = f.relations;
      if (rels !== undefined) {
        if (!Array.isArray(rels)) err('relations 必須是清單');
        else rels.forEach((r: any, i: number) => {
          const w = `relations[${i}]（${r?.id ?? '?'}）`;
          const other = cards.find((y) => y.fm?.id === r?.id)?.fm;
          if (!other) err(`${w} 指向不存在的卡片`);
          else if (other.type !== 'person') err(`${w} 關係只能指向人物卡`);
          else if (r.id === f.id) err(`${w} 不可指向自己`);
          if (!RELATION_KINDS.includes(r?.kind)) err(`${w} kind 必須是 ${RELATION_KINDS.join('｜')}`);
          if (!r?.note || String(r.note).length < 6) err(`${w} 需要 note：一句話說明這段關係`);
          if (r?.from !== undefined && typeof r.from !== 'number') err(`${w} from 必須是年份數字`);
          if (r?.to !== undefined && typeof r.to !== 'number') err(`${w} to 必須是年份數字`);
          needRefs(r?.src, w);
        });
      }
    } else if (f.person || f.relations) err('person／relations 只有人物卡（type: person）可以填');
  // ---- 圖片（深入專題）：只收 Wikimedia Commons 上標示公有領域／CC 的作品，寫明作者、年代、授權 ----
  if (f.images != null && !Array.isArray(f.images)) err('images 必須是清單');
  (Array.isArray(f.images) ? f.images : []).forEach((im: any, i: number) => {
    if (!im?.url || !/^https:\/\/upload\.wikimedia\.org\//.test(String(im.url))) err(`images[${i}].url 要是 upload.wikimedia.org 的直接圖檔網址`);
    if (!im?.page || !/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(String(im.page))) err(`images[${i}].page 要是 Commons 的 File: 頁面網址`);
    for (const k of ['title', 'creator', 'year', 'license', 'caption']) if (!im?.[k]) err(`images[${i}] 缺 ${k}`);
    if (im?.kind != null && !['當時', '後世', '今貌'].includes(String(im.kind))) err(`images[${i}].kind 只能是 當時／後世／今貌（目前「${im.kind}」）`);
    if (im?.license && !/public domain|公有領域|CC0|CC[ -]BY/i.test(String(im.license))) err(`images[${i}].license 只接受公有領域或 CC（目前「${im.license}」）`);
  });

    // ---- 流程圖示（src/components/FlowDiagram.tsx）----
    if (f.diagram !== undefined) {
      const D = f.diagram ?? {};
      const w = (m: string) => err(`diagram：${m}`);
      if (!D.title) w('缺 title');
      const nodes: any[] = Array.isArray(D.nodes) ? D.nodes : [];
      const shape = D.shape ?? 'chain';
      if (!['chain', 'loop', 'converge'].includes(shape)) w(`shape 只能是 chain｜loop｜converge（目前「${shape}」）`);
      const max = shape === 'chain' ? 6 : 5;
      if (nodes.length < 3 || nodes.length > max) w(`節點要 3–${max} 個（目前 ${nodes.length}）`);
      const nodeIds = new Set(nodes.map((n) => n?.id));
      if (nodeIds.size !== nodes.length) w('節點 id 重複');
      nodes.forEach((n, i) => {
        if (!n?.id || !n?.icon || !n?.label) w(`nodes[${i}] 需要 id、icon、label`);
        else if (String(n.label).length > 12) w(`nodes[${i}].label 超過 12 字：${n.label}`);
      });
      if (!Array.isArray(D.edges) || !D.edges.length) w('缺 edges');
      else D.edges.forEach((e: any, i: number) => {
        if (!nodeIds.has(e?.from) || !nodeIds.has(e?.to)) w(`edges[${i}] 的 from/to 要是存在的節點`);
        if (!e?.label) w(`edges[${i}] 缺 label`);
        else if (String(e.label).length > 14) w(`edges[${i}].label 超過 14 字：${e.label}`);
      });
      // loop：第 i 個箭頭從第 i 格到下一格，最後一格回第一格（剛好一圈、每格一進一出）
      const edges: any[] = Array.isArray(D.edges) ? D.edges : [];
      if (shape === 'loop' && (edges.length !== nodes.length || edges.some((e, i) => e?.from !== nodes[i]?.id || e?.to !== nodes[(i + 1) % nodes.length]?.id)))
        w('loop 的 edges 要照 nodes 順序一格接一格，最後一格回到第一格');
      // converge：最後一格是結果，其他每一格各有一個箭頭指向它
      const result = nodes[nodes.length - 1]?.id;
      if (shape === 'converge' && (edges.length !== nodes.length - 1 || edges.some((e, i) => e?.from !== nodes[i]?.id || e?.to !== result)))
        w('converge 的 edges 要照 nodes 順序，每個原因各一個箭頭指向最後一格（結果）');
      if (D.exit !== undefined) {
        if (shape !== 'loop') w('exit 只有 loop 可以填');
        if (!D.exit?.icon || !D.exit?.label) w('exit 需要 icon、label');
        else if (String(D.exit.label).length > 20) w(`exit.label 超過 20 字：${D.exit.label}`);
      }
      needRefs(D.src, 'diagram');
    }

    const label = TYPE_LABEL[type];
    const parts = String(f.summary_line ?? '').split('｜');
    if (parts.length !== 4) err('summary_line 格式必須是「類型｜場域｜地點｜名稱」（全形｜）');
    else {
      if (parts[0] !== label) err(`summary_line 第 1 段應為「${label}」`);
      if (parts[1] !== p.primary_field) err('summary_line 第 2 段應與主場域相同');
      if (parts[3] !== f.name) warn('summary_line 第 4 段通常與 name 相同');
    }

    // 一句白話（💡 那行）：沒有 learn.why_care 的卡用它
    if (f.one_line !== undefined) {
      if (typeof f.one_line !== 'string') err('one_line 必須是一段文字');
      else {
        if (f.one_line.length < 25 || f.one_line.length > 60) err(`one_line 要 25–60 字（目前 ${f.one_line.length} 字）`);
        if (/\[s\d+\]|｜/.test(f.one_line)) err('one_line 不放 [s] 代號、也不是「｜」欄位串');
      }
    } else if (!f.learn?.why_care) warn('沒有 learn.why_care 的卡要寫 one_line（一句話：是什麼＋為什麼重要）');

    if (!Array.isArray(f.structure_tags) || !f.structure_tags.length) err('structure_tags 至少要有 1 個');
    for (const tag of f.structure_tags ?? []) if (!ctx.tags.has(tag)) err(`結構標籤「${tag}」不在 docs/structure-tags.md 詞表內`);
    // 主題標籤（data/topics.yaml）：把同一件事物的卡串成路徑
    if (ctx.topics) {
      if (!Array.isArray(f.topics) || !f.topics.length) warn('topics（主題標籤）至少要有 1 個，詞表見 data/topics.yaml');
      for (const t of f.topics ?? []) if (!ctx.topics.has(t)) err(`主題標籤「${t}」不在 data/topics.yaml 詞表內`);
      if (new Set(f.topics ?? []).size !== (f.topics ?? []).length) warn('topics 有重複的主題');
    }
    for (const l of f.links ?? []) if (!ids.has(l)) err(`links 指向不存在的卡片：${l}`); else if (l === f.id) err('不可連結自己');
    // ---- 前因／後果（docs/causes.md）：一條關係＝對方（卡片 id 或尚無卡片的事件名）＋關係類型＋一句「怎麼造成的」＋來源 ----
    for (const key of ['causes', 'effects'] as const) {
      const list = f[key];
      if (list === undefined) continue;
      if (!Array.isArray(list)) { err(`${key} 必須是清單`); continue; }
      list.forEach((x: any, i: number) => {
        const w = `${key}[${i}]（${x?.id ?? x?.name ?? '?'}）`;
        if (!x || typeof x !== 'object') { err(`${w} 格式錯誤`); return; }
        // 完整的教學不留「尚無卡片」：每一條都必須指向一張已有的卡（docs/causes.md）
        if (x.name) err(`${w} 不可只寫 name（尚無卡片的事件）：請先補卡再用 id 指向它，或刪掉這條`);
        else if (!x.id) err(`${w} 缺少 id`);
        if (x.id) {
          const other = cards.find((y) => y.fm?.id === x.id)?.fm;
          if (!other) err(`${w} 指向不存在的卡片`);
          else if (x.id === f.id) err(`${w} 不可指向自己`);
          else if (f.time && other.time) {
            // 原因不能整個發生在結果之後
            const [cause, eff] = key === 'causes' ? [other, f] : [f, other];
            if (cause.time.start > eff.time.end) err(`${w} 時間不合理：原因（${cause.name}，${cause.time.start}）晚於結果結束（${eff.name}，${eff.time.end}）`);
          }
        }
        if (x.name && !/[（(]/.test(String(x.name))) warn(`${w} 尚無卡片的事件請在名稱後加年代，例如「國共內戰（1945–1949）」`);
        if (!CAUSE_RELS.includes(x.rel)) err(`${w} rel 必須是 ${CAUSE_RELS.join('｜')}`);
        const why = String(x.why ?? '');
        if (why.length < 8) err(`${w} 需要 why：一句話說明「怎麼造成的」`);
        else if (why.length > 90) warn(`${w} why 約 ${why.length} 字，請精簡到 80 字內`);
        if (/\[s\d+\]/.test(why)) warn(`${w} why 裡不要放 [s] 代號，來源寫在 src`);
        if (x.disputed !== undefined && typeof x.disputed !== 'boolean') err(`${w} disputed 只能是 true/false`);
        if (!Array.isArray(x.src) || !x.src.length) err(`${w} 沒有來源代號（src）`);
        else for (const r of x.src) {
          const m = /^([a-z0-9-]+):(s\d+)$/.exec(String(r));
          if (m) {
            const other = cards.find((y) => y.fm?.id === m[1])?.fm;
            if (!other) err(`${w} 來源 ${r} 指向不存在的卡片`);
            else if (!(other.sources ?? []).some((s: any) => s.id === m[2])) err(`${w} 來源 ${r}：${m[1]} 沒有 ${m[2]}`);
          } else { usedRefs.add(r); if (!srcIds.has(r)) err(`${w} 引用了不存在的來源 ${r}`); }
        }
      });
      const ids2 = list.filter((x: any) => x?.id).map((x: any) => x.id);
      if (new Set(ids2).size !== ids2.length) warn(`${key} 有重複的卡片`);
    }
    if (f.learn && type !== 'person' && !(f.causes?.length) && !(f.effects?.length) && !linkedIn.has(f.id)) warn('學習卡還沒有前因／後果（causes / effects），學生看不出它和其他事件的關係');
    for (const r of f.routes ?? []) if (!ctx.routes.has(r)) err(`routes 指向不存在的路線：${r}`);
    for (const fw of f.frameworks ?? []) if (!ctx.frameworks.has(fw)) err(`frameworks 指向不存在的框架：${fw}`);

    // ---- 同時代對照：指向另一條軌道的卡；找不到就寫「無適當對照：原因」----
    const cp = f.counterparts;
    if (cp === undefined) { if (!f.summary_card) warn('缺少 counterparts（同時代對照）；沒有合適對照請寫「無適當對照：原因」'); }
    else if (typeof cp === 'string') { if (!cp.startsWith('無適當對照')) err('counterparts 若不是清單，必須以「無適當對照」開頭'); }
    else if (!Array.isArray(cp)) err('counterparts 必須是清單或「無適當對照」字串');
    else cp.forEach((x: any, i: number) => {
      const w = `counterparts[${i}]`;
      const other = cards.find((y) => y.fm?.id === x?.id)?.fm;
      if (!other) { err(`${w} 指向不存在的卡片：${x?.id}`); return; }
      if (other.track === f.track) err(`${w}（${other.name}）與本卡在同一條軌道，對照要指向另一邊`);
      if (!x.note || String(x.note).length < 10) err(`${w} 需要一句說明「哪裡相似、哪裡不同」`);
      needRefs(x.src, w);
    });

    if (!VERIFICATION.includes(f.verification)) err(`verification 必須是 ${VERIFICATION.join('|')}`);
    if (f.verification === '交叉確認') {
      const hosts = new Set((f.sources ?? []).map((s: any) => { try { return new URL(s.url).hostname.replace(/^www\./, ''); } catch { return ''; } }));
      if (hosts.size < 2) err('標為「交叉確認」但來源少於 2 個不同網站');
    }
    if (!LENS_STATUS.includes(f.lens_status)) err(`lens_status 必須是「${LENS_STATUS.join('」或「')}」`);

    // ---- 段落 ----
    if (!(type in SECTIONS)) continue;
    const deepRequired = !f.summary_card;
    for (const def of SECTIONS[type]) {
      const sec = c.sections.find((s) => s.code === def.code);
      const filled = sec && sec.text.length > 0;
      if (!filled) {
        if (def.level === 'deep' && deepRequired) warn(`缺少深入欄位 ${def.code} ${def.title}`);
        continue;
      }
      const w = `${def.code} ${def.title}`;
      if (def.role === 'lens') {
        for (const k of LENS_KEYS) {
          const sub = sec!.sub?.[k];
          if (!sub || !sub.text) { err(`${w} 需要「### ${k}」小節（找不到就寫「無直接論述」）`); continue; }
          if (!sub.unknown) needRefs(sub.refs, `${w}／${k}`);
          else sub.refs.forEach((r) => usedRefs.add(r));
          if (PAGE_RE.test(sub.text)) warn(`${w}／${k} 出現章節或頁碼，請確認網路來源有明確寫出`);
        }
        const allNone = LENS_KEYS.every((k) => { const t = sec!.sub?.[k]?.text ?? ''; return t.startsWith('無直接論述') && refsOf(t).length === 0; });
        if (allNone && f.lens_status !== '無直接論述') warn('兩位作者都無直接論述，lens_status 應為「無直接論述」');
        if (!allNone && f.lens_status === '無直接論述') err('「通俗作者怎麼說」有內容，lens_status 應為「依公開資料推論，未對照原書」');
        continue;
      }
      if (sec!.unknown) sec!.refs.forEach((r) => usedRefs.add(r));
      else needRefs(sec!.refs, w);
    }
    // ---- 第 6 期：學習模式欄位 ----
    if (f.importance !== undefined && ![1, 2, 3].includes(f.importance)) err('importance 必須是 1、2、3');
    if (f.learn !== undefined) {
      const L = f.learn ?? {};
      const w = (m: string) => err(`learn：${m}`);
      if (!Array.isArray(L.histories) || !L.histories.length) w('histories 至少 1 個（見 data/histories.yaml）');
      else for (const h of L.histories) if (!ctx.histories?.has(h)) w(`「${h}」不在 data/histories.yaml 的史名或 id 裡`);
      if (!L.why_care) w('缺 why_care（一句話告訴學生為什麼值得知道）');
      if (!L.story) w('缺 story（150–250 字故事版）');
      else {
        const n = String(L.story).replace(/\[s\d+\]/g, '').replace(/\s/g, '').length;
        if (n < 120 || n > 320) warn(`learn.story 約 ${n} 字，建議 150–250 字`);
        needRefs(refsOf(L.story), 'learn.story');
      }
      if (!Array.isArray(L.key_terms) || !L.key_terms.length) w('key_terms 至少 1 個');
      else L.key_terms.forEach((k: any, i: number) => { if (!k?.term || !k?.plain || !k?.example) w(`key_terms[${i}] 需要 term、plain、example`); });
      if (!Array.isArray(L.primary_source) || !L.primary_source.length) w('primary_source 至少 1 筆（短引原文或譯文）');
      else L.primary_source.forEach((p: any, i: number) => {
        if (!p?.text || !p?.from) w(`primary_source[${i}] 需要 text 與 from（書名＋篇章）`);
        if (String(p?.text ?? '').length > 160) warn(`learn.primary_source[${i}] 超過 160 字，只能引短句`);
        needRefs(p?.src ? [].concat(p.src) : [], `learn.primary_source[${i}]`);
      });
      for (const k of ['why_care', 'story', 'historiography', 'exaggerated', 'hindsight', 'money_scale']) if (L[k] != null && typeof L[k] !== 'string') w(`${k} 必須是一段文字（字串），不能是清單或物件`);
      if (!L.historiography) w('缺 historiography（史家怎麼吵，並列 2 種以上詮釋）');
      else needRefs(refsOf(L.historiography), 'learn.historiography');
      if (L.money_scale) needRefs(refsOf(L.money_scale), 'learn.money_scale');
      if (type === 'finance' && !L.hindsight) w('金融卡要有 hindsight（事後看很清楚的陷阱：後見之明、倖存者偏差）');
      (L.misconceptions ?? []).forEach((m: any, i: number) => { if (!refsOf(String(m)).length) warn(`learn.misconceptions[${i}] 沒有來源代號`); else needRefs(refsOf(String(m)), `learn.misconceptions[${i}]`); });
      // 戲劇 vs 史實（深入專題）：每條＝常見說法 claim ＋ 史料怎麼說 fact ＋ 來源
      if (L.pop_culture != null && !Array.isArray(L.pop_culture)) w('pop_culture 必須是清單');
      (Array.isArray(L.pop_culture) ? L.pop_culture : []).forEach((m: any, i: number) => {
        if (!m?.claim || !m?.fact) w(`pop_culture[${i}] 需要 claim（常見說法）與 fact（史料怎麼說）`);
        const refs = [...(m?.src ? [].concat(m.src) : []), ...refsOf(String(m?.fact ?? ''))];
        if (!refs.length) w(`pop_culture[${i}] 需要來源（src 或 fact 裡的 [sN]）`); else needRefs(refs, `learn.pop_culture[${i}]`);
      });
      for (const p of L.perspectives ?? []) {
        if (!p?.history || !p?.text) w('perspectives 每筆需要 history 與 text');
        else if (!ctx.histories?.has(p.history)) w(`perspectives 的「${p.history}」不在 data/histories.yaml`);
      }
      if (![1, 2, 3].includes(f.importance)) err('有 learn 區塊的卡要填 importance（1–3，背景軌只顯示 3）');
      const tiers = (f.sources ?? []).map((s: any) => s.tier);
      if (tiers.some((t: any) => t === undefined)) err('有 learn 區塊的卡，每筆來源都要標 tier（一手｜學術｜通論｜百科｜摘要）');
      if (!tiers.some((t: any) => t === '一手' || t === '學術')) err('進入學習模式的卡至少要有 1 筆 tier 為「一手」或「學術」的來源');
      const cc = f.crosscheck;
      if (!cc) warn('還沒有交叉查核紀錄（crosscheck），不會出現在學習模式');
      else {
        if (!['通過', '不通過'].includes(cc.result)) err('crosscheck.result 必須是「通過」或「不通過」');
        if (!cc.date || !cc.by) err('crosscheck 需要 date 與 by');
        if (cc.result === '不通過') warn('交叉查核不通過，不會出現在學習模式');
      }
      if (f.verification === 'AI草稿') err('AI草稿（單一來源）的卡不能進入學習模式');
    }
    for (const h of c.extraHeadings) warn(`段落「## ${h}」不在 ${TYPE_PREFIX[type]} 卡欄位規格內，不會顯示`);
    for (const s of srcIds) if (!usedRefs.has(s)) warn(`來源 ${s} 沒有被任何欄位引用`);
  }
  return issues;
}

export function loadContext(tagCats: { tags: { tag: string }[] }[], routes: any[], frameworks: any[], histories: Set<string> = new Set()) {
  return {
    histories,
    tags: new Set(tagCats.flatMap((c) => c.tags.map((t) => t.tag))),
    routes: new Set(routes.map((r) => r.id)),
    frameworks: new Set(frameworks.map((f) => f.id)),
    topics: new Set(loadTopicVocab().flatMap((l) => l.topics.map((t) => t.name))),
  };
}

// 主題標籤詞表本身：每個主題要有白話與路徑說明、至少 2 張卡、「也看看」要指向存在的主題
export function checkTopics(cards: RawCard[]): Issue[] {
  const issues: Issue[] = [];
  const file = 'data/topics.yaml';
  const layers = loadTopicVocab();
  const names = layers.flatMap((l) => l.topics.map((t) => t.name));
  const dup = names.filter((n, i) => names.indexOf(n) !== i);
  for (const n of new Set(dup)) issues.push({ level: 'error', file, msg: `主題「${n}」重複出現` });
  for (const l of layers) for (const t of l.topics) {
    if (!t.plain) issues.push({ level: 'warning', file, msg: `主題「${t.name}」缺 plain（白話定義）` });
    if (!t.path) issues.push({ level: 'warning', file, msg: `主題「${t.name}」缺 path（路徑說明）` });
    for (const s of t.see ?? []) if (!names.includes(s)) issues.push({ level: 'error', file, msg: `主題「${t.name}」的 see 指向不存在的主題「${s}」` });
    const n = cards.filter((c) => (c.fm?.topics ?? []).includes(t.name)).length;
    if (n < 2) issues.push({ level: 'warning', file, msg: `主題「${t.name}」只有 ${n} 張卡，串不成路徑（至少 2 張）` });
  }
  return issues;
}

export const exists = (rel: string) => fs.existsSync(path.join(ROOT, rel));
