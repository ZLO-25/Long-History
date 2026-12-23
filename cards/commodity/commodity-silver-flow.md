---
id: commodity-silver-flow
type: commodity
name: 白銀的全球流動：美洲與日本的銀流向明朝中國（約 1550–1650）
aliases: [白銀貿易, 美洲白銀, 白銀帝國, 波托西, 隆慶開海, 月港, global silver trade, 銀荒, 白銀流動, 1640 年代白銀危機, silver flow, Potosí]
civilization: [中國（明）, 日本, 拉丁美洲（祕魯、墨西哥）, 伊比利半島（西班牙、葡萄牙）]
track: other
time:
  start: 1550
  end: 1650
  precision: approx
  src: [s1, s2, s3]
summary_line: 物資｜商路｜波托西、石見、馬尼拉、月港｜白銀的全球流動：美洲與日本的銀流向明朝中國（約 1550–1650）
place:
  primary_field: 商路
  secondary_fields: [資源產地, 港口／海峽]
  locations:
    - { name_ancient: 波托西（里科山）, name_modern: 波托西（玻利維亞）, lat: -19.5836, lng: -65.7531, precision: exact, role: 1545 年發現的大銀礦, src: [s4] }
    - { name_ancient: 石見銀山, name_modern: 島根縣大田市（日本）, lat: 35.1080, lng: 132.4430, precision: schematic, role: 日本最重要的銀礦, src: [s3] }
    - { name_ancient: 馬尼拉, name_modern: 馬尼拉（菲律賓）, lat: 14.5896, lng: 120.9747, precision: exact, role: 美洲白銀換中國商品的轉口港, src: [s1, s2] }
    - { name_ancient: 月港（漳州）, name_modern: 福建省漳州市海澄（中國）, lat: 24.38, lng: 117.83, precision: schematic, role: 1567 年開海後民間出洋貿易的港口, src: [s6] }
  scale: line
structure_tags: [商路改道, 意外財源, 貨幣體系轉換, 慢變結構]
topics: [白銀, 絲綢與絲路]
links: [finance-ming-baochao, commodity-manila-galleon, commodity-iwami-silver, event-single-whip-reform, finance-age-of-genoese]
causes:
  - { id: commodity-potosi, rel: 促成, why: "西班牙在美洲波托西靠米塔制強迫原住民挖礦，16世紀後半估計產出全世界約六成白銀，供應了流向亞洲的銀。", src: [s4] }
effects:
  - { id: event-single-whip-reform, rel: 促成, why: "大量外國白銀流入中國，明朝才有足夠的銀推行以銀繳稅的一條鞭法。", src: [s1, s6] }
counterparts: 無適當對照：這張卡本身就跨東西兩軌（美洲、歐洲、日本、中國）；同時期西方軌與它最接近的是阿姆斯特丹交易所，但那是金融制度而不是物資流動。
sources:
  - { id: s1, title: "Mark Cartwright, Ming Taxation & the Silver Economy — World History Encyclopedia", url: "https://www.worldhistory.org/article/3004/ming-taxation--the-silver-economy/", accessed: 2026-10-25, tier: 通論 }
  - { id: s2, title: "Silver and the Ming Dynasty — Modern World History: New Perspectives（ASCCC OERI 開放教材，LibreTexts）", url: "https://human.libretexts.org/Bookshelves/History/World_History/Modern_World_History%3A_New_Perspectives_(OERI)/02%3A_Global_Interactions_-_1450-1650/2.06%3A_Silver_and_the_Ming_Dynasty", accessed: 2026-10-25, tier: 通論 }
  - { id: s3, title: "Iwami Ginzan and International Contacts — 日本觀光廳多語解說資料庫（2020 年度）", url: "https://www.mlit.go.jp/tagengo-db/en/R2-00247.html", accessed: 2026-10-25, tier: 通論 }
  - { id: s4, title: "Potosí — Wikipedia", url: "https://en.wikipedia.org/wiki/Potos%C3%AD", accessed: 2026-10-25, tier: 百科 }
  - { id: s5, title: "Andre Gunder Frank, review of Richard von Glahn, Fountain of Fortune（1996），為 Journal of World History 撰寫", url: "https://rrojasdatabank.info/agfrank/von_glahn_review.html", accessed: 2026-10-25, tier: 學術 }
  - { id: s6, title: "范金民（南京大學歷史系），〈販番販到死方休──明代後期（1567–1644 年）的通番案〉演講稿（中研院網站）", url: "https://idv.sinica.edu.tw/wujs/speech/speech-FanCM960602.pdf", accessed: 2026-10-25, tier: 學術 }
  - { id: s7, title: "丸橋充拓，〈中華帝国の財政と東アジアの銀流通〉— 島根大學學術機構典藏", url: "https://ir.lib.shimane-u.ac.jp/38021/files/8970", accessed: 2026-10-25, tier: 學術 }
  - { id: s9, title: "黃啟臣、鄧開頌，The Development of Macau's Foreign Trade in the Ming Dynasty — 澳門文化局《文化雜誌》，1988", url: "https://www.icm.gov.mo/rc/viewer/20006/840", accessed: 2026-10-25, tier: 學術 }
  - { id: s8, title: "Why historians call Manila the world's first global city — seasia.co，2026-06-28（介紹 Flynn 與 Giráldez 1995 年論文）", url: "https://seasia.co/2026/06/28/why-historians-call-manila-the-worlds-first-global-city", accessed: 2026-10-25, tier: 摘要 }
