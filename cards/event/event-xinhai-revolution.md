---
id: event-xinhai-revolution
type: event
name: 辛亥革命
aliases: [武昌起義, 孫中山, 1911 Revolution, Xinhai Revolution, 雙十節, 孫文, 袁世凱, 清帝退位, 溥儀, 同盟會, 黃興, 黎元洪, 保路運動, Sun Yat-sen, 辛亥革命, Chinese Revolution of 1911, Wuchang Uprising, Yuan Shikai, 武昌起义, 孙中山]
civilization: [中國（清）, 中華民國]
track: china
time:
  start: 1911
  end: 1912
  precision: exact
  src: [s1, s2, s4]
summary_line: 大事｜宮廷／政治中心｜武昌｜辛亥革命
one_line: "清朝被推翻、中華民國成立，中國結束帝制，但之後並沒有馬上得到穩定的民主。"
place:
  primary_field: 宮廷／政治中心
  secondary_fields: [城市／都會, 戰場]
  locations:
    - { name_ancient: 武昌, name_modern: 武漢市武昌區（中國湖北）, lat: 30.5540, lng: 114.3160, precision: schematic, role: 1911 年 10 月 10 日新軍起義地（座標為今武昌區）, src: [s1, s2] }
    - { name_ancient: 成都, name_modern: 成都（中國四川）, lat: 30.5728, lng: 104.0668, precision: schematic, role: 保路運動中心，1911 年 9 月成都血案（座標為今市中心）, src: [s2, s3] }
    - { name_ancient: 南京, name_modern: 南京（中國江蘇）, lat: 32.0603, lng: 118.7969, precision: schematic, role: 1912 年 1 月 1 日中華民國臨時政府成立地（座標為今市中心）, src: [s1, s2] }
    - { name_ancient: 北京, name_modern: 北京（中國）, lat: 39.9042, lng: 116.4074, precision: schematic, role: 清廷所在，1912 年 2 月 12 日頒布退位詔書（座標為今市中心）, src: [s1, s2] }
  scale: area
structure_tags: [革命與政權更替, 合法性危機, 臨界點, 強人繞過制度]
topics: [革命, 帝國的衰亡]
links: [war-opium-war, event-french-revolution, war-sino-japanese-1937, event-taiwan-cultural-association]
causes:
  - { id: war-opium-war, rel: 背景, why: 從鴉片戰爭、英法聯軍到甲午戰爭接連戰敗，清廷威信大降，許多人相信必須改變制度。, src: [s1] }
effects:
  - { id: event-warlord-era, rel: 背景, why: 革命結束帝制卻沒建立穩定的民主，袁世凱稱帝失敗病逝後，中國陷入軍閥混戰。, src: [s1, s2] }
counterparts:
  - { id: event-french-revolution, note: "相似：都推翻延續很久的君主制、建立共和，之後都出現強人（袁世凱、拿破崙）甚至恢復帝制。不同：辛亥革命由地方新軍起義引發，以清帝和平退位、袁世凱接任收場；法國大革命從首都群眾起事開始，處死國王並經歷恐怖統治。", src: [s1, s2] }
sources:
  - { id: s1, title: "1911 Revolution — Wikipedia", url: "https://en.wikipedia.org/wiki/1911_Revolution", accessed: 2026-10-25 }
  - { id: s2, title: "辛亥革命 — 維基百科", url: "https://zh.wikipedia.org/zh-tw/辛亥革命", accessed: 2026-10-25 }
  - { id: s3, title: "Railway Protection Movement — Wikipedia", url: "https://en.wikipedia.org/wiki/Railway_Protection_Movement", accessed: 2026-10-25 }
  - { id: s4, title: "烏海市烏達區人民法院，〈辛亥革命〉— 澎湃新聞澎湃號（2021）", url: "https://m.thepaper.cn/newsDetail_forward_11794479", accessed: 2026-10-25 }
verification: 交叉確認
lens_status: 無直接論述
images:
- url: https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Hubei_Military_Government.jpg/960px-Hubei_Military_Government.jpg
  page: https://commons.wikimedia.org/wiki/File:Hubei_Military_Government.jpg
  title: 武昌起義後的湖北軍政府
  creator: 攝影者不詳
  year: 1911
  license: Public domain（PD-China／PD-anon-1923；2026-11-10 已核對 Commons 檔案頁）
  caption: 1911 年 10 月武昌起義後，革命軍在武昌成立湖北軍政府，門前掛著起義用的十八星旗；各省接著紛紛宣布獨立。
  kind: 當時
