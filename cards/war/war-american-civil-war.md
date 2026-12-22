---
id: war-american-civil-war
type: war
name: 南北戰爭
aliases: [美國內戰, American Civil War, 林肯, Abraham Lincoln, 解放奴隸宣言, 蓋茲堡, Emancipation Proclamation, Gettysburg, 羅伯特·李, 格蘭特, 邦聯, Confederacy, 第十三修正案, Civil War, Confederate States of America, Union, 傑佛遜·戴維斯, Jefferson Davis, Robert E. Lee, Ulysses S. Grant, 綠鈔, Greenbacks, 國家銀行法, National Banking Act, 傑伊·庫克, Jay Cooke, Thirteenth Amendment, 重建, Reconstruction, 美国内战, 南北战争, 邦联]
civilization: [美國（內戰與工業化）]
track: west
time:
  start: 1861
  end: 1865
  precision: exact
  src: [s1, s2]
summary_line: 戰爭｜戰場｜美國東部與密西西比河流域｜南北戰爭
place:
  primary_field: 戰場
  secondary_fields: [宮廷／政治中心, 港口／海峽]
  locations:
    - { name_ancient: 桑特堡, name_modern: 美國南卡羅來納州查爾斯頓港, lat: 32.7523, lng: -79.8747, precision: schematic, role: 1861 年 4 月 12 日邦聯軍炮轟此地而開戰, src: [s1] }
    - { name_ancient: 華盛頓特區, name_modern: 美國華盛頓特區, lat: 38.9072, lng: -77.0369, precision: schematic, role: 聯邦政府與林肯所在地, src: [s1] }
    - { name_ancient: 里奇蒙, name_modern: 美國維吉尼亞州里奇蒙, lat: 37.5407, lng: -77.4360, precision: schematic, role: 邦聯後期首都, src: [s1] }
    - { name_ancient: 蓋茲堡, name_modern: 美國賓夕法尼亞州蓋茲堡, lat: 39.8309, lng: -77.2311, precision: schematic, role: 1863 年 7 月 1 至 3 日戰役所在地, src: [s1, s4] }
    - { name_ancient: 維克斯堡, name_modern: 美國密西西比州維克斯堡, lat: 32.3526, lng: -90.8779, precision: schematic, role: 1863 年 7 月 4 日投降，北軍控制密西西比河, src: [s1] }
    - { name_ancient: 阿波馬托克斯縣府, name_modern: 美國維吉尼亞州阿波馬托克斯, lat: 37.3823, lng: -78.7978, precision: schematic, role: 1865 年 4 月 9 日李將軍向格蘭特投降, src: [s1] }
  scale: area
structure_tags: [聯盟破裂, 全面戰爭, 經濟施壓與制裁, 戰爭融資, 金融制度創新, 基礎建設網絡, 公民身分擴張, 憲政分權]
topics: [紙幣, 通貨膨脹, 內戰, 奴隸制]
links: [event-us-constitution, event-declaration-of-independence, event-westward-expansion, finance-hamilton-financial-plan, tech-railway, tech-telegraph, event-gilded-age-industrialization, finance-federal-reserve, finance-gold-standard]
causes:
  - { id: event-westward-expansion, rel: 促成, why: 美國向西擴張後，南北長期爭吵奴隸制能不能帶到西部新領土，衝突越積越深。, src: [s1, s2] }
effects:
  - { id: event-gilded-age-industrialization, rel: 背景, why: 戰時北方的工廠、鐵路和聯邦財政都擴張，國家銀行和全國通用紙鈔也成形，替戰後工業化打好底子。, src: [s1, s7] }
  - { id: event-reconstruction, rel: 直接引發, why: 南方戰敗、奴隸獲得自由後，國會通過修正案給黑人公民權與投票權，但 1877 年聯邦撤軍後又被大幅限縮。, src: [s11] }