importance: 3
learn:
  histories: [中國史, 世界通史, 錢的歷史, 美洲史, 日本史]
  why_care: 美洲原住民在高山礦坑挖出的銀，最後變成明朝百姓繳的稅；這是全世界第一次被同一種「錢」綁在一起。
  story: |
    明朝寶鈔失敗後，民間和朝廷都改用白銀，繳稅也慢慢要用銀，中國對白銀的需求變得非常大。[s1][s2] 但中國自己產銀不多，於是銀在中國比在歐洲值錢得多，約是兩倍。[s2][s8] 1545 年西班牙人在南美洲的波托西發現大銀山，靠強迫原住民勞動開採；日本的石見銀山也在同一時期大量產銀。[s3][s4] 這些銀經過馬尼拉大帆船、葡萄牙商船和福建海商，一路流進中國，換走絲綢和瓷器。[s1][s2][s3] 1567 年明朝開放民間出海後，有人說海外貿易每年帶回的錢「數十萬」。[s6]
  key_terms:
    - { term: 白銀需求, plain: 一個社會需要多少白銀來繳稅、交易和存錢。, example: 全班都改用某種點數換東西，大家就會想辦法收集那種點數。 }
    - { term: 金銀比價, plain: 一兩黃金可以換多少兩白銀；比價不同，商人就能搬運套利。, example: 同一張卡在 A 店賣 100 元、B 店收 200 元，有人就會從 A 買來賣給 B。 }
    - { term: 米塔制（mita）, plain: 西班牙殖民者強迫安地斯原住民輪流到礦坑工作的制度。, example: 每個村子每年都要派一定人數去做很危險的工作，不能拒絕。 }
  primary_source:
    - { text: "所貿金錢，歲無慮數十萬，公私並賴", from: 周起元〈東西洋考序〉（張燮《東西洋考》，1617 年成書），談隆慶開海後的海外貿易（轉引自范金民演講稿）, src: s6 }
  historiography: |
    **白銀是中國「吸」過去的，還是世界「推」過去的？** 經濟史學者弗林與吉拉德茲認為，中國對白銀的需求是推動全球白銀貿易的主力；貢德．弗蘭克（Andre Gunder Frank）也強調中國在世界經濟中的中心地位。[s5][s8] 丸橋充拓則從明朝財政看，認為北方邊防軍需改用白銀，才是把白銀拉進中國的關鍵。[s7]
    **白銀不夠，讓明朝滅亡了嗎？** 有一種說法認為 1630–40 年代日本與美洲白銀減少，造成通貨緊縮，加速明朝在 1644 年滅亡。[s1] 但萬志英（von Glahn）認為 1640 年前後流入中國的白銀並沒有明顯減少，存量下降最多約 4%，不足以造成危機；弗蘭克則不同意，認為下降很突然、和明亡有關。[s5]
  misconceptions:
    - 白銀不是「免費」流進中國：中國用絲綢、瓷器等商品去換，這是一種交易，不是單純的朝貢。[s1][s2]
    - 美洲白銀的背後有巨大的代價：波托西每年徵調 1 萬 3 千名原住民男子強迫勞動，許多人死於事故或汞中毒。[s4]
  perspectives:
    - { history: 中國史, text: 從中國看，白銀支撐了明朝的稅制與商業，也讓國家財政受制於外國銀源。 }
    - { history: 美洲史, text: 從美洲看，白銀帶來波托西的繁榮，也帶來原住民的強迫勞動與死亡。 }
    - { history: 日本史, text: 從日本看，白銀讓戰國大名和商人有錢購買中國商品。 }
    - { history: 世界通史, text: 從世界看，這是各大洲第一次被同一種商品持續連在一起。 }
