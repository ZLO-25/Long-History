---
id: war-american-revolution
type: war
name: 美國獨立戰爭
aliases: [美國革命, 美國革命戰爭, American Revolutionary War, 華盛頓, George Washington, 列星頓與康科德, 約克鎮戰役, 薩拉托加戰役, American War of Independence, 巴黎和約 1783, 拉法葉, 法美同盟, Revolutionary War, 約克鎮圍城, Treaty of Paris 1783, 大陸幣, Continental currency, Franco-American alliance, Lafayette, 美国独立战争]
civilization: [美國（建國初期）, 英國, 法國, 西班牙, 荷蘭]
track: west
time:
  start: 1775
  end: 1783
  precision: exact
  src: [s1, s3, s5]
summary_line: 戰爭｜戰場｜北美十三殖民地｜美國獨立戰爭
place:
  primary_field: 戰場
  secondary_fields: [宮廷／政治中心]
  locations:
    - { name_ancient: 列星頓, name_modern: 美國麻薩諸塞州列星頓, lat: 42.4473, lng: -71.2245, precision: schematic, role: 1775 年 4 月 19 日首次交火處（座標為鎮中心）, src: [s11] }
    - { name_ancient: 康科德, name_modern: 美國麻薩諸塞州康科德, lat: 42.4604, lng: -71.3489, precision: schematic, role: 英軍搜查民兵軍火的目的地（座標為鎮中心）, src: [s11] }
    - { name_ancient: 薩拉托加, name_modern: 美國紐約州薩拉托加（今國家歷史公園一帶）, lat: 42.9970, lng: -73.6330, precision: schematic, role: 1777 年 10 月薩拉托加戰役戰場（伯戈因部在北方約 12 公里處投降，座標取戰場）, src: [s8] }
    - { name_ancient: 費城, name_modern: 美國賓夕法尼亞州費城, lat: 39.9526, lng: -75.1652, precision: schematic, role: 大陸會議所在地、1777 年被英軍占領, src: [s1] }
    - { name_ancient: 查爾斯頓, name_modern: 美國南卡羅來納州查爾斯頓, lat: 32.7765, lng: -79.9311, precision: schematic, role: 1780 年 5 月被英軍攻陷（座標為市中心）, src: [s1] }
    - { name_ancient: 約克鎮, name_modern: 美國維吉尼亞州約克鎮, lat: 37.2388, lng: -76.5097, precision: exact, role: 1781 年 10 月 19 日康瓦利斯投降處, src: [s7] }
    - { name_ancient: 巴黎, name_modern: 法國巴黎, lat: 48.8566, lng: 2.3522, precision: schematic, role: 1783 年 9 月 3 日簽訂《巴黎和約》（座標為市中心）, src: [s3, s5] }
  scale: area
structure_tags: [外部勢力介入, 海權對陸權, 補給線過長, 戰爭融資, 貨幣貶值, 債務擴張, 革命與政權更替]
topics: [紙幣, 國債與公債, 通貨膨脹, 稅收, 革命]
links: [event-thirteen-colonies, event-declaration-of-independence, event-us-constitution, finance-hamilton-financial-plan, event-westward-expansion, event-french-revolution, finance-amsterdam-decline]
causes:
  - { id: war-seven-years, rel: 背景, why: 英國打完七年戰爭欠下大筆戰債，又要防衛北美，所以開始對殖民地加稅、加強管制。, src: [s1, s2] }
  - { id: event-thirteen-colonies, rel: 促成, why: 殖民地早有自己的議會與自治經驗，認為沒有代表就不該被英國國會課稅，雙方在「誰有權課稅」上越吵越僵。, src: [s1, s2, event-thirteen-colonies:s1] }
  - { id: event-american-founding-philosophy, rel: 背景, why: 有學者認為殖民地人讀了英國反對派警告權力腐化的文章，深怕自由被陰謀侵犯，這種恐懼推動了革命。, src: [event-american-founding-philosophy:s8, event-american-founding-philosophy:s9], disputed: true }
