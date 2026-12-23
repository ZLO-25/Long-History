---
id: war-opium-war
type: war
name: 鴉片戰爭
aliases: [第一次鴉片戰爭, 林則徐, 虎門銷煙, 南京條約, Opium War, First Opium War, Treaty of Nanking, 道光帝, 義律, Anglo-Chinese War, Charles Elliot, 鸦片战争, 第一次鸦片战争, 林则徐, 南京条约]
civilization: [中國（清）, 英國]
track: china
time:
  start: 1839
  end: 1842
  precision: approx
  src: [s1, s2, s4]
summary_line: 戰爭｜港口／海峽｜廣州至南京｜鴉片戰爭
place:
  primary_field: 港口／海峽
  secondary_fields: [戰場, 商路]
  locations:
    - { name_ancient: 廣州, name_modern: 廣州（中國廣東）, lat: 23.1291, lng: 113.2644, precision: schematic, role: 唯一對西方通商口岸、林則徐禁煙之地、1841 年戰場（座標為今市中心）, src: [s1, s2] }
    - { name_ancient: 虎門, name_modern: 東莞虎門（中國廣東）, lat: 22.8150, lng: 113.6730, precision: schematic, role: 1839 年 6 月銷毀鴉片處（座標為今虎門鎮）, src: [s1, s2] }
    - { name_ancient: 定海, name_modern: 舟山定海（中國浙江）, lat: 30.0198, lng: 122.1069, precision: schematic, role: 1840、1841 年兩度被英軍攻陷（座標為今定海區）, src: [s1, s2] }
    - { name_ancient: 鎮江, name_modern: 鎮江（中國江蘇）, lat: 32.1878, lng: 119.4250, precision: schematic, role: 1842 年 7 月最後一場大戰，英軍隨後切斷大運河（座標為今市中心）, src: [s1, s2] }
    - { name_ancient: 江寧（南京）, name_modern: 南京（中國江蘇）, lat: 32.0603, lng: 118.7969, precision: schematic, role: 1842 年 8 月 29 日簽訂《南京條約》（座標為今市中心）, src: [s1, s2] }
    - { name_ancient: 香港島, name_modern: 香港（中國）, lat: 22.2783, lng: 114.1747, precision: schematic, role: 割讓給英國（座標為今中環）, src: [s1, s2] }
  scale: line
structure_tags: [技術代差, 海權對陸權, 海峽封鎖, 合法性危機]
topics: [白銀, 東印度公司, 開港與鎖國, 關稅與貿易戰, 海戰與水戰, 火藥與武器]
links: [event-single-whip-reform, event-xinhai-revolution, tech-steam-engine, commodity-taiwan-tea-camphor, event-mudan-incident]
effects:
  - { id: event-self-strengthening, rel: 促成, why: 清朝在鴉片戰爭中戰敗，加上太平天國之亂，一部分官員認為必須學習西方的武器與技術。, src: [event-self-strengthening:s1] }
  - { id: war-taiping, rel: 背景, why: 戰爭帶來的社會與經濟壓力，是太平天國等民變的背景之一，清朝的正當性也因此被削弱。, src: [s1, s2] }
  - { id: commodity-taiwan-tea-camphor, rel: 背景, why: 鴉片戰爭開啟列強用條約逼清朝開港的先例；第二次鴉片戰爭後的天津條約，讓淡水、安平等臺灣港口也對外開放。, src: [s1, commodity-taiwan-tea-camphor:s2] }
counterparts: "無適當對照：計畫卡中沒有同時期由西方國家被迫開港、簽不平等條約的事件；以「工業化海權打敗農業帝國」來看，結構上屬於全球帝國擴張的一環，不宜硬配單一西方事件。"
sources:
  - { id: s1, title: "First Opium War — Wikipedia", url: "https://en.wikipedia.org/wiki/First_Opium_War", accessed: 2026-10-25, tier: 百科 }
  - { id: s2, title: "第一次鴉片戰爭 — 維基百科", url: "https://zh.wikipedia.org/zh-tw/第一次鴉片戰爭", accessed: 2026-10-25, tier: 百科 }
  - { id: s3, title: "Sapiens Chapter 16: The Capitalist Creed 摘要（LitCharts）", url: "https://www.litcharts.com/lit/sapiens/chapter-16-the-capitalist-creed", accessed: 2026-10-25, tier: 摘要 }
  - { id: s4, title: "王雅，〈從「李約瑟之問」到「李錄之答」 政治賢能制能否推動中國現代化〉— 香港01（2020）", url: "https://www.hk01.com/article/471578", accessed: 2026-10-25, tier: 通論 }
  - { id: s5, title: "Lin Zexu, Letter of Advice to Queen Victoria (1839)（英譯：Ssu-yu Teng & John K. Fairbank, China's Response to the West, Harvard University Press, 1954）— digital china/harvard", url: "https://cyber.harvard.edu/ChinaDragon/lin_xexu.html", accessed: 2026-10-25, tier: 一手 }
  - { id: s6, title: "The First Opium War — MIT Visualizing Cultures（Rise & Fall of the Canton Trade System / Opium Wars 單元，2011）", url: "https://visualizingcultures.mit.edu/opium_wars_01/ow1_essay01.html", accessed: 2026-10-25, tier: 學術 }
  - { id: s7, title: "John W. Dower, The Opium War in Japanese Eyes — MIT Visualizing Cultures，2010", url: "https://visualizingcultures.mit.edu/opium_wars_japan/oje_essay01.html", accessed: 2026-10-25, tier: 學術 }
  - { id: s8, title: "Letter to Queen Victoria — Wikipedia", url: "https://en.wikipedia.org/wiki/Letter_to_Queen_Victoria", accessed: 2026-10-25, tier: 百科 }
  - { id: s9, title: "Bill Hayton, It's time China got over the Opium War — UnHerd，2020-10-07", url: "https://unherd.com/2020/10/its-time-china-got-over-the-opium-war/", accessed: 2026-10-25, tier: 通論 }