counterparts: "無適當對照：中國軌現有卡片中沒有同時期（19 世紀中葉）因統一與分裂問題而爆發的內戰卡；同期的太平天國尚未建卡，不硬湊。"
sources:
  - { id: s1, title: "American Civil War — Wikipedia", url: "https://en.wikipedia.org/wiki/American_Civil_War", accessed: 2026-10-31, tier: 百科 }
  - { id: s2, title: "美國內戰 — 維基百科", url: "https://zh.wikipedia.org/zh-tw/美國內戰", accessed: 2026-10-31, tier: 百科 }
  - { id: s3, title: "Emancipation Proclamation（1863 年 1 月 1 日）— The Avalon Project, Yale Law School", url: "https://avalon.law.yale.edu/19th_century/emancipa.asp", accessed: 2026-10-31, tier: 一手 }
  - { id: s4, title: "Gettysburg Address（1863 年 11 月 19 日，Bliss 版）— The Avalon Project, Yale Law School", url: "https://avalon.law.yale.edu/19th_century/gettyb.asp", accessed: 2026-10-31, tier: 一手 }
  - { id: s5, title: "Declaration of the Immediate Causes which Induce and Justify the Secession of the State of Mississippi（1861）— The Avalon Project, Yale Law School", url: "https://avalon.law.yale.edu/19th_century/csa_missec.asp", accessed: 2026-10-31, tier: 一手 }
  - { id: s6, title: "13th Amendment to the U.S. Constitution: Abolition of Slavery（1865）— National Archives", url: "https://www.archives.gov/milestone-documents/13th-amendment", accessed: 2026-10-31, tier: 一手 }
  - { id: s7, title: "National Banking Acts of 1863 and 1864 — Federal Reserve History", url: "https://www.federalreservehistory.org/essays/national-banking-acts-of-1863-and-1864", accessed: 2026-10-31, tier: 通論 }
  - { id: s8, title: "Legal Tender Act of 1862 — Wikipedia", url: "https://en.wikipedia.org/wiki/Legal_Tender_Act_of_1862", accessed: 2026-10-31, tier: 百科 }
  - { id: s9, title: "Jay Cooke — Wikipedia", url: "https://en.wikipedia.org/wiki/Jay_Cooke", accessed: 2026-10-31, tier: 百科 }
  - { id: s10, title: "King Cotton — Wikipedia", url: "https://en.wikipedia.org/wiki/King_Cotton", accessed: 2026-10-31, tier: 百科 }
  - { id: s11, title: "Reconstruction era — Wikipedia", url: "https://en.wikipedia.org/wiki/Reconstruction_era", accessed: 2026-10-31, tier: 百科 }
  - { id: s12, title: "Lincoln's Second Inaugural Address（1865 年 3 月 4 日）— The Avalon Project, Yale Law School", url: "https://avalon.law.yale.edu/19th_century/lincoln2.asp", accessed: 2026-10-31, tier: 一手 }
