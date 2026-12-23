---
id: war-actium
type: war
name: 亞克興海戰
aliases: [屋大維, 安東尼與克麗奧佩脫拉, Battle of Actium, 阿克提姆海戰, 亞克提烏姆戰役, Actium, 亚克兴海战]
civilization: [古羅馬, 托勒密埃及]
track: west
time:
  start: -31
  end: -31
  precision: exact
  src: [s1, s2]
summary_line: 戰爭｜港口／海峽｜安布拉基亞灣口｜亞克興海戰
place:
  primary_field: 港口／海峽
  secondary_fields: [戰場]
  locations:
    - { name_ancient: 亞克興, name_modern: 普雷韋扎附近（希臘）, lat: 38.95389, lng: 20.76585, pleiades_id: "530771", precision: exact, role: 海戰地點（安布拉基亞灣口） }
    - { name_ancient: 尼科波利斯, name_modern: 普雷韋扎北方（希臘）, lat: 39.0157, lng: 20.736, pleiades_id: "531013", precision: exact, role: 屋大維為紀念勝利所建的「勝利之城」 }
    - { name_ancient: 亞歷山卓, name_modern: 亞歷山大港（埃及）, lat: 31.20143, lng: 29.90977, pleiades_id: "727070", precision: exact, role: 前 30 年安東尼與克麗奧佩脫拉自殺處 }
  scale: area
structure_tags: [海峽封鎖, 補給線過長, 精英內鬥, 政治宣傳工程, 聯盟破裂]
topics: [海戰與水戰, 內戰]
links: [event-rubicon, event-augustan-principate, commodity-egypt-grain]
causes:
  - { id: event-second-triumvirate, rel: 促成, why: 凱撒死後掌權者瓜分勢力，屋大維控制義大利與西方，安東尼控制東方並與埃及結盟，兩大陣營終於對立。, src: [s1] }
effects:
  - { id: event-augustan-principate, rel: 促成, why: 安東尼與克麗奧佩脫拉戰敗自殺，屋大維成為唯一掌握大軍的人，才能一步步建立元首制。, src: [s1, s2, "event-augustan-principate:s2"] }
  - { id: commodity-egypt-grain, rel: 促成, why: 戰後埃及成為羅馬行省，埃及的小麥從此大量運往羅馬城。, src: [s1, "commodity-egypt-grain:s1"] }
counterparts:
  - { id: war-chu-han, note: "相似：舊秩序瓦解後兩個強人爭天下，勝者建立延續數百年的新政體（元首制；漢朝）。不同：亞克興是羅馬共和制度內兩派的內戰；楚漢是秦帝國崩潰後群雄起兵的混戰。", src: [s1, s5] }
sources:
  - { id: s1, title: "Battle of Actium — Wikipedia", url: "https://en.wikipedia.org/wiki/Battle_of_Actium", accessed: 2026-10-24, tier: 百科 }
  - { id: s2, title: "Jona Lendering, Actium (31 BCE) — Livius.org", url: "https://www.livius.org/articles/battle/actium-31-bce", accessed: 2026-10-24, tier: 通論 }
  - { id: s5, title: "Chu–Han Contention — Wikipedia", url: "https://en.wikipedia.org/wiki/Chu%E2%80%93Han_Contention", accessed: 2026-10-25, tier: 百科 }
  - { id: s3, title: "普魯塔克《安東尼傳》第 66 章（Plutarch, Life of Antony，Perrin 英譯）— Lexundria", url: "https://lexundria.com/plut_ant/66/prr", accessed: 2026-11-12, tier: 一手 }
  - { id: s4, title: "奧古斯都《神君奧古斯都功業錄》（Res Gestae）第 34 章，Shipley 英譯 — Lexundria", url: "https://lexundria.com/aug_anc/0-39/ship", accessed: 2026-11-12, tier: 一手 }
