/* ==========================================================================
 * 烽煙棋局 · 陣營美學主題、史實兵種命名系統 & 二戰名將油畫式頭像／裝備圖庫
 * (Faction Aesthetics, Historical Unit Naming & Oil-Painting Commander Portraits)
 * ========================================================================== */
"use strict";

const HERO_PORTRAITS = {
    "maltby":  "https://upload.wikimedia.org/wikipedia/commons/8/89/ChrisMaltby.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled",
    "lawson":  "https://upload.wikimedia.org/wikipedia/commons/b/b6/Brigadier_John_K._Lawson_%28c.1941%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled",
    "osborn":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/John_Robert_Osborn.png/250px-John_Robert_Osborn.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "chanchak":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Chen_Chak.jpg/250px-Chen_Chak.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "sakai":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Sakai_Takashi.jpg/250px-Sakai_Takashi.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "sano":  "https://upload.wikimedia.org/wikipedia/commons/a/a4/%E4%BD%90%E9%87%8E_%E5%BF%A0%E7%BE%A9.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled",
    "mazhanshan":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Ma_Zhanshan3.jpg/250px-Ma_Zhanshan3.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "caitingkai":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/%E8%94%A1%E5%BB%B7%E9%94%B4%E7%AD%BE%E5%90%8D%E7%85%A7.jpg/250px-%E8%94%A1%E5%BB%B7%E9%94%B4%E7%AD%BE%E5%90%8D%E7%85%A7.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "zhangzhizhong":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Zhang_Zhizhong2.jpg/250px-Zhang_Zhizhong2.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "zhaodengyu":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Zhao_Dengyu.jpg/250px-Zhao_Dengyu.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "songzheyuan":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Song_Zheyuan.jpg/250px-Song_Zheyuan.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "xiejinyuan":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Xie_Jinyuan_Photo.jpg/250px-Xie_Jinyuan_Photo.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "linbiao":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Linbiao2.jpg/250px-Linbiao2.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "nierongzhen":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Marshal_Nie_Rongzhen.jpg/250px-Marshal_Nie_Rongzhen.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "chenxilian":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Chenxillian.jpg/250px-Chenxillian.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "haomengling":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Hao_Mengling_general.jpg/250px-Hao_Mengling_general.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "lizongren":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/%E6%9D%8E%E5%AE%97%E4%BB%81%E6%88%8E%E8%A3%9D%E7%85%A7.jpg/250px-%E6%9D%8E%E5%AE%97%E4%BB%81%E6%88%8E%E8%A3%9D%E7%85%A7.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "xueyue":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/%E8%96%9B%E5%B2%B3.jpg/250px-%E8%96%9B%E5%B2%B3.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "zhanglingfu":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/%E5%BC%B5%E9%9D%88%E7%94%AB%E7%83%88%E5%A3%AB%E9%81%BA%E5%83%8F.png/250px-%E5%BC%B5%E9%9D%88%E7%94%AB%E7%83%88%E5%A3%AB%E9%81%BA%E5%83%8F.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "duyuming":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Du_Yuming2.jpg/250px-Du_Yuming2.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "daianlan":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Dai_Anlan.jpg/250px-Dai_Anlan.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "pengdehuai":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/General_Peng_Dehuai_%28cropped%29.jpg/250px-General_Peng_Dehuai_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "sunliren":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Sun_Li-jen.jpg/250px-Sun_Li-jen.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "fangxianjue":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Fang_Xianjue.jpg/250px-Fang_Xianjue.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "wangyaowu":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Wang_yaowu.jpg/250px-Wang_yaowu.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "slim":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/British_Generals_1939-1945_IND3595.jpg/250px-British_Generals_1939-1945_IND3595.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "honjo":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Shigeru_Honjo%2C_genera%C5%82.jpg/250px-Shigeru_Honjo%2C_genera%C5%82.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "shirakawa":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Japanese_General_Yoshinori_Shirakawa.jpg/250px-Japanese_General_Yoshinori_Shirakawa.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "matsui":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/%E6%9D%BE%E4%BA%95_%E7%9F%B3%E6%A0%B9.jpg/250px-%E6%9D%BE%E4%BA%95_%E7%9F%B3%E6%A0%B9.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "itagaki":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Seishiro_Itagaki_%28cropped%29.jpg/250px-Seishiro_Itagaki_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "isogai":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Lieut._Gen._Rensuke_Isogai.jpg/250px-Lieut._Gen._Rensuke_Isogai.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "anami":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Korechika_Anami.jpg/250px-Korechika_Anami.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "mutaguchi":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Mutaguchi_Renya.jpg/250px-Mutaguchi_Renya.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "sucharski":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Henryk_Sucharski.jpg/250px-Henryk_Sucharski.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "komorowski":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Tadeusz_Bor_Komorowski.jpg/250px-Tadeusz_Bor_Komorowski.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "mannerheim":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Mannerheim1940.jpg/250px-Mannerheim1940.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "ramsay":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Admiral_Sir_Bertram_Ramsay_TR2626.jpg/250px-Admiral_Sir_Bertram_Ramsay_TR2626.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "dowding":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Hugh_Dowding.jpg/250px-Hugh_Dowding.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "cunningham":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Andrew_Cunningham_1947.jpg/250px-Andrew_Cunningham_1947.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "montgomery":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/General_Sir_Bernard_Montgomery_in_England%2C_1943_TR1036_%28cropped%29.jpg/250px-General_Sir_Bernard_Montgomery_in_England%2C_1943_TR1036_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "oconnor":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/RichardO%27Connor.jpg/250px-RichardO%27Connor.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "leclerc":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Leclerc-casque.jpg/250px-Leclerc-casque.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "maczek":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Stanislaw_Maczek_2.jpg/250px-Stanislaw_Maczek_2.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "eisenhower":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Dwight_D._Eisenhower%2C_official_photo_portrait%2C_May_29%2C_1959.jpg/250px-Dwight_D._Eisenhower%2C_official_photo_portrait%2C_May_29%2C_1959.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "patton":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/General_George_Patton_by_Robert_F._Cranston%2C_Lee_Elkins%2C_and_Harry_Warnecke%2C_1945%2C_color_carbro_print%2C_from_the_National_Portrait_Gallery_-_NPG-NPG_95_404Patton-000002.jpg/250px-thumbnail.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "bradley":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/General_of_the_Army_Omar_Bradley.jpg/250px-General_of_the_Army_Omar_Bradley.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "mcauliffe":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/GEN_Anthony_C._McAuliffe.jpg/250px-GEN_Anthony_C._McAuliffe.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "guderian":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Heinz_Guderian_portrait_%28cropped%29.jpg/250px-Heinz_Guderian_portrait_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "rommel":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Erwin-Rommel-1941.jpg/250px-Erwin-Rommel-1941.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "manstein":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Bundesarchiv_Bild_183-H01757%2C_Erich_von_Manstein.jpg/250px-Bundesarchiv_Bild_183-H01757%2C_Erich_von_Manstein.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "model":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Walther_Model_on_the_front_%28b%29_%28cropped%29.jpg/250px-Walther_Model_on_the_front_%28b%29_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "student":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Bundesarchiv_Bild_146-1979-128-26%2C_Bernhard-Hermann_Ramcke%2C_Kurt_Student_crop.jpg/250px-Bundesarchiv_Bild_146-1979-128-26%2C_Bernhard-Hermann_Ramcke%2C_Kurt_Student_crop.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "doenitz":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Bundesarchiv_Bild_146-1976-127-06A%2C_Karl_D%C3%B6nitz_%28cropped%29%283%29_%28cropped%29.jpg/250px-Bundesarchiv_Bild_146-1976-127-06A%2C_Karl_D%C3%B6nitz_%28cropped%29%283%29_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "zhukov":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/%D0%93%D0%B5%D0%BE%D1%80%D0%B3%D0%B8%D0%B9_%D0%9A%D0%BE%D0%BD%D1%81%D1%82%D0%B0%D0%BD%D1%82%D0%B8%D0%BD%D0%BE%D0%B2%D0%B8%D1%87_%D0%96%D1%83%D0%BA%D0%BE%D0%B2_%D0%B2_%D0%B2%D0%BE%D0%B5%D0%BD%D0%BD%D0%BE%D0%B9_%D1%84%D0%BE%D1%80%D0%BC%D0%B5_%28cropped%29.jpg/250px-%D0%93%D0%B5%D0%BE%D1%80%D0%B3%D0%B8%D0%B9_%D0%9A%D0%BE%D0%BD%D1%81%D1%82%D0%B0%D0%BD%D1%82%D0%B8%D0%BD%D0%BE%D0%B2%D0%B8%D1%87_%D0%96%D1%83%D0%BA%D0%BE%D0%B2_%D0%B2_%D0%B2%D0%BE%D0%B5%D0%BD%D0%BD%D0%BE%D0%B9_%D1%84%D0%BE%D1%80%D0%BC%D0%B5_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "chuikov":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Vasily_Ivanovich_Chuikov.jpg/250px-Vasily_Ivanovich_Chuikov.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "rokossovsky":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/%D0%9C%D0%B0%D1%80%D1%88%D0%B0%D0%BB_%D0%A1%D0%BE%D0%B2%D0%B5%D1%82%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%A1%D0%BE%D1%8E%D0%B7%D0%B0_%D0%B4%D0%B2%D0%B0%D0%B6%D0%B4%D1%8B_%D0%93%D0%B5%D1%80%D0%BE%D0%B9_%D0%A1%D0%BE%D0%B2%D0%B5%D1%82%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%A1%D0%BE%D1%8E%D0%B7%D0%B0_%D0%9A%D0%BE%D0%BD%D1%81%D1%82%D0%B0%D0%BD%D1%82%D0%B8%D0%BD_%D0%9A%D0%BE%D0%BD%D1%81%D1%82%D0%B0%D0%BD%D1%82%D0%B8%D0%BD%D0%BE%D0%B2%D0%B8%D1%87_%D0%A0%D0%BE%D0%BA%D0%BE%D1%81%D1%81%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_%28cropped%29.jpg/250px-thumbnail.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "konev":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Ivan_Stepanovich_Konev_%28cropped%29.jpg/250px-Ivan_Stepanovich_Konev_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "vasilevsky":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Aleksandr_Vasilevsky_4.jpg/250px-Aleksandr_Vasilevsky_4.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "malinovsky":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Rodion_Malinovsky_1_%28cropped%29%282%29.jpg/250px-Rodion_Malinovsky_1_%28cropped%29%282%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "paulus":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Friedrich_Paulus.jpg/250px-Friedrich_Paulus.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "nimitz":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Chester_Nimitz_as_CNO_%28cropped%29.jpg/250px-Chester_Nimitz_as_CNO_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "spruance":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Ray_Spruance.jpg/250px-Ray_Spruance.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "halsey":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/W_Halsey.jpg/250px-W_Halsey.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "fletcher":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Frank_Jack_Fletcher-g14193.jpg/250px-Frank_Jack_Fletcher-g14193.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "lee":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Willis_A._Lee%3Bh95009.jpg/250px-Willis_A._Lee%3Bh95009.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "macarthur":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/MacArthur_Manila_%28cropped2%29%28b%29.jpg/250px-MacArthur_Manila_%28cropped2%29%28b%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "vandegrift":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/General_AAVandegrift_-_in_dress_uniform_-_with_medal_of_honor_ribbon.jpg/250px-General_AAVandegrift_-_in_dress_uniform_-_with_medal_of_honor_ribbon.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "holland_smith":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Holland_Smith.jpg/250px-Holland_Smith.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "buckner":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/General_Simon_B._Buckner%2C_Jr.jpg/250px-General_Simon_B._Buckner%2C_Jr.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "yamamoto":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Portrait_of_Yamamoto_Isoroku_%28cropped%29.jpg/250px-Portrait_of_Yamamoto_Isoroku_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "yamashita":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Yamashita_Tomoyuki.jpg/250px-Yamashita_Tomoyuki.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "kurita":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Takeo_Kurita.jpg/250px-Takeo_Kurita.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "kuribayashi":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Tadamichi_Kuribayashi_%28cropped%29.jpg/250px-Tadamichi_Kuribayashi_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "zhangzizhong":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Chang_Tzu-Chung.jpg/250px-Chang_Tzu-Chung.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "baichongxi":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Minister1.jpg/250px-Minister1.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "tangenbo":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Tang_Enboi.jpg/250px-Tang_Enboi.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "zuoquan":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Zuo_Quan.jpg/250px-Zuo_Quan.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "chennault":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Claire_L._Chennault.jpg/250px-Claire_L._Chennault.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "stilwell":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Stilwell001.jpg/250px-Stilwell001.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "hulian":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Hu_Lien.jpg/250px-Hu_Lien.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "vatutin":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Nikolai_Vatutin_3.jpg/250px-Nikolai_Vatutin_3.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "timoshenko":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Semyon_Timoshenko_%28cropped%29.jpg/250px-Semyon_Timoshenko_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "govorov":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Leonid_Govorov_1.jpg/250px-Leonid_Govorov_1.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "bagramyan":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/%D0%91%D0%B0%D0%B3%D1%80%D0%B0%D0%BC%D1%8F%D0%BD_%D0%98%D0%B2%D0%B0%D0%BD_%D0%A5%D1%80%D0%B8%D1%81%D1%82%D0%BE%D1%84%D0%BE%D1%80%D0%BE%D0%B2%D0%B8%D1%87.jpg/250px-%D0%91%D0%B0%D0%B3%D1%80%D0%B0%D0%BC%D1%8F%D0%BD_%D0%98%D0%B2%D0%B0%D0%BD_%D0%A5%D1%80%D0%B8%D1%81%D1%82%D0%BE%D1%84%D0%BE%D1%80%D0%BE%D0%B2%D0%B8%D1%87.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "rundstedt":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Bundesarchiv_Bild_183-S37772%2C_Gerd_v._Rundstedt_%28cropped%29.jpg/250px-Bundesarchiv_Bild_183-S37772%2C_Gerd_v._Rundstedt_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "kesselring":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Bundesarchiv_Bild_183-R93434%2C_Albert_Kesselring_%28cropped%29%282%29%28b%29.jpg/250px-Bundesarchiv_Bild_183-R93434%2C_Albert_Kesselring_%28cropped%29%282%29%28b%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "hoth":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Hermann_Hoth%2C_defendant_in_High_Command_Trial.jpg/250px-Hermann_Hoth%2C_defendant_in_High_Command_Trial.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "luetjens":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Bundesarchiv_Bild_146-2003-0027%2C_G%C3%BCnter_L%C3%BCtjens.jpg/250px-Bundesarchiv_Bild_146-2003-0027%2C_G%C3%BCnter_L%C3%BCtjens.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "nagumo":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Chuichi_Nagumo.jpg/250px-Chuichi_Nagumo.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "ozawa":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Jisabur%C5%8D_Ozawa_as_vice_admiral.jpg/250px-Jisabur%C5%8D_Ozawa_as_vice_admiral.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "ushijima":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Mitsuru_Ushijima.jpg/250px-Mitsuru_Ushijima.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "mikawa":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/Gunichi_Mikawa.jpg/250px-Gunichi_Mikawa.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "homma":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Portrait_of_General_Masaharu_Homma%2C_1943_%28cropped%29.jpg/250px-Portrait_of_General_Masaharu_Homma%2C_1943_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "puller":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Chesty-puller.jpg/250px-Chesty-puller.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "kinkaid":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Thomas_C._Kinkaid.jpg/250px-Thomas_C._Kinkaid.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "wangyizhe":  "https://upload.wikimedia.org/wikipedia/commons/9/98/Wang_Yizhe.jpg?utm_source=zh.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled",
    "jixingwen":  "https://upload.wikimedia.org/wikipedia/commons/1/17/Chi_HsingWen.jpg?utm_source=zh.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled",
    "yangruifu":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/%E6%A5%8A%E7%91%9E%E7%AC%A6.jpg/330px-%E6%A5%8A%E7%91%9E%E7%AC%A6.jpg?utm_source=zh.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "chifengcheng":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/Sun_Lianzhong2.jpg/330px-Sun_Lianzhong2.jpg?utm_source=zh.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "yuchengwan":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Li_Mi_and_Yu_Chengwan.jpg/330px-Li_Mi_and_Yu_Chengwan.jpg?utm_source=zh.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "heshaozhou":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Li_Mi1.jpg/330px-Li_Mi1.jpg?utm_source=zh.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "matsuura":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/%E6%9D%BE%E6%B5%A6%E6%B7%B3%E5%85%AD%E9%83%8E.jpg/330px-%E6%9D%BE%E6%B5%A6%E6%B7%B3%E5%85%AD%E9%83%8E.jpg?utm_source=zh.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "shoji":  "https://upload.wikimedia.org/wikipedia/commons/e/e6/%E6%9D%B1%E6%B5%B7%E6%9E%97%E4%BF%8A%E6%88%90.jpg?utm_source=zh.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled",
    "wainwright":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Jonathan_M._Wainwright_%28cropped%29.jpg/330px-Jonathan_M._Wainwright_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "gavrilov":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Photo_of_Ivan_Panfilov.jpg/330px-Photo_of_Ivan_Panfilov.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "guiyongqing":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Sun_Yuanliang%EF%BC%88%E5%AD%AB%E5%85%83%E8%89%AF%EF%BC%89.jpg/330px-Sun_Yuanliang%EF%BC%88%E5%AD%AB%E5%85%83%E8%89%AF%EF%BC%89.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "wallis":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Battle_of_HK_03.jpg/330px-Battle_of_HK_03.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "rose":  "https://upload.wikimedia.org/wikipedia/commons/9/9a/Royal_Hong_Kong_Regiment.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled",
    "jones":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Royal_Rifles_of_Canada.jpg/330px-Royal_Rifles_of_Canada.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail"
}
;

