/* ==========================================================================
 * 烽煙棋局 · 全戰役史實重塑與去模板化引擎 (Plan A + Plan B Historical Redesign)
 * - 修復所有無解關卡（4 場護航戰、硫磺島/塔拉瓦極端失衡、不列顛空戰滯留突擊隊）
 * - 消除所有年代與地理穿幫（沙漠/內陸驅逐艦、1931/39喀秋莎、拉多加湖戰列艦、1943神風機）
 * - 徹底打破 17 套複製模板：為 81 場擴充戰役賦予獨特地形、史實編制與防塞車開局走廊
 * - 絕不改動 map-renderer.js 連續實景戰鬥地圖渲染
 * ========================================================================== */
"use strict";

(function() {
  if (typeof BATTLES === "undefined") return;

  function summarizeForces(list) {
    const cnt = {};
    for (const p of list) cnt[p.type] = (cnt[p.type] || 0) + 1;
    const parts = [];
    let kingLabel = "";
    for (const [t, n] of Object.entries(cnt)) {
      const def = (typeof PIECE_DEFS !== "undefined" && PIECE_DEFS[t]) ? PIECE_DEFS[t] : { name: t };
      if (def.isKing) { kingLabel = def.name; continue; }
      parts.push(`${def.name}×${n}`);
    }
    if (kingLabel) parts.push(kingLabel);
    return parts.join(" · ");
  }

  /* Reusable objective & AI evaluators (cleanly parameterized, zero duplication) */
  function makeConvoySpec(evacRow, evacNeed, evacLabel) {
    return {
      zones: { evacRow, evacNeed, evacTypes: ["transport"], evacLabel: evacLabel || "護航抵達運輸船" },
      aiEval(st) {
        let v = -st.evac * 260;
        for (const p of piecesOf(st, "player")) {
          if (p.type === "transport") v -= (7 - Math.abs(evacRow - p.r)) * 22;
        }
        return v;
      },
      endCheck(st) {
        if (st.evac >= evacNeed) return { result: "win", reason: `成功護送 ${st.evac} 艘運輸船突破封鎖安全抵達！` };
        const aliveT = piecesOf(st, "player").filter(p => p.type === "transport").length;
        if (st.evac + aliveT < evacNeed) return { result: "lose", reason: "運輸船團遭嚴重摧毀，已無足夠船隻完成補給任務。" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: `超過 ${st.battle.turnLimit} 回合時限，僅 ${st.evac}/${evacNeed} 艘抵達。` };
        return null;
      },
    };
  }

  function makeHoldZoneEval(coords) {
    return function(st) {
      let v = -st.playerTurns * 7;
      for (const [zr, zc] of coords) {
        const occ = st.board[zr] && st.board[zr][zc];
        if (occ && occ.side === "ai") v += 130;
        else if (occ && occ.side === "player") v -= 35;
      }
      return v;
    };
  }

  function makeCaptureFlagsSpec(coords, needCount, labelTxt) {
    const need = needCount || coords.length;
    return {
      zones: { flags: coords },
      aiEval(st) {
        let v = 0;
        for (const [fr, fc] of coords) {
          const occ = st.board[fr] && st.board[fr][fc];
          if (occ && occ.side === "ai") v += 60;
          else if (occ && occ.side === "player") v -= 75;
        }
        return v;
      },
      endCheck(st) {
        let held = 0;
        for (const [fr, fc] of coords) {
          const occ = st.board[fr] && st.board[fr][fc];
          if (occ && occ.side === "player") held++;
        }
        if (held >= need) {
          const msg = need < coords.length
            ? `${labelTxt || "戰略要地"}：已成功奪取 ${held}/${coords.length} 處核心據點！`
            : `${labelTxt || "戰略要地"}已全部奪取控制！`;
          return { result: "win", reason: msg };
        }
        if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: `超過 ${st.battle.turnLimit} 回合，未能攻佔目標據點。` };
        return null;
      },
    };
  }

  function makeHuntTypesSpec(types, winMsg) {
    return {
      aiEval(st) {
        let v = 0;
        for (const p of piecesOf(st, "ai")) if (types.includes(p.type)) v += 45;
        return v;
      },
      endCheck(st) {
        const rem = piecesOf(st, "ai").filter(p => types.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: winMsg || "敵軍關鍵主力部隊已被全數殲滅！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: `超過 ${st.battle.turnLimit} 回合，仍有 ${rem} 支敵軍主力未肅清。` };
        return null;
      },
    };
  }

  function makeSurviveZoneSpec(coords, surviveMsg, loseMsg) {
    return {
      zones: { flags: coords },
      aiEval: makeHoldZoneEval(coords),
      endCheck(st) {
        const lostAll = coords.length > 0 && coords.every(([r, c]) => st.board[r] && st.board[r][c] && st.board[r][c].side === "ai");
        if (lostAll) return { result: "lose", reason: loseMsg || "核心防線要點全部淪陷！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: surviveMsg || `成功堅守防線滿 ${st.battle.turnLimit} 回合！` };
        return null;
      },
    };
  }

  function patchBattle(id, spec) {
    const b = BATTLES[id];
    if (!b) return;
    const rows = spec.terrain.length;
    const cols = spec.terrain[0].length;
    const kind = spec.kind || b.kind;
    let tLimit = spec.turnLimit || b.turnLimit;
    if (kind === "zone" && tLimit && tLimit < 26) tLimit = 26;
    if (kind === "hunt" && tLimit && tLimit < 24) tLimit = 24;
    const out = Object.assign(b, {
      turnLimit: tLimit,
      cols, rows,
      terrain: spec.terrain,
      playerDir: spec.playerDir != null ? spec.playerDir : -1,
      aiDir: spec.aiDir != null ? spec.aiDir : 1,
      promotion: spec.promotion != null ? spec.promotion : b.promotion,
      promoRows: spec.promoRows !== undefined ? spec.promoRows : b.promoRows,
      kind: spec.kind || b.kind,
      turnLimit: spec.turnLimit || b.turnLimit,
      pieces: { player: spec.player, ai: spec.ai },
      forcesText: { player: summarizeForces(spec.player), ai: summarizeForces(spec.ai) },
    });
    if (spec.zones !== undefined) out.zones = spec.zones;
    if (spec.track !== undefined) out.track = spec.track;
    if (spec.terrainNote) out.terrainNote = spec.terrainNote;
    if (spec.objectiveText) out.objectiveText = spec.objectiveText;
    if (spec.diffText) out.diffText = spec.diffText;
    if (spec.briefing) out.briefing = spec.briefing;
    if (spec.aiEval) out.aiEval = spec.aiEval;
    if (spec.endCheck) out.endCheck = spec.endCheck;
    if (spec.resultText) out.resultText = spec.resultText;
  }

  /* ========================================================================
   * PLAN A: Fix Unplayable, Severely Unbalanced & Anachronistic Battles
   * ======================================================================== */

  /* 1. leningrad — 1941 Lake Ladoga Ice Road / Coastal Supply (NO battleships or ocean subs!) */
  (function() {
    const cv = makeConvoySpec(7, 2, "抵達列寧格勒補給船");
    patchBattle("leningrad", {
      kind: "evac", turnLimit: 24, promotion: false, playerDir: 1, aiDir: 1,
      terrain: [
        "..p~~~p...",
        "w.c~~~~~w.",
        "wwi~~i~~r~",
        "w~~.~~i.ww",
        "wr~i~~~~~w",
        "w~~iii~iww",
        "wwp~~~p~ww",
        "wc~~~~~ww.",
      ],
      player: [
        P("hq", 6, 0), P("transport", 1, 3), P("transport", 1, 4), P("transport", 1, 5), P("transport", 2, 4),
        P("mtb", 2, 3), P("mtb", 2, 6), P("fighter", 2, 1), P("fighter", 3, 8),
        P("katyusha", 7, 8), P("infantry", 6, 2), P("infantry", 5, 5), P("infantry", 7, 1),
      ],
      ai: [
        P("hq", 3, 9), P("artillery", 1, 0), P("artillery", 5, 9), P("tank", 3, 0),
        P("mtb", 4, 2), P("mtb", 4, 6), P("bomber", 2, 9), P("fighter", 5, 0),
        P("infantry", 1, 2), P("infantry", 3, 3), P("infantry", 5, 4), P("infantry", 5, 8),
      ],
      zones: cv.zones, aiEval: cv.aiEval, endCheck: cv.endCheck,
      track: [{ label: "已達補給船", side: "player", types: ["transport"], total: 4 }],
      objectiveText: "在 18 回合內，護送至少 2 艘拉多加湖補給運輸船沿冰湖航道駛抵第 8 列列寧格勒南岸母港（或將死德軍指揮部）。",
      terrainNote: "真實拉多加湖水路與冰路(i)地形（移除原版不合理的戰列艦與遠洋潛艇）：南岸已開通水路接船泊位，兩岸設冰上守備與喀秋莎支援。",
    });
  })();

  /* 2. malta — 1942 Operation Pedestal Convoy to Valletta Harbour */
  (function() {
    const cv = makeConvoySpec(7, 2, "駛入瓦萊塔港運輸船");
    patchBattle("malta", {
      kind: "evac", turnLimit: 24, promotion: false, playerDir: 1, aiDir: 1,
      terrain: [
        "aa~~~~~~aa",
        "~~r~~~~r~~",
        "~~~~c~~~~~",
        "~r~~~~~~r~",
        "~~~~~~s~~~",
        "~~r~~~~~~~",
        "~p~~~~~p~~",
        "~B~~B~~~B~",
      ],
      /* Row 7 has wide open water channels between c1,c4,c8 coastal batteries so transports can reach row 7! */
      player: [
        P("flagship", 0, 4), P("carrier", 0, 2), P("cruiser", 1, 4),
        P("destroyer", 2, 3), P("destroyer", 2, 5), P("destroyer", 1, 7),
        P("transport", 1, 3), P("transport", 1, 5), P("transport", 1, 6), P("transport", 2, 6),
        P("fighter", 1, 1), P("fighter", 1, 8),
      ],
      ai: [
        P("flagship", 3, 9), P("cruiser", 3, 7), P("sub", 4, 2), P("sub", 5, 7),
        P("mtb", 4, 1), P("mtb", 4, 8), P("bomber", 2, 0), P("bomber", 2, 9),
        P("fighter", 3, 0), P("fighter", 3, 8),
      ],
      zones: cv.zones, aiEval: cv.aiEval, endCheck: cv.endCheck,
      track: [{ label: "俄亥俄號等船團", side: "player", types: ["transport"], total: 4 }],
      objectiveText: "在 18 回合內，掩護至少 2 艘「基石行動」補給運輸船穿過軸心海空封鎖，駛入第 8 列馬耳他瓦萊塔水域（或擊沉敵方旗艦）。",
      terrainNote: "地中海馬耳他海峽：島礁(s)與暗礁(r)散佈中央，底排瓦萊塔港口航道暢通，運輸船踏上最後一列水格即安全入港。",
    });
  })();

  /* 3. malaya_sea — 1941 Force Z (Prince of Wales & Repulse vs IJN Land-Based Torpedo Bombers) */
  (function() {
    const cv = makeConvoySpec(7, 2, "突圍南下運輸船");
    patchBattle("malaya_sea", {
      kind: "evac", turnLimit: 22, promotion: false, playerDir: 1, aiDir: 1,
      terrain: [
        "~~~~~~~~~~",
        "~f~~~~~~r~",
        "~~b~~~~~~~",
        "~~~~~~~~~~",
        "~b~~~r~~~~",
        "~~~~~~~~~~",
        "~~s~~~~~~~",
        "~~~~~~~~~~",
      ],
      player: [
        P("flagship", 0, 4), P("battleship", 0, 7),
        P("destroyer", 2, 3), P("destroyer", 2, 5), P("destroyer", 1, 7),
        P("transport", 0, 3), P("transport", 1, 5), P("transport", 1, 4),
        P("fighter", 2, 6),
      ],
      ai: [
        P("flagship", 5, 9), P("cruiser", 4, 7), P("cruiser", 4, 8),
        P("sub", 4, 2), P("sub", 5, 4),
        P("bomber", 2, 9), P("bomber", 3, 9), P("bomber", 4, 9),
        P("fighter", 2, 8), P("fighter", 4, 6),
      ],
      zones: cv.zones, aiEval: cv.aiEval, endCheck: cv.endCheck,
      track: [{ label: "Z艦隊運輸船", side: "player", types: ["transport"], total: 3 }, { label: "日軍陸攻轟炸機", side: "ai", types: ["bomber"], total: 3, zeroGood: true }],
      objectiveText: "在缺乏航母掩護下，掩護 2 艘運輸船突破九六/一式陸攻魚雷機群南下駛抵第 8 列安全海域（或擊沉日軍旗艦）。",
      terrainNote: "重現 1941 年 12 月關丹外海史實：皇家海軍「威爾斯親王號」與「卻敵號」無航母伴隨，僅 1 架岸基戰機馳援，須善用驅逐艦防空並護送運輸船南撤。",
    });
  })();

  /* 4. bismarcksea — 1943 Allied Skip-Bombers & PT Boats Annihilate IJN Convoy! */
  (function() {
    const ht = makeHuntTypesSpec(["transport"], "萊城增援船團 4 艘日軍運輸船已被全數擊沉！");
    patchBattle("bismarcksea", {
      kind: "hunt", turnLimit: 16, promotion: false, playerDir: -1, aiDir: 1,
      terrain: [
        "~~~~~~~~~~",
        "~r~~~~~~~~",
        "~~~~~r~~~~",
        "~~b~~~~~r~",
        "~f~~~~b~~~",
        "~~~~r~~~~~",
        "~~~~~~~~~~",
        "~~p~~~~p~~",
      ],
      player: [
        P("flagship", 6, 4), P("destroyer", 5, 5),
        P("mtb", 4, 2), P("mtb", 4, 7), P("mtb", 5, 3), P("mtb", 5, 7),
        P("bomber", 6, 2), P("bomber", 6, 6), P("bomber", 6, 8),
        P("fighter", 5, 2), P("fighter", 5, 8),
      ],
      ai: [
        P("flagship", 0, 4),
        P("transport", 1, 2), P("transport", 1, 4), P("transport", 1, 6), P("transport", 1, 8),
        P("destroyer", 2, 3), P("destroyer", 2, 6), P("destroyer", 2, 8),
        P("fighter", 0, 2), P("fighter", 0, 8),
      ],
      zones: {}, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "日軍萊城運輸船", side: "ai", types: ["transport"], total: 4, zeroGood: true }],
      objectiveText: "在 16 回合內以美澳「跳彈轟炸機」與 PT 魚雷快艇全數擊沉日軍 4 艘增援運輸船（或擊沉護航旗艦）！",
      terrainNote: "真實史實逆轉視角：俾斯麥海海戰由盟軍第五航空隊 B-25 轟炸機與魚雷快艇主導圍獵日軍船團，無需再把運輸船當作我軍。",
    });
  })();

  /* 5. iwojima — Fix 6.46x imbalance by giving Kuribayashi authentic Mt. Suribachi cave guns & AT defense */
  patchBattle("iwojima", {
    kind: "zone", turnLimit: 30, promotion: true, promoRows: { player: 2 },
    terrain: [
      "~~~~~~~~~",
      "~~~~~~~~~",
      "~bB.B.Bb~",
      "~.dBd.B.~",
      "~~ddddd~~",
      "~~dbbbd~~",
      "~~dmcmd~~",
      "~~~~~~~~~",
    ],
    player: [
      P("flagship", 7, 4), P("battleship", 7, 1), P("battleship", 7, 7),
      P("destroyer", 6, 1), P("destroyer", 6, 8),
      P("fighter", 6, 0), P("bomber", 5, 0),
      P("tank", 4, 4), P("engineer", 5, 2), P("engineer", 5, 6),
      P("commando", 5, 3), P("commando", 5, 5),
      P("infantry", 4, 2), P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 4, 6),
    ],
    ai: [
      P("hq", 2, 4),
      P("artillery", 2, 2), P("artillery", 2, 6),
      P("mortar", 3, 2), P("mortar", 3, 6),
      P("td", 3, 4), P("engineer", 3, 1), P("engineer", 3, 7),
      P("commando", 2, 1), P("commando", 2, 7),
      P("infantry", 3, 3), P("infantry", 3, 5), P("infantry", 2, 3), P("infantry", 2, 5),
    ],
    zones: { bunkers: [[2, 3], [2, 5], [3, 3]] },
    track: [
      { label: "日軍坑道主力", side: "ai", types: ["artillery", "mortar", "td", "commando"], total: 7, zeroGood: true },
      { label: "日軍守備步兵", side: "ai", types: ["infantry", "engineer"], total: 6 },
    ],
    terrainNote: "重整戰力平衡：栗林忠道於摺鉢山與千鳥機場坑道部署了隱蔽重炮、迫擊炮與九七式反戰車炮陣地，配合三座主碉堡形成交叉火網。",
  });

  /* 6. tarawa — Fix 1.95x imbalance with Japanese coastal guns + balanced US Marines */
  patchBattle("tarawa", {
    kind: "zone", turnLimit: 26, promotion: true, promoRows: { player: 1 },
    terrain: [
      "~~~~~~~~~~",
      "~~B.cBc.B~",
      "~b.t.F.t.b",
      "~bx.b.b.xb",
      "~rrrrrrrr~",
      "~~~~~~~~~~",
      "~~~~~~~~~~",
      "~~~~~~~~~~",
    ],
    player: [
      P("flagship", 7, 4), P("battleship", 7, 1), P("cruiser", 7, 8),
      P("destroyer", 6, 2), P("destroyer", 6, 7),
      P("fighter", 6, 3), P("bomber", 6, 6),
      P("engineer", 4, 3), P("engineer", 4, 6),
      P("commando", 4, 2), P("commando", 4, 7),
      P("infantry", 4, 1), P("infantry", 4, 4), P("infantry", 4, 5), P("infantry", 4, 8),
      P("tank", 3, 4),
    ],
    ai: [
      P("hq", 1, 4),
      P("artillery", 1, 3), P("artillery", 1, 7),
      P("mortar", 2, 2), P("mortar", 2, 7),
      P("tank", 2, 4), P("td", 1, 6),
      P("engineer", 2, 3), P("engineer", 2, 5),
      P("infantry", 1, 2), P("infantry", 1, 5), P("infantry", 2, 1), P("infantry", 2, 8), P("infantry", 3, 1), P("infantry", 3, 7),
    ],
    zones: { bunkers: [[1, 2], [1, 5], [1, 8]], flags: [[2, 4]] },
    track: [{ label: "日軍守備隊", side: "ai", types: ["artillery", "mortar", "tank", "td", "infantry"], total: 12 }],
  });

  /* 7. bob — Battle of Britain: Replace stranded land commando behind Channel wall with Hurricanes/Spitfires */
  patchBattle("bob", {
    kind: "survive", turnLimit: 14, promotion: false,
    terrain: [
      "..c...c..",
      ".f.aFa.f.",
      ".c..f..c.",
      "bbbbbbbbb",
      "~~~~~~~~~",
      "~~~~~~~~~",
      "bbbbbbbbb",
      ".a..c..a.",
    ],
    player: [
      P("hq", 0, 4),
      P("fighter", 1, 2), P("fighter", 1, 6), P("fighter", 2, 1), P("fighter", 2, 7),
      P("fighter", 2, 3), P("fighter", 2, 5),
      P("bomber", 0, 2), P("artillery", 1, 4), P("destroyer", 4, 7),
    ],
    ai: [
      P("hq", 7, 4),
      P("bomber", 6, 1), P("bomber", 6, 3), P("bomber", 6, 5), P("bomber", 6, 7),
      P("fighter", 6, 2), P("fighter", 6, 6), P("fighter", 7, 2), P("fighter", 7, 6),
    ],
    zones: { flags: [[1, 4]] },
    track: [{ label: "皇家空軍戰機", side: "player", types: ["fighter"], total: 6 }, { label: "德軍轟炸機", side: "ai", types: ["bomber"], total: 4, zeroGood: true }],
    objectiveText: "在 14 回合內擊落德軍全部 4 架轟炸機，或撐過 14 回合迫使德國空軍放棄白晝作戰！",
    terrainNote: "純粹英倫海峽制空作戰：我方岸防高射炮與驅逐艦協防，颶風／噴火戰機群跨海迎擊德國轟炸機編隊。",
  });

  /* 8. birhakeim — Sahara Desert Oasis (NO sea, NO destroyer!) */
  (function() {
    const sv = makeSurviveZoneSpec([[4, 4], [4, 5]], "自由法國成功堅守比爾哈凱姆沙丘孤壘 16 回合，掩護英第八集團軍安全後撤！", "比爾哈凱姆沙丘核心碉堡陣地全部失守！");
    patchBattle("birhakeim", {
      kind: "survive", turnLimit: 16, promotion: false,
      terrain: [
        "d..d..d..d",
        ".d.t..t.d.",
        "d..x..x..d",
        ".t.B..B.t.",
        "d.t.FF.t.d",
        ".d.dHHd.d.",
        "d..d..d..d",
        ".d.d..d.d.",
      ],
      player: [
        P("hq", 5, 4), P("artillery", 4, 3), P("artillery", 4, 6),
        P("mortar", 5, 3), P("mortar", 5, 6),
        P("engineer", 3, 2), P("engineer", 3, 7),
        P("commando", 4, 2), P("commando", 4, 7),
        P("infantry", 3, 3), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6), P("infantry", 5, 2),
      ],
      ai: [
        P("hq", 0, 5), P("tank", 0, 3), P("tank", 1, 7), P("td", 0, 7),
        P("artillery", 0, 1), P("artillery", 0, 8),
        P("bomber", 0, 4), P("fighter", 1, 4),
        P("infantry", 1, 1), P("infantry", 1, 3), P("infantry", 1, 5), P("infantry", 1, 8), P("infantry", 2, 4),
      ],
      zones: sv.zones, aiEval: sv.aiEval, endCheck: sv.endCheck,
      track: [{ label: "非洲軍團裝甲", side: "ai", types: ["tank", "td"], total: 3, zeroGood: true }],
      objectiveText: "在利比亞撒哈拉沙漠中堅守比爾哈凱姆據點 16 回合（不可同時失守兩處核心陣地），或摧毀隆美爾非洲軍團裝甲矛頭／將死德軍司令部。",
      terrainNote: "真實利比亞沙漠要塞地形（移除原版不合理的海面與驅逐艦）：依靠外圍雷區(x)、戰壕(t)、碉堡與 75 毫米高平炮對抗隆美爾裝甲突擊。",
    });
  })();

  /* 9. hengyang — 1944 Hunan Walled City & Xiang River (NO ocean destroyer!) */
  (function() {
    const sv = makeSurviveZoneSpec([[4, 4], [4, 5]], "方先覺第 10 軍在衡陽孤城浴血堅守滿 18 回合！", "衡陽核心陣地全數陷落！");
    patchBattle("hengyang", {
      kind: "survive", turnLimit: 18, promotion: true,
      terrain: [
        "c..l..l..c",
        ".u.t..t.u.",
        "t..x..x..t",
        ".t.B..B.t.",
        "m.t.FF.t.m",
        ".m.hHHh.m.",
        "~~b~~~b~~~",
        "c...m....c",
      ],
      player: [
        P("hq", 5, 4), P("artillery", 4, 4),
        P("mortar", 5, 3), P("mortar", 5, 6),
        P("engineer", 3, 2), P("engineer", 3, 7),
        P("commando", 4, 2), P("commando", 4, 7),
        P("partisan", 7, 1),
        P("infantry", 3, 3), P("infantry", 3, 5), P("infantry", 3, 6), P("infantry", 4, 5), P("infantry", 3, 1),
      ],
      ai: [
        P("hq", 0, 5), P("tank", 1, 2), P("tank", 1, 7),
        P("artillery", 0, 2), P("artillery", 0, 8),
        P("mortar", 1, 3), P("mortar", 1, 6),
        P("bomber", 0, 4), P("fighter", 0, 6),
        P("infantry", 1, 1), P("infantry", 1, 4), P("infantry", 1, 5), P("infantry", 1, 8), P("infantry", 2, 4), P("infantry", 2, 5),
      ],
      zones: sv.zones, aiEval: sv.aiEval, endCheck: sv.endCheck,
      track: [{ label: "日軍第11軍重裝備", side: "ai", types: ["tank", "artillery", "bomber"], total: 5, zeroGood: true }],
      objectiveText: "依托「方先覺壕」與張家山陣地堅守衡陽核心 18 回合，或消滅日軍攻城裝甲重炮群／將死日軍司令部。",
      terrainNote: "真實湖南衡陽內陸古城與湘江地形（移除驅逐艦）：日軍從粵漢鐵路與北面合圍，第 10 軍依託高地碉堡、壕溝與湘江渡口死守。",
    });
  })();

  /* 10. jiangqiao — 1931 Nenjiang Bridge (Remove 1941 Katyusha/T-34/Bombers from 1931 China!) */
  (function() {
    const cf = makeCaptureFlagsSpec([[2, 5], [1, 3], [1, 7]], 1, "嫩江鐵橋橋頭堡與前沿陣地");
    patchBattle("jiangqiao", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "...c.H.c...",
        ".w.B...B.w.",
        "..t.hFh.t..",
        "~~~b~~~b~~~",
        "~~~i~~~i~~~",
        ".w..=.=..w.",
        "..h.=.=.h..",
        "....c.c....",
        "....wHw....",
      ],
      player: [
        P("hq", 8, 5), P("commando", 5, 2), P("commando", 5, 8),
        P("partisan", 6, 1), P("partisan", 6, 9), P("partisan", 5, 5),
        P("mortar", 6, 3), P("mortar", 6, 7), P("engineer", 5, 4),
        P("infantry", 5, 1), P("infantry", 5, 3), P("infantry", 5, 6), P("infantry", 5, 7), P("infantry", 5, 9),
      ],
      ai: [
        P("hq", 0, 5), P("armoredtrain", 0, 4), P("tank", 1, 5),
        P("artillery", 0, 2), P("artillery", 0, 8),
        P("fighter", 1, 2), P("infantry", 2, 2), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7), P("infantry", 2, 8),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "嫩江橋頭據點", side: "ai", types: ["armoredtrain", "tank", "artillery"], total: 4 }],
      objectiveText: "在 20 回合內率黑龍江騎步游擊部隊強渡嫩江結冰橋面，奪回至少 2 處北岸據點（或擊潰關東軍指揮部）！",
      terrainNote: "還原 1931 年 11 月史實：馬占山黑龍江步騎游擊與大刀突擊隊在嚴冬冰河上阻擊配備裝甲列車與炮兵的日本關東軍（已移除跨時代喀秋莎）。",
    });
  })();

  /* 11. kunlunguan — 1939 Kunlun Pass (Remove 1941 Katyusha; retain iconic 5th Army T-26 Tanks!) */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 5], [1, 3], [1, 7]], 2, "崑崙關與界首高地");
    patchBattle("kunlunguan", {
      kind: "zone", turnLimit: 22, promotion: true,
      terrain: [
        "..m.cHc.m..",
        "m.fB=F=Bf.m",
        ".m.t===t.m.",
        "m.f..=..f.m",
        ".x.t.=.t.x.",
        "m....=....m",
        ".c.l.=.l.c.",
        "....cHc....",
      ],
      player: [
        P("hq", 7, 5), P("tank", 6, 4), P("tank", 6, 6),
        P("artillery", 7, 3), P("artillery", 7, 7),
        P("commando", 5, 3), P("commando", 5, 7), P("engineer", 5, 4),
        P("infantry", 5, 2), P("infantry", 5, 5), P("infantry", 5, 6), P("infantry", 5, 8),
      ],
      ai: [
        P("hq", 0, 5), P("tank", 1, 5), P("artillery", 0, 3), P("artillery", 0, 7),
        P("mortar", 1, 2), P("mortar", 1, 8), P("commando", 2, 4), P("commando", 2, 6),
        P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7), P("infantry", 3, 5),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "日軍第5師團主力", side: "ai", types: ["tank", "artillery", "commando"], total: 5 }],
      objectiveText: "指揮杜聿明機械化第 5 軍沿邕賓公路北上，奪回崑崙關界首高地等至少 2 座據點（或擊斃日軍指揮部）。",
      terrainNote: "1939 年桂南會戰史實編制：保留第 5 軍珍貴的蘇製 T-26 輕戰車與德製重榴炮，移除 1941 年才問世的喀秋莎。",
    });
  })();

  /* 12. xinkou — 1937 Xinkou Defense & Night Raid on Yangmingbao Airfield */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 7], [2, 5]], 2, "陽明堡日軍機場與忻口陣地");
    patchBattle("xinkou", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "m..c.H.c..m",
        ".aF.....Fa.",
        "m.f..F..f.m",
        ".m.t.=.t.m.",
        "~~b~~~~~b~~",
        ".m...=..m..",
        "..c.c=c.c..",
        ".....H.....",
      ],
      player: [
        P("hq", 7, 5), P("partisan", 5, 1), P("partisan", 5, 3), P("partisan", 5, 7),
        P("commando", 5, 4), P("commando", 5, 6), P("mortar", 6, 3), P("mortar", 6, 7),
        P("artillery", 6, 5), P("infantry", 5, 2), P("infantry", 5, 5), P("infantry", 5, 8),
      ],
      ai: [
        P("hq", 0, 5), P("tank", 1, 5), P("bomber", 1, 1), P("bomber", 1, 9),
        P("artillery", 0, 3), P("artillery", 0, 7), P("mortar", 2, 3), P("mortar", 2, 7),
        P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 2, 8),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "陽明堡機場敵機", side: "ai", types: ["bomber"], total: 2, zeroGood: true }],
      objectiveText: "派夜襲突擊隊與游擊隊強渡滹沱河突襲陽明堡機場，炸毀停機坪日機並奪佔至少 2 處陣地！",
      terrainNote: "1937 年忻口會戰史實：國軍正面依託山地與滹沱河鐵橋阻擊，八路軍第 769 團夜襲陽明堡機場炸毀日軍 24 架戰機。",
    });
  })();

  /* 13. attu — May 1943 Arctic Aleutian Landing (Remove anachronistic 1944 Kamikaze!) */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 4], [1, 6], [2, 5]], 2, "大霧嶺與霍爾茨灣日軍陣地");
    patchBattle("attu", {
      kind: "zone", turnLimit: 24, promotion: true,
      terrain: [
        "~~~cHc~~~~~",
        "~~wBFBFw~~~",
        "~w.mFm.cb~~",
        "~w.t.t.wb~~",
        "bbx.b.bxb~~",
        "~~~r~~r~~~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 5), P("battleship", 7, 2), P("destroyer", 6, 3), P("destroyer", 6, 7),
        P("fighter", 7, 8), P("engineer", 4, 2), P("engineer", 4, 7),
        P("commando", 4, 4), P("commando", 4, 6),
        P("infantry", 4, 1), P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 4, 0),
      ],
      ai: [
        P("hq", 0, 5), P("artillery", 1, 3), P("artillery", 1, 7),
        P("mortar", 2, 2), P("mortar", 2, 8), P("engineer", 1, 5),
        P("commando", 2, 4), P("commando", 2, 6),
        P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 3, 6), P("infantry", 3, 8),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "山崎保代守備隊", side: "ai", types: ["artillery", "mortar", "commando", "infantry"], total: 10 }],
      objectiveText: "在阿留申群島冰霧中仰攻阿圖島雪嶺，奪佔大霧嶺與霍爾茨灣至少 2 處陣地（或將死日軍守備司令部）。",
      terrainNote: "1943 年 5 月極地雪原與山脊攻堅戰：已移除 1944 年底才問世的神風特攻機，回歸純粹美軍第 7 師極地仰攻與艦炮支援。",
    });
  })();

  /* 14. taranto — Nov 1940 Operation Judgement: HMS Illustrious Swordfish Night Torpedo Raid */
  (function() {
    const ht = makeHuntTypesSpec(["battleship"], "義大利錨泊主力戰列艦群已被重創癱瘓！");
    patchBattle("taranto", {
      kind: "hunt", turnLimit: 14, promotion: false,
      terrain: [
        "c.B.c.B.c.",
        "~~~~~~~~~~",
        "~s~~~~~~s~",
        "~~r~~~~r~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("carrier", 6, 4), P("cruiser", 6, 2),
        P("destroyer", 5, 3), P("destroyer", 5, 6),
        P("bomber", 5, 2), P("bomber", 5, 4), P("bomber", 5, 7),
        P("fighter", 6, 7),
      ],
      ai: [
        P("flagship", 1, 5),
        P("battleship", 1, 2), P("battleship", 1, 4), P("battleship", 1, 7),
        P("cruiser", 2, 3), P("cruiser", 2, 6), P("destroyer", 2, 5),
        P("artillery", 0, 2), P("artillery", 0, 6),
      ],
      zones: {}, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "義大利戰列艦", side: "ai", types: ["battleship"], total: 3, zeroGood: true }],
      objectiveText: "以皇家海軍光輝號「劍魚式」魚雷轟炸機奇襲塔蘭托大港，擊沉錨泊於港內的義大利戰列艦群（或擊沉旗艦）！",
      terrainNote: "徹底重塑為史實非對稱港灣奇襲：僅光輝號 1 艘航母搭配 3 架劍魚攻擊機夜間低飛突入防雷網(r)，奇襲港內 3 艘義大利戰列艦。",
    });
  })();

  /* 15. doolittle — Apr 1942 Hornet/Enterprise Long-Range B-25 Strike on Tokyo */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 5], [1, 7]], 2, "東京灣工業與軍港目標");
    patchBattle("doolittle", {
      kind: "zone", turnLimit: 15, promotion: false,
      terrain: [
        "c.c.cHc.c.",
        "b.F.pFp.F.",
        "~~r~~~r~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("carrier", 6, 4), P("cruiser", 6, 2), P("cruiser", 6, 6),
        P("destroyer", 5, 3), P("destroyer", 5, 6),
        P("bomber", 5, 1), P("bomber", 5, 4), P("bomber", 5, 5), P("bomber", 5, 8),
      ],
      ai: [
        P("hq", 0, 5), P("artillery", 0, 2), P("artillery", 0, 7),
        P("fighter", 1, 1), P("fighter", 1, 4), P("fighter", 1, 8),
        P("destroyer", 2, 4), P("mtb", 2, 1), P("mtb", 2, 8), P("sub", 3, 5),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "日本本土攔截機", side: "ai", types: ["fighter"], total: 3 }],
      objectiveText: "從大黃蜂號出動杜立特中校的 B-25 轟炸機群，空襲轟炸東京灣至少 2 處目標區或摧毀東京大本營（可不滅全敵）！",
      terrainNote: "重現 1942 年 4 月「空襲東京」非對稱奇襲：美軍派出單航母艦隊與 4 架陸軍 B-25 長程俯衝突襲東京灣海岸。",
    });
  })();

  /* 16. stnazaires — Mar 1942 Operation Chariot: HMS Campbeltown & Commandos Smash the Dry Dock */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 4], [1, 6]], 2, "諾曼第大乾塢與船閘控制室");
    patchBattle("stnazaires", {
      kind: "zone", turnLimit: 16, promotion: false,
      terrain: [
        "h.B.H.B.h.",
        ".h.tFtFt.h",
        "p.p.p.p.p.",
        "~r~~~~~~r~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("destroyer", 4, 4),
        P("mtb", 4, 2), P("mtb", 4, 6), P("mtb", 5, 4),
        P("commando", 2, 2), P("commando", 2, 7), P("commando", 2, 0), P("commando", 2, 9),
        P("engineer", 2, 1), P("engineer", 2, 8),
      ],
      ai: [
        P("hq", 0, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("mortar", 1, 2), P("mortar", 1, 8),
        P("mtb", 3, 1), P("mtb", 3, 7),
        P("infantry", 1, 3), P("infantry", 1, 5), P("infantry", 1, 7), P("infantry", 2, 4),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "德軍港防炮台與魚雷艇", side: "ai", types: ["artillery", "mtb"], total: 4 }],
      objectiveText: "掩護「坎貝爾敦號」老式驅逐艦與突擊隊／戰鬥工兵爆破聖納澤爾大乾塢全部 2 處船閘核心（或摧毀港防司令部）！",
      terrainNote: "重塑為「戰車行動」精銳特戰奇襲：徹底移除不符史實的戰列艦與大型登陸師，改為 1 艘爆破驅逐艦＋3 艘高機動摩托艇＋突擊工兵！",
    });
  })();

  /* 17. wake — Dec 1941 Wake Island Tiny Atoll Coastal Defense */
  (function() {
    const sv = makeSurviveZoneSpec([[4, 4], [4, 5]], "威克島美國海軍陸戰隊守軍以 5 吋岸防炮與野貓戰機守住環礁 15 回合！", "威克島機場與指揮所淪陷！");
    patchBattle("wake", {
      kind: "survive", turnLimit: 15, promotion: false,
      terrain: [
        "~~~~~~~~~~",
        "~~~~~~~~~~",
        "~~bb~~bb~~",
        "~bB.tt.Bb~",
        "~b.aFFa.b~",
        "~~bbHHbb~~",
        "~~~rrrr~~~",
        "~~~~~~~~~~",
      ],
      player: [
        P("hq", 5, 4), P("artillery", 3, 2), P("artillery", 3, 7),
        P("fighter", 4, 2), P("fighter", 4, 7),
        P("commando", 4, 3), P("commando", 4, 6),
        P("infantry", 3, 3), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6), P("infantry", 5, 5),
      ],
      ai: [
        P("flagship", 0, 5), P("cruiser", 1, 2), P("cruiser", 1, 7),
        P("destroyer", 1, 4), P("destroyer", 1, 6), P("destroyer", 2, 4),
        P("bomber", 0, 2), P("fighter", 0, 8),
        P("commando", 2, 2), P("commando", 2, 7),
        P("infantry", 2, 3), P("infantry", 2, 6),
      ],
      zones: sv.zones, aiEval: sv.aiEval, endCheck: sv.endCheck,
      track: [{ label: "日軍威克島登陸艦隊", side: "ai", types: ["cruiser", "destroyer", "bomber"], total: 6, zeroGood: true }],
      objectiveText: "以僅有的岸防炮與野貓戰鬥機抵禦日本南洋艦隊登陸：堅守威克島核心機場 15 回合，或擊沉日軍登陸旗艦與艦隊！",
      terrainNote: "真實馬蹄形小小珊瑚環礁(b/B/a/r)：徹底重塑成環海小島，日軍無重型坦克登陸，純以輕巡、驅逐艦與海軍特別陸戰隊四面合圍。",
    });
  })();

  /* 18. mukden — Sep 1931 Beidaying Night Breakout (Distinct from 1944 Vilnius!) */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "artillery", "armoredtrain"], "已突圍重創日軍關東軍北大營外圍突擊群！");
    patchBattle("mukden", {
      kind: "hunt", turnLimit: 16, promotion: false,
      terrain: [
        "c.l.c.l.c.",
        "..l.t.l...",
        "h.t.F.t.h.",
        "..f...f...",
        "t.c.c.c.t.",
        "..h...h...",
        "l.c.H.c.l.",
        "..........",
      ],
      player: [
        P("hq", 6, 4), P("commando", 4, 3), P("commando", 4, 6),
        P("partisan", 5, 1), P("partisan", 5, 8),
        P("mortar", 5, 3), P("engineer", 4, 5),
        P("infantry", 4, 1), P("infantry", 4, 2), P("infantry", 4, 4), P("infantry", 4, 7), P("infantry", 4, 8),
      ],
      ai: [
        P("hq", 0, 4), P("armoredtrain", 0, 2),
        P("tank", 1, 6), P("artillery", 0, 6), P("artillery", 0, 8),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7), P("infantry", 2, 9),
      ],
      zones: { flags: [[2, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "關東軍重火力單位", side: "ai", types: ["armoredtrain", "tank", "artillery"], total: 4, zeroGood: true }],
      objectiveText: "率領瀋陽北大營東北軍第 7 旅於夜色中強行突圍，摧毀南滿鐵路關東軍裝甲列車與重火力單位！",
      terrainNote: "九一八事變史實北大營夜戰：東北軍以步兵、大刀突擊隊與迫擊炮反擊沿南滿鐵路推進的關東軍裝甲列車。",
    });
  })();

  /* Export helper hooks to window so Plan B block can append cleanly */
  window._ww2Redesign = {
    patchBattle, makeConvoySpec, makeHoldZoneEval,
    makeCaptureFlagsSpec, makeHuntTypesSpec, makeSurviveZoneSpec,
  };
})();