importance: 3
learn:
  histories: [希臘羅馬史]
  perspectives:
    - { history: 希臘羅馬史, text: "從希臘羅馬史看，亞克興是羅馬共和內戰的最後一幕：打完之後只剩一個人手握大軍，共和國才有可能變成帝國；但勝利者把它寫成「對外國女王的戰爭」。[s1][s2]" }
  why_care: 一場海戰決定了羅馬從共和走向帝國，而我們對克麗奧佩脫拉「丟下情人逃走」的印象，很大一部分來自勝利者那一邊的說法。[s1][s2][s3]
  story: |
    前 31 年，羅馬內戰的兩大陣營在希臘西岸對峙：一邊是屋大維，艦隊由阿格里帕指揮；一邊是安東尼和埃及女王克麗奧佩脫拉。[s1][s2] 阿格里帕先切斷補給，把安東尼的大軍困在安布拉基亞灣裡，營中出現飢餓、疾病與逃兵。[s1][s2] 前 31 年 9 月 2 日，安東尼決定從灣口突圍。[s1] 普魯塔克說，戰況本來勢均力敵，克麗奧佩脫拉的六十艘船忽然升帆離開，安東尼丟下正在作戰的部下，換乘另一艘船追過去。[s3] Livius 則指出，她的船載著國庫，從戰線的缺口衝出，之後安東尼與克麗奧佩脫拉才下令升帆往南。[s2] 之後陸軍投降，前 30 年屋大維進入亞歷山卓，兩人自殺。[s1][s2] 屋大維日後在《功業錄》裡寫，自己平定內戰後把國家交還給元老院與人民。[s4]
  key_terms:
    - { term: 三人同盟, plain: 凱撒死後，屋大維、安東尼、雷必達為了掌權組成的聯盟；後來互相不信任，終於破裂。, example: 像三位同學合組班聯會，後來為了分權鬧翻。 }
    - { term: 海上封鎖, plain: 用艦隊擋住海路，切斷對方的糧食與援軍。, example: 像把學校唯一的福利社大門堵住，裡面的人慢慢沒東西吃。 }
    - { term: 突圍, plain: 被包圍的一方集中力量從某一點衝出去，目的是脫困，不一定是打贏。, example: 像被圍在教室後面的人，全員衝向前門逃出去。 }
    - { term: 政治宣傳, plain: 掌權者刻意塑造的說法，用來替自己的行動說話。, example: 像選舉時把對手說成「勾結外人」。 }
  primary_source:
    - text: "普魯塔克說：戰局還勢均力敵時，克麗奧佩脫拉的六十艘船被看見升起帆要逃走；安東尼隨後丟下還在為他作戰的部下，只帶兩個人，換乘一艘五列槳船（英譯 five-oared galley）去追她。"
      from: 普魯塔克《安東尼傳》第 66 章（依 Perrin 英譯轉述大意，不是逐字翻譯）
      src: s3
  historiography: |
    **克麗奧佩脫拉是臨陣脫逃，還是照計畫突圍？** 普魯塔克把它寫成她的船忽然逃走、安東尼像被愛情牽著走的追上去。[s3] 維基百科整理了兩種看法：一種是她的分艦隊沒有交戰就撤到外海、安東尼誤以為大勢已去而跟上；另一種是學者 J. M. Carter 的看法，認為安東尼知道自己被包圍，是有意識地突破屋大維艦隊的缺口，把大軍放在後面。[s1] Livius 同樣描述載著國庫的船最先穿過缺口，並說安東尼的目的是離開被封鎖的海灣；開戰選在下午，正是北風轉強、有利往南走的時候。[s2]
    **兵力多少？** 各來源數字差距很大（見 A4），沒有定論。[s1][s2]
    **誰在寫這場戰爭？** Livius 指出，亞克興成為帝國宣傳的一部分，用外國敵人的形象蓋住「這其實是內戰」的事實。[s2]
  misconceptions:
    - 「亞克興是羅馬打埃及的戰爭。」這是屋大維一方的包裝；雙方都是羅馬將領，實質是內戰。[s1][s2]
    - 「安東尼在亞克興當場全軍覆沒。」他和克麗奧佩脫拉帶著國庫和一部分船隻衝了出去；留在原地的艦隊被擊敗、燒毀，陸軍隨後投降。Livius 的評語是：戰術上突圍成功，戰略上失敗。[s2]
  pop_culture:
    - { claim: "常見說法：克麗奧佩脫拉在戰鬥最激烈時臨陣脫逃，安東尼為了愛情丟下大軍追她。", fact: "這是普魯塔克的寫法，他把安東尼寫成受愛情支配。[s3] 但 Livius 描述她載著國庫的船是穿過戰線缺口出海，兩人再下令升帆南行；維基百科也整理了學者主張這是預定的突圍。[s1][s2] 也就是說，「逃走」的說法出自勝利者與後世作者，學界並未定論。[s1][s2][s3]", src: [s1, s2, s3] }
    - { claim: "常見說法：這是羅馬對埃及的戰爭。", fact: "元老院是對克麗奧佩脫拉宣戰，安東尼被描繪成要為凱撒里翁建立君主制的人；Livius 指出這是用外敵形象掩蓋內戰。[s1][s2]", src: [s1, s2] }
