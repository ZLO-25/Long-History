---
id: event-augustan-principate
type: event
name: 奧古斯都元首制
aliases: [奧古斯都, 屋大維, 元首制, 羅馬和平, Pax Romana, Augustus, Principate, Princeps, 奥古斯都元首制]
civilization: [古羅馬]
track: west
time:
  start: -27
  end: 14
  precision: exact
  src: [s1, s2]
summary_line: 大事｜宮廷／政治中心｜羅馬｜奧古斯都元首制
place:
  primary_field: 宮廷／政治中心
  locations:
    - { name_ancient: 羅馬, name_modern: 羅馬（義大利）, lat: 41.88997, lng: 12.49125, pleiades_id: "423025", precision: exact, role: 元老院授予「奧古斯都」稱號 }
    - { name_ancient: 羅馬廣場, name_modern: 羅馬（義大利）, lat: 41.89161, lng: 12.48719, pleiades_id: "502866838", precision: exact, role: 共和制度的舞台 }
  scale: point
structure_tags: [制度包裝延續, 強人繞過制度, 政治宣傳工程, 慢變結構]
topics: [統一與中央集權, 內戰]
links: [war-actium, event-rubicon, building-forum-romanum, building-pantheon, commodity-egypt-grain, war-teutoburg]
causes:
  - { id: war-actium, rel: 促成, why: 亞克興與亞歷山卓之戰結束內戰，屋大維成為唯一掌握大軍的人，有實力重新安排羅馬政體。, src: [s2] }
  - { id: event-rubicon, rel: 背景, why: 凱撒帶兵渡河開了「軍隊效忠將領、壓過共和法律」的先例，奧古斯都也靠士兵向他個人效忠來掌權。, src: [s2, "event-rubicon:s1"] }
effects:
  - { id: war-teutoburg, rel: 背景, why: 奧古斯都時期羅馬向萊茵河以東擴張、派瓦魯斯治理日耳曼尼亞，才有後來的條頓堡慘敗。, src: ["war-teutoburg:s1", "war-teutoburg:s2"] }
  - { id: event-pax-romana, rel: 促成, why: 元首制結束了長年內戰，軍隊只效忠皇帝一人，帝國進入約兩百年相對和平的時期。, src: [s2] }
counterparts:
  - { id: event-han-inherits-qin, note: "相似：新統治者沿用前一體制的權力機器，卻刻意包裝成與前任不同。不同：奧古斯都保留共和的名義與官職，實質上建立君主制；漢朝延續的本來就是秦的皇帝集權體制。", src: [s1, s6] }
  - { id: event-wang-mang-reform, note: "相似：朝廷內部的權臣以恢復理想古制為號召取得最高權力。不同：奧古斯都保留舊制度外殼、實際變動有限，政權延續數百年；王莽大幅改變土地、奴婢與貨幣制度，14 年就覆亡。", src: [s1, s7] }