/* ==========================================================================
 * PLAN B (Part 1): De-Clone China (13) & Western/Mediterranean/Naval (19)
 * ========================================================================== */
(function() {
  if (!window._ww2Redesign || typeof BATTLES === "undefined") return;
  const { patchBattle, makeCaptureFlagsSpec, makeHuntTypesSpec, makeSurviveZoneSpec } = window._ww2Redesign;

  /* ---------------- CHINA THEATER (13 Distinct Historical Maps) ---------------- */

  /* 1. shanghai1932 — 19th Route Army at Miaohang Town (Wet Jiangnan Creeks & Bridges) */
  (function() {
    const sv = makeSurviveZoneSpec([[4, 4], [5, 2]], "第 19 路軍成功死守廟行與蘊藻濱防線 15 回合，打破日軍三日佔滬狂言！", "廟行核心陣地與後方防線失守！");
    patchBattle("shanghai1932", {
      kind: "survive", turnLimit: 15, promotion: false,
      terrain: [
        "c.c.=.c.c",
        ".u.t=t.u.",
        "~~b~~~b~~",
        "g.t.f.t.g",
        ".t.cFc.t.",
        "c.F.H.t.c",
        "..h...h..",
        "c...=..c.",
      ],
      player: [
        P("hq", 5, 4), P("mortar", 5, 3), P("mortar", 5, 5), P("artillery", 7, 4),
        P("engineer", 4, 2), P("engineer", 4, 6), P("commando", 6, 1), P("commando", 6, 7),
        P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 3, 6), P("infantry", 4, 4), P("infantry", 5, 2),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 0, 2), P("tank", 0, 6),
        P("artillery", 0, 1), P("artillery", 0, 7), P("bomber", 1, 4), P("fighter", 1, 0),
        P("infantry", 1, 2), P("infantry", 1, 6), P("infantry", 2, 2), P("infantry", 2, 6), P("infantry", 3, 5),
      ],
      zones: sv.zones, aiEval: sv.aiEval, endCheck: sv.endCheck,
      track: [{ label: "日軍攻堅重火力", side: "ai", types: ["tank", "artillery", "bomber"], total: 5, zeroGood: true }],
      objectiveText: "依托江南水網與廟行戰壕堅守 15 回合（保護廟行中央據點），或殲滅日軍登陸裝甲與炮兵！",
    });
  })();

  /* 2. xifengkou — 1933 Great Wall Ridge Night Dadao Ambush */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "artillery"], "喜峰口大刀夜襲重創服部旅團裝甲與炮兵群！");
    patchBattle("xifengkou", {
      kind: "hunt", turnLimit: 18, promotion: true,
      terrain: [
        "m.c.=.c.m",
        "m..m=m..m",
        ".t.B=B.t.",
        "f.m.=.m.f",
        "m.t.F.t.m",
        ".f..=..f.",
        "t.c.H.c.t",
        "m..c.c..m",
      ],
      player: [
        P("hq", 6, 4), P("commando", 4, 2), P("commando", 4, 6),
        P("partisan", 3, 1), P("partisan", 3, 7),
        P("mortar", 5, 3), P("mortar", 5, 5), P("artillery", 7, 4), P("engineer", 4, 4),
        P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 5, 2), P("infantry", 5, 6),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 4), P("tank", 2, 4),
        P("artillery", 0, 2), P("artillery", 0, 6), P("mortar", 1, 3), P("mortar", 1, 5),
        P("commando", 2, 1), P("commando", 2, 7),
        P("infantry", 2, 2), P("infantry", 2, 6), P("infantry", 3, 4),
      ],
      zones: { flags: [[4, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "日軍長城炮戰群", side: "ai", types: ["tank", "artillery"], total: 4, zeroGood: true }],
      objectiveText: "率宋哲元第 29 軍大刀突擊隊穿過長城兩側山林包抄，殲滅喜峰口日軍坦克與重炮群！",
    });
  })();

  /* 3. lugouqiao — 1937 Marco Polo Bridge (Yongding River Stone Bridge & Wanping City Wall) */
  (function() {
    const sv = makeSurviveZoneSpec([[5, 4], [4, 6]], "吉星文團死守盧溝橋與宛平城防線滿 16 回合！", "盧溝橋與宛平城要塞雙雙陷落！");
    patchBattle("lugouqiao", {
      kind: "survive", turnLimit: 16, promotion: false,
      terrain: [
        "l..c.H.c.l",
        ".b..t=t..b",
        "~b~~===~~b",
        "~~~~cFc~~~",
        ".t.h.=.hF.",
        "c..cBHBc..",
        ".f..=.=..f",
        "..........",
      ],
      player: [
        P("hq", 5, 5), P("artillery", 6, 4), P("artillery", 6, 6),
        P("mortar", 5, 3), P("mortar", 4, 7),
        P("engineer", 4, 5), P("commando", 5, 2), P("commando", 5, 8),
        P("infantry", 3, 5), P("infantry", 4, 2), P("infantry", 4, 6), P("infantry", 4, 8), P("infantry", 5, 4),
      ],
      ai: [
        P("hq", 0, 5), P("tank", 0, 3), P("tank", 1, 5),
        P("artillery", 0, 1), P("artillery", 0, 8), P("armoredtrain", 0, 0),
        P("fighter", 1, 2), P("infantry", 1, 3), P("infantry", 1, 4), P("infantry", 1, 6), P("infantry", 1, 7), P("infantry", 1, 1),
      ],
      zones: sv.zones, aiEval: sv.aiEval, endCheck: sv.endCheck,
      track: [{ label: "日軍華北駐屯軍重兵", side: "ai", types: ["tank", "armoredtrain", "artillery"], total: 5, zeroGood: true }],
      objectiveText: "扼守盧溝橋頭與宛平城牆 16 回合，或擊潰牟田口日軍攻城裝甲與鐵道重炮！",
    });
  })();

  /* 4. pingxingguan — Sep 1937 Qiaogou 10-Li Narrow Gorge Ambush */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "artillery", "transport"], "喬溝峽谷伏擊大捷！日軍輜重與護衛裝甲車隊全滅！");
    patchBattle("pingxingguan", {
      kind: "hunt", turnLimit: 16, promotion: true,
      terrain: [
        "m.m.=.m.m",
        "m.f.=.f.m",
        ".m..=..m.",
        "m.t.=.t.m",
        "f.m.=.m.f",
        "m.t.F.t.m",
        "m...=..c.",
        "..c.H.c..",
      ],
      player: [
        P("hq", 7, 4), P("partisan", 2, 2), P("partisan", 2, 6), P("partisan", 4, 1), P("partisan", 4, 7),
        P("commando", 5, 2), P("commando", 5, 6), P("mortar", 5, 3), P("mortar", 5, 5), P("engineer", 6, 4),
        P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 3, 3), P("infantry", 3, 5),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 4), P("tank", 2, 4), P("artillery", 0, 3), P("artillery", 0, 5),
        P("mortar", 3, 4), P("mortar", 4, 4),
        P("commando", 1, 3), P("commando", 1, 5),
        P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 3, 2), P("infantry", 3, 6),
      ],
      zones: { flags: [[5, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "日軍護衛裝甲與炮兵", side: "ai", types: ["tank", "artillery", "mortar"], total: 6, zeroGood: true }],
      objectiveText: "居高臨下伏擊沿喬溝峽谷公路推進的坂垣師團輜重車隊與護衛戰車，全部殲滅即告勝利！",
    });
  })();

  /* 5. nanjing — Dec 1937 Purple Mountain Ridge & Zhonghua Gate Siege */
  (function() {
    const sv = makeSurviveZoneSpec([[4, 4], [3, 6]], "國軍守軍於中華門與紫金山防線死戰 16 回合，掩護軍民撤往後方！", "中華門與紫金山核心陣地雙雙陷落！");
    patchBattle("nanjing", {
      kind: "survive", turnLimit: 16, promotion: false,
      terrain: [
        "~b~~~b~~.",
        "..c..=..m",
        ".t.B.=.m.",
        "c.t.c.Bm.",
        "h.B.Fc..h",
        ".h.cHc.c.",
        "l..c=c..l",
        ".........",
      ],
      player: [
        P("hq", 5, 4), P("artillery", 5, 2), P("artillery", 6, 4),
        P("mortar", 4, 3), P("mortar", 4, 6),
        P("engineer", 4, 4), P("commando", 4, 1), P("commando", 4, 7),
        P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 3, 2), P("infantry", 4, 5), P("infantry", 3, 6),
      ],
      ai: [
        P("hq", 1, 3), P("tank", 1, 5), P("tank", 2, 4),
        P("artillery", 1, 2), P("artillery", 1, 6), P("bomber", 0, 8), P("fighter", 0, 0),
        P("destroyer", 0, 2), P("infantry", 1, 4), P("infantry", 2, 2), P("infantry", 2, 6), P("infantry", 3, 1), P("infantry", 3, 8),
      ],
      zones: sv.zones, aiEval: sv.aiEval, endCheck: sv.endCheck,
      track: [{ label: "日軍攻城重裝部隊", side: "ai", types: ["tank", "artillery", "bomber"], total: 5, zeroGood: true }],
      objectiveText: "依託長江江岸、紫金山山地與南京中華門城牆堅守 16 回合，重創松井石根攻城部隊。",
    });
  })();

  /* 6. taierzhuang — Mar 1938 Grand Canal Alley Fighting & Outer Envelopment */
  (function() {
    const sv = makeSurviveZoneSpec([[4, 4], [5, 3]], "池峰城第 31 師死守台兒莊內城，配合湯恩伯軍團大破日軍第 10 師團！", "台兒莊運河防線失守！");
    patchBattle("taierzhuang", {
      kind: "survive", turnLimit: 18, promotion: true,
      terrain: [
        "l.c.=.c.l",
        ".t..=..t.",
        "c.u.h.u.c",
        ".h.cBc.h.",
        "h.u.F.u.h",
        ".c.F=H.c.",
        "~~b~~~b~~",
        "....=....",
      ],
      player: [
        P("hq", 5, 5), P("commando", 4, 2), P("commando", 4, 6),
        P("partisan", 7, 1), P("partisan", 7, 7),
        P("mortar", 5, 4), P("mortar", 5, 6), P("artillery", 7, 4),
        P("engineer", 3, 4), P("infantry", 3, 3), P("infantry", 3, 5), P("infantry", 4, 4), P("infantry", 5, 3),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 4), P("tank", 1, 6), P("td", 0, 5),
        P("artillery", 0, 2), P("artillery", 0, 7), P("bomber", 0, 8), P("fighter", 0, 1),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7), P("infantry", 3, 2),
      ],
      zones: sv.zones, aiEval: sv.aiEval, endCheck: sv.endCheck,
      track: [{ label: "磯谷／瀨谷支隊裝甲重炮", side: "ai", types: ["tank", "td", "artillery"], total: 5, zeroGood: true }],
      objectiveText: "利用台兒莊密集巷戰廢墟阻滯日軍坦克，堅守運河防線 18 回合或粉碎瀨谷支隊裝甲火砲群！",
    });
  })();

  /* 7. wanjialing — Oct 1938 Mt. Lushan Bowl Encirclement of IJA 106th Division */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "artillery", "commando"], "張古山大合圍奏功！日軍第 106 師團精銳突擊與炮兵群幾近全滅！");
    patchBattle("wanjialing", {
      kind: "hunt", turnLimit: 20, promotion: true,
      terrain: [
        "m.f.=.f.m",
        ".m.u.u.m.",
        "f.t.c.t.f",
        ".m.B.B.m.",
        "m.f.F.f.m",
        ".t..=..t.",
        "f.c.H.c.f",
        "m...=..m.",
      ],
      player: [
        P("hq", 6, 4), P("commando", 3, 1), P("commando", 3, 7),
        P("partisan", 2, 0), P("partisan", 2, 8),
        P("mortar", 5, 2), P("mortar", 5, 6), P("artillery", 6, 2), P("engineer", 5, 4),
        P("infantry", 4, 2), P("infantry", 4, 4), P("infantry", 4, 6), P("infantry", 5, 3), P("infantry", 5, 5),
      ],
      ai: [
        P("hq", 1, 4), P("tank", 2, 4), P("artillery", 1, 2), P("artillery", 1, 6),
        P("mortar", 2, 2), P("mortar", 2, 6), P("commando", 3, 3), P("commando", 3, 5),
        P("bomber", 0, 4), P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 3, 6),
      ],
      zones: { flags: [[4, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "日軍第106師團重兵", side: "ai", types: ["tank", "artillery", "commando"], total: 5, zeroGood: true }],
      objectiveText: "趁日軍第 106 師團孤軍深入贛北叢山「反八字形」袋形陣，合圍殲滅其主力重兵！",
    });
  })();

  /* 8. changsha — Dec 1941 Yue Lu Mountain Heavy Artillery + Xiang River Iron-Pot Defense */
  (function() {
    const sv = makeSurviveZoneSpec([[4, 4], [4, 6]], "薛岳上將「天爐戰法」鎖死長沙，岳麓山炮兵將日軍第 3、6 師團轟出城外！", "長沙核心陣地與岳麓山炮位失守！");
    patchBattle("changsha", {
      kind: "survive", turnLimit: 18, promotion: true,
      terrain: [
        "..c.=.c..",
        ".t..=..t.",
        "c.u.B.u.c",
        ".f.t.t.f.",
        "~b~~FcFc~",
        "~m..Hcc.~",
        "m.c.=.c..",
        "..l...l..",
      ],
      player: [
        P("hq", 5, 4), P("artillery", 6, 2), P("artillery", 6, 6),
        P("mortar", 5, 2), P("mortar", 5, 6),
        P("engineer", 4, 4), P("commando", 4, 6), P("commando", 5, 3),
        P("fighter", 7, 1), P("infantry", 3, 3), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 5, 5),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 4), P("tank", 1, 5),
        P("artillery", 0, 2), P("artillery", 0, 6), P("bomber", 0, 7), P("fighter", 0, 1),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7), P("infantry", 3, 2), P("infantry", 3, 6),
      ],
      zones: sv.zones, aiEval: sv.aiEval, endCheck: sv.endCheck,
      track: [{ label: "阿南惟幾攻城戰車炮群", side: "ai", types: ["tank", "artillery", "bomber"], total: 5, zeroGood: true }],
      objectiveText: "依託湘江西岸岳麓山遠程炮火俯轟，在長沙城垣堅守天爐防線 18 回合！",
    });
  })();

  /* 9. hundredreg — Aug 1940 Zhengtai Railway Night Demolition & Blockhouse Clearing */
  (function() {
    const ht = makeHuntTypesSpec(["armoredtrain", "artillery", "tank"], "正太鐵路破襲大捷！日軍鐵道裝甲列車與碉堡重炮群悉數摧毀！");
    patchBattle("hundredreg", {
      kind: "hunt", turnLimit: 18, promotion: true,
      terrain: [
        "m.f...f.m",
        ".lBl=lBl.",
        "t.c.l.c.t",
        ".m.f.f.m.",
        "f.t.F.t.f",
        ".l..=..l.",
        "m.c.H.c.m",
        ".........",
      ],
      player: [
        P("hq", 6, 4), P("partisan", 3, 2), P("partisan", 3, 6), P("partisan", 4, 0), P("partisan", 4, 8),
        P("engineer", 4, 4), P("engineer", 5, 4),
        P("commando", 4, 2), P("commando", 4, 6),
        P("mortar", 5, 3), P("mortar", 5, 5),
        P("infantry", 5, 2), P("infantry", 5, 6),
      ],
      ai: [
        P("hq", 0, 4), P("armoredtrain", 1, 4), P("armoredtrain", 1, 1),
        P("tank", 2, 4), P("artillery", 1, 7), P("artillery", 2, 2),
        P("infantry", 1, 3), P("infantry", 1, 5), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 6),
      ],
      zones: { flags: [[4, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "日軍正太路裝甲列車與重炮", side: "ai", types: ["armoredtrain", "tank", "artillery"], total: 5, zeroGood: true }],
      objectiveText: "發動「百團大戰」破襲正太鐵路：以游擊隊、爆破工兵與突擊隊穿插山地，摧毀日軍裝甲列車、坦克與據點重炮！",
    });
  })();

  /* 10. yenangyaung — Apr 1942 Sun Li-jen Rescues Besieged British 1st Burma Div Across Pin Chaung */
  (function() {
    const cf = makeCaptureFlagsSpec([[2, 4], [1, 2], [1, 7]], 2, "仁安羌油田高地與英軍突圍通道");
    patchBattle("yenangyaung", {
      kind: "zone", turnLimit: 18, promotion: true,
      terrain: [
        "..c.H.c..",
        ".d.B.B.d.",
        "d.d.F.d.d",
        "~~b~~~b~~",
        "d..=.=..d",
        ".d.c.c.d.",
        "d...H...d",
        ".........",
      ],
      player: [
        P("hq", 6, 4), P("tank", 4, 2), P("tank", 4, 6),
        P("artillery", 6, 2), P("artillery", 6, 6),
        P("commando", 4, 4), P("engineer", 5, 4),
        P("infantry", 4, 1), P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 4, 7), P("infantry", 5, 2),
      ],
      ai: [
        P("hq", 0, 4), P("artillery", 0, 2), P("artillery", 0, 6),
        P("tank", 1, 4), P("mortar", 1, 1), P("mortar", 1, 7), P("fighter", 0, 8),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 4), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "日軍第33師團包圍部隊", side: "ai", types: ["tank", "artillery", "mortar"], total: 5 }],
      objectiveText: "率孫立人新 38 師第 113 團與英軍戰車協同強渡賓河，奪取仁安羌北岸至少 2 處要地解救被圍英軍！",
    });
  })();

  /* 11. changde — Nov 1943 Tiger 57th Division Holdout in Ruined Walled City */
  (function() {
    const sv = makeSurviveZoneSpec([[4, 4], [4, 5]], "「虎賁」第 57 師死守常德廢墟 18 回合，等到援軍合圍反攻！", "常德核心據點全數陷落！");
    patchBattle("changde", {
      kind: "survive", turnLimit: 18, promotion: true,
      terrain: [
        "c..=..c..",
        ".u.t....u",
        "u..c.c..u",
        ".t.B.B.t.",
        "c.u.FF.uc",
        ".~..H..~.",
        "~~b~~~b~~",
        "....=....",
      ],
      player: [
        P("hq", 5, 4), P("mortar", 5, 3), P("mortar", 5, 5), P("artillery", 7, 4),
        P("engineer", 3, 3), P("engineer", 3, 5), P("commando", 4, 2), P("commando", 4, 6),
        P("fighter", 7, 2), P("infantry", 3, 4), P("infantry", 4, 3), P("infantry", 4, 4), P("infantry", 4, 5),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 2), P("tank", 1, 6), P("artillery", 0, 1), P("artillery", 0, 7),
        P("bomber", 0, 5), P("fighter", 0, 3), P("commando", 2, 4),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7), P("infantry", 1, 4),
      ],
      zones: sv.zones, aiEval: sv.aiEval, endCheck: sv.endCheck,
      track: [{ label: "橫山勇攻城重裝部隊", side: "ai", types: ["tank", "artillery", "bomber"], total: 5, zeroGood: true }],
      objectiveText: "依托常德城牆殘垣與沅江防線死守中央據點 18 回合（支援援軍飛虎隊戰機與重炮已就位）。",
    });
  })();

  /* 12. songshan — Jun 1944 Salween / Gaoligong Mt. Songshan Tunnel Bunkers + US-trained Tanks/Air */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 4], [2, 2], [2, 6]], 2, "松山主峰滾龍坡子母堡群");
    patchBattle("songshan", {
      kind: "zone", turnLimit: 24, promotion: true,
      terrain: [
        "m.m.cHc.m",
        ".c.B.F.Bc",
        "m.F.t.t.F",
        ".f.x.=.x.",
        "m.f..=..m",
        "t.c.=.c.t",
        "l...a...l",
        "....H....",
      ],
      player: [
        P("hq", 7, 4), P("tank", 6, 3), P("tank", 6, 5), P("artillery", 7, 2), P("artillery", 7, 6),
        P("fighter", 6, 1), P("bomber", 6, 7),
        P("engineer", 5, 3), P("engineer", 5, 5), P("commando", 4, 2), P("commando", 4, 6),
        P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 5, 4),
      ],
      ai: [
        P("hq", 0, 5), P("artillery", 1, 1), P("artillery", 1, 7),
        P("mortar", 2, 1), P("mortar", 2, 7), P("engineer", 1, 5),
        P("commando", 2, 4), P("commando", 3, 4),
        P("infantry", 2, 2), P("infantry", 2, 6), P("infantry", 3, 2), P("infantry", 3, 6),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "金光惠次郎松山守軍", side: "ai", types: ["artillery", "mortar", "commando"], total: 6 }],
      objectiveText: "以工兵爆破坑道、中美聯合空軍支援仰攻松山高地，奪下主峰及兩翼共至少 2 座子母堡據點！",
    });
  })();

  /* 13. xiangxi — Apr 1945 Xuefeng Mountains Counteroffensive (ROC + US 14th Air Force & Shermans) */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "artillery", "bomber"], "雪峰山大反攻大捷！日軍第 20 軍進攻矛頭全面崩潰！");
    patchBattle("xiangxi", {
      kind: "hunt", turnLimit: 20, promotion: true,
      terrain: [
        "c..=..c..",
        ".m.=...m.",
        "f.t.B.t.f",
        ".m.F.F.m.",
        "c..=.=..c",
        ".a.c.c.a.",
        "l...H...l",
        ".........",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 5), P("artillery", 6, 2), P("artillery", 6, 6),
        P("fighter", 5, 1), P("bomber", 5, 7), P("commando", 4, 2), P("commando", 4, 6),
        P("infantry", 4, 3), P("infantry", 4, 4), P("infantry", 4, 5), P("infantry", 3, 3),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("tank", 1, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("mortar", 2, 4), P("bomber", 0, 7), P("fighter", 0, 1),
        P("infantry", 1, 2), P("infantry", 1, 6), P("infantry", 2, 2), P("infantry", 2, 5), P("infantry", 2, 6),
      ],
      zones: { flags: [[3, 3], [3, 5]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "日軍雪峰山進攻重武器", side: "ai", types: ["tank", "artillery", "bomber"], total: 5, zeroGood: true }],
      objectiveText: "在 1945 年中美聯合制空與第 74 軍精銳優勢下，反擊殲滅雪峰山日軍裝甲、重炮與空軍部隊！",
    });
  })();

  /* ---------------- WESTERN EUROPE, MEDITERRANEAN & ATLANTIC (19 Battles) ---------------- */

  /* 14. bzura — Sep 1939 Polish Counteroffensive Across the Bzura River */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 3], [1, 6]], 2, "洛維奇與索哈切夫北岸橋頭");
    patchBattle("bzura", {
      kind: "zone", turnLimit: 18, promotion: false,
      terrain: [
        "c..H..c..",
        ".tF..Ft..",
        "f..c.c..f",
        "~~b~~~b~~",
        ".g.=.=.g.",
        "c...=..c.",
        "..c.H.c..",
        ".........",
      ],
      player: [
        P("hq", 6, 4), P("tank", 4, 3), P("artillery", 6, 2), P("artillery", 6, 6),
        P("commando", 4, 2), P("commando", 4, 6), P("partisan", 5, 1), P("fighter", 5, 7),
        P("infantry", 4, 4), P("infantry", 4, 5), P("infantry", 5, 3), P("infantry", 5, 5),
      ],
      ai: [
        P("hq", 0, 3), P("tank", 0, 5), P("tank", 1, 4), P("td", 0, 7),
        P("artillery", 0, 1), P("bomber", 0, 8), P("fighter", 1, 8),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "德軍第8集團軍裝甲", side: "ai", types: ["tank", "td"], total: 3 }],
      objectiveText: "率庫特熱巴將軍的波茲南軍團強渡布祖拉河發動 1939 年最大規模反攻，奪取德軍兩處河岸要地（或將死德軍司令部）。",
    });
  })();

  /* 15. riverplate — Dec 1939 Hunt for Admiral Graf Spee in South Atlantic Estuary */
  (function() {
    const ht = makeHuntTypesSpec(["battleship"], "施佩伯爵號裝甲艦在蒙得維的亞港外海遭圍獵沉沒！");
    patchBattle("riverplate", {
      kind: "hunt", turnLimit: 16, promotion: false,
      terrain: [
        "cc~~~~~~~",
        "b~~~~r~~~",
        "~~s~~~~~~",
        "~~~~~~~~~",
        "~~~~r~~~s",
        "~~~~~~~~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("cruiser", 6, 2), P("cruiser", 6, 6), P("cruiser", 5, 7),
        P("destroyer", 6, 4), P("destroyer", 5, 1), P("fighter", 7, 7),
      ],
      ai: [
        P("flagship", 0, 7), P("battleship", 1, 4),
        P("cruiser", 2, 3), P("destroyer", 2, 4), P("destroyer", 2, 6), P("sub", 3, 2), P("sub", 3, 7),
        P("bomber", 0, 3),
      ],
      zones: {}, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "德國「施佩伯爵號」袖珍戰列艦", side: "ai", types: ["battleship"], total: 1, zeroGood: true }],
      objectiveText: "指揮皇家海軍「阿賈克斯號」「阿基里斯號」「埃克塞特號」三巡洋艦協同包抄，擊沉「施佩伯爵號」！",
    });
  })();

  /* 16. ebenemael — May 1940 German Glider Raid vs Belgian Canal Roof Fortress */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 4], [2, 3], [2, 5]], 2, "埃本-埃美爾要塞炮塔群");
    patchBattle("ebenemael", {
      kind: "zone", turnLimit: 16, promotion: false,
      terrain: [
        "c...H...c",
        ".t.B.B.t.",
        "t.B.F.B.t",
        "~b~~~~~b~",
        "~~b~b~b~~",
        "a..=.=..a",
        "...c.c...",
        "....H....",
      ],
      player: [
        P("hq", 7, 4), P("commando", 2, 1), P("commando", 2, 7), P("commando", 4, 4),
        P("engineer", 2, 2), P("engineer", 2, 6), P("fighter", 5, 1), P("bomber", 5, 7),
        P("tank", 6, 3), P("tank", 6, 5), P("infantry", 5, 3), P("infantry", 5, 5),
      ],
      ai: [
        P("hq", 0, 4), P("artillery", 1, 3), P("artillery", 1, 5),
        P("mortar", 2, 4), P("tank", 0, 2), P("tank", 0, 6),
        P("infantry", 1, 1), P("infantry", 1, 7), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 1, 4),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "比軍要塞炮台", side: "ai", types: ["artillery"], total: 2 }],
      objectiveText: "重現德軍滑翔傘兵天降要塞屋頂、搭配地面部隊強渡阿爾伯特運河，奪取至少 2 座關鍵炮塔！",
    });
  })();

  /* 17. arras — May 1940 British Matilda II Tank Counterattack vs Rommel's 7th Panzer */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "artillery"], "隆美爾第 7 裝甲師先頭戰車與 88 炮群在阿拉斯受創後撤！");
    patchBattle("arras", {
      kind: "hunt", turnLimit: 18, promotion: true,
      terrain: [
        "c..l.l..c",
        ".f..=..f.",
        "t.c.F.c.t",
        "..f...f..",
        ".t..=..t.",
        "c.f.c.f.c",
        ".l..=..l.",
        "....H....",
      ],
      player: [
        P("hq", 7, 4), P("tank", 5, 3), P("tank", 5, 5), P("tank", 6, 4),
        P("artillery", 6, 2), P("artillery", 6, 6),
        P("commando", 4, 2), P("commando", 4, 6),
        P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 5, 1), P("infantry", 5, 7),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("tank", 1, 5), P("tank", 2, 4),
        P("artillery", 0, 2), P("artillery", 0, 6), P("bomber", 0, 7), P("fighter", 0, 1),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: { flags: [[2, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "德軍第7裝甲師戰車與88炮", side: "ai", types: ["tank", "artillery"], total: 5, zeroGood: true }],
      objectiveText: "指揮英軍「瑪蒂達」重裝甲縱隊自阿拉斯南下反擊，擊毀隆美爾麾下先頭戰車與炮兵陣地！",
    });
  })();

  /* 18. matapan — Mar 1941 Mediterranean Radar Night Naval Ambush */
  (function() {
    const ht = makeHuntTypesSpec(["cruiser", "battleship"], "義大利重巡洋艦「扎拉」「阜姆」號與維內托戰隊慘遭皇家海軍夜戰擊潰！");
    patchBattle("matapan", {
      kind: "hunt", turnLimit: 16, promotion: false,
      terrain: [
        "m~~~~~~~~m",
        "~~~~~~~~~~",
        "~~r~~~~s~~",
        "~~~~~~~~~~",
        "~~~~r~~~~~",
        "~~~~~~~~~~",
        "~s~~~~~~r~",
        "~~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("battleship", 6, 3), P("battleship", 6, 5), P("carrier", 7, 7),
        P("cruiser", 5, 2), P("destroyer", 5, 4), P("destroyer", 5, 6),
        P("bomber", 6, 7), P("fighter", 6, 1),
      ],
      ai: [
        P("flagship", 0, 5), P("battleship", 1, 4),
        P("cruiser", 2, 3), P("cruiser", 2, 6), P("cruiser", 2, 8),
        P("destroyer", 1, 2), P("destroyer", 1, 7), P("sub", 3, 5),
      ],
      zones: {}, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "義軍戰列艦與重巡", side: "ai", types: ["battleship", "cruiser"], total: 4, zeroGood: true }],
      objectiveText: "憑藉皇家海軍艦載雷達夜戰優勢，在馬塔潘角外海全殲義大利海軍重巡與戰列艦主力！",
    });
  })();

  /* 19. bismarck — May 1941 North Atlantic Pursuit & Swordfish Rudder Hit */
  (function() {
    const ht = makeHuntTypesSpec(["battleship"], "「俾斯麥號」在全體皇家艦隊圍剿下沉入北大西洋！");
    patchBattle("bismarck", {
      kind: "hunt", turnLimit: 18, promotion: false,
      terrain: [
        "~~~~~~~~~~",
        "~r~~~~~~c.",
        "~~~~~~~~b.",
        "~~~~r~~~~~",
        "~~~~~~~~~~",
        "~~r~~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("battleship", 6, 2), P("battleship", 6, 6),
        P("carrier", 7, 7), P("cruiser", 5, 4),
        P("destroyer", 5, 1), P("destroyer", 5, 7),
        P("bomber", 6, 8), P("fighter", 6, 0),
      ],
      ai: [
        P("flagship", 1, 5), P("battleship", 2, 4), P("cruiser", 2, 6),
        P("sub", 3, 2), P("sub", 3, 7), P("destroyer", 1, 3), P("bomber", 0, 8),
      ],
      zones: {}, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "德國戰列艦「俾斯麥號」", side: "ai", types: ["battleship"], total: 1, zeroGood: true }],
      objectiveText: "出動「皇家方舟號」魚雷轟炸機打傷舵機，並集結「喬治五世號」「羅德尼號」擊沉「俾斯麥號」！",
    });
  })();

  /* 20. dieppe — Aug 1942 Canadian Seawall & Casino Fortress Commando Raid */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6]], 2, "迪耶普海堤炮台與賭場要塞");
    patchBattle("dieppe", {
      kind: "zone", turnLimit: 18, promotion: false,
      terrain: [
        "c.B.H.B.c.",
        ".hFt.tFh..",
        "b.b.b.b.b.",
        "~~r~~~r~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("destroyer", 5, 2), P("destroyer", 5, 6), P("mtb", 4, 4),
        P("fighter", 6, 1), P("bomber", 6, 7),
        P("tank", 2, 4), P("engineer", 2, 2), P("engineer", 2, 6),
        P("commando", 2, 0), P("commando", 2, 8), P("infantry", 2, 3), P("infantry", 2, 5),
      ],
      ai: [
        P("hq", 0, 4), P("artillery", 0, 1), P("artillery", 0, 7),
        P("mortar", 1, 3), P("mortar", 1, 5), P("td", 0, 3),
        P("fighter", 0, 8), P("infantry", 1, 1), P("infantry", 1, 4), P("infantry", 1, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "德軍海岸炮台", side: "ai", types: ["artillery", "td"], total: 3 }],
      objectiveText: "率領加拿大第 2 師與皇家突擊隊強攻迪耶普卵石海灘，奪佔東西兩側炮台據點（或摧毀德軍司令部）！",
    });
  })();

  /* 21. torch — Nov 1942 Allied Amphibious Landings in Morocco/Algeria Coastal Cities */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 7]], 2, "卡薩布蘭卡港與阿爾及爾機場");
    patchBattle("torch", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "d.c.H.a.d.",
        ".pF..t.Fd.",
        "b.d.b.d.b.",
        "~~r~~~r~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("battleship", 6, 2), P("carrier", 6, 6),
        P("destroyer", 5, 3), P("destroyer", 5, 7),
        P("fighter", 5, 1), P("bomber", 5, 8),
        P("tank", 2, 3), P("tank", 2, 6), P("engineer", 2, 5),
        P("commando", 2, 1), P("infantry", 2, 0), P("infantry", 2, 4), P("infantry", 2, 8),
      ],
      ai: [
        P("hq", 0, 4), P("artillery", 0, 1), P("artillery", 0, 7), P("cruiser", 3, 1),
        P("tank", 1, 4), P("sub", 4, 6), P("fighter", 0, 8),
        P("infantry", 1, 2), P("infantry", 1, 6), P("infantry", 1, 3), P("infantry", 1, 8),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "北非維琪岸防與艦艇", side: "ai", types: ["artillery", "cruiser", "tank"], total: 4 }],
      objectiveText: "發動「火炬行動」登陸法屬北非，快速奪佔卡薩布蘭卡軍港與阿爾及爾機場（或攻陷總司令部）！",
    });
  })();

  /* 22. kasserine — Feb 1943 Tunisian Desert Mountain Pass Counterattack */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "td", "artillery"], "美第 1 裝甲師與英軍增援在凱塞林山口擊退隆美爾裝甲矛頭！");
    patchBattle("kasserine", {
      kind: "hunt", turnLimit: 18, promotion: true,
      terrain: [
        "d..mHd..d",
        ".d.=.=.d.",
        "m.d.=.d.m",
        ".x.=.=.x.",
        "m.d.F.d.m",
        ".d..=..d.",
        "d.c.H.c.d",
        ".........",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 5), P("td", 6, 2),
        P("artillery", 6, 6), P("fighter", 5, 0), P("bomber", 5, 8),
        P("engineer", 4, 4), P("commando", 4, 1), P("commando", 4, 7),
        P("infantry", 4, 2), P("infantry", 4, 6), P("infantry", 5, 4),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("tank", 1, 5), P("tank", 2, 4),
        P("td", 0, 5), P("artillery", 0, 2), P("artillery", 0, 6), P("fighter", 0, 8),
        P("infantry", 2, 2), P("infantry", 2, 6), P("infantry", 2, 3), P("infantry", 2, 5),
      ],
      zones: { flags: [[4, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "隆美爾非洲軍團戰車群", side: "ai", types: ["tank", "td", "artillery"], total: 6, zeroGood: true }],
      objectiveText: "扼守突尼斯凱塞林沙漠山口公路，重整美軍裝甲反擊並殲滅隆美爾突進的虎式／四號戰車群！",
    });
  })();

  /* 23. husky — Jul 1943 Sicily Gela Beachhead & Airborne Counter-Armor */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6]], 2, "傑拉高地與科米索機場");
    patchBattle("husky", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "m.cHc.c.m",
        ".aF...Fa.",
        "b.d.=.d.b",
        "~b~~~~~b~",
        "~~~~~~~~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
      ],
      player: [
        P("flagship", 6, 4), P("battleship", 5, 2), P("cruiser", 5, 6), P("destroyer", 4, 4),
        P("fighter", 5, 0), P("bomber", 5, 8),
        P("tank", 2, 3), P("tank", 2, 5), P("commando", 2, 1), P("commando", 2, 7),
        P("engineer", 2, 4), P("infantry", 2, 2), P("infantry", 2, 6),
      ],
      ai: [
        P("hq", 0, 3), P("tank", 0, 4), P("tank", 0, 6), P("td", 1, 4),
        P("artillery", 0, 2), P("artillery", 0, 5), P("bomber", 1, 0),
        P("infantry", 1, 2), P("infantry", 1, 6), P("infantry", 1, 3), P("infantry", 1, 5),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "赫爾曼·戈林裝甲師", side: "ai", types: ["tank", "td"], total: 3 }],
      objectiveText: "掩護第 82 空降師與美軍第 1 步兵師粉碎戈林裝甲師灘頭反撲，奪取傑拉高地與機場！",
    });
  })();

  /* 24. salerno — Sep 1943 Salerno Pocket Survival & Counterattack */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 4], [1, 7]], 2, "塞萊河谷北高地與煙草廠防線");
    patchBattle("salerno", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "m..cHc..m",
        ".t.cFc.F.",
        "b.b.=.b.b",
        "~r~~~~~~r",
        "~~~~~~~~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
      ],
      player: [
        P("flagship", 6, 4), P("battleship", 5, 3), P("battleship", 5, 5),
        P("destroyer", 4, 2), P("destroyer", 4, 6),
        P("fighter", 4, 0), P("bomber", 4, 8),
        P("tank", 2, 3), P("td", 2, 5), P("commando", 2, 1),
        P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 0, 3), P("tank", 0, 5), P("td", 1, 5),
        P("artillery", 0, 1), P("artillery", 0, 7), P("bomber", 1, 8), P("fighter", 1, 0),
        P("infantry", 1, 2), P("infantry", 1, 3), P("infantry", 1, 6),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "德軍第16裝甲師", side: "ai", types: ["tank", "td"], total: 3 }],
      objectiveText: "靠戰列艦「厭戰號」等艦炮頂住德軍第 16 裝甲師反撲，奪取薩萊諾谷地北翼高地！",
    });
  })();

  /* 25. northcape — Dec 1943 Arctic Polar Night Hunt for Scharnhorst */
  (function() {
    const ht = makeHuntTypesSpec(["battleship"], "德國戰列巡洋艦「沙恩霍斯特號」於北角極夜海戰被「約克公爵號」擊沉！");
    patchBattle("northcape", {
      kind: "hunt", turnLimit: 16, promotion: false,
      terrain: [
        "w.c.~~~~~",
        "~i~~~~~~~",
        "~~~~r~~~~",
        "~~~~~~~~~",
        "~~i~~~~r~",
        "~~~~~~~~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("battleship", 6, 3),
        P("cruiser", 5, 2), P("cruiser", 5, 6),
        P("destroyer", 5, 4), P("destroyer", 6, 5), P("destroyer", 6, 7),
        P("fighter", 7, 1),
      ],
      ai: [
        P("flagship", 0, 6), P("battleship", 1, 4),
        P("destroyer", 1, 2), P("destroyer", 1, 6), P("destroyer", 2, 4),
        P("sub", 2, 3), P("sub", 3, 7),
      ],
      zones: {}, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "德軍戰列艦「沙恩霍斯特號」", side: "ai", types: ["battleship"], total: 1, zeroGood: true }],
      objectiveText: "在北極極夜與冰洋暗礁間運用艦載雷達合圍擊沉「沙恩霍斯特號」！",
    });
  })();

  /* 26. anzio — Jan 1944 Anzio Marshland Bridgehead Breakout */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6]], 2, "阿爾巴諾山麓與齊斯泰爾納據點");
    patchBattle("anzio", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "m.c.H.c.m",
        ".gF.t.Fg.",
        "b.b.=.b.b",
        "~r~~~~~~r",
        "~~~~~~~~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
      ],
      player: [
        P("flagship", 6, 4), P("cruiser", 5, 2), P("cruiser", 5, 6), P("destroyer", 4, 4),
        P("fighter", 5, 8), P("bomber", 5, 0),
        P("tank", 2, 3), P("td", 2, 5), P("engineer", 2, 4),
        P("commando", 2, 1), P("infantry", 2, 2), P("infantry", 2, 6), P("infantry", 2, 7),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 0, 3), P("tank", 0, 5), P("artillery", 0, 1), P("artillery", 0, 7),
        P("mortar", 1, 3), P("mortar", 1, 5), P("bomber", 1, 8),
        P("infantry", 1, 1), P("infantry", 1, 4), P("infantry", 1, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "德第14集團軍火砲裝甲", side: "ai", types: ["tank", "artillery"], total: 4 }],
      objectiveText: "突破龐廷沼澤與「鐵路大炮」安齊奧安妮的封鎖，奪下齊斯泰爾納與阿爾巴諾據點！",
    });
  })();

  /* 27. caen — Jun/Jul 1944 Operation Goodwood Normandy Hedgerow Tank Clash */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 4], [1, 6]], 2, "卡昂城北奧東河與布爾格布斯高地");
    patchBattle("caen", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "c..H..c..",
        ".fF.F.Ff.",
        "t.c.=.c.t",
        ".f..=..f.",
        "c.t.=.t.c",
        ".f..=..f.",
        "a...H...a",
        ".........",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 4), P("tank", 5, 5), P("td", 6, 2),
        P("artillery", 6, 6), P("fighter", 6, 0), P("bomber", 6, 8),
        P("commando", 4, 2), P("commando", 4, 6),
        P("infantry", 4, 3), P("infantry", 4, 4), P("infantry", 4, 5),
      ],
      ai: [
        P("hq", 0, 3), P("tank", 0, 5), P("tank", 1, 3), P("tank", 1, 5), P("td", 0, 7),
        P("artillery", 0, 1), P("mortar", 2, 2), P("mortar", 2, 6),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "親衛隊第12希特勒青年裝甲師", side: "ai", types: ["tank", "td"], total: 4 }],
      objectiveText: "在「古德伍德行動」大轟炸後以英軍裝甲旅與螢火蟲反戰車連穿過樹籬(f)，奪下卡昂防線 2 處要衝！",
    });
  })();

  /* 28. falaise — Aug 1944 Maczek Polish 1st Armored Closing Chambois Corridor */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "td", "artillery"], "法萊斯口袋閉合！德軍第 7 集團軍突圍裝甲重兵遭到殲滅！");
    patchBattle("falaise", {
      kind: "hunt", turnLimit: 18, promotion: true,
      terrain: [
        "f.c.H.c.f",
        ".t..=..t.",
        "f.u.=.u.f",
        "..c.=.c..",
        ".f..F..f.",
        "t.c.=.c.t",
        "..c.H.c..",
        ".........",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 5), P("td", 6, 2),
        P("artillery", 6, 6), P("fighter", 5, 1), P("bomber", 5, 7),
        P("commando", 4, 2), P("commando", 4, 6), P("engineer", 4, 4),
        P("infantry", 4, 3), P("infantry", 4, 5),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("tank", 1, 5), P("td", 0, 5),
        P("artillery", 0, 2), P("artillery", 0, 6), P("commando", 2, 4),
        P("infantry", 1, 2), P("infantry", 1, 6), P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5),
      ],
      zones: { flags: [[4, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "口袋內德軍突圍裝甲", side: "ai", types: ["tank", "td", "artillery"], total: 5, zeroGood: true }],
      objectiveText: "指揮馬切克波蘭第 1 裝甲師「釘子陣」死鎖奧爾梅爾高地，在法萊斯口袋徹底殲滅突圍德軍重裝備！",
    });
  })();

  /* 29. dragoon — Aug 1944 Free French & US Landings in Provence (Toulon & Marseille Ports) */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6]], 2, "土倫與馬賽港口要塞");
    patchBattle("dragoon", {
      kind: "zone", turnLimit: 18, promotion: true,
      terrain: [
        "m.c.H.c.m",
        ".pF...Fp.",
        "b.b.=.b.b",
        "~~~~~~~~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
      ],
      player: [
        P("flagship", 6, 4), P("battleship", 5, 3), P("cruiser", 5, 5), P("destroyer", 4, 4),
        P("fighter", 4, 1), P("bomber", 4, 7),
        P("tank", 2, 3), P("tank", 2, 5), P("commando", 2, 1), P("commando", 2, 7),
        P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6),
      ],
      ai: [
        P("hq", 0, 4), P("artillery", 0, 2), P("artillery", 0, 6), P("tank", 1, 4),
        P("mortar", 1, 3), P("mortar", 1, 5), P("sub", 3, 2),
        P("infantry", 1, 1), P("infantry", 1, 7), P("infantry", 0, 3), P("infantry", 0, 5),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "德軍第19集團軍岸防", side: "ai", types: ["artillery", "tank"], total: 3 }],
      objectiveText: "發動南法普羅旺斯登陸，配合自由法國部隊一舉解放土倫與馬賽兩大深水軍港！",
    });
  })();

  /* 30. paris — Aug 1944 Leclerc 2nd Armored Division Liberates Seine Bridges & City Hall */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6], [2, 4]], 2, "凱旋門、協和廣場與巴黎市政廳");
    patchBattle("paris", {
      kind: "zone", turnLimit: 18, promotion: true,
      terrain: [
        "c..H..c..",
        ".hF.c.Fh.",
        "c.u.F.u.c",
        "~~b~~~b~~",
        "h.c.=.c.h",
        ".c..=..c.",
        "....H....",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 5), P("td", 6, 2),
        P("fighter", 6, 6), P("partisan", 4, 1), P("partisan", 4, 7),
        P("commando", 4, 3), P("commando", 4, 5),
        P("infantry", 4, 2), P("infantry", 4, 4), P("infantry", 4, 6),
      ],
      ai: [
        P("hq", 0, 3), P("tank", 0, 5), P("tank", 1, 4), P("artillery", 0, 1), P("artillery", 0, 7),
        P("mortar", 1, 3), P("mortar", 1, 5),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "巴黎城防德軍裝甲", side: "ai", types: ["tank", "artillery"], total: 4 }],
      objectiveText: "指揮勒克萊爾第 2 裝甲師與巴黎抵抗組織強渡塞納河，解放至少 2 座巴黎市中心地標（或迫使肖爾蒂茨司令部投降）！",
    });
  })();

  /* 31. aachen — Oct 1944 Siegfried Line Concrete Dragon's Teeth & Urban House-to-House Siege */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6], [2, 4]], 2, "亞琛要塞十字街與市政廳");
    patchBattle("aachen", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "c.B.H.B.c",
        ".hF.u.Fh.",
        "u.c.F.c.u",
        ".x.t.t.x.",
        "B..=.=..B",
        ".h.c.c.h.",
        "....H....",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("td", 5, 5), P("artillery", 6, 2), P("artillery", 6, 6),
        P("bomber", 6, 1), P("engineer", 4, 3), P("engineer", 4, 5),
        P("commando", 4, 1), P("commando", 4, 7),
        P("infantry", 4, 2), P("infantry", 4, 4), P("infantry", 4, 6),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 0, 3), P("td", 0, 5), P("artillery", 0, 1), P("artillery", 0, 7),
        P("mortar", 1, 3), P("mortar", 1, 5),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "齊格菲防線德軍裝甲", side: "ai", types: ["tank", "td", "artillery"], total: 4 }],
      objectiveText: "美軍首次攻入德國本土城市：工兵爆破龍牙雷區(x)，奪佔亞琛要塞至少 2 處核心城區據點！",
    });
  })();

  /* 32. remagen — Mar 1945 Intact Ludendorff Railway Bridge Across the Rhine */
  (function() {
    const cf = makeCaptureFlagsSpec([[2, 4], [1, 3], [1, 5]], 2, "魯登道夫大橋東岸橋頭與埃爾佩爾懸崖");
    patchBattle("remagen", {
      kind: "zone", turnLimit: 18, promotion: true,
      terrain: [
        "m..cHc..m",
        ".m.F.F.m.",
        "t.c.F.c.t",
        "~~~~l~~~~",
        "~~~~l~~~~",
        "c..l.l..c",
        ".a..H..a.",
      ],
      /* Notice col 4 has continuous 'l' railway bridge across rows 3 & 4 so Sherman tanks can blitz directly across the Rhine! */
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 4), P("tank", 5, 5),
        P("artillery", 6, 2), P("artillery", 6, 6),
        P("fighter", 6, 0), P("bomber", 6, 8),
        P("engineer", 5, 2), P("commando", 5, 6),
        P("infantry", 5, 1), P("infantry", 5, 7),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 4), P("td", 0, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("bomber", 0, 7), P("fighter", 0, 1), P("engineer", 2, 4),
        P("infantry", 2, 2), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 6),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "德軍萊茵東岸反撲群", side: "ai", types: ["tank", "td", "artillery", "bomber"], total: 5 }],
      objectiveText: "搶在德軍工兵炸毀前，以謝爾曼戰車沿中央完好鐵橋(l)強渡萊茵河，搶佔東岸橋頭並鞏固埃爾佩爾懸崖！",
    });
  })();
})();