const UNIT_PHOTOS = {
    "commando":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/The_Commando_Memorial_%287%29.jpg/330px-The_Commando_Memorial_%287%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "fighter":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Spitfire_-_Season_Premiere_Airshow_2018_%28cropped%29.jpg/330px-Spitfire_-_Season_Premiere_Airshow_2018_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "bomber":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/B17_-_Chino_Airshow_2014_%28framed%29.jpg/330px-B17_-_Chino_Airshow_2014_%28framed%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "tank":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/M4_Sherman_tank_-_Flickr_-_Joost_J._Bakker_IJmuiden.jpg/330px-M4_Sherman_tank_-_Flickr_-_Joost_J._Bakker_IJmuiden.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "sub":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/U995_2004_1_b.jpg/330px-U995_2004_1_b.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "destroyer":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/USS_Erben_%28DD-631%29_underway_the_1950s.jpg/330px-USS_Erben_%28DD-631%29_underway_the_1950s.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "battleship":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/BB61_USS_Iowa_BB61_broadside_USN.jpg/330px-BB61_USS_Iowa_BB61_broadside_USN.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "carrier":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/USS_Philippine_Sea_%28CVA-47%29_underway_at_sea_on_9_July_1955_%2880-G-K-18429%29.jpg/330px-USS_Philippine_Sea_%28CVA-47%29_underway_at_sea_on_9_July_1955_%2880-G-K-18429%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "flagship":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/King_George_V_class_battleship_1945.jpg/330px-King_George_V_class_battleship_1945.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "transport":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Jeremiah_O.Brien_2022-c.jpg/330px-Jeremiah_O.Brien_2022-c.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "hq":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/SHAEF_Shoulder_Patch.svg/330px-SHAEF_Shoulder_Patch.svg.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "artillery":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/25_Pounder_Gun.JPG/330px-25_Pounder_Gun.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "td":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Aberdean_proving_grounds_036.JPG/330px-Aberdean_proving_grounds_036.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "engineer":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Royal_Engineers_Preparing_Site_for_Bridge_Buidling_in_Afghanistan_MOD_45153761.jpg/330px-Royal_Engineers_Preparing_Site_for_Bridge_Buidling_in_Afghanistan_MOD_45153761.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "kamikaze":  "https://upload.wikimedia.org/wikipedia/commons/6/63/Kamikaze_WW2_USN.gif?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled",
    "cruiser":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/USS_Bremerton_%28CA-130%29_off_San_Francisco_in_1955.JPG/330px-USS_Bremerton_%28CA-130%29_off_San_Francisco_in_1955.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "mortar":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/M2-Mortar.jpg/330px-M2-Mortar.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "mtb":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/MTB_102_%28Motor_Torpedo_Boat%29.png/330px-MTB_102_%28Motor_Torpedo_Boat%29.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "katyusha":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Katyusha_Rocket_Launcher_-_Artillery_Museum_-_St._Petersburg_-_Russia.jpg/330px-Katyusha_Rocket_Launcher_-_Artillery_Museum_-_St._Petersburg_-_Russia.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "armoredtrain":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Pancierovy_vlak-Zvolen.jpg/330px-Pancierovy_vlak-Zvolen.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "tank_germany":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Bundesarchiv_Bild_101I-299-1805-16%2C_Nordfrankreich%2C_Panzer_VI_%28Tiger_I%29.2.jpg/330px-Bundesarchiv_Bild_101I-299-1805-16%2C_Nordfrankreich%2C_Panzer_VI_%28Tiger_I%29.2.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "tank_ussr":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Tank_T-34.JPG/330px-Tank_T-34.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "tank_japan":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Type_97_Chi-Ha_in_the_Great_Patriotic_War_Museum_5-jun-2014.jpg/330px-Type_97_Chi-Ha_in_the_Great_Patriotic_War_Museum_5-jun-2014.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "tank_uk":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Tanks_and_Afvs_of_the_British_Army_1939-45_KID1265.jpg/330px-Tanks_and_Afvs_of_the_British_Army_1939-45_KID1265.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "fighter_germany":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Bundesarchiv_Bild_101I-662-6659-37%2C_Flugzeug_Messerschmitt_Me_109.jpg/330px-Bundesarchiv_Bild_101I-662-6659-37%2C_Flugzeug_Messerschmitt_Me_109.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "fighter_japan":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/A6M3_Zero_N712Z_1.jpg/330px-A6M3_Zero_N712Z_1.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "fighter_ussr":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Yakolev_Yak-3_%28115450123%29_%2825073819848%29.jpg/330px-Yakolev_Yak-3_%28115450123%29_%2825073819848%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "fighter_us":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/P-51-361.jpg/330px-P-51-361.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "bomber_germany":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Junkers_Ju_87Ds_in_flight_Oct_1943.jpg/330px-Junkers_Ju_87Ds_in_flight_Oct_1943.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "battleship_japan":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Japanese_battleship_Yamato_running_trials_off_Bungo_Strait%2C_20_October_1941.jpg/330px-Japanese_battleship_Yamato_running_trials_off_Bungo_Strait%2C_20_October_1941.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail",
    "battleship_germany":  "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Bundesarchiv_Bild_193-04-1-26%2C_Schlachtschiff_Bismarck.jpg/330px-Bundesarchiv_Bild_193-04-1-26%2C_Schlachtschiff_Bismarck.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail"
}
;