importance: 3
learn:
  histories: [美國史, 世界通史, 錢的歷史]
  why_care: 這場戰爭決定了美國是否分裂、奴隸制是否存續，也催生了全國通行的紙鈔與國家銀行體系，是理解現代美國的起點。[s1][s3][s7]
  story: |
    1860 年林肯當選總統，南方的南卡羅來納等州擔心奴隸制受威脅，陸續宣布脫離聯邦，組成邦聯。[s1][s5] 1861 年 4 月 12 日，邦聯軍炮轟桑特堡，戰爭爆發。[s1] 北方人口、工廠與鐵路都占優勢。[s1] 1863 年 1 月 1 日，林肯發布《解放奴隸宣言》，宣告叛亂地區的被奴役者「永遠自由」，戰爭目標從保住聯邦擴大到終結奴隸制。[s3] 為了籌措軍費，北方發行不能兌換黃金的「綠鈔」，並設立國家銀行體系。[s7][s8] 1865 年 4 月 9 日，李將軍在阿波馬托克斯投降；同年 12 月，第十三修正案獲得批准，奴隸制在全美被廢除。[s1][s6]
  key_terms:
    - { term: 邦聯, plain: 1861 年脫離美國的南方 11 州組成的政權，首都先在蒙哥馬利，後遷里奇蒙。, example: 像班上一部分同學宣布退出班級，自己另選班長。 }
    - { term: 解放奴隸宣言, plain: 林肯 1863 年 1 月 1 日發布的命令，宣告叛亂各州被奴役者自由，但並未涵蓋所有地區。, example: 校長只宣布「正在鬧事的班級」的規定作廢，其他班級暫時不受影響。 }
    - { term: 綠鈔, plain: 1862 年起北方政府發行、背面印成綠色、不能兌換黃金的紙幣。, example: 學校發行只能在福利社用、不能換現金的點數卡。 }
    - { term: 國家銀行, plain: 依 1863 年法律設立、須持有聯邦公債作為擔保才能發行銀行券的銀行。, example: 要拿「借據」放在保險箱，才能發行自己的代金券。 }
    - { term: 重建, plain: 戰後 1865 至 1877 年間，重新讓南方各州回到聯邦、並處理解放黑人地位的時期。, example: 吵架分家後重新合班，還得訂新規則保障原本被欺負的人。 }
    - { term: 封鎖, plain: 用軍艦擋在港口外，不讓貨物進出，削弱對方經濟。, example: 在校門口擋住外送，讓裡面的人買不到東西。 }
  primary_source:
    - text: "Our position is thoroughly identified with the institution of slavery--the greatest material interest of the world.（我們的立場與奴隸制度緊緊相連——那是世界上最大的物質利益。）"
      from: 密西西比州〈脫離聯邦的立即原因宣言〉，1861 年 1 月（Avalon Project 英文原文；中文為本站摘譯）
      src: s5
    - text: "the people whereof shall then be in rebellion against the United States, shall be then, thenceforward, and forever free（其人民屆時仍在反叛合眾國的各州，其被奴役者自此永遠自由。）"
      from: 林肯《解放奴隸宣言》，1863 年 1 月 1 日（Avalon Project 英文原文；中文為本站摘譯，節錄自完整長句）
      src: s3
    - text: "Neither slavery nor involuntary servitude, except as a punishment for crime … shall exist within the United States（除作為犯罪的刑罰外，奴隸制與強制勞役不得存在於合眾國境內。）"
      from: 美國憲法第十三修正案第 1 款，1865 年（National Archives 英文原文；中文為本站摘譯，以刪節號省略中間字句）
      src: s6
  historiography: |
    **戰爭的原因是奴隸制，還是「州權」？** 南方各州自己的脫離宣言（例如密西西比）直接把奴隸制放在最前面，林肯在 1865 年的第二次就職演說也說，奴隸這個利益「不知怎麼的就是戰爭的起因」。[s5][s12] 後來南方的「失落的事業」（Lost Cause）敘事則強調州權與經濟差異；英文維基整理的主流學界看法則認為，奴隸制是核心原因。[s1]
    **為什麼北方贏？** 一派強調資源決定論：北方人口、工業與鐵路優勢，加上封鎖與控制密西西比河，讓南方難以長期支撐。[s1] 另一派則強調偶然與領導：蓋茲堡、亞特蘭大等戰役的勝負，加上 1864 年林肯能否連任，都曾讓結局未定。[s1]
    **重建算成功還是失敗？** 早期史家（所謂 Dunning 學派）否定重建；後來修正派學者重視重建賦予黑人公民權與投票權的意義，也指出它因 1877 年聯邦撤軍與南方暴力而未能落實。[s11]
  misconceptions:
    - 《解放奴隸宣言》沒有立刻解放全美所有奴隸：它只適用於當時處於叛亂的地區，邊境各州與部分已被北軍占領的地區不在名單內，全國廢奴要等第十三修正案。[s3][s6]
    - 北方並不是一開始就為廢奴而戰：開戰時主要目標是維持聯邦，解放奴隸是戰爭中途才成為政策。[s1][s3]
    - 戰爭結束不等於奴隸與平等問題解決：重建在 1877 年結束後，南方黑人的權利又受到大幅限縮。[s11]
  perspectives:
    - { history: 美國史, text: "從美國史看，這是聯邦存續、奴隸制終結與聯邦政府權力擴張的轉折點。[s1][s6]" }
    - { history: 世界通史, text: "從世界史看，這是工業化國家以鐵路、電報與大規模動員打的戰爭，也是 19 世紀大規模廢除奴隸制的案例之一。[s1]" }
    - { history: 錢的歷史, text: "從錢的歷史看，美國因戰爭第一次大量發行不能兌換金銀、法律規定必須收受的聯邦紙幣（綠背紙幣），並建立國家銀行體系。[s7][s8]" }