importance: 3
learn:
  histories: [中國史, 日本史, 歐洲史, 世界通史]
  why_care: 一場因為毒品貿易打起來的戰爭，讓清朝被迫割地開港；隔海的日本看著清朝戰敗，把它當成給自己的警告。[s1][s7]
  story: |
    英國人很愛喝中國茶，卻沒什麼東西能賣給中國，於是英商把印度種的鴉片運進中國換茶。[s1][s2] 鴉片越賣越多，白銀反過來大量流出中國，吸食的人也越來越多。[s1][s6] 1839 年，林則徐到廣州禁煙，逼英商交出兩萬多箱鴉片，在虎門公開銷毀，還寫信質問英國女王。[s1][s2][s5] 英國派出艦隊，靠蒸汽船和射程更遠的大炮沿海北上，1842 年攻下鎮江、切斷大運河。[s1] 清朝只好簽下《南京條約》：割讓香港島、開放五個港口通商、賠款 2,100 萬。[s1][s2] 消息經由書籍傳到鎖國中的日本，有日本人把清朝的失敗當成日本的反面教材。[s7]
  key_terms:
    - { term: 貿易逆差, plain: 向別人買的東西比賣給別人的多，錢一直往外流。, example: 每個月買飲料花的錢，比打工賺的還多。 }
    - { term: 不平等條約, plain: 戰敗的一方被迫簽下、只對另一方有利的條約。, example: 打賭輸了，被迫把房間和零用錢讓給對方，還不能抗議。 }
    - { term: 五口通商, plain: 開放廣州、廈門、福州、寧波、上海五個港口讓英國人居住和做生意。, example: 原本只開一個校門，現在被迫多開四個。 }
    - { term: 領事裁判權, plain: 外國人在當地犯法，不歸當地法院審，而是交給自己國家的領事審。, example: 轉學生在學校犯錯，學校不能處罰，只能交給他原本學校的老師處理。 }
    - { term: 欽差大臣, plain: 皇帝特別派去處理某件大事、握有很大權力的官員。, example: 校長親自指定、專門處理某件事的特派老師。 }
  primary_source:
    - text: "Let us ask, where is your conscience?（請問，你們的良心在哪裡？）"
      from: 林則徐〈致英國女王書〉，1839 年（英譯 Ssu-yu Teng & John K. Fairbank, China's Response to the West, Harvard University Press, 1954；中文為本站摘譯）
      src: s5
    - text: "For months and years work is continued in order to accumulate the poison.（年復一年地工作，只為了累積這種毒物。）"
      from: 同一封信，林則徐描述英國在印度種植、製造鴉片（Teng & Fairbank 1954 英譯；中文為本站摘譯）
      src: s5
  historiography: |
    **這場戰爭到底為了什麼？** 中國史家多把它看成外國勢力強加在衰弱清朝身上的不義戰爭，後來更被當成「百年國恥」的開端。[s1][s2][s6] 麻省理工學院 Visualizing Cultures 的教材強調，引發戰爭的「不是貿易本身」，而是西方（尤其英國）不受限制的鴉片貿易。[s6] 當時的英國商人則把問題說成廣州通商制度限制太多，認為只有武力才能讓清朝開港。[s6] 依 LitCharts 摘要，哈拉瑞把它當成商人遊說政府、為商業利益開戰的例子。[s3]
    **只是英國的錯嗎？** 同一份教材提醒，只看西方強加會把畫面看得「太窄」：清朝內部吸食鴉片的官員增加、白銀外流擾亂幣制，朝廷也分成主張嚴禁的一派，和主張合法化、課稅的一派。[s6] 研究者 Bill Hayton 在 2020 年的評論中主張，這場戰爭「有好幾個主角」，也有清朝自身的危機與白銀短缺，並批評把它只講成國恥故事。[s9]
  misconceptions:
    - 林則徐寫給英國女王的信，史家普遍認為女王從來沒收到；不過它在 1839 年刊登在英國《泰晤士報》上。[s8]
    - 《南京條約》並沒有解決鴉片問題，條約裡根本沒處理鴉片要不要禁。[s1]
    - 起點年份說法不同：中文常說「1840 年鴉片戰爭」，英文來源多從 1839 年 9 月第一次交火算起。[s1][s4]
  perspectives:
    - { history: 中國史, text: "從中國看，這是清朝第一次被迫簽不平等條約，也讓許多中國人開始思考怎麼趕上西方，後來的自強運動先學的是西方武器與技術（見「自強運動」卡）。[s1][s4]" }
    - { history: 日本史, text: "從日本看，鎖國中的日本透過長崎的中國與荷蘭書籍得知清朝戰敗；1849 年的《海外新話》把它當成日本的反面教材，幕府卻查禁了這本書。[s7]" }
    - { history: 歐洲史, text: "從英國看，這是靠蒸汽船與火炮打開中國市場、取得香港島的戰爭。[s1]" }