const FACTION_THEMES = {
  us: {
    id: "us",
    name: "美利堅合眾國武裝部隊",
    hqTitle: "SHAEF · US WAR DEPARTMENT",
    emblem: "★",
    stamp: "TOP SECRET · US ARMY",
    cssClass: "faction-us",
    accent: "#d6b054",
    accent2: "#7aa7cc",
    bgTint: "#162016",
    oilGlaze: "rgba(186, 148, 72, 0.24)",
    frameGold: "#c9a24b",
  },
  uk: {
    id: "uk",
    name: "大英帝國與大英國協聯軍",
    hqTitle: "WHITEHALL · CABINET WAR ROOMS",
    emblem: "♛",
    stamp: "MOST SECRET · WAR OFFICE",
    cssClass: "faction-uk",
    accent: "#deb964",
    accent2: "#6b9ec4",
    bgTint: "#14221a",
    oilGlaze: "rgba(196, 152, 74, 0.26)",
    frameGold: "#d4ac54",
  },
  hk: {
    id: "hk",
    name: "1941 駐港英聯邦與香港防衛軍",
    hqTitle: "FORTRESS HONG KONG HQ · DEC 1941",
    emblem: "⚜",
    stamp: "FORTRESS COMMAND · HONG KONG",
    cssClass: "faction-hk",
    accent: "#e2ab58",
    accent2: "#d1564a",
    bgTint: "#241914",
    oilGlaze: "rgba(204, 136, 62, 0.26)",
    frameGold: "#d69c4a",
  },
  ussr: {
    id: "ussr",
    name: "蘇維埃社會主義共和國聯盟紅軍",
    hqTitle: "СТАВКА · KREMLIN SUPREME HQ",
    emblem: "☭",
    stamp: "СОВЕРШЕННО СЕКРЕТНО · STAVKA",
    cssClass: "faction-ussr",
    accent: "#e85442",
    accent2: "#f0c258",
    bgTint: "#261011",
    oilGlaze: "rgba(198, 68, 48, 0.24)",
    frameGold: "#d99d44",
  },
  china: {
    id: "china",
    name: "中華民國國民革命軍",
    hqTitle: "國民政府軍事委員會 · 重慶戰區司令部",
    emblem: "☀",
    stamp: "軍委會極機密 · 抗戰最高統帥部",
    cssClass: "faction-china",
    accent: "#78b4e6",
    accent2: "#e4c474",
    bgTint: "#111b2a",
    oilGlaze: "rgba(116, 152, 186, 0.22)",
    frameGold: "#c8a962",
  },
  germany: {
    id: "germany",
    name: "德國國防軍 (Wehrmacht)",
    hqTitle: "OKW · OBERKOMMANDO DER WEHRMACHT",
    emblem: "✠",
    stamp: "GEHEIME KOMMANDOSACHE · OKW",
    cssClass: "faction-germany",
    accent: "#c4cdd4",
    accent2: "#c9423a",
    bgTint: "#171a1e",
    oilGlaze: "rgba(130, 142, 150, 0.22)",
    frameGold: "#9aa4ad",
  },
  japan: {
    id: "japan",
    name: "大日本帝國陸海軍",
    hqTitle: "大本營 · IMPERIAL GENERAL HQ",
    emblem: "◎",
    stamp: "軍事極秘 · 大本營作戰室",
    cssClass: "faction-japan",
    accent: "#e35444",
    accent2: "#e8d29c",
    bgTint: "#1c1213",
    oilGlaze: "rgba(196, 86, 60, 0.24)",
    frameGold: "#c9a05c",
  },
};