effects:
  - { id: event-us-constitution, rel: 促成, why: 大陸會議沒有徵稅權，只能印鈔、向各邦攤派和借外債，戰時暴露的財政弱點讓領袖們想要更強的中央政府。, src: [s6, s1] }
  - { id: event-french-revolution, rel: 促成, why: 法國出錢出兵支援美國，主要靠借款付戰費，累積的債務成為 1780 年代法國財政危機的原因之一。, src: [s9, event-french-revolution:s1] }
  - { id: event-westward-expansion, rel: 背景, why: 《巴黎和約》把美國疆界畫到密西西比河，美國取得大片西部土地，成為後來西進擴張的起點。, src: [s3, s5] }
counterparts: "無適當對照：中國與東亞軌現有的卡中，沒有「殖民地脫離母國、並藉由第三方大國介入而獨立」的事件；硬配辛亥革命（推翻王朝而非脫離宗主國）會誤導，故不硬湊。"
sources:
  - { id: s1, title: "American Revolutionary War — Wikipedia", url: "https://en.wikipedia.org/wiki/American_Revolutionary_War", accessed: 2026-10-31, tier: 百科 }
  - { id: s2, title: "美國獨立戰爭 — 維基百科", url: "https://zh.wikipedia.org/zh-tw/美國獨立戰爭", accessed: 2026-10-31, tier: 百科 }
  - { id: s3, title: "Definitive Treaty of Peace 1783（《巴黎和約》全文）— Avalon Project, Yale Law School", url: "https://avalon.law.yale.edu/18th_century/paris.asp", accessed: 2026-10-31, tier: 一手 }
  - { id: s4, title: "French Alliance, French Assistance, and European Diplomacy during the American Revolution, 1778–1782 — Office of the Historian, U.S. Department of State", url: "https://history.state.gov/milestones/1776-1783/french-alliance", accessed: 2026-10-31, tier: 通論 }
  - { id: s5, title: "Treaty of Paris (1783) — Wikipedia", url: "https://en.wikipedia.org/wiki/Treaty_of_Paris_(1783)", accessed: 2026-10-31, tier: 百科 }
  - { id: s6, title: "Continental currency — Wikipedia", url: "https://en.wikipedia.org/wiki/Continental_currency", accessed: 2026-10-31, tier: 百科 }
  - { id: s7, title: "Siege of Yorktown — Wikipedia", url: "https://en.wikipedia.org/wiki/Siege_of_Yorktown", accessed: 2026-10-31, tier: 百科 }
  - { id: s8, title: "Battles of Saratoga — Wikipedia", url: "https://en.wikipedia.org/wiki/Battles_of_Saratoga", accessed: 2026-10-31, tier: 百科 }
  - { id: s9, title: "Jacques Necker — Wikipedia", url: "https://en.wikipedia.org/wiki/Jacques_Necker", accessed: 2026-10-31, tier: 百科 }
  - { id: s10, title: "John Adams — Wikipedia", url: "https://en.wikipedia.org/wiki/John_Adams", accessed: 2026-10-31, tier: 百科 }
  - { id: s11, title: "Battles of Lexington and Concord — Wikipedia", url: "https://en.wikipedia.org/wiki/Battles_of_Lexington_and_Concord", accessed: 2026-10-31, tier: 百科 }
  - { id: s12, title: "Fourth Anglo-Dutch War — Wikipedia", url: "https://en.wikipedia.org/wiki/Fourth_Anglo-Dutch_War", accessed: 2026-10-31, tier: 百科 }