crosscheck: { date: 2026-10-31, by: 獨立查核（claude-sonnet-5-5 另一次呼叫，未參與寫作，比對抓取的來源原文）, result: 通過, notes: "逐項對照 s1、s2、s3、s5、s6、s8、s9、s10、s11、s12，未發現明確事實錯誤或捏造引文。日期（1861/4/12、1863/1/1、1863/7/1–4、1865/4/9、1865/12/6 批准第十三修正案）、邦聯 11 州與四個邊境州、綠鈔 1.5 億起發與累計約 4.5 億、鐵路里程約 2.5 倍、徵兵時間（南 1862、北 1863）皆與來源或公認史實相符。三段一手引文（密西西比宣言、解放宣言、第十三修正案）與 Avalon 及國家檔案館原文一致。六處座標大致正確。僅有數點受限：s7 抓取失敗（Content Not Found），國家銀行法一節無法逐字核對，但與公認史實一致；s1 被截斷，18 萬黑人士兵、Hacker 2011 估計等細節無法在原文中確認，但符合通說；「前一年存貨充足」略含糊，來源指 1861 年春季歐洲倉庫積壓。" }
verification: 交叉確認
lens_status: 無直接論述
images:
  - url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Thure_de_Thulstrup_-_L._Prang_and_Co._-_Battle_of_Gettysburg_-_Restoration_by_Adam_Cuerden.jpg/960px-Thure_de_Thulstrup_-_L._Prang_and_Co._-_Battle_of_Gettysburg_-_Restoration_by_Adam_Cuerden.jpg"
    page: "https://commons.wikimedia.org/wiki/File:Thure_de_Thulstrup_-_L._Prang_and_Co._-_Battle_of_Gettysburg_-_Restoration_by_Adam_Cuerden.jpg"
    title: "蓋茨堡戰役"
    creator: "圖爾斯楚普（Thure de Thulstrup）原畫，L. Prang 公司印製"
    year: "1887"
    license: "Public domain"
    caption: "硝煙中，兩軍步兵正面交火，前景是指揮官、馬匹和大砲。這是戰役二十多年後畫的紀念版畫。"
    kind: "後世"
---

## A1 交戰方與聯盟結構

雙方是美國聯邦（北方）與邦聯（Confederate States of America，南方）。邦聯由南方 11 個蓄奴州組成，領導人是總統傑佛遜·戴維斯。[s1][s2] 聯邦方面除了自由州，還包括特拉華、馬里蘭、肯塔基、密蘇里這幾個留在聯邦內的蓄奴「邊境州」。[s1] 戰爭期間沒有任何外國政府正式承認邦聯。[s1]

## A2 起因：結構與導火線

**結構**：南方經濟高度依賴被奴役者的勞動與棉花出口，北方則走向工業化與自由勞動；雙方對奴隸制能否擴張到西部新領土長期衝突。[s1][s2] 密西西比州的脫離宣言直接寫明，南方的立場與奴隸制緊緊相連；林肯在 1865 年第二次就職演說中也說，大家都知道奴隸這項利益某方面是戰爭的起因。[s5][s12] 後世有人以「州權」解釋戰爭，但學界主流認為奴隸制是核心。[s1]

**導火線**：1860 年 11 月林肯當選；他代表的共和黨主張限制奴隸制向新領土擴張，並未主張在既有蓄奴州廢奴。[s1] 南卡羅來納州 1860 年 12 月 20 日率先脫離，其他南方州相繼跟進，1861 年 2 月成立邦聯。[s1][s2] 1861 年 4 月 12 日邦聯軍炮轟桑特堡，戰爭爆發，維吉尼亞等上南方各州隨後也加入邦聯。[s1]

## A3 戰場與地理咽喉

戰場大致分三處：東部以維吉尼亞為主，雙方首都（華盛頓與里奇蒙）相距不遠；西部沿田納西河、密西西比河流域；以及大西洋與墨西哥灣沿岸的海上封鎖線。[s1] 1863 年 7 月 4 日維克斯堡投降，北軍控制整條密西西比河，把邦聯切成東西兩半。[s1] 北方海軍封鎖南方港口，限制棉花出口與軍需進口。[s1]

## A4 兵力與軍事技術

**兵力（估計）**：北方先後投入約 200 萬人，南方約 75 萬至 100 萬人；北方人口約 2,200 萬，南方約 900 萬，其中約 350 萬是被奴役者。[s1] 戰爭後期約有 18 萬黑人在聯邦陸軍服役。[s1]
**死亡（估計）**：傳統估計約 62 萬人，近年研究（J. David Hacker，2011）提高到約 75 萬人，各來源數字不一。[s1]
**技術**：線膛步槍（以彈丸提高射程與準度）使防守方占優勢；鐵路與電報用於調兵與指揮；1862 年出現鐵甲艦對戰。[s1]

## A5 後勤與補給