const FACTION_UNIT_NAMES = {
  us: {
    infantry: "美軍步兵師 (GI)", commando: "101 空降遊騎兵", fighter: "P-51 野馬戰鬥機",
    bomber: "B-17 空中堡壘", tank: "M4 雪曼裝甲連", sub: "貓鯊級潛艦",
    destroyer: "佛萊契級驅逐艦", battleship: "愛荷華級戰列艦", carrier: "艾塞克斯級航母",
    flagship: "太平洋艦隊旗艦", transport: "自由輪登陸船團", hq: "盟軍戰區總司令部",
    artillery: "M2A1 105榴彈炮", td: "M10 狼獾驅逐戰車", engineer: "美軍戰鬥工兵營",
    cruiser: "巴爾的摩級重巡", partisan: "敵後盟軍聯絡隊", mortar: "81mm 迫擊炮排",
    mtb: "PT-109 魚雷快艇", katyusha: "管風琴火箭戰車", armoredtrain: "盟軍裝甲列車",
  },
  uk: {
    infantry: "皇家步兵團 (Tommy)", commando: "皇家特種突擊隊", fighter: "噴火式戰鬥機",
    bomber: "蘭開斯特重轟炸機", tank: "丘吉爾步兵坦克", sub: "T級皇家潛艦",
    destroyer: "部族級驅逐艦", battleship: "喬治五世級戰列艦", carrier: "光輝級裝甲航母",
    flagship: "皇家海軍旗艦", transport: "大西洋護航船團", hq: "英軍戰地司令部",
    artillery: "25磅皇家野戰炮", td: "螢火蟲反戰車連", engineer: "皇家工兵團 (RE)",
    cruiser: "郡級重巡洋艦", partisan: "SOE 特戰游擊隊", mortar: "3吋皇家迫擊炮",
    mtb: "皇家魚雷快艇", katyusha: "床墊式火箭炮", armoredtrain: "皇家裝甲列車",
  },
  hk: {
    infantry: "駐港溫尼伯／義勇步兵", commando: "香港義勇防衛突擊連", fighter: "啟德皇家空軍戰機",
    bomber: "威爾第魚雷轟炸機", tank: "駐港裝甲偵察車連", sub: "遠東皇家潛艦",
    destroyer: "色雷斯人號驅逐艦", battleship: "遠東艦隊主力艦", carrier: "遠東航空母艦",
    flagship: "維港皇家旗艦", transport: "維港補給渡輪", hq: "駐港英軍總司令部",
    artillery: "赤柱 9.2吋要塞炮", td: "要塞反戰車炮排", engineer: "皇家工兵築城連",
    cruiser: "遠東巡洋艦", partisan: "東江縱隊港九大隊", mortar: "山脊迫擊炮陣地",
    mtb: "皇家第2魚雷快艇", katyusha: "要塞火箭防空排", armoredtrain: "九廣鐵路裝甲車",
  },
  ussr: {
    infantry: "近衛紅軍步兵師", commando: "紅軍近衛突擊營", fighter: "Yak-3 紅星殲擊機",
    bomber: "IL-2 暴風雪強擊機", tank: "T-34/85 近衛戰車", sub: "S級紅海軍潛艦",
    destroyer: "憤怒級驅逐艦", battleship: "甘古特級戰列艦", carrier: "紅海軍航空母艦",
    flagship: "紅海軍旗艦", transport: "伏爾加渡河船隊", hq: "方面軍司令部",
    artillery: "ZIS-3 斯大林之錘", td: "SU-100 殲擊戰車", engineer: "紅軍突擊工兵營",
    cruiser: "基洛夫級巡洋艦", partisan: "白俄羅斯游擊縱隊", mortar: "120mm 重迫擊炮",
    mtb: "G-5 魚雷快艇", katyusha: "BM-13 喀秋莎火箭炮", armoredtrain: "紅軍鐵甲列車",
  },
  china: {
    infantry: "國民革命軍步兵連", commando: "抗戰大刀敢死隊", fighter: "飛虎隊 P-40 戰鷹",
    bomber: "空軍 B-25 轟炸機", tank: "駐印軍雪曼戰車營", sub: "盟軍協防潛艦",
    destroyer: "江防炮艦", battleship: "盟軍支援主力艦", carrier: "盟軍支援航母",
    flagship: "江防艦隊旗艦", transport: "滇緬補給車船隊", hq: "抗戰戰區長官部",
    artillery: "150mm 德製重榴炮", td: "戰防炮反戰車連", engineer: "國軍工兵團",
    cruiser: "寧海級巡洋艦", partisan: "敵後抗日游擊縱隊", mortar: "82mm 國造迫擊炮",
    mtb: "江防魚雷快艇", katyusha: "火箭支援連", armoredtrain: "平漢鐵路裝甲列車",
  },
  germany: {
    infantry: "裝甲擲彈兵 (Grenadier)", commando: "勃蘭登堡特戰隊", fighter: "Bf 109 / Fw 190 戰機",
    bomber: "Ju 87 斯圖卡轟炸機", tank: "虎式重裝甲營 (Tiger)", sub: "U-Boot 狼群潛艇",
    destroyer: "Z型驅逐艦", battleship: "俾斯麥級戰列艦", carrier: "齊柏林伯爵號航母",
    flagship: "公海艦隊旗艦", transport: "萊茵登陸駁船", hq: "國防軍集團軍司令部",
    artillery: "88mm 高平兩用重炮", td: "獵豹驅逐戰車", engineer: "國防軍突擊工兵",
    cruiser: "歐根親王級重巡", partisan: "德軍敵後滲透隊", mortar: "8cm 迫擊炮班",
    mtb: "S-Boot 魚雷快艇", katyusha: "六管煙霧火箭炮", armoredtrain: "國防軍裝甲列車",
  },
  japan: {
    infantry: "帝國陸軍步兵聯隊", commando: "海軍特別陸戰隊", fighter: "零式艦上戰鬥機",
    bomber: "一式陸上攻擊機", tank: "九七式中戰車聯隊", sub: "伊號巡潛型潛艇",
    destroyer: "陽炎級驅逐艦", battleship: "大和級超級戰列艦", carrier: "赤城／翔鶴機動航母",
    flagship: "聯合艦隊旗艦", transport: "大發登陸艇船團", hq: "派遣軍方面司令部",
    artillery: "九六式 15cm 榴彈炮", td: "三式炮戰車", engineer: "帝國陸軍工兵聯隊",
    cruiser: "高雄級重巡洋艦", partisan: "挺進奇襲分隊", mortar: "九七式曲射步兵炮",
    mtb: "震洋／魚雷快艇", katyusha: "噴進炮火箭隊", armoredtrain: "滿鐵裝甲列車",
    kamikaze: "神風特別攻擊隊",
  },
};