crosscheck: { date: 2026-10-25, by: 獨立查核 agent（未參與寫作）, result: 通過, notes: "林則徐 1839 致英王書兩段引文與 Teng & Fairbank 譯文相符；MIT、Dower、Hayton 摘要正確" }
verification: 交叉確認
lens_status: 依公開資料推論，未對照原書
images:
- url: https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Destroying_Chinese_war_junks%2C_by_E._Duncan_%281843%29.jpg/960px-Destroying_Chinese_war_junks%2C_by_E._Duncan_%281843%29.jpg
  page: https://commons.wikimedia.org/wiki/File:Destroying_Chinese_war_junks,_by_E._Duncan_(1843).jpg
  title: 復仇女神號擊毀中國戰船
  creator: 愛德華・鄧肯（Edward Duncan）
  year: 1843
  holder: 英國國家海事博物館
  license: Public domain（PD-Art／PD-old-100-1923；2026-11-10 已核對 Commons 檔案頁）
  caption: 1841 年 1 月，英國東印度公司的鐵殼蒸汽船「復仇女神號」在穿鼻洋擊毀清朝水師戰船；畫面一邊是冒著煙的鐵殼蒸汽船，一邊是木造帆船。這是事件兩年後英國畫家畫的，不是現場紀錄。
  kind: 當時
diagram:
  title: "鴉片怎麼引發戰爭？"
  nodes:
    - {"id": "n1", "icon": "📦", "label": "英商運鴉片換茶"}
    - {"id": "n2", "icon": "💔", "label": "吸食多、白銀外流"}
    - {"id": "n3", "icon": "🔥", "label": "林則徐禁煙銷煙"}
    - {"id": "n4", "icon": "📜", "label": "清朝戰敗割地賠款"}
  edges:
    - {"from": "n1", "to": "n2", "label": "鴉片越賣越多"}
    - {"from": "n2", "to": "n3", "label": "朝廷下令嚴禁"}
    - {"from": "n3", "to": "n4", "label": "英國派艦隊開戰"}
  note: "清朝內部的爭論與危機沒畫進來。中國史家多視為不義的侵略；《南京條約》也沒解決鴉片問題。"
  src: ["s1", "s2", "s6"]
---

## A1 交戰方與聯盟結構

英國（含東印度公司與印度兵）對上清朝。[s1] 這是兩國之間的戰爭，沒有其他國家加入；但戰後美國、法國在 1844 年也與清朝簽了類似條約，分享特權。[s1][s2]

## A2 起因：結構與導火線

**結構**：英國人愛喝中國茶，卻沒什麼東西能賣給中國，長期貿易逆差；英商改用印度鴉片換茶。[s1][s2] 鴉片輸入從 1800–1818 年每年約 4,000 箱，增加到 1831 年近 20,000 箱，1830 年代末又翻倍。[s1] 白銀因此從流入中國變成流出，銀價上漲、銅錢貶值，加重百姓稅負。[s1][s2]

**導火線**：道光帝下令嚴禁鴉片，林則徐 1839 年初到廣州，3 月逼英商交出鴉片——約 21,306 箱（約 1,420 公噸），6 月 3 日起在虎門公開銷毀，歷時約 22 天。[s1][s2] 之後雙方在具結、林維喜案上僵持，1839 年 9 月起爆發衝突。[s1][s2]

## A3 戰場與地理咽喉

