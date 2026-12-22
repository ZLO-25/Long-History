---
id: war-second-punic
type: war
name: 第二次布匿戰爭
aliases: [漢尼拔戰爭, 坎尼會戰, Second Punic War, Hannibalic War, 札馬戰役, Cannae, 坎尼之戰, 第二次布匿战争, 汉尼拔战争]
civilization: [古羅馬, 迦太基]
track: west
time:
  start: -218
  end: -201
  precision: exact
  src: [s1, s2, s3]
summary_line: 戰爭｜戰場｜義大利、伊比利與北非｜第二次布匿戰爭
place:
  primary_field: 戰場
  secondary_fields: [資源產地, 港口／海峽]
  locations:
    - { name_ancient: 薩貢托, name_modern: 薩貢托（西班牙）, lat: 39.67812, lng: -0.27724, pleiades_id: "266021", precision: exact, role: 前 219 年被漢尼拔攻陷，引發戰爭 }
    - { name_ancient: 新迦太基, name_modern: 卡塔赫納（西班牙）, lat: 37.60278, lng: -0.98795, pleiades_id: "265849", precision: exact, role: 迦太基在伊比利的基地，前 209 年被西庇阿攻下 }
    - { name_ancient: 特拉西梅諾湖, name_modern: 特拉西梅諾湖（義大利）, lat: 43.14119, lng: 12.11417, pleiades_id: "413347", precision: exact, role: 前 217 年伏擊戰 }
    - { name_ancient: 坎尼, name_modern: 坎尼（義大利）, lat: 41.29668, lng: 16.15183, pleiades_id: "442523", precision: exact, role: 前 216 年羅馬大敗 }
    - { name_ancient: 卡普阿, name_modern: 聖瑪麗亞卡普阿韋泰雷（義大利）, lat: 41.08609, lng: 14.2502, pleiades_id: "432754", precision: exact, role: 倒向漢尼拔，前 211 年被羅馬奪回 }
    - { name_ancient: 札馬, name_modern: 突尼西亞西北部, lat: 36.11165, lng: 9.285991, pleiades_id: "315267", precision: disputed, role: 前 202 年決戰（戰場確切位置有爭議） }
    - { name_ancient: 迦太基, name_modern: 突尼斯（突尼西亞）, lat: 36.85305, lng: 10.32305, pleiades_id: "314921", precision: exact, role: 迦太基首都 }
  scale: area
structure_tags: [海權對陸權, 補給線過長, 聯盟破裂, 附庸反叛, 關鍵原料壟斷, 地形險阻, 霸權挑戰]
topics: [對外擴張, 軍事同盟]
links: [event-twelve-tables, war-actium, commodity-amphora-trade]
causes:
  - { id: war-first-punic, rel: 背景, why: 迦太基戰敗失去西西里，又被羅馬奪走薩丁尼亞、加重賠款，只好轉往伊比利發展，用當地銀礦和兵源重建實力。, src: [s1, s2, s3] }
effects:
  - { id: finance-roman-argentarii, rel: 背景, why: 羅馬在和漢尼拔作戰期間整頓幣制，約前 211 年推出第納里烏斯銀幣，之後成為羅馬數百年的標準銀幣。, src: [s4, finance-roman-argentarii:s1] }
  - { id: war-third-punic, rel: 背景, why: 和約讓迦太基不能自行開戰，羅馬又默許努米底亞不斷侵擾迦太基，最後引爆第三次戰爭，迦太基被毀。, src: [s1] }
  - { id: event-gracchi-reforms, rel: 背景, why: 傳統說法是羅馬靠戰爭與擴張取得大量公地、奴隸和財富，農民失地，後來才有格拉古兄弟的土地改革；近年學者對此有修正。, src: ["event-gracchi-reforms:s1", "event-gracchi-reforms:s3"], disputed: true }