verification: 交叉確認
crosscheck: { date: 2026-11-14, by: 獨立查核 agent（歷史學者＋教育者，未參與寫作）, result: 通過, notes: "1) 已開 Lexundria 普魯塔克《安東尼傳》66：海戰勝負未分時克麗奧佩脫拉六十艘船升帆穿過交戰船隻離去；安東尼只帶敘利亞人亞歷克薩斯與斯凱利烏斯，換乘 five-oared galley，拋下為他作戰的人，相符。原卡譯成「五槳小船」「坐小船」，five-oared galley 指五列槳戰船，不是小船，已改。2) 已開 Livius〈Actium〉：230 艘、阿格里帕 300 艘戰艦、飢餓、下午開戰以利北風突圍、中路打開缺口、載國庫的船先穿出、兩人下令升帆往南、餘下艦隊被擊敗焚毀（引狄奧）、軍團投降、戰術成功戰略失敗、帕萊斯特里納浮雕的鱷魚把內戰畫成對外戰爭、尼科波利斯，相符。3) 作者疑點「臨陣脫逃」：原卡已並列普魯塔克（逃走）與 Carter／Livius（預定突圍），維持並補下午開戰一項；misconceptions 第二條「安東尼不是在海戰中被打敗」說得太過（留下的艦隊確實被毀），改寫。4) 梅索尼：原卡寫前 32 年，Livius 沒寫年份，查核者所知為前 31 年春，改成不寫死年份的「海戰之前（前 31 年開戰季）」。5) 譯名統一為凱撒里翁。6) 已開《功業錄》34（Lexundria）。未重開：英文維基〈Battle of Actium〉（船數範圍、Carter 的看法、梅索尼、希律王改投、尼科波利斯前 29 年建、宣戰經過都只依這一頁）、〈Chu–Han Contention〉。Livius 的「5 萬名水手」本輪摘要沒有回報，未能確認。" }
lens_status: 無直接論述
images:
- url: https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Castro_Battle_of_Actium.jpg/960px-Castro_Battle_of_Actium.jpg
  page: https://commons.wikimedia.org/wiki/File:Castro_Battle_of_Actium.jpg
  title: "《亞克興海戰》（後世想像）"
  creator: "勞雷斯·阿·卡斯特羅（Laureys a Castro）"
  year: "1672"
  holder: "英國皇家博物館格林威治館（國家海事博物館，倫敦）"
  license: "Public domain（PD-art）"
  caption: "17 世紀畫家想像的亞克興海戰，畫面是後人的想像，不是當時的記錄。"
  kind: 後世
