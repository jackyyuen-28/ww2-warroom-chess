/* ==========================================================================
 * 烽煙棋局 · 特色戰役擴充、戰場專屬機制 (Gimmicks) 與史實中盤轉折事件 (Twists)
 * - 新增 6 場最具特色與歷史代表性的二戰戰役（總計 126 場史實戰役 + 6 場殘局 = 132 關）
 *   1. castle_itter  (1945) 伊特爾堡戰役 — 美軍＋國防軍＋法國名人並肩抗擊黨衛軍！
 *   2. tengo         (1945) 天一號作戰 — 美軍艦載機圍獵超弩級戰列艦「大和號」
 *   3. dambusters    (1943) 懲戒行動 — 皇家空軍彈跳炸彈奇襲魯爾水壩
 *   4. ortona        (1943) 奧爾托納巷戰 — 「小史達林格勒」破牆巷戰 (Mouse-Holing)
 *   5. ghost_army    (1944) 幽靈軍團欺敵戰 — 充氣假坦克誘敵與側翼砲火反殺
 *   6. tali_ihantala (1944) 塔利-伊漢塔拉會戰 — 北歐史上最大會戰與芬蘭砲兵三角定位
 * - 為全 126 場戰役掛載 8 種史實專屬戰場機制 (Gimmick)，降低重複疲勞感
 * - 為 16 場經典戰役加入中盤史實轉折事件 (Mid-Battle Historical Twists)
 * - 絕不改動 map-renderer.js
 * ========================================================================== */
"use strict";