function detectFactionKey(flag, bid, side) {
  const f = flag || "";
  if (side === "player" && bid && bid.startsWith("hk_")) return "hk";
  if (f.includes("🇭🇰")) return "hk";
  if (f.includes("☭")) return "ussr";
  if (f.includes("🇨🇳")) return "china";
  if (f.includes("🇩🇪") || f.includes("⚡") || f.includes("🇮🇹")) return "germany";
  if (f.includes("🇯🇵")) return "japan";
  if (f.includes("🇺🇸")) return "us";
  if (f.includes("🇬🇧") || f.includes("🇨🇦") || f.includes("🇦🇺") || f.includes("🇵🇱") || f.includes("🇫🇷") || f.includes("🇫🇮") || f.includes("🇳🇱")) return "uk";
  return side === "ai" ? "germany" : "us";
}

function getFactionTheme(key) {
  return FACTION_THEMES[key] || FACTION_THEMES.us;
}

function getFactionUnitName(type, factionKey) {
  const tbl = FACTION_UNIT_NAMES[factionKey];
  if (tbl && tbl[type]) return tbl[type];
  if (typeof PIECE_DEFS !== "undefined" && PIECE_DEFS[type]) return PIECE_DEFS[type].name;
  return type;
}

function getUnitPhotoUrl(type, factionKey) {
  if (factionKey && UNIT_PHOTOS[type + "_" + factionKey]) return UNIT_PHOTOS[type + "_" + factionKey];
  return UNIT_PHOTOS[type] || "";
}