diagram:
  title: "清朝為什麼在辛亥革命後垮臺？"
  shape: converge
  nodes:
    - {"id": "n1", "icon": "🏳️", "label": "對外接連戰敗"}
    - {"id": "n2", "icon": "👑", "label": "皇族內閣上路"}
    - {"id": "n3", "icon": "✊", "label": "革命黨宣傳起義"}
    - {"id": "n4", "icon": "🚂", "label": "鐵路收歸國有"}
    - {"id": "n5", "icon": "🚩", "label": "清帝退位、共和"}
  edges:
    - {"from": "n1", "to": "n5", "label": "朝廷威信大降"}
    - {"from": "n2", "to": "n5", "label": "立憲派很失望"}
    - {"from": "n3", "to": "n5", "label": "新軍受思想影響"}
    - {"from": "n4", "to": "n5", "label": "引爆保路、武昌"}
  note: "清帝退位還靠袁世凱與革命軍談判。財政危機、滿漢矛盾沒另外畫；革命後並沒有馬上安定。"
  src: ["s1", "s2", "s3"]
---

## C1 背景

鴉片戰爭、英法聯軍與 1895 年甲午戰爭接連戰敗，讓許多人相信必須改變制度。[s1] 滿清統治者與漢人之間的矛盾、外國侵逼與不平等條約、財政危機，都讓清廷威信下降。[s1][s2] 清末推動新政與預備立憲，但 1911 年 5 月成立的內閣多數是皇族（「皇族內閣」），立憲派認為朝廷沒有誠意。[s2] 1905 年，孫中山的興中會等團體合組同盟會，主張驅逐滿人、建立共和；多次起義（含 1911 年 4 月廣州黃花崗之役）都失敗。[s2]

## C2 經過

- 1911 年 5 月：清廷宣布鐵路收歸國有，並以路權向英、德、法、美銀行團借款 1,000 萬英鎊，引發四川等地「保路運動」。[s3]
- 1911 年 9 月 7 日：四川總督逮捕保路領袖，軍隊向群眾開槍（成都血案，死亡人數說法從 32 人到數十人不等）。[s3] 清廷從湖北調兵入川，武昌防務空虛。[s2][s3]
- 1911 年 10 月 10 日：武昌新軍起義，黎元洪被推為湖北軍政府都督。[s1][s2]
- 約兩個月內，多省宣布脫離清廷獨立（中文維基說 14 省，另有資料說 15 省）。[s2][s4]
- 1911 年 12 月 29 日：各省代表在南京選孫中山為臨時大總統；1912 年 1 月 1 日中華民國臨時政府成立。[s1][s2]
- 清廷起用袁世凱為內閣總理大臣與革命軍談判；孫中山同意讓位給袁，袁則逼清廷退位。[s1][s2]
- 1912 年 2 月 12 日：6 歲的宣統皇帝溥儀頒布退位詔書；3 月 10 日袁世凱就任臨時大總統。[s1][s2][s4]

## C3 關鍵人物與群體

孫中山（同盟會領袖）、黃興、宋教仁、黎元洪等革命領導人；北洋軍領袖袁世凱。[s1] 群體上，受革命思想影響的新軍、留日學生、要求立憲的地方士紳與保路運動群眾，都是關鍵力量。[s1][s2][s3]

## C4 制度或機制變化

- **帝制 → 共和**：結束兩千多年的帝制，建立中國第一個共和國。[s1][s2]
- **正當性來源改變**：統治的理由從「天命／皇統」改為「共和、民族」等原則。[s1]
- **權力和平轉移的特殊形式**：清廷以退位詔書交出政權，而不是被攻破京城。[s1][s2]

## C5 受益者與受損者

受益：革命黨人與立憲派士紳一度掌握政治舞台；手握北洋軍的袁世凱成為最大贏家。[s1][s2] 受損：滿清皇室與旗人失去統治地位。[s1] 傷亡（估計）：英文維基資訊框列清軍約 17 萬、革命軍約 5 萬傷亡，但只有單一來源，數字宜保留。[s1]

## C6 直接結果

中華民國成立；西藏、外蒙古等地脫離或宣布獨立。[s1] 袁世凱 1915 年 12 月稱帝（洪憲），因反對而在 1916 年 3 月取消，6 月病逝。[s1] 之後中國進入軍閥割據，還發生過復辟清朝的嘗試。[s1][s2]

## C7 長期影響

臺灣的中華民國與大陸的中華人民共和國都宣稱繼承辛亥革命的遺產（民族主義、共和、現代化、國家統一）；10 月 10 日是臺灣的國慶日。[s1] 但革命後並沒有立刻帶來穩定的民主，軍閥混戰與外國勢力干預持續多年。[s1][s2]

## C8 雙軌解讀

### 李彔

無直接論述。

### 哈拉瑞

無直接論述：查到的公開摘要沒有談辛亥革命。

## C9 今日對照鉤子

「地方抗爭 → 中央調兵 → 別處空虛 → 起義成功」：保路運動與武昌起義的連鎖關係，顯示壓力在系統中如何傳遞。[s2][s3] 也可思考「革命成功 ≠ 新秩序建立」：推翻舊政權後，掌握軍隊的人往往決定下一步。[s1]

## C10 不可類比的差異

辛亥革命時中國大多數人是農民，政治參與限於少數新軍、學生與士紳，與今天大眾傳播、普遍教育的社會不同。[s1][s2] 「和平退位」靠的是袁世凱的北洋軍在中間施壓，這種特殊的權力結構很難照搬到其他情境。[s1][s2]