(function() {
  if (typeof BATTLES === "undefined") return;

  /* ========================================================================
   * 1. 8 Signature Battlefield Gimmicks (Bilingual ZH / EN)
   * ======================================================================== */
  window.GIMMICK_DEFS = {
    mousehole: {
      id: "mousehole", icon: "🧱",
      nameZh: "破牆巷戰", nameEn: "Urban Mouse-Holing",
      descZh: "步兵與戰鬥工兵可斜向穿牆突入相鄰的房屋(h)／廢墟(u)／城鎮(c)，繞後伏擊敵軍裝甲！",
      descEn: "Infantry & Engineers can move 1 tile diagonally into adjacent urban tiles (h/u/c) to ambush armor.",
    },
    tidal_ice: {
      id: "tidal_ice", icon: "🌊",
      nameZh: "潮汐與冰道衝鋒", nameEn: "Shifting Tides & Ice",
      descZh: "每 3 回合潮汐／冰層變化觸發搶灘破冰士氣：我軍獲得 +15 CP 戰意並強化近岸突擊。",
      descEn: "Every 3 turns, coastal tides or ice-road surges grant +15 CP momentum for amphibious/ice pushes.",
    },
    night_raid: {
      id: "night_raid", icon: "🔦",
      nameZh: "夜戰探照燈奇襲", nameEn: "Night Searchlight Ambush",
      descZh: "夜幕突襲：僅需 1 支相鄰我軍突擊隊／游擊隊即可破除敵方遠程掩體，且夜戰擊殺額外獲 +15 CP。",
      descEn: "Under cover of darkness, a single adjacent Commando/Partisan shatters enemy cover; kills grant +15 CP.",
    },
    supply_cut: {
      id: "supply_cut", icon: "⛓",
      nameZh: "斷補合圍殲滅", nameEn: "Encirclement & Supply Cut",
      descZh: "切斷敵軍補給線！擊毀處於包圍或夾擊狀態的敵軍時，額外獲得 +30 CP 且攻擊單位直接晉升王牌老兵。",
      descEn: "Destroying a flanked or encircled enemy grants +30 CP and promotes the attacker to Veteran immediately.",
    },
    decoy_bluff: {
      id: "decoy_bluff", icon: "🎈",
      nameZh: "幽靈軍團充氣欺敵", nameEn: "Ghost Army Decoys",
      descZh: "我軍部署有充氣假目標【欺敵】！若敵軍上當攻擊假目標，假目標爆破並立即回饋 +25 CP 與 1 回合掩護。",
      descEn: "Inflatable decoy units lure enemy attacks — if captured, the decoy pops for +25 CP and 1-turn cover!",
    },
    air_superiority: {
      id: "air_superiority", icon: "✈",
      nameZh: "制空權王牌連擊", nameEn: "Air Supremacy Ace",
      descZh: "天空決定勝負！我軍戰機或轟炸機擊落敵軍時額外獲 +15 CP，首次空戰擊殺立即晉升王牌飛行員。",
      descEn: "Air kills by Fighters or Bombers award +15 bonus CP and promote the squadron to Ace Veteran.",
    },
    fortress_siege: {
      id: "fortress_siege", icon: "🏰",
      nameZh: "要塞攻堅破壘", nameEn: "Fortress Siegecraft",
      descZh: "攻克駐守碉堡(B)／要塞(H)／戰壕(t)之敵軍時額外獲 +20 CP；守軍工兵與迫擊炮在此類陣地更具威懾。",
      descEn: "Clearing enemies from Bunkers (B), Fortresses (H), or Trenches (t) grants +20 CP siege momentum.",
    },
    artillery_barrage: {
      id: "artillery_barrage", icon: "💥",
      nameZh: "砲火協同急襲", nameEn: "Combined Fire Support",
      descZh: "重炮、迫擊炮、喀秋莎或戰列艦擊毀目標時額外獲 +15 CP，形成連續砲火壓制節奏。",
      descEn: "Kills by Artillery, Mortars, Katyusha, or Battleships award +15 CP to fuel sustained barrages.",
    },
  };

  const GIMMICK_MAP = {
    /* Urban Mouse-Holing */
    ortona: "mousehole", stalingrad: "mousehole", berlin: "mousehole", warsaw: "mousehole",
    manila: "mousehole", aachen: "mousehole", budapest: "mousehole", shanghai: "mousehole",
    shanghai1932: "mousehole", changsha: "mousehole", changde: "mousehole", hengyang: "mousehole",
    taierzhuang: "mousehole", hk_northpoint: "mousehole", paris: "mousehole", caen: "mousehole",
    /* Decoy / Ghost Army */
    ghost_army: "decoy_bluff", dday: "decoy_bluff", alamein: "decoy_bluff",
    /* Night Raid */
    dambusters: "night_raid", seelow: "night_raid", savo: "night_raid", northcape: "night_raid",
    matapan: "night_raid", xifengkou: "night_raid", xinkou: "night_raid", taranto: "night_raid",
    hk_gindrinkers: "night_raid", hk_wongnaichung: "night_raid", stnazaires: "night_raid",
    hk_shingmun: "night_raid", hk_east_river: "night_raid", hk_lantau: "night_raid",
    hundredreg: "night_raid",
    /* Tidal & Ice */
    leningrad: "tidal_ice", tarawa: "tidal_ice", jiangqiao: "tidal_ice", dunkirk: "tidal_ice",
    iwojima: "tidal_ice", peleliu: "tidal_ice", kwajalein: "tidal_ice", saipan: "tidal_ice",
    okinawa: "tidal_ice", hk_kowloon: "tidal_ice", hk_aberdeen: "tidal_ice", hk_liberation_1945: "tidal_ice",
    husky: "tidal_ice", salerno: "tidal_ice",
    anzio: "tidal_ice", dragoon: "tidal_ice", torch: "tidal_ice", dieppe: "tidal_ice",
    /* Supply Cut & Encirclement */
    uranus: "supply_cut", bagration: "supply_cut", falaise: "supply_cut", korsun: "supply_cut",
    bulge: "supply_cut", suomussalmi: "supply_cut", moscow: "supply_cut", kursk: "supply_cut",
    khalkhin: "supply_cut", manchuria: "supply_cut", wanjialing: "supply_cut",
    pingxingguan: "supply_cut", compass: "supply_cut", kasserine: "supply_cut",
    yenangyaung: "supply_cut", jassy: "supply_cut", kiev: "supply_cut",
    /* Air Superiority */
    tengo: "air_superiority", bob: "air_superiority", pearl: "air_superiority",
    midway: "air_superiority", coral: "air_superiority", philippinesea: "air_superiority",
    santacruz: "air_superiority", doolittle: "air_superiority", leyte: "air_superiority",
    crete: "air_superiority", bismarcksea: "air_superiority", malaya_sea: "air_superiority",
    /* Fortress Siege */
    castle_itter: "fortress_siege", sevastopol: "fortress_siege", brest: "fortress_siege",
    ebenemael: "fortress_siege", cassino: "fortress_siege", sedan: "fortress_siege",
    singapore: "fortress_siege", corregidor: "fortress_siege", bataan: "fortress_siege",
    wake: "fortress_siege", songshan: "fortress_siege", konigsberg: "fortress_siege",
    tobruk: "fortress_siege", birhakeim: "fortress_siege", westerplatte: "fortress_siege",
    hk_devil: "fortress_siege", hk_stanley: "fortress_siege", hk_jardine: "fortress_siege",
    hk_shamchun: "fortress_siege", nanjing: "fortress_siege", lugouqiao: "fortress_siege",
    mannerheim: "fortress_siege", kunlunguan: "fortress_siege",
    /* Artillery / Naval Fire Support */
    tali_ihantala: "artillery_barrage",
  };

  window.getBattleGimmick = function(bid) {
    const key = GIMMICK_MAP[bid] || "artillery_barrage";
    return window.GIMMICK_DEFS[key];
  };

  /* ========================================================================
   * 2. 16 Iconic Mid-Battle Historical Twists (Fired cleanly at Turn 3–5)
   * ======================================================================== */
  window.BATTLE_TWISTS = {
    castle_itter: {
      turn: 3, type: "spawn_player", unit: "tank",
      zh: "⚡ 史實轉折：德國國防軍甘格爾少校率部倒戈與美軍並肩作戰！1 輛謝爾曼「貝索珍妮號」增援城堡！",
      en: "Historical Twist: Wehrmacht Maj. Gangl defects to defend the castle alongside US troops! Tank 'Besotten Jenny' joins!",
    },
    tengo: {
      turn: 4, type: "spawn_player", unit: "bomber",
      zh: "⚡ 史實轉折：第 58 特混艦隊第二波魚雷轟炸機飛抵沖繩外海，集中攻擊大和號左舷！",
      en: "Historical Twist: Task Force 58's second strike wave arrives to target Yamato's port side!",
    },
    dambusters: {
      turn: 4, type: "cp_and_cover", cp: 30, cover: 2,
      zh: "⚡ 史實轉折：「保養」彈跳炸彈成功引爆！洪水衝垮魯爾河谷防空陣地，我軍獲 +30 CP 與 2 回合掩護！",
      en: "Historical Twist: Upkeep bouncing bomb breaches the dam! Floodwaters disrupt flak (+30 CP & 2-turn cover)!",
    },
    ortona: {
      turn: 4, type: "spawn_player", unit: "engineer",
      zh: "⚡ 史實轉折：加拿大工兵打通奧爾托納街區破牆暗道，精銳工兵小隊加入巷戰！",
      en: "Historical Twist: Canadian sappers blast a mouse-hole corridor through Ortona's walls (+1 Veteran Engineer)!",
    },
    ghost_army: {
      turn: 3, type: "cp_and_cover", cp: 30, cover: 2,
      zh: "⚡ 史實轉折：第 23 司令部特種部隊啟動巨型擴音車播放裝甲行軍錄音！德軍偵察陷入混亂（+30 CP 與 2 回合掩護）！",
      en: "Historical Twist: Sonic trucks broadcast fake tank columns! German recon is baffled (+30 CP & 2-turn cover)!",
    },
    tali_ihantala: {
      turn: 4, type: "cp_and_cover", cp: 35, cover: 2,
      zh: "⚡ 史實轉折：芬蘭砲兵總監內諾寧發動 21 個砲兵營精準三角齊射！我軍獲 +35 CP 壓制敵軍裝甲！",
      en: "Historical Twist: Gen. Nenonen's 21 artillery battalions fire a synchronized salvo (+35 CP & 2-turn cover)!",
    },
    kursk: {
      turn: 5, type: "spawn_player", unit: "tank",
      zh: "⚡ 史實轉折：近衛第 5 坦克集團軍緊急馳援普羅霍羅夫卡！1 輛王牌 T-34 投入反擊！",
      en: "Historical Twist: 5th Guards Tank Army arrives at Prokhorovka (+1 Veteran Tank)!",
    },
    midway: {
      turn: 4, type: "cp_and_cover", cp: 30, cover: 1,
      zh: "⚡ 史實轉折：「命運的五分鐘」降臨！美軍無畏式俯衝轟炸機抓準日艦換彈空檔俯衝突擊（+30 CP）！",
      en: "Historical Twist: The Fateful Five Minutes! Dive-bombers catch IJN carriers mid-rearming (+30 CP)!",
    },
    dday: {
      turn: 4, type: "spawn_player", unit: "commando",
      zh: "⚡ 史實轉折：第 101 與第 82 空降師突破樹籬區與灘頭會師，1 隊王牌突擊隊加入戰鬥！",
      en: "Historical Twist: 82nd & 101st Airborne link up with the beachhead (+1 Veteran Commando)!",
    },
    stalingrad: {
      turn: 5, type: "spawn_player", unit: "infantry",
      zh: "⚡ 史實轉折：羅季姆采夫近衛第 13 步兵師冒著砲火強渡伏爾加河增援馬馬耶夫高地！",
      en: "Historical Twist: 13th Guards Rifle Division crosses the Volga under fire (+1 Veteran Infantry)!",
    },
    bulge: {
      turn: 5, type: "spawn_player", unit: "tank",
      zh: "⚡ 史實轉折：巴頓第 3 集團軍裝甲先鋒突破積雪馳援巴斯托涅！麥考利夫回覆「NUTS!」",
      en: "Historical Twist: Patton's 3rd Army spearhead breaks through to Bastogne! 'NUTS!' (+1 Veteran Tank)!",
    },
    pearl: {
      turn: 4, type: "cp_and_cover", cp: 25, cover: 2,
      zh: "⚡ 史實轉折：哈萊瓦機場美軍戰機緊急升空迎戰第二波空襲，防空火力全開（+25 CP 與掩護）！",
      en: "Historical Twist: Haleiwa Field fighters scramble against the 2nd wave (+25 CP & AA cover)!",
    },
    market: {
      turn: 5, type: "cp_and_cover", cp: 30, cover: 2,
      zh: "⚡ 史實轉折：荷蘭上空濃霧散去！盟軍空投補給與波蘭傘兵旅順利著陸（+30 CP 與掩護）！",
      en: "Historical Twist: Fog lifts over Arnhem! Allied resupply & Polish paratroopers drop in (+30 CP & cover)!",
    },
    alamein: {
      turn: 4, type: "cp_and_cover", cp: 30, cover: 1,
      zh: "⚡ 史實轉折：蒙哥馬利啟動「超級衝鋒行動」，第 8 集團軍砲火開闢反坦克走廊（+30 CP）！",
      en: "Historical Twist: Operation Supercharge begins! 8th Army clears the Axis mine corridor (+30 CP)!",
    },
    iwojima: {
      turn: 5, type: "cp_and_cover", cp: 30, cover: 2,
      zh: "⚡ 史實轉折：星條旗升上摺鉢山山頂！全島海軍陸戰隊士氣大振（+30 CP 與 2 回合掩護）！",
      en: "Historical Twist: The flag rises atop Mount Suribachi! Marine morale surges (+30 CP & 2-turn cover)!",
    },
    hk_wongnaichung: {
      turn: 4, type: "cp_and_cover", cp: 30, cover: 2,
      zh: "⚡ 史實轉折：加拿大溫尼伯榴彈兵與香港義勇軍高射砲排發起決死反衝鋒（+30 CP 與掩護）！",
      en: "Historical Twist: Winnipeg Grenadiers & HKVDC launch a fierce countercharge (+30 CP & cover)!",
    },
    hk_shingmun: {
      turn: 4, type: "cp_and_cover", cp: 25, cover: 2,
      zh: "⚡ 史實轉折：城門碉堡地下坑道通訊短暫恢復，皇家蘇格蘭營死守機槍射孔（+25 CP 與掩護）！",
      en: "Historical Twist: Underground redoubt comms flicker back — Royal Scots hold the pillboxes (+25 CP & cover)!",
    },
    hk_lyemun: {
      turn: 5, type: "cp_and_cover", cp: 30, cover: 2,
      zh: "⚡ 史實轉折：鯉魚門海岸探照燈驟亮，義勇防衛軍岸砲群鎖定海峽渡船（+30 CP 與掩護）！",
      en: "Historical Twist: Lei Yue Mun searchlights cut through smoke, fixing crossing craft in coastal gun sights (+30 CP & cover)!",
    },
    hk_aberdeen: {
      turn: 3, type: "cp_and_cover", cp: 25, cover: 1,
      zh: "⚡ 史實轉折：陳策將軍高喊「突圍往大鵬灣！」，第2魚雷快艇支隊全速衝破封鎖線（+25 CP）！",
      en: "Historical Twist: Admiral Chan Chak rallies the 2nd MTB Flotilla for full-throttle breakout (+25 CP)!",
    },
    hk_east_river: {
      turn: 4, type: "cp_and_cover", cp: 25, cover: 2,
      zh: "⚡ 史實轉折：西貢漁村聯絡點點亮暗號燈火，東江縱隊秘密渡海路線暢通（+25 CP 與掩護）！",
      en: "Historical Twist: Sai Kung village beacons glow — the East River Column sea escape route is clear (+25 CP & cover)!",
    },
    hk_cicala: {
      turn: 4, type: "cp_and_cover", cp: 30, cover: 2,
      zh: "⚡ 史實轉折：蟬號巡江艦主砲連發精準命中青山公路日軍縱隊，「知更鳥號」火力全開（+30 CP 與掩護）！",
      en: "Historical Twist: HMS Cicala's 6-inch shells hammer the Castle Peak Road column alongside HMS Robin (+30 CP & cover)!",
    },
    hk_repulsebay: {
      turn: 4, type: "cp_and_cover", cp: 30, cover: 2,
      zh: "⚡ 傾城之牆：砲火驟歇，淺水灣酒店灰磚牆下避過彈雨，守軍趁隙護送受困平民轉進（+30 CP 與 2 回合掩護）！",
      en: "Love in a Fallen City: Guns briefly hush along Repulse Bay Hotel's brick wall as civilians slip out (+30 CP & 2-turn cover)!",
    },
    hk_mountbutler: {
      turn: 4, type: "cp_and_cover", cp: 30, cover: 2,
      zh: "⚡ 史實轉折：奧士本軍士長捨身撲向手榴彈，全體溫尼伯榴彈兵含淚死戰高地（+30 CP 與掩護）！",
      en: "Historical Twist: CSM Osborn's VC sacrifice rallies the Winnipeg Grenadiers on Mount Butler (+30 CP & cover)!",
    },
    hk_liberation_1945: {
      turn: 4, type: "cp_and_cover", cp: 35, cover: 2,
      zh: "⚡ 史實轉折：英國太平洋艦隊掃除南丫海峽水雷，維港市民揮舞旗幟迎接香港重光（+35 CP 與掩護）！",
      en: "Historical Twist: Mines cleared through Lamma Channel — liberation awaits in Victoria Harbour (+35 CP & cover)!",
    },
  };

  /* Helper for reusable win checks */
  function makeHunt(types, winMsg) {
    return {
      aiEval(st) {
        let v = 0;
        for (const p of piecesOf(st, "ai")) if (types.includes(p.type)) v += 50;
        return v;
      },
      endCheck(st) {
        const rem = piecesOf(st, "ai").filter(p => types.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: winMsg };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: `超過 ${st.battle.turnLimit} 回合，仍有 ${rem} 支敵軍目標未肅清。` };
        return null;
      },
    };
  }
  function makeSurvive(coords, winMsg, loseMsg) {
    return {
      zones: { flags: coords },
      aiEval(st) {
        let v = -st.playerTurns * 7;
        for (const [r, c] of coords) {
          const occ = st.board[r] && st.board[r][c];
          if (occ && occ.side === "ai") v += 130;
          else if (occ && occ.side === "player") v -= 35;
        }
        return v;
      },
      endCheck(st) {
        const lostAll = coords.every(([r, c]) => st.board[r] && st.board[r][c] && st.board[r][c].side === "ai");
        if (lostAll) return { result: "lose", reason: loseMsg };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: winMsg };
        return null;
      },
    };
  }
  function makeEvac(evacRow, evacNeed, evacTypes, evacLabel, winMsg, loseMsg) {
    return {
      zones: { evacRow, evacNeed, evacLabel },
      aiEval(st) {
        let v = -(st.evac || 0) * 180;
        for (const p of piecesOf(st, "player")) {
          if (evacTypes.includes(p.type)) {
            const dist = Math.abs(evacRow - p.r);
            v -= Math.max(0, 8 - dist) * 26;
          }
        }
        return v;
      },
      endCheck(st) {
        let reached = 0;
        for (const p of piecesOf(st, "player")) {
          if (evacTypes.includes(p.type) && p.r <= evacRow) reached++;
        }
        if (reached > (st.evac || 0)) st.evac = reached;
        if ((st.evac || 0) >= evacNeed) return { result: "win", reason: winMsg };
        const alive = piecesOf(st, "player").filter(p => evacTypes.includes(p.type)).length;
        if (alive < evacNeed && (st.evac || 0) < evacNeed) return { result: "lose", reason: loseMsg };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: loseMsg };
        return null;
      },
    };
  }
  function makeCapture(coords, need, labelTxt) {
    return {
      zones: { flags: coords },
      aiEval(st) {
        let v = 0;
        for (const [r, c] of coords) {
          const occ = st.board[r] && st.board[r][c];
          if (occ && occ.side === "ai") v += 60;
          else if (occ && occ.side === "player") v -= 80;
        }
        return v;
      },
      endCheck(st) {
        let held = 0;
        for (const [r, c] of coords) if (st.board[r] && st.board[r][c] && st.board[r][c].side === "player") held++;
        if (held >= need) return { result: "win", reason: `${labelTxt}：已成功奪取 ${held}/${coords.length} 處核心目標！` };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: `超過 ${st.battle.turnLimit} 回合，未能攻佔足夠目標據點。` };
        return null;
      },
    };
  }
  function makeDestroy(turnLimit, loseMsg) {
    return {
      aiEval(st) { return -st.playerTurns * 3; },
      endCheck(st) {
        if (st.playerTurns >= turnLimit) return { result: "lose", reason: loseMsg };
        return null;
      },
    };
  }

  /* ========================================================================
   * 3. 6 Brand-New Iconic & Fun WWII Battles (120 -> 126 Historical Battles)
   * ======================================================================== */
  const NEW_BATTLES = {
    /* 121. Battle of Castle Itter (May 5, 1945) */
    castle_itter: (function() {
      const sv = makeSurvive([[5, 4], [5, 5]], "美軍、德國國防軍與法國名流守住中世紀伊特爾堡，黨衛軍攻勢徹底瓦解！", "伊特爾堡城門失守，黨衛軍攻入城堡！");
      return {
        id: "castle_itter",
        name: "伊特爾堡戰役 · 美德聯軍共守古堡",
        nameEn: "CASTLE ITTER · The Strangest Battle of WWII",
        year: 1945,
        location: "奧地利 · 蒂羅爾阿爾卑斯山伊特爾堡 (Castle Itter, Austria)",
        flagP: "🇺🇸🇩🇪", flagA: "🏴",
        playerSide: "美軍第23坦克營、倒戈國防軍與法國前總理守衛隊",
        aiSide: "武裝黨衛軍第17裝甲擲彈兵師殘部",
        difficulty: 3,
        diffText: "★★★☆☆ 特色防禦 —— 二戰最奇特戰役：美軍坦克兵、倒戈的德國國防軍與法國網球冠軍並肩死守中世紀古堡，抵禦黨衛軍反撲！第 3 回合國防軍增援到達！",
        theme: "cassino",
        kind: "survive",
        cols: 10, rows: 8,
        terrain: [
          "m.f..=..f.",
          ".m..===.m.",
          "f.t..=..t.",
          "..m..=..m.",
          ".c.B.=.B.c",
          ".h.tFFt.h.",
          "..m.cHc.m.",
          "m..m...m.m",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 6, 5), P("tank", 4, 5),
            P("artillery", 6, 4), P("mortar", 5, 3), P("mortar", 5, 6),
            P("engineer", 5, 4), P("commando", 4, 2), P("commando", 4, 7),
            P("infantry", 4, 3), P("infantry", 4, 6), P("infantry", 5, 2), P("infantry", 5, 7),
          ],
          ai: [
            P("hq", 0, 5), P("tank", 2, 4), P("tank", 2, 6), P("td", 0, 4),
            P("artillery", 0, 3), P("artillery", 0, 7),
            P("commando", 2, 3), P("commando", 2, 7),
            P("infantry", 2, 2), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 2, 8), P("infantry", 3, 6),
          ],
        },
        zones: sv.zones,
        track: [
          { label: "黨衛軍裝甲炮群", side: "ai", types: ["tank", "td", "artillery"], total: 5, zeroGood: true },
          { label: "古堡聯軍守衛隊", side: "player", types: ["tank", "engineer", "commando", "infantry"], total: 8 },
        ],
        turnLimit: 15,
        briefing: "1945年5月5日——希特勒自殺五天後，奧地利阿爾卑斯山上的中世紀古堡「伊特爾堡」上演了二戰最不可思議的一幕：美軍李上尉率領謝爾曼坦克「貝索珍妮號」、反叛納粹的德國國防軍甘格爾少校、加上關押在古堡內的法國前總理與溫網冠軍博羅特拉，竟然攜手死守城堡抵禦武裝黨衛軍進攻！",
        objectiveText: "守住伊特爾堡雙城門要點 (F) 滿 15 回合；或擊毀全部黨衛軍裝甲與重炮；或將死敵方指揮部。",
        loseText: "古堡雙城門同時淪陷，或指揮部被攻陷。",
        terrainNote: "阿爾卑斯陡峭山地(m)與古堡碉堡(B)形成天然隘口，中央山路(=)是黨衛軍戰車唯一通道。第 3 回合將觸發國防軍倒戈增援！",
        forcesText: {
          player: "謝爾曼坦克×1 · 重炮×1 · 迫擊炮×2 · 工兵×1 · 突擊隊×2 · 聯軍步兵×4 · 司令部",
          ai: "戰車×2 · 驅逐戰車×1 · 88炮×2 · 黨衛軍突擊隊×2 · 步兵×5 · 指揮部",
        },
        aiEval: sv.aiEval, endCheck: sv.endCheck,
        history: "伊特爾堡戰役是二戰中極少數美軍與德國國防軍正規軍並肩作戰的戰例。甘格爾少校在保護法國前總理雷諾時遭狙擊手擊中陣亡，至今被奧地利尊為反納粹英雄。",
        resultText: {
          win: "美德法聯軍守住了伊特爾堡！美軍第 142 步兵團援軍抵達，所有法國要人平安獲救！",
          lose: "古堡城門遭到突破……善用中央山路碉堡與第 3 回合的國防軍增援封鎖通道！",
        },
      };
    })(),

    /* 122. Operation Ten-Go — Yamato's Final Voyage (Apr 7, 1945) */
    tengo: (function() {
      const ht = makeHunt(["battleship"], "超弩級戰列艦「大和號」在坊之岬海域沉沒，日本聯合艦隊水上力量徹底終結！");
      return {
        id: "tengo",
        name: "天一號作戰 · 圍獵大和號最後出擊",
        nameEn: "OPERATION TEN-GO · Yamato's Final Voyage",
        year: 1945,
        location: "東海 · 鹿兒島西南坊之岬外海 (East China Sea)",
        flagP: "🇺🇸", flagA: "🇯🇵",
        playerSide: "美軍第58特混艦隊航空打擊群（米切爾中將）",
        aiSide: "日本第一游擊部隊（「大和號」、「矢矧號」與第2水雷戰隊）",
        difficulty: 3,
        diffText: "★★★☆☆ 頭目圍獵 —— 航空時代對決巨艦大炮：無空中掩護的超弩級戰列艦「大和號」在護航驅逐艦群簇擁下孤注一擲南下沖繩。集中美軍艦載魚雷機與戰機擊沉大和號！",
        theme: "leyte",
        kind: "hunt",
        cols: 10, rows: 8,
        terrain: [
          "~~~~~~~~~~",
          "~r~~~~~~r~",
          "~~~~~~~~~~",
          "~~~~r~~~~~",
          "~~~~~~~~r~",
          "~~r~~~~~~~",
          "~~~~~~~~~~",
          "~~~~b~~~~~",
        ],
        playerDir: -1, aiDir: 1,
        promotion: false,
        pieces: {
          player: [
            P("flagship", 6, 6), P("carrier", 6, 2), P("carrier", 6, 8),
            P("cruiser", 5, 3), P("destroyer", 5, 5), P("destroyer", 5, 7),
            P("bomber", 5, 1), P("bomber", 5, 8), P("bomber", 6, 4),
            P("fighter", 4, 2), P("fighter", 4, 6), P("fighter", 4, 8),
          ],
          ai: [
            P("flagship", 0, 5), P("battleship", 1, 5),
            P("cruiser", 1, 3), P("cruiser", 1, 7),
            P("destroyer", 2, 2), P("destroyer", 2, 4), P("destroyer", 2, 5), P("destroyer", 2, 6), P("destroyer", 2, 8),
            P("sub", 3, 1), P("sub", 3, 7),
          ],
        },
        zones: {},
        track: [
          { label: "超弩級戰列艦「大和號」", side: "ai", types: ["battleship"], total: 1, zeroGood: true },
          { label: "美軍艦載機群", side: "player", types: ["bomber", "fighter"], total: 6 },
        ],
        turnLimit: 24,
        briefing: "1945年4月7日，人類史上最龐大的戰列艦「大和號」僅攜單程燃油，在毫無己方戰機掩護下率領輕巡「矢矧號」與 8 艘驅逐艦發動「天一號特攻」。美軍第 58 特混艦隊派出 386 架艦載機展開立體圍獵——切開驅逐艦防空圈，擊沉大和號！",
        objectiveText: "在 24 回合內擊沉日軍戰列艦「大和號」（或擊沉日軍旗艦）。",
        loseText: "美軍特混旗艦被擊沉，或超過 24 回合未能擊沉大和號。",
        terrainNote: "東海開闊海域與零星暗礁(r)：艦載機可自由飛越暗礁，但須先撕開「矢矧號」與驅逐艦群的嚴密防空屏障。第 4 回合第二波魚雷轟炸機將加入戰場！",
        forcesText: {
          player: "航母×2 · 巡洋艦×1 · 驅逐艦×2 · 轟炸機×3 · 戰機×3 · 旗艦",
          ai: "戰列艦(大和號)×1 · 巡洋艦×2 · 驅逐艦×5 · 潛艇×2 · 旗艦",
        },
        aiEval: ht.aiEval, endCheck: ht.endCheck,
        history: "1945年4月7日下午2時23分，大和號中彈逾 10 枚魚雷與多枚炸彈後彈藥庫大爆炸沉沒，超過 3,000 名日軍官兵陣亡，象徵「巨艦大炮時代」正式被航空母艦時代取代。",
        resultText: {
          win: "大和號左舷傾斜傾覆沉沒！美軍航空打擊群完美執行天一號攔截任務！",
          lose: "艦隊主力受損過重……善用第 4 回合第二波轟炸機與制空權連擊打開防空圈！",
        },
      };
    })(),

    /* 123. Operation Chastise — The Dam Busters (May 16-17, 1943) */
    dambusters: (function() {
      const cf = makeCapture([[1, 2], [1, 7]], 2, "默訥與埃德爾雙水壩");
      return {
        id: "dambusters",
        name: "懲戒行動 · 魯爾水壩彈跳炸彈奇襲",
        nameEn: "OPERATION CHASTISE · The Dam Busters",
        year: 1943,
        location: "德國 · 魯爾工業區默訥與埃德爾水壩 (Ruhr Valley, Germany)",
        flagP: "🇬🇧", flagA: "🇩🇪",
        playerSide: "英國皇家空軍第617中隊（蓋伊·吉布森中校）",
        aiSide: "德國魯爾防空高炮群與夜間戰鬥機部隊",
        difficulty: 3,
        diffText: "★★★☆☆ 夜戰特攻 —— 英國工程師巴恩斯·沃利斯發明在水面打水漂的「彈跳炸彈」！指揮第 617 中隊蘭開斯特轟炸機在夜幕中突破德軍探照燈與高炮網，同時轟炸兩座水壩！",
        theme: "bob",
        kind: "zone",
        cols: 10, rows: 8,
        terrain: [
          "m.B.H..B.m",
          ".~F~~~~F~.",
          "f.t..m..t.",
          ".f.m...m.f",
          "..c..=..c.",
          ".a...=...a",
          "....cHc...",
          "..........",
        ],
        playerDir: -1, aiDir: 1,
        promotion: false,
        pieces: {
          player: [
            P("hq", 6, 5),
            P("bomber", 5, 1), P("bomber", 5, 4), P("bomber", 5, 6), P("bomber", 5, 8),
            P("fighter", 4, 2), P("fighter", 4, 7),
            P("commando", 4, 4), P("commando", 4, 5),
          ],
          ai: [
            P("hq", 0, 4),
            P("artillery", 0, 2), P("artillery", 0, 7), P("mortar", 2, 2), P("mortar", 2, 8),
            P("fighter", 1, 3), P("fighter", 1, 6), P("fighter", 2, 5),
            P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 6), P("infantry", 2, 7),
          ],
        },
        zones: cf.zones,
        track: [
          { label: "德軍水壩高炮與夜戰機", side: "ai", types: ["artillery", "fighter"], total: 5 },
          { label: "第617中隊蘭開斯特轟炸機", side: "player", types: ["bomber"], total: 4 },
        ],
        turnLimit: 24,
        briefing: "1943年5月16日深夜，皇家空軍秘密組建的第 617 中隊駕駛改裝蘭開斯特重型轟炸機，貼地 18 公尺低空飛入德國魯爾心臟地帶，攜帶能越過防魚雷網的圓筒形「彈跳炸彈」直撲默訥與埃德爾兩座巨型水壩！",
        objectiveText: "在 24 回合內同時飛臨並引爆默訥水壩 (C7) 與埃德爾水壩 (H7) 兩處目標點（或摧毀德軍防空指揮部）。",
        loseText: "指揮部被摧毀，或超過 24 回合未能完成雙水壩爆破。",
        terrainNote: "水庫水域(~)僅供飛機低空突防！德軍防空炮(artillery)與夜戰機嚴陣以待，善用夜戰探照燈奇襲機制與第 4 回合潰壩洪峰！",
        forcesText: {
          player: "蘭開斯特轟炸機×4 · 蚊式護航戰機×2 · 地面引導特工×2 · 指揮部",
          ai: "88防空炮×2 · 高射迫炮×2 · Bf-110夜戰機×3 · 守備步兵×4 · 指揮部",
        },
        aiEval: cf.aiEval, endCheck: cf.endCheck,
        history: "懲戒行動成功炸毀默訥與埃德爾兩座水壩，引發 3.3 億噸洪水淹沒魯爾河谷，極大鼓舞了盟軍士氣，也成為航空工程史上最傳奇的精密低空奇襲。",
        resultText: {
          win: "雙水壩相繼崩潰，滾滾洪流席捲魯爾工業谷地！第 617 中隊「炸壩者」名震全球！",
          lose: "機群在密集高炮網前受阻……集中戰機先清掉夜戰機，再讓兩架蘭開斯特分進合擊！",
        },
      };
    })(),

    /* 124. Battle of Ortona — Little Stalingrad (Dec 20-28, 1943) */
    ortona: (function() {
      const cf = makeCapture([[1, 4], [2, 2], [2, 6]], 2, "奧爾托納聖瑪利亞廣場與古堡");
      return {
        id: "ortona",
        name: "奧爾托納巷戰 · 小史達林格勒破牆戰",
        nameEn: "BATTLE OF ORTONA · Mouse-Holing Street Fight",
        year: 1943,
        location: "義大利 · 亞得里亞海濱奧爾托納古城 (Ortona, Italy)",
        flagP: "🇨🇦", flagA: "🇩🇪",
        playerSide: "加拿大第1步兵師與第1裝甲旅",
        aiSide: "德國第1空降獵兵師（綠魔傘兵）",
        difficulty: 3,
        diffText: "★★★☆☆ 破牆巷戰 —— 狹窄的義大利中世紀石屋街道讓坦克寸步難行！加拿大軍發明了「破牆巷戰 (Mouse-Holing)」：步兵與工兵可直接斜向穿過相鄰房屋(h)與廢墟(u)奇襲敵軍！",
        theme: "stalingrad",
        kind: "zone",
        cols: 9, rows: 8,
        terrain: [
          "c.h.H.h.~",
          ".h.uFu.h~",
          "h.F.=.F.~",
          ".u.h=h.u~",
          "h.u.=.u.~",
          ".c.h=h.c~",
          "..c.H.c.~",
          "........~",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 6, 4), P("tank", 5, 4), P("tank", 6, 2),
            P("artillery", 6, 6), P("mortar", 5, 2),
            P("engineer", 4, 3), P("engineer", 4, 5),
            P("commando", 4, 1), P("commando", 4, 6),
            P("infantry", 4, 2), P("infantry", 4, 4), P("infantry", 5, 3), P("infantry", 5, 5),
          ],
          ai: [
            P("hq", 0, 4), P("td", 0, 0), P("artillery", 0, 5),
            P("mortar", 1, 3), P("mortar", 1, 5),
            P("commando", 1, 2), P("commando", 1, 6),
            P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 4), P("infantry", 2, 5), P("infantry", 2, 7),
          ],
        },
        zones: cf.zones,
        track: [
          { label: "德軍第1空降獵兵", side: "ai", types: ["commando", "infantry", "mortar"], total: 9 },
          { label: "加拿大巷戰工步隊", side: "player", types: ["engineer", "infantry", "commando"], total: 8 },
        ],
        turnLimit: 24,
        briefing: "1943年12月聖誕節前夕，加拿大第 1 步兵師在義大利海濱古城奧爾托納遭遇德軍最精銳的第 1 空降獵兵師。德軍炸毀建築把街道堵成死亡陷阱——加拿大士兵想出奇招：直接用炸藥在民宅閣樓牆壁炸出洞口，逐屋橫穿包抄敵軍！",
        objectiveText: "利用【破牆巷戰】斜向穿屋機動，在 24 回合內奪取奧爾托納 3 處核心廣場據點 (F) 中的至少 2 處（或攻陷德軍指揮部）。",
        loseText: "指揮部失守，或超過 24 回合未能拿下 2 處廣場據點。",
        terrainNote: "本戰專屬【破牆巷戰】：我軍步兵與工兵可斜向進入相鄰房屋(h)／廢墟(u)／城鎮(c)格，輕鬆繞開街道火力！第 4 回合加拿大工兵暗道開通增援。",
        forcesText: {
          player: "謝爾曼坦克×2 · 重炮×1 · 迫擊炮×1 · 戰鬥工兵×2 · 突擊隊×2 · 步兵×4 · 司令部",
          ai: "突擊炮×1 · 重炮×1 · 迫擊炮×2 · 空降獵兵×2 · 步兵×5 · 指揮部",
        },
        aiEval: cf.aiEval, endCheck: cf.endCheck,
        history: "奧爾托納戰役被媒體稱為「義大利的史達林格勒」。加拿大軍首創的「破牆巷戰（Mouse-Holing）」戰術後來成為北約現代城市作戰教科書的經典標準教材。",
        resultText: {
          win: "加拿大部隊靠著神出鬼沒的破牆戰術逐棟清剿了奧爾托納，贏得聖誕節大捷！",
          lose: "街道攻勢受阻……別把坦克硬擠進巷口，多用步兵與工兵斜向穿牆包抄！",
        },
      };
    })(),

    /* 125. The Ghost Army — 23rd HQ Special Troops Deception (1944) */
    ghost_army: (function() {
      const ht = makeHunt(["tank", "td", "artillery"], "德軍裝甲師被充氣假坦克戲耍得團團轉，主力裝甲群遭我軍真伏兵全殲！");
      return {
        id: "ghost_army",
        name: "幽靈軍團欺敵戰 · 充氣坦克大作戰",
        nameEn: "THE GHOST ARMY · Inflatable Tank Deception",
        year: 1944,
        location: "法國與盧森堡邊境 · 摩澤爾河畔 (Moselle River, France)",
        flagP: "🇺🇸", flagA: "🇩🇪",
        playerSide: "美軍第23司令部特種部隊（幽靈軍團）與側翼裝甲營",
        aiSide: "德軍第106裝甲旅偵察突擊群",
        difficulty: 2,
        diffText: "★★☆☆☆ 趣味戰術 —— 二戰最富創意的「藝術家軍團」！你的前線有 2 輛【🎈充氣假坦克】：它們能引誘德軍猛撲，一旦被擊毀立即「洩氣爆破」並送給你 +25 CP 與掩護，趁機用真砲兵與真坦克側翼反殺！",
        theme: "sedan",
        kind: "hunt",
        cols: 10, rows: 8,
        terrain: [
          "f..c.H.c.f",
          ".f..=.=..f",
          "..t.=.=.t.",
          "f..f...f.f",
          ".t..=.=..t",
          "..f.=.=.f.",
          ".c..cHc..c",
          "..........",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 6, 5),
            { type: "tank", r: 4, c: 4, decoy: true },
            { type: "tank", r: 4, c: 6, decoy: true },
            P("tank", 5, 1), P("td", 5, 7),
            P("artillery", 6, 2), P("artillery", 6, 8),
            P("commando", 4, 1), P("commando", 4, 8),
            P("engineer", 5, 4), P("infantry", 5, 3), P("infantry", 5, 6), P("fighter", 6, 0),
          ],
          ai: [
            P("hq", 0, 5), P("tank", 1, 4), P("tank", 1, 6), P("td", 1, 3),
            P("artillery", 0, 2), P("artillery", 0, 8),
            P("commando", 2, 2), P("commando", 2, 7),
            P("infantry", 2, 3), P("infantry", 2, 4), P("infantry", 2, 6),
          ],
        },
        zones: {},
        track: [
          { label: "德軍被誘敵之裝甲炮群", side: "ai", types: ["tank", "td", "artillery"], total: 5, zeroGood: true },
          { label: "幽靈軍團實戰與假目標", side: "player", types: ["tank", "td", "artillery"], total: 6 },
        ],
        turnLimit: 24,
        briefing: "1944年秋，美軍秘密動員了一支由時尚設計師、舞台美術師與音效工程師組成的「第 23 司令部特種部隊」（幽靈軍團）。他們用橡膠充氣假坦克、巨型擴音車與假電台，讓 1,100 名藝術家在德軍眼中偽裝成兩個滿編裝甲師！用前排的【🎈充氣假坦克】引誘敵軍上鉤吧！",
        objectiveText: "運用充氣假坦克誘敵深入，在 24 回合內全殲德軍 5 支裝甲與重炮單位（或將死敵方指揮部）。",
        loseText: "指揮部被摧毀，或超過 24 回合未能殲滅德軍裝甲炮群。",
        terrainNote: "本戰專屬【🎈幽靈軍團充氣欺敵】：標記「欺」的 2 輛坦克為充氣誘餌，被敵軍吃掉時不損士氣反而立刻回饋 +25 CP 與 1 回合掩護！第 3 回合擴音車啟動再擾亂敵軍。",
        forcesText: {
          player: "充氣假坦克×2 · 真坦克/驅逐戰車×2 · 重炮×2 · 突擊隊×2 · 戰機×1 · 工步兵×3 · 指揮部",
          ai: "戰車×2 · 驅逐戰車×1 · 重炮×2 · 突擊隊×2 · 步兵×3 · 指揮部",
        },
        aiEval: ht.aiEval, endCheck: ht.endCheck,
        history: "幽靈軍團在歐洲戰場成功執行逾 20 次大型戰場欺敵任務，估計挽救了 15,000 至 30,000 名盟軍士兵生命。這段機密檔案直到 1996 年才正式解密，2024 年獲頒美國國會金質獎章。",
        resultText: {
          win: "德軍情報官氣急敗壞地發現滿地橡膠碎片——幽靈軍團又一次以假亂真大獲全勝！",
          lose: "欺敵防線被識破……大膽把充氣假坦克推到前排當誘餌，趁敵軍吃子露破綻時側翼夾擊！",
        },
      };
    })(),

    /* 126. Battle of Tali-Ihantala (Jun 25 – Jul 9, 1944) */
    tali_ihantala: (function() {
      const sv = makeSurvive([[4, 3], [4, 6]], "芬蘭軍憑藉精準砲兵三角定位守住卡累利阿地峽，成功捍衛國家獨立！", "塔利與伊漢塔拉雙防線全線崩潰！");
      return {
        id: "tali_ihantala",
        name: "塔利-伊漢塔拉會戰 · 北歐最大砲兵決戰",
        nameEn: "TALI-IHANTALA · Largest Battle in Nordic History",
        year: 1944,
        location: "芬蘭 · 卡累利阿地峽維堡東北 (Karelian Isthmus, Finland)",
        flagP: "🇫🇮", flagA: "☭",
        playerSide: "芬蘭國防軍第4軍團與拉格斯裝甲師",
        aiSide: "蘇聯列寧格勒方面軍第21集團軍",
        difficulty: 4,
        diffText: "★★★★☆ 砲兵神話 —— 北歐史上規模最大會戰！面臨兵力懸殊的蘇聯鋼鐵洪流，芬蘭砲兵總監內諾寧發明舉世無雙的火力校正系統，在湖泊與森林間以密集砲火硬生生擋住紅軍！",
        theme: "moscow",
        kind: "survive",
        cols: 10, rows: 8,
        terrain: [
          "f..=.=.f..",
          ".f..=..f.f",
          "~~f.=.f~~.",
          ".f.t.t.f..",
          "f.tF.Ft.f.",
          ".f.B.B.f..",
          "..c.H.c...",
          "f........f",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 6, 4), P("artillery", 5, 3), P("artillery", 5, 5), P("artillery", 6, 2),
            P("td", 5, 6), P("mortar", 4, 2), P("mortar", 4, 7),
            P("commando", 4, 4), P("engineer", 4, 3),
            P("infantry", 3, 3), P("infantry", 3, 5), P("infantry", 4, 6), P("fighter", 6, 7),
          ],
          ai: [
            P("hq", 0, 4), P("tank", 1, 3), P("tank", 2, 4), P("tank", 1, 5), P("td", 0, 3),
            P("katyusha", 0, 5), P("artillery", 0, 2),
            P("bomber", 0, 8), P("fighter", 1, 8),
            P("infantry", 2, 2), P("infantry", 3, 4), P("infantry", 2, 6), P("infantry", 2, 9),
          ],
        },
        zones: sv.zones,
        track: [
          { label: "蘇軍突破裝甲群", side: "ai", types: ["tank", "td", "katyusha"], total: 5, zeroGood: true },
          { label: "芬蘭砲兵與反戰車隊", side: "player", types: ["artillery", "td", "mortar"], total: 6 },
        ],
        turnLimit: 16,
        briefing: "1944年6月，蘇聯紅軍發動維堡-彼得羅扎沃茨克攻勢，企圖迫使芬蘭無條件投降。在狹窄的塔利-伊漢塔拉湖泊森林地帶，芬蘭軍集中全國砲兵火力——21 個砲兵營可在 2 分鐘內對同一座標精準齊射，搭配鐵拳反戰車火箭與樹林掩護，創造了北歐戰史奇蹟！",
        objectiveText: "守住塔利與伊漢塔拉雙陣地 (F) 滿 16 回合（不可同時失守）；或全殲蘇軍裝甲與火箭炮群；或將死敵方指揮部。",
        loseText: "塔利與伊漢塔拉雙陣地同時淪陷，或指揮部被攻陷。",
        terrainNote: "兩翼湖泊(~)與針葉林(f)把敵軍裝甲逼入中央走廊，完美發揮芬蘭 3 門重炮與 2 門迫擊炮的【砲火協同急襲】！第 4 回合觸發 21 營三角齊射。",
        forcesText: {
          player: "重炮×3 · 驅逐戰車×1 · 迫擊炮×2 · 突擊隊×1 · 工兵×1 · 戰機×1 · 步兵×3 · 司令部",
          ai: "戰車×3 · 驅逐戰車×1 · 喀秋莎×1 · 重炮×1 · 轟炸機×1 · 戰機×1 · 步兵×4 · 指揮部",
        },
        aiEval: sv.aiEval, endCheck: sv.endCheck,
        history: "塔利-伊漢塔拉會戰中，芬蘭成功阻擋了三倍於己的蘇軍攻勢，使蘇聯統帥部放棄佔領芬蘭全境的計畫並同意停戰談判，芬蘭得以在冷戰時期保有民主獨立地位。",
        resultText: {
          win: "芬蘭砲兵的鋼鐵彈幕徹底粉碎了紅軍裝甲攻勢！芬蘭成功守住了國家獨立！",
          lose: "卡累利阿防線遭裝甲突破……善用中央湖泊漏斗地形與重炮交叉火力封鎖公路！",
        },
      };
    })(),

    /* 127. Hong Kong: Shing Mun Redoubt Night Assault (Dec 9, 1941) */
    hk_shingmun: (function() {
      const sv = makeSurvive([[4, 3], [4, 6]], "皇家蘇格蘭營死守城門碉堡坑道 12 回合，成功遲滯日軍第 228 聯隊夜襲！", "城門碉堡核心射孔 (F) 全面淪陷，醉酒灣防線北門洞開！");
      return {
        id: "hk_shingmun",
        name: "香港保衛戰 · 城門碉堡夜襲",
        nameEn: "SHING MUN REDOUBT · Night Tunnel Assault",
        year: 1941,
        location: "香港 · 城門水塘碉堡 (Shing Mun Redoubt, Hong Kong)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "皇家蘇格蘭營與香港工兵",
        aiSide: "日軍第228聯隊（若林東一）",
        difficulty: 3,
        diffText: "★★★☆☆ 夜戰坑道防禦 —— 1941 年 12 月 9 日深夜，日軍摸黑奇襲醉酒灣防線心臟「城門碉堡」PB 400–403！利用山地與地下坑道碉堡死守 12 回合。",
        theme: "hk",
        kind: "survive",
        cols: 10, rows: 8,
        terrain: [
          "m.f..f..fm",
          ".m..t.t.m.",
          "f.t..m..tf",
          "..m.B.B.m.",
          ".t.F..F.t.",
          ".f.t..t.f.",
          "..m.cHc.m.",
          "m..m...m.m",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 6, 5), P("mortar", 5, 4), P("mortar", 5, 5),
            P("engineer", 4, 3), P("engineer", 4, 6),
            P("commando", 4, 2), P("commando", 4, 7),
            P("infantry", 4, 4), P("infantry", 4, 5), P("infantry", 5, 3), P("infantry", 5, 6),
          ],
          ai: [
            P("hq", 0, 4), P("mortar", 0, 3), P("mortar", 0, 6),
            P("commando", 1, 2), P("commando", 1, 7),
            P("partisan", 1, 4), P("partisan", 1, 5),
            P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 6), P("infantry", 2, 8),
          ],
        },
        zones: sv.zones,
        track: [
          { label: "日軍夜襲滲透隊", side: "ai", types: ["commando", "partisan", "infantry"], total: 8, zeroGood: true },
          { label: "城門碉堡守軍", side: "player", types: ["engineer", "commando", "infantry"], total: 8 },
        ],
        turnLimit: 12,
        briefing: "1941年12月9日夜，日軍第228聯隊第3大隊違抗軍令擅自夜襲醉酒灣防線樞紐「城門碉堡」。守軍皇家蘇格蘭營僅一個連分散在多座獨立地下坑道與機槍堡內，須在漆黑山嶺與驟雨中死守核心據點！",
        objectiveText: "堅守城門碉堡雙據點 (F) 滿 12 回合；或擊退日軍夜襲部隊；或攻陷敵方前進指揮所。",
        loseText: "城門碉堡雙據點同時失守，或我方指揮部被突破。",
        terrainNote: "滿山密林(f)與陡坡(m)不利重裝甲，正是工兵、突擊隊與迫擊炮的主場。第 4 回合觸發坑道反擊事件。",
        forcesText: {
          player: "迫擊炮×2 · 工兵×2 · 突擊隊×2 · 步兵×4 · 司令部",
          ai: "迫擊炮×2 · 突擊隊×2 · 滲透分隊×2 · 步兵×4 · 指揮所",
        },
        aiEval: sv.aiEval, endCheck: sv.endCheck,
        history: "城門碉堡原設計防禦時間可長達兩週，卻因兵力嚴重不足在 12 月 10 日凌晨失陷，迫使駐港英軍提前撤往九龍與港島。如今碉堡遺跡仍靜立於城門郊野公園山脊上。",
        resultText: {
          win: "皇家蘇格蘭營成功守住了城門碉堡！為醉酒灣防線與香港主力爭取了極其寶貴的部署時間！",
          lose: "城門碉堡地下坑道遭突破……善用工兵卡住碉堡射孔並以迫擊炮壓制山脊滲透兵！",
        },
      };
    })(),

    /* 128. Hong Kong: Lei Yue Mun Strait & Sai Wan Hill (Dec 18, 1941) */
    hk_lyemun: (function() {
      const sv = makeSurvive([[5, 3], [5, 6]], "義勇軍與駐港岸砲部隊成功扼守鯉魚門海峽 12 回合，重創日軍渡海部隊！", "鯉魚門與西灣砲台雙陣地 (F) 失守，日軍奪取港島登陸橋頭堡！");
      return {
        id: "hk_lyemun",
        name: "香港保衛戰 · 鯉魚門渡海要塞戰",
        nameEn: "LEI YUE MUN · Strait Crossing Defence",
        year: 1941,
        location: "香港 · 鯉魚門海峽與西灣山 (Lei Yue Mun, Hong Kong)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "香港義勇防衛軍與皇家砲兵",
        aiSide: "日軍第230聯隊渡海編隊",
        difficulty: 3,
        diffText: "★★★☆☆ 狹窄海峽砲戰 —— 1941 年 12 月 18 日夜，僅 500 米寬的鯉魚門海峽被油庫黑煙籠罩。以海岸重砲、魚雷艇與岸防碉堡迎擊強渡！",
        theme: "hk",
        kind: "survive",
        cols: 10, rows: 8,
        terrain: [
          "m.h.bb.h.m",
          "~~~~~~~~~~",
          "~~r~~~~r~~",
          "~~~~~~~~~~",
          "b.b.BB.b.b",
          ".m.F..F.m.",
          ".h.c.H.c.h",
          "m..m..m..m",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 6, 5), P("artillery", 5, 2), P("artillery", 5, 7),
            P("mtb", 3, 2), P("mtb", 3, 7),
            P("mortar", 6, 3), P("mortar", 6, 6),
            P("infantry", 4, 3), P("infantry", 4, 6), P("infantry", 5, 4), P("infantry", 5, 5),
          ],
          ai: [
            P("hq", 0, 5), P("destroyer", 1, 4), P("cruiser", 1, 5),
            P("mtb", 1, 1), P("mtb", 1, 8),
            P("fighter", 0, 2), P("bomber", 0, 7),
            P("commando", 0, 3), P("commando", 0, 6),
            P("infantry", 0, 1), P("infantry", 0, 8),
          ],
        },
        zones: sv.zones,
        track: [
          { label: "日軍渡海艦隊", side: "ai", types: ["destroyer", "cruiser", "mtb"], total: 4, zeroGood: true },
          { label: "鯉魚門守軍", side: "player", types: ["artillery", "mtb", "infantry"], total: 8 },
        ],
        turnLimit: 12,
        briefing: "1941年12月18日晚，香港北角油庫大火遮天蔽日，日軍趁濃煙強渡全港最窄的鯉魚門海峽，直撲西灣砲台與白沙灣。香港義勇防衛軍第5連高射砲與海岸砲排在暗夜中奮戰到底！",
        objectiveText: "堅守西灣與鯉魚門雙砲台陣地 (F) 滿 12 回合；或擊沉敵軍護航艦隊；或攻陷敵方渡海指揮部。",
        loseText: "雙砲台陣地同時淪陷，或港島東部指揮部被攻陷。",
        terrainNote: "海峽中央佈有暗礁(r)，魚雷快艇(mtb)可走日字跳越暗礁奇襲敵艦；岸防重砲可封鎖沙灘登陸點。第 5 回合探照燈開啟增援！",
        forcesText: {
          player: "海岸重炮×2 · 魚雷快艇×2 · 迫擊炮×2 · 步兵×4 · 司令部",
          ai: "驅逐艦×1 · 重巡×1 · 魚雷艇×2 · 戰機×1 · 轟炸機×1 · 突擊隊×2 · 步兵×2 · 指揮部",
        },
        aiEval: sv.aiEval, endCheck: sv.endCheck,
        history: "鯉魚門砲台在英國殖民時期被譽為「東方直布羅陀」，現已改建為香港海防博物館／香港抗戰及海防博物館，完整見證了 1941 年 12 月的渡海血戰。",
        resultText: {
          win: "鯉魚門海峽守軍成功擊退夜襲強渡！東方直布羅陀的探照燈依舊照耀維港！",
          lose: "日軍成功在西灣強行登陸……善用魚雷快艇夜戰穿插暗礁並保護兩翼海岸砲陣地！",
        },
      };
    })(),

    /* 129. Hong Kong: Admiral Chan Chak's Aberdeen MTB Breakout (Dec 25, 1941) */
    hk_aberdeen: (function() {
      const ev = makeEvac(
        0, 3, ["mtb", "transport"], "突圍駛出大鵬灣",
        "陳策將軍與第2魚雷快艇支隊成功突破日軍海上封鎖，經大鵬灣平安轉進惠陽！",
        "突圍艦艇不足 3 艘成功衝出第 1 列封鎖線，聖誕節海上大逃亡失敗！"
      );
      return {
        id: "hk_aberdeen",
        name: "香港保衛戰 · 陳策將軍香港仔魚雷艇突圍",
        nameEn: "ABERDEEN BREAKOUT · Admiral Chan Chak's Escape",
        year: 1941,
        location: "香港 · 香港仔避風塘至大鵬灣 (Aberdeen to Mirs Bay, Hong Kong)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "陳策將軍與皇家第2魚雷快艇支隊",
        aiSide: "日軍支那方面艦隊封鎖編隊",
        difficulty: 3,
        diffText: "★★★☆☆ 聖誕節海上突圍 —— 1941 年 12 月 25 日香港陷落前夕，獨腳將軍陳策率 68 名中英人員搭上 5 艘魚雷艇，頂著密集砲火殺出血路！",
        theme: "hk",
        kind: "evac",
        cols: 10, rows: 8,
        terrain: [
          "~~~~..~~~~",
          "~~r~~~~r~~",
          "m~~~..~~~m",
          "~~~~r~~~~~",
          "~~r~~~~r~~",
          "~~~~~~r~~~",
          ".p.~~~~.p.",
          "mm.~~~~.mm",
        ],
        playerDir: -1, aiDir: 1,
        promotion: false,
        pieces: {
          player: [
            P("flagship", 6, 4),
            P("transport", 6, 5), P("transport", 5, 4),
            P("mtb", 5, 2), P("mtb", 5, 7), P("mtb", 6, 3),
            P("destroyer", 6, 6),
          ],
          ai: [
            P("flagship", 0, 1),
            P("cruiser", 1, 5), P("destroyer", 2, 3), P("destroyer", 2, 7),
            P("mtb", 3, 2), P("mtb", 3, 8),
            P("fighter", 0, 7),
          ],
        },
        zones: ev.zones,
        track: [
          { label: "突圍船隊(魚雷艇/運輸船)", side: "player", types: ["mtb", "transport"], total: 5 },
          { label: "日軍封鎖艦艇", side: "ai", types: ["cruiser", "destroyer", "mtb"], total: 5, zeroGood: true },
        ],
        turnLimit: 18,
        briefing: "1941年12月25日聖誕節「黑色聖誕」，香港守軍決定投降。中華民國駐港總指揮陳策將軍決不投降，攜同英國情報官與海軍官兵乘魚雷快艇由鴨脷洲突圍！陳策左臂中彈仍跳海游往荒島，終在東江縱隊接應下全部獲救。",
        objectiveText: "在 18 回合內，護送至少 3 艘魚雷艇或運輸船突破封鎖駛抵最北端第 1 列（大鵬灣出口）；或擊沉敵方旗艦。",
        loseText: "旗艦遭擊沉、存活可突圍船隻少於 3 艘，或超過 18 回合。",
        terrainNote: "滿布暗礁(r)的海道是魚雷艇(mtb)最佳掩護——牠可走日字跳越暗礁閃避敵巡洋艦直線艦砲！第 3 回合觸發突圍士氣爆發。",
        forcesText: {
          player: "魚雷快艇×3 · 運輸船×2 · 驅逐艦×1 · 旗艦",
          ai: "重巡×1 · 驅逐艦×2 · 魚雷艇×2 · 戰機×1 · 封鎖旗艦",
        },
        aiEval: ev.aiEval, endCheck: ev.endCheck,
        history: "陳策將軍因英勇指揮這次聖誕節大突圍獲英國頒發 KBE 爵級司令勳章，成為當時極少數獲英國封爵的中國將領，香港仔與南區至今留有相關歷史記憶。",
        resultText: {
          win: "奇蹟般的聖誕大突圍成功！陳策將軍與中英官兵安抵大鵬灣並順利轉入惠陽抗戰根據地！",
          lose: "魚雷艇隊被日軍封鎖在南區海域……利用暗礁遮擋敵艦直線砲火並果斷分散突圍！",
        },
      };
    })(),

    /* 130. Hong Kong: East River Column Secret Rescue in Sai Kung (1942) */
    hk_east_river: (function() {
      const ev = makeEvac(
        0, 3, ["partisan", "transport"], "秘密渡海營救",
        "東江縱隊港九獨立大隊成功完成「省港秘密大營救」，文化名人與盟軍飛行員全數安抵大鵬灣！",
        "待護送人員不足 3 支抵達撤離灣，秘密營救任務受挫！"
      );
      return {
        id: "hk_east_river",
        name: "香港抗戰 · 東江縱隊港九大隊秘密大營救",
        nameEn: "EAST RIVER COLUMN · Sai Kung Secret Rescue",
        year: 1942,
        location: "香港 · 西貢山嶺至大鵬灣 (Sai Kung, Hong Kong)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "東江縱隊港九獨立大隊",
        aiSide: "日軍憲兵隊與掃蕩巡邏艇",
        difficulty: 2,
        diffText: "★★☆☆☆ 叢林游擊營救 —— 1942 年日據香港，東江縱隊與港九獨立大隊翻越西貢山嶺、避開雷區與日軍海上巡邏，護送 800 多名文化人士與盟軍飛行員安全撤離！",
        theme: "hk",
        kind: "evac",
        cols: 10, rows: 8,
        terrain: [
          "~~~~.~~~~~",
          "~~r~~~~r~~",
          "b.f..b..f.",
          ".m.x.f.x.m",
          "f..m.=.m.f",
          ".f..f.f..f",
          "..c.f.f.c.",
          "m..m.H.m.m",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 7, 5),
            P("partisan", 5, 2), P("partisan", 5, 4), P("partisan", 5, 6), P("partisan", 5, 8),
            P("engineer", 6, 4), P("commando", 6, 6),
            P("infantry", 6, 2), P("infantry", 6, 8),
          ],
          ai: [
            P("hq", 2, 5),
            P("mtb", 1, 2), P("mtb", 1, 7),
            P("commando", 3, 2), P("commando", 3, 6),
            P("infantry", 2, 1), P("infantry", 2, 8), P("infantry", 3, 4),
          ],
        },
        zones: ev.zones,
        track: [
          { label: "秘密護送游擊隊", side: "player", types: ["partisan"], total: 4 },
          { label: "日軍掃蕩巡邏隊", side: "ai", types: ["mtb", "commando", "infantry"], total: 7, zeroGood: true },
        ],
        turnLimit: 16,
        briefing: "香港淪陷後，數百名滯港抗日作家、學者與盟軍跳傘飛行員危在旦夕。東江縱隊港九獨立大隊展開驚心動魄的「秘密大營救」，沿西貢崇山峻嶺與夜海小艇打通一條奇蹟生命線，被茅盾譽為「抗戰以來最偉大的搶救工作」！",
        objectiveText: "在 16 回合內，護送至少 3 支游擊隊(partisan)安全穿過西貢雷區與封鎖，抵達第 1 列大鵬灣接應點！",
        loseText: "大隊指揮所失守、存活游擊隊少於 3 支，或超過 16 回合。",
        terrainNote: "游擊隊(partisan)走「日」字且無視雷區(x)與山地(m)！善用叢林暗道靈活穿插，避開日軍海岸魚雷艇封鎖線。第 4 回合漁村接應燈號亮起！",
        forcesText: {
          player: "游擊隊×4 · 工兵×1 · 突擊隊×1 · 步兵×2 · 指揮所",
          ai: "巡邏魚雷艇×2 · 突擊隊×2 · 步兵×3 · 前進據點",
        },
        aiEval: ev.aiEval, endCheck: ev.endCheck,
        history: "東江縱隊港九獨立大隊是日據香港期間唯一始終堅持武裝抗日的地方部隊，不僅成功營救何香凝、鄒韜奮、柳亞子等名流，也先後營救了包括美軍陳納德飛虎隊員在內的數十名盟軍飛行員。",
        resultText: {
          win: "港九獨立大隊在夜色與浪花中圓滿完成秘密大營救！所有被營救人員平安脫險！",
          lose: "封鎖線太嚴密，未能完成撤離……善用游擊隊無視雷區與山地的日字機動高速穿插！",
        },
      };
    })(),

    /* 131. HMS Cicala in Rambler Channel (Dec 10, 1941) */
    hk_cicala: (function() {
      const ht = makeHunt(["artillery", "tank", "bomber"], "蟬號巡江艦與知更鳥號清掃藍巴勒海峽兩岸日軍火力，重創青山公路縱隊！");
      return {
        id: "hk_cicala",
        name: "香港保衛戰 · 蟬號藍巴勒海峽清剿戰",
        nameEn: "HMS CICALA · Rambler Channel Sweep",
        year: 1941,
        location: "香港 · 藍巴勒海峽與青山公路 (Rambler Channel, Hong Kong)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "皇家海軍內河砲艦「蟬號」與「知更鳥號」",
        aiSide: "日軍第38師團青山公路砲兵與空軍",
        difficulty: 3,
        diffText: "★★★☆☆ 狹長海峽砲艦掃蕩 —— 操控傳奇內河砲艦「蟬號」沿藍巴勒海峽機動，岸轟青山公路日軍重砲與戰車，並擊退俯衝轟炸機！",
        theme: "hk",
        kind: "hunt",
        cols: 8, rows: 10,
        terrain: [
          "m.~~~.h=",
          "m.~~~.=.",
          ".~~~~.=m",
          ".~r~~.h.",
          "m.~~~.=.",
          ".~~r~.=h",
          "m.~~~.c.",
          ".~~~~.=.",
          "m.~~~.c.",
          ".~~~~.=.",
        ],
        playerDir: -1, aiDir: 1,
        promotion: false,
        pieces: {
          player: [
            P("flagship", 7, 2), P("cruiser", 6, 3), P("destroyer", 5, 1),
            P("mtb", 4, 2), P("mtb", 4, 4),
            P("infantry", 6, 1), P("infantry", 5, 5), P("mortar", 7, 5),
          ],
          ai: [
            P("hq", 0, 7), P("artillery", 1, 6), P("artillery", 2, 6), P("tank", 4, 6),
            P("bomber", 0, 3), P("bomber", 0, 4),
            P("commando", 1, 7), P("commando", 2, 7),
            P("infantry", 3, 6), P("infantry", 2, 5), P("infantry", 3, 5),
          ],
        },
        track: [
          { label: "青山公路日軍重砲/戰車/轟炸機", side: "ai", types: ["artillery", "tank", "bomber"], total: 5, zeroGood: true },
          { label: "皇家海軍海峽分隊", side: "player", types: ["flagship", "cruiser", "destroyer", "mtb"], total: 5 },
        ],
        turnLimit: 16,
        briefing: "1941年12月10日，英國皇家海軍昆蟲級內河砲艦「蟬號」（HMS Cicala）在何顯理少校指揮下，與姊妹艦「知更鳥號」冒著日機俯衝轟炸駛入藍巴勒海峽！艦上兩門 6 吋主砲沿著窄長水道橫掃青山公路日軍行軍縱隊與砲陣地，堪稱香港海戰最英勇的傳奇。",
        objectiveText: "在 16 回合內清掃青山公路與海峽上空全部 5 支日軍重砲、戰車與轟炸機；或攻陷敵軍前進指揮所。",
        loseText: "蟬號旗艦遭擊沉，或超過 16 回合未能清剿目標。",
        terrainNote: "8×10 縱長海峽棋盤！善用暗礁(r)遮蔽與魚雷艇(mtb)日字機動，配合「蟬號」與「知更鳥號」的強大直線／斜線艦炮火力橫掃東岸公路。",
        forcesText: {
          player: "蟬號旗艦 · 知更鳥號重巡 · 驅逐艦×1 · 魚雷快艇×2 · 迫擊炮×1 · 步兵×2",
          ai: "重砲×2 · 戰車×1 · 轟炸機×2 · 突擊隊×2 · 步兵×3 · 指揮所",
        },
        aiEval: ht.aiEval, endCheck: ht.endCheck,
        history: "蟬號在香港保衛戰期間多次重創青山公路日軍，其艇員英勇抵抗數十架日機空襲直至 12 月 21 日於鴨脷洲外海遭擊沉，至今仍受香港海戰史研究者敬仰。",
        resultText: {
          win: "蟬號主砲的怒吼迴盪整個藍巴勒海峽！日軍青山公路砲兵與空襲編隊遭徹底清剿！",
          lose: "藍巴勒海峽遭敵軍轟炸封鎖……善用魚雷艇牽制敵機並以艦炮精準點殺公路重砲！",
        },
      };
    })(),

    /* 132. Kai Tak Airfield First-Day Raid (Dec 8, 1941) */
    hk_kaitak: (function() {
      const ht = makeHunt(["fighter", "bomber"], "啟德防空網與孤鷹戰機成功擊退日軍首日空襲編隊！");
      return {
        id: "hk_kaitak",
        name: "香港保衛戰 · 啟德機場空襲與孤鷹迎擊",
        nameEn: "KAI TAK AIRFIELD · First-Day Air Raid",
        year: 1941,
        location: "香港 · 啟德機場與九龍灣 (Kai Tak, Hong Kong)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "啟德皇家空軍與防空砲兵",
        aiSide: "日軍第23軍航空隊奇襲編隊",
        difficulty: 3,
        diffText: "★★★☆☆ 橫向跑道防空戰 —— 1941 年 12 月 8 日清晨 8 時，日軍戰機突襲啟德！以僅存戰機與防空砲迎擊全部 5 架敵機。",
        theme: "hk",
        kind: "hunt",
        cols: 11, rows: 8,
        terrain: [
          "m.f..H..f.m",
          ".c..aaa..c.",
          "..aaaaaaa..",
          "..aaaaaaa..",
          ".p..c.c..p.",
          "~~~~~~~~~~~",
          "~~r~~~~~r~~",
          "~~~~~~~~~~~",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 4, 5), P("fighter", 3, 4), P("fighter", 3, 6), P("bomber", 3, 3),
            P("artillery", 4, 0), P("artillery", 4, 10), P("mortar", 4, 3),
            P("infantry", 2, 1), P("infantry", 2, 9), P("infantry", 4, 4), P("infantry", 4, 6),
          ],
          ai: [
            P("hq", 0, 5), P("fighter", 0, 2), P("fighter", 0, 8),
            P("bomber", 0, 1), P("bomber", 0, 3), P("bomber", 0, 7),
            P("commando", 1, 3), P("infantry", 1, 7), P("infantry", 1, 8),
          ],
        },
        track: [
          { label: "日軍空襲機隊", side: "ai", types: ["fighter", "bomber"], total: 5, zeroGood: true },
          { label: "啟德護場防空兵", side: "player", types: ["fighter", "bomber", "artillery"], total: 5 },
        ],
        turnLimit: 14,
        briefing: "1941年12月8日清晨 8 時，珍珠港遭襲後數小時，日軍航空隊自廣州飛臨獅子山下突襲啟德機場！當時香港僅有極少數老舊雙翼機與零星防空高射砲，守軍依然誓死升空迎敵。",
        objectiveText: "在 14 回合內擊落全部 5 架日軍戰機與轟炸機；或攻克敵軍前進指揮部。",
        loseText: "啟德指揮站失守，或超過 14 回合仍未肅清敵機。",
        terrainNote: "11×7 寬幅橫向機場！戰機與轟炸機可沿開闊跑道高速升空攔截，兩翼防空重砲封鎖低空滲透。",
        forcesText: {
          player: "戰機×2 · 轟炸機×1 · 防空重砲×2 · 迫擊炮×1 · 步兵×4 · 指揮站",
          ai: "戰機×2 · 轟炸機×3 · 突擊隊×1 · 步兵×2 · 指揮所",
        },
        aiEval: ht.aiEval, endCheck: ht.endCheck,
        history: "開戰首日日軍空襲摧毀了啟德機場多數民航與皇家空軍機體，使香港守軍在整個十八天保衛戰中完全喪失制空權。",
        resultText: {
          win: "啟德孤鷹守住了九龍灣領空！日軍第一波奇襲編隊全數覆沒！",
          lose: "啟德跑道淪陷於烈火……優先使用戰機斜線截擊與防空砲交叉封鎖！",
        },
      };
    })(),

    /* 133. Tai Po Road & Tolo Harbour Ambush (Dec 8, 1941) */
    hk_taipo: (function() {
      const cp = makeCapture([[2, 3], [2, 7]], 2, "大埔公路阻擊");
      return {
        id: "hk_taipo",
        name: "香港保衛戰 · 大埔道與吐露港伏擊戰",
        nameEn: "TAI PO ROAD · Tolo Harbour Funnel",
        year: 1941,
        location: "香港 · 大埔公路與九廣鐵路 (Tai Po Road, Hong Kong)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "旁遮普營與裝甲偵察車連",
        aiSide: "日軍第38師團先鋒縱隊",
        difficulty: 3,
        diffText: "★★★☆☆ 山海漏斗反擊奪點 —— 趁日軍先鋒沿九廣鐵路與大埔公路南下，切入側翼奪回 2 處關鍵隘口 (F)！",
        theme: "hk",
        kind: "zone",
        cols: 10, rows: 8,
        terrain: [
          "m.f..=..~~",
          ".m.x.=.r~~",
          "f..F.=.F~~",
          ".m.=.=.m~~",
          "f..=.x.=~~",
          ".f.=.=.f~~",
          "..c.=Hc.~~",
          "m.m..m..~~",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 6, 5), P("tank", 5, 3), P("artillery", 6, 4),
            P("mortar", 5, 2), P("mortar", 5, 6),
            P("engineer", 4, 5), P("engineer", 4, 4), P("commando", 5, 4),
            P("infantry", 4, 2), P("infantry", 4, 3), P("infantry", 5, 5), P("infantry", 4, 6),
          ],
          ai: [
            P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("artillery", 0, 4),
            P("commando", 1, 2), P("commando", 1, 6),
            P("infantry", 2, 1), P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 3, 4),
          ],
        },
        zones: cp.zones,
        track: [
          { label: "大埔隘口據點", side: "ai", types: ["tank", "infantry"], total: 7, zeroGood: true },
          { label: "伏擊工步主力", side: "player", types: ["engineer", "commando", "infantry"], total: 7 },
        ],
        turnLimit: 16,
        briefing: "日軍渡過深圳河後兵分兩路沿大埔公路與九廣鐵路南下。旁遮普營與工兵爆破隊在吐露港畔的狹長山海走廊炸毀鐵橋、布設地雷，務求遲滯敵軍主力推進速度。",
        objectiveText: "在 16 回合內奪回大埔公路兩處關鍵隘口據點 (F)；或攻克敵軍前進指揮部。",
        loseText: "指揮部失守，或超過 16 回合仍未能控制 2 處據點。",
        terrainNote: "西側大帽山密林(m/f)與東側吐露港(~)形成狹窄漏斗，善用工兵排雷開路並切斷日軍補給線！",
        forcesText: {
          player: "偵察戰車×1 · 重砲×1 · 迫擊炮×2 · 工兵×2 · 突擊隊×1 · 步兵×4 · 指揮部",
          ai: "戰車×2 · 重砲×1 · 突擊隊×2 · 步兵×5 · 指揮所",
        },
        aiEval: cp.aiEval, endCheck: cp.endCheck,
        history: "新界阻擊戰雖難以阻擋日軍優勢兵力，卻成功掩護了駐港主力按計畫完成爆破並有序撤入醉酒灣防線。",
        resultText: {
          win: "旁遮普營與工兵成功封鎖大埔公路與鐵路走廊，吐露港防線穩如磐石！",
          lose: "日軍突破山海走廊……記得優先用工兵清除地雷(x)並以側翼包圍切斷敵軍補給！",
        },
      };
    })(),

    /* 134. Mount Butler & CSM Osborn VC (Dec 19, 1941) */
    hk_mountbutler: (function() {
      const cp = makeCapture([[3, 1], [3, 4], [3, 7]], 2, "畢拿山高地反攻");
      return {
        id: "hk_mountbutler",
        name: "香港保衛戰 · 畢拿山反攻與奧士本勳章",
        nameEn: "MOUNT BUTLER · CSM Osborn VC",
        year: 1941,
        location: "香港 · 畢拿山主峰 (Mount Butler, Hong Kong)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "加拿大溫尼伯榴彈兵（奧士本軍士長）",
        aiSide: "日軍第228聯隊山脊守軍",
        difficulty: 4,
        diffText: "★★★★☆ 純步兵同心高地戰 —— 全圖無坦克！率奧士本軍士長與溫尼伯榴彈兵仰攻畢拿山奪取 3 座山峰中的至少 2 座。",
        theme: "hk",
        kind: "zone",
        cols: 9, rows: 9,
        terrain: [
          "m.f.H.f.m",
          ".m.t.t.m.",
          "f.m.B.m.f",
          ".F.fFf.F.",
          "m.t.m.t.m",
          ".f.m.m.f.",
          "f.t...t.f",
          ".m.cHc.m.",
          "m.f...f.m",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 7, 4), P("commando", 5, 2), P("commando", 5, 4), P("commando", 5, 6),
            P("engineer", 6, 2), P("engineer", 6, 6), P("mortar", 6, 3), P("mortar", 6, 5),
            P("infantry", 5, 1), P("infantry", 5, 3), P("infantry", 5, 5), P("infantry", 5, 7), P("infantry", 6, 4),
          ],
          ai: [
            P("hq", 0, 4), P("commando", 1, 2), P("commando", 1, 6), P("partisan", 1, 4), P("partisan", 2, 4),
            P("mortar", 1, 3), P("mortar", 1, 5),
            P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7), P("infantry", 3, 3),
          ],
        },
        zones: cp.zones,
        track: [
          { label: "畢拿山日軍高地部隊", side: "ai", types: ["commando", "partisan", "infantry"], total: 9, zeroGood: true },
          { label: "溫尼伯榴彈兵突擊隊", side: "player", types: ["commando", "engineer", "infantry"], total: 10 },
        ],
        turnLimit: 16,
        briefing: "1941年12月19日，加拿大溫尼伯榴彈兵 A 連在畢拿山與日軍展開驚天地泣鬼神的近身肉搏。軍士長約翰·奧士本（John Osborn）在敵軍手榴彈滾入戰友身邊的剎那，奮不顧身以身體撲蓋炸彈壯烈犧牲，成為香港保衛戰唯一獲頒維多利亞十字勳章的英雄！",
        objectiveText: "在 16 回合內奪下畢拿山 3 處山脊據點 (F) 中的至少 2 處；或攻陷敵方山頂指揮所。",
        loseText: "我方指揮部失守，或超過 16 回合未能奪下 2 處山脊據點。",
        terrainNote: "9×9 同心圓山地迷陣！全圖無重裝甲，全憑突擊隊跳躍、工兵破壘與迫擊炮曲射火力逐嶺奪峰。",
        forcesText: {
          player: "突擊隊×3 · 工兵×2 · 迫擊炮×2 · 步兵×5 · 指揮部",
          ai: "突擊隊×2 · 滲透兵×2 · 迫擊炮×2 · 步兵×5 · 指揮所",
        },
        aiEval: cp.aiEval, endCheck: cp.endCheck,
        history: "奧士本的英勇事蹟被銘刻於香港公園紀念碑與加拿大國家戰爭紀念館，至今仍象徵著跨國軍人守護香港的無畏精神。",
        resultText: {
          win: "溫尼伯榴彈兵奪回了畢拿山脊！奧士本軍士長的勇氣化作港島上空永不熄滅的火炬！",
          lose: "山脊火力太猛……善用突擊隊與工兵從兩翼繞過中央碉堡，配合迫擊炮覆蓋壓制！",
        },
      };
    })(),

    /* 135. Repulse Bay Hotel & Eileen Chang's Love in a Fallen City (Dec 20, 1941) */
    hk_repulsebay: (function() {
      const ev = makeEvac(
        0, 3, ["infantry"], "淺水灣平民護送",
        "淺水灣酒店受困平民與傷員在砲火中順利沿淺水灣道突圍轉往赤柱！傾城之戀，化險為夷！",
        "未能護送至少 3 支平民護衛隊突破封鎖抵達北側撤離道路！"
      );
      return {
        id: "hk_repulsebay",
        name: "香港保衛戰 · 淺水灣酒店突圍（傾城之戀）",
        nameEn: "REPULSE BAY HOTEL · Love in a Fallen City",
        year: 1941,
        location: "香港 · 淺水灣酒店 (Repulse Bay Hotel, Hong Kong)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "淺水灣守軍與平民護衛隊",
        aiSide: "日軍南區包圍聯隊",
        difficulty: 3,
        diffText: "★★★☆☆ 文學名場景突圍戰 —— 砲火震撼張愛玲《傾城之戀》中的淺水灣酒店！死守灰磚牆掩護至少 3 支隊伍突出重圍。",
        theme: "hk",
        kind: "evac",
        cols: 10, rows: 8,
        terrain: [
          "m..===..mm",
          ".f..=..f.m",
          "m.c.=.c.m.",
          ".h.u.u.h..",
          "h.B.=.B.h.",
          ".c.h.h.c..",
          "bb.bHb.bbb",
          "~~~~~~~~~~",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 6, 4), P("commando", 5, 2), P("commando", 5, 7),
            P("engineer", 5, 3), P("engineer", 5, 6), P("mortar", 6, 2), P("mortar", 6, 7),
            P("infantry", 5, 1), P("infantry", 5, 4), P("infantry", 5, 5), P("infantry", 5, 8), P("infantry", 6, 3),
          ],
          ai: [
            P("hq", 0, 5), P("artillery", 0, 4), P("mortar", 1, 3),
            P("commando", 1, 6), P("commando", 2, 2),
            P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7), P("infantry", 3, 2),
          ],
        },
        zones: ev.zones,
        track: [
          { label: "平民護衛隊(待撤步兵)", side: "player", types: ["infantry"], total: 5 },
          { label: "日軍南區包圍兵", side: "ai", types: ["artillery", "commando", "infantry"], total: 8, zeroGood: true },
        ],
        turnLimit: 18,
        briefing: "1941年12月，淺水灣酒店一度被數十名外國記者、平民與駐港軍人死守。而在文學記憶裡，這場炮火更成就了張愛玲《傾城之戀》中白流蘇與范柳原在灰磚牆下的一段驚世情緣——整座城市的傾覆，成了兩人相依為命的見證。",
        objectiveText: "在 18 回合內，護送至少 3 支平民護衛步兵穿過淺水灣酒店街區抵達最北側第 1 列撤離公路；或攻克敵軍前進指揮部。",
        loseText: "海濱臨時指揮所失守、存活步兵不足 3 支，或超過 18 回合。",
        terrainNote: "本戰專屬【破牆巷戰】：步兵與工兵可斜向穿越酒店房屋(h)／廢墟(u)／城區(c)掩護推進！第 4 回合觸發「傾城之牆」砲火驟歇事件。",
        forcesText: {
          player: "突擊隊×2 · 工兵×2 · 迫擊炮×2 · 平民護衛步兵×5 · 指揮部",
          ai: "重砲×1 · 迫擊炮×1 · 突擊隊×2 · 步兵×5 · 指揮所",
        },
        aiEval: ev.aiEval, endCheck: ev.endCheck,
        history: "張愛玲 1943 年寫就《傾城之戀》，以淺水灣酒店為舞臺寫下「在這不可理喻的世界裡，誰知道甚麼是因，甚麼是果？」。史實上酒店守軍堅持至彈盡糧絕，掩護多名平民安全撤向赤柱。",
        resultText: {
          win: "「香港的陷落成全了她。」淺水灣酒店的灰磚牆與守軍的勇氣，護送人們走出了漫天烽煙！",
          lose: "淺水灣道遭封鎖……善用【破牆巷戰】斜向穿屋繞開砲火，保護護衛步兵向北突圍！",
        },
      };
    })(),

    /* 136. Leighton Hill & Wan Chai Street Fighting (Dec 22, 1941) */
    hk_leightonhill: (function() {
      const sv = makeSurvive([[4, 2], [4, 6]], "守軍憑藉灣仔唐樓與禮頓山碉堡死守 14 回合，成功護住中環門戶！", "禮頓山與灣仔雙陣地 (F) 失守，中環最後防線門戶洞開！");
      return {
        id: "hk_leightonhill",
        name: "香港保衛戰 · 禮頓山與灣仔唐樓巷戰",
        nameEn: "LEIGHTON HILL · Wan Chai Street Fight",
        year: 1941,
        location: "香港 · 禮頓山與灣仔 (Leighton Hill & Wan Chai, Hong Kong)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "米德爾塞克斯機槍營與港島守軍",
        aiSide: "日軍港島西進主力",
        difficulty: 3,
        diffText: "★★★☆☆ 密集唐樓巷戰死守 —— 在高密度灣仔唐樓、廢墟與電車路之間死守 14 回合，捍衛中環最後門戶。",
        theme: "hk",
        kind: "survive",
        cols: 9, rows: 8,
        terrain: [
          "c.h.H.h.c",
          ".h.u=u.h.",
          "h.c.=.c.h",
          ".u.B=B.u.",
          "h.F.=.F.h",
          ".c.h=h.c.",
          "..c.H.c..",
          "h.h...h.h",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 6, 4), P("tank", 5, 4), P("mortar", 5, 2), P("mortar", 5, 6),
            P("engineer", 4, 3), P("engineer", 4, 5), P("commando", 4, 1), P("commando", 4, 7),
            P("infantry", 4, 2), P("infantry", 4, 4), P("infantry", 4, 6), P("infantry", 5, 3),
          ],
          ai: [
            P("hq", 0, 4), P("tank", 1, 4), P("tank", 2, 4), P("artillery", 0, 0),
            P("commando", 1, 2), P("commando", 1, 6),
            P("infantry", 2, 1), P("infantry", 2, 2), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 6),
          ],
        },
        zones: sv.zones,
        track: [
          { label: "日軍西進裝甲隊", side: "ai", types: ["tank", "artillery"], total: 3, zeroGood: true },
          { label: "灣仔巷戰守軍", side: "player", types: ["tank", "engineer", "commando", "infantry"], total: 9 },
        ],
        turnLimit: 14,
        briefing: "1941年12月22日，戰火燒進灣仔與禮頓山。詩人戴望舒翌年在香港域多利監獄寫下《獄中題壁》，記錄了這座島嶼在鋼鐵與血火中不屈的尊嚴。守軍在密集唐樓與廢墟街壘間寸土必爭！",
        objectiveText: "堅守禮頓山與灣仔雙陣地 (F) 滿 14 回合；或擊毀全部敵軍裝甲與重砲；或攻陷敵方指揮部。",
        loseText: "雙陣地同時淪陷，或指揮部失守。",
        terrainNote: "9×8 高密度港島唐樓格狀街區！善用【破牆巷戰】斜向穿越民宅(h)與廢墟(u)，側襲沿中央大道推進的日軍戰車。",
        forcesText: {
          player: "裝甲偵察車×1 · 迫擊炮×2 · 工兵×2 · 突擊隊×2 · 步兵×4 · 指揮部",
          ai: "戰車×2 · 重砲×1 · 突擊隊×2 · 步兵×5 · 指揮所",
        },
        aiEval: sv.aiEval, endCheck: sv.endCheck,
        history: "禮頓山是香港保衛戰後期中環門戶最關鍵的天然屏障，日軍多次強攻均付出慘重傷亡。",
        resultText: {
          win: "「我會永遠地生存，在你們的心上。」守軍穩穩扼守禮頓山與灣仔街壘！",
          lose: "灣仔防線遭到突破……善用中央大道兩側碉堡與破牆步兵夾擊敵軍坦克！",
        },
      };
    })(),

    /* 137. Bennet's Hill & Aberdeen Reservoir Dam (Dec 23, 1941) */
    hk_bennetshill: (function() {
      const sv = makeSurvive([[4, 3], [4, 6]], "守軍死守班納山與香港仔水塘雙堤 14 回合，保住港島最後飲水命脈！", "香港仔水塘雙堤陣地 (F) 全面失守，港島徹底斷水！");
      return {
        id: "hk_bennetshill",
        name: "香港保衛戰 · 班納山與香港仔水塘死守戰",
        nameEn: "BENNET'S HILL · Aberdeen Reservoir Dam",
        year: 1941,
        location: "香港 · 班納山與香港仔水塘 (Bennet's Hill, Hong Kong)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "皇家蘇格蘭與香港義勇軍混編守軍",
        aiSide: "日軍南區突破部隊",
        difficulty: 3,
        diffText: "★★★☆☆ 雙水塘咽喉守衛 —— 兩翼水塘(~)迫使敵軍只能擠過中央窄堤！死守 14 回合保住港島最後水源。",
        theme: "hk",
        kind: "survive",
        cols: 10, rows: 8,
        terrain: [
          "~~.mH=m.~~",
          "~~~.===~~~",
          "~~~f=f.~~~",
          "~~m.B.m.~~",
          ".m.F==F.m.",
          ".f.t..t.f.",
          "..c.H.c...",
          "m..m..m..m",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 6, 4), P("artillery", 6, 5), P("mortar", 5, 2), P("mortar", 5, 7),
            P("engineer", 4, 3), P("engineer", 4, 6), P("commando", 4, 2),
            P("infantry", 4, 4), P("infantry", 4, 5), P("infantry", 5, 3), P("infantry", 5, 6), P("infantry", 5, 4),
          ],
          ai: [
            P("hq", 0, 4), P("tank", 1, 4), P("artillery", 1, 5), P("artillery", 1, 6),
            P("commando", 2, 3), P("commando", 2, 5),
            P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 3, 3), P("infantry", 3, 5), P("infantry", 3, 7),
          ],
        },
        zones: sv.zones,
        track: [
          { label: "日軍裝甲與重砲", side: "ai", types: ["tank", "artillery"], total: 3, zeroGood: true },
          { label: "水塘守堤部隊", side: "player", types: ["engineer", "mortar", "infantry"], total: 9 },
        ],
        turnLimit: 14,
        briefing: "戰役最後數日，港島大潭與黃泥涌水塘相繼失守，全港百萬軍民僅靠班納山下的香港仔水塘維持最後飲水供應。守軍在無水無援的絕境下依託水塘大壩展開殊死阻擊。",
        objectiveText: "堅守水塘雙堤據點 (F) 滿 14 回合；或擊毀敵軍裝甲與重砲；或攻陷敵方指揮部。",
        loseText: "水塘雙堤同時失守，或指揮部被突破。",
        terrainNote: "兩翼廣闊水塘水域(~)形成極窄中央堤壩咽喉！只要牢牢卡住中央碉堡(B)與堤壩(==)，敵軍裝甲根本無處展伸。",
        forcesText: {
          player: "重砲×1 · 迫擊炮×2 · 工兵×2 · 突擊隊×1 · 步兵×5 · 指揮部",
          ai: "戰車×1 · 重砲×2 · 突擊隊×2 · 步兵×5 · 指揮所",
        },
        aiEval: sv.aiEval, endCheck: sv.endCheck,
        history: "水源斷絕與彈藥耗盡最終迫使香港總督楊慕琦於 1941 年 12 月 25 日聖誕節宣布無條件投降。",
        resultText: {
          win: "香港仔水塘大壩屹立不倒！守軍奇蹟般守護了這座城市的生命泉源！",
          lose: "班納山防線遭強行突破……優先以工兵卡住碉堡並封鎖中央堤壩通道！",
        },
      };
    })(),

    /* 138. Lantau Island Silvermine Bay Guerrilla Night Raid (1943) */
    hk_lantau: (function() {
      const ds = makeDestroy(18, "超過 18 回合仍未攻克梅窩日軍哨站，游擊隊被迫退入大嶼山深處。");
      return {
        id: "hk_lantau",
        name: "香港抗戰 · 大嶼山銀礦灣游擊夜襲",
        nameEn: "LANTAU ISLAND · Mui Wo Guerrilla Raid",
        year: 1943,
        location: "香港 · 大嶼山銀礦灣與梅窩 (Lantau, Hong Kong)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "東江縱隊港九大隊大嶼山中隊",
        aiSide: "日軍梅窩憲兵隊與海上哨艇",
        difficulty: 2,
        diffText: "★★☆☆☆ 離島雙棲主動進攻 —— 港戰少見的「我方反攻關」！乘夜色率大嶼山游擊隊與漁民快艇奇襲梅窩日軍據點！",
        theme: "hk",
        kind: "destroy",
        cols: 10, rows: 9,
        terrain: [
          "~~~~~~~~~~",
          "~r~bBBb~r~",
          "~~~.HH.~~~",
          "~~b.ff.b~~",
          "~r.mffm.r~",
          "~~f.mm.f~~",
          "~~b.ff.b~~",
          "~r~~~~~~r~",
          "~~~.~~.~~~",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 6, 4), P("partisan", 5, 2), P("partisan", 5, 4), P("partisan", 5, 5), P("partisan", 5, 7),
            P("commando", 6, 2), P("commando", 6, 7), P("engineer", 6, 5),
            P("mtb", 7, 2), P("mtb", 7, 7), P("infantry", 6, 3), P("infantry", 6, 6),
          ],
          ai: [
            P("hq", 2, 4), P("artillery", 1, 3), P("mtb", 1, 0), P("mtb", 1, 9),
            P("commando", 2, 3), P("infantry", 2, 5), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 2),
          ],
        },
        track: [
          { label: "梅窩日軍守備隊", side: "ai", types: ["artillery", "mtb", "commando", "infantry"], total: 8, zeroGood: true },
          { label: "大嶼山游擊中隊", side: "player", types: ["partisan", "commando", "mtb"], total: 8 },
        ],
        turnLimit: 18,
        briefing: "日據時期，東江縱隊港九獨立大隊大嶼山中隊依托鳳凰山密林與銀礦灣漁民接應，多次夜襲日軍梅窩哨站與海運補給線，讓這座離島始終飄揚著抗日烽火。",
        objectiveText: "在 18 回合內主動反攻，攻陷／將死日軍梅窩憲兵指揮所 (H)！",
        loseText: "游擊指揮點失守，或超過 18 回合。",
        terrainNote: "10×9 離島山海雙棲戰場！兩翼暗礁漁艇(mtb)與山地游擊隊(partisan)皆走日字，可立體穿插直取敵軍司令部。",
        forcesText: {
          player: "游擊隊×4 · 突擊隊×2 · 漁民快艇×2 · 工兵×1 · 步兵×2 · 指揮點",
          ai: "海岸砲×1 · 巡邏艇×2 · 突擊隊×1 · 步兵×4 · 憲兵指揮所",
        },
        aiEval: ds.aiEval, endCheck: ds.endCheck,
        history: "抗戰勝利前夕，銀礦灣村落曾遭日軍慘烈報復（銀礦灣事件），大嶼山居民的犠牲永遠銘刻在香港抗戰史上。",
        resultText: {
          win: "大嶼山游擊中隊一舉端掉日軍梅窩哨站！銀礦灣夜色中傳來勝利的歡呼！",
          lose: "梅窩據點防禦嚴密……善用游擊隊與快艇雙翼夾擊並配合夜戰奇襲突破！",
        },
      };
    })(),

    /* 139. 1944 US 14th Air Force Raid on Victoria Harbour Dockyards */
    hk_kaitak_1944: (function() {
      const ht = makeHunt(["cruiser", "destroyer", "transport"], "第14航空隊飛虎戰機與 B-25 徹底摧毀維港日軍船塢與運輸艦隊！");
      return {
        id: "hk_kaitak_1944",
        name: "香港抗戰 · 1944 飛虎隊空襲維港船塢",
        nameEn: "1944 VICTORIA HARBOUR · Flying Tigers Raid",
        year: 1944,
        location: "香港 · 維多利亞港與太古／紅磡船塢 (Victoria Harbour, 1944)",
        flagP: "🇺🇸", flagA: "🇯🇵",
        playerSide: "美軍第14航空隊（飛虎隊）與港九游擊隊",
        aiSide: "日軍香港海軍根據地防空與艦隊",
        difficulty: 2,
        diffText: "★★☆☆☆ 全空軍主力編隊爽關 —— 駕馭 P-51 野馬與 B-25 轟炸機橫掃維港，擊沉全部 5 艘日軍艦艇！",
        theme: "pacific",
        kind: "hunt",
        cols: 11, rows: 8,
        terrain: [
          "m.a..a..a.m",
          ".p..ppp..p.",
          "~~~~~~~~~~~",
          "~~r~~~~~r~~",
          "~~~~~~~~~~~",
          "b..b.b.b..b",
          ".m.f.H.f.m.",
          "m..m...m..m",
        ],
        playerDir: -1, aiDir: 1,
        promotion: true,
        pieces: {
          player: [
            P("hq", 6, 5), P("fighter", 5, 2), P("fighter", 5, 5), P("fighter", 5, 8),
            P("bomber", 5, 3), P("bomber", 5, 4), P("bomber", 5, 7),
            P("partisan", 5, 1), P("partisan", 5, 9), P("commando", 6, 2),
          ],
          ai: [
            P("hq", 1, 5), P("cruiser", 2, 5), P("destroyer", 2, 2), P("destroyer", 2, 8),
            P("transport", 3, 4), P("transport", 3, 6),
            P("fighter", 0, 2), P("fighter", 0, 8), P("artillery", 1, 1), P("artillery", 1, 9),
          ],
        },
        track: [
          { label: "維港日軍停泊艦艇", side: "ai", types: ["cruiser", "destroyer", "transport"], total: 5, zeroGood: true },
          { label: "飛虎隊空襲機群", side: "player", types: ["fighter", "bomber"], total: 6 },
        ],
        turnLimit: 16,
        briefing: "1944年10月起，陳納德將軍指揮的美軍第 14 航空隊（飛虎隊）多次越過華南山嶺空襲香港維多利亞港、紅磡船塢與太古船塢！港九獨立大隊更冒死將跳傘獲救的克爾中尉等盟軍飛行員安全護送歸隊。",
        objectiveText: "在 16 回合內炸毀並擊沉維港內全部 5 艘日軍重巡、驅逐艦與運輸船；或摧毀敵方海軍基地。",
        loseText: "前進聯絡指揮點遭攻破，或超過 16 回合。",
        terrainNote: "11×8 空海立體維港戰場！我方坐擁 3 架 P-51 戰機＋3 架轟炸機，享受空海壓倒性制空權轟炸快感。",
        forcesText: {
          player: "P-51 戰機×3 · B-25 轟炸機×3 · 游擊隊×2 · 突擊隊×1 · 聯絡部",
          ai: "重巡×1 · 驅逐艦×2 · 運輸船×2 · 戰機×2 · 防空炮×2 · 海軍基地",
        },
        aiEval: ht.aiEval, endCheck: ht.endCheck,
        history: "美軍第 14 航空隊的轟炸嚴重癱瘓了日軍在南中國海的修復與補給能力，重創了日軍在香港的軍事運輸體系。",
        resultText: {
          win: "維港船塢騰起沖天火光！飛虎隊圓滿完成對香港日軍艦隊的重創打擊！",
          lose: "敵軍防空網仍存……善用 P-51 先掃蕩敵機，再以轟炸機直線重創停泊港內的船隻！",
        },
      };
    })(),

    /* 140. 1945 Liberation of Hong Kong Fleet Minesweeping (Aug 30, 1945) */
    hk_liberation_1945: (function() {
      const ds = makeDestroy(18, "超過 18 回合仍未能清除南丫海峽威脅、重光香港！");
      return {
        id: "hk_liberation_1945",
        name: "香港重光 · 1945 夏慤艦隊掃雷決戰",
        nameEn: "1945 LIBERATION OF HONG KONG · Harcourt's Fleet",
        year: 1945,
        location: "香港 · 南丫海峽與維多利亞港 (Lamma Channel, 1945)",
        flagP: "🇭🇰", flagA: "🇯🇵",
        playerSide: "英國太平洋艦隊（夏慤少將）",
        aiSide: "日軍「震洋」特攻快艇與殘餘艦隊",
        difficulty: 3,
        diffText: "★★★☆☆ 12×8 艦隊重光終章 —— 駕馭航母、巡洋艦、驅逐艦與艦載機突破水雷陣與震洋特攻，迎接香港重光！",
        theme: "pacific",
        kind: "destroy",
        cols: 12, rows: 8,
        terrain: [
          "c.p..pp..p.c",
          "~~~~~~~~~~~~",
          "~~r~~xx~~r~~",
          "~~~~~~~~~~~~",
          "~x~~r~~r~~x~",
          "~~~~~~~~~~~~",
          "~~~~~~~~~~~~",
          "m~~~~~~~~~~m",
        ],
        playerDir: -1, aiDir: 1,
        promotion: false,
        pieces: {
          player: [
            P("flagship", 6, 5), P("carrier", 6, 6), P("cruiser", 6, 4),
            P("destroyer", 6, 2), P("destroyer", 6, 9),
            P("fighter", 5, 3), P("fighter", 5, 8), P("mtb", 5, 1), P("mtb", 5, 10),
          ],
          ai: [
            P("flagship", 1, 5), P("destroyer", 1, 6), P("sub", 3, 4),
            P("mtb", 2, 1), P("mtb", 2, 3), P("mtb", 2, 8), P("mtb", 2, 10),
            P("kamikaze", 1, 2), P("kamikaze", 1, 9),
          ],
        },
        track: [
          { label: "日軍特攻艇與殘餘艦隊", side: "ai", types: ["mtb", "kamikaze", "sub", "destroyer"], total: 8, zeroGood: true },
          { label: "英國太平洋艦隊主力", side: "player", types: ["flagship", "carrier", "cruiser", "destroyer"], total: 5 },
        ],
        turnLimit: 18,
        briefing: "1945年8月30日，英國海軍少將夏慤（Cecil Harcourt）率領「不屈號」航母與太平洋艦隊駛入南丫海峽與維多利亞港接收香港！入港途中仍須慎防未清除水雷與日軍南丫島「震洋」自殺快艇的最後反撲——這一天，長達三年零八個月的黑暗終於迎來黎明。",
        objectiveText: "在 18 回合內肅清封鎖並擊沉敵方殘餘旗艦，正式重光香港！",
        loseText: "艦隊旗艦遭特攻擊沉，或超過 18 回合。",
        terrainNote: "全香港戰區最大 12×8 海域終章！海域遍佈水雷(x)與暗礁(r)，善用艦載機提前獵殺震洋特攻艇(mtb)與神風機。",
        forcesText: {
          player: "夏慤旗艦 · 不屈號航母 · 重巡×1 · 驅逐艦×2 · 艦載戰機×2 · 快艇×2",
          ai: "殘餘旗艦 · 驅逐艦×1 · 潛艇×1 · 震洋快艇×4 · 特攻機×2",
        },
        aiEval: ds.aiEval, endCheck: ds.endCheck,
        history: "1945年9月16日，日本駐港陸海軍在港督府簽署投降書，夏慤代表中英兩國受降，香港正式重光。每年和平紀念日市民仍齊聚和平紀念碑緬懷所有逝者。",
        resultText: {
          win: "「日落時分，旭日初昇，我們銘記他們。」夏慤艦隊凱旋駛入維多利亞港，香港正式重光！",
          lose: "南丫海峽仍有暗雷與特攻艇威脅……務必先以戰機清理特攻威脅再護送主力艦前進！",
        },
      };
    })(),
  };

  Object.assign(BATTLES, NEW_BATTLES);

  /* Register map coordinates, labels, theaters, and campaign order */
  const NEW_POS = {
    castle_itter:  { lon: 12.14, lat: 47.47, lx: 12, ly: 10, anchor: "start" },
    tengo:         { lon: 128.07, lat: 30.72, lx: 14, ly: 6, anchor: "start" },
    dambusters:    { lon: 8.06,  lat: 51.49, lx: 12, ly: -8, anchor: "start" },
    ortona:        { lon: 14.40, lat: 42.35, lx: 12, ly: 8, anchor: "start" },
    ghost_army:    { lon: 6.17,  lat: 49.12, lx: -12, ly: 14, anchor: "end" },
    tali_ihantala: { lon: 28.88, lat: 60.75, lx: 14, ly: -8, anchor: "start" },
    hk_shingmun:   { lon: 114.15, lat: 22.39, lx: 12, ly: -4, anchor: "start" },
    hk_lyemun:     { lon: 114.24, lat: 22.29, lx: 12, ly: 2, anchor: "start" },
    hk_aberdeen:   { lon: 114.15, lat: 22.24, lx: 12, ly: 6, anchor: "start" },
    hk_east_river: { lon: 114.27, lat: 22.38, lx: 12, ly: -6, anchor: "start" },
    hk_cicala:     { lon: 114.11, lat: 22.35, lx: -12, ly: -4, anchor: "end" },
    hk_kaitak:     { lon: 114.20, lat: 22.33, lx: 12, ly: -2, anchor: "start" },
    hk_taipo:      { lon: 114.18, lat: 22.43, lx: 12, ly: -8, anchor: "start" },
    hk_mountbutler:{ lon: 114.20, lat: 22.27, lx: 12, ly: 4, anchor: "start" },
    hk_repulsebay: { lon: 114.20, lat: 22.23, lx: 12, ly: 8, anchor: "start" },
    hk_leightonhill:{ lon: 114.18, lat: 22.27, lx: -12, ly: 4, anchor: "end" },
    hk_bennetshill:{ lon: 114.16, lat: 22.25, lx: -12, ly: 6, anchor: "end" },
    hk_lantau:     { lon: 113.99, lat: 22.26, lx: -12, ly: 4, anchor: "end" },
    hk_kaitak_1944:{ lon: 114.21, lat: 22.31, lx: 12, ly: 2, anchor: "start" },
    hk_liberation_1945:{ lon: 114.12, lat: 22.19, lx: -12, ly: 10, anchor: "end" },
  };
  const NEW_SHORT = {
    castle_itter: "奧地利·伊特爾堡",
    tengo: "東海·大和號特攻",
    dambusters: "魯爾·炸壩奇襲",
    ortona: "義大利·奧爾托納",
    ghost_army: "法國·幽靈軍團",
    tali_ihantala: "芬蘭·塔利伊漢塔拉",
    hk_shingmun: "香港·城門碉堡",
    hk_lyemun: "香港·鯉魚門",
    hk_aberdeen: "香港·香港仔突圍",
    hk_east_river: "香港·東江大營救",
    hk_cicala: "香港·蟬號藍巴勒",
    hk_kaitak: "香港·啟德空襲",
    hk_taipo: "香港·大埔道伏擊",
    hk_mountbutler: "香港·畢拿山反攻",
    hk_repulsebay: "香港·淺水灣傾城",
    hk_leightonhill: "香港·禮頓山巷戰",
    hk_bennetshill: "香港·班納山水塘",
    hk_lantau: "香港·大嶼山夜襲",
    hk_kaitak_1944: "香港·1944飛虎空襲",
    hk_liberation_1945: "香港·1945重光掃雷",
  };
  const NEW_PLACE = {
    castle_itter: "奧地利",
    tengo: "日本東海",
    dambusters: "德國魯爾",
    ortona: "義大利",
    ghost_army: "法盧邊境",
    tali_ihantala: "芬蘭",
    hk_shingmun: "香港",
    hk_lyemun: "香港",
    hk_aberdeen: "香港",
    hk_east_river: "香港",
    hk_cicala: "香港",
    hk_kaitak: "香港",
    hk_taipo: "香港",
    hk_mountbutler: "香港",
    hk_repulsebay: "香港",
    hk_leightonhill: "香港",
    hk_bennetshill: "香港",
    hk_lantau: "香港大嶼山",
    hk_kaitak_1944: "香港維港",
    hk_liberation_1945: "香港南丫海峽",
  };
  const NEW_THEATERS = {
    castle_itter: "europe",
    tengo: "pacific",
    dambusters: "europe",
    ortona: "europe",
    ghost_army: "europe",
    tali_ihantala: "east",
    hk_shingmun: "hk",
    hk_lyemun: "hk",
    hk_aberdeen: "hk",
    hk_east_river: "hk",
    hk_cicala: "hk",
    hk_kaitak: "hk",
    hk_taipo: "hk",
    hk_mountbutler: "hk",
    hk_repulsebay: "hk",
    hk_leightonhill: "hk",
    hk_bennetshill: "hk",
    hk_lantau: "hk",
    hk_kaitak_1944: "hk",
    hk_liberation_1945: "hk",
  };

  if (typeof MAP_POS !== "undefined") Object.assign(MAP_POS, NEW_POS);
  if (typeof SHORT_NAMES !== "undefined") Object.assign(SHORT_NAMES, NEW_SHORT);
  if (typeof PLACE_NAMES !== "undefined") Object.assign(PLACE_NAMES, NEW_PLACE);
  if (typeof BATTLE_THEATERS !== "undefined") Object.assign(BATTLE_THEATERS, NEW_THEATERS);
  if (typeof MAJOR_PINS !== "undefined") {
    MAJOR_PINS.add("castle_itter");
    MAJOR_PINS.add("tengo");
    MAJOR_PINS.add("dambusters");
    MAJOR_PINS.add("ghost_army");
  }
  if (typeof BATTLE_ORDER !== "undefined") {
    for (const id of [
      "dambusters", "ortona", "tali_ihantala", "ghost_army", "tengo", "castle_itter",
      "hk_shingmun", "hk_lyemun", "hk_aberdeen", "hk_east_river",
      "hk_kaitak", "hk_taipo", "hk_cicala", "hk_mountbutler", "hk_repulsebay",
      "hk_leightonhill", "hk_bennetshill", "hk_lantau", "hk_kaitak_1944", "hk_liberation_1945"
    ]) {
      if (!BATTLE_ORDER.includes(id)) BATTLE_ORDER.push(id);
    }
  }
  if (typeof BATTLE_HERO_MAP !== "undefined") {
    Object.assign(BATTLE_HERO_MAP, {
      castle_itter:  { p: ["patton", "bradley"], a: ["model", "rundstedt"] },
      tengo:         { p: ["spruance", "nimitz"], a: ["kurita", "yamamoto"] },
      dambusters:    { p: ["dowding", "montgomery"], a: ["kesselring", "model"] },
      ortona:        { p: ["montgomery", "leclerc"], a: ["kesselring", "student"] },
      ghost_army:    { p: ["bradley", "patton"], a: ["rundstedt", "model"] },
      tali_ihantala: { p: ["mannerheim"], a: ["govorov", "zhukov"] },
      hk_shingmun:   { p: ["maltby", "lawson"], a: ["sakai", "sano"] },
      hk_lyemun:     { p: ["rose", "wallis"], a: ["sano", "sakai"] },
      hk_aberdeen:   { p: ["chanchak", "maltby"], a: ["sakai", "sano"] },
      hk_east_river: { p: ["chanchak", "osborn"], a: ["sakai", "isogai"] },
      hk_cicala:     { p: ["rose", "chanchak"], a: ["sakai", "sano"] },
      hk_kaitak:     { p: ["dowding", "maltby"], a: ["sakai", "sano"] },
      hk_taipo:      { p: ["jones", "maltby"], a: ["sakai", "sano"] },
      hk_mountbutler:{ p: ["osborn", "lawson"], a: ["sano", "sakai"] },
      hk_repulsebay: { p: ["maltby", "wallis"], a: ["sano", "sakai"] },
      hk_leightonhill:{ p: ["wallis", "jones"], a: ["sakai", "sano"] },
      hk_bennetshill:{ p: ["maltby", "rose"], a: ["sano", "sakai"] },
      hk_lantau:     { p: ["chanchak", "osborn"], a: ["isogai", "sakai"] },
      hk_kaitak_1944:{ p: ["chennault", "chanchak"], a: ["isogai", "sakai"] },
      hk_liberation_1945:{ p: ["chanchak", "cunningham"], a: ["isogai", "sakai"] },
    });
  }

  /* ========================================================================
   * 3B. Literary & Poetic Epigraphs (Wartime Poems & Literature in Briefings)
   * ======================================================================== */
  window.BATTLE_QUOTES = {
    hk_repulsebay: {
      zh: "香港的陷落成全了她。但是在這不可理喻的世界裡，誰知道甚麼是因，甚麼是果？誰知道呢？也許就因為要成全她，一個大都市傾覆了。",
      en: "Hong Kong's fall had brought her fulfillment. Yet in this unreasonable world, who can tell cause from effect?",
      by: "張愛玲《傾城之戀》（1943 · 淺水灣酒店）",
    },
    hk_cicala: {
      zh: "雖然我們如今已不如往昔強健，無法撼動天地，但我們仍是我們——一顆顆堅毅的心靈，奮力追求、探尋、絕不屈服。",
      en: "To strive, to seek, to find, and not to yield.",
      by: "丁尼生〈尤利西斯〉(Alfred, Lord Tennyson, Ulysses)",
    },
    hk_kaitak: {
      zh: "我已掙脫大地的沉重束縛，駕著銀翼在歡笑的雲霄起舞……伸手便能觸碰上帝的容顏。",
      en: "Oh! I have slipped the surly bonds of Earth / And danced the skies on laughter-silvered wings.",
      by: "約翰·馬吉〈高飛〉(John Gillespie Magee Jr., High Flight, 1941)",
    },
    hk_taipo: {
      zh: "辛苦遭逢起一經，干戈寥落四周星。……人生自古誰無死，留取丹心照汗青。",
      en: "What man since time began has escaped death? Let a loyal heart shine forever in the pages of history.",
      by: "文天祥〈過零丁洋〉",
    },
    hk_mountbutler: {
      zh: "我們把火炬交到你垂落的手中，請高高舉起；若你背棄了我們這些長眠者，我們便無法安息。",
      en: "To you from failing hands we throw / The torch; be yours to hold it high.",
      by: "約翰·麥克雷〈在法蘭德斯戰場〉(John McCrae, In Flanders Fields)",
    },
    hk_leightonhill: {
      zh: "如果我死在這裡，朋友啊，不要悲傷，我會永遠地生存，在你們的心上。",
      en: "If I die here, my friend, do not grieve; I will live forever in your heart.",
      by: "戴望舒〈獄中題壁〉（1942 · 寫於香港域多利監獄）",
    },
    hk_bennetshill: {
      zh: "若我陣亡，只需這樣想著：在這片異國的土地上，有一個角落永遠屬於我們所守護的家園。",
      en: "If I should die, think only this of me: / That there's some corner of a foreign field / That is for ever England.",
      by: "魯伯特·布魯克〈戰士〉(Rupert Brooke, The Soldier)",
    },
    hk_lantau: {
      zh: "新的年歲帶給我們新的希望。祝福！我們的土地，血染的土地，焦土上會有新的萌芽。",
      en: "The new year brings us new hope. Blessed be our land—upon scorched earth, new shoots shall rise.",
      by: "戴望舒〈元日祝福〉（1942 · 寫於日據香港）",
    },
    hk_kaitak_1944: {
      zh: "劍外忽傳收薊北，初聞涕淚滿衣裳。……白日放歌須縱酒，青春作伴好還鄉。",
      en: "News suddenly comes of our northern lands reclaimed; my tears wet my robe before I sing aloud toward home.",
      by: "杜甫〈聞官軍收河南河北〉",
    },
    hk_liberation_1945: {
      zh: "他們永遠不會老去，不像我們留存於世的人漸漸衰老。歲月無法令他們疲憊……每當日落與清晨，我們必將銘記他們。",
      en: "They shall grow not old, as we that are left grow old... At the going down of the sun and in the morning / We will remember them.",
      by: "勞倫斯·比尼恩〈致陣亡者〉(Laurence Binyon, For the Fallen · 和平紀念日誦詩)",
    },
    hk_stanley: {
      zh: "我們將在海灘作戰，在登陸場作戰，在田野與街道作戰，在山丘作戰——我們絕不投降。",
      en: "We shall fight on the beaches, we shall fight in the fields and in the streets, we shall fight in the hills; we shall never surrender.",
      by: "溫斯頓·邱吉爾（1940 下議院演說）",
    },
    hk_wongnaichung: {
      zh: "誠既勇兮又以武，終剛強兮不可凌。身既死兮神以靈，魂魄毅兮為鬼雄。",
      en: "Though their bodies fall, their spirit stands immortal—heroes among ghosts.",
      by: "屈原〈國殤〉",
    },
    dunkirk: {
      zh: "奇蹟並非從天而降，而是無數無名小船劃過英吉利海峽暗夜浪花所拼出的信念。",
      en: "We shall go on to the end... until, in God's good time, the New World steps forth to the rescue and the liberation of the old.",
      by: "溫斯頓·邱吉爾（1940 敦克爾克演說）",
    },
    bob: {
      zh: "人類戰爭史上，從未有這麼多人欠這麼少人如此之多。",
      en: "Never in the field of human conflict was so much owed by so many to so few.",
      by: "溫斯頓·邱吉爾（1940 不列顛空戰）",
    },
    stalingrad: {
      zh: "伏爾加河對岸已沒有我們的土地。每一座焦黑的斷垣，都是保衛家園的最後堡壘。",
      en: "There is no land for us beyond the Volga.",
      by: "瓦西里·崔可夫（史達林格勒第62集團軍）",
    },
    shanghai: {
      zh: "但使龍城飛將在，不教胡馬度陰山。",
      en: "While the steadfast guardians stand upon the ramparts, no invader may pass unchallenged.",
      by: "王昌齡〈出塞〉",
    },
  };

  /* ========================================================================
   * 4. Gameplay 2.0: 12 Historical Pre-Battle Tactical Dilemmas (ZH / EN)
   * ======================================================================== */
  window.BATTLE_DILEMMAS = {
    dday: {
      promptZh: "諾曼第登陸前夕 · 戰術二選一", promptEn: "D-Day Operational Choice",
      a: { id: "a", titleZh: "加強夜間空降滲透", titleEn: "Heavy Airborne Drop",
        descZh: "開局額外空降 1 隊王牌突擊隊，協助側翼包抄。", descEn: "Deploy 1 extra veteran Commando at Turn 1.",
        effect: { spawn: "commando" } },
      b: { id: "b", titleZh: "延長艦炮火力準備", titleEn: "Extended Naval Barrage",
        descZh: "開局 +30 CP 戰意並獲得 2 回合遠程防彈掩護。", descEn: "+30 starting CP & 2-turn cover.",
        effect: { cp: 30, cover: 2 } },
    },
    kursk: {
      promptZh: "庫斯克堡壘行動 · 戰術二選一", promptEn: "Kursk Defensive Choice",
      a: { id: "a", titleZh: "先發制人反砲火準備", titleEn: "Pre-Emptive Counter-Barrage",
        descZh: "開局 +35 CP 戰意並追加 1 次統帥部指令。", descEn: "+35 starting CP & +1 Commander Order.",
        effect: { cp: 35, orders: 1 } },
      b: { id: "b", titleZh: "加厚工兵防線與掩體", titleEn: "Deep Trench Fortifications",
        descZh: "開局增派 1 隊戰鬥工兵並享 2 回合掩護。", descEn: "Deploy 1 veteran Engineer & 2-turn cover.",
        effect: { spawn: "engineer", cover: 2 } },
    },
    midway: {
      promptZh: "中途島特遣艦隊 · 戰術二選一", promptEn: "Midway Strike Doctrine",
      a: { id: "a", titleZh: "優先護航防空編隊", titleEn: "CAP Fighter Screen",
        descZh: "開局增援 1 架王牌戰機並獲得 2 回合掩護。", descEn: "Launch 1 extra veteran Fighter & 2-turn cover.",
        effect: { spawn: "fighter", cover: 2 } },
      b: { id: "b", titleZh: "孤注一擲全機俯衝", titleEn: "All-Out Dive Strike",
        descZh: "開局增援 1 架王牌轟炸機與 +20 CP 戰意。", descEn: "Launch 1 extra veteran Bomber & +20 CP.",
        effect: { spawn: "bomber", cp: 20 } },
    },
    stalingrad: {
      promptZh: "史達林格勒伏爾加防線 · 戰術二選一", promptEn: "Stalingrad Defense Choice",
      a: { id: "a", titleZh: "夜間渡河增援近衛軍", titleEn: "Volga Night Reinforcements",
        descZh: "開局增派 1 隊王牌步兵投入廢墟巷戰。", descEn: "Deploy 1 extra veteran Infantry in the ruins.",
        effect: { spawn: "infantry" } },
      b: { id: "b", titleZh: "喀秋莎火箭急襲準備", titleEn: "Katyusha Fire Plan",
        descZh: "開局 +30 CP 戰意並強化 2 回合掩護。", descEn: "+30 starting CP & 2-turn cover.",
        effect: { cp: 30, cover: 2 } },
    },
    pearl: {
      promptZh: "珍珠港緊急警戒 · 戰術二選一", promptEn: "Pearl Harbor Alert Choice",
      a: { id: "a", titleZh: "哈萊瓦機場戰機搶昇", titleEn: "Scramble Fighters",
        descZh: "開局緊急昇空 1 架王牌戰機攔截。", descEn: "Deploy 1 veteran Fighter immediately.",
        effect: { spawn: "fighter" } },
      b: { id: "b", titleZh: "港區高射砲全力織網", titleEn: "Full AA Curtain",
        descZh: "開局 +25 CP 並獲得 3 回合防彈掩護。", descEn: "+25 CP & 3-turn AA cover.",
        effect: { cp: 25, cover: 3 } },
    },
    dunkirk: {
      promptZh: "發電機行動 · 戰術二選一", promptEn: "Dunkirk Dynamo Choice",
      a: { id: "a", titleZh: "皇家空軍巡航掩護", titleEn: "RAF Air Umbrella",
        descZh: "開局獲得 1 架戰機與 2 回合掩護。", descEn: "Deploy 1 veteran Fighter & 2-turn cover.",
        effect: { spawn: "fighter", cover: 2 } },
      b: { id: "b", titleZh: "海軍艦隊加緊撤運", titleEn: "Priority Naval Lift",
        descZh: "開局 +30 CP 戰意並追加 1 次指令。", descEn: "+30 CP & +1 Commander Order.",
        effect: { cp: 30, orders: 1 } },
    },
    alamein: {
      promptZh: "阿拉曼超級衝鋒 · 戰術二選一", promptEn: "El Alamein Choice",
      a: { id: "a", titleZh: "秘密部署假坦克欺敵", titleEn: "Operation Bertram Decoy",
        descZh: "開局在前線多放 1 輛充氣假坦克誘敵！", descEn: "Place 1 inflatable decoy Tank to lure Rommel!",
        effect: { spawn: "tank", decoy: true, cp: 15 } },
      b: { id: "b", titleZh: "工兵夜間精準掃雷", titleEn: "Night Mine-Clearing",
        descZh: "開局增派 1 隊王牌工兵並獲 +15 CP。", descEn: "Deploy 1 veteran Engineer & +15 CP.",
        effect: { spawn: "engineer", cp: 15 } },
    },
    bulge: {
      promptZh: "巴斯托涅雪夜防禦 · 戰術二選一", promptEn: "Bastogne Winter Choice",
      a: { id: "a", titleZh: "空投物資與醫療包", titleEn: "Clear-Sky Airdrop",
        descZh: "開局 +30 CP 戰意並獲 2 回合掩護。", descEn: "+30 CP & 2-turn cover.",
        effect: { cp: 30, cover: 2 } },
      b: { id: "b", titleZh: "反戰車突擊隊伏擊", titleEn: "Ambush Tank Hunters",
        descZh: "開局增派 1 隊王牌突擊隊伏擊林道。", descEn: "Deploy 1 veteran Commando on the flank.",
        effect: { spawn: "commando" } },
    },
    iwojima: {
      promptZh: "硫磺島搶灘計畫 · 戰術二選一", promptEn: "Iwo Jima Assault Choice",
      a: { id: "a", titleZh: "海軍艦砲洗地壓制", titleEn: "Heavy Fleet Barrage",
        descZh: "開局 +35 CP 戰意並享 2 回合掩護。", descEn: "+35 CP & 2-turn cover.",
        effect: { cp: 35, cover: 2 } },
      b: { id: "b", titleZh: "爆破工兵組先遣登陸", titleEn: "Demolition Sappers",
        descZh: "開局增派 1 隊王牌工兵清理火山碉堡。", descEn: "Deploy 1 veteran Engineer.",
        effect: { spawn: "engineer" } },
    },
    berlin: {
      promptZh: "柏林總攻方案 · 戰術二選一", promptEn: "Berlin Final Push Choice",
      a: { id: "a", titleZh: "近衛裝甲突擊分隊", titleEn: "Guards Armored Spearhead",
        descZh: "開局增援 1 隊王牌戰鬥工兵破除街壘。", descEn: "Deploy 1 veteran Engineer.",
        effect: { spawn: "engineer" } },
      b: { id: "b", titleZh: "全線重砲齊射開道", titleEn: "Artillery Preparation",
        descZh: "開局 +35 CP 戰意並獲 2 回合掩護。", descEn: "+35 CP & 2-turn cover.",
        effect: { cp: 35, cover: 2 } },
    },
    castle_itter: {
      promptZh: "伊特爾堡奇蹟聯防 · 戰術二選一", promptEn: "Castle Itter Choice",
      a: { id: "a", titleZh: "法國要人持槍協防", titleEn: "Arm the VIP Defenders",
        descZh: "開局增派 1 隊步兵強化古堡內院。", descEn: "Deploy 1 veteran Infantry inside the keep.",
        effect: { spawn: "infantry" } },
      b: { id: "b", titleZh: "加築中世紀石牆掩體", titleEn: "Fortify Stone Walls",
        descZh: "開局 +25 CP 並獲得 3 回合掩護。", descEn: "+25 CP & 3-turn cover.",
        effect: { cp: 25, cover: 3 } },
    },
    ghost_army: {
      promptZh: "幽靈軍團欺敵方案 · 戰術二選一", promptEn: "Ghost Army Deception Choice",
      a: { id: "a", titleZh: "加充第 3 輛假坦克", titleEn: "Extra Inflatable Tank",
        descZh: "開局再增設 1 輛充氣假坦克誘敵爆破！", descEn: "Deploy a 3rd inflatable decoy Tank!",
        effect: { spawn: "tank", decoy: true, cp: 15 } },
      b: { id: "b", titleZh: "擴音車心理干擾", titleEn: "Sonic Deception Blast",
        descZh: "開局 +35 CP 戰意並獲 2 回合掩護。", descEn: "+35 CP & 2-turn cover.",
        effect: { cp: 35, cover: 2 } },
    },
  };

  /* ========================================================================
   * 5. Curated Quick-Pick Playlists for War Room Sidebar
   * ======================================================================== */
  window.CURATED_PLAYLISTS = {
    starter: {
      id: "starter", label: "🌱 新手入門",
      ids: ["dunkirk", "dambusters", "tengo", "ortona", "midway"],
    },
    quirky: {
      id: "quirky", label: "🎈 奇葩趣味",
      ids: ["ghost_army", "castle_itter", "dambusters", "ortona", "stnazaires"],
    },
    hardcore: {
      id: "hardcore", label: "🔥 硬核名戰",
      ids: ["stalingrad", "kursk", "dday", "bulge", "hk_wongnaichung"],
    },
  };

  /* ========================================================================
   * 6. Real-Data Difficulty Calibration (from 50,000+ simulated games)
   * ======================================================================== */
  const DIFF_CALIBRATION = {
    malaya_sea: 5, compass: 5, malta: 5, kunlunguan: 5, seelow: 5, xinkou: 5,
    manila: 5, rzhev: 5, hk_devil: 5, market: 4, ghost_army: 4, leningrad: 4,
    remagen: 4, yenangyaung: 4, dambusters: 2, tengo: 2, castle_itter: 2,
    nanjing: 2, pearl: 2, coral: 3, ortona: 3, tali_ihantala: 2,
  };
  for (const [id, d] of Object.entries(DIFF_CALIBRATION)) {
    if (BATTLES[id]) BATTLES[id].difficulty = d;
  }
})();