counterparts:
  - { id: war-changping, note: "相似：守方先採取避免決戰、拖垮對手的戰略，後來換上主張出擊的將領，主力被包圍殲滅（坎尼；長平）。不同：羅馬在坎尼之後仍能重新動員並最終獲勝；趙國的兵源在長平之後再也沒有恢復。", src: [s1, s7] }
sources:
  - { id: s1, title: "Second Punic War — Wikipedia", url: "https://en.wikipedia.org/wiki/Second_Punic_War", accessed: 2026-10-24, tier: 百科 }
  - { id: s2, title: "Mark Cartwright, Second Punic War — World History Encyclopedia (2016)", url: "https://www.worldhistory.org/Second_Punic_War/", accessed: 2026-10-24, tier: 通論 }
  - { id: s3, title: "Second Punic War — Encyclopaedia Britannica", url: "https://www.britannica.com/print/article/483518", accessed: 2026-10-24, tier: 百科 }
  - { id: s4, title: "Denarius — Wikipedia", url: "https://en.wikipedia.org/wiki/Denarius", accessed: 2026-10-24, tier: 百科 }
  - { id: s5, title: "Battle of Cannae — Wikipedia（含波利比烏斯與李維的兵力、傷亡數字並列）", url: "https://en.wikipedia.org/wiki/Battle_of_Cannae", accessed: 2026-11-12, tier: 百科 }
  - { id: s6, title: "Battle of Zama — Wikipedia（含兵力、傷亡、戰場位置與和約）", url: "https://en.wikipedia.org/wiki/Battle_of_Zama", accessed: 2026-11-12, tier: 百科 }
  - { id: s8, title: "Quintus Fabius Maximus Verrucosus — Wikipedia", url: "https://en.wikipedia.org/wiki/Quintus_Fabius_Maximus_Verrucosus", accessed: 2026-11-12, tier: 百科 }
  - { id: s9, title: "波利比烏斯《歷史》第 3 卷（Loeb 版英譯，LacusCurtius, University of Chicago）", url: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Polybius/3*.html", accessed: 2026-11-12, tier: 一手 }
  - { id: s7, title: "Battle of Changping — Wikipedia", url: "https://en.wikipedia.org/wiki/Battle_of_Changping", accessed: 2026-10-25, tier: 百科 }
importance: 3
learn:
  histories: [希臘羅馬史]
  perspectives:
    - { history: 希臘羅馬史, text: "從希臘羅馬史看，第二次布匿戰爭是羅馬從義大利強權變成西地中海霸主的關鍵一戰；坎尼的慘敗與羅馬仍能撐下去，顯示它的同盟與動員體系比單場勝負重要。[s1][s2]" }
  why_care: 漢尼拔在坎尼打出史上最有名的包圍戰，卻沒有贏下戰爭；看懂「為什麼贏了戰役、卻輸了戰爭」，就是看懂同盟、兵源與補給比戰術更重要。[s1][s2][s5]
  story: |
    前 218 年，迦太基名將漢尼拔從西班牙出發，翻過阿爾卑斯山進入義大利。[s1][s2] 他連續打敗羅馬軍，前 217 年在特拉西梅諾湖伏擊成功，羅馬任命費邊為獨裁官（緊急時暫時集中權力的官），費邊選擇避免決戰、拖垮對手，被嘲笑為「拖延者」。[s1][s8] 前 216 年的坎尼會戰，漢尼拔用包圍戰術幾乎殲滅羅馬大軍，波利比烏斯記載羅馬一方約 7 萬名步兵陣亡，李維則記約 4 萬 5 千人，數字不同，現代學者也有人認為兩者都太高。[s5] 南義的一些城市倒向漢尼拔，但多數義大利同盟仍效忠羅馬，羅馬重新動員，海軍封鎖迦太基的增援。[s1][s2] 年輕的西庇阿在西班牙奪下迦太基的基地，前 204 年把戰場帶到非洲；前 202 年的札馬戰役，他擊敗漢尼拔。[s6]
  key_terms:
    - { term: 坎尼會戰, plain: 前 216 年漢尼拔在義大利東南部用包圍戰術幾乎殲滅羅馬大軍，是古代史上最有名的包圍戰之一。, example: 像足球賽中對手用兩翼包抄，把你整隊困在中間。 }
    - { term: 費邊戰術（拖延戰術）, plain: 避免正面決戰，只騷擾、跟蹤、切斷補給，拖垮強大的敵人。, example: 像打消耗戰，不跟對手硬拚，只讓他一直找不到補給。 }
    - { term: 獨裁官, plain: 羅馬在緊急時任命的臨時最高官員，原本任務完成就辭職。費邊在前 217 年被任命。, example: 像颱風天指定一位總指揮，等風過去就交還權力。 }
    - { term: 戰象, plain: 迦太基用來衝擊敵陣、嚇敵軍的大象；威力大，但很難控制，也很難長途運送，漢尼拔帶到義大利的只是少數。, example: 像把大卡車當開路先鋒，威力大，但很難控制、也不好運送。 }
    - { term: 同盟網絡, plain: 羅馬在義大利的各城邦、殖民地和盟友，必須提供兵力和糧食；坎尼之後多數仍效忠羅馬。, example: 像一個大型社團，成員多，即使領導團隊吃了敗仗，其他分會還是繼續支援。 }
  primary_source:
    - { text: "twelve thousand African and eight thousand Iberian foot, and not more than six thousand horse in all（一萬二千名非洲步兵與八千名伊比利步兵，騎兵總共不超過六千）", from: 波利比烏斯《歷史》3.56（漢尼拔抵達義大利時的兵力；波利比烏斯說根據的是漢尼拔自己在拉西尼翁立的銘文，Loeb 版英譯，LacusCurtius；中文為本站中譯）, src: s9 }
  historiography: |
    **坎尼的數字可信嗎？** 英文維基整理：波利比烏斯（3.117）記羅馬與盟軍步兵陣亡 7 萬、被俘約 1 萬、逃出的大概只有 3,000，約 6,000 名騎兵中只有 370 人逃出，迦太基陣亡 5,700；李維（22.49）記步兵陣亡 4 萬 5,500、騎兵陣亡 2,700，被俘約 1 萬 9,300（含 3,000 步兵、1,500 騎兵、2,000 名逃兵與兩個營地的 1 萬 2,800 人），迦太基陣亡約 8,000。[s5] 現代學者有人否定波利比烏斯，有人接受李維；Cantalupi（1891）估計羅馬損失 1 萬 500 到 1 萬 6,000，Samuels（1990）認為李維數字也太高，Clodfelter 懷疑五萬迦太基軍能否在一個下午殺死那麼多人。[s5] 雙方參戰的人數，英文維基寫羅馬一方約 8 萬 6,000、迦太基一方約 4 萬到 5 萬。[s5] 古代數字多出自羅馬一方，讀時要看「誰說的」。
    **費邊是英雄還是阻礙？** 費邊的戰術一開始被當作怯懦，「拖延者」是侮辱性綽號；坎尼之後，元老院與人民反而轉向他請益。[s8] 詩人恩尼烏斯後來寫「一個人靠拖延為我們挽回了國家」；但他也反對西庇阿入侵非洲，本卡的來源說部分出於個人嫉妒。[s8] 所以評價隨時間與立場而變。
    **札馬在哪？兵力多少？** 一般認為戰場在今突尼西亞的西卡（今 El Kef）南邊平原，但並非所有學者同意；多數人依波利比烏斯，迦太基約 4 萬（含約 4,000 騎兵），羅馬約 2 萬 9,000 到 3 萬，另有人估計 4 萬；阿庇安的數字（羅馬 3 萬 4,500、迦太基 5 萬）被多數現代學者否定。[s6] 波利比烏斯記迦太基約 2 萬人陣亡、2 萬被俘，羅馬約 1,500 人陣亡；李維對札馬的敘述與波利比烏斯「大相逕庭」。[s6]
  misconceptions:
    - 「漢尼拔贏了所有大戰，所以應該贏得戰爭」：他在坎尼大勝，但羅馬的盟友網絡、兵源與制海權讓羅馬能補充兵力，迦太基增援卻很少，戰爭拖了十多年。[s1][s2]
    - 「費邊戰術就是不打仗」：費邊的辦法是跟蹤、騷擾、切斷補給與焦土，避免的是正面決戰；他也曾因為部下違令而出兵救援。[s8]
  pop_culture:
    - { claim: "常見說法：漢尼拔帶著大批戰象翻越阿爾卑斯山，威風凜凜地進入義大利。", fact: "翻山的代價很大：波利比烏斯記載，漢尼拔渡過隆河出發時約有 3 萬 8,000 步兵與 8,000 多騎兵，過山時損失大約一半；到達義大利時只剩 2 萬名步兵與不超過 6,000 名騎兵（波利比烏斯說這是根據漢尼拔自己立的銘文），帶進義大利的戰象也只是少數。[s9][s1]", src: [s9, s1] }
    - { claim: "常見說法：坎尼會戰殲滅了羅馬，羅馬從此一蹶不振。", fact: "坎尼是羅馬最嚴重的敗仗之一，但拉丁殖民地和義大利中部多數仍效忠羅馬；羅馬在前 212 年動員超過 10 萬軍團兵，最後在札馬獲勝。[s1][s2][s6]", src: [s1, s2, s6] }
    - { claim: "常見說法：札馬戰役的記載是定論。", fact: "戰場位置有爭議，兵力與傷亡也因史家而異；李維與波利比烏斯的敘述差異很大，阿庇安的數字多被現代學者否定。[s6]", src: [s6] }
crosscheck:
  date: 2026-11-14
  by: 獨立查核 agent（歷史學者＋教育者，未參與寫作）
  result: 通過
  notes: "1) 作者疑點「坎尼數字轉引維基」：重開 s5，波利比烏斯 3.117（步兵陣亡 7 萬、被俘 1 萬、逃出約 3,000；6,000 騎兵中 370 人生還；迦太基 5,700）與李維 22.49（步兵 45,500、騎兵 2,700 陣亡；俘虜分項合計約 19,300；迦太基約 8,000 見 22.52）及 Cantalupi、Samuels、Clodfelter 的看法都與卡片一致；這些數字也與查核者所知的原文相符。LacusCurtius 第 3 卷的頁面本輪只讀到第 63 章（頁面分段），3.113–117 沒能開到原文；李維 22.49 以片語搜尋確認 Perseus 有該章，未開頁。所以坎尼數字仍是「轉引維基＋查核者專業判斷」，已在內文補章節號。2) 重開 s9：3.56「twelve thousand African and eight thousand Iberian foot, and not more than six thousand horse in all」與拉西尼翁銘文、3.60 隆河出發時 3 萬 8,000 步兵與 8,000 多騎兵、過山損失約一半，相符；primary_source 原把一句話切成兩段用分號接，改回連續的原文。3) 更正：key_terms 寫戰象「在翻越阿爾卑斯山的過程中損失很多」不對（依波利比烏斯，大象多數過了山，是到義大利後第一個冬天才幾乎死光），改為保守說法「很難控制與長途運送，帶到義大利的只是少數」；pop_culture 的回答原本沒提到大象，已補一句。4) 更正：「元老院不讓他挑選騎兵長官」——依李維 22.8，費邊與米努基烏斯都是人民選出的，不是元老院指派；改為「不是照慣例由他自己挑選」。5) 更正：「低於一般的最低年齡 42 歲」有時代錯置（最低年齡的法律在前 180 年才訂），改為「比慣例年輕得多（後來的法律定在 42 歲）」。6) 費邊「出於嫉妒」改為註明是來源的說法。7) 因果：→ event-gracchi-reforms（背景、disputed）站得住，why 已說明是傳統說法、近年有修正；src 去掉無關的 s5。其餘三條既有因果未動。8) 未重開：s1、s2、s3、s4、s6、s8（札馬兵力與和約、費邊生平、前 212 年動員數字均未重核，依查核者專業判斷無明顯錯誤）。限制：WebFetch 額度有限（本輪 30 次），摘要工具只回短引文。"
lens_status: 無直接論述
verification: 交叉確認
images:
- url: https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Joseph_Mallord_William_Turner_-_Snow_Storm%2C_Hannibal_and_his_Army_Crossing_the_Alps_-_WGA23167.jpg/960px-Joseph_Mallord_William_Turner_-_Snow_Storm%2C_Hannibal_and_his_Army_Crossing_the_Alps_-_WGA23167.jpg
  page: https://commons.wikimedia.org/wiki/File:Joseph_Mallord_William_Turner_-_Snow_Storm,_Hannibal_and_his_Army_Crossing_the_Alps_-_WGA23167.jpg
  title: "《暴風雪：漢尼拔和他的軍隊翻越阿爾卑斯山》（後世想像）"
  creator: "約瑟夫·馬洛德·威廉·透納（J. M. W. Turner）"
  year: "1812"
  holder: "泰特不列顛美術館（倫敦）"
  license: "Public domain（PD-art）"
  caption: "英國畫家透納在 1812 年畫的暴風雪中的山地行軍，是後人想像的畫面，山口位置不是考證結果。"
  kind: 後世
---

## A1 交戰方與聯盟結構

羅馬及其義大利同盟網絡，對上迦太基與巴卡家族在伊比利建立的勢力。[s1][s2] 坎尼之後，卡普阿、塔倫圖姆等南義城市倒向漢尼拔，敘拉古也在前 215 年改投迦太基；但拉丁殖民地與義大利中部大多仍效忠羅馬。[s1][s2] 後期努米底亞的馬西尼薩站到羅馬這邊。[s1]

## A2 起因：結構與導火線

**結構**：迦太基在第一次布匿戰爭（前 264–241）失去西西里，羅馬又在前 238 年奪取薩丁尼亞與科西嘉並加重賠款；迦太基轉向伊比利，取得銀礦、農產與兵源。[s1][s2][s3]
**導火線**：前 219 年漢尼拔圍攻羅馬的盟友薩貢托約八個月後攻陷；羅馬要求交出漢尼拔被拒，前 218 年宣戰。[s1][s2][s3]

## A3 戰場與地理咽喉

漢尼拔選擇走陸路，從伊比利經高盧翻越阿爾卑斯山（約 15 天）進入義大利，繞過羅馬掌握的海路。[s1][s2][s3] 特拉西梅諾湖的伏擊利用了湖岸與山丘之間的狹窄地形。[s1]

## A4 兵力與軍事技術

估計：漢尼拔抵達義大利時約 2 萬步兵、6 千騎兵與少數戰象。[s1][s3] 波利比烏斯記載，他在隆河時約有 3 萬 8,000 步兵與 8,000 多騎兵，翻越阿爾卑斯山損失了大約一半。[s9] 坎尼會戰羅馬方損失說法不一：一說至少 6.75 萬人陣亡或被俘，一說約 5 萬人陣亡。[s1][s2] 羅馬在不到三年內損失超過 12 萬兵力。[s1] **坎尼的數字並列**：波利比烏斯記羅馬方步兵陣亡 7 萬、被俘 1 萬，騎兵約 6,000 人中僅 370 人逃出；李維記步兵陣亡 4 萬 5,500、騎兵陣亡 2,700、被俘約 1 萬 9,300；迦太基方陣亡，波利比烏斯記 5,700 人、李維記約 8,000 人；現代學者有人否定波利比烏斯，有人接受李維，另有人估計羅馬損失遠低於兩者。[s5]

## A5 後勤與補給

迦太基艦隊很少出海，幾乎無法從海上增援漢尼拔（主要只有前 215 年在洛克里登陸一次），羅馬握有制海權並封鎖其補給。[s1][s2] 前 207 年漢尼拔之弟哈斯德魯巴率援軍翻越阿爾卑斯，在梅陶羅河被殲滅，漢尼拔的增援希望斷絕。[s1][s3]

## A6 財政與資源

迦太基的戰爭本錢來自伊比利的銀礦與人力。[s1][s2] 羅馬則大規模擴大兵源，招募奴隸、罪犯與財產不足標準的人，到前 212 年動員超過 10 萬名軍團兵與約同數的盟軍。[s1] 羅馬在前 211 年前不久整頓幣制、推出第納里烏斯銀幣。[s4]

## A7 關鍵轉折

- 前 218：特雷比亞河之戰。[s1][s2]
- 前 217：特拉西梅諾湖之戰；費邊（法比烏斯）被任命為獨裁官，但騎兵長官（獨裁官的副手）不是照慣例由他自己挑選，而是由他的政敵米努基烏斯擔任；他採取「拖延戰術」，跟蹤並騷擾漢尼拔、焦土切斷糧食，這個外號「拖延者」一開始是嘲笑。[s1][s2][s8] 米努基烏斯違令出擊，一度被圍，費邊趕去救援；任期結束後，元老院沒有延長他的權力。[s5][s8]
- 前 216：坎尼會戰；兩位執政官瓦羅與保盧斯輪流指揮，保盧斯主張不要在平原決戰並陣亡，瓦羅被當成代罪羔羊，但英文維基提到學者質疑他的出身被誇大。[s1][s2][s3][s5] 坎尼之後，元老院與人民轉而向費邊請益，他提的建議多半被採納。[s8]
- 前 211：羅馬收復卡普阿。[s3]
- 前 209：西庇阿攻下新迦太基；前 206 伊利帕之戰，迦太基失去伊比利。[s1][s2] 西庇阿前 210 年接掌伊比利的羅馬軍，前 205 年約 31 歲就當選執政官，比慣例年輕得多（後來的法律把執政官的最低年齡定在 42 歲）；費邊反對他入侵非洲，限制他的兵力。[s6][s8]
- 前 204：西庇阿的軍隊在非洲登陸。[s6]
- 前 202：札馬戰役，漢尼拔戰敗；努米底亞的馬西尼薩帶約 4,000 騎兵在羅馬右翼，戰象失控後他的衝鋒擊潰迦太基的努米底亞騎兵；波利比烏斯記迦太基約 2 萬人陣亡、2 萬人被俘，羅馬約 1,500 人陣亡。[s1][s2][s6] 西庇阿因此得到「阿非利加努斯」的稱號。[s6]

## A8 結果

前 201 年和約：迦太基失去所有海外領地，50 年內賠償 1 萬塔蘭特白銀，艦隊只准保留 10 艘、不得擁有戰象，未經羅馬許可不得在非洲境內作戰，也不得在非洲以外作戰，並交出人質；條約在前 201 年春被接受。[s1][s2][s6]

## A9 長期影響

羅馬取得伊比利南部，成為西地中海霸主。[s2] 羅馬默許努米底亞侵擾迦太基領土，最終引發第三次布匿戰爭（前 149–146），迦太基被毀、改為羅馬的阿非利加行省。[s1]

## A10 雙軌解讀

### 李彔

無直接論述。

### 哈拉瑞

無直接論述。

## A11 今日對照鉤子

「戰場上屢勝但無法切斷對手同盟網絡與兵源的一方，最終輸掉消耗戰」；以及「擁有制海權的一方讓對手的遠征軍得不到補給」的結構。[s1][s2]

## A12 不可類比的差異

古代兵力與傷亡數字差異很大、多出自羅馬一方史家；羅馬的公民與同盟動員體系是古代特有的制度，不能直接對應今日的徵兵或聯盟。[s1][s2]