/* ==========================================================================
 * PLAN B (Part 2): De-Clone Eastern/Arctic (21) & Pacific/SE Asia (13)
 * ========================================================================== */
(function() {
  if (!window._ww2Redesign || typeof BATTLES === "undefined") return;
  const { patchBattle, makeCaptureFlagsSpec, makeHuntTypesSpec, makeSurviveZoneSpec } = window._ww2Redesign;

  /* ---------------- NORTHERN / EASTERN / FAR EAST FRONT (21 Battles) ---------------- */

  /* 33. khalkhin — Aug 1939 Zhukov's Steppe Double Envelopment Across Khalkhin Gol */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "artillery"], "朱可夫諾門罕大合圍奏功！關東軍戰車與重炮群全數被殲！");
    patchBattle("khalkhin", {
      kind: "hunt", turnLimit: 18, promotion: true,
      terrain: [
        "d..H..d..",
        ".s.=.=.s.",
        "~~b~~~b~~",
        "d.s.F.s.d",
        ".d..=..d.",
        "d..c.c..d",
        ".s..H..s.",
      ],
      player: [
        P("hq", 6, 4), P("tank", 4, 2), P("tank", 4, 6), P("tank", 5, 4),
        P("artillery", 5, 1), P("artillery", 5, 7),
        P("fighter", 6, 0), P("bomber", 6, 8), P("commando", 4, 4),
        P("infantry", 3, 2), P("infantry", 3, 6), P("infantry", 4, 3), P("infantry", 4, 5),
      ],
      ai: [
        P("hq", 0, 3), P("tank", 1, 2), P("tank", 1, 6),
        P("artillery", 0, 1), P("artillery", 0, 7), P("fighter", 0, 5), P("bomber", 1, 8),
        P("infantry", 1, 3), P("infantry", 1, 5), P("infantry", 3, 4), P("infantry", 3, 1), P("infantry", 3, 7),
      ],
      zones: { flags: [[3, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "關東軍安岡戰車支隊與重炮", side: "ai", types: ["tank", "artillery"], total: 4, zeroGood: true }],
      objectiveText: "在蒙古草原上發動朱可夫式兩翼鉗形夾擊（1939 年尚無喀秋莎），全殲日本關東軍坦克與炮兵！",
    });
  })();

  /* 34. suomussalmi — Dec 1939 Finnish Ski Troops "Motti" Pockets on Frozen Raate Road */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "artillery", "transport"], "拉特公路蘇軍裝甲縱隊遭到芬蘭「莫蒂」袋形分割殲滅！");
    patchBattle("suomussalmi", {
      kind: "hunt", turnLimit: 18, promotion: true,
      terrain: [
        "f.w.=.w.f",
        ".f.w=w.f.",
        "f.t.i.t.f",
        ".w..=..w.",
        "f.i.F.i.f",
        ".f.w=w.f.",
        "w...H...w",
      ],
      player: [
        P("hq", 6, 4), P("partisan", 3, 2), P("partisan", 3, 6),
        P("commando", 4, 1), P("commando", 4, 7),
        P("mortar", 5, 2), P("mortar", 5, 6), P("artillery", 6, 2),
        P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 5, 4), P("infantry", 5, 5),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 4), P("tank", 2, 4), P("artillery", 0, 2), P("artillery", 0, 6),
        P("tank", 3, 4), P("fighter", 0, 8),
        P("infantry", 1, 3), P("infantry", 1, 5), P("infantry", 3, 3), P("infantry", 3, 5),
      ],
      zones: { flags: [[4, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "拉特公路被圍蘇軍裝甲縱隊", side: "ai", types: ["tank", "artillery"], total: 5, zeroGood: true }],
      objectiveText: "利用冬季森林雪地(f/w)分割切斷蘇軍第 44 師長蛇陣，全部殲滅其戰車、重炮與補給車隊！",
    });
  })();

  /* 35. mannerheim — Feb 1940 Karelian Isthmus Snow Bunkers & Lake Ice Defense */
  (function() {
    const sv = makeSurviveZoneSpec([[4, 4], [4, 5]], "芬蘭軍依託曼納海姆防線頂住紅軍炮火突擊滿 16 回合！", "曼納海姆防線蘇姆馬核心碉堡雙雙失守！");
    patchBattle("mannerheim", {
      kind: "survive", turnLimit: 16, promotion: false,
      terrain: [
        "w.c.=.c.w",
        ".w..=..w.",
        "f.x.t.x.f",
        ".t.B.B.t.",
        "i.w.FF.wi",
        ".f.wHHw.f",
        "w..c.c..w",
      ],
      player: [
        P("hq", 5, 4), P("artillery", 5, 2), P("artillery", 5, 6),
        P("mortar", 4, 3), P("mortar", 4, 6),
        P("engineer", 3, 2), P("engineer", 3, 6),
        P("commando", 4, 2), P("commando", 4, 7),
        P("infantry", 3, 3), P("infantry", 3, 4), P("infantry", 3, 5),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("tank", 1, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("bomber", 0, 7), P("fighter", 0, 1),
        P("infantry", 1, 1), P("infantry", 1, 4), P("infantry", 1, 7), P("infantry", 2, 4), P("infantry", 2, 1),
      ],
      zones: sv.zones, aiEval: sv.aiEval, endCheck: sv.endCheck,
      track: [{ label: "紅軍第7集團軍突破重裝", side: "ai", types: ["tank", "artillery", "bomber"], total: 5, zeroGood: true }],
      objectiveText: "在零下嚴寒中依托卡累利阿雷區與混凝土暗堡(B)死守曼納海姆防線 16 回合！",
    });
  })();

  /* 36. brest — Jun 1941 Day-1 Operation Barbarossa Bug River Island Citadel Holdout */
  (function() {
    const sv = makeSurviveZoneSpec([[4, 4], [4, 5]], "布列斯特要塞守軍「寧死不降」，堅守紅軍西部國門 15 回合！", "布列斯特要塞內城雙重核心淪陷！");
    patchBattle("brest", {
      kind: "survive", turnLimit: 15, promotion: false,
      terrain: [
        "c..l.l..c",
        ".bb~~~bb.",
        "c.u.B.u.c",
        "~t.B.B.t~",
        "u..cFFc.u",
        "~b.cHHc~b",
        ".........",
      ],
      player: [
        P("hq", 5, 4), P("mortar", 4, 3), P("mortar", 4, 6),
        P("artillery", 6, 4), P("engineer", 3, 4),
        P("commando", 4, 1), P("commando", 4, 7),
        P("infantry", 2, 4), P("infantry", 3, 2), P("infantry", 3, 6), P("infantry", 4, 4), P("infantry", 4, 5),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 0, 3), P("tank", 0, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("bomber", 0, 7), P("fighter", 0, 1), P("engineer", 2, 3), P("engineer", 2, 5),
        P("infantry", 1, 1), P("infantry", 1, 7), P("infantry", 2, 1), P("infantry", 2, 7),
      ],
      zones: sv.zones, aiEval: sv.aiEval, endCheck: sv.endCheck,
      track: [{ label: "德軍第45師攻城重火力", side: "ai", types: ["tank", "artillery", "bomber"], total: 5, zeroGood: true }],
      objectiveText: "在布格河環繞的廢墟要塞內堅守中央堡壘 15 回合（已修正史實開局無 T-34 增援、僅守軍輕重武器血戰）！",
    });
  })();

  /* 37. smolensk — Jul 1941 Yelnya Counterattack & Historic Combat Debut of Katyusha! */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "artillery"], "葉利尼亞反擊成功！蘇軍喀秋莎火箭炮初試啼聲擊潰古德里安先鋒！");
    patchBattle("smolensk", {
      kind: "hunt", turnLimit: 18, promotion: true,
      terrain: [
        "f.c.H.c.f",
        ".t..=..t.",
        "l.f.=.f.l",
        "..c.F.c..",
        ".t.l.l.t.",
        "f...=..f.",
        ".l.cHc.l.",
        ".........",
      ],
      player: [
        P("hq", 6, 4), P("katyusha", 5, 2), P("katyusha", 5, 6), P("tank", 5, 4),
        P("artillery", 6, 2), P("fighter", 6, 6),
        P("commando", 4, 2), P("commando", 4, 6),
        P("infantry", 4, 3), P("infantry", 4, 4), P("infantry", 4, 5), P("infantry", 5, 1),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("tank", 1, 5), P("tank", 2, 4),
        P("artillery", 0, 2), P("artillery", 0, 6), P("bomber", 0, 7),
        P("infantry", 2, 2), P("infantry", 2, 6), P("infantry", 2, 3), P("infantry", 2, 5),
      ],
      zones: { flags: [[3, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "古德里安裝甲集團先鋒", side: "ai", types: ["tank", "artillery"], total: 5, zeroGood: true }],
      objectiveText: "於斯摩棱斯克葉利尼亞突出部首度動用 BM-13「喀秋莎」火箭炮齊射反擊，殲滅德軍裝甲與炮兵群！",
    });
  })();

  /* 38. kiev — Sep 1941 Dnieper Line & Breakout from the Kiev Encirclement */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6]], 1, "基輔東北突圍走廊與渡口");
    patchBattle("kiev", {
      kind: "zone", turnLimit: 18, promotion: false,
      terrain: [
        "f..cHc..f",
        ".F.t.t.F.",
        "c..=.=..c",
        "~~b~~~b~~",
        ".g.c.c.g.",
        "t...=...t",
        "..c.H.c..",
        ".........",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 5),
        P("artillery", 6, 2), P("artillery", 6, 6),
        P("commando", 4, 2), P("commando", 4, 6),
        P("infantry", 4, 3), P("infantry", 4, 4), P("infantry", 4, 5), P("infantry", 5, 1), P("infantry", 5, 7),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 0, 2), P("tank", 0, 6), P("td", 1, 4),
        P("artillery", 0, 1), P("artillery", 0, 7), P("bomber", 0, 8), P("fighter", 0, 0),
        P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 1, 3), P("infantry", 1, 5),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "合圍德軍裝甲群", side: "ai", types: ["tank", "td"], total: 3 }],
      objectiveText: "率蘇聯西南方面軍突穿第聶伯河合圍圈，奪回北岸兩個突圍據點保存實力（或將死德軍司令部）！",
    });
  })();

  /* 39. rostov — Nov 1941 First Soviet Winter Liberation of Rostov-on-Don */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6], [2, 4]], 2, "羅斯托夫火車站與頓河橋頭");
    patchBattle("rostov", {
      kind: "zone", turnLimit: 18, promotion: true,
      terrain: [
        "w.c.H.c.w",
        ".lF.w.Fl.",
        "c.w.F.w.c",
        "~~i~~~i~~",
        "w.t.=.t.w",
        ".c..=..c.",
        "....H....",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 5), P("katyusha", 5, 2),
        P("artillery", 6, 6), P("fighter", 6, 1),
        P("commando", 4, 3), P("commando", 4, 5),
        P("infantry", 4, 1), P("infantry", 4, 4), P("infantry", 4, 7), P("infantry", 5, 4),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("tank", 1, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("mortar", 2, 3), P("mortar", 2, 5),
        P("infantry", 2, 1), P("infantry", 2, 4), P("infantry", 2, 7), P("infantry", 1, 4),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "克萊斯特第1裝甲集團軍", side: "ai", types: ["tank", "artillery"], total: 4 }],
      objectiveText: "踏過結冰的頓河冰橋，反攻收復羅斯托夫至少 2 處城市核心據點，迫使德軍首度在東線全面後撤！",
    });
  })();

  /* 40. rzhev — 1942 Rzhev "Meat Grinder" Mud, Marshes & Forest Trench Attrition */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "td", "artillery"], "突破「勒熱夫絞肉機」：莫德爾第 9 集團軍裝甲炮群遭到粉碎！");
    patchBattle("rzhev", {
      kind: "hunt", turnLimit: 20, promotion: true,
      terrain: [
        "f..cHc..f",
        ".t.B.B.t.",
        "g.t.=.t.g",
        ".f.x.x.f.",
        "g.t.F.t.g",
        ".t..=..t.",
        "c.f.H.f.c",
        ".........",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 5), P("katyusha", 7, 4),
        P("artillery", 7, 2), P("artillery", 7, 6), P("engineer", 4, 4),
        P("commando", 4, 1), P("commando", 4, 7),
        P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 5, 2), P("infantry", 5, 6),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 4), P("td", 0, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("mortar", 1, 2), P("mortar", 1, 6),
        P("infantry", 2, 2), P("infantry", 2, 3), P("infantry", 2, 4), P("infantry", 2, 5), P("infantry", 2, 6),
      ],
      zones: { flags: [[4, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "莫德爾第9集團軍重裝防線", side: "ai", types: ["tank", "td", "artillery"], total: 4, zeroGood: true }],
      objectiveText: "在伏爾加河上游泥沼(g)與茂密戰壕防線中推進，以工兵排雷、喀秋莎壓制並摧毀莫德爾重裝群！",
    });
  })();

  /* 41. caucasus — Aug 1942 High-Altitude Mt. Elbrus & Baku Oil Pass Defense */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "commando"], "高加索山口守衛成功！德國高山獵兵與裝甲先鋒被擋在巴庫油田之外！");
    patchBattle("caucasus", {
      kind: "hunt", turnLimit: 18, promotion: true,
      terrain: [
        "m.m.=.m.m",
        ".w.m=m.w.",
        "m.t.B.t.m",
        ".m..=..m.",
        "f.m.F.m.f",
        ".t..=..t.",
        "c.c.H.c.c",
      ],
      player: [
        P("hq", 6, 4), P("commando", 4, 2), P("commando", 4, 6),
        P("mortar", 5, 3), P("mortar", 5, 5),
        P("artillery", 6, 1), P("artillery", 6, 7), P("fighter", 6, 3), P("engineer", 4, 4),
        P("infantry", 4, 1), P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 4, 7),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 4), P("tank", 2, 4), P("artillery", 0, 3), P("artillery", 0, 5),
        P("commando", 2, 1), P("commando", 2, 7), P("bomber", 0, 7),
        P("infantry", 1, 2), P("infantry", 1, 6), P("infantry", 3, 2), P("infantry", 3, 6),
      ],
      zones: { flags: [[4, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "德軍高山獵兵與裝甲先鋒", side: "ai", types: ["tank", "commando"], total: 4, zeroGood: true }],
      objectiveText: "在海拔數千米的厄爾布魯士雪嶺隘口截斷德軍山地師與第 1 裝甲集團軍通往巴庫油田之路！",
    });
  })();

  /* 42. uranus — Nov 1942 Operation Uranus: Pincer Link-Up at Kalach-on-Don */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 4], [1, 6]], 2, "卡拉奇頓河橋與史達林格勒西側合圍環");
    patchBattle("uranus", {
      kind: "zone", turnLimit: 18, promotion: true,
      terrain: [
        "w..H..w..",
        ".wF.F.Fw.",
        "w.t.=.t.w",
        ".w..=..w.",
        "w.w.c.w.w",
        ".l..=..l.",
        "w.c.H.c.w",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 2), P("tank", 5, 4), P("tank", 5, 6), P("katyusha", 5, 1),
        P("artillery", 6, 2), P("artillery", 6, 6), P("fighter", 5, 7),
        P("commando", 4, 3), P("commando", 4, 5),
        P("infantry", 4, 1), P("infantry", 4, 4), P("infantry", 4, 7),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("tank", 1, 5), P("td", 0, 5),
        P("artillery", 0, 2), P("artillery", 0, 6), P("bomber", 0, 7),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "羅馬尼亞軍／德裝甲防線", side: "ai", types: ["tank", "td", "artillery"], total: 5 }],
      objectiveText: "發動「天王星行動」雪原雙翼大合圍，奪佔卡拉奇至少 2 處要衝徹底合圍保盧斯第 6 集團軍！",
    });
  })();

  /* 43. kharkov — Feb/Aug 1943 Donets Steppe Heavy Armor Clash (T-34 vs Tiger & Panther) */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "td"], "頓涅茨河裝甲大會戰勝出！親衛隊裝甲軍虎式戰車群遭到肅清！");
    patchBattle("kharkov", {
      kind: "hunt", turnLimit: 18, promotion: true,
      terrain: [
        "c..H..c..",
        ".t.c.c.t.",
        "..=..=...",
        "f.c.F.c.f",
        "..=..=...",
        ".l.t.t.l.",
        "c...H...c",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 2), P("tank", 5, 4), P("tank", 5, 6),
        P("td", 6, 2), P("katyusha", 6, 6),
        P("artillery", 6, 1), P("fighter", 6, 7),
        P("infantry", 4, 1), P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 4, 7),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("tank", 1, 5), P("td", 0, 5), P("td", 1, 2),
        P("artillery", 0, 1), P("artillery", 0, 7), P("bomber", 0, 8),
        P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 2, 1),
      ],
      zones: { flags: [[3, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "德軍黨衛軍虎式與獵豹", side: "ai", types: ["tank", "td"], total: 4, zeroGood: true }],
      objectiveText: "與曼施坦因的黨衛軍裝甲軍展開正面重裝對決，徹底擊毀德軍全部虎式與驅逐戰車！",
    });
  })();

  /* 44. dnieper — Autumn 1943 Bukrin & Lyutezh Bridgeheads Across the Wide Dnieper */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 3], [1, 5], [2, 4]], 1, "柳捷日與布克林西岸橋頭堡");
    patchBattle("dnieper", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "c..H..c..",
        ".tF...Ft.",
        "B.u.F.u.B",
        "~~b~~~b~~",
        "~~b~b~b~~",
        ".f.=.=.f.",
        "c..cHc..c",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 2), P("tank", 5, 6), P("katyusha", 6, 2),
        P("artillery", 6, 6), P("fighter", 6, 0), P("bomber", 6, 8),
        P("engineer", 5, 4), P("commando", 5, 1), P("commando", 5, 7),
        P("infantry", 4, 2), P("infantry", 5, 3), P("infantry", 4, 6),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 4), P("td", 0, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("mortar", 2, 2), P("mortar", 2, 6), P("bomber", 0, 7),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "德軍「東方壁壘」重裝", side: "ai", types: ["tank", "td", "artillery"], total: 4 }],
      objectiveText: "強渡寬闊的第聶伯河衝破德軍「黑豹-沃坦防線」，奪佔並鞏固西岸至少 2 處橋頭堡！",
    });
  })();

  /* 45. korsun — Feb 1944 Mud-Frozen Korsun-Cherkassy Pocket ("Little Stalingrad") */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "td", "artillery"], "科爾孫口袋內外突圍全部瓦解！德軍第 11、42 軍主力覆沒！");
    patchBattle("korsun", {
      kind: "hunt", turnLimit: 18, promotion: true,
      terrain: [
        "w.c.H.c.w",
        ".g.w.w.g.",
        "w.t.=.t.w",
        ".w.u.u.w.",
        "g.c.F.c.g",
        ".w..=..w.",
        "w..cHc..w",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 5), P("td", 6, 2),
        P("katyusha", 6, 6), P("fighter", 5, 1), P("commando", 4, 2), P("commando", 4, 6),
        P("infantry", 4, 3), P("infantry", 4, 4), P("infantry", 4, 5), P("infantry", 5, 7),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("tank", 1, 5), P("td", 0, 5),
        P("artillery", 0, 2), P("artillery", 0, 6),
        P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 3, 3), P("infantry", 3, 5),
      ],
      zones: { flags: [[4, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "口袋內與解圍德軍重裝備", side: "ai", types: ["tank", "td", "artillery"], total: 5, zeroGood: true }],
      objectiveText: "在泥濘解凍的烏克蘭原野圍殲科爾孫口袋中的維京師與赫貝救援兵團全部坦克和重炮！",
    });
  })();

  /* 46. bagration — Jun 1944 Operation Bagration: Corduroy Logs Through Pripet Marshes */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 4], [1, 6]], 2, "維捷布斯克、奧爾沙與明斯克走廊");
    patchBattle("bagration", {
      kind: "zone", turnLimit: 18, promotion: true,
      terrain: [
        "c..H..c..",
        ".F..Ft.F.",
        "g.=.f.=.g",
        ".g.c.c.g.",
        "f.=.=.=.f",
        ".l.t.t.l.",
        "c...H...c",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 2), P("tank", 5, 4), P("tank", 5, 6),
        P("katyusha", 6, 2), P("td", 6, 6), P("bomber", 6, 0), P("fighter", 6, 8),
        P("engineer", 4, 4), P("commando", 4, 2), P("commando", 4, 6),
        P("infantry", 4, 3), P("infantry", 4, 5),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("td", 0, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("mortar", 1, 5), P("fighter", 0, 1),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "德國中央集團軍核心", side: "ai", types: ["tank", "td", "artillery"], total: 4 }],
      objectiveText: "借工兵於白俄羅斯普里皮亞季沼澤(g)架設圓木路推進，重創德軍中央集團軍並奪下明斯克走廊 2 處重鎮！",
    });
  })();

  /* 47. vilnius — Jul 1944 Soviet Tank & Polish Home Army Urban Rail-Hub Siege */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 4], [2, 2], [2, 6]], 2, "維爾紐斯車站與老城堡壘");
    patchBattle("vilnius", {
      kind: "zone", turnLimit: 18, promotion: true,
      terrain: [
        "f..cHc..f",
        ".u.lFl.u.",
        "c.F.c.F.c",
        ".h.t.t.h.",
        "l..=.=..l",
        ".c.f.f.c.",
        "....H....",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 2), P("tank", 5, 6), P("td", 6, 2),
        P("katyusha", 6, 6), P("partisan", 3, 1), P("partisan", 3, 7),
        P("commando", 4, 4), P("infantry", 4, 2), P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 4, 6),
      ],
      ai: [
        P("hq", 0, 4), P("armoredtrain", 0, 2), P("tank", 1, 3), P("td", 1, 5),
        P("artillery", 0, 6), P("mortar", 2, 4), P("fighter", 0, 8),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "希特勒「堅固據點」德軍裝甲", side: "ai", types: ["armoredtrain", "tank", "td"], total: 3 }],
      objectiveText: "配合立陶宛境內波蘭救國軍敵後巷戰突襲，攻佔維爾紐斯至少 2 處鐵路樞紐與城堡據點！",
    });
  })();

  /* 48. jassy — Aug 1944 Iași-Chișinău Balkan Breakout Across Prut & Dniester */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 5], [1, 7]], 2, "雅西高地、基希訥烏與多瑙河門戶");
    patchBattle("jassy", {
      kind: "zone", turnLimit: 18, promotion: true,
      terrain: [
        "m..cHc..m",
        ".cF..F.Fc",
        "c.=.=.=.c",
        "~~b~~~b~~",
        ".a..=..a.",
        "c..l.l..c",
        "....H....",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 5), P("katyusha", 6, 2),
        P("td", 6, 6), P("bomber", 4, 1), P("fighter", 4, 7),
        P("commando", 5, 2), P("commando", 5, 6),
        P("infantry", 4, 2), P("infantry", 4, 4), P("infantry", 4, 6),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 4), P("td", 0, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("mortar", 2, 3), P("mortar", 2, 5),
        P("infantry", 2, 1), P("infantry", 2, 4), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "德羅南烏克蘭集團軍裝甲", side: "ai", types: ["tank", "td", "artillery"], total: 4 }],
      objectiveText: "以海空火力與快速裝甲兵團搶渡普魯特河、打通通往羅馬尼亞與巴爾幹之門！",
    });
  })();

  /* 49. budapest — Dec 1944 Twin-City Danube Siege (Buda Castle Hill & Pest Street Grid) */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6], [2, 4]], 2, "布達城堡山、佩斯議會與多瑙河橋頭");
    patchBattle("budapest", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "m.c.H.c.m",
        ".uF.u.Fu.",
        "c.h.F.h.c",
        "~~~b~b~~~",
        "c.u.=.u.c",
        ".h.c.c.h.",
        "....H....",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 5), P("katyusha", 6, 2),
        P("artillery", 6, 6), P("engineer", 4, 4),
        P("commando", 4, 1), P("commando", 4, 7), P("mortar", 5, 2),
        P("infantry", 4, 2), P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 4, 6),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 0, 3), P("td", 0, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("mortar", 1, 3), P("mortar", 1, 5),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "匈牙利與黨衛軍守備裝甲", side: "ai", types: ["tank", "td", "artillery"], total: 4 }],
      objectiveText: "跨越冰封多瑙河逐街逐屋清剿布達與佩斯雙子城，奪取布達城堡山等至少 2 處核心據點！",
    });
  })();

  /* 50. konigsberg — Apr 1945 Concentric Fort-Ring & Fortress Siege in East Prussia */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6], [2, 4]], 2, "柯尼斯堡內環堡壘群");
    patchBattle("konigsberg", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "~~c.H.c~~",
        ".B.F.F.B.",
        "c.x.F.x.c",
        ".t.B.B.t.",
        "u..=.=..u",
        ".l.c.c.l.",
        "....H....",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 5), P("td", 6, 2), P("katyusha", 6, 6),
        P("bomber", 6, 0), P("fighter", 6, 8),
        P("engineer", 4, 2), P("engineer", 4, 6),
        P("infantry", 4, 3), P("infantry", 4, 4), P("infantry", 4, 5),
      ],
      ai: [
        P("hq", 0, 4), P("artillery", 0, 2), P("artillery", 0, 6), P("tank", 0, 3), P("td", 0, 5),
        P("mortar", 1, 4), P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "柯尼斯堡環形要塞重火炮", side: "ai", types: ["tank", "td", "artillery"], total: 4 }],
      objectiveText: "先以重炮與航空轟炸壓制東普魯士百年要塞外環暗堡，以工兵破雷搶佔至少 2 座城防核心！",
    });
  })();

  /* 51. seelow — Apr 1945 Oder River Bridgehead & Flooded Marsh vs Terraced Seelow Heights */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 4], [1, 6]], 2, "澤洛高地稜線三處關鍵陣地");
    patchBattle("seelow", {
      kind: "zone", turnLimit: 18, promotion: true,
      terrain: [
        "m..cHc..m",
        ".tFtFtFt.",
        "g.x.=.x.g",
        "~~b~~~b~~",
        "g..=.=..g",
        ".a.l.l.a.",
        "....H....",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 4), P("tank", 5, 5),
        P("katyusha", 6, 2), P("artillery", 6, 6),
        P("bomber", 5, 1), P("fighter", 5, 7),
        P("engineer", 4, 3), P("engineer", 4, 5),
        P("infantry", 4, 2), P("infantry", 4, 4), P("infantry", 4, 6),
      ],
      ai: [
        P("hq", 0, 4), P("td", 0, 3), P("td", 0, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("mortar", 1, 3), P("mortar", 1, 5),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "海因里希「維斯瓦」防線裝甲炮群", side: "ai", types: ["td", "artillery"], total: 4 }],
      objectiveText: "冒著探照燈強光強渡奧得河濕地，工兵掃雷、喀秋莎萬炮齊發奪佔澤洛高地稜線！",
    });
  })();

  /* 52. prague — May 1945 Konev's Final Armored Dash Into Bohemia After Berlin Fall */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "td"], "布拉格攻勢大捷！捷克解放，歐戰最後一批德軍集團軍繳械！");
    patchBattle("prague", {
      kind: "hunt", turnLimit: 16, promotion: true,
      terrain: [
        "m.c.H.c.m",
        ".f..=..f.",
        "c.t.F.t.c",
        ".m..=..m.",
        "f.c.=.c.f",
        ".l..=..l.",
        "c...H...c",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 2), P("tank", 5, 4), P("tank", 5, 6),
        P("td", 6, 2), P("katyusha", 6, 6), P("fighter", 6, 1), P("bomber", 6, 7),
        P("partisan", 3, 2), P("commando", 4, 4),
        P("infantry", 4, 3), P("infantry", 4, 5),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("tank", 1, 5), P("td", 0, 5),
        P("artillery", 0, 2), P("artillery", 0, 6),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: { flags: [[2, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "舍爾納中央集團軍殘存裝甲", side: "ai", types: ["tank", "td"], total: 3, zeroGood: true }],
      objectiveText: "響應布拉格起義，指揮近衛坦克集團軍高速南下，徹底殲滅負隅頑抗的最後德軍裝甲部隊！",
    });
  })();

  /* 53. manchuria — Aug 1945 Operation August Storm: Soviet T-34 Blitz Across Greater Khingan Mountains */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "artillery", "armoredtrain"], "「八月風暴」閃電合圍完成！日本關東軍全線土崩瓦解！");
    patchBattle("manchuria", {
      kind: "hunt", turnLimit: 18, promotion: true,
      terrain: [
        "f.l.H.l.f",
        ".m.B.B.m.",
        "d..=.=..d",
        ".f.cFc.f.",
        "d..=.=..d",
        ".m..=..m.",
        "l...H...l",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 2), P("tank", 5, 4), P("tank", 5, 6),
        P("katyusha", 6, 2), P("td", 6, 6), P("fighter", 6, 1), P("bomber", 6, 7),
        P("commando", 4, 3), P("commando", 4, 5),
        P("infantry", 4, 2), P("infantry", 4, 6),
      ],
      ai: [
        P("hq", 0, 4), P("armoredtrain", 0, 2), P("tank", 1, 4),
        P("artillery", 0, 6), P("artillery", 1, 2),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7),
      ],
      zones: { flags: [[3, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "關東軍戰車與鐵道裝甲列車", side: "ai", types: ["armoredtrain", "tank", "artillery"], total: 4, zeroGood: true }],
      objectiveText: "率遠東紅軍裝甲洪流翻越大興安嶺草原山地，殲滅日本關東軍主力與裝甲列車！",
    });
  })();

  /* ---------------- PACIFIC & SOUTHEAST ASIA THEATER (13 Battles) ---------------- */

  /* 54. bataan — Jan-Apr 1942 Bataan Jungle Peninsula Defense (Mt. Samat & Abucay Line) */
  (function() {
    const ht = makeHuntTypesSpec(["tank", "artillery"], "巴丹半島「巴丹戰士」重創日軍本間第 14 軍進攻先鋒！");
    patchBattle("bataan", {
      kind: "hunt", turnLimit: 18, promotion: false,
      terrain: [
        "~f..=.c.~",
        "~m.t.t.m~",
        "~f.B.B.f~",
        "~m..F..m~",
        "~f.t.t.f~",
        "~b..H..b~",
        "~~~r~r~~~",
      ],
      player: [
        P("hq", 5, 4), P("artillery", 5, 3), P("artillery", 5, 5), P("td", 5, 2),
        P("mortar", 4, 2), P("mortar", 4, 6), P("commando", 3, 2), P("commando", 3, 6),
        P("infantry", 4, 3), P("infantry", 3, 4), P("infantry", 4, 5), P("infantry", 4, 4),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 0, 3), P("tank", 0, 5), P("artillery", 0, 2), P("artillery", 0, 6),
        P("bomber", 1, 0), P("fighter", 1, 8),
        P("infantry", 1, 2), P("infantry", 1, 4), P("infantry", 1, 6), P("infantry", 2, 4),
      ],
      zones: { flags: [[3, 4]] }, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "日軍本間第14軍重裝與炮群", side: "ai", types: ["tank", "artillery"], total: 4, zeroGood: true }],
      objectiveText: "在斷糧缺藥下依托巴丹叢林山地戰壕阻擊日軍，擊毀本間雅晴麾下的戰車與重炮！",
    });
  })();

  /* 55. corregidor — May 1942 Tadpole-Shaped Island Malinta Tunnel Last Stand */
  (function() {
    const sv = makeSurviveZoneSpec([[4, 4], [4, 5]], "溫萊特指揮科雷希多島「岩石要塞」岸防炮台死戰滿 15 回合！", "馬林塔隧道核心防線淪陷！");
    patchBattle("corregidor", {
      kind: "survive", turnLimit: 15, promotion: false,
      terrain: [
        "~~~~~~~~~",
        "~~b~b~b~~",
        "~m.tBt.m~",
        "~b.B.B.b~",
        "~~cFFH.~~",
        "~~b~~~b~~",
        "~~~~~~~~~",
      ],
      player: [
        P("hq", 4, 5), P("artillery", 3, 2), P("artillery", 3, 6),
        P("mortar", 4, 2), P("mortar", 4, 6),
        P("engineer", 2, 3), P("engineer", 2, 5),
        P("commando", 2, 2), P("commando", 2, 6),
        P("infantry", 3, 3), P("infantry", 3, 4), P("infantry", 3, 5),
      ],
      ai: [
        P("flagship", 0, 4), P("cruiser", 0, 2), P("destroyer", 0, 6),
        P("bomber", 0, 1), P("bomber", 0, 7), P("fighter", 0, 8),
        P("commando", 1, 2), P("commando", 1, 6),
        P("infantry", 1, 4), P("infantry", 2, 4), P("infantry", 3, 1), P("infantry", 3, 7),
      ],
      zones: sv.zones, aiEval: sv.aiEval, endCheck: sv.endCheck,
      track: [{ label: "日軍強襲登陸海空火力", side: "ai", types: ["cruiser", "destroyer", "bomber"], total: 4, zeroGood: true }],
      objectiveText: "在馬尼拉灣孤島海岸炮台與馬林塔坑道中堅守 15 回合（已徹底修正真實蝌蚪形孤島地形）！",
    });
  })();

  /* 56. javasea — Feb 1942 Doorman's ABDA Four-Nation Fleet vs IJN Surface Raiders */
  (function() {
    const ht = makeHuntTypesSpec(["cruiser", "destroyer"], "ABDA 四國聯合艦隊以勇氣攔截擊退了日軍爪哇登陸護航主力！");
    patchBattle("javasea", {
      kind: "hunt", turnLimit: 16, promotion: false,
      terrain: [
        "~~~~~~~~~~",
        "~r~~~~~~~r",
        "~~~~s~~~~~",
        "~~~~~~~~~~",
        "~~r~~~~r~~",
        "~~~~~~~~~~",
        "~b~~b~b~~~",
        "~c~~c~~c~~",
      ],
      player: [
        P("flagship", 6, 5), P("cruiser", 5, 2), P("cruiser", 5, 6), P("cruiser", 5, 8),
        P("destroyer", 5, 1), P("destroyer", 5, 4), P("destroyer", 5, 7), P("sub", 4, 3),
      ],
      ai: [
        P("flagship", 0, 5), P("cruiser", 1, 3), P("cruiser", 1, 7),
        P("destroyer", 2, 2), P("destroyer", 2, 3), P("destroyer", 2, 8),
        P("bomber", 0, 2), P("fighter", 0, 8),
      ],
      zones: {}, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "日軍「那智／羽黑」等巡洋驅逐群", side: "ai", types: ["cruiser", "destroyer"], total: 5, zeroGood: true }],
      objectiveText: "指揮杜爾曼少將的美英荷澳四國聯合艦隊「跟我來！」，殲滅阻擋爪哇登陸的日軍水面巡洋與驅逐艦隊！",
    });
  })();

  /* 57. milnebay — Aug 1942 First Ground Defeat of Japanese Forces (Muddy Airstrips & Rain) */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6]], 2, "Gili Gili 日軍灘頭登陸營區與東翼野戰機場");
    patchBattle("milnebay", {
      kind: "zone", turnLimit: 18, promotion: true,
      terrain: [
        "f.c.H.c.f",
        ".bF.g.Fb.",
        "g.a.=.a.g",
        "~r~~b~~r~",
        "~~~~~~~~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
      ],
      player: [
        P("flagship", 6, 4), P("destroyer", 4, 3), P("destroyer", 4, 5),
        P("fighter", 5, 2), P("fighter", 5, 6),
        P("tank", 2, 4), P("engineer", 2, 2), P("engineer", 2, 6),
        P("commando", 2, 1), P("commando", 2, 7),
        P("infantry", 2, 3), P("infantry", 2, 5),
      ],
      ai: [
        P("hq", 0, 4), P("tank", 1, 3), P("artillery", 0, 2), P("artillery", 0, 6),
        P("mortar", 1, 5), P("commando", 1, 1), P("commando", 1, 7),
        P("infantry", 0, 3), P("infantry", 0, 5), P("infantry", 1, 4),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "日本海軍特別陸戰隊重火", side: "ai", types: ["tank", "artillery"], total: 3 }],
      objectiveText: "憑藉澳軍步兵與皇家澳空軍戰機於米爾恩灣泥濘機場群擊潰日本海軍陸戰隊，奪取兩處據點！",
    });
  })();

  /* 58. kokoda — Jul-Nov 1942 Narrow Owen Stanley Jungle Ridge Trail */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 4], [3, 4]], 2, "伊奧里巴瓦高地與科科達機場");
    patchBattle("kokoda", {
      kind: "zone", turnLimit: 18, promotion: false,
      terrain: [
        "m.f.H.f.m",
        ".f.aFa.f.",
        "m.f.=.f.m",
        ".m.tFt.m.",
        "f.m.=.m.f",
        ".f.t.t.f.",
        "m...H...m",
      ],
      player: [
        P("hq", 6, 4), P("commando", 4, 3), P("commando", 4, 5),
        P("partisan", 3, 2), P("partisan", 3, 6),
        P("mortar", 5, 2), P("mortar", 5, 6), P("artillery", 6, 2),
        P("engineer", 5, 4), P("infantry", 4, 1), P("infantry", 4, 4), P("infantry", 4, 7),
      ],
      ai: [
        P("hq", 0, 4), P("mortar", 1, 3), P("mortar", 1, 5), P("artillery", 0, 3),
        P("commando", 2, 2), P("commando", 2, 6),
        P("infantry", 2, 3), P("infantry", 2, 4), P("infantry", 2, 5), P("infantry", 1, 1), P("infantry", 1, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "日軍南海支隊山地兵力", side: "ai", types: ["mortar", "commando", "infantry"], total: 9 }],
      objectiveText: "在沒有重型坦克的熱帶高山雨林獨木道上步步奪回高地與科科達簡陋機場（純山地輕裝肉搏戰）！",
    });
  })();

  /* 59. savo — Oct-Nov 1942 Ironbottom Sound Narrow Night Cruiser/Destroyer Ambush */
  (function() {
    const ht = makeHuntTypesSpec(["battleship", "cruiser"], "鐵底灣夜戰大捷！日本「比叡號／霧島號」戰艦與重巡編隊沉沒！");
    patchBattle("savo", {
      kind: "hunt", turnLimit: 16, promotion: false,
      terrain: [
        "~~~m~~~~~~",
        "~~~~~~~~~~",
        "~~r~~~~~~~",
        "~~~~m~~~~~",
        "~s~~~~~~r~",
        "~~~~~~~~~~",
        "~~~~~~r~~~",
        "~~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("battleship", 6, 3), P("battleship", 6, 5),
        P("cruiser", 5, 2), P("cruiser", 5, 6),
        P("destroyer", 5, 4), P("destroyer", 6, 1), P("destroyer", 6, 7),
        P("mtb", 4, 5),
      ],
      ai: [
        P("flagship", 0, 5), P("battleship", 1, 4), P("battleship", 1, 6),
        P("cruiser", 2, 3), P("cruiser", 2, 7),
        P("destroyer", 2, 5), P("destroyer", 1, 2), P("destroyer", 1, 8),
      ],
      zones: {}, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "日軍金剛級戰艦與重巡", side: "ai", types: ["battleship", "cruiser"], total: 4, zeroGood: true }],
      objectiveText: "在薩沃島暗礁狹長海峽進行零距離夜間砲戰，全殲近藤與阿部艦隊的全部戰列艦與重巡！",
    });
  })();

  /* 60. santacruz — Oct 1942 USS Enterprise Solo Carrier Duel vs Shokaku & Zuikaku */
  (function() {
    const ht = makeHuntTypesSpec(["carrier"], "「企業號」單艦力戰到底！翔鶴號與瑞鳳號遭到艦載機群癱瘓！");
    patchBattle("santacruz", {
      kind: "hunt", turnLimit: 16, promotion: false,
      terrain: [
        "~~~~~~~~~~",
        "~~~~r~~~~~",
        "~~~~~~~~~~",
        "~s~~~~~~r~",
        "~~~~~~~~~~",
        "~~~r~~~~~~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("carrier", 6, 4), P("battleship", 6, 2),
        P("cruiser", 5, 6), P("destroyer", 5, 3), P("destroyer", 5, 5),
        P("fighter", 5, 1), P("fighter", 5, 7), P("bomber", 6, 6), P("bomber", 6, 1),
      ],
      ai: [
        P("flagship", 0, 5), P("carrier", 1, 3), P("carrier", 1, 7),
        P("cruiser", 2, 5), P("destroyer", 2, 2), P("destroyer", 2, 8),
        P("fighter", 2, 4), P("bomber", 1, 1), P("bomber", 1, 9),
      ],
      zones: {}, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "日本機動航母(翔鶴/瑞鳳)", side: "ai", types: ["carrier"], total: 2, zeroGood: true }],
      objectiveText: "大黃蜂號重創後，指揮「大E」企業號獨撐太平洋大局，擊沉日本翔鶴／瑞鳳兩艘航母！",
    });
  })();

  /* 61. bougainville — Nov 1943 Empress Augusta Bay Mud & Coconut Grove Beachhead */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6]], 2, "托羅基納角海岸機場與日軍反撲高地");
    patchBattle("bougainville", {
      kind: "zone", turnLimit: 18, promotion: true,
      terrain: [
        "f.c.H.c.f",
        ".aF...Fa.",
        "f.t.=.t.f",
        "b.b.=.b.b",
        "~~~~~~~~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
      ],
      player: [
        P("flagship", 6, 4), P("cruiser", 5, 2), P("cruiser", 5, 6), P("destroyer", 4, 4),
        P("fighter", 4, 1), P("bomber", 4, 7),
        P("tank", 3, 4), P("engineer", 3, 2), P("engineer", 3, 6),
        P("commando", 3, 1), P("commando", 3, 7),
        P("infantry", 3, 3), P("infantry", 3, 5),
      ],
      ai: [
        P("hq", 0, 4), P("artillery", 0, 2), P("artillery", 0, 6), P("tank", 1, 4),
        P("mortar", 2, 3), P("mortar", 2, 5), P("fighter", 0, 8),
        P("infantry", 1, 1), P("infantry", 1, 7), P("infantry", 2, 1), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "日軍第17軍反撲重火", side: "ai", types: ["artillery", "tank"], total: 3 }],
      objectiveText: "在布干維爾奧古斯塔皇后灣奪佔托羅基納沼澤(g)前線機場，建立壓制拉包爾的前哨基地！",
    });
  })();

  /* 62. kwajalein — Feb 1944 Narrow Coral Strip Coordinated Bombardment ("Flintlock") */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 4], [1, 6]], 2, "夸賈林主島機場、碼頭與地下掩體");
    patchBattle("kwajalein", {
      kind: "zone", turnLimit: 16, promotion: true,
      terrain: [
        "~~~cHc~~~",
        "~bFaBaFb~",
        "~b.t.t.b~",
        "~~b.=.b~~",
        "~~r~s~r~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("battleship", 6, 2), P("battleship", 6, 6),
        P("destroyer", 5, 3), P("destroyer", 5, 5), P("fighter", 6, 0), P("bomber", 6, 8),
        P("tank", 3, 3), P("engineer", 3, 2), P("engineer", 3, 6),
        P("commando", 4, 4), P("infantry", 2, 1), P("infantry", 2, 7),
      ],
      ai: [
        P("hq", 0, 4), P("artillery", 1, 3), P("artillery", 1, 5),
        P("mortar", 2, 2), P("mortar", 2, 6),
        P("infantry", 1, 1), P("infantry", 1, 7), P("commando", 1, 2), P("commando", 1, 6),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "秋山門造環礁守軍", side: "ai", types: ["artillery", "mortar", "commando"], total: 6 }],
      objectiveText: "在極窄的珊瑚礁長條沙堤上展開海軍壓倒性艦炮協同，48 小時內奪下夸賈林至少 2 處核心點！",
    });
  })();

  /* 63. saipan — Jun 1944 Mt. Tapotchau Central Ridge, Sugar Mill & Banzai Cliff */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6], [2, 4]], 2, "塔波查山峰頂、加拉班港與阿斯利托機場");
    patchBattle("saipan", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "~m.cHc.m~",
        "~pF.m.Fa~",
        "~b.B.F.b~",
        "~b.t.=.b~",
        "~~r~~~r~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
      ],
      player: [
        P("flagship", 6, 4), P("battleship", 5, 2), P("cruiser", 5, 6),
        P("destroyer", 4, 4), P("fighter", 5, 0), P("bomber", 5, 8),
        P("tank", 3, 5), P("engineer", 3, 3), P("commando", 3, 1), P("commando", 3, 7),
        P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 3, 6),
      ],
      ai: [
        P("hq", 0, 4), P("artillery", 0, 2), P("artillery", 0, 6), P("tank", 2, 5),
        P("mortar", 1, 4), P("commando", 2, 2), P("commando", 2, 6),
        P("infantry", 1, 1), P("infantry", 1, 7), P("infantry", 2, 3), P("infantry", 2, 7),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "齋藤義次與南雲忠一守軍", side: "ai", types: ["artillery", "tank", "mortar"], total: 4 }],
      objectiveText: "仰攻塞班島制高點塔波查山與加拉班港區，為未來 B-29 轟炸日本本土奪取基地！",
    });
  })();

  /* 64. philippinesea — Jun 1944 "Great Marianas Turkey Shoot" Massive Carrier & Air Battle */
  (function() {
    const ht = makeHuntTypesSpec(["carrier", "fighter", "bomber"], "「馬里亞納射火雞大賽」落幕！日本聯合艦隊航空戰力幾乎全部報銷！");
    patchBattle("philippinesea", {
      kind: "hunt", turnLimit: 18, promotion: false,
      terrain: [
        "~~~~~~~~~~",
        "~~r~~~~~~~",
        "~~~~~~~~r~",
        "~~~~~~s~~~",
        "~~~~~~~~~~",
        "~r~~~~~~~~",
        "~~~~r~~~~~",
        "~~~~~~~~~~",
      ],
      player: [
        P("flagship", 7, 4), P("carrier", 6, 2), P("carrier", 6, 6), P("battleship", 7, 1),
        P("destroyer", 5, 4), P("sub", 4, 2),
        P("fighter", 5, 2), P("fighter", 5, 5), P("fighter", 5, 8), P("bomber", 6, 4),
      ],
      ai: [
        P("flagship", 0, 5), P("carrier", 1, 3), P("carrier", 1, 7),
        P("cruiser", 2, 5), P("destroyer", 2, 2),
        P("fighter", 2, 3), P("fighter", 2, 7), P("bomber", 1, 1), P("bomber", 1, 5), P("bomber", 1, 9),
      ],
      zones: {}, aiEval: ht.aiEval, endCheck: ht.endCheck,
      track: [{ label: "小澤機動艦隊航母與艦載機", side: "ai", types: ["carrier", "fighter", "bomber"], total: 7, zeroGood: true }],
      objectiveText: "駕駛 F6F 地獄貓戰鬥機與第 58 特混艦隊發動制空攔截，擊落小澤治三郎的艦載機與航母（注意：1944.6 尚無神風隊）！",
    });
  })();

  /* 65. peleliu — Sep 1944 Umurbrogol Bloody Nose Ridge Limestone Caves */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 4], [1, 6]], 2, "血鼻嶺坑道堡壘與南端機場");
    patchBattle("peleliu", {
      kind: "zone", turnLimit: 22, promotion: true,
      terrain: [
        "~m.mHm.m~",
        "~B.F.F.F~",
        "~m.t.t.m~",
        "~bxaa=.b~",
        "~~r~~~r~~",
        "~~~~~~~~~",
        "~~~~~~~~~",
      ],
      player: [
        P("flagship", 6, 4), P("battleship", 5, 2), P("cruiser", 5, 6), P("destroyer", 4, 4),
        P("fighter", 5, 0), P("bomber", 5, 8),
        P("tank", 3, 5), P("engineer", 3, 2), P("engineer", 3, 6),
        P("commando", 3, 1), P("commando", 3, 7),
        P("infantry", 3, 3), P("infantry", 3, 4),
      ],
      ai: [
        P("hq", 0, 4), P("artillery", 1, 1), P("artillery", 1, 7),
        P("mortar", 2, 2), P("mortar", 2, 6),
        P("engineer", 1, 4), P("commando", 2, 4), P("commando", 1, 3),
        P("infantry", 1, 5), P("infantry", 2, 3), P("infantry", 2, 5),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "中川州男血鼻嶺坑道守軍", side: "ai", types: ["artillery", "mortar", "commando"], total: 6 }],
      objectiveText: "仰攻險峻石灰岩洞窟群「血鼻嶺」，破除坑道反斜火力奪取至少 2 座堡壘高地！",
    });
  })();

  /* 66. manila — Feb/Mar 1945 Intramuros Walled Old City & Pasig River Street Combat */
  (function() {
    const cf = makeCaptureFlagsSpec([[1, 2], [1, 6], [2, 4]], 2, "聖地亞哥堡、郵政總局與王城議會");
    patchBattle("manila", {
      kind: "zone", turnLimit: 20, promotion: true,
      terrain: [
        "~c.B.H.B.",
        "~uF.c.Fu.",
        ".h.u.F.h.",
        "~~b~~~b~~",
        "c.u.=.u.c",
        ".h.c.c.h.",
        "....H....",
      ],
      player: [
        P("hq", 6, 4), P("tank", 5, 3), P("tank", 5, 5), P("artillery", 6, 2), P("artillery", 6, 6),
        P("engineer", 4, 2), P("engineer", 4, 6),
        P("commando", 4, 4), P("partisan", 5, 1), P("fighter", 5, 7),
        P("infantry", 4, 1), P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 4, 7),
      ],
      ai: [
        P("hq", 0, 4), P("artillery", 0, 2), P("artillery", 0, 6), P("mortar", 1, 4),
        P("commando", 1, 3), P("commando", 1, 5),
        P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 7), P("infantry", 1, 1),
      ],
      zones: cf.zones, aiEval: cf.aiEval, endCheck: cf.endCheck,
      track: [{ label: "岩淵三次海軍特別陸戰隊", side: "ai", types: ["artillery", "mortar", "commando"], total: 5 }],
      objectiveText: "率美軍第 1 騎兵師、第 37 步兵師與菲律賓游擊隊逐棟清掃馬尼拉王城區(Intramuros)，光復至少 2 座核心據點！",
    });
  })();
})();