sources:
  - { id: s1, title: "Principate — Wikipedia", url: "https://en.wikipedia.org/wiki/Principate", accessed: 2026-10-24, tier: 百科 }
  - { id: s2, title: "Donald L. Wasson, The Principate of Augustus — World History Encyclopedia (2024)", url: "https://www.worldhistory.org/article/2363/the-principate-of-augustus/", accessed: 2026-10-24, tier: 通論 }
  - { id: s4, title: "Sapiens 帝國篇章摘要（LitCharts）", url: "https://www.litcharts.com/lit/sapiens/chapter-11-imperial-visions", accessed: 2026-10-24, tier: 摘要 }
  - { id: s5, title: "Sameer Bajaj，Nexus（哈拉瑞《連結》）讀書筆記", url: "https://sameerbajaj.com/nexus/", accessed: 2026-10-25, tier: 摘要 }
  - { id: s6, title: "Han dynasty — Wikipedia", url: "https://en.wikipedia.org/wiki/Han_dynasty", accessed: 2026-10-25, tier: 百科 }
  - { id: s7, title: "Wang Mang — Wikipedia", url: "https://en.wikipedia.org/wiki/Wang_Mang", accessed: 2026-10-25, tier: 百科 }
  - { id: s8, title: "奧古斯都《神君奧古斯都功業錄》（Res Gestae）第 34、35 章，Shipley 英譯 — Lexundria", url: "https://lexundria.com/aug_anc/0-39/ship", accessed: 2026-11-12, tier: 一手 }
  - { id: s9, title: "Cassius Dio, Roman History, Book 53（Cary 英譯；本卡用 53.12–13、16、32）— LacusCurtius", url: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/53*.html", accessed: 2026-11-14, tier: 一手 }
  - { id: s10, title: "Cassius Dio, Roman History, Book 54（Cary 英譯；本卡用 54.10、54.14）— LacusCurtius", url: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/54*.html", accessed: 2026-11-14, tier: 一手 }
importance: 3
learn:
  histories: [希臘羅馬史]
  perspectives:
    - { history: 希臘羅馬史, text: "從希臘羅馬史看，奧古斯都沒有廢掉共和，而是留下共和的招牌、把實權集中到自己手上；這套做法讓羅馬在不叫「帝國」的名義下變成帝國。[s1][s2]" }
  why_care: 「第一公民」聽起來像普通頭銜，卻是史上最成功的包裝之一：名義上保留共和，實際上權力集中；要看懂今天「形式還在、實質改變」的政治，這是最經典的例子。[s1][s2][s8]
  story: |
    前 31 年亞克興海戰之後，屋大維成為唯一握有大軍的人。[s2] 他在《功業錄》裡寫，自己在內戰平息、得到眾人同意掌握全局之後，把國家交還給元老院和羅馬人民；元老院為此給了他「奧古斯都」的稱號。[s8] 前 27 年，他接受十年期的行省指揮權，等於仍握有大部分軍團。[s1][s2] 他不當國王，自稱「第一公民」（princeps），元老院、官職、公民大會都還在。[s1][s2] 他在《功業錄》又說，那之後自己論地位在眾人之上，但權力不比同僚多。[s8] 可是軍團向他個人宣誓效忠，元老院失去外交、財政與戰爭的控制權。[s1][s2] 到公元 14 年他死時，沒有人再把羅馬當成單純的共和國了。[s2]
  key_terms:
    - { term: 第一公民（princeps）, plain: 原意是「領頭的公民」，本來是對有聲望的貴族的稱呼；奧古斯都借用它，後來變成對羅馬單一統治者的稱呼，不是一個正式的官職或皇帝頭銜。, example: 像班上大家公認最有威望的同學，而不是正式的班長。 }
    - { term: 元首制（Principate）, plain: 從奧古斯都開始、保留共和外表的統治方式；史家用這個詞稱呼帝國早期。, example: 像公司招牌沒換，但所有決定都由同一個人拍板。 }
    - { term: 共和外殼, plain: 元老院、官職、公民大會等舊制度的名稱與程序都留著，實權卻轉移。, example: 像學生會還在開會，但預算都是校長說了算。 }
    - { term: 大治權（imperium maius）, plain: 比所有總督都高的指揮權，讓他能管所有行省。, example: 像班導師的指令高過各科老師。 }
    - { term: 保民官權力, plain: 保民官原本是保護平民的官員，能否決議案；奧古斯都拿到這個權力，但不當保民官。, example: 像有班會否決權，卻不擔任幹部。 }
  primary_source:
    - text: "I transferred the republic from my own control to the will of the senate and the Roman people.（我把國家從我個人的掌控，交還給元老院和羅馬人民的意志。）"
      from: 奧古斯都《功業錄》第 34 章（Shipley 英譯；中文為本站摘譯）
      src: s8
  historiography: |
    **這是共和的延續，還是偽裝的君主制？** 蒙森把元首制看成皇帝與元老院共享權力的憲政安排；現代史家多半視為君主制的一種變體。[s1] 維基百科也說，這種自稱「共和」的外表是在替專制政體遮掩。[s1]
    **奧古斯都自己怎麼說？** 他在《功業錄》強調自己把國家交還給人民，且論權力不比同僚多；這是他自己寫的政治自述，不能當成中立的紀錄。[s8][s2]
    **關鍵權力哪一年到手？** 羅馬史家卡西烏斯·狄奧把終身的保民官權力、終身的總督級指揮權，以及「在各行省高於當地總督的權力」都記在前 23 年；前 19 年，他說奧古斯都又得到終身的執政官權力。[s9][s10] 另一篇通論（WHE 的奧古斯都人物條目）把「大治權」寫在前 19 年；本站這張卡和奧古斯都人物卡都依狄奧放在前 23 年。「imperium maius」是後世學者慣用的名稱，前 23 年拿到的權力範圍到底多大，學者仍在討論。[s1]
  misconceptions:
    - 「第一公民（princeps）是奧古斯都發明的皇帝頭銜。」princeps 原是對有威望公民的稱呼，他借用它來避開「國王」的忌諱；後來才演變成單一統治者的稱呼，軍事性的 imperator 意義也逐漸壓過公民的味道。[s1][s2]
    - 「共和在前 27 年就結束了。」制度名稱與官職繼續存在，是實權慢慢集中，不是某一天宣布廢除。[s1][s2]
  pop_culture:
    - { claim: "常見說法：奧古斯都登基稱帝，共和國於是結束。", fact: "奧古斯都沒有稱王，他在《功業錄》裡說自己把國家交還給元老院與人民，並自稱「第一公民」；元老院、官職、公民大會都保留，但實權集中在他手上。[s1][s2][s8]", src: [s1, s2, s8] }
verification: 交叉確認
crosscheck: { date: 2026-11-14, by: 獨立查核 agent（歷史學者＋教育者，未參與寫作）, result: 通過, notes: "1) 作者疑點 imperium maius 年份：已開 LacusCurtius 卡西烏斯·狄奧 53.32（前 23 年：終身保民官權力、終身總督級指揮權、在各行省高於當地總督）與 54.10（前 19 年：終身執政官權力、坐在兩位執政官之間）。本卡 C2 原寫前 23 年是對的，先前被改成「來源不一（人物卡採前 19 年）」；現在人物卡已改為前 23 年，本卡改回並補前 19 年一行，兩卡一致。2) 狄奧 53.12–13（弱省歸元老院、強省自留、為期十年）、53.16（奧古斯都稱號）與 C2 第一次安排相符；54.14（前 18 年元老院定為六百人）補入 C4，原卡只寫減至 800。3) 已開 Lexundria《功業錄》34、35：引文與「地位高過眾人、職權不比同僚多」「第十三次執政官任內獲國父稱號」相符；「後來更偏好國父稱號」沒有依據，改為前 2 年得到。未重開：英文維基〈Principate〉（蒙森的看法、princeps 原意、失去外交財政戰爭控制權）、WHE〈The Principate of Augustus〉（禁衛軍九個大隊、軍團 60 減為 28、元老院 1,000 減為 800、前 31–前 23 連任執政官）、哈拉瑞相關兩份摘要、〈Han dynasty〉〈Wang Mang〉。「前 2 年」是查核者由第十三次執政官任期換算。" }
lens_status: 依公開資料推論，未對照原書
images:
- url: https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/The_Temple_of_Augustus_and_Rome_with_the_Res_Gestae_Divi_Augusti_%28%22Deeds_of_the_Divine_Augustus%22%29_inscribed_on_the_walls_of_the_cella%2C_Ancyra%2C_Ankara_%28Turkey%29_%2825489757424%29.jpg/960px-thumbnail.jpg
  page: https://commons.wikimedia.org/wiki/File:The_Temple_of_Augustus_and_Rome_with_the_Res_Gestae_Divi_Augusti_(%22Deeds_of_the_Divine_Augustus%22)_inscribed_on_the_walls_of_the_cella,_Ancyra,_Ankara_(Turkey)_(25489757424).jpg
  title: "安卡拉的奧古斯都與羅馬神殿，牆上刻著《功業錄》"
  creator: "佚名（古羅馬建築與銘文）；Carole Raddato（攝影）"
  year: "公元 1 世紀（銘文刻於奧古斯都死後）"
  holder: "安卡拉（土耳其）"
  license: "CC BY-SA 2.0（照片）；建築與銘文為公有領域"
  caption: "今天土耳其安卡拉的奧古斯都與羅馬神殿（外面搭著保護用的鋼架）。奧古斯都自述一生的《功業錄》就刻在這座神殿的牆上，有拉丁文和希臘文譯本，是這份文件保存最完整的一份。"
  kind: 今貌
---

## C1 背景

凱撒遇刺後的內戰在亞克興與亞歷山卓結束，屋大維成為唯一掌握大軍的人；從前 31 到前 23 年他連續擔任執政官。[s2]

## C2 經過

**前 27 年（第一次安排）**：屋大維表面上把權力「交還」元老院，再接受為期十年、對不穩定行省的指揮權，等於掌握了大部分軍團；元老院授予他「奧古斯都」這個帶宗教權威的稱號。[s1][s2]
**前 23 年（第二次安排）**：他辭去執政官，但取得高於所有總督的「大治權」與終身保民官權力，可以召集並否決元老院與公民大會。[s1][s2][s9]
**前 19 年**：他又得到終身的執政官權力，可以坐在兩位執政官中間。[s10]

## C3 關鍵人物與群體

奧古斯都、元老院、軍團士兵與退伍軍人；新設的禁衛軍（9 個大隊、每隊 500 人）負責保護皇帝。[s1][s2]

## C4 制度或機制變化

**名稱不變、實權改變**：元老院、各級官職、公民大會與 SPQR 標語都保留，但元老院失去外交、財政與戰爭的控制權，人數由約 1,000 人減到約 800 人；前 18 年再整頓一次，狄奧說最後定為 600 人。[s1][s2][s10] 他自稱「第一公民」（princeps）而非國王，前 2 年又得到「國父」稱號（《功業錄》第 35 章記載元老院、騎士階級與全體人民授予他這個稱號）。[s1][s2][s8] 他在《功業錄》第 34 章還寫道：自從那時起，他論地位高過眾人，但權力不比同僚多。[s8] 這是他自己的說法，不能當成中立紀錄。 軍團由 60 個縮減為 28 個，士兵向他個人宣誓效忠。[s2]

## C5 受益者與受損者

受損者是元老貴族的實權；受益者包括依附他的軍人、退伍軍人，以及受惠於和平的行省。[s1][s2] 埃及的財富與他的私人財產支撐了龐大的恩庇網絡。[s1]

## C6 直接結果

他統治到西元 14 年。[s2] 留下第一人稱的功績自述《神君奧古斯都功業錄》，第 34 章說他把國家交還給元老院與人民。[s2][s8]

## C7 長期影響

所謂「羅馬和平」約從前 27 年延續到西元 180 年。[s2] 元首制作為體制一直延續到 3 世紀後期；蒙森把它看作皇帝與元老院共治的憲政體制，現代史家多半把它視為君主制的一種變體。[s1]

## C8 雙軌解讀

### 李彔

無直接論述。

### 哈拉瑞

依讀書筆記，哈拉瑞在《連結》中舉奧古斯都等皇帝為例，認為羅馬失去民主不是皇帝刻意破壞，而是帝國太大、資訊技術無法支撐有意義的公共討論；羅馬的宣傳也把皇帝塑造成神聖、不會犯錯 [s5]。依公開摘要，他也把帝國看成能跨越疆域與統治者更替而延續的「強大虛構」[s4]。

## C9 今日對照鉤子

「保留原有制度名稱與程序，實際權力集中到一個職位」的結構；以及以軍隊個人效忠與財政恩庇維持權力。[s1][s2]

## C10 不可類比的差異

羅馬沒有成文憲法、沒有現代政黨與普選；「共和制度」在羅馬的意義與今日不同。[s1]
