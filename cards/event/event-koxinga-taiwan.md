---
id: event-koxinga-taiwan
type: event
name: 鄭成功攻臺與明鄭時期（東寧）
aliases: [鄭成功, 國姓爺, 明鄭, 明鄭時期, 東寧王國, 鄭經, Koxinga, 施琅攻臺, Kingdom of Tungning, 東寧, 鄭氏王朝, Zheng Chenggong]
civilization: [臺灣（明鄭）, 中國（明）]
track: east
time:
  start: 1661
  end: 1683
  precision: exact
  src: [s1, s2]
summary_line: 大事｜宮廷／政治中心｜承天府（今臺南）｜鄭成功攻臺與明鄭時期（東寧）
place:
  primary_field: 宮廷／政治中心
  secondary_fields: [港口／海峽, 戰場]
  locations:
    - { name_ancient: 承天府（赤崁）, name_modern: 臺南市中西區（臺灣）, lat: 22.9975, lng: 120.2025, precision: schematic, role: 明鄭政治中心, src: [s1] }
    - { name_ancient: 熱蘭遮城（安平鎮）, name_modern: 臺南市安平區（臺灣）, lat: 23.0015, lng: 120.1606, precision: exact, role: 1661–1662 圍城九個月, src: [s1, s3] }
    - { name_ancient: 澎湖, name_modern: 澎湖縣（臺灣）, lat: 23.5655, lng: 119.5793, precision: schematic, role: 1683 清軍施琅攻破明鄭水師, src: [s1] }
    - { name_ancient: 廈門、金門, name_modern: 福建省廈門市、金門縣, lat: 24.45, lng: 118.2, precision: schematic, role: 鄭軍出發地, src: [s1, s2] }
  scale: area
structure_tags: [外部勢力介入, 擴大稅基, 商路改道]
topics: [東印度公司, 海戰與水戰, 移民與移墾, 科舉與教育]
links: [event-dutch-formosa, social-siraya-deer, event-spanish-north-taiwan, event-qing-taiwan-frontier, event-sakoku, commodity-nanban-trade, event-takasago-koku-arima]
causes:
  - { id: event-ming-qing-transition, rel: 背景, why: 清軍入關後，鄭成功擁明抗清，以廈門、金門為基地、靠海上貿易養軍，才有後來能渡海的大軍。, src: [s2] }
  - { id: event-dutch-formosa, rel: 背景, why: 荷蘭時期已有數萬漢人在西南部開墾，鄭家來臺後能在現成的農業社會上屯田養兵。, src: [event-dutch-formosa:s1, event-dutch-formosa:s4] }
effects:
  - { id: event-qing-taiwan-frontier, rel: 直接引發, why: 1683 年清軍攻下澎湖、鄭家投降，清朝取得臺灣；又怕這裡再變成反清基地，所以對渡臺移民設下種種限制。, src: [s1, event-qing-taiwan-frontier:s1] }
counterparts: 無適當對照：目前本站西方軌沒有「流亡政權退到海島、靠海上貿易撐住」的同時期卡片，之後補卡再對照。
sources:
  - { id: s1, title: "Kingdom of Tungning — Wikipedia", url: "https://en.wikipedia.org/wiki/Kingdom_of_Tungning", accessed: 2026-10-25, tier: 百科 }
  - { id: s2, title: "Koxinga — Wikipedia", url: "https://en.wikipedia.org/wiki/Koxinga", accessed: 2026-10-25, tier: 百科 }
  - { id: s3, title: "鄭成功與荷蘭的降約（1662 年 2 月 1 日於熱蘭遮城簽訂），英譯見 W. Campbell, Formosa under the Dutch (1903) — USC US-China Institute", url: "https://china.usc.edu/node/2182", accessed: 2026-10-25, tier: 一手 }
  - { id: s4, title: "Robert Hoppens, Review of Tonio Andrade, Lost Colony (Princeton UP, 2011) — Education About Asia 18:1 (2013)", url: "https://www.asianstudies.org/wp-content/uploads/lost-colony-the-untold-story-of-chinas-first-great-victory-over-the-west.pdf", accessed: 2026-10-25, tier: 學術 }
  - { id: s6, title: "劉翠溶，〈漢人拓墾與聚落之形成：臺灣環境變遷之起始〉，收於《積漸所至：中國環境史論文集》，中央研究院經濟研究所，1995，頁 295–347", url: "https://idv.sinica.edu.tw/ectjliu/%E5%8A%89%E7%BF%A0%E6%BA%B6%E5%AD%B8%E8%A1%93%E8%91%97%E4%BD%9C/W9-%E7%92%B0%E5%A2%83%E5%8F%B21pdf/1995%E6%BC%A2%E4%BA%BA%E6%8B%93%E5%A2%BE%E8%88%87%E8%81%9A%E8%90%BD%E4%B9%8B%E5%BD%A2%E6%88%90.pdf", accessed: 2026-10-25, tier: 學術 }
  - { id: s5, title: "Anne Gerritsen, Review of Tonio Andrade, How Taiwan Became Chinese (Columbia UP, 2008) — Reviews in History, Institute of Historical Research", url: "https://reviews.history.ac.uk/review/864", accessed: 2026-10-25, tier: 學術 }
  - { id: s7, title: "Zheng Zhilong — Wikipedia（英文）", url: "https://en.wikipedia.org/wiki/Zheng_Zhilong", accessed: 2026-11-04, tier: 百科 }
