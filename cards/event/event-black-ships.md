---
id: event-black-ships
type: event
name: 黑船來航與日本開國（1853–1854）
aliases: [黑船來航, 黑船, 培理, 日美和親條約, 神奈川條約, 開國, Black Ships, Perry Expedition, Matthew Perry, 佩里, 培理來航, Kurofune, Convention of Kanagawa]
civilization: [日本（江戶）, 美國]
track: east
time:
  start: 1853
  end: 1854
  precision: exact
  src: [s1]
summary_line: 大事｜港口／海峽｜浦賀、神奈川｜黑船來航與日本開國（1853–1854）
place:
  primary_field: 港口／海峽
  secondary_fields: [宮廷／政治中心]
  locations:
    - { name_ancient: 浦賀, name_modern: 橫須賀浦賀（日本神奈川縣）, lat: 35.2386, lng: 139.7222, precision: exact, role: 1853 年 7 月 8 日培理艦隊抵達江戶灣入口, src: [s1] }
    - { name_ancient: 神奈川（橫濱村）, name_modern: 橫濱（日本）, lat: 35.4437, lng: 139.6380, precision: schematic, role: 1854 年簽訂《神奈川條約》, src: [s1] }
  scale: area
structure_tags: [技術代差, 外部勢力介入, 海權對陸權, 臨界點, 合法性危機]
topics: [開港與鎖國, 航海]
links: [event-sakoku, event-meiji-restoration, war-opium-war]
effects:
  - { id: event-meiji-restoration, rel: 促成, why: 幕府被迫開國，又破天荒徵詢大名卻得不到共識，顯得軟弱，反幕府勢力因此抬頭，十多年後推翻幕府。, src: [s1, event-meiji-restoration:s5] }
counterparts: 無適當對照：西方軌是派出艦隊的一方，沒有一張「被蒸汽艦隊叩關而開國」的對應卡。
sources:
  - { id: s1, title: "Perry Expedition — Wikipedia", url: "https://en.wikipedia.org/wiki/Perry_Expedition", accessed: 2026-10-25, tier: 百科 }
  - { id: s2, title: "President Fillmore's letter to the Emperor of Japan（1852 年 11 月 13 日，1853 年 7 月 14 日遞交）— MIT Visualizing Cultures", url: "https://visualizingcultures.mit.edu/black_ships_and_samurai/presletter.html", accessed: 2026-10-25, tier: 一手 }
  - { id: s3, title: "John W. Dower, Black Ships & Samurai — MIT Visualizing Cultures", url: "https://visualizingcultures.mit.edu/black_ships_and_samurai/bss_essay01.html", accessed: 2026-10-25, tier: 學術 }
  - { id: s4, title: "Sakoku — Wikipedia", url: "https://en.wikipedia.org/wiki/Sakoku", accessed: 2026-10-25, tier: 百科 }
importance: 3
learn:
  histories: [日本史, 世界通史]
  why_care: 四艘軍艦開進港口，就讓一個兩百年限制對外往來的國家改變政策，也動搖了統治它的政府。
  story: |
    1853 年 7 月 8 日，美國海軍准將培理帶著四艘軍艦開到江戶灣入口的浦賀，其中兩艘是會冒煙的蒸汽船，日本人稱為「黑船」。[s1] 7 月 14 日，他上岸遞交美國總統菲爾莫爾的國書，要求友好、通商、補給煤炭與糧食，以及保護遇難船員。[s1][s2] 隔年 2 月，培理帶著八艘船、約 1,600 人回來，3 月時增加到九艘（各來源數字略有不同）。[s1][s3] 1854 年 3 月 31 日雙方簽訂《神奈川條約》，開放下田、箱館兩港。[s1] 幕府為此破天荒地徵詢各地大名意見，卻得不到共識，反而顯得軟弱。[s1]
  key_terms:
    - { term: 黑船, plain: 日本人對西方船艦的稱呼；培理的旗艦船身是黑色的。, example: 「黑船來航」就是「黑色的船來了」。 }
    - { term: 國書, plain: 一國元首寫給另一國元首的正式信件。, example: 菲爾莫爾總統寫給日本天皇的信。 }
    - { term: 開國, plain: 結束限制對外往來的政策，開放港口與外國往來。, example: 下田、箱館是最早對美國船開放的港口。 }
  primary_source:
    - { text: "friendship, commerce, a supply of coal and provisions, and protection for our shipwrecked people（友好、通商、煤炭與糧食的補給，以及保護我國遇難的人民）", from: 美國總統菲爾莫爾致日本天皇國書（1852 年 11 月 13 日；MIT Visualizing Cultures 英文原文，中文為本站摘譯）, src: s2 }
  historiography: |
    **是「被大砲打開」嗎？** 培理的命令給了他「完全且可自行判斷的權力」，包括可能動用武力；但最後雙方是談判簽約，並沒有開戰。[s1]
    **為什麼影響這麼大？** 幕府前所未有地徵詢大名意見，61 份已知回覆中 19 份贊成、19 份反對，唯一的共識是加強海防；維基百科整理的看法是，這場公開辯論讓幕府顯得軟弱、猶豫。[s1] 道爾（John Dower）為 MIT 撰寫的教材則用當時日美雙方的圖像，呈現兩邊如何互相觀看、想像對方。[s3]
  misconceptions:
    - 培理第一次來並沒有簽約：1853 年只是遞交國書，條約是 1854 年第二次來時簽的。[s1]
    - 《神奈川條約》開放的是下田和箱館，不是橫濱或長崎。[s1]
  perspectives:
    - { history: 日本史, text: 從日本看，這是「開國」的起點，也是幕府權威開始崩落的轉折。 }
    - { history: 世界通史, text: 從全球看，這是蒸汽動力軍艦讓西方國家把勢力伸進東亞的例子之一。 }
