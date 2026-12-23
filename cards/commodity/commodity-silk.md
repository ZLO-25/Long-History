---
id: commodity-silk
type: commodity
name: 絲綢
aliases: [絲綢之路, silk, 蠶絲, 養蠶, 絲, sericulture, 賽里斯, Seres, 丝绸]
civilization: [中國（漢）, 羅馬帝國, 安息（帕提亞）]
track: china
time:
  start: -206
  end: 220
  precision: approx
  src: [s1, s2]
summary_line: 物資｜商路｜長安經中亞到羅馬｜絲綢
one_line: "漢代的絲綢是衣料，也能當錢用、當外交禮物，還一路傳到羅馬，讓羅馬人擔心錢往東方流。"
place:
  primary_field: 商路
  secondary_fields: [宮廷／政治中心, 工業／製造區]
  locations:
    - { name_ancient: 長安, name_modern: 西安（中國陝西）, lat: 34.30833, lng: 108.85833, precision: schematic, role: 漢朝廷以絲綢作俸給、賞賜與外交禮物（座標為今西安）, src: [s3] }
    - { name_ancient: 羅馬, name_modern: 羅馬（義大利）, lat: 41.891775, lng: 12.486137, pleiades_id: "423025", precision: exact, role: 遠端消費者；元老院曾試圖禁穿絲綢 }
  scale: line
routes: [stations-zhang-qian]
structure_tags: [關鍵原料壟斷, 默會知識外流, 技術擴散, 商路改道, 戰爭融資]
topics: [絲綢與絲路]
links: [event-zhang-qian-west, war-han-xiongnu, commodity-ferghana-horse]
counterparts:
  - { id: commodity-laurion-silver, note: "相似：一種物資同時是「貨幣」與國家財政工具（絲綢可付俸給、繳稅、送外交禮物；勞里昂白銀鑄成雅典銀幣、支付艦隊）。不同：白銀是礦產，靠奴隸開採；絲綢是手工製品，靠家戶女性養蠶織造，技術本身就是被保護的祕密。", src: [s1, s2] }
sources:
  - { id: s1, title: "History of silk — Wikipedia", url: "https://en.wikipedia.org/wiki/History_of_silk", accessed: 2026-10-25 }
  - { id: s2, title: "Mark Cartwright, Silk in Antiquity — World History Encyclopedia（2017）", url: "https://www.worldhistory.org/Silk/", accessed: 2026-10-25 }
  - { id: s3, title: "Chang'an — Wikipedia", url: "https://en.wikipedia.org/wiki/Chang%27an", accessed: 2026-10-24 }
verification: 交叉確認
lens_status: 無直接論述
diagram:
  title: "絲綢怎麼走到羅馬"
  nodes:
    - {"id": "n1", "icon": "🐛", "label": "漢朝養蠶織絲"}
    - {"id": "n2", "icon": "🐫", "label": "中間人一站站轉手"}
    - {"id": "n3", "icon": "🏛️", "label": "羅馬人買中國絲"}
    - {"id": "n4", "icon": "🪙", "label": "金銀往東方流"}
  edges:
    - {"from": "n1", "to": "n2", "label": "商隊往西運"}
    - {"from": "n2", "to": "n3", "label": "安息人轉賣"}
    - {"from": "n3", "to": "n4", "label": "花金銀去買"}
  note: "沒有商人走完全程。「錢往東流害羅馬財政困難」只是其中一種說法。"
  src: ["s1", "s2"]
---

## B1 物資與用途

衣料與奢侈品，同時也是「錢」：漢代以一定長度的絲綢作為與銅錢並行的價值標準，用來支付官員俸給、賞賜，士兵也領成捆的素絹，絹在市面上當貨幣流通。[s1] 絲綢也是皇帝送給鄰國與藩屬的主要外交禮物，例如前 25 年一年就送出 2 萬匹。[s1][s2]

## B2 產地與控制權

養蠶在中國有很長的歷史：最早的絲織品證據可追溯到新石器時代（約前 4 千紀以前）。[s1][s2] 中國長期嚴守養蠶技術，據說私運蠶種出境者處死（年代不詳）。[s1] 技術最後還是外流：傳說西元 1 世紀初一位遠嫁于闐的公主偷帶蠶種；552 年兩名僧侶把蠶卵藏在竹杖裡帶到拜占庭。[s1]

## B3 生產技術與勞動

養蠶原本是女性的工作，餵蠶、保溫與紡織多由婦女負責；國家與富戶也設大型作坊，大貴族之家有時雇用數百名工人。[s1][s2] 前 2 世紀出現四綜織機，能織錦；漢代絲織每公分可達約 220 根經線。[s1][s2] 種桑地被允許世襲持有，孟子主張再小的田地也要留地種桑。[s2]

## B4 運輸路線與咽喉

沒有任何商人走完全程，絲綢經過一連串中間人轉手。[s1][s2] 前 129 年安息（帕提亞）征服兩河流域，掌握通往中國的路線，再把中國絲綢轉賣給羅馬人。[s1][s2] 商隊一次約 100–500 人，每頭駱駝或犛牛載約 140 公斤貨物。[s1] 絲綢之路的「開通」年代各說不一（前 130、前 114 等）。[s1][s2]

## B5 規模與數量

估計：唯一查到的漢代數字是前 25 年送出的 2 萬匹外交禮物；整體產量與出口量沒有可靠數字。[s1][s2]

## B6 經濟與財政角色

在漢朝，絲綢是俸給、軍餉與賦稅的支付工具。[s1][s2] 在羅馬，「黃金（白銀）為了買絲綢流向東方」被當時人視為問題，《世界歷史百科》說這被認為是帝國財政困難的原因之一，但這只是一種說法。[s1][s2]

## B7 權力與政治連結

漢朝以絲綢換取匈奴停止劫掠，絲綢是和平的「價碼」。[s1] 依禮制，絲綢原本限於王室，之後很長一段時間只有皇帝與高官能穿。[s1] 羅馬元老院曾以經濟與道德理由試圖禁止穿絲綢，但沒有成功；塞內卡批評絲衣太透、遮不住身體。[s1]

## B8 雙軌解讀

### 李彔

無直接論述。

### 哈拉瑞

無直接論述。

## B9 今日對照鉤子

「一項只有你會做的技術」：中國長期壟斷養蠶技術，但技術最後還是靠人（公主、僧侶）帶了出去。[s1] 也可以想：中間人（安息）控制了路線，就能決定兩端的價格與往來。[s1][s2]

## B10 不可類比的差異

古代絲綢貿易是一連串中間人分段轉手，漢與羅馬幾乎沒有直接往來，談不上兩國間的「貿易逆差」；羅馬人「黃金外流」的抱怨也帶有道德批判成分，數字無從核實。[s1][s2]