importance: 3
learn:
  histories: [臺灣史, 中國史, 日本史]
  why_care: 臺灣第一次出現由漢人建立、以臺灣為根據地的政權；今天臺灣、中國、日本都把鄭成功當英雄，但理由各不相同。
  story: |
    鄭成功 1624 年生在日本平戶，媽媽是日本人，爸爸是做海上貿易的鄭芝龍。[s2] 清朝入關後，他擁護明朝、在廈門和金門一帶抗清，明朝皇帝賜他國姓，所以人稱「國姓爺」。[s2] 1661 年他打不過清軍，帶著大軍渡海圍攻荷蘭人的熱蘭遮城，九個月後荷蘭人投降。[s1][s3] 但鄭成功 1662 年就病死了，兒子鄭經接手，用屯田養兵、靠對外貿易賺錢。[s1] 1683 年清朝派施琅攻下澎湖，鄭家投降，臺灣從此歸入清朝版圖。[s1]
  key_terms:
    - { term: 國姓爺, plain: 皇帝把自己的姓「朱」賜給鄭成功，大家因此尊稱他「國姓爺」。, example: 就像老闆把公司名號借給你用，代表特別信任你。 }
    - { term: 屯田, plain: 讓軍人平時種田養活自己，打仗時再上戰場。, example: 一邊上學一邊打工付學費，不用全靠家裡給錢。 }
    - { term: 遷界令, plain: 清朝命令沿海居民往內陸搬，讓鄭家拿不到糧食和貿易。, example: 把海邊的商店全部關掉，讓對手買不到東西。 }
  primary_source:
    - { text: "All hostilities committed on either side to be forgotten.（雙方所有的敵對行為一筆勾銷。）", from: 1662 年鄭成功與荷蘭的降約第 1 條（Campbell 1903 英譯；中文為本站摘譯）, src: s3 }
  historiography: |
    **這是「中國第一次打敗西方」嗎？** 歷史學者歐陽泰（Tonio Andrade）在《決戰熱蘭遮》（Lost Colony）用這個說法當副標題，認為荷蘭人在船艦和稜堡要塞上有優勢。[s4] 書評者 Hoppens 指出，書中證據其實顯示這些優勢「很有限」（marginal），在火砲、組織、戰術、紀律等方面鄭軍和荷軍不相上下；他認為用「中國對西方」來形容這場戰爭值得討論，作者自己的證據就能拿來質疑這個副標題。[s4]
    **鄭成功是誰的英雄？** 常見的說法是：中華人民共和國稱他是「收復臺灣」的民族英雄，臺灣把他當成開臺人物，日本則因為他的日本母親與出生地而紀念他；英文維基〈Kingdom of Tungning〉轉述，清朝康熙皇帝把他看成忠於明朝的人，而不是叛賊（這是維基的轉述，不是康熙的原話）。[s1]
  misconceptions:
    - 明鄭不是一開始就想在臺灣長住：鄭成功攻臺，是因為在大陸沿海打不過清軍，需要新的根據地。[s1][s2]
    - 明鄭時期也沒有統治全臺灣：主要在西南部平原，山區和東部大多不受管轄。[s1]
  perspectives:
    - { history: 臺灣史, text: 從臺灣看，這是第一個以臺灣為中心的漢人政權，很多地名、廟宇和開墾都從這時開始。 }
    - { history: 中國史, text: 從中國看，這是明朝最後一股抵抗力量，1683 年清朝收臺代表反清勢力結束。 }
    - { history: 日本史, text: 從日本看，鄭成功生於平戶、母親是日本人，江戶時代還有以他為主角的戲劇。 }
crosscheck: { date: 2026-10-25, by: 獨立查核 agent（未參與寫作）, result: 通過, notes: "C6「也有全臺總人口約 20 萬人以上的估計 [s1][s6]」：s6（劉翠溶）沒有 20 萬的說法（文中的 3 萬家、10 萬人是荷蘭時期末年外國文獻的數字），建議只引 [s1]。C10 仍然引 [s4]（Hoppens 書評）來支持「家族軍事政權」的說法，力道偏弱，建議改引 s1。 小建議已修正。 2026-11-04 第 3 期依複查修改：links 加鎖國、南蠻貿易、高山國；C1 補鄭芝龍在平戶、李旦、荷蘭人與鄭成功出生的連結，新增 s7；2026-11-07 第 3 期修改已查核：開 s7 英維 Zheng Zhilong，李旦為平戶甲必丹、安排鄭芝龍為荷蘭人通譯、1622 澎湖和談任翻譯、荷蘭據臺後成私掠船主、田川松 1624 年生鄭成功（鄭芝龍已先離日）均相符；原寫「在李旦手下當通譯」「1624 年同一年與田川松生下」措辭已依來源改寫。2026-11-15 第 4c 批：史家怎麼吵去維基化，把「維基整理的說法」改成「常見的說法（據維基百科條目）」（Fable 5.2 已複核用字，事實內容未變）" }
verification: 交叉確認
lens_status: 無直接論述
images:
- url: https://upload.wikimedia.org/wikipedia/commons/1/17/Portrait_of_Zheng_Chenggong.jpg
  page: https://commons.wikimedia.org/wiki/File:Portrait_of_Zheng_Chenggong.jpg
  title: 鄭成功像
  creator: 黃梓
  year: 17 世紀中葉
  holder: 中國國家博物館
  license: Public domain（PD-Art／PD-old-100／PD-China；2026-11-10 已核對 Commons 檔案頁）
  caption: 17 世紀中葉的鄭成功畫像，上有他的部屬王忠孝題的「百字贊」；1662 年鄭成功趕走荷蘭人，臺灣進入鄭氏時期。
  kind: 當時