function getHeroPortraitUrl(heroId) {
  return HERO_PORTRAITS[heroId] || "";
}

function heroFactionKey(hero) {
  if (!hero) return "uk";
  if (hero.faction === "axis_de") return "germany";
  if (hero.faction === "axis_jp") return "japan";
  if (hero.faction === "ussr") return "ussr";
  if (hero.faction === "china") return "china";
  if (hero.faction === "hk") return "hk";
  if (hero.faction === "us") return "us";
  return "uk";
}

/* Hand-painted style oil bust SVG fallback (only used if a commander has no surviving photo or is offline) */
function oilBustFallbackSVG(hero, th) {
  const initials = hero && hero.short ? hero.short.slice(0, 2) : "將";
  return <svg viewBox="0 0 80 96" class="oil-bust-svg" aria-hidden="true">
    <defs>
      <radialGradient id="obg_" cx="42%" cy="32%" r="72%">
        <stop offset="0%" stop-color="" stop-opacity="0.34"/>
        <stop offset="55%" stop-color=""/>
        <stop offset="100%" stop-color="#0a0807"/>
      </radialGradient>
    </defs>
    <rect width="80" height="96" fill="url(#obg_)"/>
    <path d="M12,96 C14,72 24,64 40,64 C56,64 66,72 68,96 Z" fill="#2b261e" stroke="" stroke-width="1.2"/>
    <path d="M28,66 L40,84 L52,66" fill="none" stroke="" stroke-width="1.5"/>
    <rect x="20" y="72" width="11" height="4" rx="1" fill="" opacity="0.85"/>
    <rect x="49" y="72" width="11" height="4" rx="1" fill="" opacity="0.85"/>
    <ellipse cx="40" cy="40" rx="14" ry="17" fill="#463a2c" stroke="#7a6448" stroke-width="0.9"/>
    <path d="M23,31 C25,20 55,20 57,31 L59,34 L21,34 Z" fill="#2a2820" stroke="" stroke-width="1"/>
    <circle cx="40" cy="27" r="2.6" fill=""/>
    <text x="40" y="91" text-anchor="middle" fill="" font-size="10" font-weight="700" font-family="Georgia,serif"></text>
  </svg>;
}