importance: 3
learn:
  histories: [美國史, 世界通史, 歐洲史, 錢的歷史]
  why_care: 一場殖民地的反抗，靠外國的錢與艦隊才打贏；贏的一方靠印鈔付軍費而幣值崩潰，幫忙的一方則背上債務，這條線一路連到法國大革命。[s1][s4][s6][s9]
  story: |
    1775 年 4 月 19 日，英軍到康科德查扣民兵軍火，在列星頓與民兵交火，戰爭開始。[s11] 殖民地沒有徵稅權，只好印「大陸幣」付軍費，越印越不值錢，後來才有「not worth a Continental」這句話。[s6] 1777 年 10 月英軍在薩拉托加投降，隔年法國與美國結盟。[s8][s4] 1781 年法國艦隊封住海灣，法美聯軍在約克鎮逼英軍投降。[s7] 1783 年《巴黎和約》承認美國獨立。[s3] 但出錢出兵的法國背上巨額債務，為後來的財政危機埋下伏筆。[s9]
  key_terms:
    - { term: 大陸會議, plain: 十三個殖民地派代表組成的聯合機構，負責指揮戰爭，但沒有徵稅權。, example: 像班聯會能開會決定事情，卻不能強迫各班繳班費。 }
    - { term: 大陸幣, plain: 大陸會議為付軍費而印的紙鈔，沒有足夠的金銀支撐，後來嚴重貶值。, example: 老師一直發自製點數當獎品，發太多以後大家都不想收。 }
    - { term: 民兵, plain: 平常務農或做生意、有事才集合作戰的地方武裝。, example: 社區志工隊平常各做各的，有事才集合。 }
    - { term: 效忠派, plain: 在這場戰爭中仍支持英國國王的殖民地居民。, example: 班上投票表決後，仍有人不贊成結果。 }
    - { term: 同盟條約, plain: 兩國約定互相幫忙、不單獨議和的條約。, example: 兩個班說好比賽時互相支援，也不能自己偷偷跟對手和解。 }
  primary_source:
    - text: "His Britannic Majesty acknowledges the said United States … to be free sovereign and Independent States（英王承認上述各邦為自由、主權、獨立的邦）"
      from: 《巴黎和約》第 1 條，1783 年 9 月 3 日（Avalon Project 英文原文，中間省略十三邦名稱；中文為本站摘譯）
      src: s3
  historiography: |
    **誰讓美國贏了？** 一種看法強調華盛頓的大陸軍與民兵能持續作戰、拖垮遠渡大西洋的英軍。[s1] 另一種看法強調外援：約克鎮之戰靠法國艦隊在切薩皮克灣擊退英國艦隊，再加上法國陸軍參戰，聯軍才得以包圍康瓦利斯，因此法國的角色常被視為關鍵。[s7][s4]
    **只是「殖民地對母國」嗎？** 戰爭同時帶有內戰色彩：殖民地居民之間有效忠派與愛國派的分裂，原住民各族也依利害選邊，並非全民一致。[s1] 效忠派占比各方估計差異大，本卡不採單一數字。[s1]
  misconceptions:
    - 《獨立宣言》（1776 年）不是戰爭的起點：1775 年 4 月列星頓與康科德就已經交火。[s11][s1]
    - 法國不是一開始就正式參戰：正式同盟條約簽於 1778 年，之前只有祕密援助。[s4]
    - 西班牙與荷蘭不是美國的正式盟友：它們是各自與英國開戰（西班牙 1779 年、荷蘭 1780 年底）。[s1][s12]
    - 約克鎮投降不等於戰爭立刻結束：正式和約要到 1783 年才簽。[s1][s5]
  perspectives:
    - { history: 美國史, text: "從美國看，這場戰爭把十三個殖民地變成獨立國家，但也暴露邦聯政府沒有徵稅權的財政弱點，成為後來制憲的背景之一。[s6][s3]" }
    - { history: 歐洲史, text: "從歐洲看，這是英法西荷之間的世界性戰爭的一部分；法國贏得外交勝利，卻付出沉重的財政代價。[s1][s4][s9]" }
    - { history: 錢的歷史, text: "從錢的歷史看，大陸幣貶值與外國貸款，說明沒有稅收支撐的新政府只能靠印鈔與借外債打仗。[s6][s10]" }