---

## C1 背景

1644 年清軍入關後，鄭成功在福建沿海以廈門、金門為基地擁明抗清，靠海上貿易維持軍隊。[s2] 這張海上貿易網是父親鄭芝龍傳下來的：鄭芝龍年輕時到日本平戶，結識當地的華人甲必丹（華人首領）李旦，由李旦安排替荷蘭人當通譯；1622 年荷蘭人占領澎湖，李旦派他去荷蘭與明朝的和談中當翻譯，荷蘭人轉到臺灣後，他正式成為荷蘭東印度公司的私掠船主。[s7] 他在日本娶了田川松，離開日本後，田川松在 1624 年生下鄭成功。[s7] 所以日本平戶、荷蘭人的大員與福建海商，在鄭成功出生前就已連成一張網（日本商人在臺灣的活動見 event-takasago-koku-arima 卡）。[s7] 1659 年他北攻南京失敗，在大陸沿海打不過清軍，需要新的根據地，於是把目光轉向荷蘭人控制的臺灣。[s1][s2] 清朝的遷界令（逼沿海居民內遷、想切斷鄭家補給）是 1661 年的事；英文維基只寫年份，月份本卡沒查到，所以不把它寫成鄭成功渡海的原因，只當作他渡海前後面對的壓力。[s1][s2]

## C2 經過

1661 年 4 月，鄭成功率約 25,000 人從金門出發，登陸後包圍熱蘭遮城；1662 年 2 月 1 日荷蘭人簽降約離開。[s1][s3] 同年 6 月鄭成功病逝，鄭經繼位，以陳永華等人整頓政務，設天興、萬年二縣。[s1] 1670 年鄭經與英國東印度公司簽約通商。[s1] 1683 年 7 月，清朝施琅率 200 多艘船、2 萬多人出兵，澎湖之戰鄭軍約 12,000 人戰死，9 月年僅 13 歲的鄭克塽投降。[s1]

## C3 關鍵人物與群體

鄭成功（國姓爺）、鄭經、陳永華、鄭克塽；清朝將領施琅；荷蘭最後一任長官揆一；隨鄭軍來臺的士兵與家眷；西南部平原的原住民各社。[s1][s2]

## C4 制度或機制變化

明鄭實行屯田：軍隊分區開墾自給；同時發展蔗糖等出口與海上貿易，蔗糖仍是重要出口品；作物以稻米和甘蔗為大宗。[s1][s6] 行政上設府縣，並推動儒學與科舉式教育。[s1]

## C5 受益者與受損者

**受益**：取得土地的鄭氏將領、士兵與移民；繼續做海上貿易的商人。[s1]
**受損**：被迫撤離的荷蘭東印度公司；土地被開墾、部分起而反抗遭鎮壓的原住民聚落；因遷界令失去家園的大陸沿海居民。[s1][s5]

## C6 直接結果

明鄭末年臺灣漢人人口，中研院劉翠溶認為約 12 萬人較合理；也有全臺總人口約 20 萬人以上的估計，各家差距很大（估計）。[s6][s1] 1683 年清朝取得臺灣，次年設臺灣府，隸屬福建省。[s1]

## C7 長期影響

臺灣從此被納入清朝，漢人移民持續增加；鄭成功在臺灣、中國、日本都成為被紀念的人物，各自用他講不同的故事。[s1][s2]

## C8 雙軌解讀

### 李彔

無直接論述：查不到李彔公開講稿談明鄭時期的臺灣。

### 哈拉瑞

無直接論述：查不到哈拉瑞公開摘要談明鄭時期的臺灣。

## C9 今日對照鉤子

「一個政權在大陸失利後退到海島，靠海上貿易與軍隊屯墾撐下去」，以及「同一個歷史人物被不同國家拿來講不同故事」的結構。[s1][s2]

## C10 不可類比的差異

17 世紀的明鄭是一個家族領導、以明朝名義號召的軍事政權，與今天的國家、民族觀念不同；把鄭成功直接套進今天的兩岸或國族爭論，會忽略當時人自己的想法。[s2][s4]