北方的鐵路與工廠網絡較密，能把兵員與軍需運往前線；南方鐵路較少，加上海上封鎖，補給與零件日益吃緊。[s1] 北方鐵路里程約為南方的兩倍多（估計，各來源數字略有出入）。[s1] 雙方後期都實行徵兵，南方在 1862 年，北方在 1863 年。[s1]

## A6 財政與資源

**北方的三項創新**：
- **綠鈔**：1862 年 2 月的《法定貨幣法》授權發行不能兌換黃金的美鈔，即綠鈔；最初額度 1.5 億美元，後來累計約 4.5 億美元（估計，各來源略有差異）。[s8]
- **國家銀行體系**：1863 年《國家銀行法》（1864 年修訂）建立聯邦特許的國家銀行，這些銀行須持有聯邦公債作為發行銀行券的擔保，因此替政府創造了公債需求。[s7]
- **向民眾賣公債**：財政部長蔡斯委託銀行家傑伊·庫克（Jay Cooke）推銷公債，透過報紙廣告與代理人網絡，把公債賣給一般民眾。[s9] 實際銷售總額：來源不足，本卡未查證。

**南方**：同樣大量印製紙幣，物價飛漲；邦聯曾寄望棉花能換取外援，但失敗（見 A7、A9）。[s1][s10] 具體通膨倍數：來源不足。

## A7 關鍵轉折

- 1861 年 4 月：桑特堡之戰，戰爭爆發。[s1]
- 1862 年 9 月：安提塔姆戰役後，林肯發布《解放奴隸宣言》初稿；1863 年 1 月 1 日正式生效。[s1][s3]
- 1863 年 7 月 1 至 3 日：蓋茲堡之役，李將軍北進賓夕法尼亞失敗；7 月 4 日維克斯堡投降。[s1] 同年 11 月 19 日林肯發表蓋茲堡演說，說政府要由人民所有、由人民執掌、為人民服務，不得從地球上消失。[s4]
- 1864 年 9 月：北軍占領亞特蘭大，同年 11 月林肯連任。[s1]
- 1865 年 4 月 9 日：李將軍在阿波馬托克斯向格蘭特投降。[s1]

## A8 結果

北方獲勝，邦聯瓦解，美國維持統一。[s1][s2] 李將軍投降後，其他南軍陸續投降，一般視 1865 年春為戰爭結束；各來源對「正式結束日」的認定略有差異。[s1] 1865 年 12 月，第十三修正案獲批准，奴隸制與強制勞役（犯罪刑罰除外）在全美被禁止，約 400 萬被奴役者獲自由（估計，依 1860 年人口普查）。[s1][s6] 林肯於 1865 年 4 月 14 日遇刺，次日去世。[s1]

## A9 長期影響

- **重建（1865–1877）**：第十四修正案給予公民身分與平等保護，第十五修正案禁止因種族而剝奪男性投票權；但 1877 年重建結束後，南方黑人權利被大幅限縮。[s11]
- **聯邦權力擴張**：聯邦政府的權力與全國性金融制度（國家銀行、全國通用紙鈔）在戰爭中成形，為後來的工業化做準備。[s1][s7]
- **棉花外交失敗**：南方原以為英法需要南方棉花而會介入，但英國因前一年存貨充足並另尋印度、埃及等來源，加上《解放奴隸宣言》使支持邦聯在政治上更難，因此始終沒有出面承認。[s1][s10]

## A10 雙軌解讀

### 李彔

無直接論述：查不到李彔公開講稿談南北戰爭。

### 哈拉瑞

無直接論述：查不到哈拉瑞公開摘要談南北戰爭。

## A11 今日對照鉤子

三個結構可供對照：一、國內利益集團因一項勞動或經濟制度的存廢而分裂；二、政府在戰時用發行貨幣與向大眾賣公債的方式融資，並因此設計出新的金融制度；三、封鎖與運輸動脈（河流、鐵路）如何決定消耗戰的成敗。[s1][s7][s8][s9] 本卡只描述結構，不作預測。

## A12 不可類比的差異

戰爭核心是奴隸制這項合法存在的制度，以及國家是否可以分裂，與今天的政治極化、地方自治爭議不能直接劃上等號。[s1][s5] 綠鈔時代的美國原本採金本位，戰後花了十餘年才恢復以黃金兌換；今天主要貨幣是不兌換黃金的法定貨幣，貨幣環境不同。[s8] 當時的戰爭動員以徵兵與步兵會戰為主，也與現代戰爭方式有很大差距。[s1]