crosscheck: { date: 2026-10-25, by: 獨立查核 agent（未參與寫作）, result: 通過, notes: "初查不通過，依查核建議修正後複查通過；小建議已修正。" }
verification: 交叉確認
lens_status: 無直接論述
diagram:
  title: "白銀為什麼一直流進中國"
  nodes:
    - {"id": "n1", "icon": "📜", "label": "明朝改用白銀"}
    - {"id": "n2", "icon": "⚖️", "label": "銀在中國很值錢"}
    - {"id": "n3", "icon": "🚢", "label": "美洲、日本銀流入"}
    - {"id": "n4", "icon": "🧾", "label": "推行一條鞭法"}
  edges:
    - {"from": "n1", "to": "n2", "label": "用銀多，自產少"}
    - {"from": "n2", "to": "n3", "label": "商人運銀來賺價差"}
    - {"from": "n3", "to": "n4", "label": "有銀可以繳稅"}
  note: "美洲波托西和日本石見大量產銀，是另一邊的條件。到底是中國把銀「吸」來，還是世界把銀「推」來，史家看法不一。"
  src: ["s1", "s2", "s3", "s4", "s5", "s6", "s8"]
---

## B1 物資與用途

白銀在明朝中國用來繳稅、發軍餉、做大額交易；在歐洲和美洲則用來鑄幣、支付國際貿易。[s1][s2]

## B2 產地與控制權

主要產地是西班牙控制的美洲（波托西、墨西哥）和日本（石見等銀山）。[s2][s3][s4] 波托西的里科山在 16 世紀後半估計產出全世界約六成的白銀（估計）。[s4]

## B3 生產技術與勞動

波托西靠米塔制強迫原住民勞動，每年徵調約 1 萬 3 千人，約占成年男性的七分之一；許多人死於事故與汞中毒。[s4] 日本石見則用從朝鮮傳入的灰吹法提煉。[s3]

## B4 運輸路線與咽喉

三條主要路線：美洲→馬尼拉（大帆船）→福建；日本→葡萄牙或中國商人→中國；美洲→歐洲→繞過非洲到亞洲。[s1][s2][s3]

## B5 規模與數量

- 葡萄牙人每年經澳門運入中國的日本白銀約 10–20 公噸（各家估計不同：一說約 20 公噸；另一研究算出 1585–1630 年平均每年流入澳門的白銀 33 萬多兩，約 12 公噸）。[s1][s9]
- 17 世紀大部分時間，每年約 150 公噸美洲白銀經歐洲轉運到亞洲（估計，一種說法）。[s2]
- 中國吸收了墨西哥與玻利維亞產銀的約一半（一種估計）。[s1]
- 16 世紀後期流入中國的國外白銀約每年 30–40 萬兩（另一種估計）。[s7]
（各家估計單位與範圍不同，差距很大。）

## B6 經濟與財政角色

白銀讓明朝可以推行以銀繳稅的一條鞭法，也讓江南、福建的商業更活躍。[s1][s6]

## B7 權力與政治連結

明朝 1567 年開放民間出洋（隆慶開海），但仍禁止直接到日本；走私因利潤高而持續不斷。[s6] 日本 1639 年禁止澳門商人進入長崎，1668 年起限制白銀出口。[s1]

## B8 雙軌解讀

### 李彔

無直接論述：查不到李彔公開講稿談明代白銀流動。

### 哈拉瑞

無直接論述：查不到哈拉瑞公開摘要專門談明代白銀流動。

## B9 今日對照鉤子

「一個大經濟體的貨幣需求，牽動全世界的生產與航運」的結構。[s5][s8]

## B10 不可類比的差異

當時白銀是實體金屬，數量受礦產限制，運送要好幾個月；今天的貨幣多是電子紀錄，央行可以調整數量，國際資金一秒就能移動，不能直接把白銀流動當成今天的資金流動。[s1][s2]