crosscheck: { date: 2026-10-25, by: 獨立查核 agent（未參與寫作）, result: 通過, notes: "1) 道爾的文章寫 1854 年是「九艘、近 1,800 人」，和維基「八艘 1,600 人、後增為九艘」略有出入；卡片目前寫法可以，也可以加「（各來源數字略有不同）」。2) 「林復齋（林韑）」：維基只寫 Hayashi Akira，復齋是他的號，沒有錯。 小建議已修正。" }
verification: 交叉確認
lens_status: 無直接論述
images:
- url: https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/The_Mission_of_Commodore_Perry_to_Japan_in_1854_%28BM_2013%2C3002.1%29.jpg/960px-The_Mission_of_Commodore_Perry_to_Japan_in_1854_%28BM_2013%2C3002.1%29.jpg
  page: https://commons.wikimedia.org/wiki/File:The_Mission_of_Commodore_Perry_to_Japan_in_1854_(BM_2013,3002.1).jpg
  title: 培里第二次來航繪卷（局部）
  creator: 樋畑翁輔
  year: 1854–1858
  holder: 大英博物館
  license: Public domain（PD-scan；2026-11-10 已核對 Commons 檔案頁）
  caption: 日本畫師記錄 1854 年美國海軍准將培里第二次率艦隊到日本的繪卷；這一次幕府簽下《神奈川條約》（日美和親條約），結束鎖國。
  kind: 當時
---

## C1 背景

江戶幕府從 1630 年代起限制對外往來，只開放四口；美國希望在太平洋航線上取得補給港。[s1][s2][s4]

## C2 經過

1853 年 7 月 8 日，培理率薩斯奎哈納號、密西西比號（兩艘蒸汽船）與普利茅斯號、薩拉托加號抵達浦賀；7 月 14 日在久里濱上岸遞交國書。[s1] 1854 年 2 月 13 日帶八艘船、約 1,600 人回來，3 月 19 日增為九艘；3 月 31 日簽訂《神奈川條約》。[s1]

## C3 關鍵人物與群體

美國准將培理、美國總統菲爾莫爾、主持對策的老中阿部正弘、代表日本簽約的林復齋（林韑）。[s1][s2]

## C4 制度或機制變化

開放下田、箱館給美國船隻；同意救助遇難船員；允許美國在下田設領事。[s1]

## C5 受益者與受損者

**受益**：取得補給港與通商起點的美國。[s1]
**受損**：權威受到挑戰的幕府。[s1]

## C6 直接結果

江戶幕府的海禁政策結束。[s1][s4]

## C7 長期影響

幕府的軟弱讓反幕府勢力抬頭，十多年後走向明治維新。[s1]

## C8 雙軌解讀

### 李彔

無直接論述：查不到李彔公開講稿談黑船來航。

### 哈拉瑞

無直接論述：查不到哈拉瑞公開摘要談黑船來航。

## C9 今日對照鉤子

「技術差距讓一方能在談判桌上施壓」的結構。[s1]

## C10 不可類比的差異

1853 年的日本與美國之間沒有今天的國際組織或國際法機制可以申訴，雙方的軍事差距也來自蒸汽船對帆船這種世代落差；不能把它直接比作今天國家之間的貿易談判。[s1]