英艦先封鎖珠江口，再北上攻陷定海（舟山），威脅京城附近。[s2] 最後一擊是溯長江而上：1842 年攻下鎮江後切斷大運河，癱瘓把南方糧食運往北京的漕運，並奪取皇帝的稅銀船，清廷收入大減。[s1] 長江與大運河的交會點，成了清朝的致命咽喉。[s1]

## A4 兵力與軍事技術

**兵力（估計）**：英方至少約 19,000 人、37 艘船；清方帳面兵力約 22 萬，但實際動員約 10 萬。[s1]
**傷亡（估計）**：英方戰死 87 人（另有約 500 人在定海病死）；清方估計約 3,100 人戰死、4,536 人受傷。[s1] 各戰役數字中英文來源略有出入，例如鎮江之戰英軍戰死，英文維基寫 36 人、中文維基寫 39 人。[s1][s2]
**技術代差**：英艦火炮多、射程遠；鐵殼蒸汽船「復仇女神號」能逆風逆流在河中行駛；英軍步槍用雷管擊發，較少啞火。清軍約六到七成仍用傳統兵器，部分火砲被認為落後約 200 年。[s1]

## A5 後勤與補給

英軍靠海路從印度與本國補給，艦隊可以沿海與長江機動。[s1] 但疾病是英軍最大損失：定海駐軍約 500 人病死。[s1] 清方則是被英軍切斷漕運與稅銀船，自己的補給與財政動脈受傷。[s1]

## A6 財政與資源

英國國會在 1840 年 7 月撥款 173,442 英鎊支付遠征費用。[s1] 戰後清朝賠款 2,100 萬（中文維基作「圓」，指銀元），用來抵償鴉片價值、商人欠款與英方軍費。[s1][s2]（英文維基寫成 "silver taels"，單位與中文來源不一致，以中文來源為準。）清廷的總軍費：來源不足，查到的資料沒有總額。

## A7 關鍵轉折

- 1839 年 6 月：虎門銷煙。[s1][s2]
- 1840 年 7 月：英軍攻陷定海，道光帝改派琦善談判。[s2]
- 1841 年 1 月：穿鼻談判，香港島被割讓，但雙方政府都不滿，戰事擴大。[s1][s2]
- 1841 年 5 月：廣州之役；三元里鄉民曾擊退英軍小隊。[s1]
- 1842 年 7 月：鎮江陷落、大運河被切斷。[s1][s2]

## A8 結果

1842 年 8 月 29 日簽訂《南京條約》：割讓香港島；開放廣州、廈門、福州、寧波、上海五口通商；賠款 2,100 萬；廢除公行制度；關稅須協議訂定。[s1][s2] 1843 年 10 月《虎門條約》補充：英國取得領事裁判權（英國人在華不受中國法律管轄）與最惠國待遇。[s2] 鴉片問題本身並沒有在條約中解決。[s1]

## A9 長期影響

這是第一個「不平等條約」，之後列強接連取得特權。[s1][s2] 1856–1860 年又爆發第二次鴉片戰爭。[s1] 戰爭帶來的社會與經濟壓力，是太平天國等民變的背景之一，清朝正當性被削弱；後來中國民族主義者把這裡視為「百年國恥」的開端。[s1][s2]

## A10 雙軌解讀

### 李彔

依香港01的轉述，李彔在《文明、現代化、價值投資與中國》中說，1840 年的鴉片戰爭讓多數中國人在「落後挨打」的痛苦中開始思考中國如何趕上西方。[s4] 文章並概括他的看法：清末只學西方的科技器物，而制度仍停留在兩千年前，是近代沒能完成現代化的根本原因。[s4]（轉述，未對照原書。）

### 哈拉瑞

依 LitCharts 摘要，哈拉瑞在《人類大歷史》資本主義一章用鴉片戰爭當例子：清廷查禁、沒收英國私商的鴉片後，商人遊說英國政府對中國開戰，英國因此取得香港直到 1997 年。[s3] 他用這個例子說明企業可以說服國家為商業利益打仗。[s3]（摘要轉述，未對照原書。）

## A11 今日對照鉤子

「貿易逆差 → 找替代商品 → 政治衝突」：英國為了平衡茶葉貿易而推銷鴉片，最後演變成戰爭。[s1][s2] 也可思考「商業遊說推動國家行動」的結構。[s3] 另外，對手只要切斷一條關鍵運輸動脈（大運河），整個帝國的糧食與財政就會受重創。[s1]

## A12 不可類比的差異

19 世紀沒有國際法庭、聯合國或國際貿易規則，強國可以直接用武力強迫簽約、割地賠款，這是今天國際秩序下難以照搬的。[s1][s2] 中國人常說「1840 年鴉片戰爭」，而英文來源多從 1839 年 9 月第一次交火算起，起點年份因此有一年差異。[s1][s4]
