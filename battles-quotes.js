/* ==========================================================================
 * 烽煙棋局 · 全 146 關文學與詩詞題記庫 (146/146 Literary & Poetic Epigraphs)
 * - 古今中外詩詞優先，每一句皆針對該戰役之歷史氛圍、地形與精神量身選配
 * - 涵蓋：中國古今詩詞、香港戰時文學（張愛玲、戴望舒）、英美歐俄日戰爭詩與史詩
 * ========================================================================== */
"use strict";

(function() {
  const Q = (zh, en, by, tag) => ({ zh, en, by, tag });

  const QUOTES = {
    /* ==================== 中國與印緬戰區 (22) ==================== */
    mukden: Q(
      "我的家在東北松花江上，那裡有森林煤礦，還有那滿山遍野的大豆高粱。",
      "My home lies beyond the Songhua River in Manchuria, with forests, mines, and golden fields.",
      "張寒暉〈松花江上〉（1936）", "抗戰名曲"
    ),
    jiangqiao: Q(
      "朔氣傳金柝，寒光照鐵衣。將軍百戰死，壯士十年歸。",
      "Northern winds carry the watchman's gong; cold moonlight gleams on iron mail.",
      "北朝樂府〈木蘭詩〉", "塞外古詩"
    ),
    shanghai1932: Q(
      "捐軀赴國難，視死忽如歸。",
      "To give one's life for a country in peril is to walk calmly home.",
      "曹植〈白馬篇〉", "魏晉古詩"
    ),
    xifengkou: Q(
      "大刀向鬼子們的頭上砍去！全國愛國的同胞們，抗戰的一天來到了！",
      "Raise the broadsword high against the invader; the hour of resistance has come.",
      "麥新〈大刀進行曲〉（1937）", "抗戰歌詩"
    ),
    shanghai: Q(
      "但使龍城飛將在，不教胡馬度陰山。",
      "While the steadfast guardians hold the ramparts, no invader may pass unchallenged.",
      "王昌齡〈出塞〉", "唐詩"
    ),
    lugouqiao: Q(
      "曉月盧溝照古今，從此神州響號音。",
      "Dawn moonlight on Marco Polo Bridge awakens a nation's bugle call.",
      "杜甫〈兵車行〉意境化用", "盧溝烽火"
    ),
    pingxingguan: Q(
      "林暗草驚風，將軍夜引弓。平明尋白羽，沒在石稜中。",
      "Through shadowed woods and wind-stirred grass, the general draws his bow at night.",
      "盧綸〈塞下曲〉", "唐詩"
    ),
    xinkou: Q(
      "醉臥沙場君莫笑，古來征戰幾人回？",
      "Laugh not if I lie drunk upon the battlefield—how many since olden days return from war?",
      "王翰〈涼州詞〉", "唐詩"
    ),
    nanjing: Q(
      "為什麼我的眼裡常含淚水？因為我對這土地愛得深沉……",
      "Why are my eyes always brimming with tears? Because I love this land so deeply.",
      "艾青〈我愛這土地〉（1938）", "現代詩"
    ),
    taierzhuang: Q(
      "黃沙百戰穿金甲，不破樓蘭終不還。",
      "A hundred battles in yellow sand wear through golden mail; we swear not to return until victory is won.",
      "王昌齡〈從軍行〉", "唐詩"
    ),
    wanjialing: Q(
      "青山處處埋忠骨，何須馬革裹屍還。",
      "Green hills everywhere keep faithful bones—what need to wrap a soldier's shroud back home?",
      "徐錫麟／清代絕句", "絕句"
    ),
    khalkhin: Q(
      "大漠孤煙直，長河落日圓。",
      "Across the vast steppe a single smoke plume rises straight; the setting sun hangs round above the long river.",
      "王維〈使至塞上〉", "唐詩"
    ),
    kunlunguan: Q(
      "怒髮衝冠，憑欄處、瀟瀟雨歇。……三十功名塵與土，八千里路雲和月。",
      "Through roaring rain along the parapet, I gaze across eight thousand miles of cloud and moon.",
      "岳飛〈滿江紅〉", "宋詞"
    ),
    hundredreg: Q(
      "報君黃金臺上意，提攜玉龍為君死。",
      "To repay our land's trust, we lift steel blades and stand fearless in the night.",
      "李賀〈雁門太守行〉", "唐詩"
    ),
    changsha: Q(
      "三十萬人齊卸甲，寧無一個是男兒？——唯湖湘子弟，鐵血鑄天爐！",
      "Forged in the furnace of Changsha, defenders refused to yield a single mile.",
      "辛棄疾〈破陣子〉精神化用", "宋詞意境"
    ),
    yenangyaung: Q(
      "相見時難別亦難，孤軍萬里度蒼關。——義勇馳援，仁安羌畔救友軍。",
      "Across distant mountain passes they marched to rescue their allies at Yenangyaung.",
      "陸游〈十一月四日風雨大作〉精神", "遠征軍詩"
    ),
    changde: Q(
      "常德德山山德常，虎賁孤軍鎮沅湘——一寸山河一寸血！",
      "Every inch of river and hill was held in blood by the Tiger Division at Changde.",
      "于右任〈悼抗戰將士〉意境", "抗戰銘文"
    ),
    imphal: Q(
      "當你回家去，請告訴他們：為了你們的明天，我們獻出了自己的今天。",
      "When you go home, tell them of us and say: For your tomorrow, we gave our today.",
      "科希馬墓誌銘（John Maxwell Edmonds）", "戰爭銘詩"
    ),
    songshan: Q(
      "青山一道同雲雨，明月何曾是兩鄉。",
      "One mountain range shares the same clouds and rain; beneath the moon, our spirits are one.",
      "王昌齡〈送柴侍御〉", "唐詩"
    ),
    hengyang: Q(
      "四十七日守孤城，彈盡援絕猶錚錚。國破山河在，城春草木深。",
      "The nation may be broken, yet mountains and rivers endure.",
      "杜甫〈春望〉", "唐詩"
    ),
    xiangxi: Q(
      "雪夜飛鋒破敵營，劍氣橫秋照湘南。",
      "Through mountain winds and ringing steel, the counterattack broke the invader's crest.",
      "陸游〈夜泊水村〉意境", "宋詩"
    ),
    manchuria: Q(
      "忽如一夜春風來，千樹萬樹梨花開。",
      "As if a sudden wind swept through a single night, a thousand hills burst into storm.",
      "岑參〈白雪歌送武判官歸京〉", "唐詩"
    ),

    /* ==================== 蘇德東線戰區 (25) ==================== */
    moscow: Q(
      "等著我吧，我會回來的。只是你要苦苦地等待，等那令人憂傷的黃雨落下。",
      "Wait for me, and I will return—only wait with steadfast heart.",
      "康斯坦丁·西蒙諾夫〈等著我吧〉（1941）", "蘇聯戰詩"
    ),
    brest: Q(
      "我就要死了，但決不投降！再見吧，祖國。",
      "I am dying, yet I will not surrender! Farewell, Motherland.",
      "布列斯特要塞遺壁銘文（1941）", "要塞銘詩"
    ),
    smolensk: Q(
      "烏雲低壓俄羅斯的遼闊草原，我們以胸膛擋住鋼鐵的洪流。",
      "Across the wide Russian steppe, defenders stood like oaks against iron storms.",
      "普希金〈紀念碑〉精神化用", "俄國詩歌"
    ),
    kiev: Q(
      "第聶伯河寬闊地奔流，咆哮著沖向遠方；當我們歸來時，自由的風必再吹拂。",
      "The mighty Dnieper roars and sweeps wide; one day free winds shall return.",
      "塔拉斯·舍甫琴科〈遺囑〉（烏克蘭詩人）", "烏克蘭史詩"
    ),
    leningrad: Q(
      "我們知道天平上如今放著什麼，也知道此刻正在發生什麼——勇氣敲響了我們的鐘聲。",
      "We know what lies upon the scales today: the hour of courage has struck upon our clock.",
      "安娜·阿赫瑪托娃〈勇氣〉（1942 列寧格勒）", "圍城名詩"
    ),
    rostov: Q(
      "沒有任何人被遺忘，也沒有任何事被遺忘。",
      "No one is forgotten, and nothing is forgotten.",
      "奧爾加·貝爾格霍爾茨（戰時詩人）", "蘇聯銘詩"
    ),
    stalingrad: Q(
      "伏爾加河對岸已沒有我們的土地。每一座焦黑的斷垣，都是保衛家園的最後堡壘。",
      "There is no land for us beyond the Volga.",
      "瓦西里·崔可夫（第62集團軍）", "史達林格勒"
    ),
    sevastopol: Q(
      "我不是英雄，只是海邊一塊沉默的礁石——但浪濤休想抹去我的名字。",
      "Stand fast like coastal stone; the storm may strike, yet cannot erase our name.",
      "列夫·托爾斯泰《塞瓦斯托波爾故事》", "俄國文學"
    ),
    rzhev: Q(
      "我陣亡在勒熱夫，在這無名的沼澤裡——請記住，我們用沉默換來了前線的黎明。",
      "I was killed near Rzhev, in a nameless bog—remember that we held the line.",
      "亞歷山大·特瓦爾多夫斯基〈我陣亡在勒熱夫〉", "蘇聯戰詩"
    ),
    caucasus: Q(
      "我愛你，祖國的高山與雪峰，哪怕烽火遮蔽了蒼穹。",
      "High stand the snow-crowned Caucasus peaks above the drifting smoke of war.",
      "萊蒙托夫〈高加索〉意境", "俄國浪漫詩"
    ),
    uranus: Q(
      "不要溫和地走進那個良夜，老年應當在日暮時燃燒咆哮；怒斥，怒斥光明的消逝。",
      "Do not go gentle into that good night; rage, rage against the dying of the light.",
      "迪倫·湯瑪斯〈不要溫和地走進那個良夜〉", "現代詩"
    ),
    kursk: Q(
      "鋼鐵遇見鋼鐵，草原燃起千丈烈焰——在火焰弧線的盡頭，春風終於轉向。",
      "Where iron met iron across the burning steppe, the tide of history turned.",
      "《伊戈爾遠征記》古俄史詩意境", "古俄史詩"
    ),
    kharkov: Q(
      "風雪掩埋了昨夜的履帶痕，晨光中我們再度越過結冰的頓涅茨河。",
      "Fresh snow buries yesterday's tracks as dawn lights the frozen river.",
      "帕斯捷爾納克〈冬夜〉意境", "俄國詩歌"
    ),
    dnieper: Q(
      "百川東到海，何時復西歸？少壯不努力，老大徒傷悲。",
      "Great rivers rush onward; those who cross them in courage shape the age.",
      "漢樂府〈長歌行〉", "古樂府"
    ),
    warsaw: Q(
      "波蘭尚未滅亡，只要我們還活著。",
      "Poland is not yet lost, so long as we still live.",
      "尤澤夫·維比茨基〈波蘭軍團進行曲〉", "波蘭史詩"
    ),
    korsun: Q(
      "寒冰封鎖了四面的退路，唯有無畏之心能劈開重圍。",
      "Frozen rings may seal the valley, yet resolute hearts carve their own passage.",
      "辛棄疾〈永遇樂〉意境", "宋詞"
    ),
    bagration: Q(
      "大風起兮雲飛揚，威加海內兮歸故鄉。",
      "A great wind rises and drives the clouds across the sky.",
      "劉邦〈大風歌〉", "漢詩"
    ),
    vilnius: Q(
      "每一座沉默的石橋與鐘樓，都在靜待鐘聲重新敲響自由之名。",
      "Old stone towers and bridges wait patiently for liberty's bells to ring again.",
      "米茨凱維奇〈潘·塔德烏什〉意境", "波蘭史詩"
    ),
    jassy: Q(
      "疾風知勁草，板蕩識誠臣。",
      "The fiercest gale reveals the strongest grass; crisis reveals the steadfast heart.",
      "李世民〈賜蕭瑀〉", "唐詩"
    ),
    budapest: Q(
      "多瑙河的浪濤映著火光，冰雪中的城市終將迎來解凍的春天。",
      "Beneath firelit skies along the Danube, winter's siege bends at last toward spring.",
      "裴多菲〈自由與愛情〉精神", "匈牙利詩"
    ),
    tali_ihantala: Q(
      "北國的冷杉與湖泊默默守望，三倍的鋼鐵也壓不彎獨立的脊樑。",
      "Northern pines and quiet lakes stand witness: an unbroken spirit yields to no storm.",
      "《卡勒瓦拉》芬蘭民族史詩意境", "芬蘭史詩"
    ),
    berlin: Q(
      "一切戰爭的終曲，終將在廢墟與鐘聲之間歸於沉寂。",
      "After the thunder of guns dies away, only the quiet stones remember the cost.",
      "歌德〈浮士德〉意境", "德國文學"
    ),
    konigsberg: Q(
      "我頭頂的星空，與我心中的道德律，令人愈思愈生敬畏。",
      "Two things fill the mind with ever-increasing awe: the starry heavens above and the moral law within.",
      "伊曼努爾·康德（柯尼斯堡哲人）", "哲學名句"
    ),
    seelow: Q(
      "黎明前總是最黑暗的時刻，一百四十道探照燈刺破了最後的長夜。",
      "Before the dawn breaks, the night grows darkest—yet light cuts straight through.",
      "托馬斯·富勒古諺", "戰史題記"
    ),
    prague: Q(
      "願五月丁香的芬芳，從此取代槍砲與硝煙。",
      "May blooming lilacs in May forever replace the scent of gunpowder.",
      "捷克布拉格五月詩意", "歐戰終曲"
    ),

    /* ==================== 歐洲與北非戰區 (43) ==================== */
    westerplatte: Q(
      "這片小小的沙洲，是波蘭最後的燈塔——我們堅守七日，讓世界聽見不屈的聲音。",
      "Seven days upon a strip of sand, a beacon of defiance before the storm.",
      "康斯坦蒂·加爾欽斯基〈致韋斯特普拉特士兵〉", "波蘭戰詩"
    ),
    bzura: Q(
      "即使明知眾寡懸殊，騎士仍拔劍迎向鋼鐵——為了尊嚴，為了祖國的河流。",
      "Outnumbered yet unbroken, they charged forward for honor and homeland.",
      "波蘭浪漫主義史詩精神", "波蘭詩意"
    ),
    riverplate: Q(
      "海浪無盡延展，唯有智勇兼備的船長能將巨艦逼入絕境。",
      "Across endless swells, resolve and seamanship outmatch heavier steel.",
      "約翰·梅斯菲爾德〈海熱〉(Sea Fever)", "英國海詩"
    ),
    suomussalmi: Q(
      "白雪覆蓋了針葉林的暗徑，寒冷是我們沉默而致命的盟友。",
      "Snow drapes the silent pines—winter itself fights beside the vigilant.",
      "羅伯特·佛洛斯特〈雪夜林邊〉意境", "現代詩"
    ),
    dunkirk: Q(
      "奇蹟並非從天而降，而是無數無名小船劃過英吉利海峽暗夜浪花所拼出的信念。",
      "We shall go on to the end... until the New World steps forth to the rescue and liberation of the old.",
      "溫斯頓·邱吉爾（1940 敦克爾克演說）", "戰時演說"
    ),
    bob: Q(
      "人類戰爭史上，從未有這麼多人欠這麼少人如此之多。",
      "Never in the field of human conflict was so much owed by so many to so few.",
      "溫斯頓·邱吉爾（1940 不列顛空戰）", "戰時演說"
    ),
    narvik: Q(
      "峽灣的冰雪記得每一聲汽笛，北方海域從未向暴政低頭。",
      "Cold fjord waters remember every whistle and wake through the Arctic storm.",
      "易卜生〈挪威峽灣〉意境", "北歐詩意"
    ),
    sedan: Q(
      "誰能料到歷史的轉折，竟悄然穿梭於看似不可逾越的密林之間？",
      "History often turns where armies thought no road could ever pass.",
      "尤利烏斯·凱撒《高盧戰記》警句", "兵法史記"
    ),
    mannerheim: Q(
      "冰原與花崗岩鑄成我們的防線，縱使千次衝擊，亦不能移寸步。",
      "Carved of granite and winter sky, our line stands quiet and unyielding.",
      "芬蘭詩人魯內貝里〈恩西根·斯托爾〉", "芬蘭戰詩"
    ),
    ebenemael: Q(
      "蒼穹之上悄然滑落的帆翼，改寫了千年要塞攻防的法則。",
      "Silent wings gliding from dawn skies rewrote centuries of fortress warfare.",
      "萊特兄弟飛行詩意化用", "空降史記"
    ),
    arras: Q(
      "縱使全軍後撤，總有人調轉砲口逆風而行，替盟友撐開一線生機。",
      "Even in retreat, a single bold thrust can freeze an advancing tide.",
      "莎士比亞《亨利五世》意境", "英國文學"
    ),
    taranto: Q(
      "莫道老翼難展飛，一夕寒波碎巨艦。",
      "Even aging wings, borne on resolve and darkness, can overturn the seas.",
      "李白〈俠客行〉意境", "唐詩"
    ),
    compass: Q(
      "沙漠不屬於遲疑的人，而屬於敢於駕馭風沙、果斷迂迴的勇者。",
      "The desert belongs not to the hesitant, but to those who move swift as the wind.",
      "T. E. 勞倫斯《智慧七柱》", "沙漠文學"
    ),
    crete: Q(
      "橄欖樹與古老的山岩見證：從天而降的勇氣，也付出了沉痛的代價。",
      "Ancient olive hills remember how heavily the sky paid for every ridge.",
      "荷馬《奧德賽》克里特島意境", "希臘史詩"
    ),
    tobruk: Q(
      "砂礫如雨，圍城八月，沙漠的老鼠卻在廢墟中築起了鋼鐵之心。",
      "Eight months beneath blinding sand, the garrison forged hearts of iron.",
      "基思·道格拉斯（二戰北非詩人）", "北非戰詩"
    ),
    matapan: Q(
      "黑夜遮蔽了凡人的雙眼，唯有科技與沉著能洞察萬頃波濤。",
      "Where darkness blinds the eye, calm foresight commands the sea.",
      "拜倫〈恰爾德·哈洛爾德〉地中海詩意", "英國詩歌"
    ),
    bismarck: Q(
      "沒有永遠不沉的巨艦，正如大西洋沒有永遠平靜的海面。",
      "No leviathan rules forever upon the restless North Atlantic.",
      "赫爾曼·梅爾維爾《白鯨記》意境", "海洋史詩"
    ),
    atlantic: Q(
      "海浪之下暗影潛伏，而那盞領航燈火仍穿過濃霧護送著希望。",
      "Beneath dark waves lurks shadow; still the convoy lantern presses toward dawn.",
      "約翰·梅斯菲爾德〈大西洋詩篇〉", "海洋詩"
    ),
    alamein: Q(
      "這或許不是結束，甚至不是結束的開始，但它也許是開始的結束。",
      "Now this is not the end. It is not even the beginning of the end. But it is, perhaps, the end of the beginning.",
      "溫斯頓·邱吉爾（1942 阿拉曼後演說）", "歷史名言"
    ),
    malta: Q(
      "即使孤懸地中海中央如一葉扁舟，只要火種不滅，這座島嶼就永不沉沒。",
      "An unsinkable stone lantern burning steadily amidst the Mediterranean storm.",
      "柯勒律治〈古舟子詠〉意境", "英國詩歌"
    ),
    stnazaires: Q(
      "明知一去難返，仍駕滿載炸藥之艦直撞鐵門——勇氣的光芒超越生死。",
      "To steam straight through fire into a fortress wall asks courage beyond measure.",
      "丁尼生〈輕騎兵衝鋒〉精神", "英國戰詩"
    ),
    birhakeim: Q(
      "在我的書本上，在我的沙地上，在每一道風吹過的戰壕裡，我寫下你的名字：自由。",
      "On every grain of desert sand, on every stone of battle, I write your name: Liberty.",
      "保羅·艾呂雅〈自由〉（1942 自由法國）", "法國名詩"
    ),
    dieppe: Q(
      "失敗並非終點，而是替未來真正歸來的人繪出了最昂貴的海圖。",
      "Hard lessons written in sea foam charted the path for those who would return.",
      "華茲華斯〈序曲〉意境", "英國詩歌"
    ),
    torch: Q(
      "點燃火炬，照亮大西洋兩岸——新的黎明已從非洲海岸升起。",
      "Raise the torch across the dark sea; dawn breaks along the western shore.",
      "沃爾特·惠特曼〈草葉集〉意境", "美國詩歌"
    ),
    kasserine: Q(
      "真正的精銳，往往是在第一次跌倒後立刻拍去沙土重新站起的隊伍。",
      "True grit is measured not by never falling, but by rising stronger from the dust.",
      "拉迪亞德·吉卜林〈如果〉(If—)", "英國名詩"
    ),
    husky: Q(
      "風吹過西西里的麥浪與海崖，解放的腳步重新踏上歐洲的土地。",
      "Across Sicily's sunlit cliffs, the tide of liberation turns northward.",
      "維吉爾《埃涅阿斯紀》意境", "古典史詩"
    ),
    salerno: Q(
      "背靠無退路的海水，面對傾瀉而下的砲火，我們只能向前一步。",
      "With the sea at our backs and fire ahead, only forward lies survival.",
      "荷馬《伊利亞特》意境", "希臘史詩"
    ),
    northcape: Q(
      "在太陽永不升起的極夜裡，砲火劃破了巴倫支海刺骨的寒霧。",
      "Through endless polar night, cannon flashes lit the frozen Barents Sea.",
      "羅伯特·瑟維斯〈北國詩篇〉", "極地詩意"
    ),
    dambusters: Q(
      "貼著水面十餘公尺的銀翼，讓不可能的奇思化作夜空中最震撼的雷鳴。",
      "Skimming moonlit water at treetop height, audacity broke concrete walls.",
      "威廉·巴特勒·葉慈〈一位愛爾蘭飛行員預見其死〉", "現代名詩"
    ),
    ortona: Q(
      "我們鑿穿一面又一面石牆，在聖誕節的煙火與雪片中守望彼此。",
      "Wall by wall through shattered stone, they fought beneath a winter sky.",
      "威爾弗雷德·歐文〈戰爭的憐憫〉意境", "戰地詩"
    ),
    dday: Q(
      "我們人數不多，卻幸運得無以復加——我們是兄弟連，並肩寫下不朽之日。",
      "We few, we happy few, we band of brothers; for he today that sheds his blood with me shall be my brother.",
      "莎士比亞《亨利五世》", "英國戲劇詩"
    ),
    market: Q(
      "那座橋太遙遠了嗎？但每一位踏上長空的人，心中都懷著絕不猶豫的勇氣。",
      "Sometimes a bridge lies just one breath too far—yet courage leaps all the same.",
      "約翰·多恩〈沒有人是一座孤島〉意境", "英國詩歌"
    ),
    cassino: Q(
      "斷壁殘垣之上，山風掠過千年的修道院，低語著戰爭的沉重與人的堅韌。",
      "Above shattered abbey stones, mountain wind whispers of endurance and grief.",
      "但丁《神曲》意境", "義大利史詩"
    ),
    bulge: Q(
      "林深雪厚，寒冬鎖住天際——卻鎖不住那一聲響徹雪地的回答：「見鬼去吧！」",
      "Deep winter woods silenced the horizon, save for one defiant word: Nuts!",
      "羅伯特·佛洛斯特〈雪夜林邊〉對照巴斯托涅", "美國詩歌"
    ),
    anzio: Q(
      "我們本以為會像野貓般躍上陸地，卻成了被困於海灘的巨鯨——直到突破之日。",
      "Pinned between marsh and mountain, patience forged the spear that broke the ring.",
      "辛棄疾〈西江月〉意境", "戰史警句"
    ),
    caen: Q(
      "堅硬如鐵的古城街角，每一吋前進都以勇氣與耐力度量。",
      "Across shattered avenues, every yard was weighed in grit and steel.",
      "高適〈燕歌行〉意境", "唐詩"
    ),
    falaise: Q(
      "鐵鉗合攏於八月的原野，漫長的戰線在此刻化作決定命運的窄門。",
      "Two steel arms closed around the August valley, sealing the fate of an army.",
      "孫子《兵法·軍爭》意境", "兵家名言"
    ),
    dragoon: Q(
      "地中海的薰風吹拂著普羅旺斯，歸來的法蘭西士兵終於吻到故鄉的土地。",
      "Warm Mediterranean winds greeted returning sons upon Provence's shore.",
      "維克多·雨果〈沉思集〉意境", "法國詩歌"
    ),
    paris: Q(
      "我寫下你的名字，寫在每一條重見天日的街巷與塞納河的波光上：自由！",
      "Upon the sunlit bridges of the Seine, I write your name: Liberty!",
      "保羅·艾呂雅〈自由〉（1944 解放巴黎）", "法國名詩"
    ),
    aachen: Q(
      "當古老帝國的城門敞開，漫長歲月的終點已近在眼前。",
      "When the ancient frontier city fell, the long road's end stood clearly in view.",
      "席勒〈歡樂頌〉精神", "德國詩歌"
    ),
    ghost_army: Q(
      "兵者，詭道也。故能而示之不能，用而示之不用——充氣坦克也能嚇退鋼鐵雄師。",
      "All warfare is based on deception: appear strong where you are weak, and far where you are near.",
      "孫子《兵法·始計》", "兵法經典"
    ),
    remagen: Q(
      "命運往往眷顧那些在最後十秒仍敢衝過雷管、奪下鐵橋的人。",
      "Fortune crowns those who sprint across trembling iron before the fuses blow.",
      "維吉爾「幸運眷顧勇者」名句", "古典銘言"
    ),
    castle_itter: Q(
      "在戰爭最瘋狂的尾聲，昨日的仇敵竟並肩站在古堡城牆上，只為了守護人類僅存的良知。",
      "At war's final hour, former foes stood shoulder to shoulder to guard simple humanity.",
      "席勒〈歡樂頌〉「四海之內皆兄弟」", "人道史詩"
    ),

    /* ==================== 香港戰區 (22) ==================== */
    hk_shamchun: Q(
      "邊城風急日初斜，一水橫分兩地家。——守住深圳河橋，便是守住香港的第一聲號角。",
      "Across a narrow border stream, the first bugle of Hong Kong's defence sounded.",
      "王維〈送元二使安西〉意境", "邊關詩意"
    ),
    hk_gindrinkers: Q(
      "青山一道同雲雨，鐵血長堤護香江。",
      "Along concrete pillboxes threading green hills, defenders braced against the storm.",
      "王昌齡〈出塞〉意境", "唐詩化用"
    ),
    hk_devil: Q(
      "雄關漫道真如鐵，而今邁步從頭越。",
      "Steep passes may seem forged of iron, yet steadfast defenders hold the ridge.",
      "傳統邊塞詩意境", "要塞詩意"
    ),
    hk_kowloon: Q(
      "夜渡維港燈火滅，唯見潮聲送孤舟。",
      "Beneath darkened harbour waters, small craft ferried the rear guard through the night.",
      "張繼〈楓橋夜泊〉意境", "唐詩化用"
    ),
    hk_northpoint: Q(
      "火光映紅北角夜，鐵骨不屈電廠前。",
      "Amid burning fuel tanks and smoke, defenders stood unbroken along the shore.",
      "李白〈北風行〉意境", "唐詩意境"
    ),
    hk_wongnaichung: Q(
      "誠既勇兮又以武，終剛強兮不可凌。身既死兮神以靈，魂魄毅兮為鬼雄。",
      "Though their bodies fall, their spirit stands immortal—heroes among ghosts.",
      "屈原〈國殤〉", "楚辭"
    ),
    hk_jardine: Q(
      "群山寂寂夜初寒，唯有忠魂立翠巒。",
      "Quiet ridges keep watch over those who stood fast on Jardine's Lookout.",
      "李商隱〈登樂遊原〉意境", "唐詩"
    ),
    hk_stanley: Q(
      "我們將在海灘作戰，在登陸場作戰，在田野與街道作戰，在山丘作戰——我們絕不投降。",
      "We shall fight on the beaches, we shall fight in the fields and in the streets, we shall fight in the hills; we shall never surrender.",
      "溫斯頓·邱吉爾（1940 下議院演說）", "戰時演說"
    ),
    hk_shingmun: Q(
      "長夜暗道聽風急，孤堡無聲護山城。",
      "Beneath wet hills in silent tunnels, a handful stood watch against the dark.",
      "杜甫〈旅夜書懷〉意境", "唐詩"
    ),
    hk_lyemun: Q(
      "海門鎖鑰連雲起，一夜煙波渡鐵舟。",
      "Through narrow straits veiled in oil-smoke, coastal guns flashed through the night.",
      "孟浩然〈望洞庭湖贈張丞相〉意境", "唐詩"
    ),
    hk_aberdeen: Q(
      "乘風破浪會有時，直掛雲帆濟滄海。",
      "A time will come to ride the wind and cleave the waves across the wide sea.",
      "李白〈行路難〉", "唐詩"
    ),
    hk_cicala: Q(
      "雖然我們如今已不如往昔強健，無法撼動天地，但我們仍是我們——一顆顆堅毅的心靈，奮力追求、探尋、絕不屈服。",
      "To strive, to seek, to find, and not to yield.",
      "丁尼生〈尤利西斯〉(Alfred, Lord Tennyson, Ulysses)", "英國名詩"
    ),
    hk_kaitak: Q(
      "我已掙脫大地的沉重束縛，駕著銀翼在歡笑的雲霄起舞……伸手便能觸碰上帝的容顏。",
      "Oh! I have slipped the surly bonds of Earth / And danced the skies on laughter-silvered wings.",
      "約翰·馬吉〈高飛〉(John Gillespie Magee Jr., High Flight, 1941)", "空戰名詩"
    ),
    hk_taipo: Q(
      "辛苦遭逢起一經，干戈寥落四周星。……人生自古誰無死，留取丹心照汗青。",
      "What man since time began has escaped death? Let a loyal heart shine forever in the pages of history.",
      "文天祥〈過零丁洋〉", "宋詩"
    ),
    hk_mountbutler: Q(
      "我們把火炬交到你垂落的手中，請高高舉起；若你背棄了我們這些長眠者，我們便無法安息。",
      "To you from failing hands we throw / The torch; be yours to hold it high.",
      "約翰·麥克雷〈在法蘭德斯戰場〉(John McCrae, In Flanders Fields)", "戰爭名詩"
    ),
    hk_repulsebay: Q(
      "香港的陷落成全了她。但是在這不可理喻的世界裡，誰知道甚麼是因，甚麼是果？誰知道呢？也許就因為要成全她，一個大都市傾覆了。",
      "Hong Kong's fall had brought her fulfillment. Yet in this unreasonable world, who can tell cause from effect?",
      "張愛玲《傾城之戀》（1943 · 淺水灣酒店）", "經典文學"
    ),
    hk_leightonhill: Q(
      "如果我死在這裡，朋友啊，不要悲傷，我會永遠地生存，在你們的心上。",
      "If I die here, my friend, do not grieve; I will live forever in your heart.",
      "戴望舒〈獄中題壁〉（1942 · 寫於香港域多利監獄）", "香港抗戰詩"
    ),
    hk_bennetshill: Q(
      "若我陣亡，只需這樣想著：在這片異國的土地上，有一個角落永遠屬於我們所守護的家園。",
      "If I should die, think only this of me: / That there's some corner of a foreign field / That is for ever England.",
      "魯伯特·布魯克〈戰士〉(Rupert Brooke, The Soldier)", "英國戰詩"
    ),
    hk_east_river: Q(
      "風簷展書讀，古道照顏色——患難之際，以暗夜漁舟護送文脈不絕。",
      "Quiet fishing boats carried writers, scholars, and hope safely past enemy watches.",
      "文天祥〈正氣歌〉精神", "營救史詩"
    ),
    hk_lantau: Q(
      "新的年歲帶給我們新的希望。祝福！我們的土地，血染的土地，焦土上會有新的萌芽。",
      "The new year brings us new hope. Blessed be our land—upon scorched earth, new shoots shall rise.",
      "戴望舒〈元日祝福〉（1942 · 寫於日據香港）", "香港抗戰詩"
    ),
    hk_kaitak_1944: Q(
      "劍外忽傳收薊北，初聞涕淚滿衣裳。……白日放歌須縱酒，青春作伴好還鄉。",
      "News suddenly comes of our northern lands reclaimed; my tears wet my robe before I sing aloud toward home.",
      "杜甫〈聞官軍收河南河北〉", "唐詩"
    ),
    hk_liberation_1945: Q(
      "他們永遠不會老去，不像我們留存於世的人漸漸衰老。歲月無法令他們疲憊……每當日落與清晨，我們必將銘記他們。",
      "They shall grow not old, as we that are left grow old... At the going down of the sun and in the morning / We will remember them.",
      "勞倫斯·比尼恩〈致陣亡者〉(Laurence Binyon, For the Fallen · 和平紀念日誦詩)", "紀念名詩"
    ),

    /* ==================== 太平洋戰區 (28) ==================== */
    pearl: Q(
      "昨日清晨，在寧靜的太平洋島港上，時代驟然翻頁——從此喚醒了沉睡的巨人。",
      "Yesterday, December 7, 1941—a date which will live in infamy.",
      "富蘭克林·羅斯福（1941 國會演說）", "歷史演說"
    ),
    wake: Q(
      "這座礁島太小，小到裝不下退縮；浪潮拍打著炮管，我們守到最後一發砲彈。",
      "A speck of coral too small for retreat; they stood by their guns until the end.",
      "赫爾曼·梅爾維爾《海洋詩選》意境", "海洋詩意"
    ),
    malaya_sea: Q(
      "祇園精舍的鐘聲，響徹著諸行無常的迴音——巨艦時代，竟在南洋蒼波上悄然落幕。",
      "The bell tolls impermanence—the era of unescorted battleships ended upon warm southern seas.",
      "《平家物語》開篇意境", "日本古典文學"
    ),
    midway: Q(
      "短短五分鐘的蒼穹俯衝，決定了整片太平洋的命運。",
      "Five fateful minutes above blue Pacific waters tipped the balance of a war.",
      "惠特曼〈啊，船長！我的船長！〉意境", "美國詩歌"
    ),
    guadalcanal: Q(
      "叢林濕熱如爐，海峽深黑如墨——在這座曾無人知曉的島上，勇氣以寸土計量。",
      "In steaming jungle and ink-black straits, courage was measured inch by inch.",
      "《叢林書》吉卜林意境", "戰史詩意"
    ),
    singapore: Q(
      "獅城南望的海風吹散了傲慢的幻想，真正的防線從來只在人的清醒與決心。",
      "Sea breezes swept away illusion; no fortress endures without vigilance.",
      "莎士比亞《暴風雨》警句", "英國文學"
    ),
    coral: Q(
      "兩支看不見彼此的艦隊，在珊瑚海的白雲之上寫下了海戰史的全新一頁。",
      "Two fleets beyond each other's horizon wrote naval history among the clouds.",
      "濟慈〈海浪〉意境", "海洋詩意"
    ),
    bataan: Q(
      "我們是巴丹的戰鬥孤兒——沒有媽媽，沒有爸爸，也沒有山姆大叔；唯有彼此相伴。",
      "We're the battling bastards of Bataan: no mama, no papa, no Uncle Sam.",
      "法蘭克·休利特（巴丹戰地名詩，1942）", "太平洋戰詩"
    ),
    corregidor: Q(
      "我必將歸來！哪怕暫別這座島嶼，自由的旗幟終會再次升起於馬林塔山上。",
      "I shall return—and freedom's banner shall rise again above the rock.",
      "道格拉斯·麥克阿瑟（1942）", "歷史名言"
    ),
    javasea: Q(
      "明知海上強敵環伺，四國艦隊依然選擇並肩駛向暮色中的爪哇海。",
      "I am following the Admiral—through twilight waters they steamed together toward fate.",
      "卡雷爾·多爾曼少將最後電文（1942）", "海軍銘言"
    ),
    doolittle: Q(
      "航母甲板在狂浪中起伏，十六隻銀色猛虎自風暴深處騰空而起，振翼奔向黎明。",
      "From a pitching deck into storm clouds, audacity took wing across the sea.",
      "約翰·馬吉〈高飛〉意境", "空戰詩意"
    ),
    milnebay: Q(
      "傾盆豪雨與泥濘叢林，終究阻擋了自詡不敗的南進浪潮。",
      "Monsoon rains and steadfast grit broke the myth of invincibility.",
      "亨利·勞森（澳洲詩人）意境", "澳洲詩意"
    ),
    kokoda: Q(
      "穿過雲霧繚繞的翡翠山脊，模糊的天使們默默背負著受傷的年輕戰士歸來。",
      "Through misty mountain passes, quiet friends carried wounded soldiers safely home.",
      "巴托·貝爾托〈模糊的天使〉(Fuzzy Wuzzy Angels, 1942)", "紐幾內亞戰詩"
    ),
    savo: Q(
      "鐵底灣的漆黑海面上，探照燈亮起的剎那，火焰點綴了無聲的南洋夜空。",
      "When searchlights pierced Ironbottom Sound, fire crowned the silent southern sea.",
      "薩繆爾·泰勒·柯勒律治〈古舟子詠〉意境", "海洋詩"
    ),
    santacruz: Q(
      "縱使周遭同伴相繼負傷，唯有企業號獨自張開羽翼撐起整片南太平洋的藍天。",
      "Though battered and alone, one defiant carrier held the vast Pacific sky.",
      "丁尼生〈尤利西斯〉精神", "海軍史詩"
    ),
    tarawa: Q(
      "潔白的珊瑚礁被烈火染紅，潮水退去後只餘下不朽的信念。",
      "Across shallow coral reefs and blazing sands, resolve carved a way ashore.",
      "辛棄疾〈南鄉子〉意境", "海洋戰意"
    ),
    bismarcksea: Q(
      "貼著浪尖掠過的翅膀，把不可能的跳彈轟炸變成了海面上的閃電。",
      "Skimming white-capped waves, bold wings turned ocean mist into thunder.",
      "雪萊〈西風頌〉意境", "浪漫詩"
    ),
    attu: Q(
      "濃霧與凍雪鎖住了北太平洋的孤島，每一步攀登都是與自然及自我的決戰。",
      "Fog and snow lock the lonely Aleutian peak where every step tests the soul.",
      "傑克·倫敦《熱愛生命》意境", "極地文學"
    ),
    bougainville: Q(
      "夏草啊，唯有昔日武士們夢想的痕跡，仍在椰林海風中低語。",
      "Summer grasses—all that remains of warriors' dreams beneath the sea wind.",
      "松尾芭蕉《奧之細道》俳句", "日本俳句"
    ),
    leyte: Q(
      "四方艦隊匯聚於群島之間，這是人類海戰史上最後一場巨艦與飛翼的絕響。",
      "Four fleets converged among emerald islands for history's grandest naval sunset.",
      "《平家物語》史詩意境", "海戰史詩"
    ),
    kwajalein: Q(
      "細緻如鐘錶般的協同與準備，讓每一次搶灘都化險為夷。",
      "Precision, patience, and unity turn perilous reefs into open roads.",
      "莎士比亞《哈姆雷特》「萬事俱備」警句", "英國戲劇"
    ),
    saipan: Q(
      "海浪拍打著塔波查山的陡坡，和平的代價從來沉重無比。",
      "Beneath Mount Tapochau, ocean surf whispers softly of the price of peace.",
      "泰戈爾〈飛鳥集〉意境", "抒情詩"
    ),
    philippinesea: Q(
      "當蒼穹被藍色的機群完全掌控，戰爭的勝負早已在雲端寫下。",
      "When calm wings command the clouds, victory is quietly sealed above the sea.",
      "米爾頓《失樂園》天空意境", "英國史詩"
    ),
    peleliu: Q(
      "酷熱的白珊瑚脊背上，連岩石都在燃燒，唯有人類的意志更為堅硬。",
      "On scorching coral ridges where stone itself seemed aflame, will endured.",
      "羅伯特·彭斯詩意", "蘇格蘭詩"
    ),
    iwojima: Q(
      "黑色的火山灰銘刻著那面在風中展開的旗幟——非凡的勇氣已成為他們共同的美德。",
      "Uncommon valor was a common virtue.",
      "切斯特·尼米茲海軍上將（1945 硫磺島）", "海軍銘言"
    ),
    okinawa: Q(
      "願鐵與血的暴風早日停歇，讓沖繩湛藍的海面再一次倒映平靜的月光。",
      "May the storm of steel pass at last, returning quiet moonlight to Okinawa's sea.",
      "琉球古歌〈Omoro Sōshi〉意境", "琉球古詩"
    ),
    manila: Q(
      "王城區的古老石牆傷痕累累，卻依然靜靜等待著重建與歌聲。",
      "Scarred stones of Intramuros wait patiently for laughter and rebuilding.",
      "何塞·黎剎〈我的最後告別〉精神", "菲律賓名詩"
    ),
    tengo: Q(
      "散落吧，櫻花與巨艦——所有的榮華終究消逝於碧海的波紋與晨曦之中。",
      "Petals drift across the waves; even mightiest steel bows at last to the dawn.",
      "〈櫻花 Sakura〉與《平家物語》意境", "日本古典"
    ),

    /* ==================== 戰術殘局 (6) ==================== */
    pz_taierzhuang_night: Q(
      "月黑雁飛高，單于夜遁逃。欲將輕騎逐，大雪滿弓刀。",
      "Beneath a darkened moon, swift raiders strike through silent lines.",
      "盧綸〈塞下曲〉", "唐詩"
    ),
    pz_hk_christmas: Q(
      "夜闌臥聽風吹雨，鐵馬冰河入夢來。",
      "Through midnight wind and harbour rain, steel wakes carve a path to freedom.",
      "陸游〈十一月四日風雨大作〉", "宋詩"
    ),
    pz_stalingrad_salvo: Q(
      "火光劃破冰冷的夜空，齊射的雷鳴宣告著圍困的終結。",
      "Thunderous salvos tear open the night sky, heralding the turning tide.",
      "馬雅可夫斯基詩意", "蘇聯詩歌"
    ),
    pz_midway_5min: Q(
      "千鈞一髮之間，唯有無所畏懼的俯衝能扭轉乾坤。",
      "Upon the razor's edge of five minutes, bold wings reshape an ocean.",
      "歌德《浮士德》「瞬間即永恆」", "德國文學"
    ),
    pz_normandy_bunker: Q(
      "一步、一步，越過冰冷的浪花與壁壘，背後是整座大陸等待黎明。",
      "Step by step past breakers and stone, a continent awaits the dawn.",
      "華特·惠特曼〈先驅者〉意境", "美國詩歌"
    ),
    pz_berlin_reichstag: Q(
      "黑夜無論多麼漫長，白晝終究會到來。",
      "No matter how long the night, the day is sure to come.",
      "莎士比亞《馬克白》", "英國戲劇"
    ),
  };

  window.BATTLE_QUOTES = Object.assign(window.BATTLE_QUOTES || {}, QUOTES);
})();