---

## A1 交戰方與聯盟結構

屋大維（艦隊由阿格里帕指揮）對上安東尼與埃及女王克麗奧佩脫拉的聯軍，本質是羅馬內戰。[s1][s2] 屋大維讓元老院對克麗奧佩脫拉宣戰，把內戰包裝成「對外戰爭」，並把安東尼描繪成要為凱撒里翁建立君主制的人。[s1]

## A2 起因：結構與導火線

凱撒死後，掌權者之間的權力分配破裂，東西兩大陣營對立；屋大維掌握義大利與西方，安東尼掌握東方並與埃及結盟。[s1] 直接的導火線是元老院對克麗奧佩脫拉宣戰。[s1]

## A3 戰場與地理咽喉

戰場在希臘西岸安布拉基亞灣口、亞克興岬附近。[s1][s2] 阿格里帕先奪取伯羅奔尼撒西部的據點（維基百科提到攻下梅索尼），切斷安東尼經伯羅奔尼撒通往埃及的海陸補給，把安東尼的大軍困在灣內。[s1][s2]

## A4 兵力與軍事技術

估計：來源不一。Livius 給的數字是安東尼約 230 艘船、5 萬名水手，阿格里帕約 300 艘戰艦；維基百科列出安東尼 250–500 艘、屋大維 260–400 艘。[s1][s2] 安東尼的大型戰船不易被登船，但機動性不如屋大維一方較小、人手充足的利伯尼亞戰船。[s1]

## A5 後勤與補給

補給被切斷後，安東尼營中出現飢餓（Livius）、疾病與逃兵（維基百科），迫使他從海上突圍。[s1][s2]

## A6 財政與資源

來源不足。兩份來源都沒有詳述雙方的戰爭財源；可知的是埃及的資源支撐安東尼一方，而屋大維戰後取得克麗奧佩脫拉的財富（見元首制卡）。[s1]

## A7 關鍵轉折

- 海戰之前（前 31 年開戰季）：阿格里帕奪取伯羅奔尼撒西部據點，切斷補給。[s1][s2]
- 前 31 年 9 月 2 日：海戰；克麗奧佩脫拉的分艦隊（Livius：載著國庫）先穿過缺口出海，安東尼隨後率少數船隻離開。普魯塔克把這寫成她逃走、他追上去；也有學者主張這是預定的突圍（見史家怎麼吵）。[s1][s2][s3]
- 之後：留下的艦隊被擊敗、燒毀（Livius 引卡西烏斯·狄奧）；安東尼的陸軍投降或倒戈，希律王等盟友在冬季改投屋大維。[s1][s2]
- 前 30：屋大維圍攻亞歷山卓，安東尼與克麗奧佩脫拉自殺。[s1][s2]

## A8 結果

屋大維獲勝；Livius 的評價是安東尼「戰術上突圍成功、戰略上失敗」。[s2] 埃及成為羅馬行省。[s1]

## A9 長期影響

屋大維日後稱「奧古斯都」並統治超過四十年，史家一般把羅馬帝國的開端定在這個時期。[s1][s2] 勝利被大量紀念：尼科波利斯城（前 29 年建）、各地紀念碑，以及維吉爾的《埃涅阿斯紀》。[s1][s2] 屋大維自己在《功業錄》第 34 章說，內戰平息後他把國家交還給元老院和人民。[s4]

## A10 雙軌解讀

### 李彔

無直接論述。

### 哈拉瑞

無直接論述。

## A11 今日對照鉤子

「決戰之前，勝負已由補給線封鎖決定大半」；以及「把內部權力鬥爭包裝成對外戰爭」的政治敘事結構。[s1][s2]

## A12 不可類比的差異

這是同一個國家內部兩派將領的內戰，雙方都依賴個人效忠的軍隊；兵力數字各來源差距很大。[s1][s2]