crosscheck: { date: 2026-10-31, by: 獨立查核（claude-sonnet-5-5 另一次呼叫，未參與寫作，比對抓取的來源原文）, result: 通過, notes: "年份、數字、人名與因果大致與可取得的來源（s1–s4）及公認史實一致。已核對的項目：戰爭起訖 1775/4/19–1783/9/3；法美同盟 1778/2/6；西班牙 1779、荷蘭 1780 年底參戰；薩拉托加 10 月、約克鎮 1781/10/19；1782/11 初步和約、1784/1 批准；1780/3 大陸幣 40 比 1 重新估值；亞當斯 1782 年荷蘭貸款。《巴黎和約》第 1 條引文與 Avalon 原文相符，只有 Britannic／Brittanic 拼寫與大小寫的細微差異，不影響內容。座標大致正確。s5–s12 抓不到原文，大陸幣發行量、約克鎮兵力（英軍約 7,000–8,000 人，實際約 8,000 多）等細節無法逐字確認，但卡片已標註為估計，與公認史實相符。" }
verification: 交叉確認
lens_status: 無直接論述
images:
- url: https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Washington_Crossing_the_Delaware_MET_DP215410.jpg/960px-Washington_Crossing_the_Delaware_MET_DP215410.jpg
  page: https://commons.wikimedia.org/wiki/File:Washington_Crossing_the_Delaware_MET_DP215410.jpg
  title: 華盛頓橫渡德拉瓦河
  creator: 埃瑪紐埃爾・洛伊策（Emanuel Leutze）
  year: 1851
  holder: 大都會藝術博物館
  license: CC0（2026-11-10 已核對 Commons 檔案頁）
  caption: 1776 年聖誕夜華盛頓帶兵偷渡結冰的德拉瓦河、奇襲特倫頓；這是 75 年後畫的愛國畫，船上的星條旗其實當時還沒出現。
  kind: 後世
---

## A1 交戰方與聯盟結構

一方是十三個殖民地組成的美國（大陸會議、大陸軍與各邦民兵），另一方是英國（陸軍、皇家海軍、受雇的德意志輔助兵，以及效忠派與部分原住民盟友）。[s1][s2] 法國在 1778 年與美國簽訂同盟條約並於同年與英國開戰；西班牙在 1779 年以法國盟友身分對英國宣戰，但沒有和美國結成正式同盟；荷蘭則因與英國的貿易衝突，在 1780 年底與英國開戰。[s1][s4][s12]

## A2 起因：結構與導火線

**結構**：七年戰爭（1756–1763）之後，英國為償還戰債與防衛北美，對殖民地加稅、加強管制；殖民地人民認為自己沒有代表權，不該被課稅。[s1][s2]（背景詳見「北美十三殖民地」卡。）

**導火線**：1775 年 4 月 19 日，英軍從波士頓出發到康科德查扣民兵的軍火，在列星頓與民兵交火，隨後沿途遭到民兵襲擊。[s11] 1776 年 7 月 4 日，大陸會議通過《獨立宣言》。[s1]

## A3 戰場與地理咽喉

戰場橫跨北美東部沿岸，英軍必須靠海運補給，因此海上控制權關係重大。[s1] 哈德遜河—尚普蘭湖走廊是 1777 年英軍切斷新英格蘭的路線，結果伯戈因的部隊在薩拉托加被包圍，於 10 月 17 日投降。[s8] 1780 年英軍攻陷查爾斯頓，轉向南方作戰。[s1] 最後決戰在切薩皮克灣：法國艦隊於 1781 年 9 月在灣口擊退英國艦隊，康瓦利斯困守約克鎮，海路補給與撤退都被切斷。[s7]

## A4 兵力與軍事技術

**兵力（估計）**：約克鎮投降的英軍約 7,000 至 8,000 人；聯軍人數明顯較多，法軍約 7,000–8,000 人、美軍含民兵約 8,000–9,000 人，各來源略有出入。[s7]
**傷亡**：估計：各來源對戰死與病死的總數差距很大，本卡不採用單一數字。
**技術與戰術**：雙方主要使用滑膛槍與線列戰術；美軍的民兵熟悉地形，但常不如正規軍可靠，大陸軍靠訓練逐步提升戰力。[s1]