/* Museum-grade Oil-Painting Commander Portrait Renderer */
function renderHeroPortraitHTML(hero, sizePx) {
  const w = sizePx || 60;
  const h = Math.round(w * 1.18);
  const url = hero && hero.id ? getHeroPortraitUrl(hero.id) : "";
  const fKey = heroFactionKey(hero);
  const th = getFactionTheme(fKey);
  const fbSvg = oilBustFallbackSVG(hero, th);

  if (url) {
    return <div class="oil-portrait-frame" style="width:px;height:px;--frame-col:;--oil-glaze:" title="">
      <div class="oil-portrait-inner">
        <img class="oil-portrait-img" src="" alt="" loading="lazy" referrerpolicy="no-referrer"
          onerror="this.style.display='none';this.nextElementSibling.style.display='block'"/>
        <div class="oil-portrait-fb" style="display:none"></div>
        <div class="oil-glaze-layer"></div>
        <div class="oil-canvas-weave"></div>
      </div>
      <span class="oil-emblem-pip" style="color:"></span>
    </div>;
  }
  return <div class="oil-portrait-frame" style="width:px;height:px;--frame-col:;--oil-glaze:" title="">
    <div class="oil-portrait-inner">
      <div class="oil-portrait-fb" style="display:block"></div>
      <div class="oil-glaze-layer"></div>
      <div class="oil-canvas-weave"></div>
    </div>
    <span class="oil-emblem-pip" style="color:"></span>
  </div>;
}

function renderUnitPhotoHTML(type, factionKey, heightPx) {
  const h = heightPx || 74;
  const url = getUnitPhotoUrl(type, factionKey);
  if (!url) return "";
  return <div class="unit-archival-photo" style="height:px">
    <img src="" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.style.display='none'"/>
    <div class="unit-photo-grain"></div>
  </div>;
}
