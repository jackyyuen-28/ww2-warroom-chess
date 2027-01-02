/* ==========================================================================
 * 烽煙棋局 · 全 132 戰役雙語歷史教育檔案 (Bilingual ZH / EN Educational Pack)
 * - 涵蓋全部 126 場史實戰役 + 6 場戰術殘局（132 / 132 全覆蓋）
 * - 每場提供：英文標題、日期、中英雙語簡介、核心歷史啟示、趣味／冷知識
 * ========================================================================== */
"use strict";

(function() {
  // Compact tuple helper: [titleEn, dateEn, zh, en, lessonZh, lessonEn, factZh, factEn]
  const E = (titleEn, dateEn, zh, en, lessonZh, lessonEn, factZh, factEn) => ({
    titleEn, dateEn, zh, en, lessonZh, lessonEn, factZh, factEn,
  });

  const EDU = {
    /* ==================== CHINA & BURMA (22) ==================== */
    mukden: E(
      "Mukden Incident (Beidaying Breakout)", "Sep 18, 1931",
      "1931年9月18日，日本關東軍自爆南滿鐵路柳條湖段並反誣東北軍所為，趁夜突襲瀋陽北大營。這場事變揭開了中國長達十四年抗戰與二戰遠東戰場的序幕。",
      "On September 18, 1931, Japan's Kwantung Army staged the Liutiaohu railway bombing to invade Manchuria, attacking Beidaying Barracks. It marked the opening crisis of WWII in Asia.",
      "侵略往往以偽造藉口開始，情報與迅速動員決定早期危機的走向。",
      "Aggression often begins with manufactured pretexts; early readiness is critical.",
      "東北軍奉「不抵抗」指令，但王鐵漢團長仍下令開火還擊並帶部突圍。",
      "Despite non-resistance orders, Col. Wang Tiehan fired back to cover his men's breakout."
    ),
    jiangqiao: E(
      "Battle of Jiangqiao (Nonni River Bridge)", "Nov 4–18, 1931",
      "黑龍江代主席馬占山率領缺乏重武器的東北邊防軍，在嚴冬冰凍的嫩江鐵橋迎擊配備裝甲列車與炮兵的日本關東軍，打響中國有組織武裝抗日第一槍。",
      "Gen. Ma Zhanshan's lightly armed Chinese troops defended the frozen Nonni River railway bridge against Japanese armored trains and artillery, fighting the first organized anti-Japanese battle.",
      "弱軍善用河川、嚴冬與橋頭要點，能有效拖慢機械化部隊的推進。",
      "Outgunned forces can stall mechanized columns by holding winter river chokepoints.",
      "馬占山雖僅堅守兩週，卻激起全中國「援馬抗日」募捐熱潮。",
      "Though the defense lasted two weeks, Ma Zhanshan became a national hero overnight."
    ),
    shanghai1932: E(
      "January 28 Incident (Battle of Miaohang)", "Jan 28 – Mar 3, 1932",
      "日軍挑釁進攻上海閘北，中國第十九路軍與第五軍在廟行與吳淞一線奮勇反擊，迫使日軍數度增援並簽訂淞滬停戰協定。",
      "When Japan attacked Shanghai's Zhabei district, China's 19th Route and 5th Armies fiercely counterattacked at Miaohang, forcing Tokyo to deploy multiple reinforcements before a truce.",
      "國際都市周邊的戰鬥結合外交壓力，會放大軍事抵抗的戰略價值。",
      "Fighting near international hubs multiplies the diplomatic impact of military resistance.",
      "十九路軍原本被調往南方，卻在上海展現頑強守志震撼列強。",
      "Originally slated for reassignment, the 19th Route Army stunned observers with its tenacity."
    ),
    xifengkou: E(
      "Defense of the Great Wall (Xifengkou)", "Mar 1933",
      "日軍進逼華北長城各口，國民革命軍第29軍大刀隊在缺乏反戰車炮的情況下，趁夜穿越山嶺突襲日軍炮兵陣地與輜重營。",
      "Defending Great Wall passes without anti-tank guns, China's 29th Army 'Big Sword' units launched daring night raids over mountain ridges to strike Japanese artillery camps.",
      "近戰夜襲與地形隱蔽可以大幅抵消敵軍的火力與裝甲優勢。",
      "Night close-quarters raids across rugged terrain can neutralize superior enemy firepower.",
      "音樂家麥新為此戰創作的《大刀進行曲》成為抗戰最著名的戰歌之一。",
      "The raid inspired 'The Sword March,' one of China's most iconic wartime anthems."
    ),
    shanghai: E(
      "Battle of Shanghai (Sihang Warehouse)", "Oct 26 – Nov 1, 1937",
      "淞滬會戰尾聲，謝晉元率「八百壯士」死守蘇州河北岸的四行倉庫四晝夜，就在租界對岸的各國記者與市民眼前展示中國絕不投降的決心。",
      "In the closing days of the Battle of Shanghai, Xie Jinyuan's 'Eight Hundred Heroes' held Sihang Warehouse for four days directly across Suzhou Creek from the International Settlement.",
      "象徵性的堅守戰不僅能掩護主力撤退，更能凝聚國際社會與國內民心。",
      "Symbolic last stands buy retreat time and rally both national morale and foreign sympathy.",
      "實際守軍僅約四百餘人，為迷惑日軍與鼓舞士氣才對外稱「八百壯士」。",
      "Only about 420 soldiers actually fought there—the '800' figure was a clever morale boost."
    ),
    lugouqiao: E(
      "Marco Polo Bridge Incident (Wanping)", "Jul 7, 1937",
      "1937年7月7日，日軍於北平西南盧溝橋舉行實彈演習並要求入宛平城搜查「失蹤士兵」，遭吉星文團拒絕。全面抗日戰爭自此爆發。",
      "On July 7, 1937, Japanese troops conducting night maneuvers demanded entry to Wanping near the Marco Polo Bridge. Col. Ji Xingwen refused, igniting full-scale war in China.",
      "一個看似微小的邊境衝突，往往成為多年累積矛盾全面爆發的導火線。",
      "A single localized incident can trigger total war when strategic tensions boil over.",
      "盧溝橋橋欄上的數百尊石獅子各具神態，見證了數百年中國歷史與抗戰烽火。",
      "Hundreds of unique carved stone lions line the bridge that gave the conflict its name."
    ),
    pingxingguan: E(
      "Battle of Pingxingguan Ambush", "Sep 25, 1937",
      "林彪率八路軍第115師趁大雨潛伏山西平型關喬溝峽谷高地，居高臨下伏擊日軍坂垣師團輜重與護衛隊，打破「日軍不可戰勝」神話。",
      "Waiting on rainy canyon ridges at Pingxingguan, the 115th Division ambushed a Japanese supply and escort column in Qiaogou Gorge, shattering the myth of Japanese invincibility.",
      "伏擊戰的核心在於挑選單行峽谷地形，切斷敵軍頭尾使重武器無法展開。",
      "Successful ambushes trap enemy columns in narrow defiles where heavy weapons cannot deploy.",
      "戰鬥中繳獲大批日軍軍用大衣與物資，連戰士都是首次見到日本呢子制服。",
      "The ambush captured scarce wool coats and supplies sorely needed for winter fighting."
    ),
    xinkou: E(
      "Battle of Xinkou (Yangmingbao Airfield Raid)", "Oct 1937",
      "太原會戰期間，國軍正面死守忻口要隘，八路軍第129師769團陳錫聯部深夜渡河奇襲陽明堡日軍野戰機場，炸毀多架日軍戰機。",
      "While Nationalist forces held the Xinkou front in Shanxi, the 769th Regiment waded across a freezing river at night to raid Yangmingbao Airfield, destroying enemy aircraft on the ground.",
      "游擊奇襲敵後機場與補給基地，能有效減輕正面防線承受的空中打擊。",
      "Deep raids on enemy airfields directly relieve pressure on frontline defenders.",
      "士兵們靠著手榴彈與步槍衝鋒，竟在一小時內摧毀二十餘架日軍飛機。",
      "Using grenades and rifles alone, raiders wrecked over twenty parked aircraft in under an hour."
    ),
    nanjing: E(
      "Battle of Nanking (Purple Mountain & Gates)", "Dec 1–13, 1937",
      "中國守軍在缺乏空優與裝甲支援下，於紫金山、中華門與光華門展開慘烈城垣保衛戰。失陷後的南京大屠殺成為二戰最沉痛的人道悲劇之一。",
      "Outmatched in armor and airpower, Chinese defenders fought fiercely around Purple Mountain and the city gates. The city's fall led to the horrific Nanjing Massacre.",
      "學習戰爭史不僅探討戰術，更要銘記戰爭對平民帶來的毀滅性人道災難。",
      "Studying military history must also remember the devastating human cost borne by civilians.",
      "守軍曾在城門洞口反覆奪回陣地，使日軍在光華門受阻多日。",
      "Defenders repeatedly counterattacked at Guanghua Gate, delaying Japanese entry for days."
    ),
    taierzhuang: E(
      "Battle of Taierzhuang", "Mar 24 – Apr 7, 1938",
      "李宗仁統籌徐州戰場，池峰城第31師於台兒莊運河內城巷戰死守，湯恩伯軍團外線迂迴合圍，重創日軍精銳第10師團，贏得抗戰正面首次大捷。",
      "Gen. Li Zongren coordinated a fierce inner-city defense by the 31st Division with an outer flanking envelopment, routing Japan's elite 10th Division for China's first major victory.",
      "內線死守吸引敵軍＋外線裝甲或步兵合圍，是最經典的「鐵砧與鐵錘」戰法。",
      "Pinning an enemy with a stubborn defense while flanking from outside is the classic hammer-and-anvil.",
      "勝利消息傳出後，各地舉行萬人火炬遊行，徹底破除「亡國論」。",
      "News of Taierzhuang sparked massive celebrations across China, crushing defeatist sentiment."
    ),
    wanjialing: E(
      "Battle of Wanjialing", "Oct 1938",
      "武漢會戰期間，薛岳率第九戰區部隊利用江西盧山西南山地口袋地形，將深入孤軍的日軍第106師團重重包圍並近乎全殲。",
      "During the Wuhan campaign, Gen. Xue Yue lured Japan's overextended 106th Division into the mountainous bowl of Wanjialing and nearly annihilated it.",
      "過於冒進的孤軍一旦被切斷兩翼補給，即使裝備精良也極易陷入覆沒。",
      "Even elite formations face destruction when they outrun flanking support and supply lines.",
      "此戰因幾乎全殲一個完整師團，在當時被稱為「萬家嶺大捷」與「中國的坦能堡」。",
      "Military observers hailed Wanjialing as China's equivalent of the Battle of Tannenberg."
    ),
    khalkhin: E(
      "Battles of Khalkhin Gol (Nomonhan)", "May–Sep 1939",
      "蘇蒙聯軍與日本關東軍在中蒙邊境哈拉哈河展開大規模裝甲決戰。朱可夫運用裝甲兩翼鉗形包圍徹底擊敗關東軍，深遠影響日本「南進」戰略。",
      "Soviet Marshal Zhukov crushed Japan's Kwantung Army on the Mongolian steppe via a double armored envelopment, steering Tokyo away from attacking the USSR toward Southeast Asia.",
      "這場「鮮為人知」的邊境戰爭，實際上改寫了整個二戰的全球戰略格局。",
      "This lesser-known border clash reshaped WWII by convincing Japan to expand south instead of north.",
      "朱可夫在此戰驗證的大縱深協同戰術，後來成為擊敗納粹德國的關鍵。",
      "Zhukov refined the combined-arms doctrine here that later defeated Nazi Germany."
    ),
    kunlunguan: E(
      "Battle of Kunlun Pass", "Dec 1939 – Jan 1940",
      "杜聿明率中國唯一機械化主力第五軍（配備T-26戰車）強攻廣西天險崑崙關，與日軍精銳第5師團肉搏反覆拉鋸，最終成功收復關隘。",
      "China's mechanized 5th Army, equipped with Soviet T-26 tanks, assaulted the rugged mountain fortress of Kunlun Pass in Guangxi, defeating Japan's elite 5th Division.",
      "步坦協同與持續的砲兵火力支援，是攻克山地險隘的必要條件。",
      "Combined tank-infantry assaults backed by sustained artillery are vital to crack mountain passes.",
      "國軍第200師與榮譽第1師在此戰打出輝煌戰績，成為抗戰王牌勁旅。",
      "The 200th Division earned legendary acclaim here for its disciplined armored tactics."
    ),
    hundredreg: E(
      "Hundred Regiments Offensive", "Aug–Dec 1940",
      "彭德懷指揮華北八路軍逾百個團同步發動大破襲，拆毀正太鐵路、炸毀煤礦與碉堡，嚴重打擊日軍「囚籠政策」與華北後勤運輸網。",
      "Over 100 regiments in North China launched synchronized night raids across railways, coal mines, and blockhouses, disrupting Japan's 'cage policy' logistics network.",
      "同時打擊敵軍多處交通樞紐，能讓敵人防不勝防、疲於奔命。",
      "Simultaneous strikes on enemy rail hubs paralyze logistics across an entire theater.",
      "原本計畫動員22個團，結果各地部隊踴躍參戰竟達105個團之多。",
      "Planned for 22 regiments, enthusiastic units swelled the offensive to 105 regiments."
    ),
    changsha: E(
      "Third Battle of Changsha", "Dec 1941 – Jan 1942",
      "珍珠港事變後盟軍在亞洲連連受挫之際，薛岳以「天爐戰法」誘敵深入長沙城垣，隨後伏兵四起反攻，贏得盟軍在太平洋戰爭爆發後的首場陸上大捷。",
      "As Allied fortunes collapsed across Asia after Pearl Harbor, Gen. Xue Yue's 'Heavenly Furnace' defense lured Japanese forces into Changsha and shattered them on the rebound.",
      "「誘敵深入、節節消耗、城下決戰」是防禦反擊戰法的傑作。",
      "Trading outer ground to exhaust an attacker before a decisive counterstroke wins defensive wars.",
      "此戰勝利讓國際報刊盛讚中國軍隊提振了整個反法西斯同盟的士氣。",
      "Allied newspapers praised Changsha as a rare ray of hope during dark early 1942."
    ),
    yenangyaung: E(
      "Battle of Yenangyaung", "Apr 1942",
      "中國遠征軍孫立人新38師第113團以僅約800人兵力遠征緬甸仁安羌，突破數倍日軍包圍，成功解救出7,000餘名英軍官兵與數百名傳教士記者。",
      "Sun Li-jen's 113th Regiment (Chinese Expeditionary Force) fought through superior Japanese lines at Yenangyaung, Burma, rescuing over 7,000 trapped British soldiers and civilians.",
      "果斷迅速的側翼突擊能在最絕望的時刻創造奇蹟般的救援勝利。",
      "Audacious, timely flank attacks can turn apparent disaster into miraculous rescues.",
      "獲救英軍無不激動歡呼「中國軍隊萬歲！」，孫立人獲英國頒發CBE勳章。",
      "Rescued British troops cheered China's soldiers; Sun Li-jen received a British CBE award."
    ),
    changde: E(
      "Battle of Changde", "Nov–Dec 1943",
      "余程萬率領「虎賁」第57師八千官兵在湖南常德城內與數萬日軍展開16晝夜逐街血戰，至彈盡糧絕僅餘數百人仍堅守至援軍抵達反攻。",
      "The 57th 'Tiger' Division fought house-to-house inside Changde for 16 grueling days against overwhelming Japanese forces until relief columns arrived to encircle the attackers.",
      "孤城堅守雖代價慘重，但能牢牢吸住敵軍主力為戰區反包圍創造戰機。",
      "A stubborn urban hold pins down enemy armies long enough for theater-level counteroffensives.",
      "第57師幾乎全員陣亡的壯烈事蹟，被作家張恨水寫成名著《虎賁萬歲》。",
      "Their sacrifice inspired one of China's most celebrated wartime novels, 'Long Live the Tigers.'"
    ),
    songshan: E(
      "Battle of Songshan (Burma Road)", "Jun–Sep 1944",
      "為打通滇緬公路生命線，中國遠征軍在雲南松山仰攻日軍深挖十餘公尺的子母堡要塞。工兵冒死挖地道填埋三噸TNT炸毀主堡，終於攻克「東方直布羅陀」。",
      "To reopen the Burma Road, Chinese forces assaulted Japan's deeply entrenched hilltop bunkers at Songshan, ultimately digging tunnels under the peak to detonate 3 tons of TNT.",
      "面對堅不可摧的鋼筋碉堡，工程兵坑道爆破往往比步兵正面強攻更有效。",
      "Against deep concrete fortresses, combat engineering and mining outperform frontal assaults.",
      "爆破瞬間整個山頂騰空飛起數十公尺，徹底震垮日軍地下防線。",
      "The massive underground blast lifted the mountaintop bunker complex high into the sky."
    ),
    hengyang: E(
      "Battle of Hengyang", "Jun–Aug 1944",
      "一號作戰期間，方先覺第10軍以不到1.8萬殘兵死守湖南衡陽長達47天，使日軍傷亡慘重且原定3天攻陷的計畫徹底破產。",
      "Gen. Fang Xianjue's 10th Army held Hengyang for 47 relentless days with fewer than 18,000 defenders, wrecking Japan's Operation Ichi-Go timetable planned for just 3 days.",
      "強烈的意志與善用丘陵城垣掩體，能讓守軍超乎想像地拖住強敵。",
      "Determined defenders using urban ridges can drastically disrupt an attacker's grand schedule.",
      "這場戰役是抗戰中單城堅守時間最長、敵我傷亡比例最驚人的攻防戰之一。",
      "Hengyang remains one of the longest and costliest single-city sieges of the entire war."
    ),
    xiangxi: E(
      "Battle of West Hunan (Snow Peak)", "Apr–Jun 1945",
      "抗戰最後一場大型會戰：日軍企圖攻佔芷江美空軍基地，遭王耀武指揮國軍在雪峰山崎嶇山地佈下鐵網重創，中國軍隊由此轉入全面大反攻。",
      "In the war's final major battle in China, Japan's drive on the Allied airfield at Zhijiang was crushed in the Snow Peak mountains, opening China's general counteroffensive.",
      "掌握制空權搭配山地設伏，能讓昔日優勢的進攻方寸步難行。",
      "Air superiority paired with mountain ambushes turns an offensive into a catastrophic trap.",
      "芷江正是兩個月後日本正式向中國戰區遞交投降書地點。",
      "Just months later, Zhijiang hosted the formal Japanese surrender talks in China."
    ),
    manchuria: E(
      "Operation August Storm (Manchuria)", "Aug 9–20, 1945",
      "蘇聯對日宣戰，華西列夫斯基指揮157萬遠東紅軍與5,500輛坦克翻越大興安嶺三面閃擊關東軍，一週內推進800公里，加速日本無條件投降。",
      "Declaring war on Japan, 1.5 million Soviet troops and 5,500 tanks stormed across Manchuria from three sides, advancing 800 km in a week and hastening Japan's surrender.",
      "大縱深機械化閃電戰依靠的是精準後勤、空優與多路同步突破。",
      "Deep-battle mechanized warfare relies on synchronized multi-axis breakthroughs and fuel logistics.",
      "蘇軍竟用運輸機在草原與山嶺後方空投燃油補給高速前進的坦克群。",
      "Soviet aircraft even flew fuel straight onto open steppes to keep tank armies rolling."
    ),
    imphal: E(
      "Battles of Imphal & Kohima", "Mar–Jul 1944",
      "英印第14集團軍在印度東北叢林山嶺苦戰，成功粉碎日軍牟田口廉也發動的「烏號作戰」，並被英國國家陸軍博物館評為「英國史上最偉大戰役」。",
      "British and Indian forces halted Japan's U-Go invasion of India in the brutal jungles of Imphal and Kohima, relying on massive airlifts to sustain surrounded garrisons.",
      "現代戰爭中，空中補給線能徹底打破傳統陸路包圍戰的限制。",
      "Airborne logistics revolutionized warfare by breaking the finality of land encirclement.",
      "科希馬高地戰況激烈到雙方竟隔著一條網球場彼此投擲手榴彈。",
      "Fighting at Kohima was so close that troops threw grenades across a single tennis court."
    ),

    /* ==================== HONG KONG (8) ==================== */
    hk_shamchun: E(
      "Hong Kong: Sham Chun River Outpost", "Dec 8, 1941",
      "1941年12月8日清晨，日軍第38師團強渡深圳河進攻香港新界。第2/14旁遮普營與皇家工兵炸毀羅湖橋並沿大埔公路埋雷遲滯敵軍。",
      "At dawn on December 8, 1941, Japan's 38th Division crossed the Sham Chun River into Hong Kong. Punjab infantry and Royal Engineers blew bridges to delay the advance.",
      "前哨部隊的首要任務不是硬拚殲敵，而是「爭取時間」掩護主力就位。",
      "A covering force succeeds by buying precious time for the main defense line to form.",
      "進攻香港與偷襲珍珠港幾乎同時發生，揭開太平洋戰爭全面序幕。",
      "The attack on Hong Kong began almost simultaneously with Pearl Harbor."
    ),
    hk_gindrinkers: E(
      "Hong Kong: Gin Drinkers' Line", "Dec 9–11, 1941",
      "橫跨新界山脊的「東方馬奇諾防線」以城門水塘稜堡為樞紐。日軍第228聯隊趁夜雨違令奇襲城門稜堡，導致全線被迫撤退。",
      "Spanning the New Territories hills, the Gin Drinkers' Line anchored on Shing Mun Redoubt. A daring Japanese night raid breached the redoubt in pouring rain, unhinging the line.",
      "防線再堅固，只要關鍵樞紐出現兵力空隙或指揮鬆懈，就可能被一點突破。",
      "Even fortified lines collapse rapidly when one critical hinge falls to surprise assault.",
      "城門稜堡地道內至今仍保留著「牛津街」「麗晶街」等當年英軍路牌名稱。",
      "Surviving tunnels at Shing Mun still carry London street names painted by British troops."
    ),
    hk_devil: E(
      "Hong Kong: Devil's Peak Redoubt", "Dec 11–13, 1941",
      "第5/7拉傑普營在俯瞰鯉魚門海峽的魔鬼山死戰兩晝夜，掩護九龍全部守軍安全橫渡維多利亞港撤返香港島。",
      "Overlooking Lei Yue Mun Strait, the 5/7th Rajput Regiment held Devil's Peak for two fierce days, covering the evacuation of all Kowloon defenders across Victoria Harbour.",
      "控制制高點與海峽咽喉能以少勝多，為大規模撤退撐開安全傘。",
      "Holding coastal high ground lets a small rearguard shield an entire force's withdrawal.",
      "撤退當天凌晨，拉傑普營在皇家海軍魚雷快艇掩護下幾乎建制完整撤回港島。",
      "Royal Navy torpedo boats evacuated the Rajputs virtually intact in the pre-dawn dark."
    ),
    hk_kowloon: E(
      "Hong Kong: Kowloon Evacuation & MTBs", "Dec 11–13, 1941",
      "九龍撤退期間，駐港守軍與皇家海軍第2魚雷艇支隊在維多利亞港夜間冒著空襲與炮火完成撤離，隨後魚雷艇多次攔截日軍渡海船。",
      "Under relentless bombardment, defenders withdrew across Victoria Harbour while Royal Navy MTBs patrolled the water to deter Japanese landings.",
      "夜間撤退與海上掩護配合，決定部隊能否完整保存戰力進行下一階段防禦。",
      "Well-coordinated night evacuations save veteran troops to fight another day.",
      "尖沙咀與中環之間不到兩公里的海面，在1941年成為生死航道。",
      "The narrow stretch between Tsim Sha Tsui and Central became a lifeline under fire."
    ),
    hk_northpoint: E(
      "Hong Kong: North Point Power Station", "Dec 18–19, 1941",
      "日軍趁北角油庫大火濃煙搶灘港島北岸。由平均逾55歲退伍軍人組成的「曉治老兵隊」與義勇軍死守北角發電廠直至彈盡糧絕。",
      "Shrouded in burning oil smoke, Japanese troops landed at North Point. Hong Kong's over-55 'Hughesiliers' veterans and volunteers fiercely defended the power station.",
      "熟悉本地街巷地形的守軍，即使裝備老舊也能在城市巷戰給予重創。",
      "Local defenders who know every alley can inflict heavy losses in urban combat.",
      "許多義勇軍與老兵當年是太古船塢、港燈公司的工程師與商行職員。",
      "Many defenders were civilian engineers and clerks from Taikoo Dockyard and Hongkong Electric."
    ),
    hk_wongnaichung: E(
      "Hong Kong: Wong Nai Chung Gap", "Dec 19–22, 1941",
      "黃泥涌峽是連接港島南北的命脈。加拿大西旅司令羅遜准將在此雙槍迎戰壯烈殉職，溫尼伯榴彈兵約翰·奧斯本以肉身撲蓋手榴彈獲頒維多利亞十字勳章。",
      "At this vital central pass, Canadian Brig. Lawson died fighting outside his bunker, and Sgt. Maj. John Osborn jumped on a grenade to save his men, earning the Victoria Cross.",
      "失去中央交通樞紐會讓守軍被分割成互不支援的孤島，難以持久抵抗。",
      "Losing a central mountain pass splits defenders into isolated pockets unable to reinforce each other.",
      "羅遜准將最後一通無線電留言：「我正出去與他們近戰到底。」",
      "Lawson's final radio call was simply: 'I am going outside to fight it out.'"
    ),
    hk_jardine: E(
      "Hong Kong: Jardine's Lookout Ridge", "Dec 19–20, 1941",
      "香港義勇防衛軍第3機槍連與加拿大皇家來福槍營在渣甸山與聶高信山濃霧山脊間反覆爭奪機槍堡，試圖打通前往黃泥涌峽的支援通道。",
      "HKVDC machine gunners and Canadian riflemen battled through dense fog along Jardine's Lookout and Mt. Nicholson to reopen the lifeline to Wong Nai Chung Gap.",
      "山脊防線雖易守難攻，但在能見度極低的濃霧下，聯絡與偵察尤為關鍵。",
      "Mountain ridges favor defense, yet fog turns communication and scouting into life-or-death factors.",
      "如今的衛奕信徑與麥理浩徑，仍能見到多座當年的混凝土機槍堡遺跡。",
      "Weathered concrete pillboxes from 1941 still stand along Hong Kong's hiking trails today."
    ),
    hk_stanley: E(
      "Hong Kong: Repulse Bay & Stanley Stand", "Dec 21–25, 1941",
      "戰役最後五日，加拿大軍、皇家來福槍營與義勇軍退守淺水灣酒店與赤柱半島進行最後抵抗，直到1941年12月25日「黑色聖誕節」才奉命停火。",
      "In the final five days, Canadian troops and local volunteers fought from Repulse Bay Hotel to Stanley Peninsula until the 'Black Christmas' surrender on December 25, 1941.",
      "即使最終未能逆轉大局，港島18日苦戰仍拖住了日軍一個精銳師團。",
      "Though overwhelmed, Hong Kong's 18-day defense tied down an elite Japanese division.",
      "停火當晚，陳策將軍率領60餘名中英官兵乘魚雷艇奇蹟突圍返回中國內地。",
      "On Christmas night, Admiral Chan Chak led 60+ Allied troops on a daring MTB escape to China."
    ),

    /* ==================== EUROPE & NORTH AFRICA (45 incl. 4 new) ==================== */
    westerplatte: E(
      "Battle of Westerplatte", "Sep 1–7, 1939",
      "1939年9月1日清晨，德國戰艦什勒斯維希-霍爾斯坦號砲轟波蘭但澤港外韋斯特普拉特半島，正式打響第二次世界大戰歐洲戰場第一槍。",
      "On September 1, 1939, the German battleship Schleswig-Holstein shelled Poland's tiny Westerplatte depot in Danzig, firing the opening shots of WWII in Europe.",
      "不到兩百名波蘭守軍面對海陸空圍攻堅守七天，展現驚人勇氣。",
      "Fewer than 200 Polish soldiers held out for seven days under naval, air, and ground assault.",
      "這座彈藥庫原本只被預期守住12小時，最終卻撐了整整7晝夜。",
      "The garrison was ordered to hold for 12 hours—it resisted for a full week."
    ),
    bzura: E(
      "Battle of the Bzura", "Sep 9–19, 1939",
      "波蘭戰役期間最大規模的波軍反擊戰。波軍突擊德軍側翼一度取得進展，迫使德軍調集重兵與斯圖卡轟炸機合圍反撲。",
      "Poland's largest counteroffensive of 1939 caught German flanks by surprise before superior Luftwaffe airpower and armor closed the pocket.",
      "在缺乏制空權下發動平原大規模反攻，極易遭敵方俯衝轟炸機瓦解。",
      "Launching daylight counterattacks without air cover leaves columns vulnerable to dive-bombers.",
      "此戰證明波蘭並非毫無還手之力，而是輸在雙面夾擊與裝備代差。",
      "Bzura showed Poland fought fiercely rather than collapsing without resistance."
    ),
    riverplate: E(
      "Battle of the River Plate", "Dec 13, 1939",
      "皇家海軍三艘較輕的巡洋艦在南大西洋大膽圍獵火力遠勝的德國袖珍戰列艦「斯佩伯爵號」，迫使其駛入烏拉圭港口並自沉。",
      "Three lighter British cruisers cornered Germany's feared pocket battleship Admiral Graf Spee in the South Atlantic, driving it to refuge and scuttling off Montevideo.",
      "數量協同與靈活分進包抄，可以逼退單體火力更強的超級戰艦。",
      "Coordinated maneuvering by lighter ships can outfight a single heavily armed raider.",
      "這是二戰第一場重大海戰，也是少數幾乎沒有平民傷亡的傳統砲戰。",
      "It was the first major naval battle of WWII, fought largely with classic gunnery."
    ),
    suomussalmi: E(
      "Battle of Suomussalmi", "Dec 1939 – Jan 1940",
      "冬季戰爭中，芬蘭滑雪部隊運用著名的「莫蒂（Motti）」袋形分割戰術，在零下30度的森林公路將機械化蘇軍兩個師切段圍殲。",
      "In -30°C forests, agile Finnish ski troops used 'Motti' tactics to chop road-bound Soviet mechanized divisions into isolated pockets and destroy them one by one.",
      "重型坦克離不開公路，極寒與森林會把裝甲優勢變成後勤噩夢。",
      "Tanks tied to single forest roads become liabilities when cut off from supply in extreme cold.",
      "「Motti」在芬蘭語裡原指「砍好準備燒火的柴堆」。",
      "The term 'Motti' originally referred to a stacked bundle of firewood cut for burning."
    ),
    mannerheim: E(
      "Winter War: Mannerheim Line (Summa)", "Feb 1940",
      "面對數十萬蘇軍紅軍與重砲狂轟，芬蘭在卡累利阿地峽曼納海姆防線以木石碉堡、冰霜戰壕與反戰車障礙苦戰數月，捍衛國家存亡。",
      "Outnumbered massively, Finland held the snowy Mannerheim Line of bunkers and trenches for months, forcing the Soviet Union to pay an enormous price for peace.",
      "地理屏障加上堅韌的國民動員，能迫使超級大國調整戰爭目標。",
      "Favorable terrain and fierce civic resolve can force a superpower to compromise.",
      "芬蘭軍在冬季戰爭中發明並大規模推廣了「莫洛托夫雞尾酒」汽油彈。",
      "Finnish troops popularized the improvised 'Molotov cocktail' anti-tank firebomb here."
    ),
    narvik: E(
      "Battles of Narvik", "Apr–Jun 1940",
      "英德海軍在挪威北極圈狹窄峽灣內爆發多場慘烈驅逐艦海空戰，皇家海軍擊沉德軍半數驅逐艦主力，重創德國水面艦隊。",
      "Inside Norway's icy fjords, British and German destroyers clashed at point-blank range, costing Germany nearly half of its entire destroyer fleet.",
      "峽灣與狹窄航道大幅壓縮機動空間，偵察與先手開火決定生死。",
      "Narrow fjords eliminate maneuver room, making scouting and first-strike accuracy decisive.",
      "戰艦「厭戰號」冒險駛入峽灣以巨砲橫掃敵驅逐艦，展現極大膽識。",
      "Battleship HMS Warspite steamed straight into the fjord to clear out German destroyers."
    ),
    ebenemael: E(
      "Battle of Fort Eben-Emael", "May 10–11, 1940",
      "德軍空降兵搭乘無聲滑翔機直接降落在號稱「無法攻克」的比利時埃本-埃美爾要塞頂部，用空心裝藥迅速癱瘓砲塔震驚全歐洲。",
      "German commandos landed silently by glider right on top of Belgium's 'impregnable' Fort Eben-Emael, using shaped charges to knock out its steel turrets in hours.",
      "全新作戰思維（立體空降）能直接繞過耗資巨萬打造的傳統防線。",
      "Innovative vertical tactics can instantly obsolete expensive fixed fortifications.",
      "參與突擊的德軍傘兵不到80人，卻制服了超過1,200名守軍。",
      "Fewer than 80 glider troops neutralized a fortress garrison of over 1,200 men."
    ),
    sedan: E(
      "Battle of Sedan (Ardennes Crossing)", "May 12–15, 1940",
      "古德裡安裝甲集群出人意料穿越法國認為「坦克無法通行」的阿登森林，在斯圖卡俯衝轟炸機空中掩護下強渡默茲河撕開西線防線。",
      "Guderian's panzers emerged from the 'impassable' Ardennes Forest, smashing across the Meuse River at Sedan with Stuka dive-bomber support to shatter France's defense.",
      "「不可能」的地形往往正是敵軍最意想不到的致命突破口。",
      "Assumptions about 'impassable' terrain invite devastating surprise breakthroughs.",
      "古德裡安在戰後回憶說，這場強渡的關鍵是「集中兵力，不要分散」。",
      "Guderian's motto here became classic doctrine: concentrate armor—never disperse it."
    ),
    arras: E(
      "Battle of Arras Counterattack", "May 21, 1940",
      "英軍法蘭克部隊以厚甲「瑪蒂達」坦克猛烈反擊隆美爾第7裝甲師側翼，雖規模有限卻短暫震撼德軍高層，意外促成敦克爾克停頓。",
      "Heavily armored British Matilda tanks hit Rommel's advancing flank at Arras. Though contained, the scare rattled German commanders ahead of Dunkirk.",
      "即使規模不大的精準反擊，也能動搖對手的戰略信心並爭取黃金時間。",
      "Even limited counterattacks can rattle enemy leadership and buy vital strategic breathing room.",
      "德軍竟不得不將88毫米高射砲壓低砲口當反戰車砲使用才攔住瑪蒂達。",
      "Germans lowered 88mm anti-aircraft guns to direct fire just to stop the thick-skinned Matildas."
    ),
    dunkirk: E(
      "Dunkirk Evacuation (Operation Dynamo)", "May 26 – Jun 4, 1940",
      "數十萬英法聯軍受困敦克爾克海灘，英國動員軍艦與數百艘民間小船冒死橫渡英吉利海峽，奇蹟般救出33.8萬名士兵保留反攻火種。",
      "Trapped on the beaches of Dunkirk, Allied armies were rescued by warships and hundreds of civilian 'little ships,' saving 338,000 troops to fight again.",
      "戰略上懂得及時撤退保存有生力量，有時比死拚到底更決定戰爭成敗。",
      "Preserving veteran manpower through evacuation often decides the outcome of a long war.",
      "「敦克爾克精神」至今仍是英國文化中團結抗壓的象徵。",
      "The 'Dunkirk spirit' of civilian-military cooperation remains legendary in Britain."
    ),
    bob: E(
      "Battle of Britain", "Jul–Oct 1940",
      "英國皇家空軍倚賴本土鏈雷達網與噴火、颶風戰機，擊退德國空軍的登陸前轟炸，迫使希特勒無限期取消入侵英國的「海獅計畫」。",
      "Backed by the Chain Home radar network, RAF Spitfires and Hurricanes broke the Luftwaffe's aerial offensive, forcing Hitler to cancel the invasion of Britain.",
      "資訊優勢（雷達預警與指揮通訊）能成倍放大少數精銳部隊的戰力。",
      "Early-warning radar and centralized command multiply the effectiveness of outnumbered defenders.",
      "邱吉爾名言：「人類戰爭史上，從未有這麼多人欠這麼少人如此之多。」",
      "Churchill's tribute honored the 'Few' whose stamina prevented invasion."
    ),
    taranto: E(
      "Battle of Taranto (Operation Judgement)", "Nov 11–12, 1940",
      "英國皇家海軍從航母起飛老舊「劍魚式」雙翼魚雷機，夜襲義大利塔蘭托港重創三艘戰列艦，以極低代價一舉扭轉地中海制海權。",
      "Obsolete Fairey Swordfish biplanes launched from HMS Illustrious struck Italy's fleet at anchor in Taranto, crippling three battleships in one audacious night.",
      "創新武器與夜戰奇襲能徹底改變海戰遊戲規則。",
      "Surprise carrier aviation ended the unchallenged dominance of anchored battleships.",
      "日本山本五十六後來正是仔細研究了塔蘭托奇襲，才策劃珍珠港行動。",
      "Admiral Yamamoto closely studied Taranto while designing the Pearl Harbor attack."
    ),
    compass: E(
      "Operation Compass (Western Desert)", "Dec 1940 – Feb 1941",
      "奧康納率僅3.6萬英聯邦軍突擊入侵埃及的15萬義大利第10集團軍，以裝甲穿插橫掃北非800公里並俘獲逾13萬名戰俘。",
      "Only 36,000 Commonwealth troops routed Italy's 150,000-man army across Egypt and Libya, advancing 800 km and taking 130,000 prisoners.",
      "高機動機械化縱隊加上主動出擊，能瓦解數量龐大卻分散死守的對手。",
      "Fast armored thrusts shatter larger, immobile forces spread thinly across open deserts.",
      "英軍第7裝甲師在此戰憑藉出神入化的沙漠機動贏得「沙漠之鼠」稱號。",
      "The British 7th Armoured Division earned its famous 'Desert Rats' nickname here."
    ),
    matapan: E(
      "Battle of Cape Matapan", "Mar 28, 1941",
      "英國皇家海軍在希臘外海運用艦載雷達於漆黑海面奇襲義大利艦隊，幾分鐘內擊沉三艘重巡洋艦，奠定盟軍地中海夜戰霸權。",
      "Guided by superior shipborne radar in pitch darkness off Greece, Royal Navy battleships ambushed and sank three Italian heavy cruisers within minutes.",
      "科技代差（夜戰雷達）能將看似勢均力敵的對決變成一邊倒的伏擊。",
      "Technological surprise such as radar turns nighttime combat into a decisive advantage.",
      "當義軍還在暗夜中摸索時，英艦已在三公里外用探照燈精準齊射。",
      "Searchlights flicked on only seconds before point-blank British broadsides opened fire."
    ),
    crete: E(
      "Battle of Crete (Operation Mercury)", "May 20 – Jun 1, 1941",
      "人類史上首次純空降征服島嶼作戰。德軍雖奪下馬萊邁機場佔領克里特島，卻損失逾六千名精銳傘兵，希特勒此後再未批准大規模空降。",
      "Germany seized Crete in history's first major airborne invasion, yet suffered so heavily that Hitler never authorized a large-scale parachute assault again.",
      "戰術上的勝利若付出無法承受的人員代價，在戰略上可能得不償失。",
      "A tactical victory can become a strategic defeat if elite losses cannot be replaced.",
      "德軍將領學生稱克里特島是「德國傘兵的墳墓」。",
      "Gen. Kurt Student grimly called Crete 'the graveyard of the German paratroopers.'"
    ),
    tobruk: E(
      "Siege of Tobruk", "Apr–Nov 1941",
      "澳洲第9師「托布魯克老鼠」與英聯邦守軍在利比亞港口孤城死守241天，頂住隆美爾非洲軍團猛攻，牢牢牽制軸心國補給線。",
      "Defending the Libyan port for 241 days, the Australian-led 'Rats of Tobruk' repeatedly threw back Rommel's Afrika Korps and strained Axis supply lines.",
      "敵後要塞像一顆釘子卡住補給線，能極大限制裝甲進攻部隊的續航力。",
      "Holding a fortified port behind enemy lines starves mechanized offensives of fuel and ammo.",
      "軸心廣播嘲笑他們像地鼠般躲在洞穴，守軍卻自豪地以「托布魯克老鼠」為榮。",
      "Mocked as 'rats' by Axis radio, the garrison proudly adopted the badge as a point of honor."
    ),
    bismarck: E(
      "Hunt for the Bismarck", "May 1941",
      "德國超級戰艦「俾斯麥號」擊沉英國驕傲「胡德號」後，皇家海軍全軍圍獵。老式劍魚魚雷機幸運卡死其方向舵，最終將這頭海上巨獸擊沉。",
      "After sinking HMS Hood, Germany's battleship Bismarck was hunted across the Atlantic until a biplane torpedo jammed its rudder, sealing its fate.",
      "任何微小要害（例如方向舵）的受損，都可能讓龐然大物喪失戰鬥力。",
      "Even mighty warships remain vulnerable to a single crippling hit on steering or propulsion.",
      "命中方向舵的那枚魚雷竟來自一架飛行速度只有時速160公里的雙翼機。",
      "The fatal rudder hit came from a canvas-and-wood biplane flying slower than a highway car."
    ),
    atlantic: E(
      "Battle of the Atlantic", "1939–1945",
      "二戰歷時最長的戰役。德國U艇「狼群」企圖切斷北美援英物資航線；盟軍憑藉護航艦隊、聲納與破譯恩尼格瑪密碼最終奪回生命線。",
      "WWII's longest campaign pitted German U-boat 'wolfpacks' against Allied convoys until sonar, escort carriers, radar, and Enigma codebreaking secured the ocean lifeline.",
      "現代工業戰爭的勝負往往取決於海上補給線能否源源不斷輸送資源。",
      "Industrial total war hinges on protecting the merchant shipping that sustains armies.",
      "邱吉爾曾坦言：「整場戰爭中唯一真正令我恐懼的，就是U艇威脅。」",
      "Churchill admitted: 'The only thing that ever really frightened me during the war was the U-boat peril.'"
    ),
    malta: E(
      "Operation Pedestal (Siege of Malta)", "Aug 1942",
      "地中海咽喉馬耳他島被軸心國海空圍困瀕臨斷糧。盟軍付出慘重代價發起「基石行動」護航船團，重創油輪「俄亥俄號」奇蹟駛入瓦萊塔港續命。",
      "Besieged Malta faced starvation until Operation Pedestal fought through relentless air and U-boat attacks, delivering the battered tanker SS Ohio to Valletta Harbor.",
      "「少數幾艘關鍵補給船」的抵達，往往能改變整個戰區的生死平衡。",
      "Delivering even a single vital tanker can keep an entire strategic base fighting.",
      "俄亥俄號進港時幾乎快要斷成兩截，靠兩艘驅逐艦夾在兩側硬拖進港。",
      "Near sinking, SS Ohio was lashed between two destroyers and practically carried into port."
    ),
    stnazaires: E(
      "St. Nazaire Raid (Operation Chariot)", "Mar 28, 1942",
      "英國突擊隊將裝滿延時炸藥的老驅逐艦「坎貝爾敦號」全速撞入法國大西洋岸唯一能容納「提爾皮茨號」的大型乾塢並引爆，癱瘓德軍戰艦修理能力。",
      "British commandos rammed the explosives-packed destroyer HMS Campbeltown straight into the Normandy drydock gates at St. Nazaire, denying Germany repair facilities for Tirpitz.",
      "用精準突襲破壞敵方關鍵後勤設施，比海上硬拚戰艦更經濟且致命。",
      "Crippling critical infrastructure can neutralize giant enemy weapons without ever facing them.",
      "乾塢直到1947年戰爭結束兩年後才重新修復啟用。",
      "The drydock stayed out of action for the rest of WWII—and wasn't reopened until 1947."
    ),
    birhakeim: E(
      "Battle of Bir Hakeim", "May–Jun 1942",
      "柯尼格率領的自由法國第1旅在利比亞荒漠孤壘頂住隆美爾德義主力整整16天，為英軍重整防線並最終在阿拉曼逆轉贏得無價時間。",
      "Free French forces under Gen. Koenig held the isolated desert outpost of Bir Hakeim for 16 days against Rommel, buying time for the Eighth Army to regroup.",
      "堅持到最後一刻的少數部隊，能為友軍挽回崩盤的整個戰線。",
      "A determined flank stand can preserve an entire retreating army from encirclement.",
      "自由法國軍隊在這場死守戰重拾了法國人的軍人尊嚴與國際聲望。",
      "Bir Hakeim restored global pride and credibility to the Free French military."
    ),
    dieppe: E(
      "Dieppe Raid (Operation Jubilee)", "Aug 19, 1942",
      "以加拿大部隊為主力的盟軍突襲法國迪耶普港遭遇慘重損失。這次失敗換來的血淚教訓，直接促使盟軍研發專用登陸艇與強大艦炮掩護，成就了1944年諾曼第成功。",
      "This costly Canadian-led amphibious raid on Dieppe failed militarily, yet its harsh lessons directly shaped the fire support, armor, and logistics of D-Day.",
      "史實中的失敗往往是未來成功的教材——誠實檢討錯誤才能進化。",
      "Painful tactical failures can provide indispensable blueprints for future strategic triumph.",
      "迪耶普之後，盟軍明白不該直接硬攻防禦嚴密的港口，而該改在開闊沙灘登陸。",
      "Dieppe proved attacking fortified harbors head-on was far deadlier than landing on open beaches."
    ),
    alamein: E(
      "Second Battle of El Alamein", "Oct 23 – Nov 4, 1942",
      "蒙哥馬利集結壓倒性砲火、掃雷工兵與戰車部隊在埃及阿拉曼擊潰隆美爾非洲軍團，成為西線與北非戰局的決定性轉折點。",
      "Montgomery's massive artillery barrage, mine-clearing engineers, and armored push shattered Rommel's Afrika Korps in Egypt, turning the tide in North Africa.",
      "後勤優勢、工兵掃雷與嚴密計畫，能徹底擊敗再擅長機動的名將。",
      "Methodical logistics and planning ultimately outlast even brilliant tactical improvisation.",
      "邱吉爾稱此戰：「這不是結束，但或許是結束的開始。」",
      "Churchill declared: 'This is not the end... it is perhaps the end of the beginning.'"
    ),
    torch: E(
      "Operation Torch (North Africa Landings)", "Nov 8–16, 1942",
      "美英首次大規模聯合兩棲登陸，兵分卡薩布蘭卡、奧蘭與阿爾及爾三路搶灘法屬北非，與東線阿拉曼英軍形成東西夾擊軸心國態勢。",
      "The first major Anglo-American amphibious operation landed in Morocco and Algeria, squeezing Axis forces between Allied armies from both east and west.",
      "雙線東西夾擊是戰略層面壓縮對手資源與機動空間的經典方式。",
      "Multi-front landings force defenders to divide scarce reserves and collapse faster.",
      "這場遠渡大西洋的登陸艦隊讓美軍首度在歐洲戰區投入實戰。",
      "Torch marked the US Army's combat debut against Axis forces in the European theater."
    ),
    kasserine: E(
      "Battle of Kasserine Pass", "Feb 19–24, 1943",
      "缺乏經驗的美軍在突尼斯凱塞林山口遭隆美爾重創受挫，但迅速調整指揮、訓練與步坦協同體系，奠定往後橫掃歐洲的現代化美軍基礎。",
      "Green US troops suffered a sharp defeat against Rommel at Kasserine Pass, prompting sweeping reforms in leadership, air support, and combined-arms training.",
      "挫折暴露問題並能快速自我矯正，是一支軍隊變得強大的關鍵。",
      "Rapidly learning from early setbacks forged the modern, effective US Army.",
      "巴頓將軍正是於此戰後接掌第2軍並迅速重振紀律與士氣。",
      "Gen. Patton took command of II Corps immediately afterward to restore grit and discipline."
    ),
    husky: E(
      "Operation Husky (Invasion of Sicily)", "Jul–Aug 1943",
      "盟軍發動規模超越諾曼第的兩棲登陸攻取西西里島，結合空降與艦炮反制德軍反撲，直接導致墨索里尼政權垮台。",
      "A gigantic Allied amphibious and airborne invasion conquered Sicily in 38 days, triggering the fall of Mussolini and opening the Italian campaign.",
      "攻佔敵國近鄰的戰略島嶼，不僅取得前進基地，更可撼動對方政治核心。",
      "Strategic island seizures can spark political upheaval inside the opposing alliance.",
      "巴頓與蒙哥馬利在島上展開了著名的「搶先抵達墨西拿」競賽。",
      "Patton and Montgomery famously raced each other across Sicily toward Messina."
    ),
    salerno: E(
      "Operation Avalanche (Salerno Landings)", "Sep 9–18, 1943",
      "義大利宣布投降當日，盟軍在薩萊諾搶灘遭遇德軍第16裝甲師猛烈反撲幾乎被趕下海，靠皇家海軍巨砲貼岸轟擊與空投增援才險守灘頭。",
      "Landing at Salerno as Italy exited the war, Allied forces barely survived fierce panzer counterattacks thanks to devastating naval gunfire and airborne reinforcements.",
      "登陸初期是最脆弱的時刻，海空聯合火力支援是保住灘頭的生命線。",
      "Beachheads are most vulnerable at dawn; naval and air fire support save them from being pushed into the sea.",
      "戰列艦「厭戰號」冒險逼近海岸開火，震撼了德軍裝甲先鋒。",
      "HMS Warspite steamed dangerously close inshore to hammer attacking panzers directly."
    ),
    northcape: E(
      "Battle of the North Cape", "Dec 26, 1943",
      "在北極圈終日漆黑的極夜與狂風巨浪中，英國戰列艦「約克公爵號」靠雷達追蹤並協同巡洋艦、驅逐艦合圍擊沉德國「沙恩霍斯特號」。",
      "During Arctic polar night, radar-guided British cruisers, destroyers, and battleship HMS Duke of York cornered and sank the German battlecruiser Scharnhorst.",
      "極端惡劣氣候放大了偵察與雷達協同作戰的絕對優勢。",
      "Harsh darkness and storms turn radar and escort teamwork into decisive weapons.",
      "戰後皇家海軍艦長還向沙恩霍斯特號全艦展現的勇氣致敬。",
      "After the battle, the victorious British admiral publicly praised the courage of the sunken crew."
    ),
    anzio: E(
      "Battle of Anzio (Operation Shingle)", "Jan–May 1944",
      "盟軍企圖在義大利德軍古斯塔夫防線後方登陸迂迴羅馬，卻因登陸後猶豫錯過奇襲良機，陷入長達四個月的泥濘灘頭消耗戰。",
      "Designed to outflank Germany's Gustav Line and liberate Rome, Anzio bogged down into a grueling four-month siege when initial hesitation forfeited surprise.",
      "「戰場上錯過一小時，往往要多流四個月的血」——果斷把握機會極為關鍵。",
      "Hesitation after achieving surprise lets defenders seal a landing into a costly trap.",
      "邱吉爾氣憤地比喻：「我原本想拋出一隻野貓，結果卻只擱淺了一頭鯨魚。」",
      "Churchill groaned: 'I hoped to hurl a wildcat onto the shore—instead we have a stranded whale.'"
    ),
    cassino: E(
      "Battle of Monte Cassino", "Jan–May 1944",
      "古斯塔夫防線的核心高地卡西諾山俯瞰通往羅馬的唯一谷地公路。經過四次慘烈會戰，最終由波蘭第2軍等盟軍強攻奪下山頂修道院廢墟。",
      "Four bloody assaults hammered the steep ridges guarding the road to Rome until Polish and Allied forces finally captured the shattered monastery of Monte Cassino.",
      "控制俯瞰交通要道的山巔堡壘，往往能以少量精兵擋住龐大集團軍。",
      "Commanding hilltop strongpoints over narrow valleys multiply defensive combat power.",
      "波蘭士兵升起旗幟那一刻，也成為波蘭戰士抗擊納粹最動人的歷史畫面。",
      "Polish troops hoisted their flag atop the ruins after immense sacrifice for Europe's freedom."
    ),
    dday: E(
      "D-Day: Normandy Landings (Overlord)", "Jun 6, 1944",
      "人類歷史規模最大的兩棲登陸作戰。逾15萬盟軍在海空火力與欺敵行動掩護下強登諾曼第五大海灘，正式開闢西歐第二戰場。",
      "History's largest amphibious invasion put over 150,000 Allied troops ashore across five Normandy beaches, backed by deception, airpower, and naval bombardment.",
      "成功登陸不僅靠勇敢，更靠兩年的情報欺敵（「堅韌行動」）與精密後勤工程。",
      "Victory at Normandy rested as much on deception and artificial harbors as on raw courage.",
      "盟軍甚至拖來巨大混凝土沉箱在海灘旁現組兩座「桑樹」人工港口。",
      "Allies towed giant floating concrete caissons across the Channel to build instant harbors."
    ),
    caen: E(
      "Battle for Caen", "Jun–Jul 1944",
      "諾曼第登陸後，英加軍隊在關鍵交通樞紐卡昂周圍遭遇德軍幾乎所有精銳裝甲師的頑強反撲，以沉重消耗成功牽制主力助美軍突破。",
      "British and Canadian forces fought savage armored clashes around Caen, pinning down Germany's elite panzer divisions so US forces could break out further west.",
      "團隊作戰中，「牽制吸收敵方主力」的角色與正面突破同樣居功厥偉。",
      "In coalition warfare, pinning down enemy armor can be just as vital as making the headline breakout.",
      "盟軍原定D-Day當天拿下卡昂，結果卻足足激戰了超過六週。",
      "Originally a Day-One objective, Caen required over six weeks of grueling armored combat."
    ),
    falaise: E(
      "Falaise Pocket", "Aug 12–21, 1944",
      "美、英、加與波蘭第1裝甲師在諾曼第法萊斯走廊聯手合圍德軍兩個集團軍，幾乎摧毀德軍在西線的全部裝甲與重型裝備。",
      "Allied armies—including Polish armored units—nearly sealed the Falaise corridor, smashing two German field armies and clearing the way across France.",
      "合圍圈最後一道缺口（「死亡走廊」）是決定敵軍全滅或逃生的勝負點。",
      "Closing the final narrow gap of an encirclement determines whether an enemy escapes or collapses.",
      "戰後盟軍空軍感嘆那條狹窄公路上堆滿毀壞戰車與馬車，幾乎無法通行。",
      "Destroyed vehicles choked the narrow escape lanes so tightly that advancing troops could barely pass."
    ),
    dragoon: E(
      "Operation Dragoon (Southern France)", "Aug 15, 1944",
      "盟軍於南法普羅旺斯發動第二場大規模登陸，迅速解放土倫與馬賽深水良港，並沿隆河谷地北上會師諾曼第主力形成巨大鉗形攻勢。",
      "Allied landings in Provence swiftly seized the deepwater ports of Marseille and Toulon, racing north to link up with Normandy forces and free southern France.",
      "取得深水良港解決大軍的補給瓶頸，往往比攻下內陸城鎮更重要。",
      "Capturing deepwater ports unlocks the supply flow needed to sustain vast advancing armies.",
      "超過三十萬名自由法國軍隊參與此戰，親手光復祖國領土。",
      "Free French armies formed a major share of Dragoon, joyfully liberating their homeland."
    ),
    paris: E(
      "Liberation of Paris", "Aug 19–25, 1944",
      "巴黎抵抗軍起義配合勒克萊爾率領的自由法國第2裝甲師與美軍進城，成功迫使德軍駐防司令投降且未執行毀城命令，保全光之城。",
      "Backed by a citywide Resistance uprising, Leclerc's Free French 2nd Armored Division entered Paris, securing surrender while sparing the historic capital from destruction.",
      "內部抵抗力量與外部正規軍同步行動，能用最小代價解放文化古城。",
      "Coordinating local uprisings with external armor helps liberate cities swiftly and intact.",
      "艾森豪刻意讓自由法國部隊率先入城，成就法國人的光榮時刻。",
      "Eisenhower deliberately let Free French troops lead the column into their liberated capital."
    ),
    aachen: E(
      "Battle of Aachen", "Oct 2–21, 1944",
      "二戰中盟軍攻佔的第一座德國本土城市。美軍面對堅守的德軍在市中心展開逐屋逐巷爆破清掃，為後續德國境內戰役累積了巷戰經驗。",
      "Aachen became the first German city captured by the Allies, forcing US troops into intense block-by-block urban combat through shattered medieval streets.",
      "進入敵國本土後，守軍往往會依托每棟建築做極度頑強的抵抗。",
      "Fighting on enemy home soil intensifies resistance, requiring methodical urban teamwork.",
      "此地曾是查理曼大帝的古都，因此希特勒下令守軍死守不得後退。",
      "As Charlemagne's historic capital, Hitler ordered Aachen defended to the very last man."
    ),
    market: E(
      "Operation Market Garden", "Sep 17–25, 1944",
      "盟軍發動史上最大規模白晝空降行動，企圖連續奪取荷蘭境內九座橋樑直插德國工業核心，卻因最後一座「阿納姆大橋」過於遙遠而功虧一簣。",
      "This bold daylight airborne gambit aimed to seize a corridor of Dutch bridges into Germany, yet fell fatally short at 'a bridge too far' in Arnhem.",
      "單一狹窄公路補給線串聯太多環節時，只要一處卡關就會全盤失衡。",
      "A rigid, single-road operational plan breaks down the moment one key link is delayed.",
      "這個行動後來被改編成經典戰爭名片《奪橋遺恨》(A Bridge Too Far)。",
      "The gripping story inspired the famous book and film 'A Bridge Too Far.'"
    ),
    bulge: E(
      "Battle of the Bulge (Bastogne)", "Dec 1944 – Jan 1945",
      "德軍在冰天雪地的阿登森林發動最後一次大規模閃擊反攻。美軍第101空降師死守交通樞紐巴斯托涅，最終等來巴頓第3集團軍破雪馳援。",
      "Germany's final Western Front gamble tore through snowy Ardennes forests, only to stall against the 101st Airborne holding the crucial crossroads at Bastogne.",
      "公路網的十字路口在裝甲大戰中價值連城——堵住節點就堵住整支軍隊。",
      "Holding a single vital road junction can freeze an entire mechanized offensive.",
      "面對德軍勸降信，代理師長麥考利夫只寫了一個單字回覆：「NUTS!」（見鬼去吧！）",
      "Asked to surrender, Gen. McAuliffe sent his legendary one-word reply: 'NUTS!'"
    ),
    remagen: E(
      "Battle of Remagen (Ludendorff Bridge)", "Mar 7–17, 1945",
      "德軍撤退時企圖炸毀萊茵河上最後一座完整鐵橋卻引爆失敗。美軍抓住千載難逢的戰機冒死搶渡建立東岸橋頭堡，加速納粹德國崩潰。",
      "When German demolition charges failed to drop the Ludendorff railway bridge, US troops seized it intact, jumping across the Rhine far ahead of schedule.",
      "戰場上最大的奇蹟來自臨機應變——誰抓得住意外瞬間，誰就能提前終結戰爭。",
      "Improvising immediately on unexpected luck can shatter months of enemy defensive plans.",
      "這座鐵橋在美軍搶渡十天後終於因受損過重倒塌，但橋頭堡早已站穩。",
      "The battered bridge finally collapsed 10 days later—long after Allied forces had poured across."
    ),
    castle_itter: E(
      "Battle of Castle Itter", "May 5, 1945",
      "二戰最離奇的戰鬥：希特勒死後五天，美軍第23坦克營、倒戈反納粹的德國國防軍與關押的法國前總理、溫網冠軍並肩守衛奧地利古堡，擊退武裝黨衛軍！",
      "Five days after Hitler's death, US soldiers, defected Wehrmacht troops, and French VIP prisoners—including a tennis star—fought side by side to defend an Austrian castle against the Waffen-SS!",
      "即使在最殘酷的戰爭裡，良知、榮譽與共同的人性依然能跨越敵我陣營。",
      "Conscience and shared humanity can forge astonishing alliances even in war's darkest hour.",
      "倒戈的德軍甘格爾少校在掩護法國前總理時英勇犧牲，被奧地利追封反納粹英雄。",
      "Wehrmacht Maj. Josef Gangl died shielding former French PM Paul Reynaud and is honored as a hero."
    ),
    dambusters: E(
      "Operation Chastise (The Dam Busters)", "May 16–17, 1943",
      "皇家空軍第617中隊貼水18公尺低空飛行，投擲能在水面打水漂越過防魚雷網的「彈跳炸彈」，成功炸毀德國魯爾區默訥與埃德爾雙水壩。",
      "Flying just 60 feet above the water at night, RAF No. 617 Squadron skipped cylindrical 'bouncing bombs' over torpedo nets to breach the Möhne and Eder dams in the Ruhr Valley.",
      "工程創意與極限飛行技巧結合，能突破敵人認為絕對安全的防禦網。",
      "Creative engineering paired with precision piloting can defeat seemingly impenetrable defenses.",
      "機組員竟用兩盞斜照水面的燈光匯聚成「8字形」來測量精準的18公尺高度。",
      "Crews crossed two angled spotlights onto the water to measure an exact 60-foot altitude in the dark."
    ),
    ortona: E(
      "Battle of Ortona (Little Stalingrad)", "Dec 20–28, 1943",
      "加拿大第1步兵師在義大利海濱古城奧爾托納與德國空降獵兵激戰八天，因街道堵滿瓦礫而首創直接炸穿民宅牆壁橫行的「破牆巷戰 (Mouse-Holing)」。",
      "Facing rubble-choked streets held by German paratroopers, Canadian troops invented 'mouse-holing'—blasting holes directly through adjoining house walls to flank defenders indoors.",
      "當正面街道成為死亡陷阱時，改變移動維度（穿牆橫移）就能反客為主。",
      "When streets become kill zones, moving laterally through interior walls flips the tactical script.",
      "這套「破牆巷戰」後來被寫入多國現代城市作戰標準教材。",
      "Ortona's mouse-holing tactics became standard doctrine in modern urban warfare manuals."
    ),
    ghost_army: E(
      "The Ghost Army (23rd HQ Special Troops)", "1944–1945",
      "由插畫家、設計師與音響師組成的1,100人美軍機密部隊，用橡膠充氣假坦克、巨型擴音車與假無線電成功騙過德軍，讓兩個「虛擬師」牽制了大量敵軍。",
      "Recruiting artists, designers, and sound engineers, the 1,100-man 23rd HQ Special Troops used inflatable tanks, sonic trucks, and fake radio traffic to impersonate entire US divisions.",
      "戰爭不只是鋼鐵碰撞，心理戰與情報欺敵同樣能拯救成千上萬生命。",
      "Deception and psychological warfare can achieve strategic victories without firing a shot.",
      "這支「藝術家軍團」直到1996年才解密，2024年獲頒美國國會金質獎章。",
      "Kept secret until 1996, the Ghost Army received the Congressional Gold Medal in 2024."
    ),

    /* ==================== EASTERN FRONT (24 incl. 1 new) ==================== */
    brest: E(
      "Defense of Brest Fortress", "Jun 22–29, 1941",
      "巴巴羅薩行動爆發首日，蘇聯布列斯特要塞在完全被切斷的情況下仍頑強抗戰逾一週，成為東線頑強抵抗的永恆象徵。",
      "Cut off on the opening morning of Operation Barbarossa, Brest Fortress held out against German siege forces for over a week, symbolizing fierce Soviet resistance.",
      "在戰略突襲的混亂中，獨立據點的頑強拖延能爭取全國總動員的寶貴時間。",
      "Stout garrison defense amidst strategic shock buys critical time for national mobilization.",
      "要塞磚牆上至今留著戰士臨終刻字：「我快死了，但我絕不投降！」",
      "An engraving left inside the ruins reads: 'I am dying, but I will not surrender!'"
    ),
    smolensk: E(
      "Battle of Smolensk & Yelnya", "Jul–Sep 1941",
      "德軍閃擊莫斯科途中在斯摩棱斯克遭遇蘇軍激烈遲滯與反攻，著名的「喀秋莎」火箭炮於此戰首次投入實戰並震懾德軍。",
      "Red Army resistance around Smolensk slowed Germany's rush to Moscow and featured the combat debut of the fearsome Katyusha rocket launcher.",
      "延遲敵軍兩個月對冬季戰局的影響，有時勝過一場正面會戰的勝利。",
      "Delaying an offensive into autumn and winter can be just as decisive as defeating it outright.",
      "喀秋莎齊射發出的尖嘯聲讓德軍稱之為「史達林的管風琴」。",
      "The shrieking volley earned Katyusha rockets the nickname 'Stalin's Organ.'"
    ),
    kiev: E(
      "Battle of Kiev", "Aug–Sep 1941",
      "德軍南北鉗形合圍蘇聯西南方面軍，形成二戰史上規模最大的圍殲戰之一，卻也因此耽誤了直取莫斯科的寶貴秋季時機。",
      "A giant German pincer encircled Soviet armies east of Kiev in history's largest pocket battle, yet diverted crucial panzer momentum away from Moscow before winter.",
      "戰術上的巨大勝利若偏離核心戰略目標，仍可能導致整場戰爭失算。",
      "Tactical triumphs can undermine grand strategy if they consume irreplaceable time and fuel.",
      "超過60萬名蘇軍被圍，讓史達林深切認識到嚴守大縱深機動撤退的重要。",
      "Losing over 600,000 troops forced sweeping Soviet reforms in mobile defense doctrine."
    ),
    leningrad: E(
      "Siege of Leningrad (Road of Life)", "Sep 1941 – Jan 1944",
      "列寧格勒遭圍困872天陷入極度飢寒。冬季結冰的拉多加湖成為唯一輸送糧食與撤離百萬平民的「生命之路」。",
      "During the 872-day siege of Leningrad, frozen Lake Ladoga served as the perilous 'Road of Life' carrying food inward and evacuating civilians under air attack.",
      "保持哪怕最脆弱的一條補給動脈暢通，就能守住整座城市的希望。",
      "Keeping even a fragile lifeline open preserves survival and defiance under total siege.",
      "作曲家蕭士塔高維契在圍城中譜寫《第七號交響曲》，激勵了全城軍民。",
      "Shostakovich composed his defiant Seventh Symphony inside the besieged city."
    ),
    rostov: E(
      "Battle of Rostov Counteroffensive", "Nov 1941",
      "蘇軍在頓河河口反擊並短暫奪回「高加索門戶」羅斯托夫，成為德軍巴巴羅薩行動爆發以來首次重大撤退。",
      "Soviet forces counterattacked to retake Rostov, gateway to the Caucasus, inflicting Germany's first significant operational retreat of the Eastern Front.",
      "連戰連勝的進攻方也會在補給線拉長與冬寒來臨時露出致命破綻。",
      "Overextended attackers turn vulnerable the moment logistics falter and fresh reserves strike.",
      "此戰徹底打破德軍裝甲部隊在東線不可戰勝的心理神話。",
      "Rostov proved the Wehrmacht was no longer unstoppable on the Eastern Front."
    ),
    moscow: E(
      "Battle of Moscow", "Oct 1941 – Jan 1942",
      "德軍逼近莫斯科郊區望遠鏡可見克里姆林宮，朱可夫憑藉遠東西伯利亞雪地精銳與凜冬寒潮發動大反攻，徹底粉碎「閃電戰」美夢。",
      "With German scouts within sight of Moscow, Zhukov unleashed fresh Siberian divisions in freezing winter weather, permanently shattering Hitler's Blitzkrieg dream.",
      "氣候、後勤準備與關鍵預備隊的投入時機，決定了大型會戰的逆轉。",
      "Winter preparation, logistics, and timing reserve forces reversed the entire war's momentum.",
      "1941年11月7日紅場閱兵後，部隊竟然直接開拔前線作戰。",
      "Soldiers marching in the November 7 Red Square parade went straight from the square to the front."
    ),
    sevastopol: E(
      "Siege of Sevastopol", "Oct 1941 – Jul 1942",
      "克里米亞黑海要塞塞瓦斯托波爾頂住曼施坦因重砲（包含史上最大「古斯塔夫」列車砲）長達250天圍攻，重創德羅軍力。",
      "Sevastopol endured 250 days of siege under the world's largest artillery piece, the 800mm railway gun Schwerer Gustav, delaying Germany's southern drive.",
      "堅固要塞配合海軍支援，可以迫使敵人耗費數月與天量彈藥才能攻克。",
      "Fortresses backed by coastal supply can absorb enormous enemy firepower and months of time.",
      "古斯塔夫巨砲一枚砲彈就重達7噸，需要兩千餘名官兵操作。",
      "Schwerer Gustav fired 7-ton shells and required over 2,000 crew and guards to operate."
    ),
    rzhev: E(
      "Battles of Rzhev (The Meat Grinder)", "1942–1943",
      "莫德爾防守的勒熱夫突出部讓蘇德雙方反覆激戰14個月傷亡慘重，雖戰果血腥卻成功吸住德軍中央集團軍大批精銳。",
      "For 14 brutal months, Soviet offensives hammered Model's heavily fortified Rzhev salient, suffering immense losses while tying down Army Group Center.",
      "戰場並不總是爽快的閃擊——枯燥慘烈的牽制消耗戰同樣決定大局。",
      "Grueling attrition fights, though overshadowed by breakthroughs, shape broader strategic outcomes.",
      "此戰被稱為「勒熱夫絞肉機」，直到近年才被史學家重新重視。",
      "Known grimly as the 'Rzhev Meat Grinder,' its scale rivals Stalingrad yet stayed long overlooked."
    ),
    caucasus: E(
      "Battle of the Caucasus", "Jul 1942 – Oct 1943",
      "德軍「藍色方案」企圖奪取巴庫石油命脈，卻在高加索冰雪山隘與極長補給線前耗盡油料與戰力，最終無功而返。",
      "Germany's drive for Baku's oilfields stalled across towering Caucasus peaks and stretched supply lines, starving its panzer armies of the fuel they sought.",
      "為奪取石油而遠征，本身卻消耗掉更多石油——後勤數學決定戰略上限。",
      "An army seeking oil runs out of oil getting there—logistics sets hard limits on ambition.",
      "德軍山地兵雖成功登上歐洲最高峰厄爾布魯士峰插旗，卻無法打下巴庫。",
      "German mountaineers scaled Mt. Elbrus, Europe's highest peak, yet never reached Baku's oil."
    ),
    stalingrad: E(
      "Battle of Stalingrad", "Aug 1942 – Feb 1943",
      "二戰最慘烈的都市絞肉機。崔可夫紅軍以「貼身戰術」抵消德軍空優死守伏爾加河西岸，徹底拖垮並反轉了整個歐戰東線局勢。",
      "In history's bloodiest urban siege, Gen. Chuikov's 'hugging tactics' negated Luftwaffe bombing among Volga ruins, paving the way for WWII's greatest turning point.",
      "把敵軍拉入瓦礫巷戰，能讓坦克與俯衝轟炸機的優勢幾乎歸零。",
      "Drawing mechanized armies into rubble neutralizes their armor, airpower, and speed.",
      "帕夫洛夫大樓僅靠一個小隊死守58天，比德軍征服整個法國花的時間還長。",
      "One apartment building—Pavlov's House—held out longer than France did in 1940."
    ),
    uranus: E(
      "Operation Uranus (Stalingrad Encirclement)", "Nov 19–23, 1942",
      "蘇軍避開堅硬的市區正面，改從防衛薄弱的羅馬尼亞軍兩翼發動雙鉗閃擊，僅用四天便在卡拉奇合圍德軍第6集團軍逾25萬人。",
      "Bypassing the ruined city, twin Soviet armored thrusts smashed weak Axis flank armies and linked up at Kalach in four days, trapping the German 6th Army.",
      "打擊敵軍最堅固的正面是下策，找到並剪斷薄弱兩翼才是戰略上策。",
      "Strike where the enemy's flanks are weakest rather than bleeding against their strongest front.",
      "直到合圍圈閉合前，德軍高層仍難以置信蘇聯已能發動如此龐大的大縱深鉗擊。",
      "Axis leaders were stunned that the Red Army had mastered deep-battle encirclements."
    ),
    kharkov: E(
      "Third Battle of Kharkov", "Feb–Mar 1943",
      "史達林格勒大勝後蘇軍急於推進戰線過長，德軍曼施坦因抓住破綻發動教科書式「反手一擊」，再度奪回哈爾科夫穩定東線。",
      "After Stalingrad, overextended Soviet spearheads walked into Manstein's famous 'backhand blow,' losing Kharkov in a sharp counter-encirclement.",
      "勝利之後最容易滋生輕敵——隨時監控補給線與側翼安全。",
      "Overconfidence after victory invites devastating counterattacks against exposed flanks.",
      "曼施坦因的「機動防禦」反擊至今仍是各國軍校戰術必讀案例。",
      "Manstein's elastic 'backhand blow' remains a staple case study in military academies."
    ),
    kursk: E(
      "Battle of Kursk (Operation Citadel)", "Jul–Aug 1943",
      "人類歷史規模最大的坦克與砲兵決戰。蘇軍在夏日的麥田與草原構築八道縱深防線耗盡德軍最後裝甲精銳，此後徹底掌握東線主動權。",
      "In history's largest tank battle across summer wheatfields, layered Soviet defenses bled Germany's final panzer reserves dry, seizing permanent initiative in the East.",
      "縱深多層次防禦加上提前情報掌握，可以有效瓦解敵軍的裝甲矛頭。",
      "Defense in depth fueled by solid intelligence blunts even the heaviest armored spearheads.",
      "庫斯克發生在1943年酷熱的七月——許多人誤以為東線會戰都在冬天！",
      "Kursk raged in blistering July heat—not all iconic Eastern Front battles happened in snow!"
    ),
    dnieper: E(
      "Battle of the Dnieper", "Aug–Dec 1943",
      "超過四百萬兵力在寬達千公尺的第聶伯河展開驚心動魄的強渡戰，蘇軍靠簡陋木筏與空降牽制硬生生撕開德國「東方壁壘」。",
      "Over 4 million troops clashed along the mile-wide Dnieper River as Soviet units crossed on makeshift rafts to shatter Germany's 'Eastern Wall' line.",
      "寬闊大河並非絕對天險，只要多點強渡讓敵人無從預測主力方向即可突破。",
      "Wide rivers fail as barriers when attackers cross at multiple points to spread defenders thin.",
      "這場戰役是二戰規模最龐大的渡河作戰，共有超過2,400人獲頒蘇聯英雄稱號。",
      "Over 2,400 Soviet troops earned Hero of the Soviet Union medals during the river crossings."
    ),
    korsun: E(
      "Battle of the Korsun–Cherkassy Pocket", "Jan–Feb 1944",
      "科涅夫與瓦圖京在融雪泥濘的烏克蘭草原合圍兩個德軍軍團，迫使德軍付出慘重重裝損失強行突圍，被稱為「小史達林格勒」。",
      "Soviet fronts encircled two German corps in muddy Ukrainian thaw, inflicting devastating equipment losses despite desperate breakout attempts.",
      "泥濘融雪季節對重型車輛與傷兵後送都是極端殘酷的考驗。",
      "Spring thaw mud turns every retreat into a logistical nightmare for heavy vehicles.",
      "德軍在撤出時被迫遺棄了絕大部分重砲、裝甲車與補給卡車。",
      "Escaping troops survived largely by abandoning almost all tanks, guns, and trucks."
    ),
    bagration: E(
      "Operation Bagration", "Jun–Aug 1944",
      "諾曼第登陸僅兩週後，蘇軍在白俄羅斯發動震撼世界的戰略攻勢，幾週內徹底消滅德國中央集團軍主力，推進逾500公里。",
      "Launched weeks after D-Day, Operation Bagration annihilated Germany's Army Group Center in Belarus—an even larger catastrophe for the Wehrmacht than Stalingrad.",
      "精妙的戰略欺敵（「馬斯克洛夫卡」）讓德軍把所有裝甲預備隊派去了錯誤方向。",
      "Brilliant strategic deception lured German panzer reserves straight to the wrong sector.",
      "這場攻勢令德軍損失近40萬精銳，徹底宣告納粹帝國在東線的敗局。",
      "Germany lost nearly 400,000 troops in weeks, opening the straight road to Warsaw and Berlin."
    ),
    tali_ihantala: E(
      "Battle of Tali-Ihantala", "Jun 25 – Jul 9, 1944",
      "北歐歷史上規模最大的會戰。芬蘭軍憑藉砲兵總監內諾寧發明的精準三角定位系統，讓21個砲兵營在2分鐘內同步轟擊同一点，硬生生擋住紅軍攻勢。",
      "In the largest battle in Nordic history, Finland halted a massive Soviet offensive using Gen. Nenonen's fire-control system uniting 21 artillery battalions on one target in minutes.",
      "精準的通訊與火力協調技術，能讓規模較小的軍隊發揮成倍威懾力。",
      "Superior artillery coordination lets smaller armies generate overwhelming localized firepower.",
      "成功逼停蘇軍攻勢後，芬蘭得以透過談判維持戰後獨立地位。",
      "Stopping the advance secured Finland's independent sovereignty through negotiated peace."
    ),
    vilnius: E(
      "Battle of Vilnius", "Jul 7–13, 1944",
      "巴格拉基昂行動期間，蘇軍與波蘭地下家鄉軍協同攻佔重要鐵路樞紐維爾紐斯，為波羅的海與華沙方向打通通道。",
      "Soviet spearheads and Polish Home Army fighters jointly fought to capture the key rail hub of Vilnius, driving deeper toward the Baltic and Poland.",
      "解放鐵路交匯樞紐能讓後方數百萬大軍迅速往前線投送補給。",
      "Seizing vital rail junctions keeps massive modern offensives rolling forward.",
      "此戰也埋下了蘇聯與波蘭地下抵抗力量複雜緊張關係的歷史伏筆。",
      "Victory here also revealed growing political tensions between Soviet forces and Polish fighters."
    ),
    warsaw: E(
      "Warsaw Uprising", "Aug 1 – Oct 2, 1944",
      "波蘭地下家鄉軍在缺乏重武器與外援下起義苦戰63天，以慘重代價向世界宣告波蘭拒絕向任何極權低頭的不屈意志。",
      "Armed largely with homemade weapons, Poland's Home Army fought for 63 harrowing days to liberate Warsaw without sufficient outside aid or air support.",
      "缺乏重武器與外部協調的起義極為悲壯，凸顯盟軍情報與政治配合的重量。",
      "Urban uprisings face grim odds without timely air resupply and coordinated external relief.",
      "波蘭地下戰士甚至利用複雜的地下水道網秘密轉移人員與物資。",
      "Fighters used Warsaw's vast sewer tunnels as secret highways under enemy streets."
    ),
    jassy: E(
      "Jassy–Kishinev Offensive", "Aug 20–29, 1944",
      "蘇軍在羅馬尼亞境內再次上演驚人雙鉗大合圍，迫使羅馬尼亞倒戈加入同盟國，德國巴爾幹防線全線崩塌並失去寶貴油田。",
      "A lightning Soviet double envelopment shattered Axis defenses in Romania, prompting Romania to switch sides and depriving Germany of vital oil.",
      "一次決定性的軍事打擊，往往能引發整個敵對同盟的連鎖倒戈。",
      "Decisive operational shocks can cause weaker coalition partners to switch sides rapidly.",
      "羅馬尼亞普洛耶什蒂油田失守讓納粹裝甲部隊與空軍陷入徹底缺油困境。",
      "Losing Ploiești oil crippled Germany's remaining tanks and fighters."
    ),
    budapest: E(
      "Siege of Budapest", "Dec 1944 – Feb 1945",
      "蘇軍圍攻橫跨多瑙河的雙子城布達佩斯長達50天，這座輝煌古城在逐街炮火與寒冬巷戰中淪為歐洲戰場最慘烈的圍城戰之一。",
      "Soviet forces fought for 50 freezing days across the Danube's twin cities of Buda and Pest, turning grand boulevards into one of WWII's fiercest sieges.",
      "被大河分割的雙子城市讓橋樑成為生死必爭點，每一步都需要步工砲協同。",
      "Cities divided by wide rivers force attackers to seize shattered bridges under close-range fire.",
      "德軍在多瑙河最後撤退前炸毀了全部七座歷史名橋。",
      "Retreating defenders demolished all seven iconic bridges spanning the Danube."
    ),
    konigsberg: E(
      "Battle of Königsberg", "Apr 6–9, 1945",
      "面對數百年歷史的環形星形要塞柯尼斯堡，蘇軍改採「突擊隊先鋒＋火砲平射＋空軍轟炸」立體戰法，僅用四天便攻克這座堅城。",
      "Applying refined combined-arms assault groups, direct-fire artillery, and waves of bombers, the Red Army cracked the ancient fortress of Königsberg in just four days.",
      "四年實戰磨練出的多兵種協同戰術，讓過去需數月的圍城縮短到四天。",
      "Hard-won combined-arms mastery turned a multi-month fortress siege into a four-day breakthrough.",
      "戰前蘇軍甚至在沙盤上精確複製了要塞每一條街道與碉堡位置反覆演練。",
      "Soviet engineers built giant plaster scale models of the city to rehearse every street assault."
    ),
    seelow: E(
      "Battle of the Seelow Heights", "Apr 16–19, 1945",
      "柏林戰役最後門戶。朱可夫在黎明前開啟143盞巨型防空探照燈照射德軍陣地並傾瀉百萬發砲彈，硬生生突破奧得河高地防線。",
      "Opening the final road to Berlin, Zhukov fired over a million shells and lit up the night with 143 giant searchlights before storming the Seelow Heights.",
      "強光探照燈雖震撼人心，卻在濃煙泥霧中意外反照出我軍身影——創意也需驗證。",
      "Unproven tactical gimmicks like searchlights can backfire in thick smoke and dust.",
      "德軍防禦指揮官海因里希精準預判砲擊時間，提前將前線守軍撤往後排避過首輪狂轟。",
      "German defenders dodged the opening barrage by quietly pulling troops back before dawn."
    ),
    berlin: E(
      "Battle of Berlin", "Apr 16 – May 2, 1945",
      "歐洲戰場最終大決戰。蘇軍兩大方面軍數百萬大軍從兩翼合圍柏林並逐街攻克國會大廈，徹底終結納粹德國在歐洲的統治。",
      "Massive Soviet armies encircled Berlin and fought street by street to the Reichstag, ending Nazi Germany's reign in Europe on May 2, 1945.",
      "徹底終結一場世界大戰，最終仍靠步兵、坦克與工兵在街巷中寸土必爭。",
      "Even at war's end, capturing a heavily defended capital demands brutal combined-arms coordination.",
      "「紅旗插上國會大廈」的照片成為二十世紀最著名的戰爭歷史影像之一。",
      "The flag raised over the Reichstag became one of the most iconic photographs of the 20th century."
    ),
    prague: E(
      "Prague Offensive", "May 6–11, 1945",
      "德國宣布無條件投降後仍在捷克持續的歐洲戰場最後一場重大戰役。科涅夫裝甲軍團迅速南下解放布拉格，歐戰全面落幕。",
      "Fought even after Germany's official surrender in Europe, Soviet armor raced south to liberate Prague in WWII's final major European operation.",
      "即使大勢已定，精準迅速的收尾行動仍能保護平民並阻止更多悲劇。",
      "Swift closing operations save civilians and prevent desperate holdouts from dragging on.",
      "捷克布拉格市民起義與紅軍會師，在1945年5月迎來真正和平。",
      "Prague's citizens welcomed peace days after the formal V-E Day ceremonies elsewhere."
    ),

    /* ==================== PACIFIC (27 incl. 1 new) ==================== */
    pearl: E(
      "Attack on Pearl Harbor", "Dec 7, 1941",
      "日本聯合艦隊航空母艦編隊偷襲美國夏威夷珍珠港重創太平洋艦隊戰列艦，卻未摧毀關鍵油庫與維修廠，反而徹底喚醒了美國龐大工業潛能。",
      "Japan's carrier raid crippled US battleships at Pearl Harbor yet missed vital fuel farms and repair docks—awakening America's colossal industrial might.",
      "沒摧毀對手的後勤心臟與生產能力，短期偷襲反而會激起最強反彈。",
      "Short-term tactical shock cannot defeat an industrial giant whose core infrastructure survives.",
      "美軍太平洋艦隊所有航空母艦當天恰巧都不在港內，成為日後反攻的種子。",
      "Crucially, every American aircraft carrier was away at sea during the morning raid."
    ),
    wake: E(
      "Battle of Wake Island", "Dec 8–23, 1941",
      "孤懸中太平洋的威克島上，數百名美軍陸戰隊員與少數野貓戰機憑藉老舊5吋岸防砲硬生生擊退日軍首次登陸艦隊，鼓舞了珍珠港後的美國民心。",
      "Outnumbered US Marines and four Wildcat fighters repulsed Japan's first landing at tiny Wake Island using 5-inch coastal guns, lifting American spirits after Pearl Harbor.",
      "堅韌的岸防火力與戰機配合，即使在絕境島礁也能打出奇蹟。",
      "Scrappy coastal batteries and coordinated fighters can thwart far larger amphibious forces.",
      "美軍軍艦沈船前最後的無線電詢問竟變成全國流行語：「需要什麼？」傳聞回答：「多送點日本人來！」",
      "Their heroic defense became an instant symbol of grit across a stunned United States."
    ),
    malaya_sea: E(
      "Sinking of Prince of Wales & Repulse", "Dec 10, 1941",
      "無空中掩護的英國皇家海軍「Z艦隊」在馬來亞外海遭日軍岸基魚雷轟炸機輪番襲擊而雙雙沉沒，徹底宣告無空優的戰列艦時代終結。",
      "Without fighter cover, Britain's proud battleships HMS Prince of Wales and Repulse were sunk off Malaya by Japanese land-based bombers in open sea.",
      "大海戰進入新時代——再厚重的戰艦裝甲也敵不過從天空俯衝的魚雷機。",
      "Open-ocean combat proved forever that capital ships cannot survive without air superiority.",
      "這是有史以來首次兩艘全速機動、嚴密防備的主力戰艦純粹被空中力量擊沉。",
      "It was the first time maneuvering battleships at full sea speed were sunk solely by aircraft."
    ),
    singapore: E(
      "Battle of Singapore", "Feb 8–15, 1942",
      "號稱「東方直布羅陀」的新加坡把巨砲朝向南方大海，日軍山下奉文卻騎自行車穿越叢林從北面柔佛海峽突襲，迫使逾8萬英聯邦軍投降。",
      "Britain's 'Gibraltar of the East' fortified its seaward approaches, yet Japanese troops pushed down the Malay jungle by bicycle and crossed from the north to capture it.",
      "「固定朝向的防禦思維」是最危險的戰略盲點，戰爭永遠不會照你的劇本來。",
      "Fixed assumptions about where an enemy 'must' attack invite catastrophic surprise.",
      "戰後解密顯示，日軍投降前一天砲彈幾乎打光，英軍若再守數日或許能扭轉。",
      "Japanese artillery shells were nearly exhausted on surrender day—bluff played a decisive role."
    ),
    bataan: E(
      "Battle of Bataan", "Jan–Apr 1942",
      "美菲聯軍在斷糧缺藥與虐疾困擾下退守菲律賓巴丹半島叢林山地死戰三個多月，大幅打亂了日軍征服南洋的時間表。",
      "Starving and short of medicine, Filipino and US defenders held the rugged jungles of Bataan for three months, severely disrupting Japan's Pacific timetable.",
      "在絕境中依靠山地叢林減緩敵軍推進，常為整個戰區重組贏得寶貴時間。",
      "Holding jungle peninsulas buys strategic recovery time even when tactical rescue is impossible.",
      "「巴丹戰士」在極度艱困下展現的堅毅，讓日軍付出了遠超預期的傷亡與時間。",
      "Their stubborn resistance delayed Japan's southern offensive far longer than Tokyo projected."
    ),
    corregidor: E(
      "Battle of Corregidor (The Rock)", "May 5–6, 1942",
      "扼守馬尼拉灣的科雷希多島「岩石要塞」以馬林塔隧道為指揮核心，承受長達數週狂轟濫炸，是菲律賓美菲守軍最後倒下的堡壘。",
      "Guarding the mouth of Manila Bay, the fortified island of Corregidor endured weeks of non-stop shelling from inside Malinta Tunnel before finally falling.",
      "海港咽喉島嶼能封鎖整片良港，使敵軍即使拿下周邊陸地仍難利用港口。",
      "Fortified harbor islands deny invaders use of major ports long after surrounding lands fall.",
      "麥克阿瑟離菲前往澳洲時許下名言：「I shall return!（我必將重返！）」",
      "Ordered to Australia, Gen. MacArthur made his famous vow: 'I shall return!'"
    ),
    javasea: E(
      "Battle of the Java Sea", "Feb 27, 1942",
      "美、英、荷、澳四國聯合艦隊（ABDA）在語言不通與缺乏空中偵察下迎戰精銳日軍，遭受重創卻展現了跨國盟軍決死攔截的勇氣。",
      "A hastily assembled American-British-Dutch-Australian fleet clashed against superior Japanese ships without air recon, paying dearly for lack of joint communication.",
      "多國聯軍如果沒有統一指揮語言與雷達偵察體系，即使拼死作戰也難以協同。",
      "Multinational coalitions need unified command, common doctrine, and shared intelligence to prevail.",
      "荷蘭司令多爾曼在旗艦沉沒前發出最後信號：「全艦跟我來！」",
      "Dutch Admiral Doorman's final famous signal was simply: 'I am attacking; follow me!'"
    ),
    doolittle: E(
      "Doolittle Raid on Tokyo", "Apr 18, 1942",
      "美軍冒險讓大型陸軍B-25轟炸機從航母「大黃蜂號」起飛長途奔襲轟炸東京，雖物質損害有限卻徹底震撼日本高層並迫使其提前發動中途島決戰。",
      "Sixteen US Army B-25 bombers shockingly launched off carrier USS Hornet to bomb Tokyo, inflicting modest damage yet rattling Japan into overextending at Midway.",
      "大膽奇襲「敵方認為絕對安全的核心地帶」，其心理與戰略震撼遠超物質本身。",
      "Striking an enemy's supposedly untouchable heartland triggers far-reaching strategic blunders.",
      "參與空襲的飛行員大部分在燃料耗盡後跳傘降落中國浙江，獲當地民眾捨命營救。",
      "Most crews bailed out over China, where local villagers risked everything to guide them to safety."
    ),
    coral: E(
      "Battle of the Coral Sea", "May 4–8, 1942",
      "人類歷史上第一場雙方艦隊從未互相看見、完全依靠艦載機跨海對決的海戰！美澳艦隊成功挫敗日軍登陸莫爾茲比港威脅澳洲的計畫。",
      "In history's first naval battle where opposing fleets never saw each other, carrier aircraft alone fought to halt Japan's amphibious push toward Australia.",
      "戰爭科技正式跨入超視距空海聯合作戰的新紀元。",
      "Coral Sea ushered in modern over-the-horizon warfare dominated by aviation and scouting.",
      "雖然美軍損失「列星頓號」，但重創「翔鶴號」讓日軍在中途島少了兩艘關鍵航母。",
      "Damaging Shokaku and exhausting Zuikaku kept both elite carriers out of the upcoming Battle of Midway."
    ),
    midway: E(
      "Battle of Midway", "Jun 4–7, 1942",
      "憑藉HYPO破譯密碼情報，美軍在中途島設下伏擊。俯衝轟炸機在「命運的五分鐘」內連續重創四艘日本主力航母，徹底扭轉太平洋戰爭走向。",
      "Tipped off by codebreakers at Station HYPO, US carriers ambushed Japan's elite fleet, sinking four fleet carriers in the 'fateful five minutes' that turned the Pacific War.",
      "情報密碼戰加上抓住敵人裝填換彈的短短幾分鐘，就能一舉改寫歷史。",
      "Codebreaking intelligence and seizing a brief tactical window flipped an entire ocean war.",
      "美軍「約克鎮號」在珊瑚海重傷後僅靠72小時搶修便重返戰場參戰！",
      "Workers miraculously patched the crippled USS Yorktown in just 72 hours so she could fight at Midway."
    ),
    guadalcanal: E(
      "Guadalcanal Campaign", "Aug 1942 – Feb 1943",
      "美軍在太平洋發動首次大規模戰略反攻。雙方圍繞叢林中關鍵的「亨德森機場」在海陸空連續血戰半年，日本從此徹底轉入守勢。",
      "America's first major Pacific offensive raged for six exhausting months over Henderson Field, forcing Japan onto the strategic defensive for the rest of WWII.",
      "「一座能起降戰機的機場」，在島嶼爭奪戰中價值等同於數艘航空母艦。",
      "In island warfare, one dirt airstrip acts as an unsinkable aircraft carrier.",
      "雙方軍艦在附近沉沒太多，以致那片海峽至今仍被稱為「鐵底灣」。",
      "So many ships sank nearby that the strait became permanently known as Ironbottom Sound."
    ),
    milnebay: E(
      "Battle of Milne Bay", "Aug–Sep 1942",
      "澳洲陸軍與皇家澳洲空軍在泥濘叢林與暴雨中，首次於陸上正面徹底擊退日本海軍特別陸戰隊，粉碎日軍「叢林不敗」神話。",
      "In torrential rain and thick jungle mud, Australian troops inflicted the first decisive land defeat on Japan's elite naval landing forces in WWII.",
      "即使看似泥濘難行的劣勢環境，只要擁有良好工兵機場與團隊意志就能反勝。",
      "Resilient teamwork and close air support overcome both mud and elite amphibious raiders.",
      "這場勝利大大鼓舞了經歷新加坡與新幾內亞挫折的澳洲與盟軍士氣。",
      "Milne Bay proved Allied ground forces could beat Japanese jungle raiders head-to-head."
    ),
    kokoda: E(
      "Kokoda Track Campaign", "Jul–Nov 1942",
      "澳洲士兵在陡峭濕熱、幾乎與世隔絕的歐文斯坦利山脈泥濘小徑上寸土必爭，成功阻攔日軍翻越山脊威脅莫爾茲比港。",
      "Along a razorback jungle trail across the Owen Stanley mountains, outnumbered Australian soldiers halted Japan's overland drive toward Port Moresby.",
      "在極端山地叢林中，每多推進一公里都要付出十倍的後勤與醫療代價。",
      "Extreme jungle mountains punish overextended supply lines mercilessly.",
      "當地巴布亞挑夫默默搬運傷兵與彈藥，被澳洲士兵敬稱為「毛茸茸的天使」。",
      "Papuan stretcher-bearers saved countless wounded and earned the title 'Fuzzy Wuzzy Angels.'"
    ),
    savo: E(
      "Naval Battles of Guadalcanal (Ironbottom Sound)", "Aug–Nov 1942",
      "所羅門群島夜幕下，雙方巡洋艦與戰列艦在漆黑海峽內近距離砲火交鋒。從早期失利到後期憑藉雷達反超，美軍最終掌握鐵底灣制海權。",
      "In pitch-black straits off Guadalcanal, cruisers and battleships traded brutal point-blank salvos until US radar and tenacity finally won control of Ironbottom Sound.",
      "不斷檢討夜戰失敗並快速升級雷達與戰術訓練，才成就最終的海上霸權。",
      "Adapting swiftly after early nighttime defeats allowed the US Navy to dominate Pacific nights.",
      "威利斯·李上將憑藉雷達瞄準指揮「華盛頓號」在夜暗中精準擊沉「霧島號」。",
      "Admiral Lee used radar gunnery aboard USS Washington to sink battleship Kirishima in the dark."
    ),
    santacruz: E(
      "Battle of the Santa Cruz Islands", "Oct 26, 1942",
      "瓜島戰局最危急時刻，「企業號」航母在多艘友艦重創後單艦苦戰撐住太平洋防線，日軍雖贏得戰術小勝卻損失大批無法補充的王牌飛行員。",
      "In a fierce carrier duel, battered USS Enterprise stood alone in the Pacific; Japan scored a tactical hit yet lost irreplaceable veteran aircrews.",
      "飛行員比飛機更珍貴——消耗掉難以培訓的王牌人才將帶來長遠衰敗。",
      "Veteran pilots are far harder to replace than steel ships or factory aircraft.",
      "「企業號」水兵曾在艦橋寫下著名標語：「企業號單挑日本！(Enterprise vs. Japan)」",
      "Crewmen proudly painted 'Enterprise vs. Japan' on their hangar deck when she stood alone."
    ),
    bismarcksea: E(
      "Battle of the Bismarck Sea", "Mar 2–4, 1943",
      "美澳航空隊發明低空「跳彈轟炸」戰法配合高速魚雷快艇，僅用三天便幾乎全殲日軍馳援新幾內亞的龐大運輸船團。",
      "Allied aircraft pioneered low-level 'skip-bombing' alongside PT boats to annihilate an entire Japanese reinforcement convoy heading for New Guinea.",
      "因地制宜創新投彈技術（像打水漂般貼海砸船側），能創造壓倒性命中率。",
      "Low-altitude skip-bombing turned slow freighters into easy targets without heavy losses.",
      "這次慘重損失讓日軍再也不敢在白晝派大型運輸船馳援前線島嶼。",
      "Japan never again risked large daylight troop convoys inside Allied air range."
    ),
    attu: E(
      "Battle of Attu (Aleutian Campaign)", "May 11–30, 1943",
      "在北太平洋阿拉斯加濃霧與冰雪荒原中，美軍艱苦奪回二戰期間唯一被軸心國佔領的美國北美領土。低溫凍傷甚至比槍砲更致命。",
      "In freezing Alaskan fog and tundra, US troops recaptured Attu—one of only two North American islands occupied by Japan—losing more men to frostbite than gunfire in spots.",
      "極地作戰最大的敵人往往不是對方部隊，而是嚴寒與失溫後勤失誤。",
      "In Arctic warfare, winter clothing and shelter are just as lethal—or lifesaving—as ammunition.",
      "此戰後，盟軍在後續進攻另一座基斯卡島時竟發現日軍已趁霧悄悄全數撤光！",
      "When Allies stormed nearby Kiska next, they discovered Japan had secretly evacuated in the fog."
    ),
    bougainville: E(
      "Battle of Empress Augusta Bay (Bougainville)", "Nov 1943",
      "美軍在布干維爾島登陸並於奧古斯塔皇后灣夜戰擊退日軍巡洋艦隊，跳島戰術成功孤立日軍重鎮拉包爾而不必強攻。",
      "Allied forces established a perimeter on Bougainville and repelled Japanese cruisers offshore, neutralizing the giant base of Rabaul by bypassing it.",
      "「繞過敵方最堅固的基地、只切斷它的補給」，是跳島戰術最高明的精髓。",
      "Island-hopping proved you don't need to storm a fortress if you can isolate it completely.",
      "被繞過孤立的拉包爾港十餘萬日軍直到二戰結束都無力參與決戰。",
      "Over 100,000 Japanese troops trapped at Rabaul stayed bypassed until the war's final day."
    ),
    tarawa: E(
      "Battle of Tarawa (Bloody Reef)", "Nov 20–23, 1943",
      "美軍陸戰隊在異常退潮導致登陸艇擱淺珊瑚暗礁的情況下，頂著密集機槍火力涉水衝鋒76小時才攻下這座彈丸環礁。",
      "Unexpectedly low tides grounded landing craft on Tarawa's coral reefs, forcing Marines to wade hundreds of yards under deadly fire to capture the tiny atoll in 76 hours.",
      "精準測量水文潮汐與暗礁，是兩棲登陸生死攸關的科學細節。",
      "Hydrographic tide charts and reef scouting can save hundreds of lives on assault beaches.",
      "血色教訓讓美軍迅速改用能爬越珊瑚礁的LVT兩棲履帶車，拯救了後續戰役。",
      "Tarawa led directly to widespread adoption of reef-climbing amphibious tractors (LVTs)."
    ),
    kwajalein: E(
      "Battle of Kwajalein (Operation Flintlock)", "Jan–Feb 1944",
      "充分汲取塔拉瓦教訓後，美軍以壓倒性艦炮、轟炸與LVT兩棲履帶車發動完美協調登陸，僅用四天便攻克馬紹爾群島最大環礁。",
      "Applying every grim lesson from Tarawa, US naval gunfire, air strikes, and LVT amtracs seized the massive Kwajalein Atoll in just four brisk days.",
      "「快速學習並修正前戰錯誤」，是美軍在太平洋戰場越戰越強的核心原因。",
      "Fast institutional learning turned painful lessons at Tarawa into textbook efficiency here.",
      "夸賈林的勝利標誌著盟軍正式突破日軍外圍防禦圈直逼中太平洋腹地。",
      "Kwajalein cracked Japan's outer defensive perimeter wide open across the Central Pacific."
    ),
    saipan: E(
      "Battle of Saipan", "Jun–Jul 1944",
      "美軍攻佔馬里亞納群島核心塞班島，讓B-29超級堡壘轟炸機首度取得直飛轟炸日本本土的基地，直接導致東條英機內閣倒台。",
      "Capturing Saipan put US B-29 Superfortresses within direct bombing range of Japan's home islands, sparking the collapse of Prime Minister Tojo's cabinet.",
      "奪取一塊關鍵的戰略跳板，就能徹底改變整場戰爭的轟炸與政治格局。",
      "Seizing key bomber bases shifts the war directly onto an opponent's industrial home front.",
      "島上多山洞穴與陡峭崖壁讓美軍發展出「噴火器＋爆破工兵」清剿戰法。",
      "Rugged caves forced Marines to pair flamethrowers with demolition sappers across ridges."
    ),
    philippinesea: E(
      "Battle of the Philippine Sea", "Jun 19–20, 1944",
      "二戰史上最大規模航空母艦決戰。美軍憑藉雷達引導「地獄貓」戰機創下懸殊空戰交換比，幾乎徹底消滅日本聯合艦隊航空戰力。",
      "In the largest carrier battle ever fought, radar-directed US Hellcat fighters decimated Japanese naval aviation in what pilots called the 'Great Marianas Turkey Shoot.'",
      "訓練水準、雷達指揮與工業量產優勢在此戰形成難以逾越的綜合戰力差。",
      "Superior pilot training, radar control, and industrial quality decided carrier dominance.",
      "此戰之後，日本航空母艦幾乎再也湊不出像樣的艦載飛行員編隊。",
      "Japan's carrier arm lost the trained pilots needed to operate effectively for the rest of WWII."
    ),
    peleliu: E(
      "Battle of Peleliu (Bloody Nose Ridge)", "Sep–Nov 1944",
      "原本預期僅需四天攻克的珊瑚礁小島，因日軍首度放棄灘頭萬歲衝鋒、改採深山洞穴死守策略而激戰兩個多月。",
      "Projected to take four days, Peleliu became a two-month nightmare as Japanese defenders abandoned beach charges for interlocking deep coral-cave fortresses.",
      "當對手捨棄盲目進攻、改用耐心消耗戰術時，必須重新評估每一座高地的價值。",
      "When an enemy adapts to deep cave defense, attrition costs skyrocket sharply.",
      "佩里琉島酷熱缺水，士兵喝進的水桶還殘留著刺鼻的石油味道。",
      "Scorching heat and oil-tainted water drums made fighting across bare coral ridges brutal."
    ),
    leyte: E(
      "Battle of Leyte Gulf", "Oct 23–26, 1944",
      "人類歷史規模最大的海戰！雙方投入逾280艘戰艦橫跨數百海里。美軍驅逐艦「約翰斯頓號」等「塔菲三號」護衛群奇蹟逼退大和號艦隊。",
      "In history's largest naval battle, heroic little destroyer escorts of 'Taffy 3' charged straight into Yamato's giant fleet, helping end Japan's navy as a fighting force.",
      "勇敢與臨機應變有時能讓小魚雷艇與驅逐艦驚退體型十倍大的超級戰列艦。",
      "Fierce bluff and courage let tiny escorts convince a colossal battleship fleet to turn back.",
      "日本也在這場海戰中首度有組織地出動「神風特攻隊」自殺式戰機。",
      "Leyte Gulf also saw the first organized deployments of Japanese kamikaze aircraft."
    ),
    iwojima: E(
      "Battle of Iwo Jima", "Feb–Mar 1945",
      "栗林忠道在硫磺島黑火山灰下修築錯綜複雜的地下隧道網死戰五週。美軍陸戰隊付出極其沉重代價攻佔摺鉢山，確保B-29緊急迫降機場。",
      "Defenders dug miles of volcanic tunnels beneath Iwo Jima, forcing Marines through five weeks of brutal fighting to secure an emergency landing strip for B-29 bombers.",
      "為搶救數萬名飛行員生命而攻佔一座荒涼火山島，展現戰略與人道的雙重考量。",
      "Securing tiny emergency airfields saved thousands of crippled bomber crews flying back from Japan.",
      "喬·羅森塔爾拍下的《摺鉢山升旗》成為美國歷史最著名的攝影作品。",
      "Joe Rosenthal's photo of Marines raising the flag on Mt. Suribachi became timeless history."
    ),
    tengo: E(
      "Operation Ten-Go (Yamato's Last Voyage)", "Apr 7, 1945",
      "人類史上最大戰列艦「大和號」僅攜單程燃油在無空優下孤軍南下沖繩特攻，遭美軍第58特混艦隊數百架艦載機圍獵沉沒，宣告巨艦時代徹底終結。",
      "World's largest battleship Yamato sailed on a one-way mission without air cover and was sunk by waves of US carrier aircraft—permanently ending the battleship era.",
      "沒有制空權保護的超級武器，再龐大也只會淪為敵方戰機的巨大靶心。",
      "Even the mightiest battleship ever built is helpless without fighter cover in the air age.",
      "大和號的460毫米主砲口徑至今仍是人類海軍史上最大紀錄。",
      "Yamato's massive 18.1-inch guns remain the largest naval artillery ever mounted on a ship."
    ),
    okinawa: E(
      "Battle of Okinawa (Typhoon of Steel)", "Apr–Jun 1945",
      "太平洋戰爭規模最大、最慘烈的兩棲登陸戰。海上有數千架神風特攻機襲擾，島上山嶺隧道步步血戰，讓盟軍見識到登陸日本本土的可怕代價。",
      "In the Pacific's fiercest battle, Marines and soldiers overcame deep ridge defenses while warships braved relentless kamikaze raids in the 'Typhoon of Steel.'",
      "這場極度慘烈的戰役，深刻影響了同盟國在1945年夏結束戰爭的最終決策。",
      "The staggering casualties on Okinawa shaped Allied deliberations over how to end the war.",
      "沖繩島本身與周邊海域在82天激戰中承受了無法想像的砲火密度。",
      "So much ordnance fell over 82 days that locals called the battle the 'Typhoon of Steel.'"
    ),
    manila: E(
      "Battle of Manila (Intramuros)", "Feb 3 – Mar 3, 1945",
      "太平洋戰爭唯一一場大規模現代都市巷戰。美軍與菲律賓游擊隊在古王城區逐棟清剿日軍，卻也因激烈交火令十萬名無辜市民蒙受浩劫。",
      "In the Pacific War's only major modern urban battle, US troops and Filipino guerrillas cleared Manila block by block at tragic cost to the historic city and civilians.",
      "現代都市一旦淪為戰場，最先也是最深重受害的往往是無辜平民。",
      "When modern cities become battlefields, civilians inevitably suffer the deepest tragedy.",
      "戰前有「東方明珠」美譽的馬尼拉古老西班牙王城區幾乎全毀於戰火。",
      "Much of historic Intramuros, the 'Pearl of the Orient,' was devastated during the fighting."
    ),

    /* ==================== 6 TACTICAL PUZZLES ==================== */
    pz_hk_christmas: E(
      "Puzzle 01: Hong Kong Christmas Breakout", "Dec 25, 1941",
      "【戰術殘局】1941年聖誕夜，陳策將軍率皇家海軍魚雷快艇在維港槍林彈雨中突破日軍封鎖線！善用驅逐艦與高速魚雷艇交叉截擊，4回合內擊沉敵旗艦。",
      "Tactical Puzzle: On Christmas night 1941, Admiral Chan Chak led MTBs through Victoria Harbour under fire. Coordinate destroyer and torpedo boats to sink the flagship in 4 turns!",
      "殘局訓練：先清理阻擋射線的護衛艦，再用交叉火力直取目標。",
      "Lesson: Clear blocking escorts first so fast strike units gain a clean lane to the flagship.",
      "史實中陳策將軍腿部中彈仍在寒冷海水中率眾登陸獲遊擊隊營救。",
      "Wounded in the leg, Adm. Chan Chak swam ashore and reached China with guerrilla help."
    ),
    pz_stalingrad_salvo: E(
      "Puzzle 02: Stalingrad Katyusha Breakthrough", "Nov 1942",
      "【戰術殘局】敵軍指揮部躲在碉堡掩體中免疫遠程狙殺！利用兩支我軍步兵鄰接夾擊破除掩體防護（「破」字標記），再用喀秋莎與T-34一擊終結！",
      "Tactical Puzzle: The enemy HQ hides in bunker cover! Advance two adjacent infantry units to shatter its cover (Flanked), then finish with Katyusha fire in 4 turns!",
      "殘局訓練：遊戲核心機制「兩翼夾擊破除掩體」的經典教學關。",
      "Lesson: Flanking with 2+ adjacent ground units shatters distant cover protections.",
      "這正是史達林格勒紅軍近距離貼身纏鬥配合後方火箭支援的寫照。",
      "Mirrors the Red Army's real close-in hugging tactics paired with Katyusha salvos."
    ),
    pz_midway_5min: E(
      "Puzzle 03: Five Minutes at Midway", "Jun 4, 1942",
      "【戰術殘局】1942年6月4日上午10:22，敵軍航母甲板堆滿魚雷燃油！3回合內派戰機斜線清除護航零戰，讓轟炸機長距俯衝直取敵旗艦。",
      "Tactical Puzzle: Catch the enemy carrier fleet mid-rearming! Use fighters diagonally to remove escort screens, opening a 3-turn diving lane to the enemy flagship.",
      "殘局訓練：先用護航戰機製造破口，再讓高威力的轟炸機執行最後一擊。",
      "Lesson: Open lanes with escort fighters before committing bombers to the killing strike.",
      "史實裡僅靠短短五分鐘便扭轉了整場太平洋戰爭。",
      "Five dramatic minutes in real history changed the entire Pacific War forever."
    ),
    pz_taierzhuang_night: E(
      "Puzzle 04: Taierzhuang Night Raid", "Mar 1938",
      "【戰術殘局】日軍戰車堵住正面街道，利用走「日」字可跨越障礙的突擊隊與游擊隊在廢墟間夜襲跳躍，4回合內直撲敵軍指揮部！",
      "Tactical Puzzle: Enemy tanks block the main street! Leapfrog knight-moving commandos and partisans over ruined walls to strike the HQ within 4 turns.",
      "殘局訓練：面對正面鐵壁，善用跳躍型單位迂迴越障奇襲後排。",
      "Lesson: Bypass frontal armor walls by jumping over obstacles with agile commando units.",
      "台兒莊戰役以夜襲近戰聞名，讓裝甲部隊在黑夜街巷無所適從。",
      "Night close combat left Japanese armor blind and hesitant in narrow alleys."
    ),
    pz_normandy_bunker: E(
      "Puzzle 05: Omaha Beach Breakout", "Jun 6, 1944",
      "【戰術殘局】奧馬哈懸崖碉堡封鎖灘頭！協同海面艦炮轟擊、工兵排雷開路與突擊隊包抄，4回合內突破大西洋壁壘拿下敵軍指揮部。",
      "Tactical Puzzle: Cliff bunkers pin down the landing beach! Combine naval bombardment, engineer mine-clearing, and commando flanks to break the Atlantic Wall in 4 turns.",
      "殘局訓練：工兵排雷＋艦炮掩護＋突擊隊穿插，是標準兩棲聯合戰法。",
      "Lesson: Sea-land combined arms—engineers clear paths while guns suppress strongpoints.",
      "當年奧馬哈海灘是諾曼第五座登陸點中傷亡最慘重、最驚險的灘頭。",
      "Omaha was the toughest and costliest of the five D-Day landing beaches."
    ),
    pz_berlin_reichstag: E(
      "Puzzle 06: Storming the Reichstag", "Apr 30, 1945",
      "【戰術殘局】歐戰最後衝鋒！在廢墟與街壘間協同重型裝甲與步兵突破防線，4回合內攻克柏林國會大廈敵軍最終指揮部。",
      "Tactical Puzzle: The final push of WWII in Europe! Coordinate armor and infantry through rubble strongpoints to seize the Reichstag HQ within 4 turns.",
      "殘局訓練：步坦協同推進，保護脆弱重武器避免陷入巷戰包圍。",
      "Lesson: Pair tanks with infantry scouts so armor never enters tight ruins unsupported.",
      "1945年4月30日深夜，紅旗終於插上柏林國會大廈圓頂。",
      "On April 30, 1945, the Soviet banner was raised atop the Reichstag dome."
    ),
    hk_shingmun: E(
      "Battle of Hong Kong: Shing Mun Redoubt", "Dec 9–10, 1941",
      "城門碉堡是醉酒灣防線的心臟地帶，設有地下坑道與 5 座機槍堡（PB 400–403）。1941年12月9日夜，日軍第228聯隊擅自發動夜襲滲透，兵力嚴重不足的皇家蘇格蘭營死戰至天明後失守，迫使英軍提前退守港島。",
      "Shing Mun Redoubt formed the heart of the Gin Drinkers' Line with underground tunnels linking five pillboxes. On the night of Dec 9, 1941, Japan's 228th Regiment infiltrated the complex, overwhelming an understrength Royal Scots company and cracking the mainland defence early.",
      "再堅固的永久要塞若缺乏足夠守軍與兩翼聯絡，也難以在夜戰滲透下獨力支撐。",
      "Even formidable concrete fortifications fail if starved of manpower and night-watch coordination.",
      "今日城門郊野公園仍保存著當年刻有「Shaftesbury Avenue」等倫敦街名的戰地坑道指示牌。",
      "Visitors to Shing Mun Country Park can still see wartime tunnel signs named after London streets like 'Shaftesbury Avenue'."
    ),
    hk_lyemun: E(
      "Battle of Hong Kong: Lei Yue Mun Strait", "Dec 18, 1941",
      "1941年12月18日晚，北角油庫起火濃煙蔽日，日軍趁夜色強渡最窄僅 500 米的鯉魚門海峽並猛攻西灣砲台與白沙灣。香港義勇防衛軍與皇家砲兵奮勇射擊，仍未能阻止日軍建立港島登陸場。",
      "On the evening of Dec 18, 1941, burning oil tanks shrouded Victoria Harbour in smoke as Japanese assault boats crossed the narrow 500-metre Lei Yue Mun Strait toward Sai Wan Battery, overwhelming fierce resistance from HKVDC gunners.",
      "狹窄水道與能見度低落會大大壓縮防禦方的預警時間，兩岸砲兵與海上快艇必須緊密聯動。",
      "Narrow straits and low visibility compress defender reaction time, demanding tight sea-shore coordination.",
      "鯉魚門砲台在戰前號稱「東方直布羅陀」，現已改建為香港抗戰及海防博物館。",
      "Nicknamed the 'Gibraltar of the East', the former fortress is now the Hong Kong Museum of the War of Resistance and Coastal Defence."
    ),
    hk_aberdeen: E(
      "Battle of Hong Kong: Admiral Chan Chak's Breakout", "Dec 25, 1941",
      "1941年12月25日香港淪陷前夕，國民政府駐港指揮陳策將軍決心絕不投降，率中英情報與海軍人員共 68 人乘 5 艘皇家魚雷快艇由香港仔衝破日軍封鎖線，終經大鵬灣平安轉進內地。",
      "On Christmas Day 1941, hours before Hong Kong surrendered, Chinese Admiral Chan Chak refused capture and led 68 Chinese and British personnel aboard five Royal Navy MTBs from Aberdeen through Japanese fire to reach Mirs Bay and mainland China.",
      "在絕境中保持冷靜判斷、善用速度與熟悉地形的優勢，往往能創造出奇蹟般的突圍生機。",
      "Even in defeat, audacity, speed, and resolute leadership can break an enemy blockade.",
      "陳策將軍在突圍時左臂中彈仍奮力跳海逃生，事後獲英皇頒授 KBE 爵級司令勳章。",
      "Despite being shot in the arm, Admiral Chan swam to safety and was knighted (KBE) by King George VI."
    ),
    hk_east_river: E(
      "East River Column: Secret Rescue in Sai Kung", "1942",
      "香港淪陷後，東江縱隊港九獨立大隊展開史稱「省港秘密大營救」的壯舉，翻越西貢崇山峻嶺並藉漁船夜渡大鵬灣，成功救出 800 多名文化界人士與數十名盟軍飛行員，全程無一人落入日軍手裡。",
      "During Japan's occupation of Hong Kong in 1942, the East River Column's Hong Kong-Kowloon Brigade orchestrated a clandestine sea-and-mountain rescue across Sai Kung, evacuating over 800 writers, intellectuals, and downed Allied airmen without losing a single VIP to capture.",
      "地方武裝與民眾情報網是游擊戰與敵後營救最堅實的隱形力量。",
      "Local guerrilla networks and civilian intelligence form an irreplaceable lifeline behind enemy lines.",
      "作家茅盾當年成功脫險後，將這場營救盛讚為「抗戰以來最偉大的搶救工作」。",
      "Renowned author Mao Dun later hailed the operation as 'the greatest rescue mission of the entire war'."
    ),
    hk_cicala: E(
      "HMS Cicala in Rambler Channel", "Dec 10–21, 1941",
      "英國皇家海軍昆蟲級內河砲艦「蟬號」（HMS Cicala）在藍巴勒海峽以 6 吋艦炮猛烈轟擊青山公路日軍縱隊，與「知更鳥號」聯手重創敵軍砲兵與運輸隊，直至 12 月 21 日遭日機群圍攻沉沒於鴨脷洲外海。",
      "Royal Navy Insect-class gunboat HMS Cicala steamed through Rambler Channel alongside HMS Robin, pounding Japanese columns on Castle Peak Road with 6-inch guns until dive-bombers sank her off Ap Lei Chau on Dec 21.",
      "淺吃水砲艦能駛入大型戰艦無法通行的狹窄水道，對沿海公路形成致命側翼打擊。",
      "Shallow-draft gunboats turn narrow coastal channels into mobile artillery platforms against road-bound columns.",
      "丁尼生名詩〈尤利西斯〉名句「奮力追求、探尋、絕不屈服」正好寫照了蟬號官兵的勇氣。",
      "Tennyson's line 'To strive, to seek, to find, and not to yield' captures the defiant spirit of HMS Cicala's crew."
    ),
    hk_kaitak: E(
      "First-Day Raid on Kai Tak Airfield", "Dec 8, 1941",
      "1941年12月8日上午8時，日本陸軍航空隊突襲啟德機場，摧毀香港僅存的少數皇家空軍飛機與民航機，使守軍在整場 18 天保衛戰中完全失去空中支援。",
      "At 8 a.m. on Dec 8, 1941, Japanese aircraft bombed Kai Tak Airfield, destroying most of Hong Kong's few RAF and civilian planes and stripping defenders of air cover for the rest of the battle.",
      "開戰首小時的制空權喪失，往往決定了整場島嶼防衛戰的戰略被動。",
      "Losing air superiority in the opening hour leaves ground and naval defenders exposed for the entire campaign.",
      "同年寫就的飛行員經典詩作〈高飛〉(High Flight) 成為二戰所有盟軍空軍的精神頌歌。",
      "Written in 1941 by pilot John Gillespie Magee Jr., 'High Flight' became the anthem of Allied aviators."
    ),
    hk_taipo: E(
      "Tai Po Road & Tolo Harbour Ambush", "Dec 8–9, 1941",
      "日軍第38師團越過深圳河後沿九廣鐵路與大埔公路南下，駐港旁遮普營與皇家工兵炸毀多處鐵路橋樑並布設地雷，遲滯日軍進軍，掩護主力退入醉酒灣防線。",
      "Forward elements of the Punjab Regiment and Royal Engineers demolished railway bridges and laid mines along Tai Po Road and Tolo Harbour, buying vital time for the main force to man the Gin Drinkers' Line.",
      "遲滯防禦的目標不是死拚消耗，而是用空間換取時間，讓後方防線得以完成備戰。",
      "A delaying action trades ground for time so the main defensive line can prepare.",
      "距此不遠的零丁洋正是南宋文天祥寫下千古名句「留取丹心照汗青」之處。",
      "Nearby Lingdingyang inspired Wen Tianxiang's timeless Song-dynasty poem of steadfast loyalty."
    ),
    hk_mountbutler: E(
      "Mount Butler & CSM John Osborn VC", "Dec 19, 1941",
      "1941年12月19日，加拿大溫尼伯榴彈兵在畢拿山展開慘烈仰攻，軍士長約翰·奧士本以身軀撲蓋滾入戰友間的敵軍手榴彈壯烈犧牲，成為香港保衛戰唯一獲頒維多利亞十字勳章（VC）者。",
      "During the ferocious climb up Mount Butler on Dec 19, 1941, Company Sergeant Major John Osborn of the Winnipeg Grenadiers threw himself on a Japanese grenade to save his men, earning Hong Kong's only Victoria Cross.",
      "山地奪峰戰缺乏重火力支援時，士氣、小隊協作與無畏犧牲成為決定勝負的核心。",
      "On steep jungle ridges stripped of armor, small-unit grit and leadership decide every yard.",
      "詩作〈在法蘭德斯戰場〉所寫「把火炬交到你手中，請高高舉起」正是對陣亡勇士的致敬。",
      "John McCrae's 'In Flanders Fields' echoes the enduring duty to remember those who fell."
    ),
    hk_repulsebay: E(
      "Repulse Bay Hotel & Love in a Fallen City", "Dec 20, 1941",
      "淺水灣酒店在 1941 年 12 月一度成為記者、平民與駐港軍人固守的避難所；而在華語文學史上，張愛玲以這場戰火寫成不朽名作《傾城之戀》，讓淺水灣的灰磚牆永遠留存於人們記憶之中。",
      "Repulse Bay Hotel sheltered trapped civilians, journalists, and soldiers during fierce fighting in Dec 1941—immortalized by Eileen Chang's 1943 novella 'Love in a Fallen City'.",
      "戰爭不僅是地圖上的推進與防禦，也深刻改寫無數普通市民與文學作品的命運。",
      "History lives both in military maps and in the human stories literature preserves.",
      "張愛玲寫道：「香港的陷落成全了她。但是在這不可理喻的世界裡，誰知道甚麼是因，甚麼是果？」",
      "Eileen Chang wrote: 'Hong Kong's fall had brought her fulfillment. Yet who can tell cause from effect?'"
    ),
    hk_leightonhill: E(
      "Leighton Hill & Wan Chai Urban Fight", "Dec 22, 1941",
      "戰事後期，港島守軍依託禮頓山高地與灣仔密集唐樓阻擊日軍西進中環。翌年滯港詩人戴望舒遭日軍拘捕，於香港域多利監獄牆壁刻下感動無數華人的〈獄中題壁〉。",
      "Defenders fought block-by-block across Leighton Hill and Wan Chai tenements to shield Central. Months later, poet Dai Wangshu scratched his immortal defiance poem onto the wall of Victoria Prison.",
      "密集城市建築能大幅抵消進攻方的裝甲優勢，把決戰拉回步兵與工兵的巷戰節奏。",
      "Dense urban streets neutralize enemy armor and reward agile infantry and engineer tactics.",
      "戴望舒在獄中寫下：「如果我死在這裡，朋友啊，不要悲傷，我會永遠地生存，在你們的心上。」",
      "Dai Wangshu's verse remains one of the most poignant Chinese wartime poems of Hong Kong."
    ),
    hk_bennetshill: E(
      "Bennet's Hill & Aberdeen Reservoir", "Dec 23, 1941",
      "當大潭與黃泥涌水塘失守後，班納山下的香港仔水塘成為港島最後的生命水源。守軍死守兩翼水域之間的中央窄堤，在斷水斷糧的邊緣苦撐至聖誕節前夕。",
      "With eastern reservoirs lost, Aberdeen Reservoir beneath Bennet's Hill became Hong Kong Island's final water lifeline, fiercely defended along its narrow central dam until Christmas Eve.",
      "水源與後勤往往比單一武器更決定一場圍城戰能支撐多久。",
      "Control of water and vital utilities often decides a siege faster than battlefield firepower.",
      "英國詩人魯伯特·布魯克的〈戰士〉常於陣亡英軍紀念儀式中被吟誦。",
      "Rupert Brooke's 'The Soldier' evokes the devotion of young soldiers far from home."
    ),
    hk_lantau: E(
      "Lantau Island & East River Column", "1943",
      "香港淪陷期間，東江縱隊港九獨立大隊大嶼山中隊利用鳳凰山密林與漁村情報網，多次夜襲日軍梅窩哨站與海上巡邏線，是日據時期堅持武裝抗日的重要支點。",
      "Throughout the occupation, the East River Column's Lantau detachment used Phoenix Mountain trails and local fishing boats to raid Japanese outposts at Mui Wo and Silvermine Bay.",
      "離島與山地游擊隊憑藉地理熟稔與民眾支持，能在敵軍後方維持長期的牽制力量。",
      "Island guerrillas armed with local knowledge can harass occupying garrisons far beyond their numbers.",
      "詩人戴望舒 1942 年寫於日據香港的〈元日祝福〉預言：「焦土上會有新的萌芽。」",
      "Dai Wangshu's 1942 Hong Kong poem foretold: 'Upon scorched earth, new shoots shall rise.'"
    ),
    hk_kaitak_1944: E(
      "1944 Flying Tigers Raid on Victoria Harbour", "Oct 1944",
      "1944年10月起，陳納德領導的美軍第14航空隊（飛虎隊）多次自華南基地起飛空襲香港啟德與維多利亞港船塢，癱瘓日軍修船與補給線；港九大隊更成功營救多名跳傘的盟軍飛行員。",
      "From October 1944, Chennault's US 14th Air Force (Flying Tigers) struck Japanese docks, airfields, and shipping across Victoria Harbour, aided on the ground by local guerrillas rescuing downed pilots.",
      "遠程空中打擊與地面敵後情報網協同作戰，是瓦解日軍海上補給鏈的利器。",
      "Long-range air strikes paired with local resistance rescue networks severely crippled Axis logistics.",
      "杜甫〈聞官軍收河南河北〉那股「收復河山、喜極而泣」的歡騰，正映照著抗戰轉折的盼望。",
      "Du Fu's jubilant poem celebrates the long-awaited turning of the tide toward liberation."
    ),
    hk_liberation_1945: E(
      "1945 Liberation of Hong Kong (Harcourt's Fleet)", "Aug 30, 1945",
      "1945年8月30日，英國海軍少將夏慤率太平洋艦隊航母與掃雷艦突破南丫海峽水雷區進入維港，結束了香港長達三年零八個月的日據黑暗歲月。9月16日日軍正式簽署投降書。",
      "On August 30, 1945, Rear-Admiral Cecil Harcourt's British Pacific Fleet swept mines through Lamma Channel and sailed into Victoria Harbour, ending three years and eight months of occupation.",
      "即使戰局已定，入港前的掃雷與防範最後反撲依然需要萬全的護航編隊。",
      "Even at war's end, minesweeping and vigilant fleet escorts remain vital to secure victory.",
      "香港和平紀念日年年必誦比尼恩〈致陣亡者〉：「日落時分，旭日初昇，我們銘記他們。」",
      "Laurence Binyon's 'For the Fallen' is recited every Remembrance Sunday in Hong Kong."
    ),
  };

  window.BATTLE_EDU = EDU;

  window.getBattleEdu = function(bid) {
    if (EDU[bid]) return EDU[bid];
    const b = (typeof BATTLES !== "undefined") ? BATTLES[bid] : null;
    if (!b) return null;
    return {
      titleEn: b.nameEn || b.id,
      dateEn: String(b.year || ""),
      zh: b.history || b.briefing || "",
      en: `${b.nameEn || b.id} (${b.year}) — ${b.location || ""}`,
      lessonZh: b.terrainNote || "",
      lessonEn: "Use terrain cover, combined arms, and flanking maneuvers to win.",
      factZh: b.diffText || "",
      factEn: "",
    };
  };
})();