## A5 後勤與補給

英軍必須把兵員與物資跨大西洋運來，戰線拉得很長。[s1]（估計：一趟海運往往要數週到數個月，各來源說法不同。）大陸軍則常缺糧、缺衣，1777–1778 年冬天的福吉谷是著名的例子；軍餉又以不斷貶值的大陸幣發放，進一步削弱士氣與採購能力。[s1][s6]

## A6 財政與資源

大陸會議沒有徵稅權，主要靠三條路：印鈔、向各邦攤派、向外國借款與接受外援。[s1][s6] 大陸幣從 1775 年開始發行，發行量約 2.4 億元面額（估計）；到 1780 年已嚴重貶值，大陸會議在 3 月宣布以 40 比 1 的比率重新估值，「not worth a Continental」也成了「一文不值」的俗語。[s6]

外國資金方面，法國先提供祕密援助，同盟後提供貸款與軍隊、艦隊；1782 年亞當斯（John Adams）在荷蘭取得貸款，並爭取到荷蘭承認美國。[s4][s10] 各項貸款與援助的總額與各自占比：來源不足，本卡不列數字。

法國的代價：財政總監內克（Necker）主要以借款而非加稅支付戰費，累積的債務被許多史家視為 1780 年代法國財政危機的原因之一，但並非唯一原因。[s9] 英國的戰費與國債增加幅度：來源不足，本卡未查到可核對的數字。

## A7 關鍵轉折

- 1775 年 4 月：列星頓與康科德，戰爭爆發。[s11]
- 1776 年 7 月：《獨立宣言》。[s1]
- 1777 年 10 月：薩拉托加，英軍伯戈因部投降。[s8]
- 1778 年 2 月：法美簽訂同盟與通商條約，同年英法開戰。[s4][s1]
- 1780 年 5 月：查爾斯頓陷落，英軍在南方取得優勢。[s1]
- 1781 年 10 月 19 日：約克鎮，康瓦利斯投降。[s7]

## A8 結果

1783 年 9 月 3 日，英美在巴黎簽訂和約：英國承認美國獨立；疆界北至五大湖區一帶、西至密西西比河；並規定漁業權、戰前債務與效忠派財產等條款。[s3][s5] 英美雙方先在 1782 年 11 月簽訂初步條款，大陸會議在 1784 年 1 月批准正式和約。[s5] 同日英國也與法國、西班牙簽約，西班牙取回佛羅里達與梅諾卡島。[s1]

## A9 長期影響

美國獲得獨立與大片西部土地，之後的西進擴張以此為起點。[s3][s5] 戰時暴露的邦聯財政弱點，成為 1787 年制憲與 1790 年代漢彌爾頓財政計畫的背景。[s6][s1] 法國雖然在外交上削弱了英國，卻留下沉重債務，財政危機成為 1789 年大革命的背景之一。[s9]

## A10 雙軌解讀

### 李彔

無直接論述：查不到李彔公開講稿談美國獨立戰爭。

### 哈拉瑞

無直接論述：查不到哈拉瑞公開講稿談美國獨立戰爭。

## A11 今日對照鉤子

結構一：沒有稅收權的政府，靠印鈔支應戰費，貨幣信用因此崩潰。[s6] 結構二：較弱的一方靠第三方大國的資金與軍力翻轉戰局，而提供援助的一方，自己的財政也因此承受壓力。[s4][s9] 這裡只描述結構，不預測。

## A12 不可類比的差異

18 世紀的貨幣以金銀為基礎，沒有現代央行與國際金融機構，大陸幣的貶值與今天的通膨在制度上不同。[s6] 法國介入主要是出於對英國的戰略報復與對抗，而非單純支持共和理念，也不能直接對應到今天的外國援助。[s4] 海運靠風帆、通訊靠信件，戰場決策與補給都比今日慢得多。[s1]
