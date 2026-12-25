/* ==========================================================================
 * 烽煙棋局 · 120 場二戰史詩戰役資料與地形定義 (All 120 WWII Battles Data)
 * ========================================================================== */
"use strict";

const TERRAIN = {
  "~": { name: "海域", water: true },
  "b": { name: "沙灘", land: true },
  ".": { name: "平原", land: true },
  "f": { name: "森林", land: true, noVehicle: true },
  "c": { name: "城鎮", land: true },
  "u": { name: "廢墟", land: true, noVehicle: true },
  "m": { name: "山地", land: true, infOnly: true },
  "s": { name: "沙洲", land: true },
  "w": { name: "雪原", land: true },
  "i": { name: "冰面", land: true },
  "d": { name: "沙漠", land: true },
  "x": { name: "雷區", land: true, noGround: true },
  "B": { name: "碉堡", land: true, marker: "bunker" },
  "F": { name: "據點", land: true, marker: "flag" },
};

function P(type, r, c) { return { type, r, c }; }

const BATTLES = {

/* ================= 1. 敦克爾克大撤退 ================= */
dunkirk: {
  id: "dunkirk",
  name: "敦克爾克大撤退",
  nameEn: "DUNKIRK · Operation Dynamo",
  year: 1940,
  location: "法國 · 敦克爾克 (Dunkirk, France)",
  flagP: "🇬🇧", flagA: "🇩🇪",
  playerSide: "英法遠征軍",
  aiSide: "德軍裝甲兵團",
  difficulty: 2,
  diffText: "★★☆☆☆ 中等 —— 任務型關卡：不必殲滅德軍，只要搶在裝甲部隊合圍前把士兵送上海灘。德軍坦克推進極快，但你有皇家海軍艦炮與兩架皇家空軍戰機掩護。",
  theme: "dunkirk",
  cols: 10, rows: 8,
  terrain: [
    "~~~~~~~~~~",
    "~~~~~~~~~~",
    "bbbbbbbbbb",
    "..fcccf...",
    ".f.....f..",
    "...f.....m",
    "..f.....f.",
    "..........",
  ],
  playerDir: -1, aiDir: -1,   // 雙方步兵都朝海邊(上)推進：盟軍撤退、德軍追擊
  promotion: false,
  pieces: {
    player: [
      P("hq", 3, 0), P("fighter", 3, 2), P("fighter", 3, 8), P("commando", 3, 7),
      P("infantry", 4, 1), P("infantry", 4, 2), P("infantry", 4, 4), P("infantry", 4, 5),
      P("infantry", 4, 6), P("infantry", 4, 8),
      P("infantry", 5, 2), P("infantry", 5, 3), P("infantry", 5, 5), P("infantry", 5, 7),
      P("infantry", 5, 9),
      P("destroyer", 0, 2), P("destroyer", 0, 7), P("battleship", 1, 4),
    ],
    ai: [
      P("hq", 7, 9),
      P("tank", 6, 3), P("tank", 6, 5), P("tank", 6, 7), P("tank", 6, 1),
      P("fighter", 7, 5), P("bomber", 7, 4),
      P("infantry", 7, 0), P("infantry", 7, 1), P("infantry", 7, 2), P("infantry", 7, 3),
      P("infantry", 7, 7), P("infantry", 7, 8),
    ],
  },
  zones: { evacRow: 2, evacNeed: 7 },
  kind: "evac",
  track: [
    { label: "待撤步兵", side: "player", types: ["infantry"], total: 11 },
  ],
  turnLimit: 28,
  briefing: "1940年5月，德軍裝甲部隊閃電般穿越阿登森林，四十萬英法聯軍被壓縮在敦克爾克的海灘上。皇家海軍徵調了一切能漂浮的船隻——「發電機行動」開始了。\n\n你是撤退行動的指揮官：把士兵穿過廢墟與森林，送上海灘（第3列的撤退區）。德軍坦克正從南面追來，空軍也在頭頂盤旋。",
  objectiveText: "在 28 回合內，讓至少 7 名步兵抵達海灘撤退區（步兵踏上第 3 列沙灘即登船撤離）；或直接將死德軍司令部。",
  loseText: "司令部被攻陷、步兵全數損失，或 28 回合內撤離人數不足 7 人。",
  terrainNote: "沙灘=撤退區（步兵踏上即撤離）；森林與廢墟可阻擋德軍坦克；皇家海軍軍艦可用艦炮轟擊任何目標（包括岸上與空中）。",
  forcesText: {
    player: "步兵×11 · 突擊隊×1 · 戰機×2 (RAF) · 驅逐艦×2 · 戰列艦×1 · 司令部",
    ai: "坦克×4 · 步兵×6 · 戰機×1 · 轟炸機×1 (斯圖卡) · 司令部",
  },
  aiEval(st) {
    let v = 0;
    for (const p of piecesOf(st, "player")) {
      if (p.type === "infantry") v += (p.r - 2) * 28;   // 阻止盟軍步兵接近海灘
    }
    for (const p of piecesOf(st, "ai")) {
      if (p.r <= 3) v += (4 - p.r) * 16;                // 德軍搶佔海灘一線
    }
    return v;
  },
  history: "歷史上，1940年5月26日至6月4日，超過 338,000 名盟軍士兵從敦克爾克撤回英國。近千艘「小船艦隊」——漁船、遊艇甚至救生艇——參與了這場奇蹟。丘吉爾稱之為「奇蹟般的拯救」，但也提醒：「戰爭不是靠撤退贏得的。」",
  resultText: {
    win: "船隊駛離海灘，士氣得以保存——「敦克爾克精神」將支撐不列顛繼續戰鬥！",
    lose: "包圍圈收緊了……但歷史上，總有人堅持到最後一艘船離岸。再試一次，指揮官。",
  },
  endCheck(st) {
    const need = st.battle.zones.evacNeed;
    if (st.evac >= need) return { result: "win", reason: `成功撤離 ${st.evac} 名士兵！` };
    if (piecesOf(st, "player").filter(p => p.type === "infantry").length === 0 && st.evac < need)
      return { result: "lose", reason: "步兵全軍覆沒，撤退失敗。" };
    if (st.playerTurns >= st.battle.turnLimit)
      return st.evac >= need ? { result: "win", reason: `撤離 ${st.evac} 名士兵！` }
                          : { result: "lose", reason: `時間耗盡，只撤離了 ${st.evac}/${need} 名士兵。` };
    return null;
  },
},

/* ================= 2. 珍珠港事變 ================= */
pearl: {
  id: "pearl",
  name: "珍珠港事變",
  nameEn: "PEARL HARBOR · 太平洋艦隊保衛戰",
  year: 1941,
  location: "美國夏威夷 · 歐胡島 (Oahu, Hawaii)",
  flagP: "🇺🇸", flagA: "🇯🇵",
  playerSide: "美軍太平洋艦隊",
  aiSide: "日本聯合艦隊機動部隊",
  difficulty: 3,
  diffText: "★★★☆☆ 較難 —— 防衛戰：敵方攻擊波從海上撲來，你的主力艦錨泊在港內機動受限。艦炮可以對空射擊、戰機可以攔截，但轟炸機一波接一波。撐住，或反擊航母！",
  theme: "pearl",
  cols: 9, rows: 8,
  terrain: [
    "mmm.b~~~~",
    "mf..b~~~~",
    "m.c.b~~~~",
    "...cb~~~~",
    "..c.b~~~~",
    ".f..b~~~~",
    "..f.b~~~~",
    "...fb~~~~",
  ],
  playerDir: -1, aiDir: 1,
  promotion: false,
  pieces: {
    player: [
      P("hq", 2, 2),
      P("battleship", 3, 5), P("battleship", 4, 5), P("battleship", 4, 6),
      P("destroyer", 3, 6), P("destroyer", 5, 5),
      P("sub", 7, 5),
      P("fighter", 1, 3), P("fighter", 3, 1),
      P("commando", 5, 1), P("commando", 6, 2),
    ],
    ai: [
      P("flagship", 0, 8),
      P("carrier", 0, 7), P("carrier", 6, 8),
      P("destroyer", 1, 7), P("destroyer", 5, 7), P("destroyer", 1, 8),
      P("sub", 7, 6),
      P("bomber", 0, 6), P("bomber", 3, 7), P("bomber", 5, 8),
      P("fighter", 1, 5), P("fighter", 6, 5),
    ],
  },
  zones: {},
  kind: "survive",
  track: [
    { label: "敵航空母艦", side: "ai", types: ["carrier"], total: 2, zeroGood: true },
    { label: "敵艦載機", side: "ai", types: ["bomber", "fighter"], total: 5 },
    { label: "我方戰列艦", side: "player", types: ["battleship"], total: 3 },
  ],
  turnLimit: 15,
  briefing: "1941年12月7日清晨，夏威夷瓦胡島。雷達屏上的光點被當成自家的B-17——直到第一枚魚雷入水。\n\n日本機動部隊的攻擊波已經撲向珍珠港。你是港區防空指揮官：用驅逐艦和戰列艦的高射炮織成火網，派出陸軍航空隊的戰機攔截，保護太平洋艦隊司令部撐過這場突襲。\n\n大膽的指揮官還可以反擊：擊沉敵方兩艘航空母艦，同樣算勝！",
  objectiveText: "撐過 15 個回合；或提前達成——擊沉日軍兩艘航空母艦、或將死日軍旗艦。",
  loseText: "司令部被攻陷，或 15 回合內未能達成任一目標。",
  terrainNote: "軍艦只能停留在海域，但艦炮可轟擊岸上與空中目標（防空的關鍵！）；戰機無視地形；潛艇只能攻擊海上目標。",
  forcesText: {
    player: "戰列艦×3 · 驅逐艦×2 · 潛艇×1 · 戰機×2 · 突擊隊(陸戰隊)×2 · 司令部",
    ai: "航母×2 · 驅逐艦×2 · 潛艇×1 · 轟炸機×3 · 戰機×2 · 旗艦",
  },
  aiEval(st) {
    let v = 0;
    const hq = piecesOf(st, "player").find(p => p.type === "hq");
    if (hq) {
      for (const p of piecesOf(st, "ai")) {
        if (p.type === "flagship") continue;
        v += Math.max(0, 10 - Math.abs(p.r - hq.r) - Math.abs(p.c - hq.c)) * 6; // 逼近美軍司令部
      }
    }
    v -= st.playerTurns * 8; // 時間站在防守方那邊，速戰速決
    return v;
  },
  history: "1941年12月7日，日本以353架飛機突襲珍珠港，擊沉或重創8艘戰列艦、摧毀近200架飛機，2,403名美國人喪生。但三艘美軍航母當時不在港內，得以倖存。次日美國對日宣戰，太平洋戰爭全面爆發。",
  resultText: {
    win: "攻擊波撤退了！港灣仍在燃燒，但太平洋艦隊的骨幹與司令部保存了下來——復興之日可期。",
    lose: "司令部陷入火海……但珍珠港的慘敗終將喚醒一個巨人。再試一次，指揮官。",
  },
  endCheck(st) {
    const air = piecesOf(st, "ai");
    const carriers = air.filter(p => p.type === "carrier").length;
    const planes = air.filter(p => p.type === "bomber" || p.type === "fighter").length;
    if (carriers === 0) return { result: "win", reason: "日軍航空母艦全部被擊沉！機動部隊癱瘓！" };
    if (planes === 0) return { result: "win", reason: "日軍攻擊波被全數殲滅！" };
    if (st.playerTurns >= 15) return { result: "win", reason: "撐過了 15 個回合，攻擊波燃料耗盡撤退！" };
    return null;
  },
},

/* ================= 3. 中途島海戰 ================= */
midway: {
  id: "midway",
  name: "中途島海戰",
  nameEn: "MIDWAY · 命運的五分鐘",
  year: 1942,
  location: "中太平洋 · 中途島 (Midway Atoll)",
  flagP: "🇺🇸", flagA: "🇯🇵",
  playerSide: "美軍特混艦隊",
  aiSide: "日本聯合艦隊",
  difficulty: 4,
  diffText: "★★★★☆ 難 —— 遠洋決戰：一望無際的太平洋上沒有掩體，雙方航母艦載機與艦隊正面對決。敵我兵力接近，誰先找到對方旗艦的破綻誰就贏。情報（你已知敵艦位置）是你最大的優勢。",
  theme: "midway",
  cols: 10, rows: 8,
  terrain: [
    "~~~~~s~~~~",
    "~~~~~~~~~~",
    "~~~~~~~~~~",
    "~~~..b~~~~",
    "~~~.c~~s~~",
    "~~~~~~~~~~",
    "~~~~s~~~~~",
    "~~~~~~~~~~",
  ],
  playerDir: -1, aiDir: 1,
  promotion: false,
  pieces: {
    player: [
      P("flagship", 1, 0),
      P("carrier", 0, 1), P("carrier", 2, 1),
      P("destroyer", 1, 1), P("destroyer", 6, 0), P("destroyer", 7, 2),
      P("sub", 4, 2),
      P("fighter", 3, 3), P("fighter", 4, 3), P("fighter", 2, 4), P("fighter", 3, 4),
      P("bomber", 5, 1),
    ],
    ai: [
      P("flagship", 4, 9),
      P("carrier", 0, 9), P("carrier", 7, 9),
      P("destroyer", 1, 9), P("destroyer", 3, 8), P("destroyer", 6, 9),
      P("sub", 5, 8),
      P("fighter", 2, 8), P("fighter", 6, 8),
      P("bomber", 0, 7), P("bomber", 7, 7),
    ],
  },
  zones: {},
  kind: "hunt",
  track: [
    { label: "敵航母", side: "ai", types: ["carrier"], total: 2, zeroGood: true },
    { label: "敵艦載機", side: "ai", types: ["bomber", "fighter"], total: 4 },
  ],
  turnLimit: 40,
  briefing: "1942年6月，珍珠港事件六個月後。美軍密碼分析員破解了「AF」的含義——日本聯合艦隊正傾巢而出，撲向中途島。\n\n尼米茲上將把僅存的航母埋伏在東北方向。這是一場純粹的艦隊決戰：沒有陸地可守，沙洲只能供飛機棲身。用戰機掃清敵方防空，用俯衝轟炸機和魚雷機找尋敵艦隊的一瞬間破綻——\n\n擊沉日軍旗艦「大和」，贏得這場改變太平洋戰爭命運的戰役！",
  objectiveText: "將死或擊沉日軍旗艦；或殲滅敵方全部航母與艦載機；若 40 回合屆滿，以雙方剩餘艦隊實力判定勝負（消耗戰也是戰術）。",
  loseText: "我方旗艦被擊沉，或 40 回合屆滿時我方剩餘實力落後於敵方。",
  terrainNote: "全海域戰場：沙洲與中途島只能供飛機停留；潛艇在暗處巡弋——它打不到飛機，飛機也找不到它。",
  forcesText: {
    player: "旗艦 · 航母×2 · 驅逐艦×3 · 潛艇×1 · 戰機×4 · 轟炸機×1",
    ai: "旗艦 · 航母×2 · 驅逐艦×3 · 潛艇×1 · 戰機×2 · 轟炸機×2",
  },
  aiEval(st) {
    let v = 0;
    const fh = piecesOf(st, "player").find(p => PIECE_DEFS[p.type].isKing);
    if (fh) {
      for (const p of piecesOf(st, "ai")) {
        if (p.type === "flagship") continue;
        v += Math.max(0, 12 - Math.abs(p.r - fh.r) - Math.abs(p.c - fh.c)) * 5; // 圍獵美軍旗艦
      }
      const own = piecesOf(st, "ai").find(p => p.type === "flagship");
      if (own) v += Math.max(0, 8 - Math.abs(own.r - fh.r) - Math.abs(own.c - fh.c)) * -3; // 己方旗艦別湊太近
    }
    return v;
  },
  history: "1942年6月4-7日，美軍以損失約克鎮號航母的代價，一舉擊沉日本四艘主力航母（赤城、加賀、蒼龍、飛龍）。這場被稱為「命運的五分鐘」的戰役，成為太平洋戰爭的轉折點——此後日本再也無法發動戰略進攻。",
  resultText: {
    win: "敵旗艦傾覆在太平洋的碧波中！中途島之勝，將成為整個戰爭的轉折點！",
    lose: "旗艦沉入了深藍……但美軍的造船廠正在日夜趕工。捲土重來，上將。",
  },
  endCheck(st) {
    const aiP = piecesOf(st, "ai");
    if (aiP.filter(p => p.type === "carrier").length === 0 &&
        aiP.filter(p => p.type === "bomber" || p.type === "fighter").length === 0)
      return { result: "win", reason: "日軍航母與艦載機全部殲滅！" };
    if (st.playerTurns >= st.battle.turnLimit) {
      const sum = side => piecesOf(st, side).reduce((a, p) => a + (PIECE_DEFS[p.type].isKing ? 0 : PIECE_DEFS[p.type].value), 0);
      const ps = sum("player"), as = sum("ai");
      return ps > as
        ? { result: "win", reason: `回合屆滿——我軍剩餘艦隊實力壓過敵方（${ps} 比 ${as}），戰術勝利！` }
        : { result: "lose", reason: `回合屆滿——我軍艦隊損失超過敵方（${ps} 比 ${as}），戰役失敗。` };
    }
    return null;
  },
},

/* ================= 4. 華沙起義 ================= */
warsaw: {
  id: "warsaw",
  name: "華沙起義",
  nameEn: "WARSAW UPRISING · 街壘與廢墟",
  year: 1944,
  location: "波蘭 · 華沙 (Warsaw, Poland)",
  flagP: "🇵🇱", flagA: "🇩🇪",
  playerSide: "波蘭家鄉軍 (Armia Krajowa)",
  aiSide: "德軍華沙衛戍部隊",
  difficulty: 5,
  diffText: "★★★★★ 極難（但絕非不可能）—— 你以劣勢輕步兵對抗德軍坦克與重兵。勝機在於地形：廢墟與街壘能卡死坦克，橋樑是維斯瓦河上唯一的通道，下水道般的巷戰屬於突擊隊。佔領並同時守住三處據點，或直搗德軍司令部！",
  theme: "warsaw",
  cols: 9, rows: 8,
  terrain: [
    "cuuc..~uc",
    "cccc..~..",
    "FcucF....",
    "uc..c.~c.",
    "ccu.c.~.c",
    ".cu.c..c.",
    "cuccF.~..",
    ".ucu..~cu",
  ],
  playerDir: -1, aiDir: 1,
  promotion: true,
  pieces: {
    player: [
      P("hq", 6, 0),
      P("infantry", 5, 0), P("infantry", 5, 2), P("infantry", 6, 3), P("infantry", 7, 1),
      P("infantry", 4, 1), P("infantry", 4, 3), P("infantry", 3, 2), P("infantry", 6, 1),
      P("infantry", 7, 3), P("infantry", 2, 1), P("infantry", 5, 4), P("infantry", 4, 4),
      P("commando", 6, 2), P("commando", 3, 0),
      P("bomber", 7, 0),
    ],
    ai: [
      P("hq", 7, 8),
      P("tank", 6, 7), P("tank", 4, 8),
      P("bomber", 7, 7),
      P("infantry", 5, 8), P("infantry", 5, 6), P("infantry", 5, 7),
      P("infantry", 2, 7),
    ],
  },
  zones: { flags: [[2, 0], [2, 4], [6, 4]] },
  kind: "zone",
  track: [
    { label: "起義戰士", side: "player", types: ["infantry", "commando"], total: 14 },
  ],
  turnLimit: 35,
  briefing: "1944年8月1日，下午5點——「W小時」。蘇聯紅軍已推進到維斯瓦河東岸，華沙城內的家鄉軍決定搶在紅軍之前解放自己的祖國首都。\n\n四萬名戰士從地下室、教堂和廢墟中走出來，他們只有手槍、燃燒瓶和少數衝鋒槍，要對抗德軍的坦克、重炮與斯圖卡轟炸機。\n\n指揮官，佔領城內三處旗幟據點並同時守住它們，向全世界證明華沙沒有屈服——或者殲滅德軍的坦克與轟炸機，甚至直接端掉德軍衛戍司令部！",
  objectiveText: "三選一：(1) 在你的回合結束時，三處旗幟據點 (F，均在西岸城區) 上同時站有波軍單位；(2) 殲滅德軍全部坦克與轟炸機；(3) 將死德軍司令部。步兵推進到敵方底線可任選變身為坦克、突擊隊、戰機或轟炸機。",
  loseText: "司令部被攻陷、起義戰士全部犧牲，或 35 回合內未能達成目標。",
  terrainNote: "廢墟(u)與城鎮巷戰利於步兵、阻擋坦克；維斯瓦河 (~) 只有兩座橋（第3、6列）可通行；步兵推進到敵方底線可晉升為坦克（繳獲裝甲！）。",
  forcesText: {
    player: "步兵×12 · 突擊隊×2 · 轟炸機×1 (RAF 空投支援) · 司令部",
    ai: "坦克×2 · 步兵×4 · 轟炸機×1 · 司令部",
  },
  aiEval(st) {
    let v = 0;
    const flags = st.battle.zones.flags;
    for (const [fr, fc] of flags) {
      let best = 99;
      for (const p of piecesOf(st, "ai")) {
        const d = Math.abs(p.r - fr) + Math.abs(p.c - fc);
        if (d < best) best = d;
      }
      v -= best * 10;  // 德軍要靠近據點奪回控制權
      const occ = st.board[fr][fc];
      if (occ && occ.side === "player") v -= 60; // 據點被波軍佔領，重兵奪回
    }
    return v;
  },
  history: "1944年8月1日至10月2日，華沙起義持續63天。家鄉軍犧牲約16,000人，平民死亡多達20萬，城市被系統性摧毀。起義在軍事上失敗了，但波蘭人說：「華沙沒有屈服。」今天，每年8月1日下午5點，整個華沙都會靜默一分钟，紀念「W小時」。",
  resultText: {
    win: "三色旗幟同時飄揚在三處據點上空！無線電台向倫敦發出訊息：「華沙是自由的！」",
    lose: "街壘失守了……但每一堵廢墟後的抵抗都被歷史記住。華沙沒有屈服——再戰一次！",
  },
  endCheck(st) {
    const flags = st.battle.zones.flags;
    const held = flags.every(([r, c]) => st.board[r][c] && st.board[r][c].side === "player");
    if (held) return { result: "win", reason: "三處據點同時被波軍控制！" };
    const aiP = piecesOf(st, "ai");
    if (aiP.filter(p => p.type === "tank").length === 0 &&
        aiP.filter(p => p.type === "bomber" || p.type === "fighter").length === 0)
      return { result: "win", reason: "德軍裝甲與空中力量被全數殲滅！" };
    const troops = piecesOf(st, "player").filter(p => p.type === "infantry" || p.type === "commando");
    if (troops.length === 0) return { result: "lose", reason: "起義戰士全部犧牲。" };
    if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "35 回合已過，彈藥耗盡，起義失敗。" };
    return null;
  },
},

/* ================= 5. D-Day 諾曼第登陸 ================= */
dday: {
  id: "dday",
  name: "D-Day 諾曼第登陸",
  nameEn: "NORMANDY · Operation Overlord",
  year: 1944,
  location: "法國 · 諾曼第海灘 (Normandy, France)",
  flagP: "🇺🇸🇬🇧", flagA: "🇩🇪",
  playerSide: "盟軍登陸部隊",
  aiSide: "德軍大西洋壁壘守軍",
  difficulty: 3,
  diffText: "★★★☆☆ 較難 —— 兩棲突擊：你要從灘頭仰攻德軍「大西洋壁壘」的碉堡群。海灘毫無掩蔽，森林擋不住艦炮卻能擋坦克。好消息：身後有戰列艦的艦炮支援，頭上有盟軍制空權。攻佔全部四座碉堡，或直搗德軍海岸司令部！",
  theme: "dday",
  cols: 10, rows: 8,
  terrain: [
    ".B.fB.B..B",
    "..f....f..",
    "bbbbbbbbbb",
    "~~~~~~~~~~",
    "~~~~~~~~~~",
    "~~~~~~~~~~",
    "~~~~~~~~~~",
    "~~~~~~~~~~",
  ],
  playerDir: -1, aiDir: 1,
  promotion: true,
  pieces: {
    player: [
      P("flagship", 7, 4),
      P("battleship", 6, 1), P("battleship", 6, 8),
      P("destroyer", 5, 3), P("destroyer", 5, 6),
      P("fighter", 4, 2), P("fighter", 4, 7), P("bomber", 3, 4),
      P("infantry", 2, 0), P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 4),
      P("infantry", 2, 6), P("infantry", 2, 8), P("infantry", 2, 9),
      P("commando", 2, 5), P("commando", 2, 2),
      P("tank", 2, 7),
    ],
    ai: [
      P("hq", 0, 5),
      P("tank", 1, 0), P("tank", 1, 3), P("tank", 1, 5),
      P("fighter", 0, 8), P("fighter", 1, 9), P("bomber", 0, 0),
      P("infantry", 1, 1), P("infantry", 1, 8), P("infantry", 0, 2),
      P("infantry", 0, 7), P("infantry", 0, 9), P("infantry", 1, 6), P("infantry", 0, 4),
    ],
  },
  zones: { bunkers: [[0, 1], [0, 4], [0, 6], [0, 9]] },
  kind: "zone",
  track: [
    { label: "德軍守軍", side: "ai", types: ["infantry", "tank"], total: 10 },
  ],
  turnLimit: 30,
  briefing: "1944年6月6日凌晨，英吉利海峽風高浪急。五千艘艦船載著十五萬將士，駛向五十英里長的諾曼第海灘——人類歷史上最大規模的兩棲登陸。\n\n你的部隊已經搶灘成功，站上了沙灘。但頭頂的崖壁後，德軍「大西洋壁壘」的碉堡火力點仍在噴吐火舌，坦克正沿著灌木叢間的土路反撲。\n\n登陸指揮艦就在身後的海面上，艦炮隨時支援。向前，士兵！攻佔四座碉堡據點，把橋頭堡釘死在歐陸！",
  objectiveText: "在你的回合結束時，四座碉堡據點 (B) 上同時站有盟軍單位 → 勝利；或將死德軍司令部；我方步兵推進到敵方底線（海灘碉堡線），可任選變身為坦克、突擊隊、戰機或轟炸機。",
  loseText: "登陸指揮艦（旗艦）被擊沉、登陸部隊全滅，或 30 回合內未能達成目標。",
  terrainNote: "海灘(b)無掩蔽但人人可通行；森林(f)與山地阻擋坦克；軍艦只能停留在海域、但艦炮可轟擊岸上任何目標；戰機與轟炸機無視地形。",
  forcesText: {
    player: "步兵×7 · 突擊隊(遊騎兵)×2 · 坦克×1 · 戰機×2 · 轟炸機×1 · 戰列艦×2 · 驅逐艦×2 · 旗艦",
    ai: "坦克×3 · 步兵×7（碉堡守軍） · 戰機×2 · 轟炸機×1 · 司令部",
  },
  aiEval(st) {
    let v = 0;
    for (const [br, bc] of [[0, 1], [0, 4], [0, 6], [0, 9]]) {
      let best = 99;
      for (const p of piecesOf(st, "ai")) {
        const d = Math.abs(p.r - br) + Math.abs(p.c - bc);
        if (d < best) best = d;
      }
      v -= best * 8; // 守軍回防碉堡
      const occ = st.board[br][bc];
      if (occ && occ.side === "player") v -= 70; // 碉堡失守，全力奪回
    }
    return v;
  },
  history: "1944年6月6日，盟軍在猶他、奧馬哈、黃金、朱諾、寶劍五處海灘登陸，當日投入超過156,000人。僅奧馬哈海灘，美軍就傷亡近3,000人。D-Day開闢了歐洲第二戰場，11個月後，納粹德國投降。",
  resultText: {
    win: "四座碉堡相继易幟，大西洋壁壘被撕開缺口！橋頭堡穩固了——解放歐洲的征途自此開始！",
    lose: "灘頭的潮水染紅了……但歷史上的6月6日，沒有一艘船選擇返航。再突擊一次，將軍！",
  },
  endCheck(st) {
    const bunkers = [[0, 1], [0, 4], [0, 6], [0, 9]];
    const held = bunkers.every(([r, c]) => st.board[r][c] && st.board[r][c].side === "player");
    if (held) return { result: "win", reason: "四座碉堡全部被盟軍攻佔！" };
    const land = piecesOf(st, "player").filter(p => PIECE_DEFS[p.type].domain !== "water");
    if (land.length === 0) return { result: "lose", reason: "登陸部隊全軍覆沒。" };
    if (st.playerTurns >= 30) return { result: "lose", reason: "30 回合已過，攻勢未能突破壁壘。" };
    return null;
  },
},


/* ================= 6. 不列顛空戰 ================= */
bob: {
  id: "bob",
  name: "不列顛空戰",
  nameEn: "BATTLE OF BRITAIN · 海獅計劃的天空",
  year: 1940,
  location: "英吉利海峽 · 英國南部 (Southern England)",
  flagP: "🇬🇧", flagA: "🇩🇪",
  playerSide: "皇家空軍戰鬥機司令部",
  aiSide: "德國空軍 (Luftwaffe)",
  difficulty: 2,
  diffText: "★★☆☆☆ 中等 —— 空戰防守：你有本土作戰之利（5 架噴火式對 4 轟 3 戰），雷達網讓你以逸待勞。只要撐過 14 回合或把德軍轟炸機全部擊落，海獅計劃就會被永遠擱置。",
  theme: "bob",
  kind: "survive",
  cols: 9, rows: 8,
  terrain: [
    "..f.c.f..",
    ".f.....f.",
    "..c...c..",
    "bbbbbbbbb",
    "~~~~~~~~~",
    "~~~~~~~~~",
    "~~~~~~~~~",
    "bbbbbbbbb",
  ],
  playerDir: -1, aiDir: -1,
  promotion: false,
  pieces: {
    player: [
      P("hq", 0, 4),
      P("fighter", 2, 2), P("fighter", 2, 6), P("fighter", 1, 3), P("fighter", 1, 5), P("fighter", 2, 4),
      P("bomber", 0, 7), P("commando", 1, 7), P("destroyer", 5, 4),
    ],
    ai: [
      P("hq", 7, 4),
      P("bomber", 7, 1), P("bomber", 7, 2), P("bomber", 7, 6), P("bomber", 7, 7),
      P("fighter", 6, 2), P("fighter", 6, 4), P("fighter", 6, 6),
    ],
  },
  zones: {},
  track: [
    { label: "德軍轟炸機", side: "ai", types: ["bomber"], total: 4, zeroGood: true },
    { label: "RAF 戰機", side: "player", types: ["fighter"], total: 5 },
  ],
  turnLimit: 14,
  briefing: "1940年夏天，法國已經淪陷，海峽對岸集結了德軍的登陸船團。戈林元帥誇口：「德國空軍將把英國炸回石器時代。」\n\n但你有兩樣德國人沒有的東西：雷達鏈，和在本土作戰的飛行員——被擊落的噴火式飛行員跳傘後幾小時就能回到機場，而德國飛行員落入海峽就再也回不來了。\n\n守住英格蘭的天空，海獅計劃就會胎死腹中。",
  objectiveText: "撐過 14 個回合；或提前擊落全部 4 架德軍轟炸機；或將死德軍指揮機。",
  loseText: "戰鬥機司令部被攻陷，或 14 回合內未能達成目標。",
  terrainNote: "上方是英格蘭（機場=城鎮格），下方是法國海岸，中間是海峽——驅逐艦可在海峽巡邏，並用艦炮射擊飛過海面的德機。戰機與轟炸機無視地形。",
  forcesText: {
    player: "戰機×5 (噴火式) · 轟炸機×1 · 突擊隊×1 · 驅逐艦×1 · 司令部",
    ai: "轟炸機×4 (He-111) · 戰機×3 (Bf-109) · 司令部",
  },
  aiEval(st) {
    let v = 0;
    for (const p of piecesOf(st, "ai")) {
      if (p.type === "bomber") v += (7 - p.r) * 10;      // 轟炸機北上
      if (p.type === "fighter") v += (7 - p.r) * 4;      // 戰機護航
    }
    v -= st.playerTurns * 10;                            // 速戰速決
    return v;
  },
  history: "1940年7月至10月，德國空軍對英國發動了歷史上第一場大規模空戰。皇家空軍以少勝多，擊落德機近1,900架。丘吉爾說：「在人類戰爭史上，從來沒有這麼少的人，為這麼多的人，做出過這麼大的貢獻。」9月17日，希特勒無限期推遲海獅計劃。",
  resultText: {
    win: "德軍機群脫離了戰場——海獅計劃被擱置，不列顛孤島屹立不搖！",
    lose: "機場在燃燒，雷達站沉默了……但歷史上，皇家空軍從未曾折斷翅膀。再升空一次！",
  },
  endCheck(st) {
    const bombers = piecesOf(st, "ai").filter(p => p.type === "bomber").length;
    if (bombers === 0) return { result: "win", reason: "德軍轟炸機全部被擊落！" };
    if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: "撐過了 14 個回合，德軍放棄了白晝空襲！" };
    return null;
  },
},

/* ================= 7. 保衛莫斯科 ================= */
moscow: {
  id: "moscow",
  name: "保衛莫斯科",
  nameEn: "MOSCOW · 颱風行動的終點",
  year: 1941,
  location: "蘇聯 · 莫斯科郊外 (Moscow, USSR)",
  flagP: "☭", flagA: "🇩🇪",
  playerSide: "蘇軍西方面軍",
  aiSide: "德軍中央集團軍",
  difficulty: 4,
  diffText: "★★★★☆ 難 —— 冬季防衛戰：德軍裝甲矛頭已能望見克里姆林宮的尖頂。雪原讓坦克暢行無阻，結冰的河流擋不住任何人——但森林帶是你反坦克的關鍵陣地。撐過 20 回合，西伯利亞師團就到了。",
  theme: "moscow",
  kind: "survive",
  cols: 10, rows: 8,
  terrain: [
    "wwwwwwwwww",
    "wwfwwwwfww",
    "wwwwfwwwww",
    "wfwwwwwwfw",
    "iiiiiiiiii",
    "wwwfwwwfww",
    "wwfwwwwfww",
    "wwwcccwwww",
  ],
  playerDir: -1, aiDir: 1,
  promotion: true,
  pieces: {
    player: [
      P("hq", 7, 4),
      P("tank", 7, 3), P("tank", 6, 4),
      P("infantry", 6, 0), P("infantry", 6, 3), P("infantry", 6, 6), P("infantry", 6, 9),
      P("infantry", 7, 0), P("infantry", 7, 1), P("infantry", 7, 2), P("infantry", 7, 7),
      P("infantry", 7, 8), P("infantry", 5, 4),
      P("commando", 5, 3), P("commando", 5, 6),
    ],
    ai: [
      P("hq", 0, 5),
      P("tank", 1, 1), P("tank", 1, 4), P("tank", 2, 3), P("tank", 2, 7),
      P("infantry", 0, 2), P("infantry", 0, 7), P("infantry", 1, 5), P("infantry", 1, 6),
      P("infantry", 2, 1), P("infantry", 2, 8),
      P("fighter", 1, 8), P("bomber", 0, 0),
    ],
  },
  zones: {},
  track: [
    { label: "德軍坦克", side: "ai", types: ["tank"], total: 4, zeroGood: true },
    { label: "我軍坦克", side: "player", types: ["tank"], total: 2 },
  ],
  turnLimit: 20,
  briefing: "1941年12月，德軍先頭裝甲部隊距離莫斯科只剩 30 公里——古德里安的坦克兵甚至宣稱已從望遠鏡裡看到克里姆林宮的紅星。\n\n但零下 30 度的嚴冬來了。德軍的機油凍結、步槍卡殼，而你的西伯利亞師團正乘火車趕來。朱可夫將軍的命令很簡單：\n\n「俄羅斯雖大，我們已無路可退——身後就是莫斯科！」",
  objectiveText: "撐過 20 個回合（蘇軍預備隊抵達）；或殲滅全部 4 輛德軍坦克；或將死德軍司令部。步兵推進到敵方底線，可任選變身為坦克(T-34)、突擊隊、戰機或轟炸機。",
  loseText: "莫斯科司令部被攻陷，或 20 回合內未能達成目標。",
  terrainNote: "雪原(w)與冰面(i)所有陸軍單位（含坦克）都能通行——結冰的河流是天然高速公路；森林帶(f)是唯一能卡住坦克的地形，用步兵守住林間缺口！",
  forcesText: {
    player: "步兵×11 · 突擊隊×2 · 坦克(T-34)×2 · 司令部",
    ai: "坦克×4 · 步兵×6 · 戰機×1 · 轟炸機×1 · 司令部",
  },
  aiEval(st) {
    let v = 0;
    const hq = piecesOf(st, "player").find(p => PIECE_DEFS[p.type].isKing);
    if (hq) for (const p of piecesOf(st, "ai")) {
      if (PIECE_DEFS[p.type].isKing) continue;
      v += Math.max(0, 14 - Math.abs(p.r - hq.r) - Math.abs(p.c - hq.c)) * 5; // 撲向莫斯科
    }
    v -= st.playerTurns * 12;
    return v;
  },
  history: "1941年12月5日，蘇軍在莫斯科城下發動大反擊，德軍在嚴冬中後撤 100-250 公里。這是閃電戰第一次被擊敗，「德軍不可戰勝」的神話就此破滅。朱可夫後來說：「我們在莫斯科贏得的，不只是城市，還有時間。」",
  resultText: {
    win: "德軍在風雪中後退了！紅旗依舊飄揚在克里姆林宮上空——戰爭不會在1941年結束。",
    lose: "城郊的陣地失守了……但嚴冬與西伯利亞師團永遠站在你這邊。再守一次，同志！",
  },
  endCheck(st) {
    const tanks = piecesOf(st, "ai").filter(p => p.type === "tank").length;
    if (tanks === 0) return { result: "win", reason: "德軍裝甲部隊被全數殲滅！" };
    if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: "撐過 20 回合——西伯利亞師團抵達，反擊開始！" };
    return null;
  },
},

/* ================= 8. 大西洋護航戰 ================= */
atlantic: {
  id: "atlantic",
  name: "大西洋護航戰",
  nameEn: "BATTLE OF THE ATLANTIC · HX-106 船團",
  year: 1942,
  location: "北大西洋 · 英國航線 (North Atlantic)",
  flagP: "🇬🇧", flagA: "🇩🇪",
  playerSide: "皇家海軍護航隊",
  aiSide: "德軍狼群 (U-Boot)",
  difficulty: 3,
  diffText: "★★★☆☆ 較難 —— 護航任務：三艘無武裝的運輸船要在狼群的環伺下活過 16 回合。潛艇在水下——你的飛機看不見它們，只有護航軍艦的聲納能找到狼群。守住運輸船，英國才有明天。",
  theme: "atlantic",
  kind: "survive",
  cols: 9, rows: 7,
  terrain: [
    "~~~~~~~~~",
    "~~~~s~~~~",
    "~~~~~~~~~",
    "~~s~~~s~~",
    "~~~~~~~~~",
    "~~~~~s~~~",
    "~~~~~~~~~",
  ],
  playerDir: -1, aiDir: 1,
  promotion: false,
  pieces: {
    player: [
      P("flagship", 3, 0),
      P("transport", 1, 1), P("transport", 3, 3), P("transport", 5, 1),
      P("destroyer", 2, 1), P("destroyer", 4, 1), P("destroyer", 6, 2),
      P("fighter", 1, 3), P("fighter", 5, 3),
    ],
    ai: [
      P("flagship", 3, 8),
      P("sub", 1, 5), P("sub", 3, 7), P("sub", 5, 6),
      P("destroyer", 2, 8),
      P("battleship", 4, 8),
      P("bomber", 6, 7),
    ],
  },
  zones: {},
  track: [
    { label: "運輸船", side: "player", types: ["transport"], total: 3 },
    { label: "U-艇", side: "ai", types: ["sub"], total: 3, zeroGood: true },
  ],
  turnLimit: 16,
  briefing: "1942年，鄧尼茨的「狼群」正掐住英國的咽喉。每月數十萬噸物資沉入大西洋海底，英國的存糧只剩六個星期。\n\nHX-106 船團：三艘滿載糧食與彈藥的運輸船，由你的護航隊掩護橫渡大西洋。情報顯示至少有 3 艘 U-艇在航線上遊獵，水面還有一艘突襲艦和一架遠程偵察機。\n\n記住：飛機看不見水下的潛艇——只有軍艦的深水炸彈能對付狼群。把運輸船貼身護好！",
  objectiveText: "撐過 16 個回合且至少 1 艘運輸船倖存；或提前獵殺全部 3 艘 U-艇；或將死德軍突襲艦隊旗艦。",
  loseText: "護航旗艦被擊沉、運輸船全數沉沒，或 16 回合內未能達成目標。",
  terrainNote: "運輸船每回合只能航行一格且沒有武裝；潛艇在水下——飛機攻擊不了潛艇，潛艇也打不到飛機；只有軍艦能用深水炸彈獵殺潛艇。沙洲(s)可供飛機棲身、阻擋艦艇航線。",
  forcesText: {
    player: "運輸船×3 · 驅逐艦×3 · 戰機×2 · 護航旗艦",
    ai: "U-艇×3 · 突襲戰列艦×1 · 驅逐艦×1 · 遠程轟炸機×1 · 旗艦",
  },
  aiEval(st) {
    let v = 0;
    const ts = piecesOf(st, "player").filter(p => p.type === "transport");
    for (const p of piecesOf(st, "ai")) {
      if (!ts.length) break;
      let best = 99;
      for (const t of ts) {
        const d = Math.abs(p.r - t.r) + Math.abs(p.c - t.c);
        if (d < best) best = d;
      }
      v -= best * (p.type === "sub" ? 14 : 8);   // 狼群撲向運輸船
    }
    v -= st.playerTurns * 10;
    return v;
  },
  history: "大西洋戰役是二戰最漫長的戰役（1939-1945）。德軍U艇擊沉同盟國商船超過2,600艘。1943年5月「黑色五月」，狼群損失43艘潛艇後被迫撤出北大西洋。丘吉爾戰後坦言：「戰爭中唯一真正讓我恐懼的，就是U艇的威脅。」",
  resultText: {
    win: "船團駛入了利物浦港的燈火——糧食與彈藥卸下了船。英國撐住了！",
    lose: "海面上漂滿了油漬與救生筏……但航線不能斷。重新組隊，艦長。",
  },
  endCheck(st) {
    const subs = piecesOf(st, "ai").filter(p => p.type === "sub").length;
    if (subs === 0) return { result: "win", reason: "狼群被全數獵殺！航線安全了！" };
    const ts = piecesOf(st, "player").filter(p => p.type === "transport").length;
    if (ts === 0) return { result: "lose", reason: "運輸船全部沉沒，船團覆滅。" };
    if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: `船團抵達港口，${ts} 艘運輸船倖存！` };
    return null;
  },
},

/* ================= 9. 阿拉曼戰役 ================= */
alamein: {
  id: "alamein",
  name: "阿拉曼戰役",
  nameEn: "EL ALAMEIN · 沙漠中的突破",
  year: 1942,
  location: "埃及 · 阿拉曼 (El Alamein, Egypt)",
  flagP: "🇬🇧", flagA: "🇩🇪",
  playerSide: "英軍第八集團軍",
  aiSide: "德意志非洲軍團",
  difficulty: 3,
  diffText: "★★★☆☆ 較難 —— 沙漠突破戰：隆美爾在雷區後擺出防線，三個缺口就是三個死亡漏斗。你有艦炮支援與空中優勢，但坦克一旦衝進缺口就是交叉火網。殲滅非洲軍團的裝甲，或直搗隆美爾的指揮部。",
  theme: "alamein",
  kind: "hunt",
  cols: 9, rows: 8,
  terrain: [
    "~~~~~~~~~",
    "bdddddddb",
    "ddddddddd",
    "xxdxdxdxx",
    "ddddddddd",
    "dddxddddd",
    "ddddddddd",
    "ddddddddd",
  ],
  playerDir: -1, aiDir: 1,
  promotion: true,
  promoRows: { player: 1 },
  pieces: {
    player: [
      P("hq", 7, 4),
      P("tank", 6, 2), P("tank", 6, 4), P("tank", 6, 6),
      P("infantry", 7, 1), P("infantry", 7, 2), P("infantry", 7, 3),
      P("infantry", 7, 5), P("infantry", 7, 6), P("infantry", 7, 7),
      P("commando", 6, 8), P("fighter", 5, 1), P("bomber", 5, 7),
      P("destroyer", 0, 4),
    ],
    ai: [
      P("hq", 1, 0),
      P("tank", 2, 2), P("tank", 2, 4), P("tank", 2, 6),
      P("infantry", 1, 3), P("infantry", 1, 5), P("infantry", 1, 7),
      P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 8),
      P("fighter", 2, 0), P("bomber", 1, 6),
    ],
  },
  zones: {},
  track: [
    { label: "德軍坦克", side: "ai", types: ["tank"], total: 3, zeroGood: true },
    { label: "我軍坦克", side: "player", types: ["tank"], total: 3 },
  ],
  turnLimit: 30,
  briefing: "1942年10月，北非。隆美爾的非洲軍團止步於阿拉曼——他的側翼是大海，另一側是蓋塔拉窪地，正面則是縱深五公里的「魔鬼花園」：五十萬枚地雷。\n\n蒙哥馬利將軍堆起了壓倒性的物資：一千門火炮、皇家海軍的艦炮、以及沙漠航空隊。攻擊代號「捷足行動」。\n\n雷區只有三個缺口。全軍都看著你——用步兵掃出血路，讓謝爾曼坦克衝過去，或者讓海上的軍艦替你把防線砸開。",
  objectiveText: "殲滅全部 3 輛德軍坦克，或將死隆美爾的指揮部；30 回合為限。步兵推進到北端海岸線，可任選變身為坦克、突擊隊、戰機或轟炸機。",
  loseText: "第八集團軍司令部被攻陷，或 30 回合內未能殲滅敵裝甲。",
  terrainNote: "雷區(x)任何陸軍單位都無法進入（戰機可飛越）；北面的地中海裡有你的驅逐艦——艦炮可沿直線轟擊岸上任何目標。坦克無法進入雷區，只能用步兵、戰機或艦炮打開局面。",
  forcesText: {
    player: "坦克×3 (謝爾曼) · 步兵×6 · 突擊隊×1 · 戰機×1 · 轟炸機×1 · 驅逐艦×1 · 司令部",
    ai: "坦克×3 · 步兵×6 · 戰機×1 · 轟炸機×1 · 司令部",
  },
  aiEval(st) {
    let v = 0;
    for (const p of piecesOf(st, "player")) {
      if (PIECE_DEFS[p.type].domain === "water") continue;
      v -= Math.max(0, 4 - p.r) * 14;    // 懲罰盟軍越過雷區
    }
    for (const p of piecesOf(st, "ai")) {
      if (p.type === "tank") v -= Math.max(0, p.r - 2) * 10; // 坦克守在雷區後
    }
    return v;
  },
  history: "1942年10月23日至11月11日，蒙哥馬利的第八集團軍在阿拉曼取得決定性勝利，軸心國損失6萬餘人。丘吉爾說：「在阿拉曼之前，我們從未打過勝仗；在阿拉曼之後，我們從未打過敗仗。」",
  resultText: {
    win: "非洲軍團的裝甲化為廢鐵，沙漠公路上滿是撤退的痕跡——「捷足行動」成功！",
    lose: "缺口前的沙地被彈坑犁了一遍又一遍……但第八集團軍從不後退。重新集結，將軍！",
  },
  endCheck(st) {
    const tanks = piecesOf(st, "ai").filter(p => p.type === "tank").length;
    if (tanks === 0) return { result: "win", reason: "非洲軍團的裝甲被全數殲滅！" };
    if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "30 回合已過，攻勢頓挫於雷區之前。" };
    return null;
  },
},

/* ================= 10. 斯大林格勒 ================= */
stalingrad: {
  id: "stalingrad",
  name: "斯大林格勒保衛戰",
  nameEn: "STALINGRAD · 伏爾加河沒有彼岸",
  year: 1942,
  location: "蘇聯 · 斯大林格勒 (Stalingrad, USSR)",
  flagP: "☭", flagA: "🇩🇪",
  playerSide: "蘇軍第62集團軍",
  aiSide: "德軍第6集團軍",
  difficulty: 5,
  diffText: "★★★★★ 極難（但有生路）—— 廢墟巷戰：德軍裝甲沿著城鎮大街推進，步兵在瓦礫間逐樓爭奪，而你的背後就是伏爾加河。守住馬馬耶夫崗的旗幟，或把德軍的裝甲全部燒成廢鐵。記住第62集團軍的規矩：「伏爾加河對岸沒有土地！」",
  theme: "stalingrad",
  kind: "zone",
  cols: 9, rows: 8,
  terrain: [
    "ccuuucu~u",
    "cuuuucu~c",
    "ccccucu~u",
    "uuuFucu~u",
    "uuucucu~c",
    "uuucucu~u",
    "ccccucu~u",
    "uuuuuuu~c",
  ],
  playerDir: -1, aiDir: 1,
  promotion: true,
  pieces: {
    player: [
      P("hq", 7, 8),
      P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 4, 2), P("infantry", 4, 3),
      P("infantry", 4, 4), P("infantry", 5, 2), P("infantry", 5, 3), P("infantry", 5, 5),
      P("infantry", 6, 1), P("infantry", 6, 2),
      P("commando", 5, 1), P("commando", 6, 4),
      P("tank", 6, 0), P("tank", 6, 3),
    ],
    ai: [
      P("hq", 0, 0),
      P("tank", 0, 1), P("tank", 2, 2), P("tank", 2, 5),
      P("infantry", 0, 3), P("infantry", 1, 3), P("infantry", 1, 5),
      P("infantry", 2, 3), P("infantry", 2, 4), P("infantry", 3, 3), P("infantry", 3, 5),
    ],
  },
  zones: { flags: [[3, 3]], holdNeed: 3 },
  track: [
    { label: "德軍坦克", side: "ai", types: ["tank"], total: 3, zeroGood: true },
  ],
  turnLimit: 30,
  briefing: "1942年9月，斯大林格勒已成一片火海。德軍第6集團軍突入市中心，雙方的防線犬牙交錯——有時只隔著一層樓板、一段樓梯。\n\n馬馬耶夫崗（102高地）是全城制高點，誰控制它，誰就能用炮火覆蓋整個城市與伏爾加河渡口。它已經三度易手。\n\n崔可夫將軍把司令部設在了伏爾加河東岸，並銷毀了所有渡船：「我們要死守這座城市。伏爾加河對岸，沒有土地！」",
  objectiveText: "三選一：(1) 連續 3 個回合結束時，由蘇軍佔領馬馬耶夫崗旗幟據點 (F)；(2) 殲滅德軍全部 3 輛坦克；(3) 將死德軍司令部。30 回合為限。",
  loseText: "第62集團軍司令部被攻陷、戰士全部犧牲，或 30 回合內未能達成目標。",
  terrainNote: "全城廢墟(u)——裝甲寸步難行，只有步兵和突擊隊能在瓦礫間穿行；城鎮(c)大街是僅有的裝甲通道，從德軍陣地一路貫穿到馬馬耶夫崗；伏爾加河(~)縱貫東側：你的司令部在河對岸，河水阻絕一切陸路與射線，德軍永遠碰不到它——但西岸的戰士必須背水一戰。步兵推進到德軍底線，可任選變身（坦克／突擊隊／戰機／轟炸機）。",
  forcesText: {
    player: "步兵×10 · 突擊隊×2 · 坦克(T-34)×2 · 司令部(東岸)",
    ai: "坦克×3 · 步兵×7 · 司令部",
  },
  aiEval(st) {
    let v = 0;
    const [fr, fc] = st.battle.zones.flags[0];
    let best = 99;
    for (const p of piecesOf(st, "ai")) {
      const d = Math.abs(p.r - fr) + Math.abs(p.c - fc);
      if (d < best) best = d;
    }
    v -= best * 12;
    const occ = st.board[fr][fc];
    if (occ && occ.side === "player") v -= 80;   // 奪回馬馬耶夫崗！
    return v;
  },
  history: "斯大林格勒戰役（1942.8-1943.2）是二戰最慘烈的城市戰，雙方傷亡超過200萬人。德軍第6集團軍25萬人被包圍殲滅，保盧斯元帥投降。馬馬耶夫崗在戰後被挖出數千具遺體——今天，山頂矗立著85米高的「祖國母親在召喚」雕像。",
  resultText: {
    win: "紅旗重新插上馬馬耶夫崗！伏爾加河沒有淹沒第62集團軍——而德軍第6集團軍的末日已經注定。",
    lose: "西岸的陣地沉寂了……但每一塊磚、每一層樓都記得抵抗。伏爾加河對岸沒有土地——再戰！",
  },
  endCheck(st) {
    const [fr, fc] = st.battle.zones.flags[0];
    const held = st.board[fr][fc] && st.board[fr][fc].side === "player";
    if (st.turn === "ai") {
      st.holdCount = held ? st.holdCount + 1 : 0;
      if (st.holdCount >= st.battle.zones.holdNeed)
        return { result: "win", reason: `蘇軍連續 ${st.holdCount} 回合守住馬馬耶夫崗！` };
    }
    const tanks = piecesOf(st, "ai").filter(p => p.type === "tank").length;
    if (tanks === 0) return { result: "win", reason: "德軍裝甲被全數焚毀在廢墟中！" };
    const troops = piecesOf(st, "player").filter(p => p.type === "infantry" || p.type === "commando" || p.type === "tank");
    if (troops.length === 0) return { result: "lose", reason: "第62集團軍的戰士全部犧牲。" };
    if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "30 回合已過，陣地終於失守。" };
    return null;
  },
},

/* ================= 11. 瓜達爾卡納爾 ================= */
guadalcanal: {
  id: "guadalcanal",
  name: "瓜達爾卡納爾島",
  nameEn: "GUADALCANAL · 亨德森機場之夜",
  year: 1942,
  location: "所羅門群島 · 瓜島 (Guadalcanal)",
  flagP: "🇺🇸", flagA: "🇯🇵",
  playerSide: "美軍陸戰一師",
  aiSide: "日本海軍東京快車",
  difficulty: 4,
  diffText: "★★★★☆ 難 —— 環島海陸攻防：白天你的戰機控制天空，夜裡日軍驅逐艦（東京快車）就衝進鐵底灣砲擊亨德森機場。你的陸戰隊守著機場，軍艦数量有限——在補給斷絕的16個回合裡守住這座島。",
  theme: "guadalcanal",
  kind: "survive",
  cols: 10, rows: 8,
  terrain: [
    "~~~~~~~~~~",
    "~~~~~~~~~~",
    "~~~~~~~~~~",
    "~~~~~~~~~~",
    "~~~....~~~",
    "~~..Fc..~~",
    "~~.c.c.~~~",
    "~~..f..~~~",
  ],
  playerDir: -1, aiDir: 1,
  promotion: true,
  promoRows: { player: 4 },
  pieces: {
    player: [
      P("hq", 6, 3),
      P("fighter", 5, 4), P("fighter", 5, 5), P("fighter", 6, 5),
      P("destroyer", 3, 3), P("destroyer", 3, 6),
      P("infantry", 6, 2), P("infantry", 7, 3), P("infantry", 6, 4), P("commando", 7, 4),
    ],
    ai: [
      P("flagship", 0, 5),
      P("destroyer", 1, 3), P("destroyer", 1, 5), P("destroyer", 2, 7),
      P("bomber", 2, 2), P("fighter", 1, 7),
      P("sub", 3, 1),
    ],
  },
  zones: {},
  track: [
    { label: "東京快車", side: "ai", types: ["destroyer"], total: 3, zeroGood: true },
    { label: "我軍戰機", side: "player", types: ["fighter"], total: 3 },
  ],
  turnLimit: 16,
  briefing: "1942年8月，陸戰一師登陸瓜島，奪下了日軍正在修建的機場——它被命名為「亨德森機場」。從此，這裡成了兩個帝國的絞肉機。\n\n白天，「仙人掌航空隊」的戰機主宰天空；太陽一落山，日軍驅逐艦就沿著海槽高速衝下來，砲擊機場、卸載增援，再於黎明前消失——陸戰隊叫它們「東京快車」。\n\n鐵底灣的海水裡沉了太多軍艦。守住亨德森機場，守住這16個回合。",
  objectiveText: "撐過 16 個回合且陸戰隊司令部仍在；或提前擊沉全部 3 艘東京快車驅逐艦；或將死日軍旗艦。陸戰隊步兵推進到北端海岸可任選變身為坦克、突擊隊、戰機或轟炸機。",
  loseText: "陸戰隊司令部被攻陷，或 16 回合內未能守住機場。",
  terrainNote: "島中央的機場 (F) 是戰機的巢穴；軍艦可駛近島岸，用艦炮轟擊島上目標——日軍驅逐艦 nightly 砲擊就是這樣打的，你的驅逐艦也能反擊敵艦。潛艇出沒在島西海域。",
  forcesText: {
    player: "戰機×3 (F4F) · 驅逐艦×2 · 步兵×3 · 突擊隊×1 · 陸戰隊司令部(島上)",
    ai: "驅逐艦×3 (東京快車) · 轟炸機×1 · 戰機×1 · 潛艇×1 · 旗艦",
  },
  aiEval(st) {
    let v = 0;
    const hq = piecesOf(st, "player").find(p => PIECE_DEFS[p.type].isKing);
    if (hq) for (const p of piecesOf(st, "ai")) {
      if (PIECE_DEFS[p.type].isKing) continue;
      v += Math.max(0, 12 - Math.abs(p.r - hq.r) - Math.abs(p.c - hq.c)) * 6; // 撲向機場
    }
    v -= st.playerTurns * 9;
    return v;
  },
  history: "瓜達爾卡納爾戰役（1942.8-1943.2）是美軍對日的第一場陸上進攻。六個月的海陸空鏖戰中，日軍損失2.4萬人、驅逐艦以上艦艇20餘艘，美海軍戰死5,000人。此役後，日軍再無能力在太平洋發動戰略進攻。「東京快車」成為陸戰隊最深的夢魘。",
  resultText: {
    win: "第16個黎明，鐵底灣平靜無波——東京快車再也沒有出現。亨德森機場仍在起飛戰機！",
    lose: "機場的跑道被彈坑覆蓋……但陸戰隊的信條是 Semper Fidelis——永遠忠誠。再來一次！",
  },
  endCheck(st) {
    const dds = piecesOf(st, "ai").filter(p => p.type === "destroyer").length;
    if (dds === 0) return { result: "win", reason: "東京快車被全部擊沉！鐵底灣屬於陸戰隊！" };
    if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: "撐過了 16 個回合，日軍艦隊燃油告急撤退！" };
    return null;
  },
},

/* ================= 12. 庫斯克會戰 ================= */
kursk: {
  id: "kursk",
  name: "庫斯克會戰",
  nameEn: "KURSK · 史上最大裝甲會戰",
  year: 1943,
  location: "蘇聯 · 庫斯克突出部 (Kursk Salient)",
  flagP: "☭", flagA: "🇩🇪",
  playerSide: "蘇軍中央／沃羅涅日方面軍",
  aiSide: "德軍裝甲擲彈兵",
  difficulty: 4,
  diffText: "★★★★☆ 難 —— 裝甲決戰：德軍集結了虎式、豹式與斐迪南驅逐戰車，要在突出部根部合圍你。你有縱深八道的雷區與反坦克陣地、以及數量佔優的 T-34。歷史上蘇軍的戰法是防守消耗——殲滅德軍裝甲，或讓進攻在25回合內流盡血。",
  theme: "kursk",
  kind: "survive",
  cols: 10, rows: 8,
  terrain: [
    "wwwwwwwwww",
    "wwfwwwwfww",
    "wwwwwwwwww",
    "xxdxxdxxdx",
    "wwwwwwwwww",
    "wwwfwwfwww",
    "wwwwwwwwww",
    "wwwcccwwww",
  ],
  playerDir: -1, aiDir: 1,
  promotion: true,
  pieces: {
    player: [
      P("hq", 7, 4),
      P("tank", 6, 2), P("tank", 6, 5), P("tank", 6, 7), P("tank", 5, 4),
      P("infantry", 4, 1), P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 4, 7), P("infantry", 4, 8),
      P("infantry", 6, 0), P("infantry", 7, 1), P("infantry", 7, 7),
      P("commando", 5, 1), P("commando", 5, 8),
      P("bomber", 6, 9),
    ],
    ai: [
      P("hq", 0, 5),
      P("tank", 1, 3), P("tank", 1, 4), P("tank", 1, 6), P("tank", 2, 3), P("tank", 2, 6),
      P("infantry", 2, 1), P("infantry", 2, 5), P("infantry", 2, 8), P("infantry", 1, 8),
      P("fighter", 0, 8), P("bomber", 0, 0),
    ],
  },
  zones: {},
  track: [
    { label: "德軍坦克", side: "ai", types: ["tank"], total: 5, zeroGood: true },
    { label: "我軍坦克", side: "player", types: ["tank"], total: 4 },
  ],
  turnLimit: 25,
  briefing: "1943年7月，庫斯克突出部。德軍的「堡壘行動」集結了50個師、包括最新的虎式坦克與斐迪南驅逐戰車，企圖從南北兩翼鉗平突出部。\n\n但蘇軍早已從情報中得知一切。羅科索夫斯基大將在突出部修築了八道防線：五十萬枚地雷、數千門反坦克炮、縱深300公里。\n\n「讓德國人在雷區和炮火上流盡血，然後我們再反擊。」\n\n守住25個回合殲滅敵裝甲，就是庫斯克的勝利。",
  objectiveText: "撐過 25 個回合（德軍攻勢流盡）；或殲滅全部 5 輛德軍坦克；或將死德軍司令部。步兵推進到底線，可任選變身為坦克、突擊隊、戰機或轟炸機。",
  loseText: "方面軍司令部被攻陷，或 25 回合內德軍裝甲仍未被遏止。",
  terrainNote: "第4列的雷區帶(x)只有三個缺口（C、F、I列）——坦克無法穿越雷區，德軍裝甲只能走缺口漏斗，用反坦克陣地封住它們！森林(f)同樣阻擋坦克。你的轟炸機與步兵不受雷區限制（步兵不能，只有戰機飛越）。",
  forcesText: {
    player: "坦克(T-34)×4 · 步兵×8 · 突擊隊×2 · 轟炸機×1 · 司令部",
    ai: "坦克(虎式/豹式)×5 · 步兵×4 · 戰機×1 · 轟炸機×1 · 司令部",
  },
  aiEval(st) {
    let v = 0;
    for (const p of piecesOf(st, "ai")) {
      if (!PIECE_DEFS[p.type].isKing) v += p.r * 7;  // 全軍南下
    }
    v -= st.playerTurns * 10;
    return v;
  },
  history: "庫斯克會戰（1943年7月）是史上最大規模的裝甲會戰，雙方投入近6,000輛坦克、4,000架飛機。德軍「堡壘行動」在蘇軍縱深防線上耗盡攻勢，普洛霍羅夫卡爆發了千輛坦克的混戰。此役後，德軍在東線永遠轉入守勢。",
  resultText: {
    win: "德軍的裝甲矛頭折斷在雷區前——「堡壘行動」失敗了。現在，輪到蘇軍的反攻！",
    lose: "防線被撕開了缺口……但庫斯克的教訓是：時間與土地都站在防守者一邊。重新佈防，同志元帥！",
  },
  endCheck(st) {
    const tanks = piecesOf(st, "ai").filter(p => p.type === "tank").length;
    if (tanks === 0) return { result: "win", reason: "德軍裝甲師被全數殲滅！" };
    if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: "撐過 25 回合——德軍攻勢已流盡最後一滴油！" };
    return null;
  },
},

/* ================= 13. 市場花園行動 ================= */
market: {
  id: "market",
  name: "市場花園行動",
  nameEn: "MARKET GARDEN · 遙遠的橋",
  year: 1944,
  location: "荷蘭 · 阿納姆 (Arnhem, Netherlands)",
  flagP: "🇬🇧", flagA: "🇩🇪",
  playerSide: "英軍第一空降師 (紅魔鬼)",
  aiSide: "德軍武裝黨衛軍裝甲軍",
  difficulty: 4,
  diffText: "★★★★☆ 難 —— 敵後空降：你的傘兵降落在萊茵河北岸，距離地面部隊60英里。要守住阿納姆大橋的南北兩端，直到第30軍的謝爾曼坦克開上橋頭。黨衛軍裝甲師就在城裡休整——這是二戰盟軍最大膽也最危險的賭注。",
  theme: "market",
  kind: "zone",
  cols: 9, rows: 8,
  terrain: [
    "c.c...c.c",
    "..c.f.c..",
    ".........",
    "~~F~~~F~~",
    ".........",
    "..f...f..",
    "~~~F~~~~~",
    "c.c...c.c",
  ],
  playerDir: -1, aiDir: -1,
  promotion: true,
  promoRows: { ai: 0 },
  pieces: {
    player: [
      P("hq", 1, 3),
      P("commando", 0, 2), P("commando", 1, 6), P("commando", 2, 1), P("commando", 2, 7),
      P("infantry", 1, 2), P("infantry", 1, 1), P("infantry", 1, 5), P("infantry", 2, 4),
      P("fighter", 1, 4),
    ],
    ai: [
      P("hq", 7, 4),
      P("tank", 6, 3), P("tank", 7, 5),
      P("infantry", 7, 3), P("infantry", 7, 6), P("infantry", 5, 4), P("infantry", 4, 2),
      P("infantry", 4, 6), P("infantry", 5, 1),
      P("fighter", 6, 7), P("bomber", 7, 8),
    ],
  },
  zones: { flags: [[3, 2], [3, 6], [6, 3]], holdNeed: 4 },
  track: [
    { label: "空降戰士", side: "player", types: ["commando", "infantry"], total: 8 },
  ],
  turnLimit: 25,
  briefing: "1944年9月17日，「市場花園行動」：盟軍史上最大規模空降——三萬五千名傘兵降落在荷蘭，目標是奪取五座橋樑，讓地面裝甲部隊沿一條公路直插萊茵河對岸，「在聖誕節前結束戰爭」。\n\n最遠的一座橋在阿納姆。你的第一空降師降落在離橋10公里外的荒野，而情報錯得離譜：兩個黨衛軍裝甲師正在城裡休整。\n\n守住橋樑。第30軍會來的——一定要撐到那時。",
  objectiveText: "連續 4 個回合結束時同時控制兩座橋頭據點 (F3列) 與南岸接應點 (F6列)；或將死德軍司令部。25 回合為限（第30軍抵達）。步兵推進到底線可任選變身為坦克、突擊隊、戰機或轟炸機。",
  loseText: "空降師司令部被攻陷、傘兵全部犧牲，或 25 回合內未能守住橋樑。",
  terrainNote: "萊茵河(第4、7列)只有橋樑據點可以通行——突擊隊(傘兵)可以「日」字跳傘過河，步兵不行；德軍坦克被河流鎖在南岸，只能繞遠路。第7列南河的橋(6,2)是第30軍的接應點。",
  forcesText: {
    player: "突擊隊(傘兵)×4 · 步兵(滑翔機)×4 · 戰機×1 · 空降師司令部",
    ai: "坦克×2 (黨衛軍) · 步兵×6 · 戰機×1 · 轟炸機×1 · 司令部",
  },
  aiEval(st) {
    let v = 0;
    for (const [fr, fc] of st.battle.zones.flags) {
      let best = 99;
      for (const p of piecesOf(st, "ai")) {
        const d = Math.abs(p.r - fr) + Math.abs(p.c - fc);
        if (d < best) best = d;
      }
      v -= best * 10;
      const occ = st.board[fr][fc];
      if (occ && occ.side === "player") v -= 70;  // 奪回橋樑
    }
    return v;
  },
  history: "市場花園行動部分失敗：美軍第82、101空降師奪得了前四座橋，但英軍第一空降師在阿納姆橋頭血戰九天，傷亡被俘近7,000人，第30軍終究沒能趕到。「一條太長的橋」——蒙哥馬利的賭注輸了。阿納姆橋直到今天仍被稱為「約翰·弗羅斯特橋」，紀念死守橋頭的英軍中校。",
  resultText: {
    win: "第30軍的謝爾曼坦克終於駛上阿納姆大橋！遙遠的橋，守住了！",
    lose: "橋頭的彈藥打光了……但第一空降師贏得了九天——歷史會記住「紅魔鬼」。再跳一次！",
  },
  endCheck(st) {
    const flags = st.battle.zones.flags;
    const held = flags.every(([r, c]) => st.board[r][c] && st.board[r][c].side === "player");
    if (st.turn === "ai") {
      st.holdCount = held ? st.holdCount + 1 : 0;
      if (st.holdCount >= st.battle.zones.holdNeed)
        return { result: "win", reason: `傘兵連續 ${st.holdCount} 回合守住橋樑——第30軍抵達了！` };
    }
    const troops = piecesOf(st, "player").filter(p => p.type === "infantry" || p.type === "commando");
    if (troops.length === 0) return { result: "lose", reason: "空降師的戰士全部犧牲。" };
    if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "25 回合已過，第30軍仍在路上。" };
    return null;
  },
},

/* ================= 14. 硫磺島 ================= */
iwojima: {
  id: "iwojima",
  name: "硫磺島戰役",
  nameEn: "IWO JIMA · 摺鉢山上的旗幟",
  year: 1945,
  location: "日本 · 小笠原群島硫磺島 (Iwo Jima)",
  flagP: "🇺🇸", flagA: "🇯🇵",
  playerSide: "美軍陸戰隊 (第五兩棲軍)",
  aiSide: "日軍硫磺島守備隊",
  difficulty: 3,
  diffText: "★★★☆☆ 較難 —— 兩棲攻堅：栗林忠道大將放棄了灘頭決戰，把兩萬守軍藏進了全島的坑道與碉堡。黑色火山沙讓每一步都陷到腳踝。你有一邊倒的艦炮與空中支援——用它們把三座碉堡逐一敲開，插上摺鉢山的旗幟。",
  theme: "iwojima",
  kind: "zone",
  cols: 9, rows: 8,
  terrain: [
    "~~~~~~~~~",
    "~~~~~~~~~",
    "~~~B.B~~~",
    "~~.B.B.~~",
    "~~ddddd~~",
    "~~dbbbd~~",
    "~~dbmbd~~",
    "~~~~~~~~~",
  ],
  playerDir: -1, aiDir: 1,
  promotion: true,
  promoRows: { player: 2 },
  pieces: {
    player: [
      P("flagship", 7, 4),
      P("battleship", 7, 1), P("battleship", 7, 7),
      P("destroyer", 6, 1), P("destroyer", 6, 7),
      P("fighter", 6, 3), P("fighter", 6, 5), P("bomber", 5, 0),
      P("infantry", 4, 3), P("infantry", 5, 4), P("infantry", 4, 5), P("infantry", 5, 2),
      P("infantry", 5, 6), P("infantry", 4, 2), P("infantry", 6, 6),
      P("commando", 5, 3), P("commando", 5, 5),
      P("tank", 4, 4),
    ],
    ai: [
      P("hq", 2, 4),
      P("infantry", 3, 4), P("infantry", 3, 2), P("infantry", 3, 6),
      P("infantry", 2, 3), P("infantry", 2, 5),
      P("commando", 3, 3),
    ],
  },
  zones: { bunkers: [[2, 3], [2, 5], [3, 3]] },
  track: [
    { label: "日軍守軍", side: "ai", types: ["infantry", "commando"], total: 6 },
  ],
  turnLimit: 30,
  briefing: "1945年2月19日，硫磺島。這座8平方英里的火山島上，栗林忠道大將修建了18公里長的坑道、1,500個永備工事。他給守軍的命令是：每個人在死前必須帶走十個美國人。\n\n登陸開始後，陸戰隊才發現灘頭的黑沙陷阱：火山灰鬆軟得像咖啡渣，士兵們趴在彈坑裡寸步難行。頭頂的摺鉢山（550米）俯瞰著整片海灘——五天后，星條旗將插上那座山頭，成為整場戰爭最著名的照片。\n\n現在，先拿下三座主碉堡。艦隊在背後，火力隨叫隨到。",
  objectiveText: "在你的回合結束時，三座碉堡據點 (B) 上同時站有美軍單位；或將死日軍守備隊司令部。30 回合為限。步兵攻上北端碉堡線，即可任選變身為坦克、突擊隊、戰機或轟炸機。",
  loseText: "登陸旗艦被擊沉、登陸部隊全滅，或 30 回合內未能攻佔碉堡群。",
  terrainNote: "島中央是火山沙(d)、南岸是登陸海灘(b)、摺鉢山(m)只有步兵能攀登；軍艦停在環島海域，艦炮可轟擊島上任何直線/斜線目標——這是攻堅的最大倚仗。坑道裡的日軍指揮部藏在碉堡群中央。",
  forcesText: {
    player: "步兵×7 · 突擊隊×2 · 坦克×1 · 戰機×2 · 轟炸機×1 · 戰列艦×2 · 驅逐艦×2 · 旗艦",
    ai: "守備步兵×5 · 突擊隊×1 (坑道) · 司令部(坑道)",
  },
  aiEval(st) {
    let v = 0;
    for (const [br, bc] of st.battle.zones.bunkers) {
      let best = 99;
      for (const p of piecesOf(st, "ai")) {
        const d = Math.abs(p.r - br) + Math.abs(p.c - bc);
        if (d < best) best = d;
      }
      v -= best * 9;
      const occ = st.board[br][bc];
      if (occ && occ.side === "player") v -= 70;
    }
    return v;
  },
  history: "硫磺島戰役（1945.2.19-3.26）：美軍傷亡26,000人，是太平洋戰爭中唯一一次美軍總傷亡超過日軍的戰役（日軍22,786人中僅216人被俘）。1945年2月23日，六名陸戰隊員在摺鉢山頂插上星條旗——這張照片成了戰爭債券的標誌，也讓硫磺島機場成為B-29轟炸日本的緊急降落場，最終救下兩萬多名飛行員。",
  resultText: {
    win: "三座碉堡先後啞火，星條旗升上摺鉢山頂——「在硫磺島登陸的陸戰隊，都是好樣的！」",
    lose: "灘頭的黑沙染成了黑色……但第五天的照片終會拍下。再登陸一次，陸戰隊員！",
  },
  endCheck(st) {
    const bk = st.battle.zones.bunkers;
    const held = bk.every(([r, c]) => st.board[r][c] && st.board[r][c].side === "player");
    if (held) return { result: "win", reason: "三座主碉堡全部被美軍攻佔，摺鉢山易幟！" };
    const land = piecesOf(st, "player").filter(p => PIECE_DEFS[p.type].domain !== "water" && p.type !== "fighter" && p.type !== "bomber");
    if (land.length === 0) return { result: "lose", reason: "登陸部隊全軍覆沒。" };
    if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "30 回合已過，坑道仍在噴吐火舌。" };
    return null;
  },
},

/* ================= 15. 柏林戰役 ================= */
berlin: {
  id: "berlin",
  name: "柏林戰役",
  nameEn: "BERLIN · 帝國的最後十日",
  year: 1945,
  location: "德國 · 柏林 (Berlin, Germany)",
  flagP: "☭", flagA: "🇩🇪",
  playerSide: "蘇軍白俄羅斯第一方面軍",
  aiSide: "德軍柏林衛戍區",
  difficulty: 3,
  diffText: "★★★☆☆ 較難 —— 城市總攻：兩百萬蘇軍、六千輛坦克、四萬門火炮對一座垂死的城市。但每一扇窗戶都可能是射擊孔，每一座橋都可能被炸毀。把紅旗插上國會大廈，或在廢墟中將死衛戍司令部——第三帝國就結束了。",
  theme: "berlin",
  kind: "zone",
  cols: 9, rows: 8,
  terrain: [
    "ccuFuccuc",
    "ucuccuccu",
    "ccuuuccuc",
    "ucuccucuc",
    "cuuccuucu",
    "~~c~~c~~~",
    "uucuuucuu",
    "uucuuucuu",
  ],
  playerDir: -1, aiDir: 1,
  promotion: true,
  pieces: {
    player: [
      P("hq", 7, 4),
      P("tank", 7, 2), P("tank", 7, 6), P("tank", 6, 2), P("tank", 6, 6),
      P("infantry", 7, 0), P("infantry", 7, 1), P("infantry", 7, 3), P("infantry", 7, 5),
      P("infantry", 7, 7), P("infantry", 7, 8), P("infantry", 6, 1), P("infantry", 6, 4),
      P("commando", 6, 0), P("commando", 6, 8),
      P("bomber", 6, 3), P("fighter", 6, 7),
    ],
    ai: [
      P("hq", 0, 8),
      P("tank", 1, 4), P("tank", 2, 6),
      P("infantry", 1, 1), P("infantry", 1, 3), P("infantry", 2, 2), P("infantry", 1, 6),
      P("infantry", 2, 7), P("infantry", 0, 3), P("infantry", 3, 4), P("infantry", 3, 8),
      P("infantry", 2, 3),
      P("fighter", 0, 0), P("bomber", 1, 8),
    ],
  },
  zones: { flags: [[0, 3]] },
  track: [
    { label: "德軍守軍", side: "ai", types: ["infantry", "tank"], total: 11 },
  ],
  turnLimit: 35,
  briefing: "1945年4月16日凌晨5點，一萬四千門蘇軍火炮同時開火，奧得河畔的天空被照得比白晝更亮。朱可夫的探照燈攻勢失敗了，但潮水般的部隊依然湧過澤洛高地向柏林推進。\n\n城裡是希特勒的青年團、殘缺的黨衛軍師和數百萬平民。每一條大街、每一座地鐵站都要用血來換。施普雷河上的橋樑大多已被炸毀，只剩兩座。\n\n4月30日，葉戈羅夫中士和坎塔里亞中士要把紅旗插上國會大廈的圓頂。現在，從南面的廢墟開始進攻。",
  objectiveText: "在你的回合結束時，蘇軍單位站上國會大廈據點 (F, 北岸)；或將死德軍衛戍司令部。35 回合為限。步兵推進到底線，可任選變身為坦克、突擊隊、戰機或轟炸機。",
  loseText: "方面軍司令部被攻陷，或 35 回合內未能攻下國會大廈。",
  terrainNote: "施普雷河(~)橫貫城中，只有兩座橋（C列、F列）可通行大部隊——國會大廈在河北岸，德軍步兵正駐守其中；廢墟(u)阻擋坦克，城鎮(c)道路則暢行無阻。蘇軍轟炸機與戰機可直接支援巷戰。",
  forcesText: {
    player: "步兵×8 · 突擊隊×2 · 坦克(IS-2/T-34)×4 · 轟炸機×1 · 戰機×1 · 司令部",
    ai: "步兵×9 · 坦克×2 · 戰機×1 · 轟炸機×1 · 司令部",
  },
  aiEval(st) {
    let v = 0;
    for (const [fr, fc] of st.battle.zones.flags) {
      let best = 99;
      for (const p of piecesOf(st, "ai")) {
        const d = Math.abs(p.r - fr) + Math.abs(p.c - fc);
        if (d < best) best = d;
      }
      v -= best * 8;
      const occ = st.board[fr][fc];
      if (occ && occ.side === "player") v -= 90;  // 死守國會大廈
    }
    return v;
  },
  history: "柏林戰役（1945.4.16-5.2）：蘇軍投入250萬人、6,250輛坦克、7,500架飛機，傷亡36萬人。4月30日希特勒在總理府地下室自殺，5月2日柏林衛戍區投降，5月8日德國無條件投降。國會大廈牆上至今留著蘇軍士兵刻下的名字。",
  resultText: {
    win: "紅旗插上國會大廈圓頂！柏林衛戍區放下了武器——偉大的衛國戰爭，結束了。",
    lose: "攻勢停在了施普雷河畔……但兩百萬大軍仍在源源開到。為了祖國，再次進攻！",
  },
  endCheck(st) {
    const flags = st.battle.zones.flags;
    const held = flags.every(([r, c]) => st.board[r][c] && st.board[r][c].side === "player");
    if (held) return { result: "win", reason: "紅旗插上了國會大廈！" };
    if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "35 回合已過，攻勢在巷戰中耗盡。" };
    return null;
  },
},

};

const BATTLE_ORDER = [
  "dunkirk", "bob", "pearl", "moscow",
  "midway", "atlantic", "guadalcanal", "stalingrad", "alamein",
  "kursk", "dday", "market", "warsaw", "iwojima", "berlin",
];

/* 世界地圖座標 (經緯度) */
const MAP_POS = {
  dunkirk:    { lon: 2.38,   lat: 51.03, lx: 12,  ly: -16, anchor: "start" },
  bob:        { lon: -1.2,   lat: 50.7,  lx: -12, ly: -8,  anchor: "end" },
  dday:       { lon: -0.88,  lat: 49.36, lx: -14, ly: 20,  anchor: "end" },
  market:     { lon: 5.9,    lat: 52.0,  lx: -10, ly: 20,  anchor: "end" },
  berlin:     { lon: 13.4,   lat: 52.52, lx: 0,   ly: -18, anchor: "middle" },
  warsaw:     { lon: 21.01,  lat: 52.23, lx: 12,  ly: -8,  anchor: "start" },
  moscow:     { lon: 37.62,  lat: 55.75, lx: 0,   ly: -18, anchor: "middle" },
  kursk:      { lon: 36.19,  lat: 51.73, lx: 12,  ly: 16,  anchor: "start" },
  stalingrad: { lon: 44.5,   lat: 48.7,  lx: 12,  ly: 16,  anchor: "start" },
  alamein:    { lon: 28.94,  lat: 30.85, lx: 0,   ly: 24,  anchor: "middle" },
  pearl:      { lon: -157.95, lat: 21.35, lx: 0,  ly: 26,  anchor: "middle" },
  midway:     { lon: -177.37, lat: 28.2, lx: 10,  ly: -12, anchor: "start" },
  guadalcanal:{ lon: 160.0,  lat: -9.4,  lx: 0,   ly: 24,  anchor: "middle" },
  iwojima:    { lon: 141.32, lat: 24.78, lx: -12, ly: 8,   anchor: "end" },
  atlantic:   { lon: -32.0,  lat: 50.0,  lx: 0,   ly: -14, anchor: "middle" },
};

function lonToX(lon) { return (lon + 188) / 376 * 1000; }
function latToY(lat) { return (84 - lat) / 150 * 520; }

Object.assign(TERRAIN, {
  "g": { name: "沼澤", land: true, noVehicle: true },
  "t": { name: "戰壕", land: true, noVehicle: true },
  "r": { name: "暗礁", water: true, infOnly: true },
  "l": { name: "鐵路", land: true },
  "h": { name: "城市房屋", land: true, noVehicle: true },
  "p": { name: "港口碼頭", land: true },
  "a": { name: "野戰機場", land: true },
  "=": { name: "戰略公路", land: true },
  "H": { name: "指揮要塞", land: true, marker: "bunker" },
});

const TERR_COLOR = {
  "~": "var(--water)", "b": "var(--beach)", ".": "var(--plain)", "f": "var(--forest)",
  "c": "var(--city)", "u": "var(--ruin)", "m": "var(--mtn)", "s": "var(--sand)",
  "w": "var(--snow)", "i": "var(--ice)", "d": "var(--desert)", "x": "var(--mine)",
  "B": "var(--city)", "F": "var(--city)",
  "g": "var(--marsh)", "t": "var(--trench)", "r": "var(--reef)", "l": "var(--rail)",
  "h": "var(--house)", "p": "var(--port)", "a": "var(--airfield)",
  "=": "var(--road)", "H": "var(--city)"
};

const EXPANSION_BATTLES = {


    /* 1. 1937 淞滬會戰 · 四行倉庫保衛戰 */
    shanghai: {
      id: "shanghai",
      name: "淞滬會戰 · 四行倉庫",
      nameEn: "SHANGHAI · Defense of Sihang Warehouse",
      year: 1937,
      location: "中國 · 上海蘇州河北岸 (Shanghai, China)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "國民革命軍第88師「八百壯士」",
      aiSide: "日本上海派遣軍",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 孤軍死守：蘇州河就在身後，四行倉庫是最後的堡壘。利用戰壕與廢墟阻擋日軍戰車，用工兵與敢死隊在街巷間反擊，守住倉庫旗幟 15 回合！",
      theme: "shanghai",
      kind: "survive",
      cols: 9, rows: 8,
      terrain: [
        "c.u.c.u.c",
        ".u.c.c.u.",
        "c.u...u.c",
        ".t.ttt.t.",
        "tt.cFc.tt",
        "~~b~~~b~~",
        ".........",
        "..c...c..",
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [
          P("hq", 4, 4),
          P("engineer", 3, 4), P("engineer", 4, 3), P("engineer", 4, 5),
          P("commando", 3, 3), P("commando", 3, 5),
          P("infantry", 3, 1), P("infantry", 3, 7), P("infantry", 4, 0), P("infantry", 4, 8),
          P("infantry", 5, 2), P("infantry", 5, 6),
          P("artillery", 6, 4),
        ],
        ai: [
          P("hq", 0, 4),
          P("tank", 1, 2), P("tank", 1, 6),
          P("artillery", 0, 1), P("artillery", 0, 7),
          P("bomber", 0, 3), P("fighter", 0, 5),
          P("infantry", 1, 0), P("infantry", 1, 3), P("infantry", 1, 4), P("infantry", 1, 5), P("infantry", 1, 8),
          P("commando", 2, 4),
        ],
      },
      zones: { flags: [[4, 4]] },
      track: [
        { label: "日軍戰車/重炮", side: "ai", types: ["tank", "artillery"], total: 4, zeroGood: true },
        { label: "四行守軍", side: "player", types: ["infantry", "engineer", "commando"], total: 11 },
      ],
      turnLimit: 15,
      briefing: "1937年10月26日，大場防線失守，數十萬中國軍隊西撤。第88師524團中校團附謝晉元奉命率領第一營（對外號稱八百人）留守蘇州河北岸的四行倉庫，掩護主力撤退，同時向南岸租界與國際社會展現抗戰到底的決心。\n\n倉庫厚實的鋼筋混凝土牆與外圍戰壕能擋住日軍戰車。守住四行倉庫 15 回合，或摧毀日軍全部戰車與火炮！",
      objectiveText: "撐過 15 個回合且四行倉庫司令部不失；或提前摧毀日軍全部戰車與火炮；或將死日軍指揮部。",
      loseText: "四行倉庫司令部被攻陷。",
      terrainNote: "戰壕(t)與廢墟(u)可阻擋日軍坦克與重型火炮；蘇州河(~)僅有兩座橋樑可通行；戰鬥工兵可八方移動貼身肉搏。",
      forcesText: {
        player: "戰鬥工兵×3 · 突擊隊×2 · 步兵×6 · 重型火炮×1 · 四行倉庫司令部",
        ai: "坦克×2 · 重型火炮×2 · 轟炸機×1 · 戰機×1 · 步兵×5 · 突擊隊×1 · 司令部",
      },
      aiEval(st) {
        let v = 0;
        const hq = piecesOf(st, "player").find(p => PIECE_DEFS[p.type].isKing);
        if (hq) for (const p of piecesOf(st, "ai")) {
          if (!PIECE_DEFS[p.type].isKing) v += Math.max(0, 12 - Math.abs(p.r - hq.r) - Math.abs(p.c - hq.c)) * 6;
        }
        return v - st.playerTurns * 8;
      },
      history: "1937年10月26日至31日，謝晉元率420餘名官兵孤軍堅守四行倉庫四晝夜，擊退日軍數十次進攻，斃傷日軍200餘人。女童軍楊惠敏冒死泳渡蘇州河送入國旗，隔日倉庫頂升起巨幅旗幟，蘇州河南岸數萬市民隔河泣不成聲。",
      resultText: {
        win: "四行倉庫頂上的旗幟在硝煙中傲然飄揚！孤軍守住了最後的陣地，全世界都看見了這場抵抗！",
        lose: "倉庫外牆在炮火中坍塌……但八百壯士的名字已刻進歷史。重新部署，團附！",
      },
      endCheck(st) {
        const hv = piecesOf(st, "ai").filter(p => p.type === "tank" || p.type === "artillery").length;
        if (hv === 0) return { result: "win", reason: "日軍攻城戰車與重炮全數被毀！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: "堅守滿 15 回合，主力部隊安全完成西撤！" };
        return null;
      },
    },

    /* 2. 1939 韋斯特普拉特保衛戰（二戰歐洲第一槍） */
    westerplatte: {
      id: "westerplatte",
      name: "但澤 · 韋斯特普拉特",
      nameEn: "WESTERPLATTE · 二戰的第一聲炮響",
      year: 1939,
      location: "波蘭 · 但澤自由市半島 (Danzig / Gdańsk)",
      flagP: "🇵🇱", flagA: "🇩🇪",
      playerSide: "波蘭軍事轉運站守備隊",
      aiSide: "德軍登陸隊與什勒斯維希-霍爾斯坦號",
      difficulty: 2,
      diffText: "★★☆☆☆ 中等 —— 半島防禦戰：德軍舊式戰列艦在海灣內抵近炮擊，步兵從半島根部進攻。利用森林、戰壕與雷區層層阻擊，將原定12小時的抵抗延續成7天的傳奇（撐過14回合）！",
      theme: "westerplatte",
      kind: "survive",
      cols: 9, rows: 8,
      terrain: [
        "~~~~~~~~~",
        "~~bbbbb~~",
        "~bf.t.fb~",
        "~b.fBf.b~",
        "~b..t..b~",
        "~~bx.xb~~",
        "~~cc.cc~~",
        "~~ll.ll~~",
      ],
      playerDir: 1, aiDir: -1,
      promotion: false,
      pieces: {
        player: [
          P("hq", 2, 4),
          P("engineer", 3, 4), P("engineer", 4, 4),
          P("artillery", 2, 3),
          P("infantry", 3, 2), P("infantry", 3, 6), P("infantry", 4, 2), P("infantry", 4, 6), P("infantry", 5, 4),
          P("commando", 2, 5),
        ],
        ai: [
          P("hq", 7, 4),
          P("battleship", 0, 1), P("destroyer", 0, 7),
          P("tank", 7, 3), P("bomber", 6, 2),
          P("infantry", 6, 3), P("infantry", 6, 4), P("infantry", 6, 5),
          P("infantry", 7, 2), P("infantry", 7, 6),
          P("commando", 6, 6),
        ],
      },
      zones: { bunkers: [[3, 4]] },
      track: [
        { label: "波軍守備隊", side: "player", types: ["infantry", "engineer", "commando", "artillery"], total: 9 },
      ],
      turnLimit: 14,
      briefing: "1939年9月1日凌晨4時45分，訪問但澤港的德國戰列艦「什勒斯維希-霍爾斯坦號」突然向韋斯特普拉特半島的波蘭軍火轉運站開火——第二次世界大戰正式爆發。\n\n德軍以為只需幾個小時就能拿下這座僅有兩百名守軍的小半島。但蘇查爾斯基少校與守軍依託森林暗堡、雷區與僅有的一門野戰炮，讓德軍付出了慘重代價。",
      objectiveText: "堅守 14 個回合且半島司令部不失；或擊斃德軍全部地面進攻部隊；或將死德軍指揮部。",
      loseText: "波軍半島司令部被攻陷。",
      terrainNote: "半島頸部佈有雷區(x)，一般德軍無法踏入（僅你的戰鬥工兵可自由穿行）；森林(f)與戰壕(t)阻擋德軍裝甲，但需小心海上德艦的直線/斜線艦炮射擊！",
      forcesText: {
        player: "戰鬥工兵×2 · 重型火炮×1 · 突擊隊×1 · 步兵×5 · 半島司令部",
        ai: "戰列艦×1 · 驅逐艦×1 · 坦克×1 · 轟炸機×1 · 步兵×5 · 突擊隊×1 · 司令部",
      },
      aiEval(st) {
        let v = 0;
        for (const p of piecesOf(st, "ai")) {
          if (PIECE_DEFS[p.type].domain === "land" && !PIECE_DEFS[p.type].isKing) v += (7 - p.r) * 10;
        }
        return v - st.playerTurns * 9;
      },
      history: "韋斯特普拉特的200名波蘭守軍在毫無外援的情況下頂住了德軍海陸空聯合圍攻整整7天（9月1日至9月7日），直到彈盡糧絕才體面投降。德軍指揮官對波軍的英勇深表敬意，特許蘇查爾斯基少校保留佩刀。",
      resultText: {
        win: "七個晝夜過去了，韋斯特普拉特依然在開火！全波蘭的電台都在播報：「韋斯特普拉特還在堅守！」",
        lose: "最後一座警衛室被炸毀……但二戰的第一場抵抗已永載史冊。再試一次，少校！",
      },
      endCheck(st) {
        const aiLand = piecesOf(st, "ai").filter(p => PIECE_DEFS[p.type].domain === "land" && !PIECE_DEFS[p.type].isKing).length;
        if (aiLand === 0) return { result: "win", reason: "德軍地面登陸部隊被全數擊退！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: "堅守滿 14 回合，創造了韋斯特普拉特七日奇蹟！" };
        return null;
      },
    },

    /* 3. 1940 納爾維克海戰（冰峽灣獵殺） */
    narvik: {
      id: "narvik",
      name: "納爾維克峽灣戰",
      nameEn: "NARVIK · 冰封峽灣的鐵礦爭奪",
      year: 1940,
      location: "挪威北部 · 奧福特峽灣 (Narvik, Norway)",
      flagP: "🇬🇧🇳🇴", flagA: "🇩🇪",
      playerSide: "皇家海軍厭戰號支隊與盟軍山地旅",
      aiSide: "德軍驅逐艦支隊與山地獵兵",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 峽灣海陸協同：狹窄的冰峽灣內，德軍驅逐艦無處可逃。指揮戰列艦「厭戰號」率隊突入峽灣殲滅德艦，同時派山地突擊隊奪回納爾維克鐵路港！",
      theme: "narvik",
      kind: "hunt",
      cols: 10, rows: 8,
      terrain: [
        "mmmmwwmmmm",
        "mmww~~wwmm",
        "~r~~~~~~bm",
        "~~~~~~~~cF",
        "~~~~~~~~l.",
        "~r~~~~~~bm",
        "mmww~~wwmm",
        "mmmmwwmmmm",
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [
          P("flagship", 3, 0),
          P("battleship", 4, 0),
          P("destroyer", 2, 2), P("destroyer", 5, 2), P("cruiser", 3, 2),
          P("fighter", 4, 1),
          P("commando", 1, 2), P("commando", 6, 2),
          P("engineer", 1, 3), P("infantry", 6, 3),
        ],
        ai: [
          P("hq", 3, 8),
          P("destroyer", 2, 6), P("destroyer", 3, 6), P("destroyer", 4, 6), P("destroyer", 5, 6),
          P("sub", 4, 4),
          P("artillery", 4, 9),
          P("commando", 1, 7), P("commando", 6, 7),
          P("infantry", 2, 8), P("infantry", 5, 8),
        ],
      },
      zones: { flags: [[3, 9]] },
      track: [
        { label: "德軍驅逐艦", side: "ai", types: ["destroyer"], total: 4, zeroGood: true },
      ],
      turnLimit: 24,
      briefing: "1940年4月，德國入侵挪威以確保瑞典鐵礦砂的出海口納爾維克。10艘德軍新銳驅逐艦躲進曲折的奧福特峽灣。\n\n4月13日，皇家海軍直接把傳奇戰列艦「厭戰號」開進了狹窄的峽灣！艦炮怒吼聲在兩側雪山間回盪，岸上的盟軍山地部隊也向港口發起夾擊。",
      objectiveText: "三選一：(1) 擊沉峽灣內全部 4 艘德軍驅逐艦；(2) 佔領納爾維克港口據點 (F)；(3) 將死德軍指揮部。24 回合為限。",
      loseText: "皇家海軍旗艦被擊沉，或 24 回合內未能完成目標。",
      terrainNote: "峽灣兩側為崇山峻嶺(m)與雪原(w)，僅步兵、工兵與突擊隊可翻越山地包抄；海灣入口有暗礁(r)，戰列艦與重巡洋艦不可踏入暗礁。",
      forcesText: {
        player: "戰列艦(厭戰號)×1 · 重巡洋艦×1 · 驅逐艦×2 · 戰機×1 · 突擊隊×2 · 戰鬥工兵×1 · 步兵×1 · 旗艦",
        ai: "驅逐艦×4 · 潛艇×1 · 重型火炮×1 · 突擊隊(山地獵兵)×2 · 步兵×2 · 司令部",
      },
      aiEval(st) {
        let v = 0;
        const [fr, fc] = [3, 9];
        const occ = st.board[fr][fc];
        if (occ && occ.side === "player") v -= 90;
        return v;
      },
      history: "在兩次納爾維克海戰中，英軍擊沉了德軍全部10艘驅逐艦，重創德國海軍水面艦隊（損失了全軍一半的驅逐艦），盟軍並於5月28日一度收復納爾維克港，成為西線戰局崩潰前盟軍少數的戰術勝利。",
      resultText: {
        win: "厭戰號的381毫米主炮轟碎了峽灣裡最後一艘敵艦！納爾維克鐵礦港重回盟軍手中！",
        lose: "峽灣的濃霧與魚雷擋住了艦隊……調整航向，再突入一次！",
      },
      endCheck(st) {
        const dds = piecesOf(st, "ai").filter(p => p.type === "destroyer").length;
        if (dds === 0) return { result: "win", reason: "峽灣內的德軍驅逐艦支隊被全數殲滅！" };
        const occ = st.board[3][9];
        if (occ && occ.side === "player") return { result: "win", reason: "盟軍成功佔領納爾維克鐵礦港！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "24 回合已過，德軍援軍封鎖了峽灣。" };
        return null;
      },
    },

    /* 4. 1940 色當突破（阿登閃擊戰 · 玩家扮演裝甲突擊） */
    sedan: {
      id: "sedan",
      name: "阿登閃擊 · 強渡色當",
      nameEn: "SEDAN · Sickle Cut 鐮刀收割",
      year: 1940,
      location: "法國北部 · 阿登森林與默茲河 (Sedan, France)",
      flagP: "⚡", flagA: "🇫🇷",
      playerSide: "第19裝甲軍（古德里安先鋒）",
      aiSide: "法軍第二集團軍（馬奇諾延伸線）",
      difficulty: 2,
      diffText: "★★☆☆☆ 中等 —— 裝甲閃擊戰：穿過阿登森林的羊腸小徑，在斯圖卡俯衝轟炸機與戰鬥工兵的配合下強渡默茲河，奪取色當西岸兩處戰略公路樞紐！",
      theme: "sedan",
      kind: "zone",
      cols: 10, rows: 8,
      terrain: [
        "c.l....f.c",
        "F..t..t...",
        ".B.t..t.B.",
        "~~~c~~c~~~",
        "..f....f..",
        "ff.l..l.ff",
        "fff.ll.fff",
        "ffff..ffff",
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [
          P("hq", 7, 4),
          P("tank", 6, 4), P("tank", 6, 5), P("td", 7, 5),
          P("engineer", 4, 3), P("engineer", 4, 6),
          P("commando", 5, 2), P("commando", 5, 7),
          P("bomber", 5, 4), P("fighter", 5, 5),
          P("infantry", 4, 2), P("infantry", 4, 7),
        ],
        ai: [
          P("hq", 0, 0),
          P("tank", 0, 2), P("tank", 1, 7),
          P("artillery", 0, 5), P("artillery", 1, 1),
          P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 6), P("infantry", 2, 8),
          P("infantry", 3, 3), P("infantry", 3, 6),
          P("fighter", 0, 8),
        ],
      },
      zones: { flags: [[1, 0]], bunkers: [[2, 1], [2, 8]] },
      track: [
        { label: "法軍重火力", side: "ai", types: ["tank", "artillery"], total: 4, zeroGood: true },
      ],
      turnLimit: 24,
      briefing: "1940年5月13日，曼施坦因的「鐮刀收割計劃」進入最關鍵的一步：古德里安的裝甲師奇蹟般穿越了法軍認為「坦克絕對無法通過」的阿登森林，抵達色當城下的默茲河畔。\n\n不用等待後續重炮了——呼叫空中走廊的轟炸機壓制法軍碉堡，派戰鬥工兵與摩托化步兵強渡默茲河兩座橋頭，讓裝甲矛頭沿鐵路公路線直插英吉利海峽方向！",
      objectiveText: "三選一：(1) 佔領西北方向的色當鐵路樞紐 (F, A7格)；(2) 同時攻佔默茲河北岸兩座法軍主碉堡 (B)；(3) 將死法軍集團軍司令部。24 回合為限。",
      loseText: "裝甲軍指揮部被毀，或 24 回合內未能完成突破。",
      terrainNote: "南側是茂密的阿登森林(f)，裝甲部隊必須沿林間鐵路(l)與空地出擊；默茲河(~)只有兩座橋樑(D5、G5)；北岸有法軍戰壕(t)阻擋坦克，需用工兵、步兵或戰機拔除。",
      forcesText: {
        player: "坦克×2 · 驅逐戰車×1 · 戰鬥工兵×2 · 突擊隊×2 · 轟炸機×1 · 戰機×1 · 步兵×2 · 司令部",
        ai: "法軍坦克(B1)×2 · 重型火炮×2 · 步兵×6 · 戰機×1 · 司令部",
      },
      aiEval(st) {
        let v = 0;
        if (st.board[1][0] && st.board[1][0].side === "player") v -= 100;
        for (const [r, c] of [[3, 3], [3, 6]]) {
          if (st.board[r][c] && st.board[r][c].side === "ai") v += 25; // 守橋
        }
        return v;
      },
      history: "1940年5月13日至15日，古德里安第19裝甲軍在斯圖卡轟炸機群持續不斷的俯衝轟炸配合下強渡默茲河，撕開了法軍防線的致命缺口，隨後7天內一路狂飆直抵英吉利海峽，完成了軍事史上最著名的裝甲大迂迴。",
      resultText: {
        win: "默茲河防線徹底崩潰！裝甲縱隊駛上通往海峽的平原，整個西線戰局在一日間翻轉！",
        lose: "渡河浮橋被法軍炮火封鎖……重新組織空地協同，再次突破！",
      },
      endCheck(st) {
        const f = st.board[1][0];
        if (f && f.side === "player") return { result: "win", reason: "先鋒部隊奪取色當戰略樞紐，通往海峽的道路敞開了！" };
        const b1 = st.board[2][1], b2 = st.board[2][8];
        if (b1 && b1.side === "player" && b2 && b2.side === "player")
          return { result: "win", reason: "默茲河北岸兩座法軍主碉堡全部攻克！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "24 回合已過，法軍預備隊堵住了默茲河缺口。" };
        return null;
      },
    },

    /* 5. 1941 克里特島空降戰（水星行動） */
    crete: {
      id: "crete",
      name: "克里特島戰役",
      nameEn: "CRETE · 獵鷹折翼之地",
      year: 1941,
      location: "希臘 · 克里特島馬萊邁機場 (Crete, Greece)",
      flagP: "🇬🇧🇬🇷", flagA: "🇩🇪",
      playerSide: "大英國協與希臘克里特守軍",
      aiSide: "德軍第7航空師（綠魔傘兵）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 反空降作戰：德軍傘兵直接空投在你的防線之間，企圖奪取馬萊邁等三座機場。利用高地火炮與步兵圍殲著陸的傘兵，絕不能讓三座機場落入敵手！",
      theme: "crete",
      kind: "survive",
      cols: 10, rows: 8,
      terrain: [
        "~~~~~~~~~~",
        "~~bbbbbb~~",
        "bb.cFc.cbb",
        ".m..f..m..",
        "m.F.m..F.m",
        ".m..t..m..",
        "mmmm.mmmmm",
        "~~~~~~~~~~",
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [
          P("hq", 5, 4),
          P("tank", 3, 3),
          P("artillery", 5, 2), P("artillery", 5, 6),
          P("commando", 4, 2), P("commando", 4, 7),
          P("infantry", 2, 2), P("infantry", 2, 6), P("infantry", 4, 1), P("infantry", 4, 8), P("infantry", 5, 3), P("infantry", 5, 5),
          P("cruiser", 0, 1), P("destroyer", 0, 8),
        ],
        ai: [
          P("hq", 1, 4),
          P("commando", 1, 2), P("commando", 1, 3), P("commando", 1, 5), P("commando", 1, 6),
          P("commando", 2, 1), P("commando", 2, 8),
          P("bomber", 0, 3), P("bomber", 0, 6), P("fighter", 0, 2), P("fighter", 0, 7),
          P("infantry", 2, 0), P("infantry", 2, 9),
        ],
      },
      zones: { flags: [[2, 4], [4, 2], [4, 7]] },
      track: [
        { label: "德軍空降兵", side: "ai", types: ["commando", "infantry"], total: 8, zeroGood: true },
      ],
      turnLimit: 18,
      briefing: "1941年5月20日清晨，克里特島的天空被數百架容克運輸機與滑翔機遮蔽——人類戰爭史上第一次純空降征服島嶼的「水星行動」開始了。\n\n德軍精銳的空降獵兵（走日字的突擊隊）正試圖奪取馬萊邁、伊拉克利翁等三處機場據點(F)。只要守軍撐過 18 回合不讓三處機場同時失守，或肅清島上的德軍傘兵，就能折斷德國空降兵的翅膀！",
      objectiveText: "撐過 18 個回合（期間不可讓德軍同時佔領三座機場 F）；或提前殲滅全部德軍傘兵與步兵；或擊落德軍空中指揮機。",
      loseText: "司令部被攻陷，或德軍在回合結束時同時佔領全部三座機場據點 (F)。",
      terrainNote: "克里特島多山(m)，坦克與火炮無法上山，但德軍傘兵(突擊隊)可跨越地形突襲機場；北面愛琴海上有皇家海軍巡洋艦與驅逐艦提供防空與岸轟支援。",
      forcesText: {
        player: "坦克(瑪蒂達)×1 · 重型火炮×2 · 突擊隊(紐澳軍團)×2 · 步兵×6 · 重巡洋艦×1 · 驅逐艦×1 · 司令部",
        ai: "突擊隊(空降獵兵)×6 · 步兵(山地師)×2 · 轟炸機×2 · 戰機×2 · 空降指揮機(司令部)",
      },
      aiEval(st) {
        let v = 0;
        for (const [fr, fc] of st.battle.zones.flags) {
          const occ = st.board[fr][fc];
          if (occ && occ.side === "ai") v += 55;
        }
        return v;
      },
      history: "克里特島戰役中，德軍雖然最終因奪下馬萊邁機場而佔領該島，但精銳的第7航空師傷亡超過6,000人，學生將軍感嘆「克里特島是德國傘兵的墳墓」。希特勒震驚於傷亡數字，此後終戰都未再批准大規模空降作戰。",
      resultText: {
        win: "最後一波空降獵兵在馬萊邁高地前放下了武器！克里特島的機場守住了！",
        lose: "三座機場相繼失守，容克運輸機開始源源降落……重新部署高地防線，再戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags;
        const allAi = flags.every(([r, c]) => st.board[r][c] && st.board[r][c].side === "ai");
        if (allAi) return { result: "lose", reason: "三座機場全部落入德軍手中，敵後續大軍降落！" };
        const paras = piecesOf(st, "ai").filter(p => p.type === "commando" || p.type === "infantry").length;
        if (paras === 0) return { result: "win", reason: "登島的德軍空降部隊被全數肅清！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: "撐過 18 回合，德軍空降部隊補給斷絕！" };
        return null;
      },
    },

    /* 6. 1942 新加坡保衛戰（馬來亞叢林與柔佛海峽） */
    singapore: {
      id: "singapore",
      name: "星洲保衛戰",
      nameEn: "SINGAPORE · 東方直布羅陀的考驗",
      year: 1942,
      location: "馬來亞 · 柔佛海峽與新加坡島 (Singapore)",
      flagP: "🇬🇧🇦🇺", flagA: "🇯🇵",
      playerSide: "馬來亞司令部大英國協守軍",
      aiSide: "日本第25軍（山下奉文）",
      difficulty: 4,
      diffText: "★★★★☆ 難 —— 叢林與海峽防禦：日軍並非從正面大海進攻，而是穿越北面的紅樹林沼澤與柔佛海峽偷渡登陸！守住武吉知馬高地與市區兩座要塞，擊退日軍自行車閃擊部隊！",
      theme: "singapore",
      kind: "survive",
      cols: 9, rows: 8,
      terrain: [
        "f.f.l.f.f",
        "g.g.c.g.g",
        "~~~~c~~~~",
        "b.g...g.b",
        "..f.B.f..",
        ".f..l..f.",
        "..c.B.c..",
        "~~~~~~~~~",
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [
          P("hq", 6, 4),
          P("artillery", 6, 2), P("artillery", 6, 6),
          P("engineer", 4, 4), P("commando", 4, 2), P("commando", 4, 6),
          P("infantry", 3, 0), P("infantry", 3, 3), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 8),
          P("infantry", 5, 3), P("infantry", 5, 5),
          P("fighter", 6, 3), P("destroyer", 7, 1),
        ],
        ai: [
          P("hq", 0, 4),
          P("tank", 0, 3), P("tank", 0, 5),
          P("artillery", 0, 1), P("artillery", 0, 7),
          P("commando", 1, 1), P("commando", 1, 7),
          P("bomber", 0, 2), P("fighter", 0, 6),
          P("infantry", 1, 2), P("infantry", 1, 3), P("infantry", 1, 4), P("infantry", 1, 5), P("infantry", 1, 6),
        ],
      },
      zones: { bunkers: [[4, 4], [6, 4]] },
      track: [
        { label: "日軍戰車", side: "ai", types: ["tank"], total: 2, zeroGood: true },
        { label: "守軍要塞", side: "player", types: ["hq", "engineer", "artillery"], total: 4 },
      ],
      turnLimit: 18,
      briefing: "1942年2月，號稱「東方直布羅陀」的新加坡要塞面臨生死存亡。英國耗巨資修建的巨型海防炮大多面向南方大海，但山下奉文的第25軍卻騎著自行車穿過馬來亞叢林，從北面的柔佛海峽發起進攻。\n\n柔佛長堤是坦克過海的唯一通道！只要炸斷長堤通道、用火炮封鎖缺口，並防範日軍突擊隊從兩側紅樹林沼澤涉水偷渡，就能改寫歷史（日軍當時彈藥已見底）！",
      objectiveText: "撐過 18 個回合且武吉知馬高地 (B, E4格) 與市政廳司令部 (B, E2格) 均未失守；或摧毀日軍全部坦克；或將死日軍司令部。",
      loseText: "司令部被攻陷，或武吉知馬高地與司令部任一要塞在敵回合結束時被日軍佔領。",
      terrainNote: "柔佛海峽(~)橫亙中央，僅中央長堤(c, E6格)可供日軍坦克通行；兩岸紅樹林沼澤(g)與森林(f)可阻擋坦克，僅步兵與突擊隊能穿行。",
      forcesText: {
        player: "重型火炮×2 · 戰鬥工兵×1 · 突擊隊(澳軍)×2 · 步兵×6 · 戰機(水牛式)×1 · 驅逐艦×1 · 司令部",
        ai: "坦克(九七式)×3 · 重型火炮×2 · 突擊隊(近衛師團)×2 · 轟炸機×1 · 戰機×1 · 步兵×4 · 司令部",
      },
      aiEval(st) {
        let v = 0;
        for (const [br, bc] of [[4, 4], [6, 4]]) {
          const occ = st.board[br][bc];
          if (occ && occ.side === "ai") v += 80;
        }
        return v - st.playerTurns * 8;
      },
      history: "歷史上，1942年2月15日，帕西瓦爾中將在蓄水池被斷、防線遭突破後向山下奉文投降，8萬英澳印聯軍成為俘虜。但戰後史料揭露，當時日軍炮彈已幾乎耗盡，若英軍再堅持數日，山下奉文將被迫撤退。",
      resultText: {
        win: "柔佛長堤前的日軍攻勢因彈盡而瓦解！武吉知馬高地守住了，東方直布羅陀沒有陷落！",
        lose: "蓄水池與武吉知馬高地相繼失守……鎖死中央長堤，再守一次，將軍！",
      },
      endCheck(st) {
        const b1 = st.board[4][4];
        if (b1 && b1.side === "ai") return { result: "lose", reason: "武吉知馬高地蓄水池失守，全島水源斷絕！" };
        const tanks = piecesOf(st, "ai").filter(p => p.type === "tank").length;
        if (tanks === 0) return { result: "win", reason: "日軍渡海戰車聯隊被全數殲滅！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: "撐過 18 回合，山下奉文第25軍彈藥耗盡撤退！" };
        return null;
      },
    },

    /* 7. 1942 珊瑚海海戰（史上首次航母視距外對決） */
    coral: {
      id: "coral",
      name: "珊瑚海海戰",
      nameEn: "CORAL SEA · 航母時代的破曉",
      year: 1942,
      location: "南太平洋 · 珊瑚海與莫爾茲比港外海",
      flagP: "🇺🇸🇦🇺", flagA: "🇯🇵",
      playerSide: "美澳第17特混艦隊（列星頓、約克鎮號）",
      aiSide: "日本MO機動部隊（翔鶴、瑞鶴、祥鳳號）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 珊瑚礁海空戰：人類歷史上第一場雙方艦隊互不見面、純靠艦載機交鋒的海戰！在密佈珊瑚暗礁的海域獵殺日軍運兵船團與航母，阻止日軍登陸莫爾茲比港！",
      theme: "coral",
      kind: "hunt",
      cols: 10, rows: 8,
      terrain: [
        "~~r~~~~~~~",
        "~~~~~r~~~~",
        "~~s~~~~r~~",
        "~~~~r~~~~~",
        "~r~~~~~s~~",
        "~~~~r~~~~~",
        "~~~~~~~r~~",
        "cc~~~~~~~~",
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [
          P("flagship", 7, 5),
          P("carrier", 7, 7), P("carrier", 6, 8),
          P("cruiser", 6, 5), P("cruiser", 5, 7),
          P("destroyer", 5, 5), P("destroyer", 6, 6),
          P("fighter", 5, 6), P("fighter", 6, 7),
          P("bomber", 7, 6), P("bomber", 7, 8),
        ],
        ai: [
          P("flagship", 0, 8),
          P("carrier", 0, 6), P("carrier", 0, 7), P("carrier", 0, 2),
          P("transport", 0, 1), P("transport", 1, 1),
          P("cruiser", 1, 6), P("destroyer", 2, 1), P("destroyer", 2, 6), P("destroyer", 2, 8),
          P("fighter", 1, 5), P("fighter", 1, 7), P("fighter", 2, 2), P("fighter", 2, 4),
          P("bomber", 1, 4), P("bomber", 2, 7),
        ],
      },
      zones: {},
      track: [
        { label: "日軍航母", side: "ai", types: ["carrier"], total: 3, zeroGood: true },
        { label: "日軍登陸船團", side: "ai", types: ["transport"], total: 2, zeroGood: true },
      ],
      turnLimit: 26,
      briefing: "1942年5月，日軍派出MO登陸船團企圖攻佔新幾內亞的莫爾茲比港（左下角c格），威脅澳洲本土；五航戰的「翔鶴」、「瑞鶴」與輕航母「祥鳳」提供掩護。\n\n弗萊徹少將率「約克鎮號」與「列星頓號」趕赴珊瑚海攔截。海面上遍佈珊瑚暗礁(r)，大型航母與巡洋艦一旦踏入就會擱淺，但艦載機可自由飛越暗礁奇襲敵艦！",
      objectiveText: "三選一：(1) 擊沉日軍兩艘登陸運輸船（挫敗莫爾茲比港登陸）；(2) 擊沉或重創至少 2 艘日軍航空母艦；(3) 將死日軍機動部隊旗艦。",
      loseText: "美軍特混艦隊旗艦被擊沉，或日軍運輸船駛入左下角莫爾茲比港 (7,0 / 7,1)。",
      terrainNote: "珊瑚暗礁(r)會阻擋航空母艦、戰列艦與重巡洋艦（僅驅逐艦、潛艇、運輸船與飛機可通過）；沙洲(s)僅供飛機棲身。",
      forcesText: {
        player: "航母×2 (列星頓/約克鎮) · 重巡洋艦×2 · 驅逐艦×2 · 戰機×2 · 轟炸機×2 · 旗艦",
        ai: "航母×3 (翔鶴/瑞鶴/祥鳳) · 登陸運輸船×2 · 重巡洋艦×1 · 驅逐艦×2 · 戰機×2 · 轟炸機×2 · 旗艦",
      },
      aiEval(st) {
        let v = 0;
        for (const p of piecesOf(st, "ai")) {
          if (p.type === "transport") v += p.r * 18; // 運輸船南下莫爾茲比港
        }
        return v;
      },
      history: "1942年5月4-8日的珊瑚海海戰是史上首次航母對航母、雙方艦艇全程未見面的海戰。美軍擊沉「祥鳳號」並重創「翔鶴號」、使「瑞鶴號」損失大半飛機，迫使日軍放棄莫爾茲比港海路登陸，更讓五航戰缺席了一個月後的中途島海戰！",
      resultText: {
        win: "「刮平甲板！祥鳳號沉沒！」日軍登陸船團掉頭北逃，莫爾茲比港與澳洲轉危為安！",
        lose: "珊瑚海的煙柱遮蔽了天際……重新調度艦載機編隊，再次索敵！",
      },
      endCheck(st) {
        for (const [r, c] of [[7, 0], [7, 1]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai" && occ.type === "transport")
            return { result: "lose", reason: "日軍運輸船團成功登陸莫爾茲比港！" };
        }
        const trans = piecesOf(st, "ai").filter(p => p.type === "transport").length;
        if (trans === 0) return { result: "win", reason: "日軍MO登陸運輸船全數被擊沉，登陸作戰徹底挫敗！" };
        const cvs = piecesOf(st, "ai").filter(p => p.type === "carrier").length;
        if (cvs <= 1) return { result: "win", reason: "日軍機動部隊主力航母遭擊沉重創，被迫放棄作戰！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: "26 回合過去，日軍船團未能突破珊瑚海防線！" };
        return null;
      },
    },

    /* 8. 1941 托布魯克圍城戰（北非沙漠之鼠） */
    tobruk: {
      id: "tobruk",
      name: "托布魯克圍城戰",
      nameEn: "TOBRUK · 沙漠之鼠的反擊",
      year: 1941,
      location: "利比亞 · 托布魯克深水港 (Tobruk, Libya)",
      flagP: "🇦🇺🇬🇧", flagA: "🇩🇪",
      playerSide: "澳洲第9師「托布魯克之鼠」",
      aiSide: "德國非洲軍團（隆美爾）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 沙漠要塞反擊：隆美爾三面圍困托布魯克港，企圖奪取北非唯一的深水補給港。依託紅線雷區、反坦克戰壕與皇家海軍海上補給線，頂住沙漠之狐的猛攻！",
      theme: "tobruk",
      kind: "survive",
      cols: 9, rows: 8,
      terrain: [
        "~~~~~~~~~",
        "bb.cFc.bb",
        "d.t.B.t.d",
        "dx.d.d.xd",
        "ddddddddd",
        "d..d.d..d",
        "ddddddddd",
        "ddddddddd",
      ],
      playerDir: 1, aiDir: -1,
      promotion: true,
      pieces: {
        player: [
          P("hq", 1, 4),
          P("tank", 2, 3), P("td", 2, 5),
          P("artillery", 1, 2), P("artillery", 1, 6),
          P("engineer", 3, 2), P("engineer", 3, 6),
          P("infantry", 2, 1), P("infantry", 2, 4), P("infantry", 2, 7),
          P("destroyer", 0, 2), P("destroyer", 0, 6),
        ],
        ai: [
          P("hq", 7, 4),
          P("tank", 5, 2), P("tank", 5, 4), P("tank", 5, 6), P("td", 6, 4),
          P("artillery", 6, 1), P("artillery", 6, 7),
          P("bomber", 7, 2), P("fighter", 7, 6),
          P("infantry", 4, 1), P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 4, 7),
          P("commando", 5, 1), P("commando", 5, 7),
        ],
      },
      zones: { flags: [[1, 4]], bunkers: [[2, 4]] },
      track: [
        { label: "非洲軍團裝甲", side: "ai", types: ["tank", "td"], total: 4, zeroGood: true },
      ],
      turnLimit: 18,
      briefing: "1941年4月，隆美爾在昔蘭尼加發動閃擊，卻在托布魯克港前撞上了鐵板。澳洲第9師莫斯헤德少將利用義大利人留下的雙層反坦克壕、雷區與藏在地下的25磅野戰炮，採取「放德軍坦克進外圈、再用炮兵與反坦克炮夾擊德軍步兵」的戰術。\n\n柏林電台嘲笑守軍像「困在地洞裡的老鼠」，澳軍索性自豪地自稱「托布魯克之鼠」！",
      objectiveText: "堅守 18 個回合且港口司令部不失；或殲滅非洲軍團全部 4 輛坦克與驅逐戰車；或將死隆美爾指揮部。",
      loseText: "托布魯克港口司令部被攻陷。",
      terrainNote: "外圍有雷區(x)與戰壕(t)構成的「紅線防線」，可將德軍裝甲逼入中央死亡漏斗；北面地中海有皇家海軍驅逐艦巡弋，隨時以艦炮支援要塞。",
      forcesText: {
        player: "坦克×1 · 驅逐戰車×1 · 重型火炮×2 · 戰鬥工兵×2 · 步兵×3 · 驅逐艦×2 · 港口司令部",
        ai: "坦克×3 · 驅逐戰車(88炮)×1 · 重型火炮×2 · 轟炸機×1 · 戰機×1 · 突擊隊×2 · 步兵×4 · 司令部",
      },
      aiEval(st) {
        let v = 0;
        for (const p of piecesOf(st, "ai")) {
          if (PIECE_DEFS[p.type].domain === "land" && !PIECE_DEFS[p.type].isKing) v += (7 - p.r) * 9;
        }
        return v - st.playerTurns * 8;
      },
      history: "1941年4月至11月，澳洲第9師與英波聯軍在托布魯克堅守長達241天，頂住了隆美爾的多次猛攻，迫使德軍無法全力進攻埃及，直到英軍發動「十字軍行動」解圍。",
      resultText: {
        win: "「沙漠之鼠」咬碎了非洲軍團的矛頭！托布魯克港的燈塔依然照亮地中海！",
        lose: "防線被88毫米炮撕開……調整反坦克炮火網，再守一次！",
      },
      endCheck(st) {
        const armor = piecesOf(st, "ai").filter(p => p.type === "tank" || p.type === "td").length;
        if (armor === 0) return { result: "win", reason: "隆美爾的裝甲部隊在托布魯克防線前全軍覆沒！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: "堅守滿 18 回合，「十字軍行動」援軍抵達解圍！" };
        return null;
      },
    },

    /* 9. 1942 塞瓦斯托波爾圍城戰（黑海要塞與巨炮） */
    sevastopol: {
      id: "sevastopol",
      name: "塞瓦斯托波爾要塞",
      nameEn: "SEVASTOPOL · 黑海艦隊的最後壁壘",
      year: 1942,
      location: "蘇聯 · 克里米亞半島 (Sevastopol, Crimea)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇軍濱海集團軍與黑海艦隊",
      aiSide: "德軍第11集團軍（曼施坦因）",
      difficulty: 4,
      diffText: "★★★★☆ 難 —— 要塞攻防與摧毀巨炮：曼施坦因調來了「多拉」800毫米超重型鐵道炮與卡爾臼炮轟擊你的30號海岸炮台。用黑海艦隊艦炮、空軍與海軍步兵反擊，摧毀德軍重炮群或堅守20回合！",
      theme: "sevastopol",
      kind: "survive",
      cols: 9, rows: 8,
      terrain: [
        "..l.l.l..",
        ".m..c..m.",
        "m.f.l.f.m",
        ".t.x.x.t.",
        "t.B.c.B.t",
        "cc.uFu.cc",
        "bbbbbbbbb",
        "~~~~~~~~~",
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [
          P("hq", 5, 4),
          P("artillery", 4, 2), P("artillery", 4, 6),
          P("engineer", 3, 2), P("engineer", 3, 6),
          P("partisan", 2, 1), P("commando", 5, 2),
          P("infantry", 3, 4), P("infantry", 4, 1), P("infantry", 4, 4), P("infantry", 4, 7),
          P("cruiser", 7, 2), P("destroyer", 7, 6), P("sub", 7, 4),
        ],
        ai: [
          P("hq", 0, 4),
          P("artillery", 0, 2), P("artillery", 0, 6), P("artillery", 1, 4),
          P("tank", 1, 2), P("tank", 1, 6), P("td", 2, 4),
          P("bomber", 0, 1), P("fighter", 0, 7),
          P("infantry", 2, 2), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 6),
          P("engineer", 1, 3),
        ],
      },
      zones: { bunkers: [[4, 2], [4, 6]], flags: [[5, 4]] },
      track: [
        { label: "德軍攻城巨炮", side: "ai", types: ["artillery"], total: 3, zeroGood: true },
        { label: "要塞主炮台(B)", side: "player", types: ["artillery"], total: 2 },
      ],
      turnLimit: 20,
      briefing: "1942年6月，克里米亞半島西南端的塞瓦斯托波爾要塞迎來了史上最密集的攻城炮火。曼施坦因沿鐵路線架起了800毫米「古斯塔夫（多拉）巨炮」與600毫米卡爾臼炮，對準蘇軍的「馬克西姆·高爾基一號」30號雙聯裝海岸炮台(B)。\n\n黑海艦隊的巡洋艦在港灣外海以艦炮支援，游擊隊潛伏在北面山地——摧毀德軍鐵路上的3門攻城巨炮，或死守要塞滿20回合！",
      objectiveText: "三選一：(1) 摧毀德軍全部 3 門重型火炮（鐵道巨炮群）；(2) 撐過 20 個回合且要塞司令部不失；(3) 將死德軍第11集團軍司令部。",
      loseText: "塞瓦斯托波爾司令部被攻陷。",
      terrainNote: "北面鐵路(l)上部署了德軍巨炮；要塞外圍有山地(m)、雷區(x)與戰壕(t)；南面黑海(~)有你的巡洋艦與驅逐艦，可用艦炮遠程支援要塞防線。",
      forcesText: {
        player: "重型火炮(海岸炮台)×2 · 戰鬥工兵×2 · 游擊隊×1 · 突擊隊(黑海海軍步兵)×1 · 步兵×4 · 重巡洋艦×1 · 驅逐艦×1 · 潛艇×1 · 司令部",
        ai: "重型火炮(多拉/卡爾巨炮)×3 · 坦克×2 · 驅逐戰車×1 · 戰鬥工兵×1 · 轟炸機×1 · 戰機×1 · 步兵×4 · 司令部",
      },
      aiEval(st) {
        let v = 0;
        for (const [br, bc] of [[4, 2], [4, 6]]) {
          const occ = st.board[br][bc];
          if (occ && occ.side === "ai") v += 65;
        }
        return v - st.playerTurns * 8;
      },
      history: "塞瓦斯托波爾保衛戰持續了250天（1941.10-1942.7）。蘇軍30號炮台在打光所有實心穿甲彈後，甚至用訓練禮炮彈抵近射擊德軍步兵，直到炮塔被炸毀才陷落。",
      resultText: {
        win: "黑海艦隊與海軍步兵粉碎了鐵道巨炮陣地！塞瓦斯托波爾要塞的紅星依然閃耀！",
        lose: "30號炮台在巨型炮彈下沉默了……重整海岸防線，再戰一次！",
      },
      endCheck(st) {
        const guns = piecesOf(st, "ai").filter(p => p.type === "artillery").length;
        if (guns === 0) return { result: "win", reason: "德軍攻城鐵道巨炮群被全數摧毀！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: "堅守滿 20 回合，德軍第11集團軍攻勢力竭！" };
        return null;
      },
    },

    /* 10. 1943 塔拉瓦環礁戰役（血腥暗礁與兩棲強攻） */
    tarawa: {
      id: "tarawa",
      name: "塔拉瓦 · 血色暗礁",
      nameEn: "TARAWA · 76小時的珊瑚礁煉獄",
      year: 1943,
      location: "中太平洋 · 吉爾伯特群島貝蒂奧島 (Betio, Tarawa)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美軍陸戰二師與第五兩棲軍",
      aiSide: "日本海軍第3特別根據地隊（柴崎惠次）",
      difficulty: 4,
      diffText: "★★★★☆ 難 —— 珊瑚礁涉水強攻：退潮讓美軍登陸艇卡在寬闊的珊瑚暗礁外，陸戰隊員必須在齊胸深的海水中涉水500碼衝向日軍海堤碉堡！善用戰鬥工兵排雷破障與艦炮掩護，奪下全島三座主碉堡！",
      theme: "tarawa",
      kind: "zone",
      cols: 10, rows: 8,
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
      playerDir: -1, aiDir: 1,
      promotion: true,
      promoRows: { player: 1 },
      pieces: {
        player: [
          P("flagship", 7, 4),
          P("battleship", 7, 1), P("cruiser", 7, 8),
          P("destroyer", 6, 2), P("destroyer", 6, 7),
          P("fighter", 6, 3), P("bomber", 6, 6),
          P("engineer", 4, 3), P("engineer", 4, 6),
          P("commando", 4, 2), P("commando", 4, 7),
          P("infantry", 4, 1), P("infantry", 4, 4), P("infantry", 4, 5), P("infantry", 4, 8),
          P("tank", 3, 4),
        ],
        ai: [
          P("hq", 1, 4),
          P("artillery", 1, 2), P("artillery", 1, 7),
          P("tank", 2, 4),
          P("engineer", 2, 3), P("engineer", 2, 5),
          P("infantry", 1, 3), P("infantry", 1, 5), P("infantry", 2, 1), P("infantry", 2, 8),
          P("infantry", 3, 1), P("infantry", 3, 7),
        ],
      },
      zones: { bunkers: [[1, 2], [1, 5], [1, 8]], flags: [[2, 4]] },
      track: [
        { label: "日軍島嶼守軍", side: "ai", types: ["infantry", "engineer", "artillery", "tank"], total: 11, zeroGood: true },
      ],
      turnLimit: 26,
      briefing: "1943年11月20日，中太平洋反攻的第一戰在塔拉瓦環礁的貝蒂奧島打響。日軍司令柴崎惠次少將將這座不到2平方公里的珊瑚島修築成鐵桶，揚言「百萬美軍花百年也休想攻下塔拉瓦」。\n\n登陸當日適逢小潮，外圍珊瑚暗礁(r)水深不足，重型船隻擱淺。你的陸戰隊步兵與戰鬥工兵已經踏上珊瑚礁淺灘——在戰列艦與巡洋艦的艦炮掩護下越過海堤，奪取島上三座主碉堡(B)或中央機場(F)！",
      objectiveText: "三選一：(1) 同時佔領島上三座主碉堡 (B, 第2列)；(2) 攻佔島中央機場指揮所（將死日軍司令部）；(3) 殲滅全島日軍守軍。26 回合為限。",
      loseText: "兩棲旗艦被擊沉、登陸部隊全滅，或 26 回合內未能肅清環礁。",
      terrainNote: "第5列為珊瑚暗礁淺灘(r)：僅步兵、工兵、突擊隊、驅逐艦與飛機可進入，坦克與主力艦不可踏入暗礁；灘頭兩翼有雷區(x)，派戰鬥工兵開路！",
      forcesText: {
        player: "戰鬥工兵×2 · 突擊隊×2 · 步兵×4 · 坦克(謝爾曼)×1 · 戰列艦×1 · 重巡洋艦×1 · 驅逐艦×2 · 戰機×1 · 轟炸機×1 · 旗艦",
        ai: "重型火炮(8吋岸防炮)×2 · 坦克(九五式)×1 · 戰鬥工兵×2 · 步兵(海軍陸戰隊)×6 · 司令部",
      },
      aiEval(st) {
        let v = 0;
        for (const [br, bc] of st.battle.zones.bunkers) {
          const occ = st.board[br][bc];
          if (occ && occ.side === "player") v -= 75;
        }
        return v;
      },
      history: "塔拉瓦戰役僅持續76小時，美軍傷亡超過3,000人，日軍及朝鮮勞工4,690人中僅17名日軍生還。慘痛的珊瑚礁涉水教訓促使美軍大力擴編兩棲履帶登陸車（LVT）與水下爆破大隊（海豹部隊前身）。",
      resultText: {
        win: "紅灘的海堤被攻破，三座維克斯岸防炮碉堡全數插上星條旗！中太平洋的大門打開了！",
        lose: "珊瑚礁淺灘上的潮水被染紅了……先用艦炮與戰機拔除岸炮，再登陸一次！",
      },
      endCheck(st) {
        const bk = st.battle.zones.bunkers;
        if (bk.every(([r, c]) => st.board[r][c] && st.board[r][c].side === "player"))
          return { result: "win", reason: "貝蒂奧島三座主碉堡全部被美軍陸戰隊攻克！" };
        const aiAlive = piecesOf(st, "ai").filter(p => !PIECE_DEFS[p.type].isKing).length;
        if (aiAlive === 0) return { result: "win", reason: "環礁日軍守備隊被全數殲滅！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "26 回合已過，灘頭攻勢受阻。" };
        return null;
      },
    },

    /* 11. 1944 卡西諾山戰役（古斯塔夫防線修道院攻堅） */
    cassino: {
      id: "cassino",
      name: "卡西諾山攻堅戰",
      nameEn: "MONTE CASSINO · 敲開羅馬之門",
      year: 1944,
      location: "義大利 · 古斯塔夫防線卡西諾山",
      flagP: "🇵🇱🇬🇧", flagA: "🇩🇪",
      playerSide: "盟軍第5/第8集團軍與波蘭第2軍",
      aiSide: "德軍第1傘兵師（綠色魔鬼）",
      difficulty: 5,
      diffText: "★★★★★ 極難 —— 山地修道院仰攻：拉皮多河、雷區、斷崖與千年修道院廢墟構成了歐洲最堅固的「古斯塔夫防線」，守軍更是德軍最精銳的第1傘兵師。用工兵排雷、火炮壓制，讓波蘭軍團把旗幟插上修道院山頂！",
      theme: "cassino",
      kind: "zone",
      cols: 9, rows: 8,
      terrain: [
        "mm..F..mm",
        "mmmuBummm",
        "mm.t.t.mm",
        "m.x...x.m",
        "~~~c~c~~~",
        "..f...f..",
        ".l..c..l.",
        ".........",
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [
          P("hq", 7, 4),
          P("tank", 6, 3), P("td", 6, 5),
          P("artillery", 7, 2), P("artillery", 7, 6),
          P("engineer", 5, 3), P("engineer", 5, 5),
          P("commando", 5, 1), P("commando", 5, 7), P("partisan", 6, 1),
          P("bomber", 7, 1), P("fighter", 7, 7),
          P("infantry", 5, 2), P("infantry", 5, 4), P("infantry", 5, 6), P("infantry", 6, 4),
        ],
        ai: [
          P("hq", 0, 4),
          P("artillery", 0, 2), P("artillery", 0, 6),
          P("td", 2, 4),
          P("commando", 1, 3), P("commando", 1, 4), P("commando", 1, 5), P("commando", 2, 2), P("commando", 2, 6),
          P("infantry", 3, 3), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 4, 3), P("infantry", 4, 5),
        ],
      },
      zones: { flags: [[0, 4]], bunkers: [[1, 4]] },
      track: [
        { label: "德軍第1傘兵師", side: "ai", types: ["commando", "infantry", "td", "artillery"], total: 13 },
      ],
      turnLimit: 32,
      briefing: "1944年春天，通往羅馬的6號公路被海拔516米的卡西諾山死死卡住。盟軍投下上千噸炸彈將山頂的百年修道院炸成廢墟，卻反而為德軍第1傘兵師提供了完美的瓦礫掩體。\n\n美、英、印、紐西蘭部隊先後三次仰攻受挫。5月，安德斯將軍的波蘭第2軍接下最後一擊——渡過拉皮多河(~)，穿過山腰雷區與戰壕，把紅白旗插上卡西諾修道院之巔！",
      objectiveText: "在你的回合結束時，盟軍單位站上山頂修道院據點 (F, E8格) 或同時控制山腰主堡 (B, E7格) 與山頂；或將死德軍司令部。32 回合為限。",
      loseText: "盟軍司令部被攻陷，或 32 回合內未能攻克山頂。",
      terrainNote: "卡西諾山全為山地(m)、廢墟(u)與戰壕(t)，坦克與驅逐戰車過河後只能在山腳平原與橋頭支援，奪取山頂必須依靠步兵、戰鬥工兵、突擊隊與游擊隊！",
      forcesText: {
        player: "坦克×1 · 驅逐戰車×1 · 重型火炮×2 · 戰鬥工兵×2 · 突擊隊(波蘭/廓爾喀)×2 · 游擊隊×1 · 步兵×4 · 轟炸機×1 · 戰機×1 · 司令部",
        ai: "驅逐戰車×1 · 重型火炮×2 · 突擊隊(第1傘兵師)×5 · 步兵×5 · 修道院司令部",
      },
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[0, 4], [1, 4]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "player") v -= 95;
        }
        return v;
      },
      history: "卡西諾山四次戰役歷時四個月（1944.1-5），盟軍傷亡5.5萬人。5月18日清晨，波蘭第2軍終於攻上修道院廢墟，號手吹響了克拉科夫聖母瑪利亞號角曲，6月4日盟軍解放羅馬。陣亡波軍墓碑上刻著：「我們把靈魂交給上帝，把身體留給義大利的土地，把心留給波蘭。」",
      resultText: {
        win: "克拉科夫的號角聲在卡西諾山頂修道院廢墟上響起！古斯塔夫防線崩潰，通往羅馬的大門敞開了！",
        lose: "拉皮多河谷瀰漫著硝煙……用火炮與空軍先清理山腰傘兵，再仰攻一次！",
      },
      endCheck(st) {
        const top = st.board[0][4], mid = st.board[1][4];
        if (top && top.side === "player") return { result: "win", reason: "盟軍成功登頂卡西諾修道院，紅白旗飄揚在山頂！" };
        if (mid && mid.side === "player" && piecesOf(st, "ai").filter(p => p.type === "commando").length === 0)
          return { result: "win", reason: "德軍第1傘兵師主力被殲，修道院防線瓦解！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "32 回合已過，古斯塔夫防線仍未突破。" };
        return null;
      },
    },

    /* 12. 1944 英帕爾—科希馬戰役（印緬叢林與網球場血戰） */
    imphal: {
      id: "imphal",
      name: "英帕爾 · 科希馬叢林戰",
      nameEn: "IMPHAL & KOHIMA · 總督網球場上的決戰",
      year: 1944,
      location: "英屬印度東北部 · 阿薩姆叢林 (Imphal, India)",
      flagP: "🇬🇧🇮🇳", flagA: "🇯🇵",
      playerSide: "英印第14集團軍（斯利姆將軍）",
      aiSide: "日本第15軍（牟田口廉也「烏號作戰」）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 雨季叢林包圍與反包圍：日軍穿過印緬邊境的原始叢林與雨季沼澤，三面圍攻英帕爾與科希馬。守住兩處空投補給基地，切斷日軍補給線，轉守為攻！",
      theme: "imphal",
      kind: "zone",
      cols: 9, rows: 8,
      terrain: [
        "ff.m.m.ff",
        "f.g.l.g.f",
        ".g.f.f.g.",
        "f.cFc.f.f",
        "g..l.l..g",
        "f.f.cFc.f",
        ".g.f.f.g.",
        "ff..l..ff",
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [
          P("hq", 5, 4),
          P("tank", 5, 3), P("artillery", 5, 5),
          P("commando", 3, 2), P("partisan", 4, 6),
          P("engineer", 3, 3),
          P("fighter", 6, 4), P("bomber", 7, 4),
          P("infantry", 3, 1), P("infantry", 4, 2), P("infantry", 4, 4), P("infantry", 6, 3), P("infantry", 6, 5),
        ],
        ai: [
          P("hq", 0, 4),
          P("artillery", 1, 4),
          P("commando", 1, 2), P("commando", 1, 6), P("partisan", 2, 1), P("partisan", 2, 7),
          P("fighter", 0, 2),
          P("infantry", 2, 2), P("infantry", 2, 3), P("infantry", 2, 4), P("infantry", 2, 5), P("infantry", 2, 6),
          P("infantry", 3, 7), P("infantry", 4, 7),
        ],
      },
      zones: { flags: [[3, 2], [5, 4]] },
      track: [
        { label: "日軍第15軍", side: "ai", types: ["infantry", "commando", "partisan", "artillery"], total: 12, zeroGood: true },
      ],
      turnLimit: 20,
      briefing: "1944年3月，日軍第15軍司令牟田口廉也發動「烏號作戰」，率10萬日軍翻越那加山脈與原始叢林進攻印度東北部的英帕爾與科希馬，企圖靠繳獲「丘吉爾物資」維持補給。\n\n然而斯利姆將軍命令部隊絕不後退，全靠皇家空軍C-47運輸機空投補給死守盆地！在科希馬，雙方甚至隔著副專員官邸的一座網球場展開近距離白刃戰。守住兩處基地(F)，讓缺糧少彈的日軍在雨季叢林中崩潰！",
      objectiveText: "撐過 20 個回合且科希馬 (F, C5格) 與英帕爾 (F, E3格) 兩座基地在結束時仍在盟軍手中；或殲滅日軍半數以上地面部隊（剩餘≤4）；或將死日軍司令部。",
      loseText: "英帕爾司令部被攻陷，或日軍同時奪佔科希馬與英帕爾。",
      terrainNote: "全境為熱帶叢林(f)、雨季沼澤(g)與山地(m)，僅中央公路/鐵路走廊(l)與城鎮(c)可供坦克與重炮機動；游擊隊(欽迪特遠程滲透部隊)可在叢林與沼澤間跳躍奇襲。",
      forcesText: {
        player: "坦克(李將軍式)×1 · 重型火炮×1 · 突擊隊(廓爾喀)×1 · 游擊隊(欽迪特部隊)×1 · 戰鬥工兵×1 · 步兵×5 · 戰機×1 · 轟炸機×1 · 司令部",
        ai: "重型火炮×1 · 突擊隊×2 · 游擊隊(叢林滲透隊)×2 · 步兵×7 · 戰機×1 · 司令部",
      },
      aiEval(st) {
        let v = 0;
        for (const [fr, fc] of [[3, 2], [5, 4]]) {
          const occ = st.board[fr][fc];
          if (occ && occ.side === "ai") v += 70;
        }
        return v - st.playerTurns * 7;
      },
      history: "英帕爾—科希馬戰役（1944.3-7）是日本陸軍史上最慘重的敗仗：參戰約10萬日軍中超過5.5萬人傷亡（其中大半死於飢餓與熱帶疾病），被稱為「白骨街道」。此役徹底扭轉了印緬戰場局勢。",
      resultText: {
        win: "第33軍打通了科希馬至英帕爾的公路！雨季降臨，斷糧的日軍第15軍全線崩潰潰退！",
        lose: "空投場被日軍滲透部隊切斷……守住公路與城鎮據點，再戰一次！",
      },
      endCheck(st) {
        const f1 = st.board[3][2], f2 = st.board[5][4];
        if (f1 && f1.side === "ai" && f2 && f2.side === "ai")
          return { result: "lose", reason: "科希馬與英帕爾兩處基地同時失守！" };
        const aiLand = piecesOf(st, "ai").filter(p => PIECE_DEFS[p.type].domain === "land" && !PIECE_DEFS[p.type].isKing).length;
        if (aiLand <= 3) return { result: "win", reason: "日軍第15軍主力在叢林中折損殆盡，全面潰退！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: "堅守滿 20 回合，日軍補給徹底斷絕、不戰自潰！" };
        return null;
      },
    },

    /* 13. 1944 雷伊泰灣海戰（史上最大海戰 · 薩馬島絕境反擊） */
    leyte: {
      id: "leyte",
      name: "雷伊泰灣海戰",
      nameEn: "LEYTE GULF · 薩馬島的小大衛戰歌利亞",
      year: 1944,
      location: "菲律賓 · 雷伊泰灣與薩馬島外海",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美軍第七艦隊「塔菲3號」與第38特混艦隊",
      aiSide: "日本聯合艦隊栗田主力與神風特攻隊",
      difficulty: 4,
      diffText: "★★★★☆ 難 —— 史上最大海戰：栗田健男率大和號、武藏號等主力艦隊穿過聖貝納迪諾海峽，迎頭撞上你的護航航母與麥克阿瑟的登陸船團！更首次出現「神風特攻機」！保護登陸船團，用艦載機與驅逐艦上演以小博大的奇蹟！",
      theme: "leyte",
      kind: "survive",
      cols: 10, rows: 8,
      terrain: [
        "cc~~~~~~~~",
        "b~~~s~~~~~",
        "~~~~~~~r~~",
        "~~r~~~~~~~",
        "c~~~~s~~~~",
        "b~~~~~~~r~",
        "cb~~~~~~~~",
        "cc~~r~~~~~",
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [
          P("flagship", 6, 2),
          P("transport", 5, 1), P("transport", 5, 2), P("transport", 7, 2),
          P("carrier", 5, 4), P("carrier", 7, 5),
          P("battleship", 7, 7), P("cruiser", 6, 6),
          P("destroyer", 4, 3), P("destroyer", 4, 4), P("destroyer", 5, 6),
          P("sub", 2, 4),
          P("fighter", 5, 3), P("fighter", 6, 4), P("bomber", 6, 5),
        ],
        ai: [
          P("flagship", 0, 7),
          P("battleship", 1, 5), P("battleship", 1, 7),
          P("cruiser", 2, 5), P("cruiser", 2, 6), P("cruiser", 2, 8),
          P("destroyer", 3, 5), P("destroyer", 3, 7),
          P("kamikaze", 1, 3), P("kamikaze", 2, 9),
          P("fighter", 0, 8), P("bomber", 1, 9),
        ],
      },
      zones: {},
      track: [
        { label: "美軍登陸船團", side: "player", types: ["transport"], total: 3 },
        { label: "日軍戰列艦/重巡", side: "ai", types: ["battleship", "cruiser"], total: 5, zeroGood: true },
        { label: "神風特攻機", side: "ai", types: ["kamikaze"], total: 2, zeroGood: true },
      ],
      turnLimit: 18,
      briefing: "1944年10月25日，人類歷史上規模最大的海戰——雷伊泰灣海戰進入高潮。哈爾西上將的主力被誘敵艦隊引向北方，日本栗田艦隊（大和號與長門號戰列艦、多艘重巡洋艦）突然出現在薩馬島外海，距離左下角雷伊泰灣的麥克阿瑟登陸船團僅一步之遙！\n\n擋在巨艦面前的，只有克利夫頓·斯普拉格少將的「塔菲3號」護航航母與幾艘2,000噸級驅逐艦（約翰斯頓號等），天空中更首次出現了「神風特別攻擊隊」！保護登陸船團，並用勇氣與魚雷擊退栗田艦隊！",
      objectiveText: "撐過 18 個回合且至少 1 艘登陸運輸船倖存；或擊沉日軍全部戰列艦與重巡洋艦；或將死栗田旗艦。",
      loseText: "第七艦隊旗艦被擊沉，或 3 艘登陸運輸船全數被毀。",
      terrainNote: "西側是菲律賓薩馬島與雷伊泰島海岸(c/b)；海域中散佈沙洲(s)與暗礁(r)，大型戰列艦、重巡洋艦與航母不可踏入暗礁；提防日軍「特攻戰機」（走法如國際象棋的后，直線斜線高速突襲）！",
      forcesText: {
        player: "登陸運輸船×3 · 航母×2 · 戰列艦×1 · 重巡洋艦×1 · 驅逐艦(約翰斯頓號等)×3 · 潛艇×1 · 戰機×2 · 轟炸機×1 · 旗艦",
        ai: "戰列艦(大和/長門)×2 · 重巡洋艦×3 · 驅逐艦×2 · 特攻戰機(神風)×2 · 戰機×1 · 轟炸機×1 · 旗艦",
      },
      aiEval(st) {
        let v = 0;
        const ts = piecesOf(st, "player").filter(p => p.type === "transport");
        for (const p of piecesOf(st, "ai")) {
          for (const t of ts) {
            v += Math.max(0, 12 - Math.abs(p.r - t.r) - Math.abs(p.c - t.c)) * 5;
          }
        }
        return v - st.playerTurns * 9;
      },
      history: "薩馬島海戰中，美軍「約翰斯頓號」、「霍爾號」等驅逐艦與護航航母艦載機向數倍於己的栗田主力艦隊發起自殺式魚雷衝鋒，重創多艘日軍重巡洋艦。栗田誤判自己遭遇了美軍主力艦隊，在距離雷伊泰灣僅兩小時航程處下令掉頭撤退。大日本帝國海軍自此名存實亡。",
      resultText: {
        win: "「他媽的，男孩們，他們居然掉頭撤退了！」塔菲3號與第七艦隊守住了雷伊泰灣灘頭！",
        lose: "栗田艦隊衝進了雷伊泰灣……用驅逐艦與艦載機卡住海峽航道，再戰一次！",
      },
      endCheck(st) {
        const ts = piecesOf(st, "player").filter(p => p.type === "transport").length;
        if (ts === 0) return { result: "lose", reason: "雷伊泰灣登陸運輸船全數被擊沉，登陸部隊補給斷絕！" };
        const heavy = piecesOf(st, "ai").filter(p => p.type === "battleship" || p.type === "cruiser").length;
        if (heavy === 0) return { result: "win", reason: "栗田艦隊的主力戰列艦與重巡洋艦全數被擊沉！" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "win", reason: `撐過 18 回合，栗田艦隊喪失戰意掉頭北撤（${ts} 艘運輸船完好）！` };
        return null;
      },
    },

    /* 14. 1944 突出部之役（巴斯托涅雪地堅守與巴頓解圍） */
    bulge: {
      id: "bulge",
      name: "突出部之役 · 巴斯托涅",
      nameEn: "BATTLE OF THE BULGE · 「Nuts!」",
      year: 1944,
      location: "比利時 · 阿登森林巴斯托涅 (Bastogne, Belgium)",
      flagP: "🇺🇸", flagA: "🇩🇪",
      playerSide: "美軍第101空降師與巴頓第4裝甲師",
      aiSide: "德軍第5裝甲集團軍",
      difficulty: 4,
      diffText: "★★★★☆ 難 —— 雪林孤城與裝甲解圍：德軍虎王坦克與獵豹驅逐戰車在阿登暴風雪中重重包圍了公路樞紐巴斯托涅。死守城中心的101空降師據點，同時指揮南面巴頓將軍的裝甲縱隊北上解圍！",
      theme: "bulge",
      kind: "zone",
      cols: 10, rows: 8,
      terrain: [
        "fw.w.l.w.f",
        "w.f.w.w.fw",
        "wf.t.c.t.f",
        "w.t.cFc.tw",
        "fw.t.c.t.f",
        "w.f.w.w.fw",
        "fw.w.l.w.f",
        "..l..c..l.",
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [
          P("hq", 3, 4),
          P("commando", 2, 4), P("commando", 3, 3), P("commando", 3, 5), P("commando", 4, 4),
          P("engineer", 3, 2), P("artillery", 4, 5),
          P("tank", 7, 2), P("tank", 7, 4), P("td", 7, 7),
          P("fighter", 7, 0), P("bomber", 7, 9),
          P("infantry", 2, 3), P("infantry", 4, 3), P("infantry", 6, 4),
        ],
        ai: [
          P("hq", 0, 6),
          P("tank", 0, 4), P("tank", 1, 1), P("tank", 1, 7),
          P("td", 1, 4), P("td", 5, 7),
          P("artillery", 0, 2), P("artillery", 0, 8),
          P("infantry", 1, 3), P("infantry", 1, 5), P("infantry", 2, 1), P("infantry", 2, 8),
          P("infantry", 5, 1), P("infantry", 5, 4),
          P("commando", 4, 8),
        ],
      },
      zones: { flags: [[3, 4]] },
      track: [
        { label: "德軍重裝甲", side: "ai", types: ["tank", "td"], total: 5, zeroGood: true },
        { label: "101空降師與解圍軍", side: "player", types: ["commando", "tank", "td"], total: 7 },
      ],
      turnLimit: 22,
      briefing: "1944年12月，希特勒在西線賭上最後的裝甲預備隊，趁大霧與暴風雪從阿登森林發動奇襲。七條公路交匯的小鎮巴斯托涅(F)被德軍團團包圍，鎮內是美軍第101空降師。\n\n德軍派使者勸降，代理師長麥考利夫准將只回了一個字：「Nuts!（見鬼去吧！）」\n\n現在，天氣放晴了，P-47戰鬥轟炸機重返天空，南面（底部）巴頓將軍的第3集團軍正全速北上解圍！守住巴斯托涅，里應外合擊碎德軍裝甲！",
      objectiveText: "三選一：(1) 堅守 22 回合且巴斯托涅中央據點 (F) 由美軍控制；(2) 摧毀德軍全部 5 輛坦克與驅逐戰車；(3) 將死德軍第5裝甲集團軍司令部。",
      loseText: "101空降師巴斯托涅司令部被攻陷。",
      terrainNote: "巴斯托涅四周環繞著傘兵挖掘的環形戰壕(t)與雪地森林(f)，德軍坦克與獵豹驅逐戰車無法踏入戰壕與森林，只能從南北公路缺口強攻！用南面巴頓的坦克沿公路(l)北上夾擊！",
      forcesText: {
        player: "突擊隊(101空降師)×4 · 戰鬥工兵×1 · 重型火炮×1 · 坦克(巴頓解圍軍)×2 · 驅逐戰車(地獄貓)×1 · 步兵×3 · 戰機×1 · 轟炸機×1 · 司令部",
        ai: "坦克(虎王/豹式)×3 · 驅逐戰車(獵豹)×2 · 重型火炮×2 · 突擊隊×1 · 步兵×6 · 司令部",
      },
      aiEval(st) {
        let v = 0;
        const hq = piecesOf(st, "player").find(p => PIECE_DEFS[p.type].isKing);
        if (hq) for (const p of piecesOf(st, "ai")) {
          if (!PIECE_DEFS[p.type].isKing) v += Math.max(0, 10 - Math.abs(p.r - hq.r) - Math.abs(p.c - hq.c)) * 6;
        }
        return v - st.playerTurns * 7;
      },
      history: "1944年12月20日至26日，101空降師在零下嚴寒中頂住了德軍數個師的圍攻。12月26日下午，巴頓麾下第4裝甲師艾布拉姆斯中校的「眼鏡蛇王號」謝爾曼坦克衝破包圍圈駛入巴斯托涅。突出部之役耗盡了德軍最後的機動預備隊。",
      resultText: {
        win: "第4裝甲師的謝爾曼坦克衝進了巴斯托涅街頭！「Nuts!」成為二戰最響亮的回答！",
        lose: "巴斯托涅的環形防線被突破了……守住戰壕缺口並讓南面裝甲北上，再戰一次！",
      },
      endCheck(st) {
        const armor = piecesOf(st, "ai").filter(p => p.type === "tank" || p.type === "td").length;
        if (armor === 0) return { result: "win", reason: "德軍阿登裝甲矛頭被全數摧毀！" };
        if (st.playerTurns >= st.battle.turnLimit && st.board[3][4] && st.board[3][4].side === "player")
          return { result: "win", reason: "堅守滿 22 回合，巴頓第三集團軍全面打通巴斯托涅走廊！" };
        return null;
      },
    },

    /* 15. 1945 沖繩島戰役（鋼鐵暴風 · 菊水特攻與首里城） */
    okinawa: {
      id: "okinawa",
      name: "沖繩島 · 鋼鐵暴風",
      nameEn: "OKINAWA · Typhoon of Steel",
      year: 1945,
      location: "琉球群島 · 沖繩本島首里防線 (Okinawa)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美軍第十集團軍與第五艦隊",
      aiSide: "日本第32軍（牛島滿）與菊水特攻隊",
      difficulty: 5,
      diffText: "★★★★★ 極難 —— 太平洋終局之戰：海面上是日軍「大和號」水上特攻與漫天「菊水神風特攻機」，島上是首里城外圍層層疊疊的坑道、雷區與重炮陣地。守住外海艦隊旗艦，同時攻克首里城與兩翼高地碉堡！",
      theme: "okinawa",
      kind: "zone",
      cols: 10, rows: 8,
      terrain: [
        "~~~~~~~~~~",
        "~~m.cFc.m~",
        "~~B.t.t.B~",
        "~~x.u.u.x~",
        "~~..f.f..~",
        "~~bbbbbbb~",
        "~~~~~~~~~~",
        "~~~~~~~~~~",
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      promoRows: { player: 1 },
      pieces: {
        player: [
          P("flagship", 7, 4),
          P("battleship", 7, 1), P("carrier", 7, 8), P("cruiser", 6, 0),
          P("destroyer", 6, 3), P("destroyer", 6, 7),
          P("fighter", 6, 2), P("fighter", 6, 6), P("bomber", 6, 5),
          P("tank", 4, 3), P("td", 4, 5),
          P("engineer", 4, 2), P("engineer", 4, 7),
          P("commando", 5, 3), P("commando", 5, 6),
          P("infantry", 5, 2), P("infantry", 5, 4), P("infantry", 5, 5), P("infantry", 5, 7),
        ],
        ai: [
          P("hq", 1, 4),
          P("battleship", 0, 1),
          P("kamikaze", 0, 0), P("kamikaze", 0, 5), P("kamikaze", 0, 9),
          P("artillery", 1, 3), P("artillery", 1, 6),
          P("td", 2, 5),
          P("engineer", 2, 2), P("engineer", 2, 6),
          P("infantry", 2, 3), P("infantry", 2, 4), P("infantry", 3, 3), P("infantry", 3, 5),
        ],
      },
      zones: { flags: [[1, 4]], bunkers: [[2, 2], [2, 6]] },
      track: [
        { label: "菊水特攻與大和號", side: "ai", types: ["kamikaze", "battleship"], total: 4, zeroGood: true },
        { label: "首里防線守軍", side: "ai", types: ["artillery", "td", "engineer", "infantry"], total: 9 },
      ],
      turnLimit: 32,
      briefing: "1945年4月1日，太平洋戰爭規模最大、最慘烈的兩棲戰役在沖繩島打響——日軍稱之為「鐵雨」，美軍稱之為「鋼鐵暴風」。\n\n海面上，日軍發動十次「菊水特攻」，近兩千架神風特攻機與戰列艦「大和號」撲向美軍第五艦隊；島嶼南部，牛島滿中將依託嘉數高地、砂糖山（兩翼碉堡 B）與首里城司令部(F)展開寸土必爭的坑道消耗戰。\n\n用防空戰機與艦炮攔截神風特攻機，派戰鬥工兵掃除兩翼雷區，攻佔首里城！",
      objectiveText: "在你的回合結束時，美軍佔領首里城據點 (F, E7格) 或同時攻佔兩翼高地主碉堡 (B, C6與G6格)；或將死日軍第32軍司令部。32 回合為限。",
      loseText: "第五艦隊旗艦被神風特攻或大和號擊沉、島上陸軍全滅，或 32 回合內未能攻克首里防線。",
      terrainNote: "首里防線兩翼佈有雷區(x)，僅戰鬥工兵與游擊隊可排雷通過；中央有廢墟(u)與戰壕(t)阻擋坦克；務必優先用戰機與艦炮擊落天上的3架「特攻戰機」與左上角的「大和號」戰列艦！",
      forcesText: {
        player: "坦克×1 · 驅逐戰車(火焰車)×1 · 戰鬥工兵×2 · 突擊隊×2 · 步兵×4 · 戰列艦×1 · 航母×1 · 重巡洋艦×1 · 驅逐艦×2 · 戰機×2 · 轟炸機×1 · 旗艦",
        ai: "戰列艦(大和號)×1 · 特攻戰機(菊水神風)×3 · 重型火炮×2 · 驅逐戰車×1 · 戰鬥工兵×2 · 步兵×4 · 首里城司令部",
      },
      aiEval(st) {
        let v = 0;
        const fh = piecesOf(st, "player").find(p => PIECE_DEFS[p.type].isKing);
        for (const p of piecesOf(st, "ai")) {
          if (p.type === "kamikaze" && fh) {
            v += Math.max(0, 12 - Math.abs(p.r - fh.r) - Math.abs(p.c - fh.c)) * 7; // 神風撲向美軍旗艦
          }
        }
        for (const [r, c] of [[1, 4], [2, 2], [2, 6]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "player") v -= 85;
        }
        return v;
      },
      history: "沖繩島戰役（1945.4.1-6.22）歷時82天。日軍出動約1,900架神風特攻機擊沉美艦36艘、擊傷368艘；「大和號」在4月7日的坊之岬海戰中被美軍艦載機擊沉。美軍傷亡超過7.5萬人（含第10集團軍司令巴克納中將陣亡），日軍亡約11萬人，沖繩平民死亡逾10萬人。",
      resultText: {
        win: "首里城升起星條旗，海空特攻被徹底粉碎！鋼鐵暴風停歇，太平洋的終局已經到來！",
        lose: "菊水特攻與首里坑道阻住了攻勢……先攔截神風機並用工兵破開兩翼，再進攻一次！",
      },
      endCheck(st) {
        const shuri = st.board[1][4];
        if (shuri && shuri.side === "player") return { result: "win", reason: "美軍成功攻佔首里城核心陣地！" };
        const b1 = st.board[2][2], b2 = st.board[2][6];
        if (b1 && b1.side === "player" && b2 && b2.side === "player")
          return { result: "win", reason: "首里防線兩翼高地主碉堡全部攻克，防線崩潰！" };
        const land = piecesOf(st, "player").filter(p => PIECE_DEFS[p.type].domain === "land").length;
        if (land === 0) return { result: "lose", reason: "登島地面部隊全軍覆沒。" };
        if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "32 回合已過，首里坑道防線仍未突破。" };
        return null;
      },
    },
    hk_shamchun: {
      id: "hk_shamchun",
      name: "香港保衛戰 · 深圳河前哨",
      nameEn: "HONG KONG · Sham Chun River & Lo Wu Bridge",
      year: 1941,
      location: "香港 · 新界深圳河與羅湖橋 (Sham Chun River, Hong Kong)",
      flagP: "🇭🇰", flagA: "🇯🇵",
      playerSide: "駐港英軍 · 第2/14旁遮普營與皇家工兵",
      aiSide: "日本第23軍 · 第38師團先遣隊",
      difficulty: 2,
      diffText: "★★☆☆☆ 入門 —— 破橋遲滯戰：日軍第38師團於1941年12月8日清晨渡過深圳河。指揮皇家工兵與旁遮普步兵利用雷區、鐵路與河道遲滯日軍南下，掩護前哨部隊撤往大埔與醉酒灣防線！",
      theme: "singapore",
      kind: "survive",
      cols: 10, rows: 8,
      terrain: [
        "c..l..c...",
        "...l..h...",
        "~~~b~~~~b~",
        "..xlx..x..",
        ".f.l.h..f.",
        "m..l..t..m",
        ".h.B..h...",
        "...l..c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 3), P("engineer", 3, 3), P("engineer", 3, 7), P("mortar", 5, 6), P("artillery", 6, 4), P("commando", 4, 5), P("infantry", 4, 1), P("infantry", 4, 3), P("infantry", 5, 2), P("infantry", 5, 8)],
        ai: [P("hq", 0, 3), P("tank", 1, 3), P("tank", 1, 7), P("artillery", 0, 1), P("artillery", 0, 8), P("fighter", 0, 5), P("engineer", 1, 2), P("engineer", 1, 8), P("infantry", 1, 0), P("infantry", 1, 4), P("infantry", 1, 5), P("infantry", 1, 9)],
      },
      zones: {"flags": [[6, 3]]},
      track: [{"label": "日軍渡河裝甲/工兵", "side": "ai", "types": ["tank", "engineer"], "total": 4, "zeroGood": true}, {"label": "英軍前哨部隊", "side": "player", "types": ["engineer", "infantry", "commando", "mortar"], "total": 8}],
      turnLimit: 14,
      briefing: "1941年12月8日清晨，日軍第38師團在轟炸啟德機場的同時，從深圳河北岸向羅湖鐵路橋與落馬洲發起進攻。\n\n駐港英軍大陸旅第2/14旁遮普營與皇家工兵奉命炸毀深圳河橋樑，利用九廣鐵路(l)沿線雷區(x)、粉嶺村屋(h)與山地遲滯日軍推進。守住大埔公路要塞(B) 14 回合，或全殲日軍渡河戰車與工兵！",
      objectiveText: "守住大埔前哨要塞(D2)與司令部 14 回合；或消滅日軍全部坦克與工兵；或將死日軍指揮部。",
      loseText: "前哨司令部或大埔要塞(D2)被日軍攻佔。",
      terrainNote: "城市房屋(h)與戰壕(t)禁止敵方戰車進入；皇家工兵(engineer)可自由進出雷區(x)；迫擊炮(mortar)可進駐房屋與山地斜向轟擊。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[6, 3]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "1941年12月8日清晨4時45分，日軍第38師團先頭部隊強渡深圳河。皇家工兵成功炸毀羅湖鐵路橋與大埔公路橋，第2/14旁遮普營在大埔公路沿線埋設地雷並伏擊日軍先遣隊，成功爭取時間讓主力部署於醉酒灣防線。",
      resultText: {
        win: "羅湖橋爆破成功，日軍先遣隊在新界北受阻，主力順利退入醉酒灣防線！",
        lose: "日軍突破深圳河前哨長驅直入……善用工兵與房屋地形阻擋日軍戰車！",
      },
      endCheck(st) {
        const f = st.board[6][3];
        if (f && f.side === "ai")
          return { result: "lose", reason: "前哨司令部或大埔要塞(D2)被日軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被全數摧毀！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功死守核心陣地，贏得防衛戰勝利！" };
        return null;
      },
    },
    hk_gindrinkers: {
      id: "hk_gindrinkers",
      name: "香港保衛戰 · 醉酒灣防線",
      nameEn: "HONG KONG · Gin Drinkers' Line & Shing Mun Redoubt",
      year: 1941,
      location: "香港 · 葵涌至城門水塘 (Gin Drinkers' Line, Hong Kong)",
      flagP: "🇭🇰", flagA: "🇯🇵",
      playerSide: "駐港英軍大陸旅 · 皇家蘇格蘭營",
      aiSide: "日軍第228聯隊（土井定七大佐）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 東方馬奇諾防線：橫跨新界山脊的「醉酒灣防線」以城門水塘碉堡群(B)為核心樞紐。日軍土井聯隊正趁夜色從針山與草山偷襲城門稜堡，務必死守防線核心！",
      theme: "sedan",
      kind: "survive",
      cols: 11, rows: 9,
      terrain: [
        "m.f..H..f.m",
        ".m.f...f.m.",
        "m..~~~~~..m",
        "t.t~~B~~t.t",
        "mBt.tFt.tBm",
        ".m.h...h.m.",
        "..h.=.=.h..",
        "...c.h.c...",
        "....cHc...."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("engineer", 3, 5), P("engineer", 4, 5), P("mortar", 4, 2), P("mortar", 4, 8), P("artillery", 6, 4), P("artillery", 6, 6), P("commando", 5, 4), P("commando", 5, 6), P("infantry", 4, 3), P("infantry", 3, 2), P("infantry", 3, 8), P("infantry", 4, 7), P("infantry", 4, 1), P("infantry", 4, 9)],
        ai: [P("hq", 0, 5), P("commando", 1, 3), P("commando", 1, 5), P("commando", 1, 7), P("engineer", 1, 2), P("engineer", 1, 8), P("mortar", 0, 2), P("mortar", 0, 8), P("artillery", 0, 4), P("artillery", 0, 6), P("bomber", 0, 1), P("fighter", 0, 9), P("infantry", 1, 0), P("infantry", 1, 1), P("infantry", 1, 4), P("infantry", 1, 6), P("infantry", 1, 9), P("infantry", 1, 10)],
      },
      zones: {"flags": [[3, 5], [4, 5]]},
      track: [{"label": "日軍夜襲突擊隊/工兵", "side": "ai", "types": ["commando", "engineer"], "total": 5, "zeroGood": true}, {"label": "醉酒灣防線守軍", "side": "player", "types": ["infantry", "engineer", "mortar", "commando", "artillery"], "total": 14}],
      turnLimit: 16,
      briefing: "「醉酒灣防線」（Gin Drinkers' Line）西起葵涌醉酒灣，經城門水塘、針山、獅子山、大老山直達西貢牛尾海，全長18公里，被稱為「東方馬奇諾防線」。其中位於城門水塘南端的「城門稜堡」（Shing Mun Redoubt）建有A號觀測堡與4座機槍堡，並以地道相連。\n\n1941年12月9日夜，日軍第228聯隊長土井定七大佐違抗軍令，率精銳步兵與工兵趁大雨夜襲城門稜堡(F6、F5)！在 11×9 的大型戰場上，用工兵、迫擊炮與蘇格蘭步兵守住城門稜堡與走私嶺陣地 16 回合！",
      objectiveText: "守住城門稜堡核心(F6)與走私嶺主陣地(F5) 16 回合（不可同時失守）；或將死日軍指揮部。",
      loseText: "城門稜堡(F6)與走私嶺主陣地(F5)同時被日軍佔領，或九龍指揮部失守。",
      terrainNote: "11×9 大型地圖：城門水塘(~)隔開南北，城門稜堡(F6)位於水塘缺口；迫擊炮(mortar)可部署於山地(m)、戰壕(t)與房屋(h)提供斜射火力。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[3, 5], [4, 5]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "1941年12月9日晚，日軍第228聯隊第3大隊趁夜潛入防守兵力不足的城門稜堡，用炸藥與手榴彈攻入通風管道。經徹夜激戰，城門稜堡於10日清晨失守，導致整條醉酒灣防線被日軍從中央撕開，莫德庇少將被迫於11日下令大陸旅撤出九龍。",
      resultText: {
        win: "城門稜堡與走私嶺屹立不搖！日軍土井聯隊的夜襲被徹底粉碎，醉酒灣防線成功守住新界門戶！",
        lose: "城門稜堡被日軍工兵突破，醉酒灣防線出現缺口……在稜堡兩側部署迫擊炮與突擊隊封鎖水塘走廊！",
      },
      endCheck(st) {
        const f1 = st.board[3][5], f2 = st.board[4][5];
        if (f1 && f1.side === "ai" && f2 && f2.side === "ai")
          return { result: "lose", reason: "城門稜堡(F6)與走私嶺主陣地(F5)同時被日軍佔領，或九龍指揮部失守。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被悉數殲滅，防線固若金湯！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功堅守陣地至最後一刻，粉碎敵軍攻勢！" };
        return null;
      },
    },
    hk_devil: {
      id: "hk_devil",
      name: "香港保衛戰 · 魔鬼山要塞",
      nameEn: "HONG KONG · Devil's Peak & Lei Yue Mun",
      year: 1941,
      location: "香港 · 鯉魚門北岸魔鬼山 (Devil's Peak, Hong Kong)",
      flagP: "🇭🇰", flagA: "🇯🇵",
      playerSide: "第5/7拉傑普營與皇家炮兵",
      aiSide: "日軍第230聯隊",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 居高臨下扼守海峽：魔鬼山俯瞰鯉魚門海峽，是掩護九龍英軍撤往港島的最後據點。堅守歌賦炮台與魔鬼山稜堡，擊退日軍猛攻！",
      theme: "cassino",
      kind: "survive",
      cols: 10, rows: 8,
      terrain: [
        "c..h...c.c",
        ".f..t.t..f",
        "m.t.m.m.tm",
        ".m.B.F.B.m",
        "..m.tHt.m.",
        "...p...p..",
        "~~~~~~~~~~",
        "~~p~~~~p~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 4, 4), P("artillery", 3, 3), P("artillery", 3, 6), P("mortar", 2, 4), P("mortar", 2, 5), P("engineer", 3, 4), P("commando", 3, 5), P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 6), P("infantry", 2, 8), P("destroyer", 6, 4)],
        ai: [P("hq", 0, 5), P("tank", 0, 2), P("tank", 0, 7), P("artillery", 0, 0), P("artillery", 0, 9), P("mortar", 1, 2), P("mortar", 1, 7), P("commando", 1, 4), P("commando", 1, 6), P("bomber", 0, 3), P("infantry", 1, 0), P("infantry", 1, 1), P("infantry", 1, 3), P("infantry", 1, 5), P("infantry", 1, 8), P("infantry", 1, 9)],
      },
      zones: {"flags": [[3, 4]]},
      track: [{"label": "日軍攻山主力", "side": "ai", "types": ["commando", "mortar", "tank"], "total": 6, "zeroGood": true}, {"label": "魔鬼山守軍", "side": "player", "types": ["artillery", "mortar", "engineer", "commando", "infantry"], "total": 10}],
      turnLimit: 15,
      briefing: "1941年12月11日至12日，隨著醉酒灣防線撤守，駐守九龍東南端的第5/7拉傑普營（5/7th Rajput Regiment）與皇家山炮部隊退守扼控鯉魚門海峽的「魔鬼山」（Devil's Peak，今炮台山）。\n\n魔鬼山設有歌賦炮台、鉢甸乍炮台與山頂稜堡(F)。你必須利用陡峭山脊(m)、戰壕(t)與鯉魚門海面驅逐艦的艦炮支援，死守魔鬼山稜堡 15 回合！",
      objectiveText: "守住魔鬼山山頂稜堡(E5)與指揮部 15 回合；或全殲日軍突擊隊、迫擊炮與坦克；或將死日軍指揮部。",
      loseText: "魔鬼山山頂稜堡(E5)或指揮部失守。",
      terrainNote: "魔鬼山由山地(m)、戰壕(t)與碉堡(B)構成天然屏障；鯉魚門海峽(~)有皇家海軍驅逐艦巡弋支援。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[3, 4]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "第5/7拉傑普營在魔鬼山孤軍奮戰兩晝夜，擊退日軍第230聯隊多次強攻並斃傷日軍數百人。12月13日凌晨4時，拉傑普營在皇家海軍驅逐艦與魚雷快艇接應下，全建制安全橫渡鯉魚門海峽撤返香港島，完成九龍最後撤退。",
      resultText: {
        win: "拉傑普營死守魔鬼山直到最後一刻，重創日軍第230聯隊，九龍部隊全數安全撤回港島！",
        lose: "魔鬼山炮台失守，鯉魚門海峽暴露在日軍炮火之下……善用迫擊炮與海面驅逐艦交叉掩護！",
      },
      endCheck(st) {
        const f = st.board[3][4];
        if (f && f.side === "ai")
          return { result: "lose", reason: "魔鬼山山頂稜堡(E5)或指揮部失守。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被全數摧毀！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功死守核心陣地，贏得防衛戰勝利！" };
        return null;
      },
    },
    hk_kowloon: {
      id: "hk_kowloon",
      name: "香港保衛戰 · 九龍撤退與維港魚雷艇",
      nameEn: "HONG KONG · Kowloon Evacuation & MTB Flotilla",
      year: 1941,
      location: "香港 · 彌敦道走廊至尖沙咀天星碼頭 (Kowloon & Victoria Harbour)",
      flagP: "🇭🇰", flagA: "🇯🇵",
      playerSide: "九龍後衛部隊與皇家海軍第2魚雷快艇支隊",
      aiSide: "日軍第38師團九龍追擊群與滲透突擊隊",
      difficulty: 3,
      diffText: "★★★☆☆ 適中 —— 彌敦道縱深撤退戰：日軍第38師團正從界限街與太子道南下追擊，另有滲透步兵潛入尖沙咀外圍阻截！你必須指揮部署在旺角與油麻地的 10 支後衛步兵，在突擊隊、工兵、迫擊炮與維港皇家海軍驅逐艦/魚雷快艇(mtb)火力掩護下，沿彌敦道向南撤退，護送至少 5 支步兵抵達第 3 列尖沙咀天星碼頭(p)登船撤離！",
      theme: "dunkirk",
      kind: "evac",
      cols: 11, rows: 9,
      terrain: [
        "c.c.=.=.c.c",
        "..cc.=.cc..",
        "htt..=..tth",
        ".h.t.=.t.h.",
        "h..c.=.c..h",
        ".t.h.=.h.t.",
        "..p.p.p.p..",
        "~~~~r~~~r~~",
        "~~p.BHB.p~~"
      ],
      playerDir: 1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("hq", 8, 5), P("destroyer", 7, 3), P("destroyer", 7, 7), P("mtb", 7, 1), P("mtb", 7, 9), P("transport", 7, 5), P("commando", 2, 5), P("commando", 3, 5), P("engineer", 4, 5), P("mortar", 4, 1), P("mortar", 4, 9), P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 2, 8), P("infantry", 3, 1), P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 3, 6), P("infantry", 3, 8), P("infantry", 3, 9)],
        ai: [P("hq", 0, 5), P("tank", 1, 1), P("tank", 1, 5), P("tank", 1, 9), P("artillery", 0, 0), P("artillery", 0, 10), P("commando", 0, 2), P("commando", 0, 8), P("infantry", 0, 1), P("infantry", 0, 3), P("infantry", 0, 4), P("infantry", 0, 6), P("infantry", 0, 7), P("infantry", 0, 9), P("infantry", 4, 3), P("infantry", 4, 7)],
      },
      zones: {"evacRow": 6, "evacNeed": 5},
      track: [{"label": "待撤九龍步兵", "side": "player", "types": ["infantry"], "total": 10}, {"label": "日軍追擊主力", "side": "ai", "types": ["tank", "artillery", "commando"], "total": 7, "zeroGood": true}],
      turnLimit: 24,
      briefing: "1941年12月11日至12日，莫德庇少將下令駐港英軍大陸旅撤出九龍半島。日軍第38師團先鋒正沿彌敦道(=)南下追擊，並有小股步兵滲透至佐敦街區企圖阻截！\n\n你的 10 支後衛步兵部署在旺角與油麻地（第 7、6 列），必須向南推進 3 至 4 列抵達第 3 列的尖沙咀天星碼頭撤退線（每支步兵至少需走 2 至 3 步）。善用維港海面的「色雷斯人號」驅逐艦(destroyer)直線艦炮、第2魚雷快艇支隊(mtb)與岸上突擊隊、迫擊炮掩護退路，在 24 回合內護送至少 5 支步兵登船撤往港島！",
      objectiveText: "在 24 回合內，護送至少 5 支九龍後衛步兵突破日軍追擊，踏上第 3 列尖沙咀天星碼頭撤退區（C3–I3）；或將死日軍指揮部。",
      loseText: "港島中環海軍司令部被毀、步兵傷亡過重不足 5 支可撤離，或 24 回合耗盡仍未完成撤退。",
      terrainNote: "11×9 縱深撤退棋盤：步兵須從旺角/油麻地（第7、6列）向南撤至第3列天星碼頭(p)登船；旺角戰壕(t)與街區(h)可遲滯日軍裝甲推進，維港海面的皇家海軍驅逐艦與魚雷快艇可提供強大火力支援！",
      aiEval(st) {
        let v = -st.evac * 180;
        const ez = (st.battle.zones && st.battle.zones.evacRow) || 6;
        for (const p of piecesOf(st, "player")) {
          if (p.type === "infantry") {
            const dist = Math.abs(ez - p.r);
            v -= Math.max(0, 8 - dist) * 28;
          }
        }
        for (const p of piecesOf(st, "ai")) {
          const dist = Math.abs(ez - p.r);
          if (dist <= 2) v += (3 - dist) * 18;
        }
        return v;
      },
      history: "在1941年12月11日至13日的九龍大撤退中，皇家蘇格蘭營、旁遮普營與拉傑普營在彌敦道與尖沙咀街區交替掩護後撤，皇家海軍「色雷斯人號」驅逐艦（HMS Thracian）與第2魚雷快艇支隊（2nd MTB Flotilla）徹夜在維多利亞港巡邏並接運守軍平安撤回香港島。",
      resultText: {
        win: "駐港英軍九龍後衛部隊在皇家海軍「色雷斯人號」驅逐艦與第2魚雷快艇支隊掩護下，成功由尖沙咀天星碼頭橫渡維多利亞港撤返香港島！",
        lose: "日軍第38師團先鋒截斷彌敦道與尖沙咀天星碼頭，九龍後衛部隊未能完成撤退計畫。",
      },
      endCheck(st) {
        const need = (st.battle.zones && st.battle.zones.evacNeed) || 5;
        if (st.evac >= need)
          return { result: "win", reason: `成功掩護 ${st.evac} 支九龍後衛部隊從尖沙咀碼頭登船撤往港島！` };
        const rem = piecesOf(st, "player").filter(p => p.type === "infantry").length;
        if (st.evac + rem < need)
          return { result: "lose", reason: "港島中環海軍司令部被毀、步兵傷亡過重不足 5 支可撤離，或 24 回合耗盡仍未完成撤退。" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "回合耗盡，未能完成撤離任務。" };
        return null;
      },
    },
    hk_northpoint: {
      id: "hk_northpoint",
      name: "香港保衛戰 · 北角搶灘與電廠巷戰",
      nameEn: "HONG KONG · North Point Landing & Power Station",
      year: 1941,
      location: "香港 · 港島北角與太古船塢 (North Point, Hong Kong Island)",
      flagP: "🇭🇰", flagA: "🇯🇵",
      playerSide: "香港義勇防衛軍(HKVDC)與米德爾塞克斯營",
      aiSide: "日軍第228、229、230聯隊渡海突擊隊",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 港島搶灘與街巷血戰：1941年12月18日夜，日軍趁北角油庫大火濃煙強渡維港！指揮香港義勇防衛軍與高齡「曉治老兵隊」死守北角發電廠(F)，並出動魚雷快艇截擊日軍登陸艇！",
      theme: "shanghai",
      kind: "survive",
      cols: 11, rows: 9,
      terrain: [
        "..p..p..p..",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "p.s.p.p.s.p",
        "h.h.hFh.h.h",
        "=.=.=.=.=.=",
        ".h.B.h.B.h.",
        "m.m.mHm.m.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("mtb", 2, 1), P("mtb", 2, 9), P("engineer", 5, 5), P("mortar", 7, 3), P("mortar", 7, 7), P("artillery", 8, 3), P("artillery", 8, 7), P("commando", 5, 3), P("commando", 5, 7), P("infantry", 5, 1), P("infantry", 5, 9), P("infantry", 6, 2), P("infantry", 6, 5), P("infantry", 6, 8)],
        ai: [P("hq", 0, 5), P("transport", 1, 2), P("transport", 1, 5), P("transport", 1, 8), P("destroyer", 1, 0), P("destroyer", 1, 10), P("artillery", 0, 1), P("artillery", 0, 9), P("bomber", 0, 3), P("fighter", 0, 7), P("commando", 4, 2), P("commando", 4, 8), P("infantry", 4, 0), P("infantry", 4, 3), P("infantry", 4, 7), P("infantry", 4, 10)],
      },
      zones: {"flags": [[5, 5]]},
      track: [{"label": "日軍渡海運輸艇/突擊隊", "side": "ai", "types": ["transport", "commando"], "total": 5, "zeroGood": true}, {"label": "港島北岸守軍與快艇", "side": "player", "types": ["mtb", "engineer", "commando", "mortar", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1941年12月18日晚，九龍岸邊中彈燃燒的油庫濃煙遮蔽了維多利亞港夜空。日軍第38師團三大聯隊分批乘機帆船與摺疊舟，在北角、太古船塢與愛秩序灣強行搶灘登陸！\n\n駐守北角發電廠(F4)的是香港義勇防衛軍（HKVDC）裝甲車排與平均年齡逾55歲的「曉治老兵隊」（Hughesiliers），皇家海軍魚雷快艇則在海面決死衝鋒。利用英皇道(=)與北角密集的城市房屋(h)，死守北角發電廠 15 回合！",
      objectiveText: "守住北角發電廠(F4)與寶馬山指揮部 15 回合；或全殲日軍渡海運輸船與突擊隊；或將死日軍指揮部。",
      loseText: "北角發電廠(F4)或寶馬山指揮部失守。",
      terrainNote: "北角城市房屋(h)構成天然街壘；魚雷快艇(mtb)可在維港海面走「日」字獵殺日軍渡海運輸船(transport)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[5, 5]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "1941年12月18日夜至19日，北角發電廠爆發慘烈巷戰。由香港英籍退伍老兵與太古、港燈高層組成的「曉治老兵隊」與義勇軍死守電廠直至彈盡糧絕；19日清晨，皇家海軍6艘魚雷快艇在維港白晝衝鋒攔截日軍渡輪，多艘快艇壯烈戰沉。",
      resultText: {
        win: "魚雷快艇截斷維港航道，曉治老兵隊與義勇軍死守北角電廠，成功粉碎日軍搶灘攻勢！",
        lose: "北角發電廠淪陷，日軍源源不絕湧上寶馬山……快用魚雷快艇擊沉海面運輸船，並以工兵與迫擊炮封鎖街口！",
      },
      endCheck(st) {
        const f = st.board[5][5];
        if (f && f.side === "ai")
          return { result: "lose", reason: "北角發電廠(F4)或寶馬山指揮部失守。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被全數摧毀！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功死守核心陣地，贏得防衛戰勝利！" };
        return null;
      },
    },
    hk_wongnaichung: {
      id: "hk_wongnaichung",
      name: "香港保衛戰 · 黃泥涌峽血戰",
      nameEn: "HONG KONG · Wong Nai Chung Gap & West Brigade",
      year: 1941,
      location: "香港 · 港島中央黃泥涌峽 (Wong Nai Chung Gap, Hong Kong)",
      flagP: "🇭🇰", flagA: "🇯🇵",
      playerSide: "西旅司令部(羅遜准將)與加拿大溫尼伯榴彈兵",
      aiSide: "日軍第230聯隊與第228聯隊",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 港島心臟咽喉：黃泥涌峽是連接港島南北與東西的唯一山谷通道。日軍已滲透至山峽四周高地，指揮加拿大溫尼伯榴彈兵D連與皇家蘇格蘭營奪回山峽路口並保衛西旅司令部！",
      theme: "bulge",
      kind: "survive",
      cols: 11, rows: 9,
      terrain: [
        "m.m.f.f.m.m",
        ".m.t...t.m.",
        "m.B..=..B.m",
        ".m.h.=.h.m.",
        "m.t.B=B.t.m",
        ".m.h.F.h.m.",
        "m..t.=.t..m",
        ".h...=....h",
        "..c.cHc.c.."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 5, 5), P("commando", 4, 4), P("commando", 4, 6), P("engineer", 5, 4), P("engineer", 5, 6), P("mortar", 6, 3), P("mortar", 6, 7), P("artillery", 8, 3), P("artillery", 8, 7), P("tank", 7, 5), P("infantry", 3, 3), P("infantry", 3, 7), P("infantry", 6, 4), P("infantry", 6, 6)],
        ai: [P("hq", 0, 5), P("commando", 1, 2), P("commando", 1, 8), P("commando", 2, 5), P("engineer", 1, 4), P("engineer", 1, 6), P("mortar", 0, 3), P("mortar", 0, 7), P("artillery", 0, 1), P("artillery", 0, 9), P("infantry", 1, 1), P("infantry", 1, 3), P("infantry", 1, 7), P("infantry", 1, 9), P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 7), P("infantry", 2, 9)],
      },
      zones: {"flags": [[5, 5], [4, 4], [4, 6]]},
      track: [{"label": "日軍滲透山岳部隊", "side": "ai", "types": ["commando", "engineer", "mortar"], "total": 7, "zeroGood": true}, {"label": "溫尼伯榴彈兵與西旅", "side": "player", "types": ["commando", "engineer", "mortar", "tank", "infantry"], "total": 11}],
      turnLimit: 16,
      briefing: "1941年12月19日清晨，日軍沿金督馳馬徑潛入港島中央咽喉——黃泥涌峽（Wong Nai Chung Gap）。一旦黃泥涌峽失守，港島守軍將被徹底切成東西兩半！\n\n加拿大溫尼伯榴彈兵營（Winnipeg Grenadiers）D連中士奧斯本（John R. Osborn）率部在山坡血戰，西旅司令羅遜准將（Brigadier John K. Lawson）的指揮部(F4)更直接遭到日軍近距離包圍！守住西旅司令部與黃泥涌峽兩側機槍堡(E5、G5) 16 回合！",
      objectiveText: "保護羅遜准將的西旅司令部(F4)並守住黃泥涌峽口 16 回合；或消滅日軍全部突擊隊、工兵與迫擊炮；或將死日軍指揮部。",
      loseText: "西旅司令部(F4)陣亡，或黃泥涌峽雙碉堡(E5、G5)同時失守。",
      terrainNote: "黃泥涌峽為兩山夾一谷的險峻地形：公路(=)穿過山谷中央，兩側為山地(m)、房屋(h)與機槍堡(B)。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[5, 5], [4, 4], [4, 6]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "1941年12月19日，黃泥涌峽爆發香港保衛戰最慘烈的戰鬥。加拿大西旅司令羅遜准將在司令部被圍時向莫德庇少將發出最後通電：「日軍已近在咫尺，我正出去拼死一戰（going outside to fight it out）」，隨後手持雙槍衝出掩體壯烈犧牲，成為二戰陣亡最高階加拿大軍官；奧斯本准尉則以肉身撲向日軍手榴彈救下戰友，獲追授維多利亞十字勳章。",
      resultText: {
        win: "溫尼伯榴彈兵與蘇格蘭營浴血反擊，成功保住西旅司令部並守住黃泥涌峽咽喉，東西兩旅防線依然相連！",
        lose: "黃泥涌峽失守，港島防線被切成東西兩半……立即調動公路上的裝甲車與兩側迫擊炮封鎖峽谷入口！",
      },
      endCheck(st) {
        const f1 = st.board[5][5], f2 = st.board[4][4];
        if (f1 && f1.side === "ai" && f2 && f2.side === "ai")
          return { result: "lose", reason: "西旅司令部(F4)陣亡，或黃泥涌峽雙碉堡(E5、G5)同時失守。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被悉數殲滅，防線固若金湯！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功堅守陣地至最後一刻，粉碎敵軍攻勢！" };
        return null;
      },
    },
    hk_jardine: {
      id: "hk_jardine",
      name: "香港保衛戰 · 渣甸山與聶高信山",
      nameEn: "HONG KONG · Jardine's Lookout & Mt. Nicholson",
      year: 1941,
      location: "香港 · 渣甸山與聶高信山脊 (Jardine's Lookout, Hong Kong)",
      flagP: "🇭🇰", flagA: "🇯🇵",
      playerSide: "香港義勇防衛軍第3機槍連與加拿大皇家來福槍營",
      aiSide: "日軍第228與第230聯隊",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 港島山脊攻防：渣甸山與聶高信山俯瞰跑馬地與銅鑼灣。指揮義勇軍機槍堡與加拿大皇家來福槍營發起反擊，奪回並守住山頂主稜線！",
      theme: "imphal",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c..H..c.m",
        ".m.t.B.t.m.",
        "m.B..m..B.m",
        ".t.m.F.m.t.",
        "m..t...t..m",
        ".m.B.h.B.m.",
        "..t..=..t..",
        ".h.c.=.c.h.",
        "...c.H.c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("commando", 5, 3), P("commando", 5, 7), P("commando", 6, 5), P("engineer", 5, 5), P("mortar", 6, 2), P("mortar", 6, 8), P("artillery", 7, 3), P("artillery", 7, 7), P("infantry", 5, 1), P("infantry", 5, 9), P("infantry", 6, 4), P("infantry", 6, 6)],
        ai: [P("hq", 0, 5), P("engineer", 3, 5), P("commando", 2, 2), P("commando", 2, 8), P("mortar", 1, 3), P("mortar", 1, 7), P("artillery", 0, 2), P("artillery", 0, 8), P("fighter", 0, 4), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 3, 1), P("infantry", 3, 3), P("infantry", 3, 7), P("infantry", 3, 9)],
      },
      zones: {"flags": [[3, 5], [2, 2], [2, 8]]},
      track: [{"label": "日軍山脊守備隊", "side": "ai", "types": ["engineer", "commando", "mortar", "infantry"], "total": 11, "zeroGood": true}, {"label": "加軍與義勇軍山岳部隊", "side": "player", "types": ["commando", "engineer", "mortar", "infantry"], "total": 10}],
      turnLimit: 24,
      briefing: "在渣甸山（Jardine's Lookout）與聶高信山（Mount Nicholson）的險峻山脊上，香港義勇防衛軍第3機槍連死守1號與2號機槍堡，而加拿大皇家來福槍營（Royal Rifles of Canada）與溫尼伯榴彈兵則在濃霧中發起反攻，試圖打通前往黃泥涌峽的山徑。\n\n在 16 回合內，攻佔渣甸山與聶高信山的 3 座核心碉堡（C7、F6、I7）中的至少 2 座！",
      objectiveText: "在 16 回合內攻佔渣甸山與聶高信山 3 座山脊機槍堡（C7、F6、I7）中的至少 2 座；或將死日軍指揮部。",
      loseText: "16 回合結束未能控制至少 2 座山脊碉堡，或我軍指揮部失守。",
      terrainNote: "全山岳地形(m)限制裝甲車輛，唯有步兵、突擊隊、工兵與迫擊炮(mortar)能在崇山峻嶺間攀爬作戰！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[3, 5], [2, 2], [2, 8]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "渣甸山1號與2號機槍堡的香港義勇防衛軍在被日軍四面合圍的情況下死戰不退，擊斃大量日軍；加拿大部隊亦多次向聶高信山與巴克山發起仰攻，展現驚人的勇氣。",
      resultText: {
        win: "加拿大來福槍營與香港義勇軍成功奪回渣甸山與聶高信山主稜線，居高臨下控制港島分水嶺！",
        lose: "山脊火力過於猛烈，反攻受挫……利用迫擊炮斜向壓制碉堡，再派突擊隊翻越山嶺奪點！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能控制至少 2 座山脊碉堡，或我軍指揮部失守。" };
        return null;
      },
    },
    hk_stanley: {
      id: "hk_stanley",
      name: "香港保衛戰 · 淺水灣與赤柱最後抵抗",
      nameEn: "HONG KONG · Repulse Bay & Stanley Peninsula",
      year: 1941,
      location: "香港 · 淺水灣與赤柱半島 (Stanley Peninsula, Hong Kong)",
      flagP: "🇭🇰", flagA: "🇯🇵",
      playerSide: "東旅主力 · 加拿大皇家來福槍營、義勇軍與赤柱炮台",
      aiSide: "日本第38師團主力",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 赤柱半島最後決戰：從淺水灣余園、聖士提反書院到赤柱炮台，這是香港保衛戰最後的堡壘！在 12×9 的巨型半島戰場上，指揮9.2吋岸防大炮與聯軍部隊血戰到底！",
      theme: "okinawa",
      kind: "survive",
      cols: 12, rows: 9,
      terrain: [
        "m.h.=.=.h.c.",
        ".m.t.=.t.m..",
        "~~s.h.=.h.s~",
        "~~~..t=t..~~",
        "~~~~h.B.h~~~",
        "~~~~.t=t.~~~",
        "~~~~h.F.h~~~",
        "~~~~.BHB.~~~",
        "~~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 6), P("artillery", 7, 5), P("artillery", 7, 7), P("mortar", 5, 5), P("mortar", 5, 7), P("engineer", 6, 6), P("engineer", 4, 6), P("commando", 4, 5), P("commando", 4, 7), P("mtb", 3, 1), P("mtb", 3, 10), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 7), P("infantry", 5, 4), P("infantry", 5, 8)],
        ai: [P("hq", 0, 5), P("tank", 0, 4), P("tank", 0, 6), P("artillery", 0, 1), P("artillery", 0, 10), P("mortar", 1, 2), P("mortar", 1, 8), P("commando", 1, 4), P("commando", 1, 7), P("engineer", 1, 5), P("engineer", 1, 6), P("bomber", 0, 2), P("fighter", 0, 9), P("infantry", 1, 0), P("infantry", 1, 3), P("infantry", 1, 9), P("infantry", 2, 3), P("infantry", 2, 7)],
      },
      zones: {"flags": [[6, 6], [4, 6]]},
      track: [{"label": "日軍攻堅裝甲與重炮", "side": "ai", "types": ["tank", "artillery", "mortar"], "total": 6, "zeroGood": true}, {"label": "赤柱半島聯軍", "side": "player", "types": ["artillery", "mortar", "engineer", "commando", "infantry"], "total": 13}],
      turnLimit: 16,
      briefing: "1941年12月22日至25日聖誕節，掩護淺水灣酒店突圍後，華里士准將（Brigadier Cedric Wallis）率領東旅殘部（加拿大皇家來福槍營、香港義勇防衛軍第1與第2炮兵連、米德爾塞克斯營）退守狹長的赤柱半島（Stanley Peninsula）。\n\n日軍猛攻聖士提反書院外圍(G5)與赤柱村(G3)。在 12×9 的大型半島棋盤上，利用赤柱炮台9.2吋巨炮(artillery)、聖士提反書院房屋(h)與兩側海灣的魚雷快艇(mtb)，死守赤柱半島直到最後一刻！",
      objectiveText: "守住赤柱聖士提反防線(G3)與赤柱炮台司令部(G2) 16 回合；或摧毀日軍全部坦克、重炮與迫擊炮；或將死日軍指揮部。",
      loseText: "赤柱炮台司令部或聖士提反書院核心陣地(G3)被攻陷。",
      terrainNote: "12×9 巨型半島地圖：赤柱地峽兩側為大海(~)，中央僅有一條公路(=)相通，兩翼由城市房屋(h)與戰壕(t)拱衛。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[6, 6], [4, 6]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "1941年12月24日至25日，加拿大皇家來福槍營與香港義勇軍在赤柱半島聖士提反書院及赤柱村與日軍展開慘烈白刃戰。即便港督楊慕琦於25日傍晚宣布投降，赤柱守軍因通訊中斷仍浴血奮戰至26日凌晨確認手令後才停火，為18天的香港保衛戰寫下悲壯終章。",
      resultText: {
        win: "赤柱炮台怒吼不息，加軍與香港義勇軍守住了赤柱地峽，創造了守衛香江的奇蹟！",
        lose: "赤柱地峽被日軍突破……善用狹窄地峽的房屋(h)阻擋日軍坦克，並以兩側海灣的魚雷快艇夾擊！",
      },
      endCheck(st) {
        const f = st.board[6][6];
        if (f && f.side === "ai")
          return { result: "lose", reason: "赤柱炮台司令部或聖士提反書院核心陣地(G3)被攻陷。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被全數摧毀！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功死守核心陣地，贏得防衛戰勝利！" };
        return null;
      },
    },
    mukden: {
      id: "mukden",
      name: "九一八事變 · 瀋陽北大營突圍",
      nameEn: "MUKDEN INCIDENT · Beidaying Barracks Breakout",
      year: 1931,
      location: "中國 · 遼寧瀋陽柳條湖與北大營 (Shenyang, China)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "東北軍獨立第7旅（王以哲部愛國官兵）",
      aiSide: "日本關東軍獨立守備隊與鐵道裝甲列車",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 殲滅主力（11×8 棋盤）：1931年9月18日夜，日本關東軍自行炸毀瀋陽柳條湖附近南滿鐵路路軌，反誣中國軍隊所為，隨即出動裝甲列車(armoredtrain)與獨…",
      theme: "shanghai",
      kind: "hunt",
      cols: 11, rows: 8,
      terrain: [
        "m.f..l..f.m",
        ".h.c.l.c.h.",
        "l.l.lBl.l.l",
        ".x.t.l.t.x.",
        "f.h..l..h.f",
        ".m.t.l.t.m.",
        "..f.hHh.f..",
        "m..c.l.c..m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 6, 5), P("partisan", 4, 1), P("partisan", 4, 9), P("partisan", 5, 3), P("partisan", 5, 7), P("engineer", 5, 4), P("engineer", 5, 6), P("mortar", 6, 3), P("mortar", 6, 7), P("artillery", 7, 4), P("artillery", 7, 6), P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 4, 7)],
        ai: [P("hq", 0, 5), P("armoredtrain", 2, 5), P("armoredtrain", 1, 5), P("tank", 2, 2), P("tank", 2, 8), P("artillery", 0, 3), P("artillery", 0, 7), P("engineer", 2, 4), P("engineer", 2, 6), P("infantry", 1, 2), P("infantry", 1, 4), P("infantry", 1, 6), P("infantry", 1, 8), P("infantry", 3, 3), P("infantry", 3, 7)],
      },
      zones: {"flags": [[2, 5]]},
      track: [{"label": "敵軍裝甲列車與戰車", "side": "ai", "types": ["armoredtrain", "tank"], "total": 4, "zeroGood": true}, {"label": "破襲游擊隊與工兵", "side": "player", "types": ["partisan", "engineer", "mortar", "infantry"], "total": 11}],
      turnLimit: 15,
      briefing: "1931年9月18日夜，日本關東軍自行炸毀瀋陽柳條湖附近南滿鐵路路軌，反誣中國軍隊所為，隨即出動裝甲列車(armoredtrain)與獨立守備隊夜襲東北軍駐地「北大營」。部分愛國官兵不甘束手待斃，自發組織突圍反擊！摧毀日軍鐵道裝甲列車與戰車，掩護營區官兵突圍！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "鐵路破襲戰：敵軍擁有火力強大的「裝甲列車」(armoredtrain，走米字直線與斜線)；善用游擊隊(partisan)與工兵穿越雷區(x)、山地(m)與房屋(h)近身奇襲！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "1931年9月18日晚10時20分，關東軍引爆柳條湖鐵路並砲擊北大營，揭開第二次世界大戰東方反法西斯戰場的序幕。東北軍第7旅620團部分官兵在團長王鐵漢率領下奮起還擊，突圍而出。",
      resultText: {
        win: "戰役大捷！你成功贏得了「九一八事變 · 瀋陽北大營突圍」的歷史性勝利！",
        lose: "戰局受挫……重新審視「九一八事變 · 瀋陽北大營突圍」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    jiangqiao: {
      id: "jiangqiao",
      name: "江橋抗戰 · 嫩江鐵橋阻擊",
      nameEn: "JIANGQIAO CAMPAIGN · Nenjiang River Bridge",
      year: 1931,
      location: "中國 · 黑龍江齊齊哈爾嫩江橋 (Qiqihar, China)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "黑龍江省防軍（馬占山將軍部）",
      aiSide: "日本關東軍第2師團（多門二郎部）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（11×9 棋盤）：1931年11月，黑龍江省代主席馬占山將軍率部在嫩江鐵橋（江橋）奮起抗擊北犯的日本關東軍，打響中國軍隊有組織抗日的第一槍！跨過嫩江橋樑反…",
      theme: "moscow",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "...c.H.c...",
        ".h.B.t.B.h.",
        "..t.hFh.t..",
        "~~~b~~~b~~~",
        "~~~b~~~b~~~",
        ".p..=.=..p.",
        "..h.=.=.h..",
        ".a..c.c..a.",
        "....cHc...."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("tank", 5, 3), P("tank", 5, 7), P("katyusha", 6, 4), P("katyusha", 6, 6), P("engineer", 5, 4), P("engineer", 5, 6), P("mortar", 6, 2), P("mortar", 6, 8), P("fighter", 7, 1), P("bomber", 7, 9), P("commando", 5, 2), P("commando", 5, 8), P("infantry", 5, 1), P("infantry", 5, 5), P("infantry", 5, 9)],
        ai: [P("hq", 0, 5), P("tank", 1, 4), P("tank", 1, 6), P("td", 0, 4), P("artillery", 0, 2), P("artillery", 0, 8), P("mortar", 1, 2), P("mortar", 1, 8), P("engineer", 2, 5), P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 2, 7), P("infantry", 2, 9)],
      },
      zones: {"flags": [[2, 5], [1, 3], [1, 7]]},
      track: [{"label": "敵軍北岸橋頭防線", "side": "ai", "types": ["tank", "td", "artillery", "mortar", "engineer"], "total": 8, "zeroGood": true}, {"label": "渡河突擊集團", "side": "player", "types": ["tank", "katyusha", "engineer", "commando", "infantry"], "total": 11}],
      turnLimit: 16,
      briefing: "1931年11月，黑龍江省代主席馬占山將軍率部在嫩江鐵橋（江橋）奮起抗擊北犯的日本關東軍，打響中國軍隊有組織抗日的第一槍！跨過嫩江橋樑反擊日軍陣地，奪取北岸橋頭堡！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 強渡大河棋盤：大河(~)橫貫戰場中央，僅有兩座雙車道大橋(b)可通行；利用喀秋莎火箭炮(katyusha)與空軍壓制對岸碉堡，搶奪橋頭堡！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 3], [1, 7]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "江橋抗戰（1931.11.4–11.18）中，馬占山率領黑龍江守軍在零下20度的嚴寒中血戰半月，重創日軍第2師團步兵第16聯隊，震動中外。",
      resultText: {
        win: "戰役大捷！你成功贏得了「江橋抗戰 · 嫩江鐵橋阻擊」的歷史性勝利！",
        lose: "戰局受挫……重新審視「江橋抗戰 · 嫩江鐵橋阻擊」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    shanghai1932: {
      id: "shanghai1932",
      name: "一二八淞滬抗戰 · 廟行大捷",
      nameEn: "JANUARY 28 INCIDENT · Battle of Miaohang",
      year: 1932,
      location: "中國 · 上海閘北與廟行鎮 (Miaohang, Shanghai)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "國民革命軍第19路軍與第5軍",
      aiSide: "日本第9師團與上海陸戰隊",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 堅守防線（11×9 棋盤）：1932年1月28日夜，日軍突襲上海閘北，蔡廷鍇、蔣光鼐率領第19路軍奮起迎戰，張治中第5軍隨後馳援。在廟行鎮竹籬與村屋陣地中，守軍以血…",
      theme: "shanghai",
      kind: "survive",
      cols: 11, rows: 9,
      terrain: [
        "c..c.=.c..c",
        ".u.h.=.h.u.",
        "h..u.=.u..h",
        ".t.h.t.h.t.",
        "h.t.B.B.t.h",
        ".h.t.F.t.h.",
        "=.=.hHh.=.=",
        ".h..c.c..h.",
        "...c...c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 6, 5), P("engineer", 5, 5), P("engineer", 4, 4), P("engineer", 4, 6), P("mortar", 5, 3), P("mortar", 5, 7), P("artillery", 7, 4), P("artillery", 7, 6), P("commando", 4, 2), P("commando", 4, 8), P("infantry", 3, 1), P("infantry", 3, 3), P("infantry", 3, 5), P("infantry", 3, 7), P("infantry", 3, 9)],
        ai: [P("hq", 0, 5), P("tank", 0, 3), P("tank", 0, 7), P("td", 1, 5), P("artillery", 0, 1), P("artillery", 0, 9), P("mortar", 1, 2), P("mortar", 1, 8), P("bomber", 0, 4), P("fighter", 0, 6), P("commando", 2, 3), P("commando", 2, 7), P("infantry", 1, 0), P("infantry", 1, 3), P("infantry", 1, 4), P("infantry", 1, 6), P("infantry", 1, 7), P("infantry", 1, 10)],
      },
      zones: {"flags": [[5, 5], [4, 4], [4, 6]]},
      track: [{"label": "敵軍攻城裝甲與火炮", "side": "ai", "types": ["tank", "td", "artillery"], "total": 5, "zeroGood": true}, {"label": "守城巷戰部隊", "side": "player", "types": ["engineer", "mortar", "commando", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1932年1月28日夜，日軍突襲上海閘北，蔡廷鍇、蔣光鼐率領第19路軍奮起迎戰，張治中第5軍隨後馳援。在廟行鎮竹籬與村屋陣地中，守軍以血肉之軀與迫擊炮阻擊日軍第9師團坦克衝鋒！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "11×9 城市巷戰棋盤：密集的城市房屋(h)與戰壕(t)可阻擋敵方坦克與驅逐戰車；迫擊炮(mortar)與戰鬥工兵可在房屋街巷間靈活反擊。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[5, 5], [4, 4], [4, 6]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "1932年2月20日至22日的廟行鎮戰鬥是一二八淞滬抗戰最激烈的一役，第19路軍與第5軍87、88師協同夾擊，斃傷日軍三千餘人，史稱「廟行大捷」。",
      resultText: {
        win: "戰役大捷！你成功贏得了「一二八淞滬抗戰 · 廟行大捷」的歷史性勝利！",
        lose: "戰局受挫……重新審視「一二八淞滬抗戰 · 廟行大捷」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const f = st.board[5][5];
        if (f && f.side === "ai")
          return { result: "lose", reason: "我方核心陣地或指揮部被敵軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被全數摧毀！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功死守核心陣地，贏得防衛戰勝利！" };
        return null;
      },
    },
    xifengkou: {
      id: "xifengkou",
      name: "長城抗戰 · 喜峰口大刀隊夜襲",
      nameEn: "GREAT WALL CAMPAIGN · Xifengkou Night Raid",
      year: 1933,
      location: "中國 · 河北遷西長城喜峰口 (Xifengkou Pass, China)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "國民革命軍第29軍大刀隊（宋哲元、趙登禹部）",
      aiSide: "日本關東軍混成第14旅團（服部旅團）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 殲滅主力（11×9 棋盤）：1933年3月，日軍進逼萬里長城喜峰口。第29軍109旅旅長趙登禹率領500名手持大刀的敢死隊員（游擊/突擊隊），趁夜踏雪翻越長城兩翼崇…",
      theme: "cassino",
      kind: "hunt",
      cols: 11, rows: 9,
      terrain: [
        "m.m.c=c.m.m",
        "m.f..=..f.m",
        "m.t.B=B.t.m",
        "m.m..=..m.m",
        ".m.t.=.t.m.",
        "m.h..=..h.m",
        ".m.t.F.t.m.",
        "m..c.H.c..m",
        "m.m..c..m.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 5), P("partisan", 4, 2), P("partisan", 4, 8), P("commando", 5, 3), P("commando", 5, 7), P("mortar", 6, 3), P("mortar", 6, 7), P("engineer", 6, 5), P("artillery", 7, 4), P("artillery", 7, 6), P("infantry", 3, 1), P("infantry", 3, 9), P("infantry", 5, 4), P("infantry", 5, 6)],
        ai: [P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("td", 0, 4), P("artillery", 0, 3), P("artillery", 0, 7), P("mortar", 1, 3), P("mortar", 1, 7), P("commando", 2, 3), P("commando", 2, 7), P("infantry", 1, 2), P("infantry", 1, 8), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6)],
      },
      zones: {"flags": [[6, 5]]},
      track: [{"label": "敵軍山地縱隊主力", "side": "ai", "types": ["tank", "td", "artillery", "commando"], "total": 7, "zeroGood": true}, {"label": "關隘守軍與伏擊隊", "side": "player", "types": ["partisan", "commando", "mortar", "engineer", "infantry"], "total": 11}],
      turnLimit: 15,
      briefing: "1933年3月，日軍進逼萬里長城喜峰口。第29軍109旅旅長趙登禹率領500名手持大刀的敢死隊員（游擊/突擊隊），趁夜踏雪翻越長城兩翼崇山峻嶺(m)，直撲日軍炮兵陣地與輜重縱隊！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×9 山隘伏擊棋盤：敵軍裝甲縱隊被限制在中央狹窄的盤山公路(=)上；兩側高山(m)僅限步兵、游擊隊、突擊隊、工兵與迫擊炮(mortar)居高臨下伏擊！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "喜峰口夜襲戰中，29軍大刀隊在夜間近身肉搏中砍殺日軍數百人、燒毀日軍炮車與彈藥庫，激發了著名抗戰歌曲《大刀進行曲》的創作。",
      resultText: {
        win: "戰役大捷！你成功贏得了「長城抗戰 · 喜峰口大刀隊夜襲」的歷史性勝利！",
        lose: "戰局受挫……重新審視「長城抗戰 · 喜峰口大刀隊夜襲」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    lugouqiao: {
      id: "lugouqiao",
      name: "七七事變 · 盧溝橋與宛平城保衛戰",
      nameEn: "MARCO POLO BRIDGE · Defense of Wanping Fortress",
      year: 1937,
      location: "中國 · 北平西南宛平城與盧溝橋 (Lugouqiao, Beijing)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "第29軍第37師219團（吉星文團、金振中營）",
      aiSide: "日本中國駐屯軍步兵旅團（河邊正三部）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 堅守防線（11×9 棋盤）：1937年7月7日夜，日軍藉口一名士兵失蹤要求進入宛平城搜查遭拒，隨即砲轟宛平城並強攻盧溝橋。第29軍官兵奉命「寧為戰死鬼，不作亡國奴」…",
      theme: "warsaw",
      kind: "survive",
      cols: 11, rows: 9,
      terrain: [
        "c..c.=.c..c",
        ".u.h.=.h.u.",
        "h..u.=.u..h",
        ".t.h.t.h.t.",
        "h.t.B.B.t.h",
        ".h.t.F.t.h.",
        "=.=.hHh.=.=",
        ".h..c.c..h.",
        "...c...c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 6, 5), P("engineer", 5, 5), P("engineer", 4, 6), P("engineer", 4, 4), P("mortar", 5, 7), P("mortar", 5, 3), P("artillery", 7, 6), P("artillery", 7, 4), P("commando", 4, 8), P("commando", 4, 2), P("infantry", 3, 9), P("infantry", 3, 7), P("infantry", 3, 5), P("infantry", 3, 3), P("infantry", 3, 1)],
        ai: [P("hq", 0, 5), P("tank", 0, 7), P("tank", 0, 3), P("td", 1, 5), P("artillery", 0, 9), P("artillery", 0, 1), P("mortar", 1, 8), P("mortar", 1, 2), P("bomber", 0, 6), P("fighter", 0, 4), P("commando", 2, 7), P("commando", 2, 3), P("infantry", 1, 10), P("infantry", 1, 7), P("infantry", 1, 6), P("infantry", 1, 4), P("infantry", 1, 3), P("infantry", 1, 0)],
      },
      zones: {"flags": [[5, 5], [4, 6], [4, 4]]},
      track: [{"label": "敵軍攻城裝甲與火炮", "side": "ai", "types": ["tank", "td", "artillery"], "total": 5, "zeroGood": true}, {"label": "守城巷戰部隊", "side": "player", "types": ["engineer", "mortar", "commando", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1937年7月7日夜，日軍藉口一名士兵失蹤要求進入宛平城搜查遭拒，隨即砲轟宛平城並強攻盧溝橋。第29軍官兵奉命「寧為戰死鬼，不作亡國奴」，死守宛平城與永定河橋頭！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "11×9 城市巷戰棋盤：密集的城市房屋(h)與戰壕(t)可阻擋敵方坦克與驅逐戰車；迫擊炮(mortar)與戰鬥工兵可在房屋街巷間靈活反擊。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[5, 5], [4, 6], [4, 4]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "七七盧溝橋事變標誌著中國全面抗日戰爭的爆發。第29軍金振中營在盧溝橋鐵路橋與石橋與日軍反覆爭奪，守住了宛平城池。",
      resultText: {
        win: "戰役大捷！你成功贏得了「七七事變 · 盧溝橋與宛平城保衛戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「七七事變 · 盧溝橋與宛平城保衛戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const f = st.board[5][5];
        if (f && f.side === "ai")
          return { result: "lose", reason: "我方核心陣地或指揮部被敵軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被全數摧毀！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功死守核心陣地，贏得防衛戰勝利！" };
        return null;
      },
    },
    pingxingguan: {
      id: "pingxingguan",
      name: "平型關伏擊戰 · 喬溝公路奇襲",
      nameEn: "PINGXINGGUAN · Ambush at Qiaogou Gorge",
      year: 1937,
      location: "中國 · 山西繁峙平型關喬溝 (Pingxingguan, Shanxi)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "第18集團軍（八路軍）第115師（林彪、聶榮臻部）",
      aiSide: "日本第5師團（板垣師團）第21旅團與輜重隊",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 殲滅主力（11×9 棋盤）：1937年9月25日拂曉，日軍板垣第5師團第21旅團一部與汽車輜重隊駛入平型關東北長約10公里的「喬溝」山谷公路(=)。預先埋伏在兩側懸…",
      theme: "sedan",
      kind: "hunt",
      cols: 11, rows: 9,
      terrain: [
        "m.m.c=c.m.m",
        "m.f..=..f.m",
        "m.t.B=B.t.m",
        "m.m..=..m.m",
        ".m.t.=.t.m.",
        "m.h..=..h.m",
        ".m.t.F.t.m.",
        "m..c.H.c..m",
        "m.m..c..m.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 5), P("partisan", 4, 8), P("partisan", 4, 2), P("commando", 5, 7), P("commando", 5, 3), P("mortar", 6, 7), P("mortar", 6, 3), P("engineer", 6, 5), P("artillery", 7, 6), P("artillery", 7, 4), P("infantry", 3, 9), P("infantry", 3, 1), P("infantry", 5, 6), P("infantry", 5, 4)],
        ai: [P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("td", 0, 6), P("artillery", 0, 7), P("artillery", 0, 3), P("mortar", 1, 7), P("mortar", 1, 3), P("commando", 2, 7), P("commando", 2, 3), P("infantry", 1, 8), P("infantry", 1, 2), P("infantry", 3, 6), P("infantry", 3, 5), P("infantry", 3, 4)],
      },
      zones: {"flags": [[6, 5]]},
      track: [{"label": "敵軍山地縱隊主力", "side": "ai", "types": ["tank", "td", "artillery", "commando"], "total": 7, "zeroGood": true}, {"label": "關隘守軍與伏擊隊", "side": "player", "types": ["partisan", "commando", "mortar", "engineer", "infantry"], "total": 11}],
      turnLimit: 15,
      briefing: "1937年9月25日拂曉，日軍板垣第5師團第21旅團一部與汽車輜重隊駛入平型關東北長約10公里的「喬溝」山谷公路(=)。預先埋伏在兩側懸崖山嶺(m)上的115師官兵居高臨下發起突襲！全殲溝內日軍縱隊！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×9 山隘伏擊棋盤：敵軍裝甲縱隊被限制在中央狹窄的盤山公路(=)上；兩側高山(m)僅限步兵、游擊隊、突擊隊、工兵與迫擊炮(mortar)居高臨下伏擊！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "平型關大捷是全面抗戰爆發後中國軍隊首次集中兵力對日軍進行的成功伏擊戰，斃傷日軍千餘人、毀汽車百餘輛，打破了「日軍不可戰勝」的神話。",
      resultText: {
        win: "戰役大捷！你成功贏得了「平型關伏擊戰 · 喬溝公路奇襲」的歷史性勝利！",
        lose: "戰局受挫……重新審視「平型關伏擊戰 · 喬溝公路奇襲」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    xinkou: {
      id: "xinkou",
      name: "忻口會戰 · 夜襲陽明堡機場",
      nameEn: "XINKOU CAMPAIGN · Night Raid on Yangmingbao Airfield",
      year: 1937,
      location: "中國 · 山西代縣陽明堡與忻口 (Xinkou, Shanxi)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "晉綏軍與八路軍第129師769團（陳錫聯部）",
      aiSide: "日本華北方面軍第5師團與飛行團",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（11×9 棋盤）：1937年10月忻口會戰期間，日軍戰機頻繁從代縣陽明堡野戰機場(a)起飛轟炸太原門戶忻口陣地。10月19日夜，第769團第3營（營長趙崇…",
      theme: "crete",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c..H..c.m",
        ".h.B.a.B.h.",
        "..a.aFa.a..",
        ".t.B.a.B.t.",
        "~b~b~~~b~b~",
        ".h..=.=..h.",
        "..t.=.=.t..",
        ".a..c.c..a.",
        "...c.H.c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("commando", 3, 2), P("commando", 3, 8), P("commando", 5, 4), P("commando", 5, 6), P("partisan", 4, 1), P("partisan", 4, 9), P("engineer", 5, 3), P("engineer", 5, 7), P("tank", 6, 3), P("tank", 6, 7), P("mortar", 6, 4), P("mortar", 6, 6), P("fighter", 7, 1), P("bomber", 7, 9), P("infantry", 5, 2), P("infantry", 5, 5), P("infantry", 5, 8)],
        ai: [P("hq", 0, 5), P("fighter", 1, 5), P("bomber", 2, 3), P("bomber", 2, 7), P("tank", 1, 2), P("tank", 1, 8), P("artillery", 0, 3), P("artillery", 0, 7), P("engineer", 2, 5), P("infantry", 1, 3), P("infantry", 1, 7), P("infantry", 3, 3), P("infantry", 3, 4), P("infantry", 3, 6), P("infantry", 3, 7)],
      },
      zones: {"flags": [[2, 5], [1, 3], [1, 7]]},
      track: [{"label": "敵軍機場駐機與裝甲", "side": "ai", "types": ["fighter", "bomber", "tank", "artillery", "engineer"], "total": 8, "zeroGood": true}, {"label": "奇襲突擊隊與游擊兵力", "side": "player", "types": ["commando", "partisan", "engineer", "tank"], "total": 10}],
      turnLimit: 15,
      briefing: "1937年10月忻口會戰期間，日軍戰機頻繁從代縣陽明堡野戰機場(a)起飛轟炸太原門戶忻口陣地。10月19日夜，第769團第3營（營長趙崇德）悄悄涉過滹沱河潛入陽明堡機場，以手榴彈與輕武器近距炸毀敵機並奪取機場控制權！",
      objectiveText: "在 15 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "15 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 機場奇襲棋盤：目標為敵軍重兵把守的野戰機場群(a)與機庫中心(F7)；利用突擊隊(commando)與游擊隊(partisan)跨越河道直接奇襲停機坪上的敵機！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 3], [1, 7]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "夜襲陽明堡一戰中，趙崇德營在1小時激戰中毀傷日軍飛機24架、斃傷日軍警衛百餘人，極大緩解了忻口正面戰場郝夢齡軍長所部的防空壓力。",
      resultText: {
        win: "戰役大捷！你成功贏得了「忻口會戰 · 夜襲陽明堡機場」的歷史性勝利！",
        lose: "戰局受挫……重新審視「忻口會戰 · 夜襲陽明堡機場」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    nanjing: {
      id: "nanjing",
      name: "南京保衛戰 · 紫金山與光華門",
      nameEn: "DEFENSE OF NANJING · Purple Mountain & Guanghuamen",
      year: 1937,
      location: "中國 · 南京紫金山與光華門城垣 (Nanjing, China)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "南京衛戍軍（教導總隊、第87師、第88師、憲兵部隊）",
      aiSide: "日本華中方面軍（松井石根部）",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 堅守防線（10×8 棋盤）：1937年12月，日軍兵臨南京城下。桂永清率領的中央軍校教導總隊依托紫金山碉堡群(B/m)奮勇阻擊日軍第16師團，孫元良88師與陳頤鼎8…",
      theme: "stalingrad",
      kind: "survive",
      cols: 10, rows: 8,
      terrain: [
        "c..=..=..c",
        ".u.t..t.u.",
        "t..x..x..t",
        ".t.B..B.t.",
        "m.t.FF.t.m",
        ".m.hHHh.m.",
        "~~~p~~p~~~",
        "~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 5, 4), P("artillery", 4, 4), P("artillery", 4, 5), P("mortar", 5, 3), P("mortar", 5, 6), P("engineer", 3, 3), P("engineer", 3, 6), P("commando", 4, 2), P("commando", 4, 7), P("destroyer", 6, 4), P("infantry", 3, 1), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 8)],
        ai: [P("hq", 0, 4), P("td", 0, 3), P("tank", 1, 2), P("tank", 1, 7), P("artillery", 0, 1), P("artillery", 0, 8), P("mortar", 1, 3), P("mortar", 1, 6), P("engineer", 2, 4), P("engineer", 2, 5), P("bomber", 0, 5), P("fighter", 0, 6), P("infantry", 1, 0), P("infantry", 1, 4), P("infantry", 1, 5), P("infantry", 1, 9)],
      },
      zones: {"flags": [[4, 4], [4, 5]]},
      track: [{"label": "敵軍攻城重裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery"], "total": 5, "zeroGood": true}, {"label": "要塞守備兵力", "side": "player", "types": ["artillery", "mortar", "engineer", "commando", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1937年12月，日軍兵臨南京城下。桂永清率領的中央軍校教導總隊依托紫金山碉堡群(B/m)奮勇阻擊日軍第16師團，孫元良88師與陳頤鼎87師則在光華門城洞展開慘烈的反覆拉鋸戰。死守紫金山與光華門陣地！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "要塞死守棋盤：外圍有雷區(x)、戰壕(t)與雙碉堡(B)拱衛核心旗幟(F)，後方港口(p)有驅逐艦提供艦炮支援。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[4, 4], [4, 5]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "在光華門與雨花台、紫金山戰鬥中，中國守軍多次組織敢死隊從城牆縋下焚毀突入城門洞的日軍，旅長朱赤、高致嵩、易安華、羅策群等十餘名將領壯烈殉國。",
      resultText: {
        win: "戰役大捷！你成功贏得了「南京保衛戰 · 紫金山與光華門」的歷史性勝利！",
        lose: "戰局受挫……重新審視「南京保衛戰 · 紫金山與光華門」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const f1 = st.board[4][4], f2 = st.board[4][5];
        if (f1 && f1.side === "ai" && f2 && f2.side === "ai")
          return { result: "lose", reason: "我方核心陣地或指揮部被敵軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被悉數殲滅，防線固若金湯！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功堅守陣地至最後一刻，粉碎敵軍攻勢！" };
        return null;
      },
    },
    taierzhuang: {
      id: "taierzhuang",
      name: "徐州會戰 · 台兒莊大捷",
      nameEn: "BATTLE OF TAIERZHUANG · Grand Canal Fortress",
      year: 1938,
      location: "中國 · 山東嶧縣台兒莊古城 (Taierzhuang, Shandong)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "第五戰區（李宗仁、孫連仲第2集團軍、池峰城第31師）",
      aiSide: "日本第10師團（磯谷廉介部瀨谷支隊）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 堅守防線（11×9 棋盤）：1938年3月下旬，日軍第10師團瀨谷支隊孤軍南下猛攻京杭大運河畔的台兒莊。池峰城第31師炸毀運河浮橋背水死守城內每一座石屋(h)與街壘…",
      theme: "shanghai",
      kind: "survive",
      cols: 11, rows: 9,
      terrain: [
        "c..c.=.c..c",
        ".u.h.=.h.u.",
        "h..u.=.u..h",
        ".t.h.t.h.t.",
        "h.t.B.B.t.h",
        ".h.t.F.t.h.",
        "=.=.hHh.=.=",
        ".h..c.c..h.",
        "...c...c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 6, 5), P("engineer", 5, 5), P("engineer", 4, 4), P("engineer", 4, 6), P("mortar", 5, 3), P("mortar", 5, 7), P("artillery", 7, 4), P("artillery", 7, 6), P("commando", 4, 2), P("commando", 4, 8), P("infantry", 3, 1), P("infantry", 3, 3), P("infantry", 3, 5), P("infantry", 3, 7), P("infantry", 3, 9)],
        ai: [P("hq", 0, 5), P("tank", 0, 3), P("tank", 0, 7), P("td", 1, 5), P("artillery", 0, 1), P("artillery", 0, 9), P("mortar", 1, 2), P("mortar", 1, 8), P("bomber", 0, 4), P("fighter", 0, 6), P("commando", 2, 3), P("commando", 2, 7), P("infantry", 1, 0), P("infantry", 1, 3), P("infantry", 1, 4), P("infantry", 1, 6), P("infantry", 1, 7), P("infantry", 1, 10)],
      },
      zones: {"flags": [[5, 5], [4, 4], [4, 6]]},
      track: [{"label": "敵軍攻城裝甲與火炮", "side": "ai", "types": ["tank", "td", "artillery"], "total": 5, "zeroGood": true}, {"label": "守城巷戰部隊", "side": "player", "types": ["engineer", "mortar", "commando", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1938年3月下旬，日軍第10師團瀨谷支隊孤軍南下猛攻京杭大運河畔的台兒莊。池峰城第31師炸毀運河浮橋背水死守城內每一座石屋(h)與街壘，外翼湯恩伯第20軍團則從側後包抄合圍！守住台兒莊古城並全殲日軍戰車與重炮！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "11×9 城市巷戰棋盤：密集的城市房屋(h)與戰壕(t)可阻擋敵方坦克與驅逐戰車；迫擊炮(mortar)與戰鬥工兵可在房屋街巷間靈活反擊。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[5, 5], [4, 4], [4, 6]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "台兒莊戰役（1938.3.16–4.15）歷時月餘，守軍在莊內展開逐屋爭奪的白刃巷戰，最終配合外線主力擊潰日軍第5、第10兩個精銳師團一部，殲敵萬餘人，取得抗戰正面戰場首次大捷。",
      resultText: {
        win: "戰役大捷！你成功贏得了「徐州會戰 · 台兒莊大捷」的歷史性勝利！",
        lose: "戰局受挫……重新審視「徐州會戰 · 台兒莊大捷」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const f = st.board[5][5];
        if (f && f.side === "ai")
          return { result: "lose", reason: "我方核心陣地或指揮部被敵軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被全數摧毀！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功死守核心陣地，贏得防衛戰勝利！" };
        return null;
      },
    },
    wanjialing: {
      id: "wanjialing",
      name: "武漢會戰 · 萬家嶺大捷",
      nameEn: "BATTLE OF WUHAN · Wanjialing Pocket",
      year: 1938,
      location: "中國 · 江西德安萬家嶺山區 (Wanjialing, Jiangxi)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "第九戰區第1兵團（薛岳、吳奇偉、張靈甫、孫立人部）",
      aiSide: "日本第11軍第106師團（松浦淳六郎部）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（11×9 棋盤）：1938年10月武漢會戰期間，日軍第106師團孤軍深入贛北德安萬家嶺崇山峻嶺(m)企圖迂迴包抄，卻被薛岳指揮的第九戰區10萬大軍四面合圍…",
      theme: "imphal",
      kind: "hunt",
      cols: 11, rows: 9,
      terrain: [
        "m.m.c=c.m.m",
        "m.f..=..f.m",
        "m.t.B=B.t.m",
        "m.m..=..m.m",
        ".m.t.=.t.m.",
        "m.h..=..h.m",
        ".m.t.F.t.m.",
        "m..c.H.c..m",
        "m.m..c..m.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 5), P("partisan", 4, 2), P("partisan", 4, 8), P("commando", 5, 3), P("commando", 5, 7), P("mortar", 6, 3), P("mortar", 6, 7), P("engineer", 6, 5), P("artillery", 7, 4), P("artillery", 7, 6), P("infantry", 3, 1), P("infantry", 3, 9), P("infantry", 5, 4), P("infantry", 5, 6)],
        ai: [P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("td", 0, 4), P("artillery", 0, 3), P("artillery", 0, 7), P("mortar", 1, 3), P("mortar", 1, 7), P("commando", 2, 3), P("commando", 2, 7), P("infantry", 1, 2), P("infantry", 1, 8), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6)],
      },
      zones: {"flags": [[6, 5]]},
      track: [{"label": "敵軍山地縱隊主力", "side": "ai", "types": ["tank", "td", "artillery", "commando"], "total": 7, "zeroGood": true}, {"label": "關隘守軍與伏擊隊", "side": "player", "types": ["partisan", "commando", "mortar", "engineer", "infantry"], "total": 11}],
      turnLimit: 15,
      briefing: "1938年10月武漢會戰期間，日軍第106師團孤軍深入贛北德安萬家嶺崇山峻嶺(m)企圖迂迴包抄，卻被薛岳指揮的第九戰區10萬大軍四面合圍於山谷口袋之中！攻克張古山制高點並全殲口袋內的日軍第106師團主力！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×9 山隘伏擊棋盤：敵軍裝甲縱隊被限制在中央狹窄的盤山公路(=)上；兩側高山(m)僅限步兵、游擊隊、突擊隊、工兵與迫擊炮(mortar)居高臨下伏擊！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "萬家嶺戰役中，第74軍51師153旅旅長張靈甫率突擊隊從絕壁奇襲奪取張古山制高點，各軍四面圍攻，幾乎全殲日軍第106師團，逼迫日軍空投數百名軍官救急。",
      resultText: {
        win: "戰役大捷！你成功贏得了「武漢會戰 · 萬家嶺大捷」的歷史性勝利！",
        lose: "戰局受挫……重新審視「武漢會戰 · 萬家嶺大捷」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    khalkhin: {
      id: "khalkhin",
      name: "諾門罕戰役 · 哈拉哈河裝甲決戰",
      nameEn: "KHALKHIN GOL · Nomonhan Tank Battle",
      year: 1939,
      location: "中蒙邊境 · 呼倫貝爾哈拉哈河草原 (Khalkhin Gol)",
      flagP: "☭", flagA: "🇯🇵",
      playerSide: "蘇軍第1集團軍群（朱可夫中將）",
      aiSide: "日本關東軍第6軍（荻洲立兵中將、小松原師團）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（12×10 棋盤）：1939年8月，朱可夫將軍在中蒙邊境哈拉哈河草原集結數百輛BT-7快速坦克、火炮與伊-16戰機，在 12×10 的遼闊草原棋盤上對日本關…",
      theme: "kursk",
      kind: "hunt",
      cols: 12, rows: 10,
      terrain: [
        "c..l.==.l..c",
        ".a.l.==.l.a.",
        "...l.==.l...",
        ".t.B.==.B.t.",
        "f..x....x..f",
        "f..x....x..f",
        ".t.B.==.B.t.",
        "...l.==.l...",
        ".a.l.==.l.a.",
        "c..l.==.l..c"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 9, 5), P("td", 8, 4), P("td", 8, 7), P("tank", 7, 2), P("tank", 7, 5), P("tank", 7, 6), P("tank", 7, 9), P("katyusha", 8, 3), P("katyusha", 8, 8), P("artillery", 9, 3), P("artillery", 9, 8), P("engineer", 6, 3), P("engineer", 6, 8), P("fighter", 8, 1), P("bomber", 8, 10), P("infantry", 6, 1), P("infantry", 6, 4), P("infantry", 6, 5), P("infantry", 6, 6), P("infantry", 6, 7), P("infantry", 6, 10)],
        ai: [P("hq", 0, 5), P("td", 1, 4), P("td", 1, 7), P("tank", 2, 2), P("tank", 2, 5), P("tank", 2, 6), P("tank", 2, 9), P("katyusha", 1, 3), P("katyusha", 1, 8), P("artillery", 0, 3), P("artillery", 0, 8), P("engineer", 3, 3), P("engineer", 3, 8), P("fighter", 1, 1), P("bomber", 1, 10), P("infantry", 3, 1), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6), P("infantry", 3, 7), P("infantry", 3, 10)],
      },
      zones: {},
      track: [{"label": "敵方裝甲與火箭炮集群", "side": "ai", "types": ["td", "tank", "katyusha"], "total": 8, "zeroGood": true}, {"label": "我方裝甲與火箭炮集群", "side": "player", "types": ["td", "tank", "katyusha"], "total": 8}],
      turnLimit: 16,
      briefing: "1939年8月，朱可夫將軍在中蒙邊境哈拉哈河草原集結數百輛BT-7快速坦克、火炮與伊-16戰機，在 12×10 的遼闊草原棋盤上對日本關東軍第23師團發起雙翼閃電合圍！全殲日軍裝甲與火炮集群！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×10 史詩級超大型裝甲棋盤：雙車道公路(=)與鐵路(l)貫穿南北，兩翼設有戰壕(t)、碉堡(B)、雷區(x)與野戰機場(a)。",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "諾門罕戰役（哈拉哈河戰役）是朱可夫的成名之戰，蘇軍機械化兵團徹底擊潰日本關東軍第23師團，迫使日本放棄「北進攻蘇」戰略，轉向南進太平洋。",
      resultText: {
        win: "戰役大捷！你成功贏得了「諾門罕戰役 · 哈拉哈河裝甲決戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「諾門罕戰役 · 哈拉哈河裝甲決戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    kunlunguan: {
      id: "kunlunguan",
      name: "桂南會戰 · 崑崙關攻堅戰",
      nameEn: "KUNLUN PASS · 5th Corps Mechanized Assault",
      year: 1939,
      location: "中國 · 廣西賓陽與邕寧交界崑崙關 (Kunlun Pass, Guangxi)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "國民革命軍第5軍（杜聿明軍長、鄭洞國榮1師、戴安瀾200師）",
      aiSide: "日本第5師團第21旅團（中村正雄少將「鋼軍」）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（12×9 棋盤）：1939年12月，中國唯一的全機械化部隊——杜聿明第5軍（轄戴安瀾第200師、鄭洞國榮譽第1師、邱清泉新22師），在T-26戰車與重炮掩…",
      theme: "cassino",
      kind: "zone",
      cols: 12, rows: 9,
      terrain: [
        "c..h.BHB.h.c",
        ".t.B..F..B.t",
        "x..t.h.h.t.x",
        ".t.x.=.=.x.t",
        "...=.=.=.=..",
        ".f.=.l.l.=.f",
        "...=.l.l.=..",
        ".a.c.l.l.c.a",
        "...c..H..c.."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 6), P("katyusha", 6, 4), P("katyusha", 6, 5), P("katyusha", 6, 7), P("tank", 5, 3), P("tank", 5, 6), P("tank", 5, 8), P("td", 6, 3), P("td", 6, 8), P("engineer", 4, 4), P("engineer", 4, 7), P("mortar", 5, 2), P("mortar", 5, 9), P("fighter", 7, 1), P("bomber", 7, 10), P("infantry", 4, 2), P("infantry", 4, 5), P("infantry", 4, 6), P("infantry", 4, 9)],
        ai: [P("hq", 0, 6), P("td", 0, 4), P("td", 0, 8), P("tank", 1, 4), P("tank", 1, 8), P("artillery", 0, 2), P("artillery", 0, 10), P("mortar", 1, 2), P("mortar", 1, 10), P("engineer", 1, 6), P("commando", 2, 4), P("commando", 2, 7), P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 6), P("infantry", 2, 8), P("infantry", 2, 10)],
      },
      zones: {"flags": [[1, 6], [1, 3], [1, 9]]},
      track: [{"label": "敵軍要塞裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery", "mortar", "engineer"], "total": 9, "zeroGood": true}, {"label": "火箭炮與裝甲突擊群", "side": "player", "types": ["katyusha", "tank", "td", "engineer"], "total": 10}],
      turnLimit: 16,
      briefing: "1939年12月，中國唯一的全機械化部隊——杜聿明第5軍（轄戴安瀾第200師、鄭洞國榮譽第1師、邱清泉新22師），在T-26戰車與重炮掩護下仰攻日軍「鋼軍」第5師團據守的桂南天險崑崙關！突破雷區與山隘碉堡，奪回崑崙關！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "12×9 縱深突破棋盤：使用喀秋莎火箭炮(katyusha)、驅逐戰車(td)與工兵撕開敵軍雷區(x)、戰壕(t)與碉堡(B)防線，奪取核心陣地！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 6], [1, 3], [1, 9]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "崑崙關戰役是抗戰罕見的中國軍隊機械化攻堅大捷。第5軍歷經半月苦戰攻克崑崙關，擊斃日軍第21旅團長中村正雄少將，殲滅日軍第21旅團大部。",
      resultText: {
        win: "戰役大捷！你成功贏得了「桂南會戰 · 崑崙關攻堅戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「桂南會戰 · 崑崙關攻堅戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    hundredreg: {
      id: "hundredreg",
      name: "百團大戰 · 正太鐵路破襲戰",
      nameEn: "HUNDRED REGIMENTS OFFENSIVE · Zhengtai Railway Raid",
      year: 1940,
      location: "中國 · 華北正太鐵路與娘子關 (Shanxi-Hebei, China)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "八路軍105個團與華北抗日游擊隊（彭德懷部）",
      aiSide: "日本華北方面軍獨立混成旅團與鐵道守備隊",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 殲滅主力（11×8 棋盤）：1940年8月20日夜，華北敵後105個團同時向日軍控制的正太鐵路(l)、同蒲鐵路與井陘煤礦發起大規模破襲戰！指揮游擊隊(partisa…",
      theme: "warsaw",
      kind: "hunt",
      cols: 11, rows: 8,
      terrain: [
        "m.f..l..f.m",
        ".h.c.l.c.h.",
        "l.l.lBl.l.l",
        ".x.t.l.t.x.",
        "f.h..l..h.f",
        ".m.t.l.t.m.",
        "..f.hHh.f..",
        "m..c.l.c..m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 6, 5), P("partisan", 4, 9), P("partisan", 4, 1), P("partisan", 5, 7), P("partisan", 5, 3), P("engineer", 5, 6), P("engineer", 5, 4), P("mortar", 6, 7), P("mortar", 6, 3), P("artillery", 7, 6), P("artillery", 7, 4), P("infantry", 4, 7), P("infantry", 4, 5), P("infantry", 4, 3)],
        ai: [P("hq", 0, 5), P("armoredtrain", 2, 5), P("armoredtrain", 1, 5), P("tank", 2, 8), P("tank", 2, 2), P("artillery", 0, 7), P("artillery", 0, 3), P("engineer", 2, 6), P("engineer", 2, 4), P("infantry", 1, 8), P("infantry", 1, 6), P("infantry", 1, 4), P("infantry", 1, 2), P("infantry", 3, 7), P("infantry", 3, 3)],
      },
      zones: {"flags": [[2, 5]]},
      track: [{"label": "敵軍裝甲列車與戰車", "side": "ai", "types": ["armoredtrain", "tank"], "total": 4, "zeroGood": true}, {"label": "破襲游擊隊與工兵", "side": "player", "types": ["partisan", "engineer", "mortar", "infantry"], "total": 11}],
      turnLimit: 15,
      briefing: "1940年8月20日夜，華北敵後105個團同時向日軍控制的正太鐵路(l)、同蒲鐵路與井陘煤礦發起大規模破襲戰！指揮游擊隊(partisan)與工兵拔除鐵路沿線碉堡，炸毀日軍裝甲列車與戰車！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "鐵路破襲戰：敵軍擁有火力強大的「裝甲列車」(armoredtrain，走米字直線與斜線)；善用游擊隊(partisan)與工兵穿越雷區(x)、山地(m)與房屋(h)近身奇襲！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "百團大戰歷時三個半月，參戰兵力達105個團20餘萬人，破壞鐵路470餘公里、公路1,500餘公里，重創日軍華北交通線與「囚籠政策」。",
      resultText: {
        win: "戰役大捷！你成功贏得了「百團大戰 · 正太鐵路破襲戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「百團大戰 · 正太鐵路破襲戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    changsha: {
      id: "changsha",
      name: "第三次長沙會戰 · 天爐戰法",
      nameEn: "THIRD BATTLE OF CHANGSHA · Furnace Strategy",
      year: 1941,
      location: "中國 · 湖南長沙城南與岳麓山 (Changsha, Hunan)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "第九戰區（薛岳將軍、李玉堂第10軍）",
      aiSide: "日本第11軍（阿南惟幾中將第3、第6、第40師團）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 堅守防線（11×9 棋盤）：1941年12月太平洋戰爭爆發之際，日軍阿南惟幾第11軍12萬大軍三度南犯長沙。薛岳擺開「天爐戰法」，由李玉堂第10軍死守長沙城垣與修械…",
      theme: "shanghai",
      kind: "survive",
      cols: 11, rows: 9,
      terrain: [
        "c..c.=.c..c",
        ".u.h.=.h.u.",
        "h..u.=.u..h",
        ".t.h.t.h.t.",
        "h.t.B.B.t.h",
        ".h.t.F.t.h.",
        "=.=.hHh.=.=",
        ".h..c.c..h.",
        "...c...c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 6, 5), P("engineer", 5, 5), P("engineer", 4, 6), P("engineer", 4, 4), P("mortar", 5, 7), P("mortar", 5, 3), P("artillery", 7, 6), P("artillery", 7, 4), P("commando", 4, 8), P("commando", 4, 2), P("infantry", 3, 9), P("infantry", 3, 7), P("infantry", 3, 5), P("infantry", 3, 3), P("infantry", 3, 1)],
        ai: [P("hq", 0, 5), P("tank", 0, 7), P("tank", 0, 3), P("td", 1, 5), P("artillery", 0, 9), P("artillery", 0, 1), P("mortar", 1, 8), P("mortar", 1, 2), P("bomber", 0, 6), P("fighter", 0, 4), P("commando", 2, 7), P("commando", 2, 3), P("infantry", 1, 10), P("infantry", 1, 7), P("infantry", 1, 6), P("infantry", 1, 4), P("infantry", 1, 3), P("infantry", 1, 0)],
      },
      zones: {"flags": [[5, 5], [4, 6], [4, 4]]},
      track: [{"label": "敵軍攻城裝甲與火炮", "side": "ai", "types": ["tank", "td", "artillery"], "total": 5, "zeroGood": true}, {"label": "守城巷戰部隊", "side": "player", "types": ["engineer", "mortar", "commando", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1941年12月太平洋戰爭爆發之際，日軍阿南惟幾第11軍12萬大軍三度南犯長沙。薛岳擺開「天爐戰法」，由李玉堂第10軍死守長沙城垣與修械所高地(F)，岳麓山重炮隔湘江轟擊日軍！守住長沙城並殲滅城下日軍裝甲與火炮！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "11×9 城市巷戰棋盤：密集的城市房屋(h)與戰壕(t)可阻擋敵方坦克與驅逐戰車；迫擊炮(mortar)與戰鬥工兵可在房屋街巷間靈活反擊。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[5, 5], [4, 6], [4, 4]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "1942年元旦期間的第三次長沙會戰中，第10軍死守長沙孤城吸引日軍主力，外圍各軍合圍反擊，殲滅日軍逾5萬人，成為珍珠港事變後同盟國在亞洲戰場的首場大勝。",
      resultText: {
        win: "戰役大捷！你成功贏得了「第三次長沙會戰 · 天爐戰法」的歷史性勝利！",
        lose: "戰局受挫……重新審視「第三次長沙會戰 · 天爐戰法」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const f = st.board[5][5];
        if (f && f.side === "ai")
          return { result: "lose", reason: "我方核心陣地或指揮部被敵軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被全數摧毀！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功死守核心陣地，贏得防衛戰勝利！" };
        return null;
      },
    },
    yenangyaung: {
      id: "yenangyaung",
      name: "中國遠征軍 · 仁安羌大捷",
      nameEn: "BATTLE OF YENANGYAUNG · New 38th Division Rescue",
      year: 1942,
      location: "緬甸 · 仁安羌油田與拼牆河 (Yenangyaung, Burma)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "中國遠征軍新38師113團（孫立人師長、劉放吾團長）",
      aiSide: "日本第33師團（櫻井省三部）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（11×9 棋盤）：1942年4月，英緬軍第1師7,000餘人及英美記者傳教士500餘人被日軍第33師團包圍在緬甸仁安羌油田，斷水斷糧危在旦夕。孫立人將軍率…",
      theme: "tobruk",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "...c.H.c...",
        ".h.B.t.B.h.",
        "..t.hFh.t..",
        "~~~b~~~b~~~",
        "~~~b~~~b~~~",
        ".p..=.=..p.",
        "..h.=.=.h..",
        ".a..c.c..a.",
        "....cHc...."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("tank", 5, 7), P("tank", 5, 3), P("katyusha", 6, 6), P("katyusha", 6, 4), P("engineer", 5, 6), P("engineer", 5, 4), P("mortar", 6, 8), P("mortar", 6, 2), P("fighter", 7, 9), P("bomber", 7, 1), P("commando", 5, 8), P("commando", 5, 2), P("infantry", 5, 9), P("infantry", 5, 5), P("infantry", 5, 1)],
        ai: [P("hq", 0, 5), P("tank", 1, 6), P("tank", 1, 4), P("td", 0, 6), P("artillery", 0, 8), P("artillery", 0, 2), P("mortar", 1, 8), P("mortar", 1, 2), P("engineer", 2, 5), P("infantry", 2, 9), P("infantry", 2, 7), P("infantry", 2, 6), P("infantry", 2, 4), P("infantry", 2, 3), P("infantry", 2, 1)],
      },
      zones: {"flags": [[2, 5], [1, 7], [1, 3]]},
      track: [{"label": "敵軍北岸橋頭防線", "side": "ai", "types": ["tank", "td", "artillery", "mortar", "engineer"], "total": 8, "zeroGood": true}, {"label": "渡河突擊集團", "side": "player", "types": ["tank", "katyusha", "engineer", "commando", "infantry"], "total": 11}],
      turnLimit: 16,
      briefing: "1942年4月，英緬軍第1師7,000餘人及英美記者傳教士500餘人被日軍第33師團包圍在緬甸仁安羌油田，斷水斷糧危在旦夕。孫立人將軍率中國遠征軍新38師第113團僅1,121名官兵星夜馳援，強渡拼牆河仰攻日軍陣地，解救被圍英軍！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 強渡大河棋盤：大河(~)橫貫戰場中央，僅有兩座雙車道大橋(b)可通行；利用喀秋莎火箭炮(katyusha)與空軍壓制對岸碉堡，搶奪橋頭堡！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 7], [1, 3]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "仁安羌之戰中，劉放吾113團以少勝多擊潰日軍第33師團主力，救出英緬軍第1師7,000餘人及500多名英美平民記者，孫立人將軍獲英王喬治六世授予大英帝國司令勳章（CBE）。",
      resultText: {
        win: "戰役大捷！你成功贏得了「中國遠征軍 · 仁安羌大捷」的歷史性勝利！",
        lose: "戰局受挫……重新審視「中國遠征軍 · 仁安羌大捷」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    changde: {
      id: "changde",
      name: "常德保衛戰 · 虎賁第57師死守孤城",
      nameEn: "BATTLE OF CHANGDE · Stand of the 57th 'Tigers' Division",
      year: 1943,
      location: "中國 · 湖南常德城垣與中央銀行 (Changde, Hunan)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "第74軍第57師「虎賁部隊」（余程萬師長）",
      aiSide: "日本第11軍（橫山勇部第116、第68、第3師團）",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 堅守防線（11×9 棋盤）：1943年11月開羅會議期間，日軍3萬餘人圍攻湘西北重鎮常德。第74軍第57師8,500名「虎賁」官兵在師長余程萬率領下，依託常德城牆、…",
      theme: "stalingrad",
      kind: "survive",
      cols: 11, rows: 9,
      terrain: [
        "c..c.=.c..c",
        ".u.h.=.h.u.",
        "h..u.=.u..h",
        ".t.h.t.h.t.",
        "h.t.B.B.t.h",
        ".h.t.F.t.h.",
        "=.=.hHh.=.=",
        ".h..c.c..h.",
        "...c...c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 6, 5), P("engineer", 5, 5), P("engineer", 4, 4), P("engineer", 4, 6), P("mortar", 5, 3), P("mortar", 5, 7), P("artillery", 7, 4), P("artillery", 7, 6), P("commando", 4, 2), P("commando", 4, 8), P("infantry", 3, 1), P("infantry", 3, 3), P("infantry", 3, 5), P("infantry", 3, 7), P("infantry", 3, 9)],
        ai: [P("hq", 0, 5), P("tank", 0, 3), P("tank", 0, 7), P("td", 1, 5), P("artillery", 0, 1), P("artillery", 0, 9), P("mortar", 1, 2), P("mortar", 1, 8), P("bomber", 0, 4), P("fighter", 0, 6), P("commando", 2, 3), P("commando", 2, 7), P("infantry", 1, 0), P("infantry", 1, 3), P("infantry", 1, 4), P("infantry", 1, 6), P("infantry", 1, 7), P("infantry", 1, 10)],
      },
      zones: {"flags": [[5, 5], [4, 4], [4, 6]]},
      track: [{"label": "敵軍攻城裝甲與火炮", "side": "ai", "types": ["tank", "td", "artillery"], "total": 5, "zeroGood": true}, {"label": "守城巷戰部隊", "side": "player", "types": ["engineer", "mortar", "commando", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1943年11月開羅會議期間，日軍3萬餘人圍攻湘西北重鎮常德。第74軍第57師8,500名「虎賁」官兵在師長余程萬率領下，依託常德城牆、碉堡與中央銀行大樓(h/F)逐街逐屋死戰16晝夜！被譽為「東方斯大林格勒」！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "11×9 城市巷戰棋盤：密集的城市房屋(h)與戰壕(t)可阻擋敵方坦克與驅逐戰車；迫擊炮(mortar)與戰鬥工兵可在房屋街巷間靈活反擊。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[5, 5], [4, 4], [4, 6]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "常德會戰中，第57師8,500名官兵苦戰16天至全師僅餘300餘人，斃傷日軍萬餘人；外圍馳援的孫明瑾預10師師長、許國璋150師師長、彭士量暫5師師長三位將軍先後壯烈殉國。",
      resultText: {
        win: "戰役大捷！你成功贏得了「常德保衛戰 · 虎賁第57師死守孤城」的歷史性勝利！",
        lose: "戰局受挫……重新審視「常德保衛戰 · 虎賁第57師死守孤城」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const f = st.board[5][5];
        if (f && f.side === "ai")
          return { result: "lose", reason: "我方核心陣地或指揮部被敵軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被全數摧毀！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功死守核心陣地，贏得防衛戰勝利！" };
        return null;
      },
    },
    songshan: {
      id: "songshan",
      name: "滇西反攻 · 松山子母堡血戰",
      nameEn: "BATTLE OF MOUNT SONG · Breaking the Salween Fortress",
      year: 1944,
      location: "中國 · 雲南龍陵怒江西岸松山 (Mount Song, Yunnan)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "中國遠征軍第8軍（何紹周、李彌部與工兵爆破隊）",
      aiSide: "日本第56師團拉孟守備隊（金光惠次郎少佐）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（11×9 棋盤）：1944年6月至9月，為打通中印滇緬公路，中國遠征軍渡過怒江仰攻號稱「東方直布羅陀」的松山要塞。日軍將整座松山主峰挖空建成鋼板木排子母地…",
      theme: "iwojima",
      kind: "hunt",
      cols: 11, rows: 9,
      terrain: [
        "m.m.c=c.m.m",
        "m.f..=..f.m",
        "m.t.B=B.t.m",
        "m.m..=..m.m",
        ".m.t.=.t.m.",
        "m.h..=..h.m",
        ".m.t.F.t.m.",
        "m..c.H.c..m",
        "m.m..c..m.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 5), P("partisan", 4, 8), P("partisan", 4, 2), P("commando", 5, 7), P("commando", 5, 3), P("mortar", 6, 7), P("mortar", 6, 3), P("engineer", 6, 5), P("artillery", 7, 6), P("artillery", 7, 4), P("infantry", 3, 9), P("infantry", 3, 1), P("infantry", 5, 6), P("infantry", 5, 4)],
        ai: [P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("td", 0, 6), P("artillery", 0, 7), P("artillery", 0, 3), P("mortar", 1, 7), P("mortar", 1, 3), P("commando", 2, 7), P("commando", 2, 3), P("infantry", 1, 8), P("infantry", 1, 2), P("infantry", 3, 6), P("infantry", 3, 5), P("infantry", 3, 4)],
      },
      zones: {"flags": [[6, 5]]},
      track: [{"label": "敵軍山地縱隊主力", "side": "ai", "types": ["tank", "td", "artillery", "commando"], "total": 7, "zeroGood": true}, {"label": "關隘守軍與伏擊隊", "side": "player", "types": ["partisan", "commando", "mortar", "engineer", "infantry"], "total": 11}],
      turnLimit: 15,
      briefing: "1944年6月至9月，為打通中印滇緬公路，中國遠征軍渡過怒江仰攻號稱「東方直布羅陀」的松山要塞。日軍將整座松山主峰挖空建成鋼板木排子母地堡群(B/m)。指揮工兵挖掘坑道實施大爆破，徹底全殲松山日軍守備隊！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×9 山隘伏擊棋盤：敵軍裝甲縱隊被限制在中央狹窄的盤山公路(=)上；兩側高山(m)僅限步兵、游擊隊、突擊隊、工兵與迫擊炮(mortar)居高臨下伏擊！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "松山戰役歷時95天，遠征軍第8軍在十次強攻受挫後，由工兵挖掘兩條長達150公尺的地下坑道，填入3噸TNT炸藥將日軍山頂「子母堡」徹底炸飛，拉孟守備隊1,300人被全殲。",
      resultText: {
        win: "戰役大捷！你成功贏得了「滇西反攻 · 松山子母堡血戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「滇西反攻 · 松山子母堡血戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    hengyang: {
      id: "hengyang",
      name: "衡陽保衛戰 · 方先覺第10軍47天孤城血戰",
      nameEn: "DEFENSE OF HENGYANG · 47-Day Siege of the 10th Corps",
      year: 1944,
      location: "中國 · 湖南衡陽張家山與湘江西岸 (Hengyang, Hunan)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "國民革命軍第10軍（方先覺軍長）",
      aiSide: "日本第11軍（橫山勇部第68、第116、第58、第13師團）",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 堅守防線（10×8 棋盤）：1944年6月下旬，方先覺將軍率領第10軍約1.7萬名官兵在湖南衡陽被日軍4個師團近10萬大軍團團包圍。守軍將衡陽外圍張家山高地削成90…",
      theme: "sevastopol",
      kind: "survive",
      cols: 10, rows: 8,
      terrain: [
        "c..=..=..c",
        ".u.t..t.u.",
        "t..x..x..t",
        ".t.B..B.t.",
        "m.t.FF.t.m",
        ".m.hHHh.m.",
        "~~~p~~p~~~",
        "~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 5, 5), P("artillery", 4, 5), P("artillery", 4, 4), P("mortar", 5, 6), P("mortar", 5, 3), P("engineer", 3, 6), P("engineer", 3, 3), P("commando", 4, 7), P("commando", 4, 2), P("destroyer", 6, 5), P("infantry", 3, 8), P("infantry", 3, 5), P("infantry", 3, 4), P("infantry", 3, 1)],
        ai: [P("hq", 0, 5), P("td", 0, 6), P("tank", 1, 7), P("tank", 1, 2), P("artillery", 0, 8), P("artillery", 0, 1), P("mortar", 1, 6), P("mortar", 1, 3), P("engineer", 2, 5), P("engineer", 2, 4), P("bomber", 0, 4), P("fighter", 0, 3), P("infantry", 1, 9), P("infantry", 1, 5), P("infantry", 1, 4), P("infantry", 1, 0)],
      },
      zones: {"flags": [[4, 5], [4, 4]]},
      track: [{"label": "敵軍攻城重裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery"], "total": 5, "zeroGood": true}, {"label": "要塞守備兵力", "side": "player", "types": ["artillery", "mortar", "engineer", "commando", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1944年6月下旬，方先覺將軍率領第10軍約1.7萬名官兵在湖南衡陽被日軍4個師團近10萬大軍團團包圍。守軍將衡陽外圍張家山高地削成90度絕壁，結合雷區(x)與戰壕(t)重創日軍！死守衡陽核心陣地！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "要塞死守棋盤：外圍有雷區(x)、戰壕(t)與雙碉堡(B)拱衛核心旗幟(F)，後方港口(p)有驅逐艦提供艦炮支援。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[4, 5], [4, 4]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "衡陽保衛戰（1944.6.22–8.8）是中國抗戰史上敵我傷亡比最懸殊的守城戰。第10軍孤軍堅守47天，斃傷日軍逾2萬人（含日軍第68師團長佐久間為人中將重傷、第57旅團長志摩源吉少將陣亡）。",
      resultText: {
        win: "戰役大捷！你成功贏得了「衡陽保衛戰 · 方先覺第10軍47天孤城血戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「衡陽保衛戰 · 方先覺第10軍47天孤城血戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const f1 = st.board[4][5], f2 = st.board[4][4];
        if (f1 && f1.side === "ai" && f2 && f2.side === "ai")
          return { result: "lose", reason: "我方核心陣地或指揮部被敵軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被悉數殲滅，防線固若金湯！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功堅守陣地至最後一刻，粉碎敵軍攻勢！" };
        return null;
      },
    },
    xiangxi: {
      id: "xiangxi",
      name: "湘西會戰 · 雪峰山大反攻",
      nameEn: "WEST HUNAN CAMPAIGN · Xuefeng Mountain Counteroffensive",
      year: 1945,
      location: "中國 · 湖南雪峰山與芷江機場外圍 (Xuefeng Mountains, Hunan)",
      flagP: "🇨🇳", flagA: "🇯🇵",
      playerSide: "陸軍總部第四方面軍（王耀武、胡璉第18軍、廖耀湘新6軍）",
      aiSide: "日本第20軍（坂西一良中將第47、第116師團）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 殲滅主力（11×9 棋盤）：1945年4月至6月，日軍集結8萬兵力發動中國戰場最後一次攻勢，企圖奪取中美空軍基地——湖南芷江機場。王耀武率第18軍、第74軍依托雪峰…",
      theme: "imphal",
      kind: "hunt",
      cols: 11, rows: 9,
      terrain: [
        "m.m.c=c.m.m",
        "m.f..=..f.m",
        "m.t.B=B.t.m",
        "m.m..=..m.m",
        ".m.t.=.t.m.",
        "m.h..=..h.m",
        ".m.t.F.t.m.",
        "m..c.H.c..m",
        "m.m..c..m.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 5), P("partisan", 4, 2), P("partisan", 4, 8), P("commando", 5, 3), P("commando", 5, 7), P("mortar", 6, 3), P("mortar", 6, 7), P("engineer", 6, 5), P("artillery", 7, 4), P("artillery", 7, 6), P("infantry", 3, 1), P("infantry", 3, 9), P("infantry", 5, 4), P("infantry", 5, 6)],
        ai: [P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("td", 0, 4), P("artillery", 0, 3), P("artillery", 0, 7), P("mortar", 1, 3), P("mortar", 1, 7), P("commando", 2, 3), P("commando", 2, 7), P("infantry", 1, 2), P("infantry", 1, 8), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6)],
      },
      zones: {"flags": [[6, 5]]},
      track: [{"label": "敵軍山地縱隊主力", "side": "ai", "types": ["tank", "td", "artillery", "commando"], "total": 7, "zeroGood": true}, {"label": "關隘守軍與伏擊隊", "side": "player", "types": ["partisan", "commando", "mortar", "engineer", "infantry"], "total": 11}],
      turnLimit: 15,
      briefing: "1945年4月至6月，日軍集結8萬兵力發動中國戰場最後一次攻勢，企圖奪取中美空軍基地——湖南芷江機場。王耀武率第18軍、第74軍依托雪峰山天險(m)層層設伏，在中美混合空軍支援下全殲深入雪峰山峽谷的日軍主力！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×9 山隘伏擊棋盤：敵軍裝甲縱隊被限制在中央狹窄的盤山公路(=)上；兩側高山(m)僅限步兵、游擊隊、突擊隊、工兵與迫擊炮(mortar)居高臨下伏擊！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "湘西雪峰山會戰以日軍慘敗、傷亡近3萬人告終，成為中國抗日正面戰場從防禦轉入全面反攻的最後一場大型會戰。兩個月後，日本正是在芷江洽降。",
      resultText: {
        win: "戰役大捷！你成功贏得了「湘西會戰 · 雪峰山大反攻」的歷史性勝利！",
        lose: "戰局受挫……重新審視「湘西會戰 · 雪峰山大反攻」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    bzura: {
      id: "bzura",
      name: "波蘭戰役 · 布祖拉河大反擊",
      nameEn: "BATTLE OF THE BZURA · Polish Counterattack",
      year: 1939,
      location: "波蘭 · 華沙以西布祖拉河流域 (Bzura River, Poland)",
      flagP: "🇵🇱", flagA: "🇩🇪",
      playerSide: "波蘭波茲南集團軍（庫特셰巴將軍）",
      aiSide: "德國第8與第10集團軍",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（11×9 棋盤）：1939年9月9日，面對德軍閃電戰向華沙的猛撲，波蘭庫特熱巴將軍率領波茲南集團軍突然跨越布祖拉河(~)，向德軍第8集團軍暴露的北翼發起…",
      theme: "westerplatte",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "...c.H.c...",
        ".h.B.t.B.h.",
        "..t.hFh.t..",
        "~~~b~~~b~~~",
        "~~~b~~~b~~~",
        ".p..=.=..p.",
        "..h.=.=.h..",
        ".a..c.c..a.",
        "....cHc...."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("tank", 5, 3), P("tank", 5, 7), P("katyusha", 6, 4), P("katyusha", 6, 6), P("engineer", 5, 4), P("engineer", 5, 6), P("mortar", 6, 2), P("mortar", 6, 8), P("fighter", 7, 1), P("bomber", 7, 9), P("commando", 5, 2), P("commando", 5, 8), P("infantry", 5, 1), P("infantry", 5, 5), P("infantry", 5, 9)],
        ai: [P("hq", 0, 5), P("tank", 1, 4), P("tank", 1, 6), P("td", 0, 4), P("artillery", 0, 2), P("artillery", 0, 8), P("mortar", 1, 2), P("mortar", 1, 8), P("engineer", 2, 5), P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 2, 7), P("infantry", 2, 9)],
      },
      zones: {"flags": [[2, 5], [1, 3], [1, 7]]},
      track: [{"label": "敵軍北岸橋頭防線", "side": "ai", "types": ["tank", "td", "artillery", "mortar", "engineer"], "total": 8, "zeroGood": true}, {"label": "渡河突擊集團", "side": "player", "types": ["tank", "katyusha", "engineer", "commando", "infantry"], "total": 11}],
      turnLimit: 16,
      briefing: "1939年9月9日，面對德軍閃電戰向華沙的猛撲，波蘭庫特熱巴將軍率領波茲南集團軍突然跨越布祖拉河(~)，向德軍第8集團軍暴露的北翼發起猛烈反攻！搶渡布祖拉河大橋並攻佔北岸德軍據點！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 強渡大河棋盤：大河(~)橫貫戰場中央，僅有兩座雙車道大橋(b)可通行；利用喀秋莎火箭炮(katyusha)與空軍壓制對岸碉堡，搶奪橋頭堡！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 3], [1, 7]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "布祖拉河戰役（1939.9.9–9.19）是波蘭戰役規模最大的戰鬥。波茲南集團軍初期重創德軍第30步兵師，迫使德軍調回裝甲軍團合圍，為華沙設防爭取了寶貴的一週時間。",
      resultText: {
        win: "戰役大捷！你成功贏得了「波蘭戰役 · 布祖拉河大反擊」的歷史性勝利！",
        lose: "戰局受挫……重新審視「波蘭戰役 · 布祖拉河大反擊」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    riverplate: {
      id: "riverplate",
      name: "拉普拉塔河口海戰 · 圍獵斯佩伯爵號",
      nameEn: "BATTLE OF THE RIVER PLATE · Hunt for Graf Spee",
      year: 1939,
      location: "南大西洋 · 烏拉圭蒙得維的亞外海 (River Plate, South Atlantic)",
      flagP: "🇬🇧", flagA: "🇩🇪",
      playerSide: "皇家海軍G艦隊（埃克塞特號、阿賈克斯號、阿基里斯號）",
      aiSide: "德國袖珍戰列艦「斯佩伯爵海軍上將號」破交艦隊",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 殲滅主力（11×8 棋盤）：1939年12月13日，皇家海軍哈伍德准將率領3艘巡洋艦在南美洲拉普拉塔河口攔截了橫行南大西洋的德國袖珍戰列艦「斯佩伯爵海軍上將號」！利…",
      theme: "atlantic",
      kind: "hunt",
      cols: 11, rows: 8,
      terrain: [
        "m.p~~~~~p.m",
        "~~~r~~~r~~~",
        "~~~~~~~~~~~",
        "~s~~~~~~~s~",
        "~B~~r~r~~B~",
        "~~~~~~~~~~~",
        "~~~r~~~r~~~",
        "m.p~~~~~p.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("flagship", 7, 5), P("battleship", 7, 3), P("cruiser", 7, 7), P("cruiser", 6, 4), P("destroyer", 6, 2), P("destroyer", 6, 8), P("mtb", 5, 3), P("mtb", 5, 7), P("sub", 5, 1), P("sub", 5, 9), P("fighter", 7, 4)],
        ai: [P("flagship", 0, 5), P("battleship", 0, 3), P("cruiser", 0, 7), P("cruiser", 1, 4), P("destroyer", 1, 2), P("destroyer", 1, 8), P("mtb", 2, 3), P("mtb", 2, 7), P("sub", 2, 1), P("sub", 2, 9), P("bomber", 0, 4)],
      },
      zones: {},
      track: [{"label": "敵方水面主力艦艇", "side": "ai", "types": ["flagship", "battleship", "cruiser", "destroyer"], "total": 6, "zeroGood": true}, {"label": "我方夜戰艦隊与快艇", "side": "player", "types": ["flagship", "battleship", "cruiser", "destroyer", "mtb"], "total": 8}],
      turnLimit: 15,
      briefing: "1939年12月13日，皇家海軍哈伍德准將率領3艘巡洋艦在南美洲拉普拉塔河口攔截了橫行南大西洋的德國袖珍戰列艦「斯佩伯爵海軍上將號」！利用巡洋艦與魚雷艇的高機動性夾擊敵艦，將其徹底摧毀！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×8 海峽夜戰棋盤：魚雷快艇(mtb)與潛艇(sub)均走「日」字，可穿梭於暗礁(r)與海島之間對敵方主力艦發動致命魚雷齊射！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "拉普拉塔河口海戰是二戰第一場重大水面艦艇海戰。英軍3艘巡洋艦以雙翼分進戰術重創斯佩伯爵號，迫使其逃入中立港蒙得維的亞，4天後艦長朗斯多夫上校下令自沉該艦。",
      resultText: {
        win: "戰役大捷！你成功贏得了「拉普拉塔河口海戰 · 圍獵斯佩伯爵號」的歷史性勝利！",
        lose: "戰局受挫……重新審視「拉普拉塔河口海戰 · 圍獵斯佩伯爵號」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    suomussalmi: {
      id: "suomussalmi",
      name: "冬季戰爭 · 蘇奧穆斯薩爾米森林包圍戰",
      nameEn: "WINTER WAR · Battle of Suomussalmi (Motti Tactics)",
      year: 1939,
      location: "芬蘭 · 蘇奧穆斯薩爾米與拉特公路 (Suomussalmi, Finland)",
      flagP: "🇫🇮", flagA: "☭",
      playerSide: "芬蘭第9師滑雪部隊（西拉斯沃上校）",
      aiSide: "蘇軍第163師與第44機械化步兵師",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（11×9 棋盤）：1939年12月蘇芬冬季戰爭中，蘇軍第163師與第44師沿狹窄的拉特森林公路(=)深入芬蘭腰部。芬蘭西拉斯沃上校率領身穿白披風的滑雪突擊…",
      theme: "narvik",
      kind: "hunt",
      cols: 11, rows: 9,
      terrain: [
        "f.g..=..g.f",
        ".f.t.=.t.f.",
        "f.g.c=c.g.f",
        ".f.t.=.t.f.",
        "g.f.B=B.f.g",
        ".f.h.=.h.f.",
        "f.g..F..g.f",
        ".f.t.H.t.f.",
        "f.f..c..f.f"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 5), P("partisan", 4, 2), P("partisan", 4, 8), P("partisan", 5, 1), P("partisan", 5, 9), P("commando", 5, 3), P("commando", 5, 7), P("mortar", 6, 3), P("mortar", 6, 7), P("engineer", 6, 5), P("infantry", 3, 1), P("infantry", 3, 9), P("infantry", 5, 4), P("infantry", 5, 6)],
        ai: [P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("tank", 3, 5), P("artillery", 0, 4), P("artillery", 0, 6), P("mortar", 1, 3), P("mortar", 1, 7), P("commando", 2, 3), P("commando", 2, 7), P("infantry", 1, 1), P("infantry", 1, 9), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 3, 4), P("infantry", 3, 6)],
      },
      zones: {"flags": [[6, 5]]},
      track: [{"label": "敵軍被圍裝甲與火炮縱隊", "side": "ai", "types": ["tank", "artillery", "mortar"], "total": 7, "zeroGood": true}, {"label": "森林游擊與突擊部隊", "side": "player", "types": ["partisan", "commando", "mortar", "engineer", "infantry"], "total": 13}],
      turnLimit: 15,
      briefing: "1939年12月蘇芬冬季戰爭中，蘇軍第163師與第44師沿狹窄的拉特森林公路(=)深入芬蘭腰部。芬蘭西拉斯沃上校率領身穿白披風的滑雪突擊隊（游擊隊/突擊隊），從兩側冰封密林(f)發動著名的「柴堆戰術（Motti）」，將蘇軍裝甲縱隊切成數段全殲！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×9 密林沼澤棋盤：敵軍重裝甲車隊被困在中央單一公路(=)上，兩側森林(f)與沼澤(g)禁止裝甲進入，正是游擊隊(partisan)、突擊隊與迫擊炮分割圍殲的絕佳戰場！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "蘇奧穆斯薩爾米與拉特公路之戰是二戰最經典的以少勝多森林伏擊戰。芬蘭滑雪部隊利用森林地形將無法展開的蘇軍兩個師分割包圍殲滅，繳獲坦克43輛、火炮70餘門。",
      resultText: {
        win: "戰役大捷！你成功贏得了「冬季戰爭 · 蘇奧穆斯薩爾米森林包圍戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「冬季戰爭 · 蘇奧穆斯薩爾米森林包圍戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    mannerheim: {
      id: "mannerheim",
      name: "冬季戰爭 · 曼納海姆防線蘇姆馬血戰",
      nameEn: "WINTER WAR · Mannerheim Line at Summa",
      year: 1940,
      location: "芬蘭 · 卡累利阿地峽蘇姆馬防區 (Karelian Isthmus, Finland)",
      flagP: "🇫🇮", flagA: "☭",
      playerSide: "芬蘭卡累利阿地峽軍團（曼納海姆元帥）",
      aiSide: "蘇聯西北方面軍第7集團軍（鐵木辛哥元帥）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 堅守防線（10×8 棋盤）：1940年2月，蘇軍在卡累利阿地峽集結數十萬大軍與重型坦克，猛攻芬蘭「曼納海姆防線」核心樞紐——蘇姆馬（Summa）百萬地堡群！利用反坦…",
      theme: "moscow",
      kind: "survive",
      cols: 10, rows: 8,
      terrain: [
        "c..=..=..c",
        ".u.t..t.u.",
        "t..x..x..t",
        ".t.B..B.t.",
        "m.t.FF.t.m",
        ".m.hHHh.m.",
        "~~~p~~p~~~",
        "~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 5, 4), P("artillery", 4, 4), P("artillery", 4, 5), P("mortar", 5, 3), P("mortar", 5, 6), P("engineer", 3, 3), P("engineer", 3, 6), P("commando", 4, 2), P("commando", 4, 7), P("destroyer", 6, 4), P("infantry", 3, 1), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 8)],
        ai: [P("hq", 0, 4), P("td", 0, 3), P("tank", 1, 2), P("tank", 1, 7), P("artillery", 0, 1), P("artillery", 0, 8), P("mortar", 1, 3), P("mortar", 1, 6), P("engineer", 2, 4), P("engineer", 2, 5), P("bomber", 0, 5), P("fighter", 0, 6), P("infantry", 1, 0), P("infantry", 1, 4), P("infantry", 1, 5), P("infantry", 1, 9)],
      },
      zones: {"flags": [[4, 4], [4, 5]]},
      track: [{"label": "敵軍攻城重裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery"], "total": 5, "zeroGood": true}, {"label": "要塞守備兵力", "side": "player", "types": ["artillery", "mortar", "engineer", "commando", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1940年2月，蘇軍在卡累利阿地峽集結數十萬大軍與重型坦克，猛攻芬蘭「曼納海姆防線」核心樞紐——蘇姆馬（Summa）百萬地堡群！利用反坦克障礙、雷區(x)與莫洛托夫雞尾酒（工兵/突擊隊）死守曼納海姆防線！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "要塞死守棋盤：外圍有雷區(x)、戰壕(t)與雙碉堡(B)拱衛核心旗幟(F)，後方港口(p)有驅逐艦提供艦炮支援。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[4, 4], [4, 5]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "芬蘭守軍在零下40度嚴寒中依托曼納海姆防線苦戰三個多月，令蘇軍付出逾30萬人傷亡的沉重代價，最終保住了芬蘭作為主權國家的獨立地位。",
      resultText: {
        win: "戰役大捷！你成功贏得了「冬季戰爭 · 曼納海姆防線蘇姆馬血戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「冬季戰爭 · 曼納海姆防線蘇姆馬血戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const f1 = st.board[4][4], f2 = st.board[4][5];
        if (f1 && f1.side === "ai" && f2 && f2.side === "ai")
          return { result: "lose", reason: "我方核心陣地或指揮部被敵軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被悉數殲滅，防線固若金湯！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功堅守陣地至最後一刻，粉碎敵軍攻勢！" };
        return null;
      },
    },
    ebenemael: {
      id: "ebenemael",
      name: "西線閃擊 · 埃本-埃美爾要塞奇襲",
      nameEn: "FORT EBEN-EMAEL · Glider Assault on the Albert Canal",
      year: 1940,
      location: "比利時 · 阿爾伯特運河埃本-埃美爾要塞 (Eben-Emael, Belgium)",
      flagP: "🇩🇪", flagA: "🇧🇪",
      playerSide: "德軍科赫空降突擊支隊「花崗岩小組」與第6集團軍",
      aiSide: "比利時埃本-埃美爾要塞守備團",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（11×9 棋盤）：1940年5月10日拂曉，為奪取阿爾伯特運河大橋，德軍85名空降工兵乘坐DFS-230無動力滑翔機直接降落在號稱「歐洲最堅固要塞」的比利…",
      theme: "sedan",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c..H..c.m",
        ".h.B.a.B.h.",
        "..a.aFa.a..",
        ".t.B.a.B.t.",
        "~b~b~~~b~b~",
        ".h..=.=..h.",
        "..t.=.=.t..",
        ".a..c.c..a.",
        "...c.H.c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("commando", 3, 8), P("commando", 3, 2), P("commando", 5, 6), P("commando", 5, 4), P("partisan", 4, 9), P("partisan", 4, 1), P("engineer", 5, 7), P("engineer", 5, 3), P("tank", 6, 7), P("tank", 6, 3), P("mortar", 6, 6), P("mortar", 6, 4), P("fighter", 7, 9), P("bomber", 7, 1), P("infantry", 5, 8), P("infantry", 5, 5), P("infantry", 5, 2)],
        ai: [P("hq", 0, 5), P("fighter", 1, 5), P("bomber", 2, 7), P("bomber", 2, 3), P("tank", 1, 8), P("tank", 1, 2), P("artillery", 0, 7), P("artillery", 0, 3), P("engineer", 2, 5), P("infantry", 1, 7), P("infantry", 1, 3), P("infantry", 3, 7), P("infantry", 3, 6), P("infantry", 3, 4), P("infantry", 3, 3)],
      },
      zones: {"flags": [[2, 5], [1, 7], [1, 3]]},
      track: [{"label": "敵軍機場駐機與裝甲", "side": "ai", "types": ["fighter", "bomber", "tank", "artillery", "engineer"], "total": 8, "zeroGood": true}, {"label": "奇襲突擊隊與游擊兵力", "side": "player", "types": ["commando", "partisan", "engineer", "tank"], "total": 10}],
      turnLimit: 15,
      briefing: "1940年5月10日拂曉，為奪取阿爾伯特運河大橋，德軍85名空降工兵乘坐DFS-230無動力滑翔機直接降落在號稱「歐洲最堅固要塞」的比利時埃本-埃美爾要塞屋頂草坪上，首次使用空心裝藥聚能炸藥炸毀要塞裝甲炮塔！配合地面裝甲部隊奪取運河大橋與要塞！",
      objectiveText: "在 15 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "15 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 機場奇襲棋盤：目標為敵軍重兵把守的野戰機場群(a)與機庫中心(F7)；利用突擊隊(commando)與游擊隊(partisan)跨越河道直接奇襲停機坪上的敵機！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 7], [1, 3]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "埃本-埃美爾要塞奇襲是世界軍事史上首次滑翔機垂直登頂突擊戰。維齊格中尉率領的空降工兵在24小時內癱瘓了整座巨型地下要塞，迫使1,200名比軍投降。",
      resultText: {
        win: "戰役大捷！你成功贏得了「西線閃擊 · 埃本-埃美爾要塞奇襲」的歷史性勝利！",
        lose: "戰局受挫……重新審視「西線閃擊 · 埃本-埃美爾要塞奇襲」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    arras: {
      id: "arras",
      name: "法國戰役 · 阿拉斯裝甲反擊戰",
      nameEn: "BATTLE OF ARRAS · Matilda Tank Counterstroke",
      year: 1940,
      location: "法國 · 加萊海峽省阿拉斯 (Arras, France)",
      flagP: "🇬🇧", flagA: "🇩🇪",
      playerSide: "英國遠征軍「弗蘭克部隊」（第4、第7皇家坦克團與法軍第3輕機械化師）",
      aiSide: "德軍第7裝甲師「幽靈師」（隆美爾少將）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（12×10 棋盤）：1940年5月21日，當隆美爾的第7裝甲師向英吉利海峽狂飆突進時，英軍第4與第7皇家坦克團駕駛擁有78毫米厚重裝甲的「瑪蒂爾達II型」步…",
      theme: "dunkirk",
      kind: "hunt",
      cols: 12, rows: 10,
      terrain: [
        "c..l.==.l..c",
        ".a.l.==.l.a.",
        "...l.==.l...",
        ".t.B.==.B.t.",
        "f..x....x..f",
        "f..x....x..f",
        ".t.B.==.B.t.",
        "...l.==.l...",
        ".a.l.==.l.a.",
        "c..l.==.l..c"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 9, 6), P("td", 8, 7), P("td", 8, 4), P("tank", 7, 9), P("tank", 7, 6), P("tank", 7, 5), P("tank", 7, 2), P("katyusha", 8, 8), P("katyusha", 8, 3), P("artillery", 9, 8), P("artillery", 9, 3), P("engineer", 6, 8), P("engineer", 6, 3), P("fighter", 8, 10), P("bomber", 8, 1), P("infantry", 6, 10), P("infantry", 6, 7), P("infantry", 6, 6), P("infantry", 6, 5), P("infantry", 6, 4), P("infantry", 6, 1)],
        ai: [P("hq", 0, 6), P("td", 1, 7), P("td", 1, 4), P("tank", 2, 9), P("tank", 2, 6), P("tank", 2, 5), P("tank", 2, 2), P("katyusha", 1, 8), P("katyusha", 1, 3), P("artillery", 0, 8), P("artillery", 0, 3), P("engineer", 3, 8), P("engineer", 3, 3), P("fighter", 1, 10), P("bomber", 1, 1), P("infantry", 3, 10), P("infantry", 3, 7), P("infantry", 3, 6), P("infantry", 3, 5), P("infantry", 3, 4), P("infantry", 3, 1)],
      },
      zones: {},
      track: [{"label": "敵方裝甲與火箭炮集群", "side": "ai", "types": ["td", "tank", "katyusha"], "total": 8, "zeroGood": true}, {"label": "我方裝甲與火箭炮集群", "side": "player", "types": ["td", "tank", "katyusha"], "total": 8}],
      turnLimit: 16,
      briefing: "1940年5月21日，當隆美爾的第7裝甲師向英吉利海峽狂飆突進時，英軍第4與第7皇家坦克團駕駛擁有78毫米厚重裝甲的「瑪蒂爾達II型」步兵坦克，從阿拉斯向德軍側翼發起猛烈反擊！德軍37毫米反坦克炮對瑪蒂爾達毫無辦法，隆美爾被迫親自操作88毫米高射炮平射阻擊！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×10 史詩級超大型裝甲棋盤：雙車道公路(=)與鐵路(l)貫穿南北，兩翼設有戰壕(t)、碉堡(B)、雷區(x)與野戰機場(a)。",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "阿拉斯反擊戰雖然兵力僅74輛英軍坦克，卻給德軍最高統帥部造成巨大震動，促使希特勒與倫德施泰特下達著名的「停止前進命令」，間接拯救了敦克爾克33萬盟軍。",
      resultText: {
        win: "戰役大捷！你成功贏得了「法國戰役 · 阿拉斯裝甲反擊戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「法國戰役 · 阿拉斯裝甲反擊戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    taranto: {
      id: "taranto",
      name: "審判行動 · 塔蘭托奇襲",
      nameEn: "BATTLE OF TARANTO · Night of the Swordfish",
      year: 1940,
      location: "義大利 · 塔蘭托軍港 (Taranto, Italy)",
      flagP: "🇬🇧", flagA: "🇮🇹",
      playerSide: "英國地中海艦隊 · 光輝號航空母艦（坎寧安上將）",
      aiSide: "義大利皇家海軍主力艦隊（加富爾伯爵號、利托里奧號）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 殲滅主力（12×9 棋盤）：1940年11月11日夜，英國地中海艦隊「光輝號」航空母艦起飛21架雙翼「劍魚式」魚雷轟炸機，在照明彈映照下低空掠過塔蘭托軍港防空氣球網…",
      theme: "crete",
      kind: "hunt",
      cols: 12, rows: 9,
      terrain: [
        "~~~~~~~~~~~~",
        "~~r~~~~~~r~~",
        "~~~~~~~~~~~~",
        "~~~~s~~s~~~~",
        "~~~~sBsB~~~~",
        "~~~~~~~~~~~~",
        "~~r~~~~~~r~~",
        "~~~~~~~~~~~~",
        "~~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("flagship", 8, 5), P("carrier", 8, 3), P("carrier", 8, 8), P("battleship", 7, 4), P("cruiser", 7, 7), P("destroyer", 6, 2), P("destroyer", 6, 9), P("sub", 5, 1), P("sub", 5, 10), P("fighter", 6, 4), P("fighter", 6, 7), P("bomber", 7, 2), P("bomber", 7, 9)],
        ai: [P("flagship", 0, 5), P("carrier", 0, 3), P("carrier", 0, 8), P("battleship", 1, 4), P("cruiser", 1, 7), P("destroyer", 2, 2), P("destroyer", 2, 9), P("sub", 3, 1), P("sub", 3, 10), P("fighter", 2, 4), P("fighter", 2, 7), P("bomber", 1, 2), P("bomber", 1, 9)],
      },
      zones: {},
      track: [{"label": "敵方主力艦(旗艦/航母/戰列艦)", "side": "ai", "types": ["flagship", "carrier", "battleship"], "total": 4, "zeroGood": true}, {"label": "我方主力艦隊", "side": "player", "types": ["flagship", "carrier", "battleship", "cruiser"], "total": 5}],
      turnLimit: 16,
      briefing: "1940年11月11日夜，英國地中海艦隊「光輝號」航空母艦起飛21架雙翼「劍魚式」魚雷轟炸機，在照明彈映照下低空掠過塔蘭托軍港防空氣球網，向義大利戰列艦隊投下改裝淺水魚雷！一舉擊毀義大利主力艦隊！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×9 大洋海空決戰棋盤：中央有珊瑚島礁(s/B)與暗礁(r)；航空母艦、戰列艦與重巡洋艦不可駛入暗礁，潛艇與艦載機可跨越島礁展開立體獵殺！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "塔蘭托奇襲是海戰史上首次由航空母艦艦載機對軍港內主力艦發動的毀滅性空襲，僅以損失2架劍魚機的代價癱瘓了義大利半數戰列艦，日本海軍亦派員考察此戰以籌劃珍珠港奇襲。",
      resultText: {
        win: "戰役大捷！你成功贏得了「審判行動 · 塔蘭托奇襲」的歷史性勝利！",
        lose: "戰局受挫……重新審視「審判行動 · 塔蘭托奇襲」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    compass: {
      id: "compass",
      name: "羅盤行動 · 西迪巴拉尼北非大反攻",
      nameEn: "OPERATION COMPASS · Sidi Barrani & Beda Fomm",
      year: 1940,
      location: "埃及與利比亞 · 西迪巴拉尼至貝達福姆 (Western Desert, Egypt)",
      flagP: "🇬🇧", flagA: "🇮🇹",
      playerSide: "英軍西部沙漠部隊（奧康納中將、第7裝甲師「沙漠之鼠」）",
      aiSide: "義大利第10集團軍（格拉齊亞尼元帥）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 殲滅主力（12×9 棋盤）：1940年12月，面對入侵埃及的義大利第10集團軍15萬大軍，英軍奧康納中將率領僅3.6萬人的西部沙漠部隊發動「羅盤行動」。利用義軍沙漠…",
      theme: "tobruk",
      kind: "hunt",
      cols: 12, rows: 9,
      terrain: [
        "p..=..H..=.c",
        "...=.B.B.=..",
        "...t.....t.x",
        "x..x.m.m.x..",
        "....m...m...",
        "x..x.t.t.x..",
        "...=..B..=..",
        ".a.=.....=.a",
        "c..=..H..=.c"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 6), P("td", 7, 4), P("td", 7, 8), P("tank", 6, 3), P("tank", 6, 5), P("tank", 6, 7), P("tank", 6, 9), P("artillery", 8, 4), P("artillery", 8, 8), P("engineer", 5, 4), P("engineer", 5, 7), P("commando", 5, 2), P("commando", 5, 10), P("fighter", 7, 1), P("bomber", 7, 10), P("infantry", 5, 1), P("infantry", 5, 5), P("infantry", 5, 6), P("infantry", 5, 11)],
        ai: [P("hq", 0, 6), P("td", 1, 3), P("td", 1, 8), P("tank", 1, 2), P("tank", 1, 5), P("tank", 1, 7), P("tank", 1, 10), P("artillery", 0, 4), P("artillery", 0, 8), P("engineer", 2, 4), P("engineer", 2, 7), P("fighter", 0, 2), P("bomber", 0, 10), P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 6), P("infantry", 2, 8), P("infantry", 2, 10)],
      },
      zones: {},
      track: [{"label": "敵方沙漠裝甲集群", "side": "ai", "types": ["td", "tank", "artillery"], "total": 8, "zeroGood": true}, {"label": "我方裝甲與工兵部隊", "side": "player", "types": ["td", "tank", "artillery", "engineer"], "total": 10}],
      turnLimit: 24,
      briefing: "1940年12月，面對入侵埃及的義大利第10集團軍15萬大軍，英軍奧康納中將率領僅3.6萬人的西部沙漠部隊發動「羅盤行動」。利用義軍沙漠營地之間的空隙，派瑪蒂爾達坦克與「沙漠之鼠」第7裝甲師大膽穿插迂迴，全殲義軍裝甲集群！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×9 沙漠裝甲棋盤：西側為盒狀雷區(x)，中央為沙漠高地(m)，東側為開闊側翼走廊；派工兵排雷或從東翼高速迂迴包抄敵軍坦克群！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "羅盤行動歷時兩個月，英軍向前推進800公里，全殲義大利第10集團軍10個師，俘虜義軍13萬人、繳獲坦克400輛與火炮1,200門，自身傷亡不足2,000人。",
      resultText: {
        win: "戰役大捷！你成功贏得了「羅盤行動 · 西迪巴拉尼北非大反攻」的歷史性勝利！",
        lose: "戰局受挫……重新審視「羅盤行動 · 西迪巴拉尼北非大反攻」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    matapan: {
      id: "matapan",
      name: "馬塔潘角海戰 · 地中海雷達夜戰",
      nameEn: "BATTLE OF CAPE MATAPAN · Mediterranean Night Action",
      year: 1941,
      location: "希臘 · 伯羅奔尼撒半島以南馬塔潘角海域 (Cape Matapan, Greece)",
      flagP: "🇬🇧", flagA: "🇮🇹",
      playerSide: "英國地中海艦隊（坎寧安上將：厭戰號、英勇號、巴勒姆號）",
      aiSide: "義大利皇家海軍艦隊（伊亞基諾上將：維內托號與扎拉級重巡洋艦）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 殲滅主力（11×8 棋盤）：1941年3月28日夜，英國地中海艦隊憑藉Ultra密碼破譯與新式艦載雷達，在希臘馬塔潘角海域悄悄逼近毫無防備的義大利重巡洋艦編隊！在3…",
      theme: "coral",
      kind: "hunt",
      cols: 11, rows: 8,
      terrain: [
        "m.p~~~~~p.m",
        "~~~r~~~r~~~",
        "~~~~~~~~~~~",
        "~s~~~~~~~s~",
        "~B~~r~r~~B~",
        "~~~~~~~~~~~",
        "~~~r~~~r~~~",
        "m.p~~~~~p.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("flagship", 7, 5), P("battleship", 7, 7), P("cruiser", 7, 3), P("cruiser", 6, 6), P("destroyer", 6, 8), P("destroyer", 6, 2), P("mtb", 5, 7), P("mtb", 5, 3), P("sub", 5, 9), P("sub", 5, 1), P("fighter", 7, 6)],
        ai: [P("flagship", 0, 5), P("battleship", 0, 7), P("cruiser", 0, 3), P("cruiser", 1, 6), P("destroyer", 1, 8), P("destroyer", 1, 2), P("mtb", 2, 7), P("mtb", 2, 3), P("sub", 2, 9), P("sub", 2, 1), P("bomber", 0, 6)],
      },
      zones: {},
      track: [{"label": "敵方水面主力艦艇", "side": "ai", "types": ["flagship", "battleship", "cruiser", "destroyer"], "total": 6, "zeroGood": true}, {"label": "我方夜戰艦隊与快艇", "side": "player", "types": ["flagship", "battleship", "cruiser", "destroyer", "mtb"], "total": 8}],
      turnLimit: 15,
      briefing: "1941年3月28日夜，英國地中海艦隊憑藉Ultra密碼破譯與新式艦載雷達，在希臘馬塔潘角海域悄悄逼近毫無防備的義大利重巡洋艦編隊！在3,500碼極近距離打開探照燈，以15吋主炮與驅逐艦魚雷徹底擊沉義軍主力艦！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×8 海峽夜戰棋盤：魚雷快艇(mtb)與潛艇(sub)均走「日」字，可穿梭於暗礁(r)與海島之間對敵方主力艦發動致命魚雷齊射！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "馬塔潘角海戰中，英軍戰列艦在夜間近距離齊射，短短數分鐘內擊沉義大利扎拉號、阜姆號、波拉號3艘重巡洋艦及2艘驅逐艦，徹底確立盟軍在東地中海的制海權。",
      resultText: {
        win: "戰役大捷！你成功贏得了「馬塔潘角海戰 · 地中海雷達夜戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「馬塔潘角海戰 · 地中海雷達夜戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    bismarck: {
      id: "bismarck",
      name: "萊茵演習行動 · 追擊俾斯麥號",
      nameEn: "HUNT FOR THE BISMARCK · Denmark Strait to North Atlantic",
      year: 1941,
      location: "北大西洋 · 丹麥海峽至比斯開灣外海 (North Atlantic)",
      flagP: "🇬🇧", flagA: "🇩🇪",
      playerSide: "英國本土艦隊與H艦隊（喬治五世號、羅德尼號、皇家方舟號）",
      aiSide: "德國戰列艦「俾斯麥號」與重巡洋艦「歐根親王號」",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（12×9 棋盤）：1941年5月24日，德國巨型戰列艦「俾斯麥號」在丹麥海峽擊沉英國皇家海軍驕傲「胡德號」戰列巡洋艦。邱吉爾隨即向全體皇家海軍下達死令：「…",
      theme: "atlantic",
      kind: "hunt",
      cols: 12, rows: 9,
      terrain: [
        "~~~~~~~~~~~~",
        "~~r~~~~~~r~~",
        "~~~~~~~~~~~~",
        "~~~~s~~s~~~~",
        "~~~~BsBs~~~~",
        "~~~~~~~~~~~~",
        "~~r~~~~~~r~~",
        "~~~~~~~~~~~~",
        "~~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("flagship", 8, 6), P("carrier", 8, 8), P("carrier", 8, 3), P("battleship", 7, 7), P("cruiser", 7, 4), P("destroyer", 6, 9), P("destroyer", 6, 2), P("sub", 5, 10), P("sub", 5, 1), P("fighter", 6, 7), P("fighter", 6, 4), P("bomber", 7, 9), P("bomber", 7, 2)],
        ai: [P("flagship", 0, 6), P("carrier", 0, 8), P("carrier", 0, 3), P("battleship", 1, 7), P("cruiser", 1, 4), P("destroyer", 2, 9), P("destroyer", 2, 2), P("sub", 3, 10), P("sub", 3, 1), P("fighter", 2, 7), P("fighter", 2, 4), P("bomber", 1, 9), P("bomber", 1, 2)],
      },
      zones: {},
      track: [{"label": "敵方主力艦(旗艦/航母/戰列艦)", "side": "ai", "types": ["flagship", "carrier", "battleship"], "total": 4, "zeroGood": true}, {"label": "我方主力艦隊", "side": "player", "types": ["flagship", "carrier", "battleship", "cruiser"], "total": 5}],
      turnLimit: 16,
      briefing: "1941年5月24日，德國巨型戰列艦「俾斯麥號」在丹麥海峽擊沉英國皇家海軍驕傲「胡德號」戰列巡洋艦。邱吉爾隨即向全體皇家海軍下達死令：「擊沉俾斯麥號！」出動皇家方舟號艦載機炸毀其方向舵，並指揮戰列艦與驅逐艦將其徹底擊沉！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×9 大洋海空決戰棋盤：中央有珊瑚島礁(s/B)與暗礁(r)；航空母艦、戰列艦與重巡洋艦不可駛入暗礁，潛艇與艦載機可跨越島礁展開立體獵殺！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "在長達3天、超過1,700海里的追擊戰中，「皇家方舟號」起飛的劍魚式魚雷機命中俾斯麥號方向舵使其無法轉向，5月27日清晨英軍喬治五世號與羅德尼號將其圍攻至沉沒。",
      resultText: {
        win: "戰役大捷！你成功贏得了「萊茵演習行動 · 追擊俾斯麥號」的歷史性勝利！",
        lose: "戰局受挫……重新審視「萊茵演習行動 · 追擊俾斯麥號」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    malta: {
      id: "malta",
      name: "馬耳他保衛戰 · 基石行動護航",
      nameEn: "SIEGE OF MALTA · Operation Pedestal (Santa Maria Convoy)",
      year: 1942,
      location: "地中海中央 · 馬耳他大港航道 (Grand Harbour, Malta)",
      flagP: "🇬🇧", flagA: "🇩🇪",
      playerSide: "皇家海軍護航船團與俄亥俄號油輪（西布魯克中將）",
      aiSide: "德義空軍、U艇與魚雷快艇狼群",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 堅守防線（11×8 棋盤）：1942年8月，地中海樞紐馬耳他島燃料與糧食即將耗盡。盟軍發起「基石行動（Operation Pedestal）」，由戰列艦、巡洋艦與噴…",
      theme: "crete",
      kind: "survive",
      cols: 11, rows: 8,
      terrain: [
        "..p.h.h.p..",
        "~~~~r~r~~~~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~sBs~~~~",
        "~~~~~~~~~~~",
        "..p.BHB.p.."
      ],
      playerDir: 1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("hq", 7, 5), P("transport", 1, 2), P("transport", 1, 5), P("transport", 1, 8), P("destroyer", 2, 3), P("destroyer", 2, 7), P("cruiser", 3, 5), P("mtb", 2, 1), P("mtb", 2, 9), P("fighter", 4, 4), P("fighter", 4, 6), P("infantry", 0, 3), P("infantry", 0, 5), P("infantry", 0, 7)],
        ai: [P("flagship", 3, 0), P("battleship", 4, 0), P("cruiser", 4, 10), P("sub", 3, 2), P("sub", 3, 8), P("sub", 5, 2), P("sub", 5, 8), P("mtb", 2, 0), P("mtb", 2, 10), P("bomber", 1, 0), P("bomber", 1, 10), P("fighter", 3, 10)],
      },
      zones: {"evac": [[7, 2], [7, 3], [7, 4], [7, 5], [7, 6], [7, 7], [7, 8]], "evacLabel": "安全母港"},
      evacTarget: 3,
      track: [{"label": "護航運輸船團", "side": "player", "types": ["transport"], "total": 3}, {"label": "敵軍海空攔截群", "side": "ai", "types": ["battleship", "cruiser", "sub", "mtb", "bomber"], "total": 10, "zeroGood": true}],
      turnLimit: 15,
      briefing: "1942年8月，地中海樞紐馬耳他島燃料與糧食即將耗盡。盟軍發起「基石行動（Operation Pedestal）」，由戰列艦、巡洋艦與噴火式戰機護送包括「俄亥俄號（SS Ohio）」油輪在內的商船隊穿越西西里海峽死亡走廊！護送至少 3 艘運輸船/部隊安全駛入馬耳他大港！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "11×8 海空護航棋盤：護送運輸船(transport)與岸上部隊突破敵軍潛艇、魚雷快艇與轟炸機的封鎖，駛入底行安全母港(C1–I1)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of []) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "基石行動是二戰最悲壯的護航戰。美製油輪「俄亥俄號」在連中魚雷與炸彈、艦體幾乎斷成兩截的情況下，被兩艘英國驅逐艦綁在兩側硬生生拖入馬耳他大港，拯救了全島軍民並切斷隆美爾北非補給。",
      resultText: {
        win: "戰役大捷！你成功贏得了「馬耳他保衛戰 · 基石行動護航」的歷史性勝利！",
        lose: "戰局受挫……重新審視「馬耳他保衛戰 · 基石行動護航」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const trans = piecesOf(st, "player").filter(p => p.type === "transport").length;
        if (trans === 0)
          return { result: "lose", reason: "護航運輸船團全數被擊沉，護航任務失敗。" };
        const tTypes = (st.battle.track[1] && st.battle.track[1].types) || ["sub", "battleship", "cruiser"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍海空攔截群已被徹底肅清，船團安全抵達！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功護衛運輸船團撐過敵軍封鎖線！" };
        return null;
      },
    },
    stnazaires: {
      id: "stnazaires",
      name: "戰車行動 · 聖納澤爾大乾塢奇襲",
      nameEn: "OPERATION CHARIOT · St. Nazaire Raid",
      year: 1942,
      location: "法國 · 盧瓦爾河口聖納澤爾港 (St. Nazaire, France)",
      flagP: "🇬🇧", flagA: "🇩🇪",
      playerSide: "英國第2突擊隊與坎貝爾敦號驅逐艦（賴德中校、紐曼中校）",
      aiSide: "德國大西洋壁壘聖納澤爾港防司令部",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（11×9 棋盤）：1942年3月28日凌晨，為摧毀大西洋沿岸唯一能容納德國戰列艦「提爾皮茨號」的諾曼第巨型乾船塢，英軍將裝滿4.5噸定時高爆炸藥的老式驅逐…",
      theme: "dunkirk",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c.BHB.c.m",
        ".h.t.F.t.h.",
        "B.t.h.h.t.B",
        "p.s.s.s.s.p",
        "~r~~~r~~~r~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 2), P("battleship", 7, 8), P("cruiser", 7, 4), P("cruiser", 7, 6), P("destroyer", 6, 3), P("destroyer", 6, 7), P("mtb", 5, 1), P("mtb", 5, 9), P("fighter", 8, 3), P("bomber", 8, 7), P("engineer", 3, 3), P("engineer", 3, 7), P("commando", 3, 5), P("infantry", 3, 1), P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 3, 6), P("infantry", 3, 8), P("infantry", 3, 9)],
        ai: [P("hq", 0, 5), P("artillery", 0, 2), P("artillery", 0, 8), P("mortar", 1, 2), P("mortar", 1, 8), P("tank", 0, 4), P("tank", 0, 6), P("engineer", 1, 5), P("commando", 1, 3), P("commando", 1, 7), P("infantry", 2, 0), P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 2, 8), P("infantry", 2, 10)],
      },
      zones: {"flags": [[1, 5], [2, 0], [2, 10]]},
      track: [{"label": "敵軍灘頭防禦主力", "side": "ai", "types": ["tank", "artillery", "mortar", "engineer", "commando"], "total": 9, "zeroGood": true}, {"label": "搶灘登陸地面部隊", "side": "player", "types": ["engineer", "commando", "infantry"], "total": 9}],
      turnLimit: 17,
      briefing: "1942年3月28日凌晨，為摧毀大西洋沿岸唯一能容納德國戰列艦「提爾皮茨號」的諾曼第巨型乾船塢，英軍將裝滿4.5噸定時高爆炸藥的老式驅逐艦「坎貝爾敦號」與16艘摩托快艇直衝聖納澤爾港！指揮突擊隊與工兵登岸摧毀港區設施並攻佔乾塢核心！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 兩棲登陸棋盤：戰列艦、重巡洋艦與魚雷快艇在海面支援，戰鬥工兵(engineer)負責清除海灘後方的雷區(x)，突破房屋(h)與戰壕(t)奪取核心陣地(F8)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [2, 0], [2, 10]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "被譽為「史上最偉大奇襲」的聖納澤爾之戰中，坎貝爾敦號成功撞入乾船塢閘門並於次日中午引爆，將巨型乾塢徹底炸毀直到二戰結束，使提爾皮茨號終生不敢駛入大西洋。此役英軍獲頒5枚維多利亞十字勳章。",
      resultText: {
        win: "戰役大捷！你成功贏得了「戰車行動 · 聖納澤爾大乾塢奇襲」的歷史性勝利！",
        lose: "戰局受挫……重新審視「戰車行動 · 聖納澤爾大乾塢奇襲」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    birhakeim: {
      id: "birhakeim",
      name: "加扎拉戰役 · 比爾哈凱姆自由法國孤壘",
      nameEn: "BATTLE OF BIR HAKEIM · Free French Desert Stand",
      year: 1942,
      location: "利比亞 · 加扎拉防線南端比爾哈凱姆 (Bir Hakeim, Libya)",
      flagP: "🇫🇷", flagA: "🇩🇪",
      playerSide: "自由法國第1旅（柯尼希將軍與外籍兵團）",
      aiSide: "德義非洲裝甲集團軍（隆美爾元帥）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 堅守防線（10×8 棋盤）：1942年5月底至6月，隆美爾率領非洲軍團繞過加扎拉防線南端，將駐守沙漠綠洲古井「比爾哈凱姆」的3,700名自由法國第1旅官兵團團包圍。…",
      theme: "tobruk",
      kind: "survive",
      cols: 10, rows: 8,
      terrain: [
        "c..=..=..c",
        ".u.t..t.u.",
        "t..x..x..t",
        ".t.B..B.t.",
        "m.t.FF.t.m",
        ".m.hHHh.m.",
        "~~~p~~p~~~",
        "~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 5, 5), P("artillery", 4, 5), P("artillery", 4, 4), P("mortar", 5, 6), P("mortar", 5, 3), P("engineer", 3, 6), P("engineer", 3, 3), P("commando", 4, 7), P("commando", 4, 2), P("destroyer", 6, 5), P("infantry", 3, 8), P("infantry", 3, 5), P("infantry", 3, 4), P("infantry", 3, 1)],
        ai: [P("hq", 0, 5), P("td", 0, 6), P("tank", 1, 7), P("tank", 1, 2), P("artillery", 0, 8), P("artillery", 0, 1), P("mortar", 1, 6), P("mortar", 1, 3), P("engineer", 2, 5), P("engineer", 2, 4), P("bomber", 0, 4), P("fighter", 0, 3), P("infantry", 1, 9), P("infantry", 1, 5), P("infantry", 1, 4), P("infantry", 1, 0)],
      },
      zones: {"flags": [[4, 5], [4, 4]]},
      track: [{"label": "敵軍攻城重裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery"], "total": 5, "zeroGood": true}, {"label": "要塞守備兵力", "side": "player", "types": ["artillery", "mortar", "engineer", "commando", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1942年5月底至6月，隆美爾率領非洲軍團繞過加扎拉防線南端，將駐守沙漠綠洲古井「比爾哈凱姆」的3,700名自由法國第1旅官兵團團包圍。柯尼希將軍率部依托5萬枚地雷組成的雷區沼澤(x)與75毫米野戰炮，在沙漠烈日下死守孤壘16天！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "要塞死守棋盤：外圍有雷區(x)、戰壕(t)與雙碉堡(B)拱衛核心旗幟(F)，後方港口(p)有驅逐艦提供艦炮支援。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[4, 5], [4, 4]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "比爾哈凱姆保衛戰洗刷了1940年法國戰敗的恥辱，自由法國第1旅擋住隆美爾主力長達半月並於6月10日夜成功突圍，為英軍第8集團軍退守阿拉曼防線贏得了決定性時間。",
      resultText: {
        win: "戰役大捷！你成功贏得了「加扎拉戰役 · 比爾哈凱姆自由法國孤壘」的歷史性勝利！",
        lose: "戰局受挫……重新審視「加扎拉戰役 · 比爾哈凱姆自由法國孤壘」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const f1 = st.board[4][5], f2 = st.board[4][4];
        if (f1 && f1.side === "ai" && f2 && f2.side === "ai")
          return { result: "lose", reason: "我方核心陣地或指揮部被敵軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被悉數殲滅，防線固若金湯！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功堅守陣地至最後一刻，粉碎敵軍攻勢！" };
        return null;
      },
    },
    dieppe: {
      id: "dieppe",
      name: "銀禧行動 · 迪耶普兩棲奇襲",
      nameEn: "OPERATION JUBILEE · The Dieppe Raid",
      year: 1942,
      location: "法國 · 上諾曼第迪耶普海灘 (Dieppe, France)",
      flagP: "🇨🇦", flagA: "🇩🇪",
      playerSide: "加拿大第2步兵師與英國皇家海軍陸戰隊（羅伯茨少將）",
      aiSide: "德軍第302步兵師（哈塞中將）",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 攻堅奪點（11×9 棋盤）：1942年8月19日拂曉，盟軍發動「銀禧行動」，由加拿大第2師主力配屬丘吉爾步兵坦克強攻法國港口迪耶普，以測試奪取設防港口的可行性。海灘…",
      theme: "dday",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c.BHB.c.m",
        ".h.t.F.t.h.",
        "B.t.h.h.t.B",
        "p.s.s.s.s.p",
        "~r~~~r~~~r~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 8), P("battleship", 7, 2), P("cruiser", 7, 6), P("cruiser", 7, 4), P("destroyer", 6, 7), P("destroyer", 6, 3), P("mtb", 5, 9), P("mtb", 5, 1), P("fighter", 8, 7), P("bomber", 8, 3), P("engineer", 3, 7), P("engineer", 3, 3), P("commando", 3, 5), P("infantry", 3, 9), P("infantry", 3, 8), P("infantry", 3, 6), P("infantry", 3, 4), P("infantry", 3, 2), P("infantry", 3, 1)],
        ai: [P("hq", 0, 5), P("artillery", 0, 8), P("artillery", 0, 2), P("mortar", 1, 8), P("mortar", 1, 2), P("tank", 0, 6), P("tank", 0, 4), P("engineer", 1, 5), P("commando", 1, 7), P("commando", 1, 3), P("infantry", 2, 10), P("infantry", 2, 8), P("infantry", 2, 6), P("infantry", 2, 4), P("infantry", 2, 2), P("infantry", 2, 0)],
      },
      zones: {"flags": [[1, 5], [2, 10], [2, 0]]},
      track: [{"label": "敵軍灘頭防禦主力", "side": "ai", "types": ["tank", "artillery", "mortar", "engineer", "commando"], "total": 9, "zeroGood": true}, {"label": "搶灘登陸地面部隊", "side": "player", "types": ["engineer", "commando", "infantry"], "total": 9}],
      turnLimit: 17,
      briefing: "1942年8月19日拂曉，盟軍發動「銀禧行動」，由加拿大第2師主力配屬丘吉爾步兵坦克強攻法國港口迪耶普，以測試奪取設防港口的可行性。海灘鵝卵石與海堤雷區(x)阻擋了裝甲推進，必須依靠工兵排雷、艦炮轟擊與突擊隊包抄奪取崖頂碉堡與海濱賭場要塞！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 兩棲登陸棋盤：戰列艦、重巡洋艦與魚雷快艇在海面支援，戰鬥工兵(engineer)負責清除海灘後方的雷區(x)，突破房屋(h)與戰壕(t)奪取核心陣地(F8)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [2, 10], [2, 0]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "迪耶普奇襲中，加軍與英軍突擊隊雖承受重大傷亡，但用鮮血換取了兩棲登陸作戰的寶貴教訓（催生了後來的「霍巴特滑稽坦克」工程車與人造桑葚港），直接奠定了兩年後諾曼第D-Day成功的基礎。",
      resultText: {
        win: "戰役大捷！你成功贏得了「銀禧行動 · 迪耶普兩棲奇襲」的歷史性勝利！",
        lose: "戰局受挫……重新審視「銀禧行動 · 迪耶普兩棲奇襲」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    torch: {
      id: "torch",
      name: "火炬行動 · 卡薩布蘭卡與阿爾及爾登陸",
      nameEn: "OPERATION TORCH · Allied Landings in North Africa",
      year: 1942,
      location: "摩洛哥與阿爾及利亞 · 卡薩布蘭卡海岸 (Casablanca, Morocco)",
      flagP: "🇺🇸", flagA: "🇫🇷",
      playerSide: "美軍西部特遣隊（巴頓少將、休伊特少將與馬薩諸塞號戰列艦）",
      aiSide: "維希法國岸防部隊與「讓·巴爾號」戰列艦",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（11×9 棋盤）：1942年11月8日，美英盟軍發動「火炬行動」，在法屬摩洛哥與阿爾及利亞多處海灘同時登陸，開闢北非第二戰場！在美軍戰列艦「馬薩諸塞號」1…",
      theme: "alamein",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c.BHB.c.m",
        ".h.t.F.t.h.",
        "B.t.h.h.t.B",
        "p.s.s.s.s.p",
        "~r~~~r~~~r~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 2), P("battleship", 7, 8), P("cruiser", 7, 4), P("cruiser", 7, 6), P("destroyer", 6, 3), P("destroyer", 6, 7), P("mtb", 5, 1), P("mtb", 5, 9), P("fighter", 8, 3), P("bomber", 8, 7), P("engineer", 3, 3), P("engineer", 3, 7), P("commando", 3, 5), P("infantry", 3, 1), P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 3, 6), P("infantry", 3, 8), P("infantry", 3, 9)],
        ai: [P("hq", 0, 5), P("artillery", 0, 2), P("artillery", 0, 8), P("mortar", 1, 2), P("mortar", 1, 8), P("tank", 0, 4), P("tank", 0, 6), P("engineer", 1, 5), P("commando", 1, 3), P("commando", 1, 7), P("infantry", 2, 0), P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 2, 8), P("infantry", 2, 10)],
      },
      zones: {"flags": [[1, 5], [2, 0], [2, 10]]},
      track: [{"label": "敵軍灘頭防禦主力", "side": "ai", "types": ["tank", "artillery", "mortar", "engineer", "commando"], "total": 9, "zeroGood": true}, {"label": "搶灘登陸地面部隊", "side": "player", "types": ["engineer", "commando", "infantry"], "total": 9}],
      turnLimit: 17,
      briefing: "1942年11月8日，美英盟軍發動「火炬行動」，在法屬摩洛哥與阿爾及利亞多處海灘同時登陸，開闢北非第二戰場！在美軍戰列艦「馬薩諸塞號」16吋主炮支援下搶灘登陸，迅速奪取港口與岸防要塞！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 兩棲登陸棋盤：戰列艦、重巡洋艦與魚雷快艇在海面支援，戰鬥工兵(engineer)負責清除海灘後方的雷區(x)，突破房屋(h)與戰壕(t)奪取核心陣地(F8)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [2, 0], [2, 10]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "火炬行動是美軍在歐洲—地中海戰場的首次大規模兩棲作戰。巴頓率軍迅速控制卡薩布蘭卡，與東面推進的蒙哥馬利第8集團軍形成東西夾擊，最終在突尼斯全殲軸心國北非大軍。",
      resultText: {
        win: "戰役大捷！你成功贏得了「火炬行動 · 卡薩布蘭卡與阿爾及爾登陸」的歷史性勝利！",
        lose: "戰局受挫……重新審視「火炬行動 · 卡薩布蘭卡與阿爾及爾登陸」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    kasserine: {
      id: "kasserine",
      name: "突尼斯戰役 · 凱塞林山口反擊戰",
      nameEn: "BATTLE OF KASSERINE PASS · US II Corps Counterattack",
      year: 1943,
      location: "突尼斯 · 阿特拉斯山脈凱塞林山口 (Kasserine Pass, Tunisia)",
      flagP: "🇺🇸", flagA: "🇩🇪",
      playerSide: "美軍第2軍與英軍第6裝甲師（巴頓、布萊德雷部）",
      aiSide: "德國非洲裝甲軍（隆美爾元帥、第10與第21裝甲師）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（11×9 棋盤）：1943年2月，隆美爾趁美軍初上戰場立足未穩，集中虎式坦克與裝甲師猛衝突尼斯西部的阿特拉斯山脈隘口——凱塞林山口！重整美英炮兵與反坦克陣…",
      theme: "tobruk",
      kind: "hunt",
      cols: 11, rows: 9,
      terrain: [
        "m.m.c=c.m.m",
        "m.f..=..f.m",
        "m.t.B=B.t.m",
        "m.m..=..m.m",
        ".m.t.=.t.m.",
        "m.h..=..h.m",
        ".m.t.F.t.m.",
        "m..c.H.c..m",
        "m.m..c..m.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 5), P("partisan", 4, 8), P("partisan", 4, 2), P("commando", 5, 7), P("commando", 5, 3), P("mortar", 6, 7), P("mortar", 6, 3), P("engineer", 6, 5), P("artillery", 7, 6), P("artillery", 7, 4), P("infantry", 3, 9), P("infantry", 3, 1), P("infantry", 5, 6), P("infantry", 5, 4)],
        ai: [P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("td", 0, 6), P("artillery", 0, 7), P("artillery", 0, 3), P("mortar", 1, 7), P("mortar", 1, 3), P("commando", 2, 7), P("commando", 2, 3), P("infantry", 1, 8), P("infantry", 1, 2), P("infantry", 3, 6), P("infantry", 3, 5), P("infantry", 3, 4)],
      },
      zones: {"flags": [[6, 5]]},
      track: [{"label": "敵軍山地縱隊主力", "side": "ai", "types": ["tank", "td", "artillery", "commando"], "total": 7, "zeroGood": true}, {"label": "關隘守軍與伏擊隊", "side": "player", "types": ["partisan", "commando", "mortar", "engineer", "infantry"], "total": 11}],
      turnLimit: 15,
      briefing: "1943年2月，隆美爾趁美軍初上戰場立足未穩，集中虎式坦克與裝甲師猛衝突尼斯西部的阿特拉斯山脈隘口——凱塞林山口！重整美英炮兵與反坦克陣地，依托兩側山嶺(m)與防禦工事粉碎德軍裝甲縱隊！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×9 山隘伏擊棋盤：敵軍裝甲縱隊被限制在中央狹窄的盤山公路(=)上；兩側高山(m)僅限步兵、游擊隊、突擊隊、工兵與迫擊炮(mortar)居高臨下伏擊！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "凱塞林山口之戰是美軍在二戰與德軍的首次大規模交鋒。初期受挫後，美軍迅速依靠強大的集中炮火擋住隆美爾攻勢，巴頓隨後接掌美軍第2軍重整軍紀，帶領美軍走向成熟。",
      resultText: {
        win: "戰役大捷！你成功贏得了「突尼斯戰役 · 凱塞林山口反擊戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「突尼斯戰役 · 凱塞林山口反擊戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    husky: {
      id: "husky",
      name: "哈士奇行動 · 西西里島傑拉登陸戰",
      nameEn: "OPERATION HUSKY · Allied Invasion of Sicily (Gela Beachhead)",
      year: 1943,
      location: "義大利 · 西西里島南岸傑拉海灘 (Gela, Sicily)",
      flagP: "🇺🇸", flagA: "🇩🇪",
      playerSide: "美軍第7集團軍（巴頓中將、第1步兵師與第82空降師）",
      aiSide: "德國「赫爾曼·戈林」裝甲師與義軍第6集團軍",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（11×9 棋盤）：1943年7月10日，盟軍發動「哈士奇行動」登陸西西里島。當德軍「赫爾曼·戈林」裝甲師的虎式與四號坦克向美軍傑拉灘頭發起猛烈反撲時，利用…",
      theme: "crete",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c.BHB.c.m",
        ".h.t.F.t.h.",
        "B.t.h.h.t.B",
        "p.s.s.s.s.p",
        "~r~~~r~~~r~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 8), P("battleship", 7, 2), P("cruiser", 7, 6), P("cruiser", 7, 4), P("destroyer", 6, 7), P("destroyer", 6, 3), P("mtb", 5, 9), P("mtb", 5, 1), P("fighter", 8, 7), P("bomber", 8, 3), P("engineer", 3, 7), P("engineer", 3, 3), P("commando", 3, 5), P("infantry", 3, 9), P("infantry", 3, 8), P("infantry", 3, 6), P("infantry", 3, 4), P("infantry", 3, 2), P("infantry", 3, 1)],
        ai: [P("hq", 0, 5), P("artillery", 0, 8), P("artillery", 0, 2), P("mortar", 1, 8), P("mortar", 1, 2), P("tank", 0, 6), P("tank", 0, 4), P("engineer", 1, 5), P("commando", 1, 7), P("commando", 1, 3), P("infantry", 2, 10), P("infantry", 2, 8), P("infantry", 2, 6), P("infantry", 2, 4), P("infantry", 2, 2), P("infantry", 2, 0)],
      },
      zones: {"flags": [[1, 5], [2, 10], [2, 0]]},
      track: [{"label": "敵軍灘頭防禦主力", "side": "ai", "types": ["tank", "artillery", "mortar", "engineer", "commando"], "total": 9, "zeroGood": true}, {"label": "搶灘登陸地面部隊", "side": "player", "types": ["engineer", "commando", "infantry"], "total": 9}],
      turnLimit: 17,
      briefing: "1943年7月10日，盟軍發動「哈士奇行動」登陸西西里島。當德軍「赫爾曼·戈林」裝甲師的虎式與四號坦克向美軍傑拉灘頭發起猛烈反撲時，利用美英巡洋艦與驅逐艦的近岸艦炮直瞄轟擊掩護灘頭，並反攻奪取內陸高地與機場！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 兩棲登陸棋盤：戰列艦、重巡洋艦與魚雷快艇在海面支援，戰鬥工兵(engineer)負責清除海灘後方的雷區(x)，突破房屋(h)與戰壕(t)奪取核心陣地(F8)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [2, 10], [2, 0]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "西西里島登陸戰是二戰規模最大的登陸戰之一（首波登陸兵力逾16萬人）。在傑拉灘頭，美軍巡洋艦「博伊西號」與「薩凡納號」以精準艦炮擊毀數十輛逼近海灘的德義坦克，為盟軍進軍義大利本土打開大門。",
      resultText: {
        win: "戰役大捷！你成功贏得了「哈士奇行動 · 西西里島傑拉登陸戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「哈士奇行動 · 西西里島傑拉登陸戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    salerno: {
      id: "salerno",
      name: "雪崩行動 · 薩萊諾灘頭保衛戰",
      nameEn: "OPERATION AVALANCHE · Salerno Beachhead",
      year: 1943,
      location: "義大利 · 那不勒斯以南薩萊諾灣 (Salerno, Italy)",
      flagP: "🇺🇸", flagA: "🇩🇪",
      playerSide: "盟軍第5集團軍（克拉克中將：美第6軍與英第10軍）",
      aiSide: "德國第10集團軍（維廷霍夫大將、第16裝甲師）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（11×9 棋盤）：1943年9月9日，盟軍在義大利南部薩萊諾灣搶灘登陸（雪崩行動）。德軍第16裝甲師早就佔據俯瞰海灘的環形山嶺，並出動無線電遙控導引炸彈「…",
      theme: "cassino",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c.BHB.c.m",
        ".h.t.F.t.h.",
        "B.t.h.h.t.B",
        "p.s.s.s.s.p",
        "~r~~~r~~~r~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 2), P("battleship", 7, 8), P("cruiser", 7, 4), P("cruiser", 7, 6), P("destroyer", 6, 3), P("destroyer", 6, 7), P("mtb", 5, 1), P("mtb", 5, 9), P("fighter", 8, 3), P("bomber", 8, 7), P("engineer", 3, 3), P("engineer", 3, 7), P("commando", 3, 5), P("infantry", 3, 1), P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 3, 6), P("infantry", 3, 8), P("infantry", 3, 9)],
        ai: [P("hq", 0, 5), P("artillery", 0, 2), P("artillery", 0, 8), P("mortar", 1, 2), P("mortar", 1, 8), P("tank", 0, 4), P("tank", 0, 6), P("engineer", 1, 5), P("commando", 1, 3), P("commando", 1, 7), P("infantry", 2, 0), P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 2, 8), P("infantry", 2, 10)],
      },
      zones: {"flags": [[1, 5], [2, 0], [2, 10]]},
      track: [{"label": "敵軍灘頭防禦主力", "side": "ai", "types": ["tank", "artillery", "mortar", "engineer", "commando"], "total": 9, "zeroGood": true}, {"label": "搶灘登陸地面部隊", "side": "player", "types": ["engineer", "commando", "infantry"], "total": 9}],
      turnLimit: 17,
      briefing: "1943年9月9日，盟軍在義大利南部薩萊諾灣搶灘登陸（雪崩行動）。德軍第16裝甲師早就佔據俯瞰海灘的環形山嶺，並出動無線電遙控導引炸彈「弗里茨X」攻擊盟軍艦隊！依托英國戰列艦「厭戰號」的巨炮支援，攻克俯瞰薩萊諾灣的德軍高地！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 兩棲登陸棋盤：戰列艦、重巡洋艦與魚雷快艇在海面支援，戰鬥工兵(engineer)負責清除海灘後方的雷區(x)，突破房屋(h)與戰壕(t)奪取核心陣地(F8)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [2, 0], [2, 10]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "薩萊諾登陸戰險象環生，德軍裝甲反擊一度逼近海灘不足兩英里。關鍵時刻第82空降師夜間空投灘頭，戰列艦厭戰號與英勇號貼岸齊射，終於粉碎德軍反撲並解放那不勒斯。",
      resultText: {
        win: "戰役大捷！你成功贏得了「雪崩行動 · 薩萊諾灘頭保衛戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「雪崩行動 · 薩萊諾灘頭保衛戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    northcape: {
      id: "northcape",
      name: "北角海戰 · 極夜擊沉沙恩霍斯特號",
      nameEn: "BATTLE OF THE NORTH CAPE · Sinking of Scharnhorst",
      year: 1943,
      location: "挪威海 · 北極圈北角外海 (North Cape, Arctic Ocean)",
      flagP: "🇬🇧", flagA: "🇩🇪",
      playerSide: "英國本土艦隊（弗雷澤上將：約克公爵號戰列艦與巡洋艦隊）",
      aiSide: "德國戰列艦「沙恩霍斯特號」北極襲擊編隊（貝伊少將）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（11×8 棋盤）：1943年12月26日聖誕節次日，德國高速戰列艦「沙恩霍斯特號」在北極極夜暴風雪中出擊，企圖攔截援蘇JW-55B北極船團，卻落入英國本土…",
      theme: "narvik",
      kind: "hunt",
      cols: 11, rows: 8,
      terrain: [
        "m.p~~~~~p.m",
        "~~~r~~~r~~~",
        "~~~~~~~~~~~",
        "~s~~~~~~~s~",
        "~B~~r~r~~B~",
        "~~~~~~~~~~~",
        "~~~r~~~r~~~",
        "m.p~~~~~p.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("flagship", 7, 5), P("battleship", 7, 3), P("cruiser", 7, 7), P("cruiser", 6, 4), P("destroyer", 6, 2), P("destroyer", 6, 8), P("mtb", 5, 3), P("mtb", 5, 7), P("sub", 5, 1), P("sub", 5, 9), P("fighter", 7, 4)],
        ai: [P("flagship", 0, 5), P("battleship", 0, 3), P("cruiser", 0, 7), P("cruiser", 1, 4), P("destroyer", 1, 2), P("destroyer", 1, 8), P("mtb", 2, 3), P("mtb", 2, 7), P("sub", 2, 1), P("sub", 2, 9), P("bomber", 0, 4)],
      },
      zones: {},
      track: [{"label": "敵方水面主力艦艇", "side": "ai", "types": ["flagship", "battleship", "cruiser", "destroyer"], "total": 6, "zeroGood": true}, {"label": "我方夜戰艦隊与快艇", "side": "player", "types": ["flagship", "battleship", "cruiser", "destroyer", "mtb"], "total": 8}],
      turnLimit: 15,
      briefing: "1943年12月26日聖誕節次日，德國高速戰列艦「沙恩霍斯特號」在北極極夜暴風雪中出擊，企圖攔截援蘇JW-55B北極船團，卻落入英國本土艦隊司令弗雷澤上將布下的陷阱！指揮「約克公爵號」戰列艦、重巡洋艦與驅逐艦魚雷群，在極夜狂濤中全殲敵艦隊！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×8 海峽夜戰棋盤：魚雷快艇(mtb)與潛艇(sub)均走「日」字，可穿梭於暗礁(r)與海島之間對敵方主力艦發動致命魚雷齊射！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "北角海戰是歐洲戰場最後一場戰列艦對決。英軍巡洋艦先打掉沙恩霍斯特號的前雷達使其變成「瞎子」，約克公爵號再以14吋主炮擊穿其鍋爐艙，最後由驅逐艦發射魚雷將其送入冰冷海底。",
      resultText: {
        win: "戰役大捷！你成功贏得了「北角海戰 · 極夜擊沉沙恩霍斯特號」的歷史性勝利！",
        lose: "戰局受挫……重新審視「北角海戰 · 極夜擊沉沙恩霍斯特號」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    anzio: {
      id: "anzio",
      name: "鵝卵石行動 · 安齊奧灘頭突圍",
      nameEn: "OPERATION SHINGLE · Anzio Beachhead Breakout",
      year: 1944,
      location: "義大利 · 羅馬以南安齊奧與內圖諾 (Anzio, Italy)",
      flagP: "🇺🇸", flagA: "🇩🇪",
      playerSide: "盟軍第6軍（盧卡斯、特拉斯科特少將、美第3師與英第1師）",
      aiSide: "德國第14集團軍（馬肯森大將）與「安齊奧安妮」列車炮",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（11×9 棋盤）：1944年1月，盟軍為繞過古斯塔夫防線在羅馬以南的安齊奧實施兩棲登陸，卻被凱塞林元帥調集10萬德軍圍困在狹小灘頭長達四個月。5月下旬，特…",
      theme: "cassino",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c.BHB.c.m",
        ".h.t.F.t.h.",
        "B.t.h.h.t.B",
        "p.s.s.s.s.p",
        "~r~~~r~~~r~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 8), P("battleship", 7, 2), P("cruiser", 7, 6), P("cruiser", 7, 4), P("destroyer", 6, 7), P("destroyer", 6, 3), P("mtb", 5, 9), P("mtb", 5, 1), P("fighter", 8, 7), P("bomber", 8, 3), P("engineer", 3, 7), P("engineer", 3, 3), P("commando", 3, 5), P("infantry", 3, 9), P("infantry", 3, 8), P("infantry", 3, 6), P("infantry", 3, 4), P("infantry", 3, 2), P("infantry", 3, 1)],
        ai: [P("hq", 0, 5), P("artillery", 0, 8), P("artillery", 0, 2), P("mortar", 1, 8), P("mortar", 1, 2), P("tank", 0, 6), P("tank", 0, 4), P("engineer", 1, 5), P("commando", 1, 7), P("commando", 1, 3), P("infantry", 2, 10), P("infantry", 2, 8), P("infantry", 2, 6), P("infantry", 2, 4), P("infantry", 2, 2), P("infantry", 2, 0)],
      },
      zones: {"flags": [[1, 5], [2, 10], [2, 0]]},
      track: [{"label": "敵軍灘頭防禦主力", "side": "ai", "types": ["tank", "artillery", "mortar", "engineer", "commando"], "total": 9, "zeroGood": true}, {"label": "搶灘登陸地面部隊", "side": "player", "types": ["engineer", "commando", "infantry"], "total": 9}],
      turnLimit: 17,
      briefing: "1944年1月，盟軍為繞過古斯塔夫防線在羅馬以南的安齊奧實施兩棲登陸，卻被凱塞林元帥調集10萬德軍圍困在狹小灘頭長達四個月。5月下旬，特拉斯科特將軍指揮盟軍從安齊奧灘頭發起總突圍，攻克奇斯泰爾納要塞並打通進軍羅馬的道路！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 兩棲登陸棋盤：戰列艦、重巡洋艦與魚雷快艇在海面支援，戰鬥工兵(engineer)負責清除海灘後方的雷區(x)，突破房屋(h)與戰壕(t)奪取核心陣地(F8)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [2, 10], [2, 0]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "安齊奧戰役歷時4個多月，盟軍頂住德軍數次大規模裝甲反撲與280毫米K5列車炮轟擊，最終於1944年5月23日與卡西諾方向盟軍南北呼應突圍，於6月4日解放羅馬。",
      resultText: {
        win: "戰役大捷！你成功贏得了「鵝卵石行動 · 安齊奧灘頭突圍」的歷史性勝利！",
        lose: "戰局受挫……重新審視「鵝卵石行動 · 安齊奧灘頭突圍」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    caen: {
      id: "caen",
      name: "諾曼第戰役 · 卡昂裝甲爭奪戰",
      nameEn: "BATTLE FOR CAEN · Operations Charnwood & Goodwood",
      year: 1944,
      location: "法國 · 諾曼第卡昂城與布爾蓋比嶺 (Caen, Normandy)",
      flagP: "🇬🇧", flagA: "🇩🇪",
      playerSide: "英加第2集團軍（蒙哥馬利元帥、鄧普西中將）",
      aiSide: "德軍西線裝甲集群（武裝親衛隊第1、第12裝甲師與重裝甲營）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（12×9 棋盤）：1944年6月至7月諾曼第登陸後，蒙哥馬利的英加聯軍在東翼戰略樞紐「卡昂（Caen）」吸引了德軍西線絕大多數精銳裝甲師（含米歇爾·魏特曼…",
      theme: "dday",
      kind: "zone",
      cols: 12, rows: 9,
      terrain: [
        "c.h.BHB.h..c",
        "t.B..F..B.t.",
        "x.t.h.h.t..x",
        "t.x.=.=.x.t.",
        "..=.=.=.=...",
        "f.=.l.l.=.f.",
        "..=.l.l.=...",
        "a.c.l.l.c.a.",
        "..c..H..c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("katyusha", 6, 7), P("katyusha", 6, 6), P("katyusha", 6, 4), P("tank", 5, 8), P("tank", 5, 5), P("tank", 5, 3), P("td", 6, 8), P("td", 6, 3), P("engineer", 4, 7), P("engineer", 4, 4), P("mortar", 5, 9), P("mortar", 5, 2), P("fighter", 7, 10), P("bomber", 7, 1), P("infantry", 4, 9), P("infantry", 4, 6), P("infantry", 4, 5), P("infantry", 4, 2)],
        ai: [P("hq", 0, 5), P("td", 0, 7), P("td", 0, 3), P("tank", 1, 7), P("tank", 1, 3), P("artillery", 0, 9), P("artillery", 0, 1), P("mortar", 1, 9), P("mortar", 1, 1), P("engineer", 1, 5), P("commando", 2, 7), P("commando", 2, 4), P("infantry", 2, 10), P("infantry", 2, 8), P("infantry", 2, 6), P("infantry", 2, 5), P("infantry", 2, 3), P("infantry", 2, 1)],
      },
      zones: {"flags": [[1, 5], [1, 8], [1, 2]]},
      track: [{"label": "敵軍要塞裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery", "mortar", "engineer"], "total": 9, "zeroGood": true}, {"label": "火箭炮與裝甲突擊群", "side": "player", "types": ["katyusha", "tank", "td", "engineer"], "total": 10}],
      turnLimit: 16,
      briefing: "1944年6月至7月諾曼第登陸後，蒙哥馬利的英加聯軍在東翼戰略樞紐「卡昂（Caen）」吸引了德軍西線絕大多數精銳裝甲師（含米歇爾·魏特曼的虎式坦克營）。集結「螢火蟲」驅逐戰車(td)、颱風式火箭攻擊機與重炮，突破德軍88炮防線奪取卡昂城！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "12×9 縱深突破棋盤：使用喀秋莎火箭炮(katyusha)、驅逐戰車(td)與工兵撕開敵軍雷區(x)、戰壕(t)與碉堡(B)防線，奪取核心陣地！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [1, 8], [1, 2]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "在長達一個半月的卡昂爭奪戰（葉普松、查恩伍德、古德伍德行動）中，英加聯軍牢牢釘死了德軍7個裝甲師，為西側美軍巴頓與布萊德雷發動「眼鏡蛇行動」大突破創造了決定性條件。",
      resultText: {
        win: "戰役大捷！你成功贏得了「諾曼第戰役 · 卡昂裝甲爭奪戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「諾曼第戰役 · 卡昂裝甲爭奪戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    falaise: {
      id: "falaise",
      name: "法萊斯口袋 · 封鎖夏姆博瓦死亡走廊",
      nameEn: "FALAISE POCKET · Closing the Chambois Gap",
      year: 1944,
      location: "法國 · 諾曼第法萊斯至阿讓唐 (Falaise-Argentan, France)",
      flagP: "🇵🇱", flagA: "🇩🇪",
      playerSide: "波蘭第1裝甲師（馬切克少將）與美英加合圍大軍",
      aiSide: "德軍第7集團軍與第5裝甲集團軍殘部（莫德爾元帥）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（12×10 棋盤）：1944年8月中旬，美軍從南、英加波聯軍從北向法萊斯—阿讓唐缺口形成巨大鉗形合圍，將德軍兩個集團軍困在「法萊斯口袋」中。波蘭第1裝甲師奉…",
      theme: "sedan",
      kind: "hunt",
      cols: 12, rows: 10,
      terrain: [
        "c..l.==.l..c",
        ".a.l.==.l.a.",
        "...l.==.l...",
        ".t.B.==.B.t.",
        "f..x....x..f",
        "f..x....x..f",
        ".t.B.==.B.t.",
        "...l.==.l...",
        ".a.l.==.l.a.",
        "c..l.==.l..c"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 9, 5), P("td", 8, 4), P("td", 8, 7), P("tank", 7, 2), P("tank", 7, 5), P("tank", 7, 6), P("tank", 7, 9), P("katyusha", 8, 3), P("katyusha", 8, 8), P("artillery", 9, 3), P("artillery", 9, 8), P("engineer", 6, 3), P("engineer", 6, 8), P("fighter", 8, 1), P("bomber", 8, 10), P("infantry", 6, 1), P("infantry", 6, 4), P("infantry", 6, 5), P("infantry", 6, 6), P("infantry", 6, 7), P("infantry", 6, 10)],
        ai: [P("hq", 0, 5), P("td", 1, 4), P("td", 1, 7), P("tank", 2, 2), P("tank", 2, 5), P("tank", 2, 6), P("tank", 2, 9), P("katyusha", 1, 3), P("katyusha", 1, 8), P("artillery", 0, 3), P("artillery", 0, 8), P("engineer", 3, 3), P("engineer", 3, 8), P("fighter", 1, 1), P("bomber", 1, 10), P("infantry", 3, 1), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6), P("infantry", 3, 7), P("infantry", 3, 10)],
      },
      zones: {},
      track: [{"label": "敵方裝甲與火箭炮集群", "side": "ai", "types": ["td", "tank", "katyusha"], "total": 8, "zeroGood": true}, {"label": "我方裝甲與火箭炮集群", "side": "player", "types": ["td", "tank", "katyusha"], "total": 8}],
      turnLimit: 16,
      briefing: "1944年8月中旬，美軍從南、英加波聯軍從北向法萊斯—阿讓唐缺口形成巨大鉗形合圍，將德軍兩個集團軍困在「法萊斯口袋」中。波蘭第1裝甲師奉命搶佔俯瞰德軍唯一逃生通道的262高地（權杖山），全殲企圖突圍的德軍裝甲集群！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×10 史詩級超大型裝甲棋盤：雙車道公路(=)與鐵路(l)貫穿南北，兩翼設有戰壕(t)、碉堡(B)、雷區(x)與野戰機場(a)。",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "法萊斯口袋之戰宣告了德軍諾曼第戰役的徹底崩潰。波蘭第1裝甲師在262高地孤軍頂住德軍狂暴突圍三天三夜，盟軍共俘虜德軍5萬人、擊斃1萬餘人，摧毀德軍數百輛坦克與數千輛車炮。",
      resultText: {
        win: "戰役大捷！你成功贏得了「法萊斯口袋 · 封鎖夏姆博瓦死亡走廊」的歷史性勝利！",
        lose: "戰局受挫……重新審視「法萊斯口袋 · 封鎖夏姆博瓦死亡走廊」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    dragoon: {
      id: "dragoon",
      name: "龍騎兵行動 · 南法普羅旺斯登陸",
      nameEn: "OPERATION DRAGOON · Invasion of Southern France",
      year: 1944,
      location: "法國 · 蔚藍海岸聖特羅佩至土倫 (Provence, Southern France)",
      flagP: "🇫🇷", flagA: "🇩🇪",
      playerSide: "美軍第7集團軍與法國第1集團軍（帕奇中將、塔西尼上將）",
      aiSide: "德軍第19集團軍（維澤大將）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（11×9 棋盤）：1944年8月15日，盟軍發動「龍騎兵行動」，由美軍第6軍與塔西尼將軍的自由法國B集團軍在法國南部蔚藍海岸強勢登陸！在盟軍強大海空火力掩…",
      theme: "crete",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c.BHB.c.m",
        ".h.t.F.t.h.",
        "B.t.h.h.t.B",
        "p.s.s.s.s.p",
        "~r~~~r~~~r~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 2), P("battleship", 7, 8), P("cruiser", 7, 4), P("cruiser", 7, 6), P("destroyer", 6, 3), P("destroyer", 6, 7), P("mtb", 5, 1), P("mtb", 5, 9), P("fighter", 8, 3), P("bomber", 8, 7), P("engineer", 3, 3), P("engineer", 3, 7), P("commando", 3, 5), P("infantry", 3, 1), P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 3, 6), P("infantry", 3, 8), P("infantry", 3, 9)],
        ai: [P("hq", 0, 5), P("artillery", 0, 2), P("artillery", 0, 8), P("mortar", 1, 2), P("mortar", 1, 8), P("tank", 0, 4), P("tank", 0, 6), P("engineer", 1, 5), P("commando", 1, 3), P("commando", 1, 7), P("infantry", 2, 0), P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 2, 8), P("infantry", 2, 10)],
      },
      zones: {"flags": [[1, 5], [2, 0], [2, 10]]},
      track: [{"label": "敵軍灘頭防禦主力", "side": "ai", "types": ["tank", "artillery", "mortar", "engineer", "commando"], "total": 9, "zeroGood": true}, {"label": "搶灘登陸地面部隊", "side": "player", "types": ["engineer", "commando", "infantry"], "total": 9}],
      turnLimit: 17,
      briefing: "1944年8月15日，盟軍發動「龍騎兵行動」，由美軍第6軍與塔西尼將軍的自由法國B集團軍在法國南部蔚藍海岸強勢登陸！在盟軍強大海空火力掩護下搶灘推進，迅速解放土倫與馬賽兩大深水港！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 兩棲登陸棋盤：戰列艦、重巡洋艦與魚雷快艇在海面支援，戰鬥工兵(engineer)負責清除海灘後方的雷區(x)，突破房屋(h)與戰壕(t)奪取核心陣地(F8)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [2, 0], [2, 10]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "龍騎兵行動是二戰組織最完美的兩棲登陸之一。盟軍在短短兩週內解放馬賽與土倫港，俘虜德軍逾5萬人，隨後沿羅納河谷北上與艾森豪威爾的諾曼第大軍勝利會師。",
      resultText: {
        win: "戰役大捷！你成功贏得了「龍騎兵行動 · 南法普羅旺斯登陸」的歷史性勝利！",
        lose: "戰局受挫……重新審視「龍騎兵行動 · 南法普羅旺斯登陸」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    paris: {
      id: "paris",
      name: "解放巴黎 · 勒克萊爾第2裝甲師入城",
      nameEn: "LIBERATION OF PARIS · Leclerc's 2nd Armored Division",
      year: 1944,
      location: "法國 · 巴黎塞納河與市政廳 (Paris, France)",
      flagP: "🇫🇷", flagA: "🇩🇪",
      playerSide: "自由法國第2裝甲師（勒克萊爾少將）與巴黎內地軍抵抗組織",
      aiSide: "大巴黎德軍衛戍司令部（肖爾鐵茨上將）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（11×9 棋盤）：1944年8月19日，巴黎抵抗組織（FFI）發動全城武裝起義，修築街壘與德軍激戰。勒克萊爾少將率領自由法國第2裝甲師與美軍第4步兵師火速…",
      theme: "warsaw",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "...c.H.c...",
        ".h.B.t.B.h.",
        "h.t.hFh.t.h",
        ".u.h.=.h.u.",
        "h.t..=..t.h",
        ".h...=...h.",
        "..c.=.=.c..",
        ".a..=.=..a.",
        "...c.H.c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("tank", 6, 4), P("tank", 6, 6), P("td", 7, 5), P("engineer", 5, 4), P("engineer", 5, 6), P("mortar", 6, 2), P("mortar", 6, 8), P("artillery", 7, 3), P("artillery", 7, 7), P("commando", 5, 2), P("commando", 5, 8), P("fighter", 7, 1), P("bomber", 7, 9), P("infantry", 5, 0), P("infantry", 5, 3), P("infantry", 5, 5), P("infantry", 5, 7), P("infantry", 5, 10)],
        ai: [P("hq", 0, 5), P("engineer", 2, 5), P("tank", 1, 4), P("tank", 1, 6), P("artillery", 0, 3), P("artillery", 0, 7), P("mortar", 1, 3), P("mortar", 1, 7), P("commando", 2, 2), P("commando", 2, 8), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 3, 2), P("infantry", 3, 5), P("infantry", 3, 8)],
      },
      zones: {"flags": [[2, 5], [1, 3], [1, 7]]},
      track: [{"label": "敵軍守城主力", "side": "ai", "types": ["tank", "engineer", "artillery", "mortar", "commando"], "total": 9, "zeroGood": true}, {"label": "攻城突擊兵力", "side": "player", "types": ["tank", "td", "engineer", "mortar", "commando"], "total": 11}],
      turnLimit: 16,
      briefing: "1944年8月19日，巴黎抵抗組織（FFI）發動全城武裝起義，修築街壘與德軍激戰。勒克萊爾少將率領自由法國第2裝甲師與美軍第4步兵師火速進軍巴黎！指揮謝爾曼坦克與巴黎游擊隊協同推進，攻佔協和廣場、歌劇院與莫里斯酒店德軍司令部！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 城市攻堅棋盤：敵軍利用城市房屋(h)與碉堡(B)布防；先用火炮、轟炸機與迫擊炮清除街壘，再派工兵與突擊隊奪取市政核心(F7)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 3], [1, 7]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "1944年8月25日，勒克萊爾第2裝甲師攻入巴黎中心，德軍巴黎城防司令肖爾鐵茨上將拒絕執行希特勒「焚毀巴黎」的命令並簽署投降書，戴高樂將軍次日率眾走過香榭麗舍大道。",
      resultText: {
        win: "戰役大捷！你成功贏得了「解放巴黎 · 勒克萊爾第2裝甲師入城」的歷史性勝利！",
        lose: "戰局受挫……重新審視「解放巴黎 · 勒克萊爾第2裝甲師入城」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    aachen: {
      id: "aachen",
      name: "齊格菲防線 · 亞琛城市巷戰",
      nameEn: "BATTLE OF AACHEN · First German City Captured",
      year: 1944,
      location: "德國 · 北萊茵-威斯特法倫州亞琛 (Aachen, Germany)",
      flagP: "🇺🇸", flagA: "🇩🇪",
      playerSide: "美軍第1集團軍（第1步兵師「大紅一師」與第30步兵師）",
      aiSide: "德軍第81軍與亞琛城防部隊（威爾克上校）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（11×9 棋盤）：1944年10月，美軍攻入德國本土歷史名城——查理曼大帝古都「亞琛（Aachen）」。希特勒下令死守這座德國本土第一座受威脅的大城。美軍…",
      theme: "berlin",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "...c.H.c...",
        ".h.B.t.B.h.",
        "h.t.hFh.t.h",
        ".u.h.=.h.u.",
        "h.t..=..t.h",
        ".h...=...h.",
        "..c.=.=.c..",
        ".a..=.=..a.",
        "...c.H.c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("tank", 6, 6), P("tank", 6, 4), P("td", 7, 5), P("engineer", 5, 6), P("engineer", 5, 4), P("mortar", 6, 8), P("mortar", 6, 2), P("artillery", 7, 7), P("artillery", 7, 3), P("commando", 5, 8), P("commando", 5, 2), P("fighter", 7, 9), P("bomber", 7, 1), P("infantry", 5, 10), P("infantry", 5, 7), P("infantry", 5, 5), P("infantry", 5, 3), P("infantry", 5, 0)],
        ai: [P("hq", 0, 5), P("engineer", 2, 5), P("tank", 1, 6), P("tank", 1, 4), P("artillery", 0, 7), P("artillery", 0, 3), P("mortar", 1, 7), P("mortar", 1, 3), P("commando", 2, 8), P("commando", 2, 2), P("infantry", 2, 6), P("infantry", 2, 4), P("infantry", 3, 8), P("infantry", 3, 5), P("infantry", 3, 2)],
      },
      zones: {"flags": [[2, 5], [1, 7], [1, 3]]},
      track: [{"label": "敵軍守城主力", "side": "ai", "types": ["tank", "engineer", "artillery", "mortar", "commando"], "total": 9, "zeroGood": true}, {"label": "攻城突擊兵力", "side": "player", "types": ["tank", "td", "engineer", "mortar", "commando"], "total": 11}],
      turnLimit: 16,
      briefing: "1944年10月，美軍攻入德國本土歷史名城——查理曼大帝古都「亞琛（Aachen）」。希特勒下令死守這座德國本土第一座受威脅的大城。美軍「大紅一師」第26步兵團創造了以坦克、M12自走155毫米火炮貼近直瞄轟擊房屋(h)結合工兵爆破的「敲門戰術」，逐街攻克亞琛核心！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 城市攻堅棋盤：敵軍利用城市房屋(h)與碉堡(B)布防；先用火炮、轟炸機與迫擊炮清除街壘，再派工兵與突擊隊奪取市政核心(F7)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 7], [1, 3]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "亞琛戰役（1944.10.2–10.21）是美軍在二戰歐洲戰場最慘烈的城市攻堅戰。經過三週逐屋激戰，威爾克上校於10月21日投降，亞琛成為盟軍攻克的第一座德國本土大城。",
      resultText: {
        win: "戰役大捷！你成功贏得了「齊格菲防線 · 亞琛城市巷戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「齊格菲防線 · 亞琛城市巷戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    remagen: {
      id: "remagen",
      name: "雷馬根奇蹟 · 搶渡萊茵河魯登道夫鐵橋",
      nameEn: "BATTLE OF REMAGEN · Capture of the Ludendorff Bridge",
      year: 1945,
      location: "德國 · 萊茵河畔雷馬根與埃爾佩爾高地 (Remagen, Rhine River)",
      flagP: "🇺🇸", flagA: "🇩🇪",
      playerSide: "美軍第9裝甲師（蒂默曼中尉排與「潘興」重型坦克連）",
      aiSide: "德軍萊茵河橋防部隊與埃爾佩爾高地炮兵",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（11×9 棋盤）：1945年3月7日，美軍第9裝甲師先遣隊推進至萊茵河畔小城雷馬根時，驚喜發現橫跨萊茵河的「魯登道夫鐵路大橋(b)」竟尚未被德軍炸毀！蒂默…",
      theme: "market",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "...c.H.c...",
        ".h.B.t.B.h.",
        "..t.hFh.t..",
        "~~~b~~~b~~~",
        "~~~b~~~b~~~",
        ".p..=.=..p.",
        "..h.=.=.h..",
        ".a..c.c..a.",
        "....cHc...."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("tank", 5, 7), P("tank", 5, 3), P("katyusha", 6, 6), P("katyusha", 6, 4), P("engineer", 5, 6), P("engineer", 5, 4), P("mortar", 6, 8), P("mortar", 6, 2), P("fighter", 7, 9), P("bomber", 7, 1), P("commando", 5, 8), P("commando", 5, 2), P("infantry", 5, 9), P("infantry", 5, 5), P("infantry", 5, 1)],
        ai: [P("hq", 0, 5), P("tank", 1, 6), P("tank", 1, 4), P("td", 0, 6), P("artillery", 0, 8), P("artillery", 0, 2), P("mortar", 1, 8), P("mortar", 1, 2), P("engineer", 2, 5), P("infantry", 2, 9), P("infantry", 2, 7), P("infantry", 2, 6), P("infantry", 2, 4), P("infantry", 2, 3), P("infantry", 2, 1)],
      },
      zones: {"flags": [[2, 5], [1, 7], [1, 3]]},
      track: [{"label": "敵軍北岸橋頭防線", "side": "ai", "types": ["tank", "td", "artillery", "mortar", "engineer"], "total": 8, "zeroGood": true}, {"label": "渡河突擊集團", "side": "player", "types": ["tank", "katyusha", "engineer", "commando", "infantry"], "total": 11}],
      turnLimit: 16,
      briefing: "1945年3月7日，美軍第9裝甲師先遣隊推進至萊茵河畔小城雷馬根時，驚喜發現橫跨萊茵河的「魯登道夫鐵路大橋(b)」竟尚未被德軍炸毀！蒂默曼中尉與工兵冒著德軍引爆起爆器的火光衝上大橋剪斷導爆索，並在全新M26「潘興」坦克掩護下搶奪萊茵河東岸橋頭堡！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 強渡大河棋盤：大河(~)橫貫戰場中央，僅有兩座雙車道大橋(b)可通行；利用喀秋莎火箭炮(katyusha)與空軍壓制對岸碉堡，搶奪橋頭堡！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 7], [1, 3]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "雷馬根大橋的意外奪取被艾森豪威爾譽為「價值相當於黃金重量」的奇蹟。美軍在10天內搶運6個師渡過萊茵河，徹底瓦解了希特勒依托萊茵河天險負隅頑抗的企圖。",
      resultText: {
        win: "戰役大捷！你成功贏得了「雷馬根奇蹟 · 搶渡萊茵河魯登道夫鐵橋」的歷史性勝利！",
        lose: "戰局受挫……重新審視「雷馬根奇蹟 · 搶渡萊茵河魯登道夫鐵橋」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    brest: {
      id: "brest",
      name: "巴巴羅薩行動 · 布列斯特要塞保衛戰",
      nameEn: "DEFENSE OF BREST FORTRESS · Hero Fortress on the Bug",
      year: 1941,
      location: "白俄羅斯 · 布格河畔布列斯特要塞 (Brest, Belarus)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "布列斯特要塞守備部隊（加夫里洛夫少校、福明政委、祖巴切夫大尉）",
      aiSide: "德軍第45步兵師與「卡爾」600毫米巨型臼炮",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 堅守防線（10×8 棋盤）：1941年6月22日凌晨4時15分，蘇德戰爭爆發的第一分鐘，蘇聯邊境的布列斯特要塞便遭到德軍重炮與空軍毀滅性突襲。被切斷在紅磚要塞與地下…",
      theme: "sevastopol",
      kind: "survive",
      cols: 10, rows: 8,
      terrain: [
        "c..=..=..c",
        ".u.t..t.u.",
        "t..x..x..t",
        ".t.B..B.t.",
        "m.t.FF.t.m",
        ".m.hHHh.m.",
        "~~~p~~p~~~",
        "~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 5, 4), P("artillery", 4, 4), P("artillery", 4, 5), P("mortar", 5, 3), P("mortar", 5, 6), P("engineer", 3, 3), P("engineer", 3, 6), P("commando", 4, 2), P("commando", 4, 7), P("destroyer", 6, 4), P("infantry", 3, 1), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 8)],
        ai: [P("hq", 0, 4), P("td", 0, 3), P("tank", 1, 2), P("tank", 1, 7), P("artillery", 0, 1), P("artillery", 0, 8), P("mortar", 1, 3), P("mortar", 1, 6), P("engineer", 2, 4), P("engineer", 2, 5), P("bomber", 0, 5), P("fighter", 0, 6), P("infantry", 1, 0), P("infantry", 1, 4), P("infantry", 1, 5), P("infantry", 1, 9)],
      },
      zones: {"flags": [[4, 4], [4, 5]]},
      track: [{"label": "敵軍攻城重裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery"], "total": 5, "zeroGood": true}, {"label": "要塞守備兵力", "side": "player", "types": ["artillery", "mortar", "engineer", "commando", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1941年6月22日凌晨4時15分，蘇德戰爭爆發的第一分鐘，蘇聯邊境的布列斯特要塞便遭到德軍重炮與空軍毀滅性突襲。被切斷在紅磚要塞與地下暗堡(B/t)中的數千名紅軍官兵在牆上刻下「我將死去，但決不投降！永別了，祖國！」死守要塞核心！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "要塞死守棋盤：外圍有雷區(x)、戰壕(t)與雙碉堡(B)拱衛核心旗幟(F)，後方港口(p)有驅逐艦提供艦炮支援。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[4, 4], [4, 5]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "原計畫12小時拿下的布列斯特要塞，蘇軍守軍在無水無援的情況下頑強抵抗了一個月，最後一位指揮官加夫里洛夫少校直到開戰第32天（7月23日）重傷昏迷後才被俘，戰後獲授「英雄要塞」稱號。",
      resultText: {
        win: "戰役大捷！你成功贏得了「巴巴羅薩行動 · 布列斯特要塞保衛戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「巴巴羅薩行動 · 布列斯特要塞保衛戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const f1 = st.board[4][4], f2 = st.board[4][5];
        if (f1 && f1.side === "ai" && f2 && f2.side === "ai")
          return { result: "lose", reason: "我方核心陣地或指揮部被敵軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被悉數殲滅，防線固若金湯！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功堅守陣地至最後一刻，粉碎敵軍攻勢！" };
        return null;
      },
    },
    smolensk: {
      id: "smolensk",
      name: "斯摩棱斯克會戰 · 葉利尼亞反擊與喀秋莎首秀",
      nameEn: "BATTLE OF SMOLENSK · Yelnya Salient & First Katyusha Salvo",
      year: 1941,
      location: "蘇聯 · 第聶伯河上游斯摩棱斯克與奧爾沙 (Smolensk, USSR)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯西方面軍與預備隊方面軍（鐵木辛哥、朱可夫、弗廖羅夫火箭炮連）",
      aiSide: "德國中央集團軍群（古德里安第2裝甲集群、霍特第3裝甲集群）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（12×10 棋盤）：1941年7月至9月，為阻擋古德里安與霍特的裝甲集群直撲莫斯科，蘇軍在通往莫斯科的大門「斯摩棱斯克」展開長達兩個月的血戰！7月14日，弗…",
      theme: "moscow",
      kind: "hunt",
      cols: 12, rows: 10,
      terrain: [
        "c..l.==.l..c",
        ".a.l.==.l.a.",
        "...l.==.l...",
        ".t.B.==.B.t.",
        "f..x....x..f",
        "f..x....x..f",
        ".t.B.==.B.t.",
        "...l.==.l...",
        ".a.l.==.l.a.",
        "c..l.==.l..c"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 9, 6), P("td", 8, 7), P("td", 8, 4), P("tank", 7, 9), P("tank", 7, 6), P("tank", 7, 5), P("tank", 7, 2), P("katyusha", 8, 8), P("katyusha", 8, 3), P("artillery", 9, 8), P("artillery", 9, 3), P("engineer", 6, 8), P("engineer", 6, 3), P("fighter", 8, 10), P("bomber", 8, 1), P("infantry", 6, 10), P("infantry", 6, 7), P("infantry", 6, 6), P("infantry", 6, 5), P("infantry", 6, 4), P("infantry", 6, 1)],
        ai: [P("hq", 0, 6), P("td", 1, 7), P("td", 1, 4), P("tank", 2, 9), P("tank", 2, 6), P("tank", 2, 5), P("tank", 2, 2), P("katyusha", 1, 8), P("katyusha", 1, 3), P("artillery", 0, 8), P("artillery", 0, 3), P("engineer", 3, 8), P("engineer", 3, 3), P("fighter", 1, 10), P("bomber", 1, 1), P("infantry", 3, 10), P("infantry", 3, 7), P("infantry", 3, 6), P("infantry", 3, 5), P("infantry", 3, 4), P("infantry", 3, 1)],
      },
      zones: {},
      track: [{"label": "敵方裝甲與火箭炮集群", "side": "ai", "types": ["td", "tank", "katyusha"], "total": 8, "zeroGood": true}, {"label": "我方裝甲與火箭炮集群", "side": "player", "types": ["td", "tank", "katyusha"], "total": 8}],
      turnLimit: 16,
      briefing: "1941年7月至9月，為阻擋古德里安與霍特的裝甲集群直撲莫斯科，蘇軍在通往莫斯科的大門「斯摩棱斯克」展開長達兩個月的血戰！7月14日，弗廖羅夫大尉指揮的BM-13「喀秋莎」多管火箭炮連(katyusha)首次在戰場齊射！用火箭炮與T-34坦克粉碎德軍裝甲突擊！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×10 史詩級超大型裝甲棋盤：雙車道公路(=)與鐵路(l)貫穿南北，兩翼設有戰壕(t)、碉堡(B)、雷區(x)與野戰機場(a)。",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "斯摩棱斯克會戰將德軍中央集團軍群阻滯了整整兩個月，使德軍錯失了在入冬前奪取莫斯科的最佳時機；期間朱可夫指揮的葉利尼亞反擊戰更誕生了紅軍首批「近衛師」。",
      resultText: {
        win: "戰役大捷！你成功贏得了「斯摩棱斯克會戰 · 葉利尼亞反擊與喀秋莎首秀」的歷史性勝利！",
        lose: "戰局受挫……重新審視「斯摩棱斯克會戰 · 葉利尼亞反擊與喀秋莎首秀」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    kiev: {
      id: "kiev",
      name: "基輔戰役 · 第聶伯河防線與突圍",
      nameEn: "BATTLE OF KIEV · Dnieper Defense & Breakout",
      year: 1941,
      location: "烏克蘭 · 基輔與第聶伯河流域 (Kiev, Ukraine)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯西南方面軍（吉爾波諾斯上將、巴格拉米揚少將）",
      aiSide: "德國南方集團軍群與古德里安第2裝甲集群",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（11×9 棋盤）：1941年8月至9月，蘇聯西南方面軍依托第聶伯河堅固築壘地域死守烏克蘭首府基輔，迫使希特勒將古德里安的第2裝甲集群從莫斯科方向南調合圍。…",
      theme: "stalingrad",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "...c.H.c...",
        ".h.B.t.B.h.",
        "..t.hFh.t..",
        "~~~b~~~b~~~",
        "~~~b~~~b~~~",
        ".p..=.=..p.",
        "..h.=.=.h..",
        ".a..c.c..a.",
        "....cHc...."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("tank", 5, 3), P("tank", 5, 7), P("katyusha", 6, 4), P("katyusha", 6, 6), P("engineer", 5, 4), P("engineer", 5, 6), P("mortar", 6, 2), P("mortar", 6, 8), P("fighter", 7, 1), P("bomber", 7, 9), P("commando", 5, 2), P("commando", 5, 8), P("infantry", 5, 1), P("infantry", 5, 5), P("infantry", 5, 9)],
        ai: [P("hq", 0, 5), P("tank", 1, 4), P("tank", 1, 6), P("td", 0, 4), P("artillery", 0, 2), P("artillery", 0, 8), P("mortar", 1, 2), P("mortar", 1, 8), P("engineer", 2, 5), P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 2, 7), P("infantry", 2, 9)],
      },
      zones: {"flags": [[2, 5], [1, 3], [1, 7]]},
      track: [{"label": "敵軍北岸橋頭防線", "side": "ai", "types": ["tank", "td", "artillery", "mortar", "engineer"], "total": 8, "zeroGood": true}, {"label": "渡河突擊集團", "side": "player", "types": ["tank", "katyusha", "engineer", "commando", "infantry"], "total": 11}],
      turnLimit: 16,
      briefing: "1941年8月至9月，蘇聯西南方面軍依托第聶伯河堅固築壘地域死守烏克蘭首府基輔，迫使希特勒將古德里安的第2裝甲集群從莫斯科方向南調合圍。指揮紅軍裝甲與步兵強渡河道撕開德軍合圍圈，奪取東側突圍通道橋頭堡！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 強渡大河棋盤：大河(~)橫貫戰場中央，僅有兩座雙車道大橋(b)可通行；利用喀秋莎火箭炮(katyusha)與空軍壓制對岸碉堡，搶奪橋頭堡！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 3], [1, 7]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "基輔戰役雖令蘇軍西南方面軍蒙受慘重損失（方面軍司令吉爾波諾斯上將突圍陣亡），但消耗了德軍裝甲部隊寶貴的夏季時間與摩托化壽命，巴格拉米揚等將領成功帶隊突圍。",
      resultText: {
        win: "戰役大捷！你成功贏得了「基輔戰役 · 第聶伯河防線與突圍」的歷史性勝利！",
        lose: "戰局受挫……重新審視「基輔戰役 · 第聶伯河防線與突圍」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    leningrad: {
      id: "leningrad",
      name: "列寧格勒圍城戰 · 拉多加湖生命之路",
      nameEn: "SIEGE OF LENINGRAD · Road of Life across Lake Ladoga",
      year: 1941,
      location: "蘇聯 · 列寧格勒與拉多加湖冰道/航道 (Leningrad, USSR)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "列寧格勒方面軍與拉多加湖區艦隊（朱可夫、戈沃羅夫上將）",
      aiSide: "德國北方集團軍群（勒布元帥）與芬蘭湖區艦艇",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 堅守防線（11×8 棋盤）：1941年9月，德軍切斷列寧格勒所有陸路交通，企圖以飢餓與炮火困死這座英雄城市。城內300萬軍民唯一的希望，就是橫跨拉多加湖的「生命之路…",
      theme: "narvik",
      kind: "survive",
      cols: 11, rows: 8,
      terrain: [
        "..p.h.h.p..",
        "~~~~r~r~~~~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~sBs~~~~",
        "~~~~~~~~~~~",
        "..p.BHB.p.."
      ],
      playerDir: 1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("hq", 7, 5), P("transport", 1, 8), P("transport", 1, 5), P("transport", 1, 2), P("destroyer", 2, 7), P("destroyer", 2, 3), P("cruiser", 3, 5), P("mtb", 2, 9), P("mtb", 2, 1), P("fighter", 4, 6), P("fighter", 4, 4), P("infantry", 0, 7), P("infantry", 0, 5), P("infantry", 0, 3)],
        ai: [P("flagship", 3, 10), P("battleship", 4, 10), P("cruiser", 4, 0), P("sub", 3, 8), P("sub", 3, 2), P("sub", 5, 8), P("sub", 5, 2), P("mtb", 2, 10), P("mtb", 2, 0), P("bomber", 1, 10), P("bomber", 1, 0), P("fighter", 3, 0)],
      },
      zones: {"evac": [[7, 2], [7, 3], [7, 4], [7, 5], [7, 6], [7, 7], [7, 8]], "evacLabel": "安全母港"},
      evacTarget: 3,
      track: [{"label": "護航運輸船團", "side": "player", "types": ["transport"], "total": 3}, {"label": "敵軍海空攔截群", "side": "ai", "types": ["battleship", "cruiser", "sub", "mtb", "bomber"], "total": 10, "zeroGood": true}],
      turnLimit: 15,
      briefing: "1941年9月，德軍切斷列寧格勒所有陸路交通，企圖以飢餓與炮火困死這座英雄城市。城內300萬軍民唯一的希望，就是橫跨拉多加湖的「生命之路（Road of Life）」運輸船團！指揮護航艦艇與防空戰機擊退德軍海空封鎖，將至少 3 批補給與部隊安全運抵列寧格勒！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "11×8 海空護航棋盤：護送運輸船(transport)與岸上部隊突破敵軍潛艇、魚雷快艇與轟炸機的封鎖，駛入底行安全母港(C1–I1)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of []) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "列寧格勒圍城戰持續了驚人的872天（1941.9.8–1944.1.27）。夏季靠拉多加湖船隊、冬季靠冰面卡車組成的「生命之路」運入160萬噸糧食彈藥並疏散130萬市民，蕭斯塔科維奇在圍城中譜寫了著名的《第七（列寧格勒）交響曲》。",
      resultText: {
        win: "戰役大捷！你成功贏得了「列寧格勒圍城戰 · 拉多加湖生命之路」的歷史性勝利！",
        lose: "戰局受挫……重新審視「列寧格勒圍城戰 · 拉多加湖生命之路」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const trans = piecesOf(st, "player").filter(p => p.type === "transport").length;
        if (trans === 0)
          return { result: "lose", reason: "護航運輸船團全數被擊沉，護航任務失敗。" };
        const tTypes = (st.battle.track[1] && st.battle.track[1].types) || ["sub", "battleship", "cruiser"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍海空攔截群已被徹底肅清，船團安全抵達！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功護衛運輸船團撐過敵軍封鎖線！" };
        return null;
      },
    },
    rostov: {
      id: "rostov",
      name: "羅斯托夫反擊戰 · 收復高加索門戶",
      nameEn: "BATTLE OF ROSTOV · First Major German Retreat",
      year: 1941,
      location: "蘇聯 · 頓河河口羅斯托夫 (Rostov-on-Don, USSR)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯南方面軍（鐵木辛哥元帥、哈里托諾夫第9集團軍）",
      aiSide: "德軍第1裝甲集群（克萊斯特大將、武裝親衛隊「阿道夫·希特勒警衛旗隊」師）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（11×9 棋盤）：1941年11月21日，克萊斯特的第1裝甲集群攻入頓河河口重鎮、高加索門戶——羅斯托夫。僅僅一週後，鐵木辛哥元帥指揮蘇軍第37與第9集團…",
      theme: "moscow",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "...c.H.c...",
        ".h.B.t.B.h.",
        "h.t.hFh.t.h",
        ".u.h.=.h.u.",
        "h.t..=..t.h",
        ".h...=...h.",
        "..c.=.=.c..",
        ".a..=.=..a.",
        "...c.H.c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("tank", 6, 4), P("tank", 6, 6), P("td", 7, 5), P("engineer", 5, 4), P("engineer", 5, 6), P("mortar", 6, 2), P("mortar", 6, 8), P("artillery", 7, 3), P("artillery", 7, 7), P("commando", 5, 2), P("commando", 5, 8), P("fighter", 7, 1), P("bomber", 7, 9), P("infantry", 5, 0), P("infantry", 5, 3), P("infantry", 5, 5), P("infantry", 5, 7), P("infantry", 5, 10)],
        ai: [P("hq", 0, 5), P("engineer", 2, 5), P("tank", 1, 4), P("tank", 1, 6), P("artillery", 0, 3), P("artillery", 0, 7), P("mortar", 1, 3), P("mortar", 1, 7), P("commando", 2, 2), P("commando", 2, 8), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 3, 2), P("infantry", 3, 5), P("infantry", 3, 8)],
      },
      zones: {"flags": [[2, 5], [1, 3], [1, 7]]},
      track: [{"label": "敵軍守城主力", "side": "ai", "types": ["tank", "engineer", "artillery", "mortar", "commando"], "total": 9, "zeroGood": true}, {"label": "攻城突擊兵力", "side": "player", "types": ["tank", "td", "engineer", "mortar", "commando"], "total": 11}],
      turnLimit: 16,
      briefing: "1941年11月21日，克萊斯特的第1裝甲集群攻入頓河河口重鎮、高加索門戶——羅斯托夫。僅僅一週後，鐵木辛哥元帥指揮蘇軍第37與第9集團軍踏著結冰的頓河從北翼與南岸同時發起反攻！一舉奪回羅斯托夫市中心！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 城市攻堅棋盤：敵軍利用城市房屋(h)與碉堡(B)布防；先用火炮、轟炸機與迫擊炮清除街壘，再派工兵與突擊隊奪取市政核心(F7)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 3], [1, 7]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "1941年11月29日蘇軍成功收復羅斯托夫，這是二戰爆發以來德軍首次被迫放棄已攻佔的大城市。南方集團軍群司令倫德施泰特元帥因請求後撤被希特勒解職。",
      resultText: {
        win: "戰役大捷！你成功贏得了「羅斯托夫反擊戰 · 收復高加索門戶」的歷史性勝利！",
        lose: "戰局受挫……重新審視「羅斯托夫反擊戰 · 收復高加索門戶」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    rzhev: {
      id: "rzhev",
      name: "勒熱夫戰役 · 伏爾加河源頭陣地絞肉機",
      nameEn: "BATTLES OF RZHEV · The Rzhev Meat Grinder",
      year: 1942,
      location: "蘇聯 · 莫斯科以西勒熱夫—維亞濟馬突出部 (Rzhev, USSR)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯加里寧方面軍與西方面軍（科涅夫、朱可夫大將）",
      aiSide: "德軍第9集團軍（莫德爾上將「元首的救火隊員」）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（11×9 棋盤）：1942年至1943年初，在距離莫斯科僅200公里的勒熱夫森林與沼澤突出部，蘇軍與「防禦大師」莫德爾的第9集團軍展開長達15個月的慘烈拉…",
      theme: "bulge",
      kind: "hunt",
      cols: 11, rows: 9,
      terrain: [
        "f.g..=..g.f",
        ".f.t.=.t.f.",
        "f.g.c=c.g.f",
        ".f.t.=.t.f.",
        "g.f.B=B.f.g",
        ".f.h.=.h.f.",
        "f.g..F..g.f",
        ".f.t.H.t.f.",
        "f.f..c..f.f"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 5), P("partisan", 4, 8), P("partisan", 4, 2), P("partisan", 5, 9), P("partisan", 5, 1), P("commando", 5, 7), P("commando", 5, 3), P("mortar", 6, 7), P("mortar", 6, 3), P("engineer", 6, 5), P("infantry", 3, 9), P("infantry", 3, 1), P("infantry", 5, 6), P("infantry", 5, 4)],
        ai: [P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("tank", 3, 5), P("artillery", 0, 6), P("artillery", 0, 4), P("mortar", 1, 7), P("mortar", 1, 3), P("commando", 2, 7), P("commando", 2, 3), P("infantry", 1, 9), P("infantry", 1, 1), P("infantry", 2, 6), P("infantry", 2, 4), P("infantry", 3, 6), P("infantry", 3, 4)],
      },
      zones: {"flags": [[6, 5]]},
      track: [{"label": "敵軍被圍裝甲與火炮縱隊", "side": "ai", "types": ["tank", "artillery", "mortar"], "total": 7, "zeroGood": true}, {"label": "森林游擊與突擊部隊", "side": "player", "types": ["partisan", "commando", "mortar", "engineer", "infantry"], "total": 13}],
      turnLimit: 15,
      briefing: "1942年至1943年初，在距離莫斯科僅200公里的勒熱夫森林與沼澤突出部，蘇軍與「防禦大師」莫德爾的第9集團軍展開長達15個月的慘烈拉鋸戰。利用密林(f)、沼澤(g)與游擊隊切斷德軍裝甲預備隊，殲滅勒熱夫突出部的德軍裝甲與火炮集群！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×9 密林沼澤棋盤：敵軍重裝甲車隊被困在中央單一公路(=)上，兩側森林(f)與沼澤(g)禁止裝甲進入，正是游擊隊(partisan)、突擊隊與迫擊炮分割圍殲的絕佳戰場！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "勒熱夫戰役被雙方士兵稱為「勒熱夫絞肉機」。儘管傷亡慘重，蘇軍在此牢牢吸住了德軍中央集團軍群數十個精銳師，使其無法增援南線的斯大林格勒，莫德爾最終於1943年3月執行「水牛行動」撤出突出部。",
      resultText: {
        win: "戰役大捷！你成功贏得了「勒熱夫戰役 · 伏爾加河源頭陣地絞肉機」的歷史性勝利！",
        lose: "戰局受挫……重新審視「勒熱夫戰役 · 伏爾加河源頭陣地絞肉機」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    caucasus: {
      id: "caucasus",
      name: "高加索保衛戰 · 厄爾布魯士山與巴庫通道",
      nameEn: "BATTLE OF THE CAUCASUS · Defense of the Mountain Passes",
      year: 1942,
      location: "蘇聯 · 大高加索山脈與奧爾忠尼啟則 (Caucasus Mountains, USSR)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯外高加索方面軍（秋列涅夫大將與紅軍高山步兵支隊）",
      aiSide: "德國A集團軍群（第1裝甲集團軍與第49山地軍「雪絨花」山地師）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（11×9 棋盤）：1942年夏秋，德軍發動「藍色方案」南下高加索，企圖奪取格羅茲尼與巴庫油田，德軍「雪絨花」第1山地師甚至將納粹旗插上了歐洲最高峰厄爾布魯…",
      theme: "cassino",
      kind: "hunt",
      cols: 11, rows: 9,
      terrain: [
        "m.m.c=c.m.m",
        "m.f..=..f.m",
        "m.t.B=B.t.m",
        "m.m..=..m.m",
        ".m.t.=.t.m.",
        "m.h..=..h.m",
        ".m.t.F.t.m.",
        "m..c.H.c..m",
        "m.m..c..m.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 5), P("partisan", 4, 2), P("partisan", 4, 8), P("commando", 5, 3), P("commando", 5, 7), P("mortar", 6, 3), P("mortar", 6, 7), P("engineer", 6, 5), P("artillery", 7, 4), P("artillery", 7, 6), P("infantry", 3, 1), P("infantry", 3, 9), P("infantry", 5, 4), P("infantry", 5, 6)],
        ai: [P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("td", 0, 4), P("artillery", 0, 3), P("artillery", 0, 7), P("mortar", 1, 3), P("mortar", 1, 7), P("commando", 2, 3), P("commando", 2, 7), P("infantry", 1, 2), P("infantry", 1, 8), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6)],
      },
      zones: {"flags": [[6, 5]]},
      track: [{"label": "敵軍山地縱隊主力", "side": "ai", "types": ["tank", "td", "artillery", "commando"], "total": 7, "zeroGood": true}, {"label": "關隘守軍與伏擊隊", "side": "player", "types": ["partisan", "commando", "mortar", "engineer", "infantry"], "total": 11}],
      turnLimit: 15,
      briefing: "1942年夏秋，德軍發動「藍色方案」南下高加索，企圖奪取格羅茲尼與巴庫油田，德軍「雪絨花」第1山地師甚至將納粹旗插上了歐洲最高峰厄爾布魯士山。指揮紅軍高山突擊隊與迫擊炮依托大高加索山脈隘口(m)，全殲深入山谷的德軍裝甲與山地縱隊！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×9 山隘伏擊棋盤：敵軍裝甲縱隊被限制在中央狹窄的盤山公路(=)上；兩側高山(m)僅限步兵、游擊隊、突擊隊、工兵與迫擊炮(mortar)居高臨下伏擊！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "在高加索山脈與奧爾忠尼啟則城下，蘇軍頑強阻截了德軍第1裝甲集團軍通往格羅茲尼與巴庫油田的最後一步；1943年2月，蘇軍登山隊頂著暴風雪登上厄爾布魯士山拔除納粹旗並升起蘇聯紅旗。",
      resultText: {
        win: "戰役大捷！你成功贏得了「高加索保衛戰 · 厄爾布魯士山與巴庫通道」的歷史性勝利！",
        lose: "戰局受挫……重新審視「高加索保衛戰 · 厄爾布魯士山與巴庫通道」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    uranus: {
      id: "uranus",
      name: "天王星行動 · 斯大林格勒卡拉奇大合圍",
      nameEn: "OPERATION URANUS · Encirclement at Kalach-on-Don",
      year: 1942,
      location: "蘇聯 · 頓河畔卡拉奇與斯大林格勒外圍 (Kalach-on-Don, USSR)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯西南方面軍與頓河方面軍（瓦圖京、羅科索夫斯基）",
      aiSide: "德國第6集團軍側翼與羅馬尼亞第3、第4集團軍",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（12×9 棋盤）：1942年11月19日清晨，當保盧斯的第6集團軍深陷斯大林格勒巷戰泥潭時，蘇軍3,500門火炮與喀秋莎火箭炮(katyusha)在漫天大…",
      theme: "stalingrad",
      kind: "zone",
      cols: 12, rows: 9,
      terrain: [
        "c..h.BHB.h.c",
        ".t.B..F..B.t",
        "x..t.h.h.t.x",
        ".t.x.=.=.x.t",
        "...=.=.=.=..",
        ".f.=.l.l.=.f",
        "...=.l.l.=..",
        ".a.c.l.l.c.a",
        "...c..H..c.."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 6), P("katyusha", 6, 4), P("katyusha", 6, 5), P("katyusha", 6, 7), P("tank", 5, 3), P("tank", 5, 6), P("tank", 5, 8), P("td", 6, 3), P("td", 6, 8), P("engineer", 4, 4), P("engineer", 4, 7), P("mortar", 5, 2), P("mortar", 5, 9), P("fighter", 7, 1), P("bomber", 7, 10), P("infantry", 4, 2), P("infantry", 4, 5), P("infantry", 4, 6), P("infantry", 4, 9)],
        ai: [P("hq", 0, 6), P("td", 0, 4), P("td", 0, 8), P("tank", 1, 4), P("tank", 1, 8), P("artillery", 0, 2), P("artillery", 0, 10), P("mortar", 1, 2), P("mortar", 1, 10), P("engineer", 1, 6), P("commando", 2, 4), P("commando", 2, 7), P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 6), P("infantry", 2, 8), P("infantry", 2, 10)],
      },
      zones: {"flags": [[1, 6], [1, 3], [1, 9]]},
      track: [{"label": "敵軍要塞裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery", "mortar", "engineer"], "total": 9, "zeroGood": true}, {"label": "火箭炮與裝甲突擊群", "side": "player", "types": ["katyusha", "tank", "td", "engineer"], "total": 10}],
      turnLimit: 16,
      briefing: "1942年11月19日清晨，當保盧斯的第6集團軍深陷斯大林格勒巷戰泥潭時，蘇軍3,500門火炮與喀秋莎火箭炮(katyusha)在漫天大霧中萬炮齊發，「天王星行動」正式打響！指揮T-34坦克集群撕開軸心國兩翼防線，直插頓河重鎮「卡拉奇」完成合圍！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "12×9 縱深突破棋盤：使用喀秋莎火箭炮(katyusha)、驅逐戰車(td)與工兵撕開敵軍雷區(x)、戰壕(t)與碉堡(B)防線，奪取核心陣地！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 6], [1, 3], [1, 9]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "天王星行動僅用5天時間，南北兩路蘇軍裝甲軍便在頓河畔卡拉奇大橋勝利會師，將保盧斯第6集團軍30萬大軍徹底鎖死在斯大林格勒包圍圈內，成為整個二戰的戰略轉折點。",
      resultText: {
        win: "戰役大捷！你成功贏得了「天王星行動 · 斯大林格勒卡拉奇大合圍」的歷史性勝利！",
        lose: "戰局受挫……重新審視「天王星行動 · 斯大林格勒卡拉奇大合圍」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    kharkov: {
      id: "kharkov",
      name: "哈爾科夫戰役 · 頓涅茨河裝甲激戰",
      nameEn: "BATTLES OF KHARKOV · Donets Basin Armored Clash",
      year: 1943,
      location: "烏克蘭 · 哈爾科夫與別爾哥羅德走廊 (Kharkov, Ukraine)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯草原方面軍與沃羅涅日方面軍（科涅夫、瓦圖京大將）",
      aiSide: "德國南方集團軍群（曼施坦因元帥、武裝親衛隊第2裝甲軍）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（12×10 棋盤）：1943年春至8月，烏克蘭第二大城、工業與交通樞紐「哈爾科夫」四度易手。在庫斯克會戰後的「魯緬采夫元帥行動」中，科涅夫與瓦圖京指揮大批T…",
      theme: "kursk",
      kind: "hunt",
      cols: 12, rows: 10,
      terrain: [
        "c..l.==.l..c",
        ".a.l.==.l.a.",
        "...l.==.l...",
        ".t.B.==.B.t.",
        "f..x....x..f",
        "f..x....x..f",
        ".t.B.==.B.t.",
        "...l.==.l...",
        ".a.l.==.l.a.",
        "c..l.==.l..c"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 9, 5), P("td", 8, 4), P("td", 8, 7), P("tank", 7, 2), P("tank", 7, 5), P("tank", 7, 6), P("tank", 7, 9), P("katyusha", 8, 3), P("katyusha", 8, 8), P("artillery", 9, 3), P("artillery", 9, 8), P("engineer", 6, 3), P("engineer", 6, 8), P("fighter", 8, 1), P("bomber", 8, 10), P("infantry", 6, 1), P("infantry", 6, 4), P("infantry", 6, 5), P("infantry", 6, 6), P("infantry", 6, 7), P("infantry", 6, 10)],
        ai: [P("hq", 0, 5), P("td", 1, 4), P("td", 1, 7), P("tank", 2, 2), P("tank", 2, 5), P("tank", 2, 6), P("tank", 2, 9), P("katyusha", 1, 3), P("katyusha", 1, 8), P("artillery", 0, 3), P("artillery", 0, 8), P("engineer", 3, 3), P("engineer", 3, 8), P("fighter", 1, 1), P("bomber", 1, 10), P("infantry", 3, 1), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6), P("infantry", 3, 7), P("infantry", 3, 10)],
      },
      zones: {},
      track: [{"label": "敵方裝甲與火箭炮集群", "side": "ai", "types": ["td", "tank", "katyusha"], "total": 8, "zeroGood": true}, {"label": "我方裝甲與火箭炮集群", "side": "player", "types": ["td", "tank", "katyusha"], "total": 8}],
      turnLimit: 16,
      briefing: "1943年春至8月，烏克蘭第二大城、工業與交通樞紐「哈爾科夫」四度易手。在庫斯克會戰後的「魯緬采夫元帥行動」中，科涅夫與瓦圖京指揮大批T-34坦克、SU-152驅逐戰車(td)與喀秋莎火箭炮，與曼施坦因的裝甲軍展開正面決戰！全殲德軍裝甲集群！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×10 史詩級超大型裝甲棋盤：雙車道公路(=)與鐵路(l)貫穿南北，兩翼設有戰壕(t)、碉堡(B)、雷區(x)與野戰機場(a)。",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "1943年2月至3月曼施坦因曾以「反手一擊」重奪哈爾科夫；但同年8月23日，蘇軍在魯緬采夫行動中徹底解放哈爾科夫，德軍自此在東線永遠失去了戰略主動權。",
      resultText: {
        win: "戰役大捷！你成功贏得了「哈爾科夫戰役 · 頓涅茨河裝甲激戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「哈爾科夫戰役 · 頓涅茨河裝甲激戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    dnieper: {
      id: "dnieper",
      name: "強渡第聶伯河 · 衝破東方壁壘",
      nameEn: "BATTLE OF THE DNIEPER · Storming the Eastern Wall",
      year: 1943,
      location: "烏克蘭 · 第聶伯河布克林與留捷日橋頭堡 (Dnieper River, Ukraine)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯四大方面軍（瓦圖京、科涅夫、羅科索夫斯基、馬利諾夫斯基）",
      aiSide: "德國南方與中央集團軍群「東方壁壘」防線",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（11×9 棋盤）：1943年9月，希特勒企圖依靠歐洲第三大河——寬達數公里的「第聶伯河(~)」構築所謂牢不可破的「東方壁壘（Ostwall）」。蘇軍上百萬…",
      theme: "sedan",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "...c.H.c...",
        ".h.B.t.B.h.",
        "..t.hFh.t..",
        "~~~b~~~b~~~",
        "~~~b~~~b~~~",
        ".p..=.=..p.",
        "..h.=.=.h..",
        ".a..c.c..a.",
        "....cHc...."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("tank", 5, 7), P("tank", 5, 3), P("katyusha", 6, 6), P("katyusha", 6, 4), P("engineer", 5, 6), P("engineer", 5, 4), P("mortar", 6, 8), P("mortar", 6, 2), P("fighter", 7, 9), P("bomber", 7, 1), P("commando", 5, 8), P("commando", 5, 2), P("infantry", 5, 9), P("infantry", 5, 5), P("infantry", 5, 1)],
        ai: [P("hq", 0, 5), P("tank", 1, 6), P("tank", 1, 4), P("td", 0, 6), P("artillery", 0, 8), P("artillery", 0, 2), P("mortar", 1, 8), P("mortar", 1, 2), P("engineer", 2, 5), P("infantry", 2, 9), P("infantry", 2, 7), P("infantry", 2, 6), P("infantry", 2, 4), P("infantry", 2, 3), P("infantry", 2, 1)],
      },
      zones: {"flags": [[2, 5], [1, 7], [1, 3]]},
      track: [{"label": "敵軍北岸橋頭防線", "side": "ai", "types": ["tank", "td", "artillery", "mortar", "engineer"], "total": 8, "zeroGood": true}, {"label": "渡河突擊集團", "side": "player", "types": ["tank", "katyusha", "engineer", "commando", "infantry"], "total": 11}],
      turnLimit: 16,
      briefing: "1943年9月，希特勒企圖依靠歐洲第三大河——寬達數公里的「第聶伯河(~)」構築所謂牢不可破的「東方壁壘（Ostwall）」。蘇軍上百萬大軍在1,400公里寬的河面上同時發起強渡！用喀秋莎火箭炮掩護工兵與坦克奪取西岸布克林與留捷日橋頭堡！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 強渡大河棋盤：大河(~)橫貫戰場中央，僅有兩座雙車道大橋(b)可通行；利用喀秋莎火箭炮(katyusha)與空軍壓制對岸碉堡，搶奪橋頭堡！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 7], [1, 3]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "強渡第聶伯河戰役是二戰規模最宏大的河川攻防戰，雙方參戰兵力達400萬人。蘇軍共建立23個西岸橋頭堡並於11月6日解放基輔，2,438名紅軍官兵因強渡第聶伯河獲授「蘇聯英雄」金星勳章。",
      resultText: {
        win: "戰役大捷！你成功贏得了「強渡第聶伯河 · 衝破東方壁壘」的歷史性勝利！",
        lose: "戰局受挫……重新審視「強渡第聶伯河 · 衝破東方壁壘」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    korsun: {
      id: "korsun",
      name: "科爾孫-契爾卡塞口袋 · 第聶伯河小斯大林格勒",
      nameEn: "KORSUN-CHERKASSY POCKET · Little Stalingrad on the Dnieper",
      year: 1944,
      location: "烏克蘭 · 科爾孫—契爾卡塞泥濘谷地 (Korsun-Cherkassy, Ukraine)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯烏克蘭第1與第2方面軍（科涅夫元帥、瓦圖京大將）",
      aiSide: "德軍「施特默爾曼集團」（第11軍、第42軍與「維京」裝甲師）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（11×9 棋盤）：1944年1月底至2月，蘇軍在烏克蘭科爾孫—契爾卡塞地區合圍了德軍6萬餘人的「施特默爾曼集團」。在春季融雪化凍形成的齊膝深泥濘沼澤(g)…",
      theme: "bulge",
      kind: "hunt",
      cols: 11, rows: 9,
      terrain: [
        "f.g..=..g.f",
        ".f.t.=.t.f.",
        "f.g.c=c.g.f",
        ".f.t.=.t.f.",
        "g.f.B=B.f.g",
        ".f.h.=.h.f.",
        "f.g..F..g.f",
        ".f.t.H.t.f.",
        "f.f..c..f.f"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 5), P("partisan", 4, 2), P("partisan", 4, 8), P("partisan", 5, 1), P("partisan", 5, 9), P("commando", 5, 3), P("commando", 5, 7), P("mortar", 6, 3), P("mortar", 6, 7), P("engineer", 6, 5), P("infantry", 3, 1), P("infantry", 3, 9), P("infantry", 5, 4), P("infantry", 5, 6)],
        ai: [P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("tank", 3, 5), P("artillery", 0, 4), P("artillery", 0, 6), P("mortar", 1, 3), P("mortar", 1, 7), P("commando", 2, 3), P("commando", 2, 7), P("infantry", 1, 1), P("infantry", 1, 9), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 3, 4), P("infantry", 3, 6)],
      },
      zones: {"flags": [[6, 5]]},
      track: [{"label": "敵軍被圍裝甲與火炮縱隊", "side": "ai", "types": ["tank", "artillery", "mortar"], "total": 7, "zeroGood": true}, {"label": "森林游擊與突擊部隊", "side": "player", "types": ["partisan", "commando", "mortar", "engineer", "infantry"], "total": 13}],
      turnLimit: 15,
      briefing: "1944年1月底至2月，蘇軍在烏克蘭科爾孫—契爾卡塞地區合圍了德軍6萬餘人的「施特默爾曼集團」。在春季融雪化凍形成的齊膝深泥濘沼澤(g)與暴風雪中，從兩翼森林發起總攻，全殲企圖向利相卡突圍的德軍裝甲與火炮縱隊！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×9 密林沼澤棋盤：敵軍重裝甲車隊被困在中央單一公路(=)上，兩側森林(f)與沼澤(g)禁止裝甲進入，正是游擊隊(partisan)、突擊隊與迫擊炮分割圍殲的絕佳戰場！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "科爾孫-契爾卡塞戰役中，德軍被圍部隊在2月16日暴風雪夜強行突圍時遭到蘇軍坦克與哥薩克騎兵碾壓，司令施特默爾曼上將陣亡，所有重武器與坦克全部丟棄在格尼洛伊季키奇河中，科涅夫因此役晉升蘇聯元帥。",
      resultText: {
        win: "戰役大捷！你成功贏得了「科爾孫-契爾卡塞口袋 · 第聶伯河小斯大林格勒」的歷史性勝利！",
        lose: "戰局受挫……重新審視「科爾孫-契爾卡塞口袋 · 第聶伯河小斯大林格勒」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    bagration: {
      id: "bagration",
      name: "巴格拉基昂行動 · 白俄羅斯明斯克大合圍",
      nameEn: "OPERATION BAGRATION · Destruction of Army Group Centre",
      year: 1944,
      location: "白俄羅斯 · 維捷布斯克、博布魯伊斯克至明斯克 (Minsk, Belarus)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯白俄羅斯第1、第2、第3與波羅的海第1方面軍（朱可夫、華西列夫斯基、羅科索夫斯基）",
      aiSide: "德國中央集團軍群（布施元帥、莫德爾元帥）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（12×9 棋盤）：1944年6月22日（蘇德戰爭爆發三週年紀念日），蘇軍集結240萬大軍、5,200輛坦克與3.6萬門火炮火箭炮，發動代號「巴格拉基昂」的…",
      theme: "kursk",
      kind: "zone",
      cols: 12, rows: 9,
      terrain: [
        "c.h.BHB.h..c",
        "t.B..F..B.t.",
        "x.t.h.h.t..x",
        "t.x.=.=.x.t.",
        "..=.=.=.=...",
        "f.=.l.l.=.f.",
        "..=.l.l.=...",
        "a.c.l.l.c.a.",
        "..c..H..c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("katyusha", 6, 7), P("katyusha", 6, 6), P("katyusha", 6, 4), P("tank", 5, 8), P("tank", 5, 5), P("tank", 5, 3), P("td", 6, 8), P("td", 6, 3), P("engineer", 4, 7), P("engineer", 4, 4), P("mortar", 5, 9), P("mortar", 5, 2), P("fighter", 7, 10), P("bomber", 7, 1), P("infantry", 4, 9), P("infantry", 4, 6), P("infantry", 4, 5), P("infantry", 4, 2)],
        ai: [P("hq", 0, 5), P("td", 0, 7), P("td", 0, 3), P("tank", 1, 7), P("tank", 1, 3), P("artillery", 0, 9), P("artillery", 0, 1), P("mortar", 1, 9), P("mortar", 1, 1), P("engineer", 1, 5), P("commando", 2, 7), P("commando", 2, 4), P("infantry", 2, 10), P("infantry", 2, 8), P("infantry", 2, 6), P("infantry", 2, 5), P("infantry", 2, 3), P("infantry", 2, 1)],
      },
      zones: {"flags": [[1, 5], [1, 8], [1, 2]]},
      track: [{"label": "敵軍要塞裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery", "mortar", "engineer"], "total": 9, "zeroGood": true}, {"label": "火箭炮與裝甲突擊群", "side": "player", "types": ["katyusha", "tank", "td", "engineer"], "total": 10}],
      turnLimit: 16,
      briefing: "1944年6月22日（蘇德戰爭爆發三週年紀念日），蘇軍集結240萬大軍、5,200輛坦克與3.6萬門火炮火箭炮，發動代號「巴格拉基昂」的戰略總攻！羅科索夫斯基更創造性地讓工兵在沼澤鋪設木排路供坦克奇襲。全面突破防線並攻克明斯克核心據點！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "12×9 縱深突破棋盤：使用喀秋莎火箭炮(katyusha)、驅逐戰車(td)與工兵撕開敵軍雷區(x)、戰壕(t)與碉堡(B)防線，奪取核心陣地！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [1, 8], [1, 2]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "巴格拉基昂行動是德國國防軍在二戰中最慘重的單次戰役失敗。短短兩個月內，德國中央集團軍群28個師被徹底抹去，損失逾45萬人，蘇軍一舉收復白俄羅斯全境並推進至華沙城下。",
      resultText: {
        win: "戰役大捷！你成功贏得了「巴格拉基昂行動 · 白俄羅斯明斯克大合圍」的歷史性勝利！",
        lose: "戰局受挫……重新審視「巴格拉基昂行動 · 白俄羅斯明斯克大合圍」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    vilnius: {
      id: "vilnius",
      name: "維爾紐斯戰役 · 鐵路樞紐與城市解放",
      nameEn: "BATTLE OF VILNIUS · Storming the Baltic Rail Hub",
      year: 1944,
      location: "立陶宛 · 維爾紐斯鐵路樞紐與舊城 (Vilnius, Lithuania)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯白俄羅斯第3方面軍（切爾尼亞霍夫斯基大將）與抵抗游擊隊",
      aiSide: "德軍維爾紐斯「堅固地域」守備集團（施塔赫爾少將）與鐵道裝甲部隊",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 殲滅主力（11×8 棋盤）：1944年7月，蘇軍近衛第5坦克集團軍與地下抵抗游擊隊(partisan)夾擊波羅的海重要鐵路樞紐——立陶宛首都維爾紐斯。德軍依託鐵路幹…",
      theme: "warsaw",
      kind: "hunt",
      cols: 11, rows: 8,
      terrain: [
        "m.f..l..f.m",
        ".h.c.l.c.h.",
        "l.l.lBl.l.l",
        ".x.t.l.t.x.",
        "f.h..l..h.f",
        ".m.t.l.t.m.",
        "..f.hHh.f..",
        "m..c.l.c..m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 6, 5), P("partisan", 4, 1), P("partisan", 4, 9), P("partisan", 5, 3), P("partisan", 5, 7), P("engineer", 5, 4), P("engineer", 5, 6), P("mortar", 6, 3), P("mortar", 6, 7), P("artillery", 7, 4), P("artillery", 7, 6), P("infantry", 4, 3), P("infantry", 4, 5), P("infantry", 4, 7)],
        ai: [P("hq", 0, 5), P("armoredtrain", 2, 5), P("armoredtrain", 1, 5), P("tank", 2, 2), P("tank", 2, 8), P("artillery", 0, 3), P("artillery", 0, 7), P("engineer", 2, 4), P("engineer", 2, 6), P("infantry", 1, 2), P("infantry", 1, 4), P("infantry", 1, 6), P("infantry", 1, 8), P("infantry", 3, 3), P("infantry", 3, 7)],
      },
      zones: {"flags": [[2, 5]]},
      track: [{"label": "敵軍裝甲列車與戰車", "side": "ai", "types": ["armoredtrain", "tank"], "total": 4, "zeroGood": true}, {"label": "破襲游擊隊與工兵", "side": "player", "types": ["partisan", "engineer", "mortar", "infantry"], "total": 11}],
      turnLimit: 15,
      briefing: "1944年7月，蘇軍近衛第5坦克集團軍與地下抵抗游擊隊(partisan)夾擊波羅的海重要鐵路樞紐——立陶宛首都維爾紐斯。德軍依託鐵路幹線與裝甲列車(armoredtrain)負隅頑抗。指揮游擊隊、工兵與炮兵摧毀德軍裝甲列車與坦克，解放維爾紐斯！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "鐵路破襲戰：敵軍擁有火力強大的「裝甲列車」(armoredtrain，走米字直線與斜線)；善用游擊隊(partisan)與工兵穿越雷區(x)、山地(m)與房屋(h)近身奇襲！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "維爾紐斯戰役（1944.7.7–7.13）中，年僅37歲的蘇軍最年輕方面軍司令切爾尼亞霍夫斯基大將指揮坦克軍完成合圍，經一週巷戰全殲城內德軍1.3萬人，打通了進軍東普魯士的門戶。",
      resultText: {
        win: "戰役大捷！你成功贏得了「維爾紐斯戰役 · 鐵路樞紐與城市解放」的歷史性勝利！",
        lose: "戰局受挫……重新審視「維爾紐斯戰役 · 鐵路樞紐與城市解放」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    jassy: {
      id: "jassy",
      name: "雅西-奇西瑙攻勢 · 巴爾幹門戶大突破",
      nameEn: "JASSY-KISHINEV OFFENSIVE · Collapse of the Axis Balkan Front",
      year: 1944,
      location: "摩爾多瓦與羅馬尼亞 · 普魯特河與雅西 (Iași-Chișinău)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯烏克蘭第2與第3方面軍（馬利諾夫斯基、托爾布欣大將）",
      aiSide: "德國南烏克蘭集團軍群（弗里斯納大將、德第6集團軍重建部）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（12×9 棋盤）：1944年8月20日，蘇軍烏克蘭第2、第3方面軍以每公里超過240門火炮與喀秋莎火箭炮的驚人密度，猛轟守衛巴爾幹與普洛耶什蒂油田門戶的德…",
      theme: "sevastopol",
      kind: "zone",
      cols: 12, rows: 9,
      terrain: [
        "c..h.BHB.h.c",
        ".t.B..F..B.t",
        "x..t.h.h.t.x",
        ".t.x.=.=.x.t",
        "...=.=.=.=..",
        ".f.=.l.l.=.f",
        "...=.l.l.=..",
        ".a.c.l.l.c.a",
        "...c..H..c.."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 6), P("katyusha", 6, 4), P("katyusha", 6, 5), P("katyusha", 6, 7), P("tank", 5, 3), P("tank", 5, 6), P("tank", 5, 8), P("td", 6, 3), P("td", 6, 8), P("engineer", 4, 4), P("engineer", 4, 7), P("mortar", 5, 2), P("mortar", 5, 9), P("fighter", 7, 1), P("bomber", 7, 10), P("infantry", 4, 2), P("infantry", 4, 5), P("infantry", 4, 6), P("infantry", 4, 9)],
        ai: [P("hq", 0, 6), P("td", 0, 4), P("td", 0, 8), P("tank", 1, 4), P("tank", 1, 8), P("artillery", 0, 2), P("artillery", 0, 10), P("mortar", 1, 2), P("mortar", 1, 10), P("engineer", 1, 6), P("commando", 2, 4), P("commando", 2, 7), P("infantry", 2, 1), P("infantry", 2, 3), P("infantry", 2, 5), P("infantry", 2, 6), P("infantry", 2, 8), P("infantry", 2, 10)],
      },
      zones: {"flags": [[1, 6], [1, 3], [1, 9]]},
      track: [{"label": "敵軍要塞裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery", "mortar", "engineer"], "total": 9, "zeroGood": true}, {"label": "火箭炮與裝甲突擊群", "side": "player", "types": ["katyusha", "tank", "td", "engineer"], "total": 10}],
      turnLimit: 16,
      briefing: "1944年8月20日，蘇軍烏克蘭第2、第3方面軍以每公里超過240門火炮與喀秋莎火箭炮的驚人密度，猛轟守衛巴爾幹與普洛耶什蒂油田門戶的德羅聯軍防線！指揮火箭炮與坦克集群一舉撕開防線，奪取雅西與奇西瑙核心要塞！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "12×9 縱深突破棋盤：使用喀秋莎火箭炮(katyusha)、驅逐戰車(td)與工兵撕開敵軍雷區(x)、戰壕(t)與碉堡(B)防線，奪取核心陣地！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 6], [1, 3], [1, 9]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "雅西-奇西瑙攻勢堪稱蘇軍「坎尼式合圍」的巔峰之作：短短10天內全殲重建後的德國第6集團軍18個師，促使羅馬尼亞與保加利亞相繼倒戈加入同盟國，德軍徹底失去普洛耶什蒂油田。",
      resultText: {
        win: "戰役大捷！你成功贏得了「雅西-奇西瑙攻勢 · 巴爾幹門戶大突破」的歷史性勝利！",
        lose: "戰局受挫……重新審視「雅西-奇西瑙攻勢 · 巴爾幹門戶大突破」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    budapest: {
      id: "budapest",
      name: "布達佩斯圍城戰 · 多瑙河雙子城血戰",
      nameEn: "SIEGE OF BUDAPEST · Battle for the Danube Twin Cities",
      year: 1944,
      location: "匈牙利 · 多瑙河兩岸佩斯城與布達王宮山 (Budapest, Hungary)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯烏克蘭第2與第3方面軍（馬利諾夫斯基元帥、托爾布欣元帥）",
      aiSide: "德匈布達佩斯守備軍團（普費弗-維爾登布魯赫上將與SS裝甲軍）",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 攻堅奪點（11×9 棋盤）：1944年12月至1945年2月，蘇軍合圍多瑙河畔的匈牙利首都布達佩斯。德軍與匈牙利箭十字黨炸毀多瑙河全部大橋，依託佩斯街區房屋(h)與…",
      theme: "berlin",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "...c.H.c...",
        ".h.B.t.B.h.",
        "h.t.hFh.t.h",
        ".u.h.=.h.u.",
        "h.t..=..t.h",
        ".h...=...h.",
        "..c.=.=.c..",
        ".a..=.=..a.",
        "...c.H.c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("tank", 6, 6), P("tank", 6, 4), P("td", 7, 5), P("engineer", 5, 6), P("engineer", 5, 4), P("mortar", 6, 8), P("mortar", 6, 2), P("artillery", 7, 7), P("artillery", 7, 3), P("commando", 5, 8), P("commando", 5, 2), P("fighter", 7, 9), P("bomber", 7, 1), P("infantry", 5, 10), P("infantry", 5, 7), P("infantry", 5, 5), P("infantry", 5, 3), P("infantry", 5, 0)],
        ai: [P("hq", 0, 5), P("engineer", 2, 5), P("tank", 1, 6), P("tank", 1, 4), P("artillery", 0, 7), P("artillery", 0, 3), P("mortar", 1, 7), P("mortar", 1, 3), P("commando", 2, 8), P("commando", 2, 2), P("infantry", 2, 6), P("infantry", 2, 4), P("infantry", 3, 8), P("infantry", 3, 5), P("infantry", 3, 2)],
      },
      zones: {"flags": [[2, 5], [1, 7], [1, 3]]},
      track: [{"label": "敵軍守城主力", "side": "ai", "types": ["tank", "engineer", "artillery", "mortar", "commando"], "total": 9, "zeroGood": true}, {"label": "攻城突擊兵力", "side": "player", "types": ["tank", "td", "engineer", "mortar", "commando"], "total": 11}],
      turnLimit: 16,
      briefing: "1944年12月至1945年2月，蘇軍合圍多瑙河畔的匈牙利首都布達佩斯。德軍與匈牙利箭十字黨炸毀多瑙河全部大橋，依託佩斯街區房屋(h)與布達城堡山地下掩體(B)死戰，外圍德軍更發動三次「康拉德行動」裝甲解圍。突破街壘攻克布達王宮核心！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 城市攻堅棋盤：敵軍利用城市房屋(h)與碉堡(B)布防；先用火炮、轟炸機與迫擊炮清除街壘，再派工兵與突擊隊奪取市政核心(F7)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 7], [1, 3]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "長達50天的布達佩斯圍城戰慘烈程度僅次於斯大林格勒與柏林。蘇軍頂住德軍第4裝甲軍三次猛烈解圍攻勢，最終於1945年2月13日攻克布達城堡山，殲俘軸心國守軍逾13萬人。",
      resultText: {
        win: "戰役大捷！你成功贏得了「布達佩斯圍城戰 · 多瑙河雙子城血戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「布達佩斯圍城戰 · 多瑙河雙子城血戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    konigsberg: {
      id: "konigsberg",
      name: "東普魯士戰役 · 柯尼斯堡要塞攻堅戰",
      nameEn: "BATTLE OF KÖNIGSBERG · Storming the East Prussian Citadel",
      year: 1945,
      location: "東普魯士 · 柯尼斯堡（今加里寧格勒） (Königsberg, East Prussia)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯白俄羅斯第3方面軍（華西列夫斯基元帥、巴格拉米揚大將）",
      aiSide: "德軍柯尼斯堡要塞司令部（拉施步兵上將）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（11×9 棋盤）：1945年4月，蘇軍圍攻普魯士王國龍興之地、擁有內外兩道環形共15座巨型稜堡的「柯尼斯堡要塞」。華西列夫斯基元帥集中5,000門重炮與2…",
      theme: "westerplatte",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "...c.H.c...",
        ".h.B.t.B.h.",
        "h.t.hFh.t.h",
        ".u.h.=.h.u.",
        "h.t..=..t.h",
        ".h...=...h.",
        "..c.=.=.c..",
        ".a..=.=..a.",
        "...c.H.c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("tank", 6, 4), P("tank", 6, 6), P("td", 7, 5), P("engineer", 5, 4), P("engineer", 5, 6), P("mortar", 6, 2), P("mortar", 6, 8), P("artillery", 7, 3), P("artillery", 7, 7), P("commando", 5, 2), P("commando", 5, 8), P("fighter", 7, 1), P("bomber", 7, 9), P("infantry", 5, 0), P("infantry", 5, 3), P("infantry", 5, 5), P("infantry", 5, 7), P("infantry", 5, 10)],
        ai: [P("hq", 0, 5), P("engineer", 2, 5), P("tank", 1, 4), P("tank", 1, 6), P("artillery", 0, 3), P("artillery", 0, 7), P("mortar", 1, 3), P("mortar", 1, 7), P("commando", 2, 2), P("commando", 2, 8), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 3, 2), P("infantry", 3, 5), P("infantry", 3, 8)],
      },
      zones: {"flags": [[2, 5], [1, 3], [1, 7]]},
      track: [{"label": "敵軍守城主力", "side": "ai", "types": ["tank", "engineer", "artillery", "mortar", "commando"], "total": 9, "zeroGood": true}, {"label": "攻城突擊兵力", "side": "player", "types": ["tank", "td", "engineer", "mortar", "commando"], "total": 11}],
      turnLimit: 16,
      briefing: "1945年4月，蘇軍圍攻普魯士王國龍興之地、擁有內外兩道環形共15座巨型稜堡的「柯尼斯堡要塞」。華西列夫斯基元帥集中5,000門重炮與2,400架戰機連轟四天後，發起四天三夜的雷霆總攻！摧毀外圍稜堡(B)並奪取柯尼斯堡市中心！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 城市攻堅棋盤：敵軍利用城市房屋(h)與碉堡(B)布防；先用火炮、轟炸機與迫擊炮清除街壘，再派工兵與突擊隊奪取市政核心(F7)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 3], [1, 7]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "柯尼斯堡攻堅戰（1945.4.6–4.9）是二戰後期現代化攻城戰的典範。蘇軍以步坦炮工協同突擊群在短短80小時內攻陷這座百年要塞，拉施上將率9萬殘部投降，希特勒聞訊暴怒缺席判處拉施死刑。",
      resultText: {
        win: "戰役大捷！你成功贏得了「東普魯士戰役 · 柯尼斯堡要塞攻堅戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「東普魯士戰役 · 柯尼斯堡要塞攻堅戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    seelow: {
      id: "seelow",
      name: "柏林前哨戰 · 澤洛高地探照燈夜戰",
      nameEn: "BATTLE OF THE SEELOW HEIGHTS · Gates of Berlin",
      year: 1945,
      location: "德國 · 奧得河西岸澤洛高地 (Seelow Heights, Germany)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯白俄羅斯第1方面軍（朱可夫元帥、崔可夫近衛第8集團軍）",
      aiSide: "德國維斯瓦河集團軍群第9集團軍（海因里希大將）",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 攻堅奪點（12×9 棋盤）：1945年4月16日凌晨3時，距離柏林僅60公里的奧得河西岸「澤洛高地」前，朱可夫元帥一聲令下，9,000門火炮與喀秋莎火箭炮同時怒吼，…",
      theme: "berlin",
      kind: "zone",
      cols: 12, rows: 9,
      terrain: [
        "c.h.BHB.h..c",
        "t.B..F..B.t.",
        "x.t.h.h.t..x",
        "t.x.=.=.x.t.",
        "..=.=.=.=...",
        "f.=.l.l.=.f.",
        "..=.l.l.=...",
        "a.c.l.l.c.a.",
        "..c..H..c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("katyusha", 6, 7), P("katyusha", 6, 6), P("katyusha", 6, 4), P("tank", 5, 8), P("tank", 5, 5), P("tank", 5, 3), P("td", 6, 8), P("td", 6, 3), P("engineer", 4, 7), P("engineer", 4, 4), P("mortar", 5, 9), P("mortar", 5, 2), P("fighter", 7, 10), P("bomber", 7, 1), P("infantry", 4, 9), P("infantry", 4, 6), P("infantry", 4, 5), P("infantry", 4, 2)],
        ai: [P("hq", 0, 5), P("td", 0, 7), P("td", 0, 3), P("tank", 1, 7), P("tank", 1, 3), P("artillery", 0, 9), P("artillery", 0, 1), P("mortar", 1, 9), P("mortar", 1, 1), P("engineer", 1, 5), P("commando", 2, 7), P("commando", 2, 4), P("infantry", 2, 10), P("infantry", 2, 8), P("infantry", 2, 6), P("infantry", 2, 5), P("infantry", 2, 3), P("infantry", 2, 1)],
      },
      zones: {"flags": [[1, 5], [1, 8], [1, 2]]},
      track: [{"label": "敵軍要塞裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery", "mortar", "engineer"], "total": 9, "zeroGood": true}, {"label": "火箭炮與裝甲突擊群", "side": "player", "types": ["katyusha", "tank", "td", "engineer"], "total": 10}],
      turnLimit: 16,
      briefing: "1945年4月16日凌晨3時，距離柏林僅60公里的奧得河西岸「澤洛高地」前，朱可夫元帥一聲令下，9,000門火炮與喀秋莎火箭炮同時怒吼，143盞巨型防空探照燈齊刷刷照亮德軍陣地！突破海因里希大將精心布置的雷區(x)、反坦克壕(t)與高地碉堡(B)，打開直通柏林的大門！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "12×9 縱深突破棋盤：使用喀秋莎火箭炮(katyusha)、驅逐戰車(td)與工兵撕開敵軍雷區(x)、戰壕(t)與碉堡(B)防線，奪取核心陣地！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [1, 8], [1, 2]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "澤洛高地是拱衛柏林的最後一道天然屏障。德軍「防禦專家」海因里希在炮擊前將主力後撤至第二防線，令朱可夫大軍苦戰四天、付出3萬人陣亡代價後才於4月19日徹底撕開高地防線，長驅直入柏林市區。",
      resultText: {
        win: "戰役大捷！你成功贏得了「柏林前哨戰 · 澤洛高地探照燈夜戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「柏林前哨戰 · 澤洛高地探照燈夜戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    prague: {
      id: "prague",
      name: "布拉格攻勢 · 歐洲戰場最後一戰",
      nameEn: "PRAGUE OFFENSIVE · Final Major Battle in Europe",
      year: 1945,
      location: "捷克斯洛伐克 · 布拉格與厄爾士山脈 (Prague, Czechoslovakia)",
      flagP: "☭", flagA: "🇩🇪",
      playerSide: "蘇聯烏克蘭第1、第2、第4方面軍（科涅夫元帥）與布拉格起義軍",
      aiSide: "德國中央集團軍群殘部（舍納爾元帥）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 殲滅主力（12×10 棋盤）：1945年5月5日，當柏林已經插上紅旗時，駐捷克斯洛伐克的德國中央集團軍群司令舍納爾元帥仍握有近90萬大軍企圖鎮壓布拉格市民起義並向西突…",
      theme: "market",
      kind: "hunt",
      cols: 12, rows: 10,
      terrain: [
        "c..l.==.l..c",
        ".a.l.==.l.a.",
        "...l.==.l...",
        ".t.B.==.B.t.",
        "f..x....x..f",
        "f..x....x..f",
        ".t.B.==.B.t.",
        "...l.==.l...",
        ".a.l.==.l.a.",
        "c..l.==.l..c"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 9, 6), P("td", 8, 7), P("td", 8, 4), P("tank", 7, 9), P("tank", 7, 6), P("tank", 7, 5), P("tank", 7, 2), P("katyusha", 8, 8), P("katyusha", 8, 3), P("artillery", 9, 8), P("artillery", 9, 3), P("engineer", 6, 8), P("engineer", 6, 3), P("fighter", 8, 10), P("bomber", 8, 1), P("infantry", 6, 10), P("infantry", 6, 7), P("infantry", 6, 6), P("infantry", 6, 5), P("infantry", 6, 4), P("infantry", 6, 1)],
        ai: [P("hq", 0, 6), P("td", 1, 7), P("td", 1, 4), P("tank", 2, 9), P("tank", 2, 6), P("tank", 2, 5), P("tank", 2, 2), P("katyusha", 1, 8), P("katyusha", 1, 3), P("artillery", 0, 8), P("artillery", 0, 3), P("engineer", 3, 8), P("engineer", 3, 3), P("fighter", 1, 10), P("bomber", 1, 1), P("infantry", 3, 10), P("infantry", 3, 7), P("infantry", 3, 6), P("infantry", 3, 5), P("infantry", 3, 4), P("infantry", 3, 1)],
      },
      zones: {},
      track: [{"label": "敵方裝甲與火箭炮集群", "side": "ai", "types": ["td", "tank", "katyusha"], "total": 8, "zeroGood": true}, {"label": "我方裝甲與火箭炮集群", "side": "player", "types": ["td", "tank", "katyusha"], "total": 8}],
      turnLimit: 16,
      briefing: "1945年5月5日，當柏林已經插上紅旗時，駐捷克斯洛伐克的德國中央集團軍群司令舍納爾元帥仍握有近90萬大軍企圖鎮壓布拉格市民起義並向西突圍。科涅夫元帥率近衛第3、第4坦克集團軍翻越厄爾士山脈千里奔襲，在 12×10 戰場上徹底摧毀舍納爾的裝甲集群！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×10 史詩級超大型裝甲棋盤：雙車道公路(=)與鐵路(l)貫穿南北，兩翼設有戰壕(t)、碉堡(B)、雷區(x)與野戰機場(a)。",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "布拉格攻勢（1945.5.6–5.11）是二戰歐洲戰場最後一場大型戰役，甚至在5月8日德國正式投降後仍持續戰鬥了三天，蘇軍解放布拉格並俘虜德軍86萬人。",
      resultText: {
        win: "戰役大捷！你成功贏得了「布拉格攻勢 · 歐洲戰場最後一戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「布拉格攻勢 · 歐洲戰場最後一戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    wake: {
      id: "wake",
      name: "威克島保衛戰 · 岸防炮擊退日艦",
      nameEn: "BATTLE OF WAKE ISLAND · The Alamo of the Pacific",
      year: 1941,
      location: "中太平洋 · 威克島環礁 (Wake Island)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美國海軍陸戰隊第1防禦營與VMF-211野貓戰機中隊（德弗羅少校）",
      aiSide: "日本第4艦隊增援登陸部隊與第2航空戰隊（梶岡定道少將）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 堅守防線（10×8 棋盤）：1941年12月8日珍珠港遇襲同日，孤懸太平洋中央的威克島遭到日軍猛攻。美軍陸戰隊德弗羅少校隱蔽5吋岸防炮(artillery)，待日軍…",
      theme: "tarawa",
      kind: "survive",
      cols: 10, rows: 8,
      terrain: [
        "c..=..=..c",
        ".u.t..t.u.",
        "t..x..x..t",
        ".t.B..B.t.",
        "m.t.FF.t.m",
        ".m.hHHh.m.",
        "~~~p~~p~~~",
        "~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 5, 5), P("artillery", 4, 5), P("artillery", 4, 4), P("mortar", 5, 6), P("mortar", 5, 3), P("engineer", 3, 6), P("engineer", 3, 3), P("commando", 4, 7), P("commando", 4, 2), P("destroyer", 6, 5), P("infantry", 3, 8), P("infantry", 3, 5), P("infantry", 3, 4), P("infantry", 3, 1)],
        ai: [P("hq", 0, 5), P("td", 0, 6), P("tank", 1, 7), P("tank", 1, 2), P("artillery", 0, 8), P("artillery", 0, 1), P("mortar", 1, 6), P("mortar", 1, 3), P("engineer", 2, 5), P("engineer", 2, 4), P("bomber", 0, 4), P("fighter", 0, 3), P("infantry", 1, 9), P("infantry", 1, 5), P("infantry", 1, 4), P("infantry", 1, 0)],
      },
      zones: {"flags": [[4, 5], [4, 4]]},
      track: [{"label": "敵軍攻城重裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery"], "total": 5, "zeroGood": true}, {"label": "要塞守備兵力", "side": "player", "types": ["artillery", "mortar", "engineer", "commando", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1941年12月8日珍珠港遇襲同日，孤懸太平洋中央的威克島遭到日軍猛攻。美軍陸戰隊德弗羅少校隱蔽5吋岸防炮(artillery)，待日軍艦隊逼近至4,500碼時突然開火，一舉擊沉「疾風號」與「如月號」驅逐艦！依靠岸防炮與最後4架F4F「野貓」戰機死守威克島！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "要塞死守棋盤：外圍有雷區(x)、戰壕(t)與雙碉堡(B)拱衛核心旗幟(F)，後方港口(p)有驅逐艦提供艦炮支援。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[4, 5], [4, 4]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "威克島守軍僅449名陸戰隊員，卻在12月11日成功擊退日軍首次兩棲登陸並擊沉2艘日軍驅逐艦（二戰美軍首次擊沉日軍水面艦艇），迫使南雲忠一分派珍珠港返航的「蒼龍號」「飛龍號」兩艘航母助戰才於12月23日攻佔該島。",
      resultText: {
        win: "戰役大捷！你成功贏得了「威克島保衛戰 · 岸防炮擊退日艦」的歷史性勝利！",
        lose: "戰局受挫……重新審視「威克島保衛戰 · 岸防炮擊退日艦」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const f1 = st.board[4][5], f2 = st.board[4][4];
        if (f1 && f1.side === "ai" && f2 && f2.side === "ai")
          return { result: "lose", reason: "我方核心陣地或指揮部被敵軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被悉數殲滅，防線固若金湯！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功堅守陣地至最後一刻，粉碎敵軍攻勢！" };
        return null;
      },
    },
    malaya_sea: {
      id: "malaya_sea",
      name: "馬來亞海戰 · Z艦隊突圍護航",
      nameEn: "SINKING OF PRINCE OF WALES & REPULSE · Force Z",
      year: 1941,
      location: "南海 · 馬來亞關丹外海 (Off Kuantan, Malaya)",
      flagP: "🇬🇧", flagA: "🇯🇵",
      playerSide: "英國東方艦隊「Z艦隊」（菲利普斯上將：威爾斯親王號、反擊號）",
      aiSide: "日本第22航空戰隊（元山、美幌、鹿屋海軍航空隊與伊號潛艇）",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 堅守防線（11×8 棋盤）：1941年12月10日，英國東方艦隊「威爾斯親王號」戰列艦與「反擊號」戰列巡洋艦（Z艦隊）北上攔截日軍馬來亞登陸船團，卻在返航關丹途中遭…",
      theme: "singapore",
      kind: "survive",
      cols: 11, rows: 8,
      terrain: [
        "..p.h.h.p..",
        "~~~~r~r~~~~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~sBs~~~~",
        "~~~~~~~~~~~",
        "..p.BHB.p.."
      ],
      playerDir: 1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("hq", 7, 5), P("transport", 1, 2), P("transport", 1, 5), P("transport", 1, 8), P("destroyer", 2, 3), P("destroyer", 2, 7), P("cruiser", 3, 5), P("mtb", 2, 1), P("mtb", 2, 9), P("fighter", 4, 4), P("fighter", 4, 6), P("infantry", 0, 3), P("infantry", 0, 5), P("infantry", 0, 7)],
        ai: [P("flagship", 3, 0), P("battleship", 4, 0), P("cruiser", 4, 10), P("sub", 3, 2), P("sub", 3, 8), P("sub", 5, 2), P("sub", 5, 8), P("mtb", 2, 0), P("mtb", 2, 10), P("bomber", 1, 0), P("bomber", 1, 10), P("fighter", 3, 10)],
      },
      zones: {"evac": [[7, 2], [7, 3], [7, 4], [7, 5], [7, 6], [7, 7], [7, 8]], "evacLabel": "安全母港"},
      evacTarget: 3,
      track: [{"label": "護航運輸船團", "side": "player", "types": ["transport"], "total": 3}, {"label": "敵軍海空攔截群", "side": "ai", "types": ["battleship", "cruiser", "sub", "mtb", "bomber"], "total": 10, "zeroGood": true}],
      turnLimit: 15,
      briefing: "1941年12月10日，英國東方艦隊「威爾斯親王號」戰列艦與「反擊號」戰列巡洋艦（Z艦隊）北上攔截日軍馬來亞登陸船團，卻在返航關丹途中遭遇日軍潛艇與85架九六式、一式陸攻魚雷機圍攻！呼叫新加坡起飛的水牛式戰機掩護，帶領艦隊與運輸船突圍返回新加坡母港！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "11×8 海空護航棋盤：護送運輸船(transport)與岸上部隊突破敵軍潛艇、魚雷快艇與轟炸機的封鎖，駛入底行安全母港(C1–I1)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of []) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "馬來亞海戰是海戰史上首次由岸基航空兵在公海擊沉全速航行並規避中的現代化戰列艦（威爾斯親王號與反擊號雙雙沉沒，菲利普斯上將陣亡），徹底宣告了「巨艦大炮主義」時代的終結。",
      resultText: {
        win: "戰役大捷！你成功贏得了「馬來亞海戰 · Z艦隊突圍護航」的歷史性勝利！",
        lose: "戰局受挫……重新審視「馬來亞海戰 · Z艦隊突圍護航」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const trans = piecesOf(st, "player").filter(p => p.type === "transport").length;
        if (trans === 0)
          return { result: "lose", reason: "護航運輸船團全數被擊沉，護航任務失敗。" };
        const tTypes = (st.battle.track[1] && st.battle.track[1].types) || ["sub", "battleship", "cruiser"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍海空攔截群已被徹底肅清，船團安全抵達！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功護衛運輸船團撐過敵軍封鎖線！" };
        return null;
      },
    },
    bataan: {
      id: "bataan",
      name: "巴丹半島保衛戰 · 阿布卡伊與薩馬特山",
      nameEn: "BATTLE OF BATAAN · Defense of Mount Samat",
      year: 1942,
      location: "菲律賓 · 呂宋島巴丹半島叢林山脈 (Bataan Peninsula, Philippines)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美菲聯軍（麥克阿瑟上將、溫萊特中將、菲律賓童子軍團）",
      aiSide: "日本第14軍（本間雅晴中將）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（11×9 棋盤）：1942年1月至4月，美菲聯軍退入叢林密布、群山環繞的巴丹半島，依託阿布卡伊防線與薩馬特山(m)展開長達三個多月的頑強阻擊，打亂了日軍5…",
      theme: "imphal",
      kind: "hunt",
      cols: 11, rows: 9,
      terrain: [
        "m.m.c=c.m.m",
        "m.f..=..f.m",
        "m.t.B=B.t.m",
        "m.m..=..m.m",
        ".m.t.=.t.m.",
        "m.h..=..h.m",
        ".m.t.F.t.m.",
        "m..c.H.c..m",
        "m.m..c..m.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 5), P("partisan", 4, 8), P("partisan", 4, 2), P("commando", 5, 7), P("commando", 5, 3), P("mortar", 6, 7), P("mortar", 6, 3), P("engineer", 6, 5), P("artillery", 7, 6), P("artillery", 7, 4), P("infantry", 3, 9), P("infantry", 3, 1), P("infantry", 5, 6), P("infantry", 5, 4)],
        ai: [P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("td", 0, 6), P("artillery", 0, 7), P("artillery", 0, 3), P("mortar", 1, 7), P("mortar", 1, 3), P("commando", 2, 7), P("commando", 2, 3), P("infantry", 1, 8), P("infantry", 1, 2), P("infantry", 3, 6), P("infantry", 3, 5), P("infantry", 3, 4)],
      },
      zones: {"flags": [[6, 5]]},
      track: [{"label": "敵軍山地縱隊主力", "side": "ai", "types": ["tank", "td", "artillery", "commando"], "total": 7, "zeroGood": true}, {"label": "關隘守軍與伏擊隊", "side": "player", "types": ["partisan", "commando", "mortar", "engineer", "infantry"], "total": 11}],
      turnLimit: 15,
      briefing: "1942年1月至4月，美菲聯軍退入叢林密布、群山環繞的巴丹半島，依託阿布卡伊防線與薩馬特山(m)展開長達三個多月的頑強阻擊，打亂了日軍50天佔領菲律賓的時間表！利用山林地形與迫擊炮伏擊日軍進攻縱隊！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×9 山隘伏擊棋盤：敵軍裝甲縱隊被限制在中央狹窄的盤山公路(=)上；兩側高山(m)僅限步兵、游擊隊、突擊隊、工兵與迫擊炮(mortar)居高臨下伏擊！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "美菲聯軍在斷糧缺藥、每日僅靠三分之一口糧的情況下堅守巴丹半島99天，重創本間雅晴的第14軍主力（日軍第16師團第20聯隊在「口袋陣之戰」中幾乎全滅）。",
      resultText: {
        win: "戰役大捷！你成功贏得了「巴丹半島保衛戰 · 阿布卡伊與薩馬特山」的歷史性勝利！",
        lose: "戰局受挫……重新審視「巴丹半島保衛戰 · 阿布卡伊與薩馬特山」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    corregidor: {
      id: "corregidor",
      name: "科雷希多島要塞 · 馬林塔隧道最後防線",
      nameEn: "BATTLE OF CORREGIDOR · The Rock in Manila Bay",
      year: 1942,
      location: "菲律賓 · 馬尼拉灣口科雷希多島 (Corregidor Island, Philippines)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美軍海防炮兵與陸戰隊第4團（溫萊特中將）",
      aiSide: "日本第14軍第4師團與240毫米重型榴彈炮群",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 堅守防線（10×8 棋盤）：1942年4月至5月，巴丹半島失守後，扼守馬尼拉灣入口的蝌蚪形岩石要塞島——「科雷希多島（The Rock）」成為美菲聯軍最後的堡壘。指…",
      theme: "iwojima",
      kind: "survive",
      cols: 10, rows: 8,
      terrain: [
        "c..=..=..c",
        ".u.t..t.u.",
        "t..x..x..t",
        ".t.B..B.t.",
        "m.t.FF.t.m",
        ".m.hHHh.m.",
        "~~~p~~p~~~",
        "~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 5, 4), P("artillery", 4, 4), P("artillery", 4, 5), P("mortar", 5, 3), P("mortar", 5, 6), P("engineer", 3, 3), P("engineer", 3, 6), P("commando", 4, 2), P("commando", 4, 7), P("destroyer", 6, 4), P("infantry", 3, 1), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 8)],
        ai: [P("hq", 0, 4), P("td", 0, 3), P("tank", 1, 2), P("tank", 1, 7), P("artillery", 0, 1), P("artillery", 0, 8), P("mortar", 1, 3), P("mortar", 1, 6), P("engineer", 2, 4), P("engineer", 2, 5), P("bomber", 0, 5), P("fighter", 0, 6), P("infantry", 1, 0), P("infantry", 1, 4), P("infantry", 1, 5), P("infantry", 1, 9)],
      },
      zones: {"flags": [[4, 4], [4, 5]]},
      track: [{"label": "敵軍攻城重裝甲與火炮", "side": "ai", "types": ["td", "tank", "artillery"], "total": 5, "zeroGood": true}, {"label": "要塞守備兵力", "side": "player", "types": ["artillery", "mortar", "engineer", "commando", "infantry"], "total": 12}],
      turnLimit: 15,
      briefing: "1942年4月至5月，巴丹半島失守後，扼守馬尼拉灣入口的蝌蚪形岩石要塞島——「科雷希多島（The Rock）」成為美菲聯軍最後的堡壘。指揮12吋巨型岸防臼炮(artillery)與馬林塔地下隧道(B/F)守軍，頂住日軍跨海登陸與狂轟濫炸！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "要塞死守棋盤：外圍有雷區(x)、戰壕(t)與雙碉堡(B)拱衛核心旗幟(F)，後方港口(p)有驅逐艦提供艦炮支援。",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[4, 4], [4, 5]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "科雷希多島承受了日軍超過16,000發重炮轟擊，守軍依托馬林塔隧道堅守至1942年5月6日才被迫投降，成功阻止日軍使用馬尼拉良港長達半年之久；1945年2月美軍第503傘兵團空降該島將其光復。",
      resultText: {
        win: "戰役大捷！你成功贏得了「科雷希多島要塞 · 馬林塔隧道最後防線」的歷史性勝利！",
        lose: "戰局受挫……重新審視「科雷希多島要塞 · 馬林塔隧道最後防線」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const f1 = st.board[4][4], f2 = st.board[4][5];
        if (f1 && f1.side === "ai" && f2 && f2.side === "ai")
          return { result: "lose", reason: "我方核心陣地或指揮部被敵軍攻佔。" };
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍進攻主力已被悉數殲滅，防線固若金湯！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功堅守陣地至最後一刻，粉碎敵軍攻勢！" };
        return null;
      },
    },
    javasea: {
      id: "javasea",
      name: "爪哇海海戰 · 四國聯合艦隊決死攔截",
      nameEn: "BATTLE OF THE JAVA SEA · ABDA Strike Force",
      year: 1942,
      location: "荷屬東印度 · 泗水以北爪哇海 (Java Sea, Indonesia)",
      flagP: "🇳🇱", flagA: "🇯🇵",
      playerSide: "美英荷澳四國聯合艦隊（多爾曼少將：德·魯伊特號、休斯頓號、埃克塞特號、珀斯號）",
      aiSide: "日本東支援隊（高木武雄少將：那智號、羽黑號與水雷戰隊）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（11×8 棋盤）：1942年2月27日，為攔截進攻爪哇島的日軍龐大登陸船團，荷蘭海軍少將卡雷爾·多爾曼率領由荷蘭、美國、英國、澳洲四國艦艇臨時組成的ABD…",
      theme: "coral",
      kind: "hunt",
      cols: 11, rows: 8,
      terrain: [
        "m.p~~~~~p.m",
        "~~~r~~~r~~~",
        "~~~~~~~~~~~",
        "~s~~~~~~~s~",
        "~B~~r~r~~B~",
        "~~~~~~~~~~~",
        "~~~r~~~r~~~",
        "m.p~~~~~p.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("flagship", 7, 5), P("battleship", 7, 7), P("cruiser", 7, 3), P("cruiser", 6, 6), P("destroyer", 6, 8), P("destroyer", 6, 2), P("mtb", 5, 7), P("mtb", 5, 3), P("sub", 5, 9), P("sub", 5, 1), P("fighter", 7, 6)],
        ai: [P("flagship", 0, 5), P("battleship", 0, 7), P("cruiser", 0, 3), P("cruiser", 1, 6), P("destroyer", 1, 8), P("destroyer", 1, 2), P("mtb", 2, 7), P("mtb", 2, 3), P("sub", 2, 9), P("sub", 2, 1), P("bomber", 0, 6)],
      },
      zones: {},
      track: [{"label": "敵方水面主力艦艇", "side": "ai", "types": ["flagship", "battleship", "cruiser", "destroyer"], "total": 6, "zeroGood": true}, {"label": "我方夜戰艦隊与快艇", "side": "player", "types": ["flagship", "battleship", "cruiser", "destroyer", "mtb"], "total": 8}],
      turnLimit: 15,
      briefing: "1942年2月27日，為攔截進攻爪哇島的日軍龐大登陸船團，荷蘭海軍少將卡雷爾·多爾曼率領由荷蘭、美國、英國、澳洲四國艦艇臨時組成的ABDA聯合打擊艦隊，發出著名旗語：「所有艦艇跟我來（All ships follow me）！」在爪哇海擊沉日軍主力水面艦隊！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×8 海峽夜戰棋盤：魚雷快艇(mtb)與潛艇(sub)均走「日」字，可穿梭於暗礁(r)與海島之間對敵方主力艦發動致命魚雷齊射！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "爪哇海海戰是1916年日德蘭海戰以來規模最大的水面艦艇砲雷決戰。多爾曼少將率領四國艦隊浴血奮戰至最後一刻，與旗艦「德·魯伊特號」一同壯烈沉沒。",
      resultText: {
        win: "戰役大捷！你成功贏得了「爪哇海海戰 · 四國聯合艦隊決死攔截」的歷史性勝利！",
        lose: "戰局受挫……重新審視「爪哇海海戰 · 四國聯合艦隊決死攔截」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    doolittle: {
      id: "doolittle",
      name: "杜立特空襲東京 · 大黃蜂號長程奔襲",
      nameEn: "DOOLITTLE RAID · Thirty Seconds Over Tokyo",
      year: 1942,
      location: "西北太平洋 · 距日本本土650海里洋面 (Western Pacific)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美軍第16特混艦隊（哈爾西中將：大黃蜂號、企業號與杜立特B-25機隊）",
      aiSide: "日本北方哨戒艦隊與第5艦隊截擊群",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 殲滅主力（12×9 棋盤）：1942年4月18日，美軍哈爾西中將率領「大黃蜂號」與「企業號」兩艘航母秘密逼近日本本土，由吉米·杜立特中校率領16架陸軍B-25雙引擎…",
      theme: "midway",
      kind: "hunt",
      cols: 12, rows: 9,
      terrain: [
        "~~~~~~~~~~~~",
        "~~r~~~~~~r~~",
        "~~~~~~~~~~~~",
        "~~~~s~~s~~~~",
        "~~~~sBsB~~~~",
        "~~~~~~~~~~~~",
        "~~r~~~~~~r~~",
        "~~~~~~~~~~~~",
        "~~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("flagship", 8, 5), P("carrier", 8, 3), P("carrier", 8, 8), P("battleship", 7, 4), P("cruiser", 7, 7), P("destroyer", 6, 2), P("destroyer", 6, 9), P("sub", 5, 1), P("sub", 5, 10), P("fighter", 6, 4), P("fighter", 6, 7), P("bomber", 7, 2), P("bomber", 7, 9)],
        ai: [P("flagship", 0, 5), P("carrier", 0, 3), P("carrier", 0, 8), P("battleship", 1, 4), P("cruiser", 1, 7), P("destroyer", 2, 2), P("destroyer", 2, 9), P("sub", 3, 1), P("sub", 3, 10), P("fighter", 2, 4), P("fighter", 2, 7), P("bomber", 1, 2), P("bomber", 1, 9)],
      },
      zones: {},
      track: [{"label": "敵方主力艦(旗艦/航母/戰列艦)", "side": "ai", "types": ["flagship", "carrier", "battleship"], "total": 4, "zeroGood": true}, {"label": "我方主力艦隊", "side": "player", "types": ["flagship", "carrier", "battleship", "cruiser"], "total": 5}],
      turnLimit: 16,
      briefing: "1942年4月18日，美軍哈爾西中將率領「大黃蜂號」與「企業號」兩艘航母秘密逼近日本本土，由吉米·杜立特中校率領16架陸軍B-25雙引擎中型轟炸機從航母甲板強行起飛空襲東京！突破日軍外圍哨戒艦隊的攔截，擊毀日軍截擊主力艦！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×9 大洋海空決戰棋盤：中央有珊瑚島礁(s/B)與暗礁(r)；航空母艦、戰列艦與重巡洋艦不可駛入暗礁，潛艇與艦載機可跨越島礁展開立體獵殺！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "杜立特空襲是二戰美軍首次對日本首都東京實施本土轟炸，極大振奮了同盟國士氣，並促使山本五十六倉促發動中途島戰役，隨後15架B-25迫降中國浙江、江西獲中國軍民營救。",
      resultText: {
        win: "戰役大捷！你成功贏得了「杜立特空襲東京 · 大黃蜂號長程奔襲」的歷史性勝利！",
        lose: "戰局受挫……重新審視「杜立特空襲東京 · 大黃蜂號長程奔襲」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    milnebay: {
      id: "milnebay",
      name: "米爾恩灣戰役 · 粉碎日軍陸戰隊不敗神話",
      nameEn: "BATTLE OF MILNE BAY · First Japanese Land Defeat",
      year: 1942,
      location: "巴布亞新幾內亞 · 東南端米爾恩灣 (Milne Bay, Papua New Guinea)",
      flagP: "🇦🇺", flagA: "🇯🇵",
      playerSide: "澳洲第7與第18步兵旅、皇家澳洲空軍P-40機隊（克洛斯少將）",
      aiSide: "日本海軍吳鎮守府第5特別陸戰隊與佐世保第5特別陸戰隊",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（11×9 棋盤）：1942年8月底，日軍特別海軍陸戰隊配屬九五式輕戰車在巴布亞新幾內亞東南端的米爾恩灣登陸，企圖奪取盟軍機場(a)。澳洲陸軍與空軍P-40…",
      theme: "guadalcanal",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c.BHB.c.m",
        ".h.t.F.t.h.",
        "B.t.h.h.t.B",
        "p.s.s.s.s.p",
        "~r~~~r~~~r~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 8), P("battleship", 7, 2), P("cruiser", 7, 6), P("cruiser", 7, 4), P("destroyer", 6, 7), P("destroyer", 6, 3), P("mtb", 5, 9), P("mtb", 5, 1), P("fighter", 8, 7), P("bomber", 8, 3), P("engineer", 3, 7), P("engineer", 3, 3), P("commando", 3, 5), P("infantry", 3, 9), P("infantry", 3, 8), P("infantry", 3, 6), P("infantry", 3, 4), P("infantry", 3, 2), P("infantry", 3, 1)],
        ai: [P("hq", 0, 5), P("artillery", 0, 8), P("artillery", 0, 2), P("mortar", 1, 8), P("mortar", 1, 2), P("tank", 0, 6), P("tank", 0, 4), P("engineer", 1, 5), P("commando", 1, 7), P("commando", 1, 3), P("infantry", 2, 10), P("infantry", 2, 8), P("infantry", 2, 6), P("infantry", 2, 4), P("infantry", 2, 2), P("infantry", 2, 0)],
      },
      zones: {"flags": [[1, 5], [2, 10], [2, 0]]},
      track: [{"label": "敵軍灘頭防禦主力", "side": "ai", "types": ["tank", "artillery", "mortar", "engineer", "commando"], "total": 9, "zeroGood": true}, {"label": "搶灘登陸地面部隊", "side": "player", "types": ["engineer", "commando", "infantry"], "total": 9}],
      turnLimit: 17,
      briefing: "1942年8月底，日軍特別海軍陸戰隊配屬九五式輕戰車在巴布亞新幾內亞東南端的米爾恩灣登陸，企圖奪取盟軍機場(a)。澳洲陸軍與空軍P-40「小鷹」戰機依托泥濘跑道與叢林防線發起反攻，奪回灘頭並全殲登陸日軍！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 兩棲登陸棋盤：戰列艦、重巡洋艦與魚雷快艇在海面支援，戰鬥工兵(engineer)負責清除海灘後方的雷區(x)，突破房屋(h)與戰壕(t)奪取核心陣地(F8)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [2, 10], [2, 0]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "米爾恩灣戰役（1942.8.25–9.7）是太平洋戰爭中盟軍地面部隊首次徹底擊敗日軍兩棲登陸並迫使其殘部狼狽撤退的戰役，打破了日軍叢林戰不可戰勝的迷思。",
      resultText: {
        win: "戰役大捷！你成功贏得了「米爾恩灣戰役 · 粉碎日軍陸戰隊不敗神話」的歷史性勝利！",
        lose: "戰局受挫……重新審視「米爾恩灣戰役 · 粉碎日軍陸戰隊不敗神話」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    kokoda: {
      id: "kokoda",
      name: "科科達小徑 · 歐文斯坦利山脈叢林血戰",
      nameEn: "KOKODA TRACK CAMPAIGN · Owen Stanley Range",
      year: 1942,
      location: "巴布亞新幾內亞 · 歐文斯坦利山脈科科達小徑 (Kokoda Track, PNG)",
      flagP: "🇦🇺", flagA: "🇯🇵",
      playerSide: "澳洲陸軍第39營與第7師（波茨准將、艾倫少將）",
      aiSide: "日本南海支隊（堀井富太郎少將）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（11×9 棋盤）：1942年7月至11月，日軍南海支隊企圖翻越海拔逾2,000公尺、泥濘陡峭的歐文斯坦利山脈「科科達小徑」，從陸路突襲盟軍基地莫爾茲比港。…",
      theme: "imphal",
      kind: "hunt",
      cols: 11, rows: 9,
      terrain: [
        "m.m.c=c.m.m",
        "m.f..=..f.m",
        "m.t.B=B.t.m",
        "m.m..=..m.m",
        ".m.t.=.t.m.",
        "m.h..=..h.m",
        ".m.t.F.t.m.",
        "m..c.H.c..m",
        "m.m..c..m.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 7, 5), P("partisan", 4, 2), P("partisan", 4, 8), P("commando", 5, 3), P("commando", 5, 7), P("mortar", 6, 3), P("mortar", 6, 7), P("engineer", 6, 5), P("artillery", 7, 4), P("artillery", 7, 6), P("infantry", 3, 1), P("infantry", 3, 9), P("infantry", 5, 4), P("infantry", 5, 6)],
        ai: [P("hq", 0, 5), P("tank", 1, 5), P("tank", 2, 5), P("td", 0, 4), P("artillery", 0, 3), P("artillery", 0, 7), P("mortar", 1, 3), P("mortar", 1, 7), P("commando", 2, 3), P("commando", 2, 7), P("infantry", 1, 2), P("infantry", 1, 8), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6)],
      },
      zones: {"flags": [[6, 5]]},
      track: [{"label": "敵軍山地縱隊主力", "side": "ai", "types": ["tank", "td", "artillery", "commando"], "total": 7, "zeroGood": true}, {"label": "關隘守軍與伏擊隊", "side": "player", "types": ["partisan", "commando", "mortar", "engineer", "infantry"], "total": 11}],
      turnLimit: 15,
      briefing: "1942年7月至11月，日軍南海支隊企圖翻越海拔逾2,000公尺、泥濘陡峭的歐文斯坦利山脈「科科達小徑」，從陸路突襲盟軍基地莫爾茲比港。指揮澳洲「巧克力大兵」第39營與老練的第7師在熱帶高山密林(m)中阻擊並全殲日軍山地縱隊！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×9 山隘伏擊棋盤：敵軍裝甲縱隊被限制在中央狹窄的盤山公路(=)上；兩側高山(m)僅限步兵、游擊隊、突擊隊、工兵與迫擊炮(mortar)居高臨下伏擊！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "科科達小徑戰役是在地球上最惡劣的熱帶高山雨林中進行的極限作戰。澳軍在伊奧里拜瓦嶺擋住日軍後展開全面反攻，南海支隊司令堀井富太郎少將在渡過庫穆西河潰退時溺亡。",
      resultText: {
        win: "戰役大捷！你成功贏得了「科科達小徑 · 歐文斯坦利山脈叢林血戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「科科達小徑 · 歐文斯坦利山脈叢林血戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    savo: {
      id: "savo",
      name: "鐵底灣夜戰 · 埃斯佩蘭斯角與瓜島海戰",
      nameEn: "IRONBOTTOM SOUND · Night Action off Guadalcanal",
      year: 1942,
      location: "所羅門群島 · 薩沃島與鐵底灣海域 (Ironbottom Sound, Solomons)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美軍第64特混艦隊（斯科特少將、威利斯·李少將：華盛頓號、舊金山號與PT魚雷快艇）",
      aiSide: "日本第8艦隊與東京快車挺身攻擊隊（三川軍一、近藤信竹中將）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（11×8 棋盤）：1942年8月至11月，在瓜達爾卡納爾島與薩沃島之間的狹窄水道——因雙方數十艘戰艦沉沒而被稱為「鐵底灣（Ironbottom Sound…",
      theme: "leyte",
      kind: "hunt",
      cols: 11, rows: 8,
      terrain: [
        "m.p~~~~~p.m",
        "~~~r~~~r~~~",
        "~~~~~~~~~~~",
        "~s~~~~~~~s~",
        "~B~~r~r~~B~",
        "~~~~~~~~~~~",
        "~~~r~~~r~~~",
        "m.p~~~~~p.m"
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("flagship", 7, 5), P("battleship", 7, 3), P("cruiser", 7, 7), P("cruiser", 6, 4), P("destroyer", 6, 2), P("destroyer", 6, 8), P("mtb", 5, 3), P("mtb", 5, 7), P("sub", 5, 1), P("sub", 5, 9), P("fighter", 7, 4)],
        ai: [P("flagship", 0, 5), P("battleship", 0, 3), P("cruiser", 0, 7), P("cruiser", 1, 4), P("destroyer", 1, 2), P("destroyer", 1, 8), P("mtb", 2, 3), P("mtb", 2, 7), P("sub", 2, 1), P("sub", 2, 9), P("bomber", 0, 4)],
      },
      zones: {},
      track: [{"label": "敵方水面主力艦艇", "side": "ai", "types": ["flagship", "battleship", "cruiser", "destroyer"], "total": 6, "zeroGood": true}, {"label": "我方夜戰艦隊与快艇", "side": "player", "types": ["flagship", "battleship", "cruiser", "destroyer", "mtb"], "total": 8}],
      turnLimit: 15,
      briefing: "1942年8月至11月，在瓜達爾卡納爾島與薩沃島之間的狹窄水道——因雙方數十艘戰艦沉沒而被稱為「鐵底灣（Ironbottom Sound）」的海域，美日艦隊展開連番慘烈的近距離夜戰！指揮「華盛頓號」戰列艦、重巡洋艦與PT魚雷快艇(mtb)擊沉日軍夜戰艦隊！",
      objectiveText: "在 15 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "11×8 海峽夜戰棋盤：魚雷快艇(mtb)與潛艇(sub)均走「日」字，可穿梭於暗礁(r)與海島之間對敵方主力艦發動致命魚雷齊射！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "在1942年11月14–15日的第二次瓜島海戰中，美軍威利斯·李少將指揮「華盛頓號」戰列艦利用SG雷達在暗夜中精準齊射，短短7分鐘內重創並擊沉日軍「霧島號」戰列艦，徹底終結了日軍炮擊亨德森機場的企圖。",
      resultText: {
        win: "戰役大捷！你成功贏得了「鐵底灣夜戰 · 埃斯佩蘭斯角與瓜島海戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「鐵底灣夜戰 · 埃斯佩蘭斯角與瓜島海戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "15 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    santacruz: {
      id: "santacruz",
      name: "聖克魯斯群島海戰 · 企業號單艦撐天",
      nameEn: "BATTLE OF THE SANTA CRUZ ISLANDS · Enterprise vs Japan",
      year: 1942,
      location: "南太平洋 · 所羅門以東聖克魯斯群島海域 (Santa Cruz Islands)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美軍第16與第17特混艦隊（金凱德少將：企業號、大黃蜂號、南達科他號）",
      aiSide: "日本聯合艦隊機動部隊（南雲忠一、近藤信竹：翔鶴、瑞鶴、瑞鳳、隼鷹號）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（12×9 棋盤）：1942年10月26日，為配合瓜島陸戰，南雲忠一與近藤信竹率4艘日軍航母在聖克魯斯群島海域與美軍「企業號」「大黃蜂號」展開航母對決！「南…",
      theme: "coral",
      kind: "hunt",
      cols: 12, rows: 9,
      terrain: [
        "~~~~~~~~~~~~",
        "~~r~~~~~~r~~",
        "~~~~~~~~~~~~",
        "~~~~s~~s~~~~",
        "~~~~BsBs~~~~",
        "~~~~~~~~~~~~",
        "~~r~~~~~~r~~",
        "~~~~~~~~~~~~",
        "~~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("flagship", 8, 6), P("carrier", 8, 8), P("carrier", 8, 3), P("battleship", 7, 7), P("cruiser", 7, 4), P("destroyer", 6, 9), P("destroyer", 6, 2), P("sub", 5, 10), P("sub", 5, 1), P("fighter", 6, 7), P("fighter", 6, 4), P("bomber", 7, 9), P("bomber", 7, 2)],
        ai: [P("flagship", 0, 6), P("carrier", 0, 8), P("carrier", 0, 3), P("battleship", 1, 7), P("cruiser", 1, 4), P("destroyer", 2, 9), P("destroyer", 2, 2), P("sub", 3, 10), P("sub", 3, 1), P("fighter", 2, 7), P("fighter", 2, 4), P("bomber", 1, 9), P("bomber", 1, 2)],
      },
      zones: {},
      track: [{"label": "敵方主力艦(旗艦/航母/戰列艦)", "side": "ai", "types": ["flagship", "carrier", "battleship"], "total": 4, "zeroGood": true}, {"label": "我方主力艦隊", "side": "player", "types": ["flagship", "carrier", "battleship", "cruiser"], "total": 5}],
      turnLimit: 16,
      briefing: "1942年10月26日，為配合瓜島陸戰，南雲忠一與近藤信竹率4艘日軍航母在聖克魯斯群島海域與美軍「企業號」「大黃蜂號」展開航母對決！「南達科他號」戰列艦以密集的波佛斯防空火網護衛企業號，指揮美軍艦載機與潛艇重創日軍航母編隊！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×9 大洋海空決戰棋盤：中央有珊瑚島礁(s/B)與暗礁(r)；航空母艦、戰列艦與重巡洋艦不可駛入暗礁，潛艇與艦載機可跨越島礁展開立體獵殺！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "聖克魯斯海戰中，美軍雖失去「大黃蜂號」，但「企業號」與「南達科他號」擊落上百架日軍精銳艦載機（包括多名珍珠港老飛行員陣亡），並重創「翔鶴號」與「瑞鳳號」，使日本航母機動部隊在長達一年半內無力再戰，企業號水兵隨後在甲板寫下「Enterprise vs Japan」。",
      resultText: {
        win: "戰役大捷！你成功贏得了「聖克魯斯群島海戰 · 企業號單艦撐天」的歷史性勝利！",
        lose: "戰局受挫……重新審視「聖克魯斯群島海戰 · 企業號單艦撐天」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    bismarcksea: {
      id: "bismarcksea",
      name: "俾斯麥海海戰 · 跳彈轟炸與魚雷艇圍獵",
      nameEn: "BATTLE OF THE BISMARCK SEA · Skip-Bombing Triumph",
      year: 1943,
      location: "西南太平洋 · 新不列顛島與新幾內亞間俾斯麥海 (Bismarck Sea)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美國第5航空隊、皇家澳洲空軍與PT魚雷快艇支隊（肯尼中將）",
      aiSide: "日本第8方面軍增援萊城護航船團（木村昌福少將）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 堅守防線（11×8 棋盤）：1943年3月2日至4日，美澳空軍與PT魚雷快艇(mtb)在俾斯麥海全面升級海空協同戰術！肯尼中將的B-25轟炸機採用貼海超低空「跳彈轟…",
      theme: "coral",
      kind: "survive",
      cols: 11, rows: 8,
      terrain: [
        "..p.h.h.p..",
        "~~~~r~r~~~~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~sBs~~~~",
        "~~~~~~~~~~~",
        "..p.BHB.p.."
      ],
      playerDir: 1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("hq", 7, 5), P("transport", 1, 8), P("transport", 1, 5), P("transport", 1, 2), P("destroyer", 2, 7), P("destroyer", 2, 3), P("cruiser", 3, 5), P("mtb", 2, 9), P("mtb", 2, 1), P("fighter", 4, 6), P("fighter", 4, 4), P("infantry", 0, 7), P("infantry", 0, 5), P("infantry", 0, 3)],
        ai: [P("flagship", 3, 10), P("battleship", 4, 10), P("cruiser", 4, 0), P("sub", 3, 8), P("sub", 3, 2), P("sub", 5, 8), P("sub", 5, 2), P("mtb", 2, 10), P("mtb", 2, 0), P("bomber", 1, 10), P("bomber", 1, 0), P("fighter", 3, 0)],
      },
      zones: {"evac": [[7, 2], [7, 3], [7, 4], [7, 5], [7, 6], [7, 7], [7, 8]], "evacLabel": "安全母港"},
      evacTarget: 3,
      track: [{"label": "護航運輸船團", "side": "player", "types": ["transport"], "total": 3}, {"label": "敵軍海空攔截群", "side": "ai", "types": ["battleship", "cruiser", "sub", "mtb", "bomber"], "total": 10, "zeroGood": true}],
      turnLimit: 15,
      briefing: "1943年3月2日至4日，美澳空軍與PT魚雷快艇(mtb)在俾斯麥海全面升級海空協同戰術！肯尼中將的B-25轟炸機採用貼海超低空「跳彈轟炸（Skip-bombing）」，配合魚雷快艇夜間獵殺敵軍潛艇與巡洋艦，並護送盟軍新幾內亞增援船團安全進港！",
      objectiveText: "堅守核心陣地與指揮部 15 回合；或消滅敵軍全部主力進攻部隊；或將死敵軍指揮部。",
      loseText: "我方核心陣地或指揮部被敵軍攻佔。",
      terrainNote: "11×8 海空護航棋盤：護送運輸船(transport)與岸上部隊突破敵軍潛艇、魚雷快艇與轟炸機的封鎖，駛入底行安全母港(C1–I1)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of []) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 120;
          if (occ && occ.side === "player") v -= 55;
        }
        return v;
      },
      history: "俾斯麥海海戰中，盟軍空軍與PT魚雷快艇徹底摧毀日軍8艘運輸船全數與4艘驅逐艦，日軍第51師團增援部隊逾3,000人葬身大海，山本五十六聞訊大慟。",
      resultText: {
        win: "戰役大捷！你成功贏得了「俾斯麥海海戰 · 跳彈轟炸與魚雷艇圍獵」的歷史性勝利！",
        lose: "戰局受挫……重新審視「俾斯麥海海戰 · 跳彈轟炸與魚雷艇圍獵」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const trans = piecesOf(st, "player").filter(p => p.type === "transport").length;
        if (trans === 0)
          return { result: "lose", reason: "護航運輸船團全數被擊沉，護航任務失敗。" };
        const tTypes = (st.battle.track[1] && st.battle.track[1].types) || ["sub", "battleship", "cruiser"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0) return { result: "win", reason: "敵軍海空攔截群已被徹底肅清，船團安全抵達！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "win", reason: "成功護衛運輸船團撐過敵軍封鎖線！" };
        return null;
      },
    },
    attu: {
      id: "attu",
      name: "阿留申戰役 · 阿圖島極地收復戰",
      nameEn: "BATTLE OF ATTU · Forgotten Battle in the Aleutian Fog",
      year: 1943,
      location: "北太平洋 · 阿拉斯加阿留申群島阿圖島 (Attu Island, Alaska)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美軍第7步兵師與太平洋艦隊北太平洋部隊（金凱德少將、蘭德魯姆少將）",
      aiSide: "日本北海守備隊（山崎保代大佐）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（11×9 棋盤）：1943年5月，美軍發動收復二戰期間唯一被日軍佔領的北美領土——阿留申群島「阿圖島（Attu）」的兩棲戰役！在終年濃霧、凍土與冰雪覆蓋的…",
      theme: "narvik",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "~~~~mHm~~~~",
        "~~c.BFB.c~~",
        "~m.t.m.t.m~",
        "~f.x.a.x.f~",
        "~s.t.=.t.s~",
        "~p.s.=.s.p~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 2), P("battleship", 7, 8), P("cruiser", 7, 4), P("cruiser", 7, 6), P("destroyer", 6, 3), P("destroyer", 6, 7), P("fighter", 8, 3), P("bomber", 8, 7), P("tank", 5, 5), P("engineer", 4, 4), P("engineer", 4, 6), P("mortar", 5, 3), P("mortar", 5, 7), P("commando", 4, 5), P("infantry", 5, 1), P("infantry", 5, 2), P("infantry", 5, 4), P("infantry", 5, 6), P("infantry", 5, 8), P("infantry", 5, 9)],
        ai: [P("hq", 0, 5), P("artillery", 1, 2), P("artillery", 1, 8), P("mortar", 2, 2), P("mortar", 2, 8), P("engineer", 1, 5), P("commando", 1, 4), P("commando", 1, 6), P("commando", 2, 4), P("commando", 2, 6), P("kamikaze", 0, 3), P("fighter", 0, 7), P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6), P("infantry", 3, 8)],
      },
      zones: {"flags": [[1, 5], [1, 4], [1, 6], [3, 5]]},
      track: [{"label": "敵軍島嶼洞窟守軍", "side": "ai", "types": ["artillery", "mortar", "engineer", "commando", "kamikaze"], "total": 10, "zeroGood": true}, {"label": "登島陸戰隊兵力", "side": "player", "types": ["tank", "engineer", "mortar", "commando", "infantry"], "total": 12}],
      turnLimit: 17,
      briefing: "1943年5月，美軍發動收復二戰期間唯一被日軍佔領的北美領土——阿留申群島「阿圖島（Attu）」的兩棲戰役！在終年濃霧、凍土與冰雪覆蓋的極地山嶺(m)上，用艦炮、工兵與迫擊炮攻克日軍山脊洞窟陣地！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 島嶼攻堅棋盤：島中央為野戰機場(a)，北端為險峻山洞碉堡(m/B/F)；善用艦炮、迫擊炮(mortar)與工兵破除雷區仰攻山頂！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [1, 4], [1, 6], [3, 5]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "阿圖島戰役歷時19天（1943.5.11–5.30），美軍克服凍傷與高山濃霧，最終在工程兵營地擋住山崎保代大佐率領的千人萬歲衝鋒，日軍守軍2,638人除28人被俘外全數戰死。",
      resultText: {
        win: "戰役大捷！你成功贏得了「阿留申戰役 · 阿圖島極地收復戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「阿留申戰役 · 阿圖島極地收復戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    bougainville: {
      id: "bougainville",
      name: "櫻花行動 · 布干維爾島奧古斯塔皇后灣",
      nameEn: "BOUGAINVILLE CAMPAIGN · Empress Augusta Bay",
      year: 1943,
      location: "北所羅門群島 · 布干維爾島托羅基納角 (Bougainville Island)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美國海軍陸戰隊第3兩棲軍與梅里爾第39特混艦隊（范德格里夫特中將）",
      aiSide: "日本第17軍（百武晴吉中將）與第8艦隊",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（11×9 棋盤）：1943年11月1日，為孤立日軍南太平洋核心基地拉包爾，美軍陸戰隊第3師出其不意在布干維爾島西岸泥濘的奧古斯塔皇后灣搶灘登陸！在梅里爾少…",
      theme: "guadalcanal",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c.BHB.c.m",
        ".h.t.F.t.h.",
        "B.t.h.h.t.B",
        "p.s.s.s.s.p",
        "~r~~~r~~~r~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 2), P("battleship", 7, 8), P("cruiser", 7, 4), P("cruiser", 7, 6), P("destroyer", 6, 3), P("destroyer", 6, 7), P("mtb", 5, 1), P("mtb", 5, 9), P("fighter", 8, 3), P("bomber", 8, 7), P("engineer", 3, 3), P("engineer", 3, 7), P("commando", 3, 5), P("infantry", 3, 1), P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 3, 6), P("infantry", 3, 8), P("infantry", 3, 9)],
        ai: [P("hq", 0, 5), P("artillery", 0, 2), P("artillery", 0, 8), P("mortar", 1, 2), P("mortar", 1, 8), P("tank", 0, 4), P("tank", 0, 6), P("engineer", 1, 5), P("commando", 1, 3), P("commando", 1, 7), P("infantry", 2, 0), P("infantry", 2, 2), P("infantry", 2, 4), P("infantry", 2, 6), P("infantry", 2, 8), P("infantry", 2, 10)],
      },
      zones: {"flags": [[1, 5], [2, 0], [2, 10]]},
      track: [{"label": "敵軍灘頭防禦主力", "side": "ai", "types": ["tank", "artillery", "mortar", "engineer", "commando"], "total": 9, "zeroGood": true}, {"label": "搶灘登陸地面部隊", "side": "player", "types": ["engineer", "commando", "infantry"], "total": 9}],
      turnLimit: 17,
      briefing: "1943年11月1日，為孤立日軍南太平洋核心基地拉包爾，美軍陸戰隊第3師出其不意在布干維爾島西岸泥濘的奧古斯塔皇后灣搶灘登陸！在梅里爾少將的巡洋艦隊掩護下擊退日艦夜襲，並突破海岸沼澤與雷區建立機場防禦圈！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 兩棲登陸棋盤：戰列艦、重巡洋艦與魚雷快艇在海面支援，戰鬥工兵(engineer)負責清除海灘後方的雷區(x)，突破房屋(h)與戰壕(t)奪取核心陣地(F8)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [2, 0], [2, 10]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "布干維爾島登陸戰中，美軍避開日軍重兵把守的南北兩端，在中央托羅基納角開闢出3座野戰機場，使盟軍戰機能夠日夜轟炸拉包爾，徹底廢掉了這座日軍南太平洋大本營。",
      resultText: {
        win: "戰役大捷！你成功贏得了「櫻花行動 · 布干維爾島奧古斯塔皇后灣」的歷史性勝利！",
        lose: "戰局受挫……重新審視「櫻花行動 · 布干維爾島奧古斯塔皇后灣」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    kwajalein: {
      id: "kwajalein",
      name: "燧發槍行動 · 夸賈林環礁完美兩棲戰",
      nameEn: "BATTLE OF KWAJALEIN · Operation Flintlock",
      year: 1944,
      location: "中太平洋 · 馬紹爾群島夸賈林環礁 (Kwajalein Atoll, Marshall Islands)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美軍第5兩棲軍（霍蘭·史密斯少將：陸戰第4師與陸軍第7步兵師）",
      aiSide: "日本第6根據地隊（秋山門造少將）",
      difficulty: 3,
      diffText: "★★★☆☆ 較難 —— 攻堅奪點（11×9 棋盤）：1944年1月底，吸取了塔拉瓦環礁慘痛教訓的美軍發動「燧發槍行動」，直搗世界最大珊瑚環礁——馬紹爾群島核心「夸賈林環礁」！以壓倒性的戰列…",
      theme: "tarawa",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "m.c.BHB.c.m",
        ".h.t.F.t.h.",
        "B.t.h.h.t.B",
        "p.s.s.s.s.p",
        "~r~~~r~~~r~",
        "~~~~~~~~~~~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 8), P("battleship", 7, 2), P("cruiser", 7, 6), P("cruiser", 7, 4), P("destroyer", 6, 7), P("destroyer", 6, 3), P("mtb", 5, 9), P("mtb", 5, 1), P("fighter", 8, 7), P("bomber", 8, 3), P("engineer", 3, 7), P("engineer", 3, 3), P("commando", 3, 5), P("infantry", 3, 9), P("infantry", 3, 8), P("infantry", 3, 6), P("infantry", 3, 4), P("infantry", 3, 2), P("infantry", 3, 1)],
        ai: [P("hq", 0, 5), P("artillery", 0, 8), P("artillery", 0, 2), P("mortar", 1, 8), P("mortar", 1, 2), P("tank", 0, 6), P("tank", 0, 4), P("engineer", 1, 5), P("commando", 1, 7), P("commando", 1, 3), P("infantry", 2, 10), P("infantry", 2, 8), P("infantry", 2, 6), P("infantry", 2, 4), P("infantry", 2, 2), P("infantry", 2, 0)],
      },
      zones: {"flags": [[1, 5], [2, 10], [2, 0]]},
      track: [{"label": "敵軍灘頭防禦主力", "side": "ai", "types": ["tank", "artillery", "mortar", "engineer", "commando"], "total": 9, "zeroGood": true}, {"label": "搶灘登陸地面部隊", "side": "player", "types": ["engineer", "commando", "infantry"], "total": 9}],
      turnLimit: 17,
      briefing: "1944年1月底，吸取了塔拉瓦環礁慘痛教訓的美軍發動「燧發槍行動」，直搗世界最大珊瑚環礁——馬紹爾群島核心「夸賈林環礁」！以壓倒性的戰列艦主炮預備轟擊、LVT兩棲履帶車跨越暗礁(r)與工兵爆破，一舉攻克環礁核心要塞！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 兩棲登陸棋盤：戰列艦、重巡洋艦與魚雷快艇在海面支援，戰鬥工兵(engineer)負責清除海灘後方的雷區(x)，突破房屋(h)與戰壕(t)奪取核心陣地(F8)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [2, 10], [2, 0]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "夸賈林環礁之戰被譽為太平洋戰爭最教科書式的兩棲登陸作戰。美軍一舉突破日本戰前委任統治地外防線，以僅372人陣亡的代價全殲日軍守軍約8,000人（含秋山門造少將陣亡）。",
      resultText: {
        win: "戰役大捷！你成功贏得了「燧發槍行動 · 夸賈林環礁完美兩棲戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「燧發槍行動 · 夸賈林環礁完美兩棲戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    saipan: {
      id: "saipan",
      name: "覓食者行動 · 塞班島塔波查山攻堅戰",
      nameEn: "BATTLE OF SAIPAN · Breaking the Absolute National Defense Zone",
      year: 1944,
      location: "馬里亞納群島 · 塞班島阿斯利托機場與塔波查山 (Saipan, Mariana Islands)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美軍第5兩棲軍（陸戰第2、第4師與陸軍第27步兵師）",
      aiSide: "日本第31軍與中部太平洋艦隊（齋藤義次中將、南雲忠一中將）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 攻堅奪點（11×9 棋盤）：1944年6月15日，美軍強攻日本「絕對國防圈」核心——馬里亞納群島塞班島！一旦塞班島失守，美軍B-29超級空中堡壘即可從島上機場(a)…",
      theme: "okinawa",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "~~~~mHm~~~~",
        "~~c.BFB.c~~",
        "~m.t.m.t.m~",
        "~f.x.a.x.f~",
        "~s.t.=.t.s~",
        "~p.s.=.s.p~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 8), P("battleship", 7, 2), P("cruiser", 7, 6), P("cruiser", 7, 4), P("destroyer", 6, 7), P("destroyer", 6, 3), P("fighter", 8, 7), P("bomber", 8, 3), P("tank", 5, 5), P("engineer", 4, 6), P("engineer", 4, 4), P("mortar", 5, 7), P("mortar", 5, 3), P("commando", 4, 5), P("infantry", 5, 9), P("infantry", 5, 8), P("infantry", 5, 6), P("infantry", 5, 4), P("infantry", 5, 2), P("infantry", 5, 1)],
        ai: [P("hq", 0, 5), P("artillery", 1, 8), P("artillery", 1, 2), P("mortar", 2, 8), P("mortar", 2, 2), P("engineer", 1, 5), P("commando", 1, 6), P("commando", 1, 4), P("commando", 2, 6), P("commando", 2, 4), P("kamikaze", 0, 7), P("fighter", 0, 3), P("infantry", 3, 8), P("infantry", 3, 6), P("infantry", 3, 5), P("infantry", 3, 4), P("infantry", 3, 2)],
      },
      zones: {"flags": [[1, 5], [1, 6], [1, 4], [3, 5]]},
      track: [{"label": "敵軍島嶼洞窟守軍", "side": "ai", "types": ["artillery", "mortar", "engineer", "commando", "kamikaze"], "total": 10, "zeroGood": true}, {"label": "登島陸戰隊兵力", "side": "player", "types": ["tank", "engineer", "mortar", "commando", "infantry"], "total": 12}],
      turnLimit: 17,
      briefing: "1944年6月15日，美軍強攻日本「絕對國防圈」核心——馬里亞納群島塞班島！一旦塞班島失守，美軍B-29超級空中堡壘即可從島上機場(a)直接轟炸東京。在艦隊掩護下奪取阿斯利托機場，並仰攻島中央制高點塔波查山(m/F)！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 島嶼攻堅棋盤：島中央為野戰機場(a)，北端為險峻山洞碉堡(m/B/F)；善用艦炮、迫擊炮(mortar)與工兵破除雷區仰攻山頂！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [1, 6], [1, 4], [3, 5]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "塞班島戰役歷時24天（1944.6.15–7.9），日軍守軍3萬人（含珍珠港指揮官南雲忠一中將與陸軍司令齋藤義次中將）全數戰死或自盡。塞班島的失陷直接導致日本東條英機內閣總辭職。",
      resultText: {
        win: "戰役大捷！你成功贏得了「覓食者行動 · 塞班島塔波查山攻堅戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「覓食者行動 · 塞班島塔波查山攻堅戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    philippinesea: {
      id: "philippinesea",
      name: "菲律賓海海戰 · 馬里亞納射火雞大賽",
      nameEn: "BATTLE OF THE PHILIPPINE SEA · The Great Marianas Turkey Shoot",
      year: 1944,
      location: "西太平洋 · 馬里亞納群島以西菲律賓海 (Philippine Sea)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美軍第5艦隊與第58特混艦隊（斯普魯恩斯上將、米切爾中將：15艘航母與大青花魚號潛艇）",
      aiSide: "日本第一機動艦隊（小澤治三郎中將：大鳳號、翔鶴號、瑞鶴號等9艘航母）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（12×9 棋盤）：1944年6月19日至20日，為解救塞班島，小澤治三郎率9艘航母發動「阿號作戰」，與斯普魯恩斯、米切爾指揮的美軍第58特混艦隊展開史上最…",
      theme: "leyte",
      kind: "hunt",
      cols: 12, rows: 9,
      terrain: [
        "~~~~~~~~~~~~",
        "~~r~~~~~~r~~",
        "~~~~~~~~~~~~",
        "~~~~s~~s~~~~",
        "~~~~sBsB~~~~",
        "~~~~~~~~~~~~",
        "~~r~~~~~~r~~",
        "~~~~~~~~~~~~",
        "~~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: false,
      pieces: {
        player: [P("flagship", 8, 5), P("carrier", 8, 3), P("carrier", 8, 8), P("battleship", 7, 4), P("cruiser", 7, 7), P("destroyer", 6, 2), P("destroyer", 6, 9), P("sub", 5, 1), P("sub", 5, 10), P("fighter", 6, 4), P("fighter", 6, 7), P("bomber", 7, 2), P("bomber", 7, 9)],
        ai: [P("flagship", 0, 5), P("carrier", 0, 3), P("carrier", 0, 8), P("battleship", 1, 4), P("cruiser", 1, 7), P("destroyer", 2, 2), P("destroyer", 2, 9), P("sub", 3, 1), P("sub", 3, 10), P("fighter", 2, 4), P("fighter", 2, 7), P("bomber", 1, 2), P("bomber", 1, 9)],
      },
      zones: {},
      track: [{"label": "敵方主力艦(旗艦/航母/戰列艦)", "side": "ai", "types": ["flagship", "carrier", "battleship"], "total": 4, "zeroGood": true}, {"label": "我方主力艦隊", "side": "player", "types": ["flagship", "carrier", "battleship", "cruiser"], "total": 5}],
      turnLimit: 16,
      briefing: "1944年6月19日至20日，為解救塞班島，小澤治三郎率9艘航母發動「阿號作戰」，與斯普魯恩斯、米切爾指揮的美軍第58特混艦隊展開史上最大規模航母海空決戰！用F6F「地獄貓」戰機、VT近炸引信防空炮與潛艇(sub)擊沉日軍裝甲航母「大鳳號」與「翔鶴號」！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×9 大洋海空決戰棋盤：中央有珊瑚島礁(s/B)與暗礁(r)；航空母艦、戰列艦與重巡洋艦不可駛入暗礁，潛艇與艦載機可跨越島礁展開立體獵殺！",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "菲律賓海海戰中，美軍F6F地獄貓戰機在一天內擊落日機逾300架，被美軍飛行員戲稱為「馬里亞納射火雞大賽」；美軍潛艇「大青花魚號」與「棘鰭號」更先後擊沉日軍王牌航母「大鳳號」與「翔鶴號」，日本航母航空兵自此名存實亡。",
      resultText: {
        win: "戰役大捷！你成功贏得了「菲律賓海海戰 · 馬里亞納射火雞大賽」的歷史性勝利！",
        lose: "戰局受挫……重新審視「菲律賓海海戰 · 馬里亞納射火雞大賽」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    },
    peleliu: {
      id: "peleliu",
      name: "僵局II行動 · 佩里琉島血鼻嶺攻堅",
      nameEn: "BATTLE OF PELELIU · Bloody Nose Ridge (Umurbrogol)",
      year: 1944,
      location: "帛琉群島 · 佩里琉島烏穆爾布羅戈爾山 (Peleliu, Palau Islands)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美國海軍陸戰隊第1師與陸軍第81步兵師（魯珀特斯少將、普勒上校）",
      aiSide: "日本第14師團佩里琉地區隊（中川州男大佐）",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 攻堅奪點（11×9 棋盤）：1944年9月15日，美軍陸戰第1師登陸帛琉群島的珊瑚小島——佩里琉島。日軍中川州男大佐徹底放棄海灘萬歲衝鋒，改在島中央鋸齒狀珊瑚山…",
      theme: "iwojima",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "~~~~mHm~~~~",
        "~~c.BFB.c~~",
        "~m.t.m.t.m~",
        "~f.x.a.x.f~",
        "~s.t.=.t.s~",
        "~p.s.=.s.p~",
        "~~r~~~~~r~~",
        "~~~~~~~~~~~",
        "~~~~~~~~~~~"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("flagship", 8, 5), P("battleship", 7, 2), P("battleship", 7, 8), P("cruiser", 7, 4), P("cruiser", 7, 6), P("destroyer", 6, 3), P("destroyer", 6, 7), P("fighter", 8, 3), P("bomber", 8, 7), P("tank", 5, 5), P("engineer", 4, 4), P("engineer", 4, 6), P("mortar", 5, 3), P("mortar", 5, 7), P("commando", 4, 5), P("infantry", 5, 1), P("infantry", 5, 2), P("infantry", 5, 4), P("infantry", 5, 6), P("infantry", 5, 8), P("infantry", 5, 9)],
        ai: [P("hq", 0, 5), P("artillery", 1, 2), P("artillery", 1, 8), P("mortar", 2, 2), P("mortar", 2, 8), P("engineer", 1, 5), P("commando", 1, 4), P("commando", 1, 6), P("commando", 2, 4), P("commando", 2, 6), P("kamikaze", 0, 3), P("fighter", 0, 7), P("infantry", 3, 2), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6), P("infantry", 3, 8)],
      },
      zones: {"flags": [[1, 5], [1, 4], [1, 6], [3, 5]]},
      track: [{"label": "敵軍島嶼洞窟守軍", "side": "ai", "types": ["artillery", "mortar", "engineer", "commando", "kamikaze"], "total": 10, "zeroGood": true}, {"label": "登島陸戰隊兵力", "side": "player", "types": ["tank", "engineer", "mortar", "commando", "infantry"], "total": 12}],
      turnLimit: 17,
      briefing: "1944年9月15日，美軍陸戰第1師登陸帛琉群島的珊瑚小島——佩里琉島。日軍中川州男大佐徹底放棄海灘萬歲衝鋒，改在島中央鋸齒狀珊瑚山脊「烏穆爾布羅戈爾山（美軍稱血鼻嶺 Bloody Nose Ridge）」開鑿500多個互通山洞暗堡(m/B)展開縱深持久戰！奪取機場與血鼻嶺核心！",
      objectiveText: "在 17 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 島嶼攻堅棋盤：島中央為野戰機場(a)，北端為險峻山洞碉堡(m/B/F)；善用艦炮、迫擊炮(mortar)與工兵破除雷區仰攻山頂！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[1, 5], [1, 4], [1, 6], [3, 5]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "原預計4天結束的佩里琉島戰役整整打了73天（1944.9.15–11.27），成為太平洋戰爭美軍傷亡率最高的島嶼攻堅戰之一。中川州男大佐的縱深洞窟防禦戰術隨後被栗林忠道在硫磺島進一步效仿。",
      resultText: {
        win: "戰役大捷！你成功贏得了「僵局II行動 · 佩里琉島血鼻嶺攻堅」的歷史性勝利！",
        lose: "戰局受挫……重新審視「僵局II行動 · 佩里琉島血鼻嶺攻堅」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "17 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    manila: {
      id: "manila",
      name: "光復馬尼拉 · 王城區Intramuros巷戰",
      nameEn: "BATTLE OF MANILA · Storming the Walled City Intramuros",
      year: 1945,
      location: "菲律賓 · 馬尼拉帕西格河與西班牙王城區 (Manila, Philippines)",
      flagP: "🇺🇸", flagA: "🇯🇵",
      playerSide: "美軍第6集團軍第14軍（第37步兵師、第1騎兵師與第11空降師）",
      aiSide: "日本馬尼拉海軍防衛隊（岩淵三次少將）",
      difficulty: 5,
      diffText: "★★★★★ 煉獄 —— 攻堅奪點（11×9 棋盤）：1945年2月，麥克阿瑟大軍進抵「東方珍珠」馬尼拉。日軍海軍少將岩淵三次拒絕山下奉文的撤城命令，率1.7萬名海軍陸戰隊死守馬尼拉鋼筋水泥…",
      theme: "shanghai",
      kind: "zone",
      cols: 11, rows: 9,
      terrain: [
        "...c.H.c...",
        ".h.B.t.B.h.",
        "h.t.hFh.t.h",
        ".u.h.=.h.u.",
        "h.t..=..t.h",
        ".h...=...h.",
        "..c.=.=.c..",
        ".a..=.=..a.",
        "...c.H.c..."
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 8, 5), P("tank", 6, 6), P("tank", 6, 4), P("td", 7, 5), P("engineer", 5, 6), P("engineer", 5, 4), P("mortar", 6, 8), P("mortar", 6, 2), P("artillery", 7, 7), P("artillery", 7, 3), P("commando", 5, 8), P("commando", 5, 2), P("fighter", 7, 9), P("bomber", 7, 1), P("infantry", 5, 10), P("infantry", 5, 7), P("infantry", 5, 5), P("infantry", 5, 3), P("infantry", 5, 0)],
        ai: [P("hq", 0, 5), P("engineer", 2, 5), P("tank", 1, 6), P("tank", 1, 4), P("artillery", 0, 7), P("artillery", 0, 3), P("mortar", 1, 7), P("mortar", 1, 3), P("commando", 2, 8), P("commando", 2, 2), P("infantry", 2, 6), P("infantry", 2, 4), P("infantry", 3, 8), P("infantry", 3, 5), P("infantry", 3, 2)],
      },
      zones: {"flags": [[2, 5], [1, 7], [1, 3]]},
      track: [{"label": "敵軍守城主力", "side": "ai", "types": ["tank", "engineer", "artillery", "mortar", "commando"], "total": 9, "zeroGood": true}, {"label": "攻城突擊兵力", "side": "player", "types": ["tank", "td", "engineer", "mortar", "commando"], "total": 11}],
      turnLimit: 16,
      briefing: "1945年2月，麥克阿瑟大軍進抵「東方珍珠」馬尼拉。日軍海軍少將岩淵三次拒絕山下奉文的撤城命令，率1.7萬名海軍陸戰隊死守馬尼拉鋼筋水泥大樓與擁有400年歷史、厚達12公尺石牆的「西班牙王城區（Intramuros）」！用重炮、坦克與工兵突破街屋(h)解放馬尼拉！",
      objectiveText: "在 16 回合內攻佔至少 2 座敵軍核心要塞/目標點；或將死敵軍指揮部。",
      loseText: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。",
      terrainNote: "11×9 城市攻堅棋盤：敵軍利用城市房屋(h)與碉堡(B)布防；先用火炮、轟炸機與迫擊炮清除街壘，再派工兵與突擊隊奪取市政核心(F7)！",
      aiEval(st) {
        let v = 0;
        for (const [r, c] of [[2, 5], [1, 7], [1, 3]]) {
          const occ = st.board[r][c];
          if (occ && occ.side === "ai") v += 80;
          if (occ && occ.side === "player") v -= 110;
        }
        return v;
      },
      history: "馬尼拉戰役（1945.2.3–3.3）是太平洋戰爭中唯一一場大規模現代都市巷戰。美軍經過一個月逐棟大樓與地下道清剿，全殲岩淵三次麾下1.6萬餘名日軍，但馬尼拉市區與逾10萬平民也在戰火中蒙受浩劫。",
      resultText: {
        win: "戰役大捷！你成功贏得了「光復馬尼拉 · 王城區Intramuros巷戰」的歷史性勝利！",
        lose: "戰局受挫……重新審視「光復馬尼拉 · 王城區Intramuros巷戰」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const flags = st.battle.zones.flags || [];
        let held = 0;
        for (const [r, c] of flags) {
          const p = st.board[r][c];
          if (p && p.side === "player") held++;
        }
        const need = Math.min(2, flags.length || 1);
        if (held >= need) return { result: "win", reason: "我軍成功攻佔敵軍核心要塞與戰略目標！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能攻佔足夠目標點，或我軍指揮部被毀。" };
        return null;
      },
    },
    manchuria: {
      id: "manchuria",
      name: "八月風暴行動 · 遠東滿洲閃電突擊",
      nameEn: "OPERATION AUGUST STORM · Soviet Invasion of Manchuria",
      year: 1945,
      location: "中國東北 · 大興安嶺至牡丹江與哈爾濱 (Manchuria, China)",
      flagP: "☭", flagA: "🇯🇵",
      playerSide: "蘇聯遠東三大方面軍（華西列夫斯基元帥、馬利諾夫斯基元帥、近衛第6坦克集團軍）",
      aiSide: "日本關東軍總司令部（山田乙三大將）",
      difficulty: 4,
      diffText: "★★★★☆ 困難 —— 殲滅主力（12×10 棋盤）：1945年8月9日零時，蘇聯履行雅爾達協定對日宣戰，華西列夫斯基元帥指揮157萬遠東紅軍、5,500輛坦克自走炮與喀秋莎火箭炮，從東西北…",
      theme: "kursk",
      kind: "hunt",
      cols: 12, rows: 10,
      terrain: [
        "c..l.==.l..c",
        ".a.l.==.l.a.",
        "...l.==.l...",
        ".t.B.==.B.t.",
        "f..x....x..f",
        "f..x....x..f",
        ".t.B.==.B.t.",
        "...l.==.l...",
        ".a.l.==.l.a.",
        "c..l.==.l..c"
      ],
      playerDir: -1, aiDir: 1,
      promotion: true,
      pieces: {
        player: [P("hq", 9, 5), P("td", 8, 4), P("td", 8, 7), P("tank", 7, 2), P("tank", 7, 5), P("tank", 7, 6), P("tank", 7, 9), P("katyusha", 8, 3), P("katyusha", 8, 8), P("artillery", 9, 3), P("artillery", 9, 8), P("engineer", 6, 3), P("engineer", 6, 8), P("fighter", 8, 1), P("bomber", 8, 10), P("infantry", 6, 1), P("infantry", 6, 4), P("infantry", 6, 5), P("infantry", 6, 6), P("infantry", 6, 7), P("infantry", 6, 10)],
        ai: [P("hq", 0, 5), P("td", 1, 4), P("td", 1, 7), P("tank", 2, 2), P("tank", 2, 5), P("tank", 2, 6), P("tank", 2, 9), P("katyusha", 1, 3), P("katyusha", 1, 8), P("artillery", 0, 3), P("artillery", 0, 8), P("engineer", 3, 3), P("engineer", 3, 8), P("fighter", 1, 1), P("bomber", 1, 10), P("infantry", 3, 1), P("infantry", 3, 4), P("infantry", 3, 5), P("infantry", 3, 6), P("infantry", 3, 7), P("infantry", 3, 10)],
      },
      zones: {},
      track: [{"label": "敵方裝甲與火箭炮集群", "side": "ai", "types": ["td", "tank", "katyusha"], "total": 8, "zeroGood": true}, {"label": "我方裝甲與火箭炮集群", "side": "player", "types": ["td", "tank", "katyusha"], "total": 8}],
      turnLimit: 16,
      briefing: "1945年8月9日零時，蘇聯履行雅爾達協定對日宣戰，華西列夫斯基元帥指揮157萬遠東紅軍、5,500輛坦克自走炮與喀秋莎火箭炮，從東西北三面越過邊境，翻越大興安嶺天險向日本關東軍發起「八月風暴行動」！在 12×10 戰場上徹底摧毀關東軍裝甲與火炮集群！",
      objectiveText: "在 16 回合內全殲敵軍指定主力部隊；或將死敵軍指揮部/旗艦。",
      loseText: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。",
      terrainNote: "12×10 史詩級超大型裝甲棋盤：雙車道公路(=)與鐵路(l)貫穿南北，兩翼設有戰壕(t)、碉堡(B)、雷區(x)與野戰機場(a)。",
      aiEval(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        return rem * 55;
      },
      history: "八月風暴行動是二戰規模最龐大的大縱深閃電戰。蘇軍近衛第6坦克集團軍在短短一週內越過大興安嶺推進逾800公里，擊潰號稱「皇軍之花」的70萬日本關東軍，加速了日本於8月15日宣布無條件投降。",
      resultText: {
        win: "戰役大捷！你成功贏得了「八月風暴行動 · 遠東滿洲閃電突擊」的歷史性勝利！",
        lose: "戰局受挫……重新審視「八月風暴行動 · 遠東滿洲閃電突擊」的地形與兵種配合，再挑戰一次！",
      },
      endCheck(st) {
        const tTypes = (st.battle.track[0] && st.battle.track[0].types) || ["tank"];
        const rem = piecesOf(st, "ai").filter(p => tTypes.includes(p.type)).length;
        if (rem === 0)
          return { result: "win", reason: "敵軍主力部隊已被我軍徹底全殲！" };
        if (st.playerTurns >= st.battle.turnLimit)
          return { result: "lose", reason: "16 回合結束未能全殲敵軍主力，或我軍指揮部/旗艦被毀。" };
        return null;
      },
    }
  };
  Object.assign(BATTLES, EXPANSION_BATTLES);

  const POS_120 = {"shanghai": {"lon": 121.47, "lat": 31.23, "lx": -12, "ly": -10, "anchor": "end"}, "westerplatte": {"lon": 18.67, "lat": 54.4, "lx": 12, "ly": -14, "anchor": "start"}, "narvik": {"lon": 17.42, "lat": 68.43, "lx": 14, "ly": -6, "anchor": "start"}, "sedan": {"lon": 4.94, "lat": 49.7, "lx": -12, "ly": 18, "anchor": "end"}, "crete": {"lon": 24.89, "lat": 35.24, "lx": 12, "ly": 18, "anchor": "start"}, "tobruk": {"lon": 23.95, "lat": 32.08, "lx": -12, "ly": 20, "anchor": "end"}, "singapore": {"lon": 103.82, "lat": 1.35, "lx": -12, "ly": 14, "anchor": "end"}, "coral": {"lon": 155.0, "lat": -15.0, "lx": 12, "ly": 18, "anchor": "start"}, "sevastopol": {"lon": 33.52, "lat": 44.61, "lx": 12, "ly": 14, "anchor": "start"}, "tarawa": {"lon": 172.92, "lat": 1.33, "lx": -10, "ly": -12, "anchor": "end"}, "cassino": {"lon": 13.83, "lat": 41.49, "lx": -12, "ly": 14, "anchor": "end"}, "imphal": {"lon": 93.94, "lat": 24.81, "lx": -12, "ly": -8, "anchor": "end"}, "leyte": {"lon": 125.0, "lat": 10.8, "lx": -12, "ly": 14, "anchor": "end"}, "bulge": {"lon": 5.72, "lat": 50.0, "lx": 14, "ly": 6, "anchor": "start"}, "okinawa": {"lon": 127.68, "lat": 26.21, "lx": 14, "ly": -8, "anchor": "start"}, "hk_shamchun": {"lon": 114.11, "lat": 22.52, "lx": -14, "ly": -12, "anchor": "end"}, "hk_gindrinkers": {"lon": 114.14, "lat": 22.37, "lx": -16, "ly": -4, "anchor": "end"}, "hk_devil": {"lon": 114.24, "lat": 22.29, "lx": 14, "ly": -10, "anchor": "start"}, "hk_kowloon": {"lon": 114.17, "lat": 22.3, "lx": -14, "ly": -12, "anchor": "end"}, "hk_northpoint": {"lon": 114.2, "lat": 22.29, "lx": 14, "ly": 4, "anchor": "start"}, "hk_wongnaichung": {"lon": 114.19, "lat": 22.26, "lx": -14, "ly": 8, "anchor": "end"}, "hk_jardine": {"lon": 114.2, "lat": 22.27, "lx": 14, "ly": 14, "anchor": "start"}, "hk_stanley": {"lon": 114.21, "lat": 22.21, "lx": 14, "ly": 22, "anchor": "start"}, "mukden": {"lon": 123.43, "lat": 41.8, "lx": 12, "ly": -10, "anchor": "start"}, "jiangqiao": {"lon": 123.92, "lat": 47.35, "lx": -12, "ly": -8, "anchor": "end"}, "shanghai1932": {"lon": 121.44, "lat": 31.32, "lx": -14, "ly": -14, "anchor": "end"}, "xifengkou": {"lon": 118.32, "lat": 40.42, "lx": -12, "ly": -8, "anchor": "end"}, "lugouqiao": {"lon": 116.22, "lat": 39.85, "lx": -14, "ly": 8, "anchor": "end"}, "pingxingguan": {"lon": 113.95, "lat": 39.32, "lx": -14, "ly": 12, "anchor": "end"}, "xinkou": {"lon": 112.73, "lat": 38.65, "lx": -14, "ly": 16, "anchor": "end"}, "nanjing": {"lon": 118.79, "lat": 32.06, "lx": -14, "ly": -6, "anchor": "end"}, "taierzhuang": {"lon": 117.73, "lat": 34.56, "lx": 12, "ly": -10, "anchor": "start"}, "wanjialing": {"lon": 115.65, "lat": 29.32, "lx": -14, "ly": 12, "anchor": "end"}, "khalkhin": {"lon": 118.62, "lat": 47.72, "lx": 14, "ly": -8, "anchor": "start"}, "kunlunguan": {"lon": 108.65, "lat": 23.02, "lx": -14, "ly": 10, "anchor": "end"}, "hundredreg": {"lon": 113.6, "lat": 37.98, "lx": -14, "ly": 8, "anchor": "end"}, "changsha": {"lon": 112.97, "lat": 28.2, "lx": -14, "ly": 6, "anchor": "end"}, "yenangyaung": {"lon": 94.87, "lat": 20.46, "lx": -12, "ly": -10, "anchor": "end"}, "changde": {"lon": 111.69, "lat": 29.05, "lx": -14, "ly": -4, "anchor": "end"}, "songshan": {"lon": 98.88, "lat": 24.75, "lx": -12, "ly": 12, "anchor": "end"}, "hengyang": {"lon": 112.57, "lat": 26.89, "lx": -14, "ly": 10, "anchor": "end"}, "xiangxi": {"lon": 110.55, "lat": 27.25, "lx": -14, "ly": 14, "anchor": "end"}, "bzura": {"lon": 19.45, "lat": 52.12, "lx": -12, "ly": 10, "anchor": "end"}, "riverplate": {"lon": -55.5, "lat": -35.0, "lx": 14, "ly": 6, "anchor": "start"}, "suomussalmi": {"lon": 28.91, "lat": 64.88, "lx": 14, "ly": -6, "anchor": "start"}, "mannerheim": {"lon": 29.05, "lat": 60.52, "lx": 12, "ly": 8, "anchor": "start"}, "ebenemael": {"lon": 5.67, "lat": 50.79, "lx": -14, "ly": -10, "anchor": "end"}, "arras": {"lon": 2.77, "lat": 50.29, "lx": -14, "ly": 8, "anchor": "end"}, "taranto": {"lon": 17.24, "lat": 40.47, "lx": 12, "ly": 12, "anchor": "start"}, "compass": {"lon": 25.92, "lat": 31.61, "lx": -12, "ly": -10, "anchor": "end"}, "matapan": {"lon": 22.48, "lat": 36.38, "lx": -12, "ly": 16, "anchor": "end"}, "bismarck": {"lon": -22.0, "lat": 55.0, "lx": 12, "ly": -10, "anchor": "start"}, "malta": {"lon": 14.51, "lat": 35.89, "lx": 12, "ly": 14, "anchor": "start"}, "stnazaires": {"lon": -2.2, "lat": 47.27, "lx": -14, "ly": 8, "anchor": "end"}, "birhakeim": {"lon": 23.48, "lat": 31.59, "lx": -14, "ly": 14, "anchor": "end"}, "dieppe": {"lon": 1.08, "lat": 49.92, "lx": -14, "ly": -10, "anchor": "end"}, "torch": {"lon": -7.58, "lat": 33.57, "lx": -12, "ly": 12, "anchor": "end"}, "kasserine": {"lon": 8.83, "lat": 35.17, "lx": -12, "ly": 16, "anchor": "end"}, "husky": {"lon": 14.25, "lat": 37.07, "lx": -12, "ly": 14, "anchor": "end"}, "salerno": {"lon": 14.76, "lat": 40.68, "lx": -14, "ly": 8, "anchor": "end"}, "northcape": {"lon": 25.78, "lat": 72.5, "lx": 14, "ly": 6, "anchor": "start"}, "anzio": {"lon": 12.63, "lat": 41.45, "lx": -14, "ly": 12, "anchor": "end"}, "caen": {"lon": -0.37, "lat": 49.18, "lx": -14, "ly": 16, "anchor": "end"}, "falaise": {"lon": -0.19, "lat": 48.89, "lx": 12, "ly": 16, "anchor": "start"}, "dragoon": {"lon": 6.64, "lat": 43.27, "lx": 12, "ly": 14, "anchor": "start"}, "paris": {"lon": 2.35, "lat": 48.85, "lx": -14, "ly": 12, "anchor": "end"}, "aachen": {"lon": 6.08, "lat": 50.77, "lx": 14, "ly": -6, "anchor": "start"}, "remagen": {"lon": 7.23, "lat": 50.57, "lx": 14, "ly": 12, "anchor": "start"}, "brest": {"lon": 23.65, "lat": 52.08, "lx": 12, "ly": -8, "anchor": "start"}, "smolensk": {"lon": 32.04, "lat": 54.78, "lx": -14, "ly": -8, "anchor": "end"}, "kiev": {"lon": 30.52, "lat": 50.45, "lx": -12, "ly": 12, "anchor": "end"}, "leningrad": {"lon": 30.33, "lat": 59.93, "lx": 14, "ly": -6, "anchor": "start"}, "rostov": {"lon": 39.7, "lat": 47.23, "lx": 12, "ly": 10, "anchor": "start"}, "rzhev": {"lon": 34.33, "lat": 56.26, "lx": -14, "ly": -10, "anchor": "end"}, "caucasus": {"lon": 44.5, "lat": 43.02, "lx": 14, "ly": 10, "anchor": "start"}, "uranus": {"lon": 43.52, "lat": 48.69, "lx": -14, "ly": -10, "anchor": "end"}, "kharkov": {"lon": 36.23, "lat": 49.99, "lx": 14, "ly": -6, "anchor": "start"}, "dnieper": {"lon": 31.45, "lat": 49.75, "lx": -14, "ly": 14, "anchor": "end"}, "korsun": {"lon": 31.26, "lat": 49.42, "lx": 14, "ly": 8, "anchor": "start"}, "bagration": {"lon": 27.56, "lat": 53.9, "lx": 14, "ly": -8, "anchor": "start"}, "vilnius": {"lon": 25.28, "lat": 54.68, "lx": 12, "ly": -10, "anchor": "start"}, "jassy": {"lon": 27.6, "lat": 47.16, "lx": -14, "ly": 10, "anchor": "end"}, "budapest": {"lon": 19.04, "lat": 47.49, "lx": 12, "ly": 12, "anchor": "start"}, "konigsberg": {"lon": 20.45, "lat": 54.71, "lx": 14, "ly": -12, "anchor": "start"}, "seelow": {"lon": 14.38, "lat": 52.53, "lx": 14, "ly": 4, "anchor": "start"}, "prague": {"lon": 14.43, "lat": 50.07, "lx": 12, "ly": 14, "anchor": "start"}, "wake": {"lon": 166.64, "lat": 19.28, "lx": -12, "ly": -10, "anchor": "end"}, "malaya_sea": {"lon": 104.5, "lat": 3.56, "lx": 14, "ly": -6, "anchor": "start"}, "bataan": {"lon": 120.48, "lat": 14.6, "lx": -14, "ly": -8, "anchor": "end"}, "corregidor": {"lon": 120.57, "lat": 14.38, "lx": -14, "ly": 12, "anchor": "end"}, "javasea": {"lon": 112.0, "lat": -6.0, "lx": -12, "ly": 14, "anchor": "end"}, "doolittle": {"lon": 152.0, "lat": 35.5, "lx": 14, "ly": -8, "anchor": "start"}, "milnebay": {"lon": 150.45, "lat": -10.37, "lx": 14, "ly": -6, "anchor": "start"}, "kokoda": {"lon": 147.74, "lat": -8.87, "lx": 12, "ly": -14, "anchor": "start"}, "savo": {"lon": 159.81, "lat": -9.13, "lx": 14, "ly": 8, "anchor": "start"}, "santacruz": {"lon": 166.5, "lat": -10.5, "lx": 14, "ly": 14, "anchor": "start"}, "bismarcksea": {"lon": 148.5, "lat": -6.5, "lx": -14, "ly": -8, "anchor": "end"}, "attu": {"lon": 172.9, "lat": 52.88, "lx": -12, "ly": 12, "anchor": "end"}, "bougainville": {"lon": 155.12, "lat": -6.22, "lx": 14, "ly": 4, "anchor": "start"}, "kwajalein": {"lon": 167.73, "lat": 8.72, "lx": 12, "ly": -10, "anchor": "start"}, "saipan": {"lon": 145.75, "lat": 15.18, "lx": 14, "ly": -6, "anchor": "start"}, "philippinesea": {"lon": 138.0, "lat": 16.0, "lx": -14, "ly": -8, "anchor": "end"}, "peleliu": {"lon": 134.25, "lat": 7.0, "lx": -14, "ly": 12, "anchor": "end"}, "manila": {"lon": 120.98, "lat": 14.59, "lx": -14, "ly": 16, "anchor": "end"}, "manchuria": {"lon": 126.53, "lat": 45.8, "lx": 14, "ly": -10, "anchor": "start"}};
  Object.assign(MAP_POS, POS_120);

  const SHORT_NAMES = {"dunkirk": "敦克爾克", "dday": "諾曼第 D-Day", "pearl": "珍珠港", "midway": "中途島", "warsaw": "華沙起義", "bob": "不列顛空戰", "moscow": "莫斯科保衛戰", "atlantic": "大西洋航線", "alamein": "阿拉曼決戰", "stalingrad": "斯大林格勒", "guadalcanal": "瓜達爾卡納爾", "kursk": "庫斯克會戰", "market": "市場花園", "iwojima": "硫磺島", "berlin": "攻克柏林", "shanghai": "淞滬·四行倉庫", "westerplatte": "但澤·韋斯特普拉特", "narvik": "納爾維克峽灣", "sedan": "阿登·強渡色當", "crete": "克里特島空降", "tobruk": "托布魯克圍城", "singapore": "新加坡保衛戰", "coral": "珊瑚海海戰", "sevastopol": "塞瓦斯托波爾", "tarawa": "塔拉瓦環礁", "cassino": "卡西諾山", "imphal": "英帕爾·科希馬", "leyte": "雷伊泰灣海戰", "bulge": "突出部·巴斯托涅", "okinawa": "沖繩島·鋼鐵暴風", "hk_shamchun": "香港·深圳河前哨", "hk_gindrinkers": "香港·醉酒灣防線", "hk_devil": "香港·魔鬼山要塞", "hk_kowloon": "香港·九龍撤退", "hk_northpoint": "香港·北角電廠巷戰", "hk_wongnaichung": "香港·黃泥涌峽血戰", "hk_jardine": "香港·渣甸山爭奪戰", "hk_stanley": "香港·赤柱最後抵抗", "mukden": "瀋陽·北大營", "jiangqiao": "江橋·嫩江鐵橋", "shanghai1932": "一二八·廟行大捷", "xifengkou": "長城·喜峰口", "lugouqiao": "盧溝橋·宛平城", "pingxingguan": "山西·平型關", "xinkou": "忻口·夜襲陽明堡", "nanjing": "南京·紫金山光華門", "taierzhuang": "徐州·台兒莊大捷", "wanjialing": "武漢·萬家嶺大捷", "khalkhin": "諾門罕·哈拉哈河", "kunlunguan": "桂南·崑崙關攻堅", "hundredreg": "華北·百團大戰", "changsha": "長沙·天爐大捷", "yenangyaung": "緬甸·仁安羌大捷", "changde": "湖南·常德保衛戰", "songshan": "滇西·松山血戰", "hengyang": "湖南·衡陽保衛戰", "xiangxi": "湘西·雪峰山會戰", "bzura": "波蘭·布祖拉河", "riverplate": "拉普拉塔河口", "suomussalmi": "芬蘭·蘇奧穆斯薩爾米", "mannerheim": "芬蘭·曼納海姆防線", "ebenemael": "比利時·埃本埃美爾", "arras": "法國·阿拉斯反擊", "taranto": "義大利·塔蘭托奇襲", "compass": "北非·羅盤行動", "matapan": "地中海·馬塔潘角", "bismarck": "大西洋·追擊俾斯麥", "malta": "地中海·馬耳他護航", "stnazaires": "法國·聖納澤爾奇襲", "birhakeim": "北非·比爾哈凱姆", "dieppe": "法國·迪耶普奇襲", "torch": "北非·火炬行動", "kasserine": "突尼斯·凱塞林山口", "husky": "西西里·哈士奇行動", "salerno": "義大利·薩萊諾登陸", "northcape": "北極·北角海戰", "anzio": "義大利·安齊奧灘頭", "caen": "諾曼第·卡昂裝甲戰", "falaise": "法國·法萊斯口袋", "dragoon": "南法·龍騎兵行動", "paris": "法國·解放巴黎", "aachen": "德國·亞琛巷戰", "remagen": "萊茵河·雷馬根大橋", "brest": "東線·布列斯特要塞", "smolensk": "東線·斯摩棱斯克", "kiev": "烏克蘭·基輔會戰", "leningrad": "列寧格勒·生命之路", "rostov": "頓河·羅斯托夫反擊", "rzhev": "東線·勒熱夫戰役", "caucasus": "高加索·山脈爭奪", "uranus": "天王星行動·卡拉奇", "kharkov": "烏克蘭·哈爾科夫", "dnieper": "東線·強渡第聶伯河", "korsun": "東線·科爾孫口袋", "bagration": "東線·巴格拉基昂", "vilnius": "波羅的海·維爾紐斯", "jassy": "巴爾幹·雅西奇西瑙", "budapest": "多瑙河·布達佩斯", "konigsberg": "東普魯士·柯尼斯堡", "seelow": "柏林東門·澤洛高地", "prague": "捷克·布拉格攻勢", "wake": "中太平洋·威克島", "malaya_sea": "馬來亞·Z艦隊海戰", "bataan": "菲律賓·巴丹半島", "corregidor": "菲律賓·科雷希多島", "javasea": "東印度·爪哇海海戰", "doolittle": "太平洋·杜立特空襲", "milnebay": "新幾內亞·米爾恩灣", "kokoda": "新幾內亞·科科達小徑", "savo": "所羅門·鐵底灣夜戰", "santacruz": "南太·聖克魯斯海戰", "bismarcksea": "西南太·俾斯麥海", "attu": "阿留申·阿圖島", "bougainville": "所羅門·布干維爾島", "kwajalein": "馬紹爾·夸賈林環礁", "saipan": "馬里亞納·塞班島", "philippinesea": "菲律賓海·馬里亞納", "peleliu": "帛琉·佩里琉島", "manila": "菲律賓·馬尼拉巷戰", "manchuria": "遠東·八月風暴"};
  const PLACE_NAMES = {"dunkirk": "法國", "dday": "法國", "pearl": "夏威夷", "midway": "中太平洋", "warsaw": "波蘭", "bob": "英國", "moscow": "蘇聯", "atlantic": "北大西洋", "alamein": "埃及", "stalingrad": "蘇聯", "guadalcanal": "所羅門", "kursk": "蘇聯", "market": "荷蘭", "iwojima": "日本", "berlin": "德國", "shanghai": "中國上海", "westerplatte": "波蘭", "narvik": "挪威", "sedan": "法國", "crete": "希臘", "tobruk": "利比亞", "singapore": "馬來亞", "coral": "南太平洋", "sevastopol": "克里米亞", "tarawa": "中太平洋", "cassino": "義大利", "imphal": "英屬印度", "leyte": "菲律賓", "bulge": "比利時", "okinawa": "琉球", "hk_shamchun": "香港新界", "hk_gindrinkers": "香港葵涌/城門", "hk_devil": "香港鯉魚門", "hk_kowloon": "香港九龍尖沙咀", "hk_northpoint": "香港島北角", "hk_wongnaichung": "香港島黃泥涌", "hk_jardine": "香港島渣甸山", "hk_stanley": "香港島赤柱", "mukden": "中國東北", "jiangqiao": "中國黑龍江", "shanghai1932": "中國上海", "xifengkou": "中國長城", "lugouqiao": "中國北平", "pingxingguan": "中國山西", "xinkou": "中國山西", "nanjing": "中國江蘇", "taierzhuang": "中國山東", "wanjialing": "中國江西", "khalkhin": "中蒙邊境", "kunlunguan": "中國廣西", "hundredreg": "中國華北", "changsha": "中國湖南", "yenangyaung": "緬甸仁安羌", "changde": "中國湖南", "songshan": "中國雲南", "hengyang": "中國湖南", "xiangxi": "中國湖南", "bzura": "波蘭", "riverplate": "南大西洋", "suomussalmi": "芬蘭", "mannerheim": "芬蘭地峽", "ebenemael": "比利時", "arras": "法國北部", "taranto": "義大利南部", "compass": "埃及/利比亞", "matapan": "希臘外海", "bismarck": "北大西洋", "malta": "馬耳他", "stnazaires": "法國西岸", "birhakeim": "利比亞", "dieppe": "法國北部", "torch": "摩洛哥", "kasserine": "突尼斯", "husky": "義大利西西里", "salerno": "義大利南部", "northcape": "北冰洋挪威海", "anzio": "義大利中部", "caen": "法國諾曼第", "falaise": "法國諾曼第", "dragoon": "法國南部", "paris": "法國巴黎", "aachen": "德國西部", "remagen": "德國萊茵河", "brest": "白俄羅斯", "smolensk": "蘇聯西部", "kiev": "烏克蘭", "leningrad": "蘇聯西北部", "rostov": "蘇聯南部", "rzhev": "蘇聯中部", "caucasus": "高加索山脈", "uranus": "蘇聯頓河", "kharkov": "烏克蘭東部", "dnieper": "烏克蘭第聶伯河", "korsun": "烏克蘭中部", "bagration": "白俄羅斯明斯克", "vilnius": "立陶宛", "jassy": "羅馬尼亞/摩爾多瓦", "budapest": "匈牙利", "konigsberg": "東普魯士", "seelow": "德國東部", "prague": "捷克布拉格", "wake": "威克島", "malaya_sea": "馬來亞外海", "bataan": "菲律賓呂宋", "corregidor": "馬尼拉灣", "javasea": "印尼爪哇海", "doolittle": "日本外海", "milnebay": "新幾內亞", "kokoda": "新幾內亞山脈", "savo": "所羅門群島", "santacruz": "聖克魯斯群島", "bismarcksea": "俾斯麥海", "attu": "阿拉斯加阿留申", "bougainville": "北所羅門", "kwajalein": "馬紹爾群島", "saipan": "塞班島", "philippinesea": "菲律賓海", "peleliu": "帛琉群島", "manila": "菲律賓馬尼拉", "manchuria": "中國東北滿洲"};
  const BATTLE_THEATERS = {"dunkirk": "europe", "dday": "europe", "pearl": "pacific", "midway": "pacific", "warsaw": "east", "bob": "europe", "moscow": "east", "atlantic": "europe", "alamein": "europe", "stalingrad": "east", "guadalcanal": "pacific", "kursk": "east", "market": "europe", "iwojima": "pacific", "berlin": "east", "shanghai": "china", "westerplatte": "europe", "narvik": "europe", "sedan": "europe", "crete": "europe", "tobruk": "europe", "singapore": "pacific", "coral": "pacific", "sevastopol": "east", "tarawa": "pacific", "cassino": "europe", "imphal": "china", "leyte": "pacific", "bulge": "europe", "okinawa": "pacific", "hk_shamchun": "hk", "hk_gindrinkers": "hk", "hk_devil": "hk", "hk_kowloon": "hk", "hk_northpoint": "hk", "hk_wongnaichung": "hk", "hk_jardine": "hk", "hk_stanley": "hk", "mukden": "china", "jiangqiao": "china", "shanghai1932": "china", "xifengkou": "china", "lugouqiao": "china", "pingxingguan": "china", "xinkou": "china", "nanjing": "china", "taierzhuang": "china", "wanjialing": "china", "khalkhin": "china", "kunlunguan": "china", "hundredreg": "china", "changsha": "china", "yenangyaung": "china", "changde": "china", "songshan": "china", "hengyang": "china", "xiangxi": "china", "bzura": "europe", "riverplate": "europe", "suomussalmi": "europe", "mannerheim": "europe", "ebenemael": "europe", "arras": "europe", "taranto": "europe", "compass": "europe", "matapan": "europe", "bismarck": "europe", "malta": "europe", "stnazaires": "europe", "birhakeim": "europe", "dieppe": "europe", "torch": "europe", "kasserine": "europe", "husky": "europe", "salerno": "europe", "northcape": "europe", "anzio": "europe", "caen": "europe", "falaise": "europe", "dragoon": "europe", "paris": "europe", "aachen": "europe", "remagen": "europe", "brest": "east", "smolensk": "east", "kiev": "east", "leningrad": "east", "rostov": "east", "rzhev": "east", "caucasus": "east", "uranus": "east", "kharkov": "east", "dnieper": "east", "korsun": "east", "bagration": "east", "vilnius": "east", "jassy": "east", "budapest": "east", "konigsberg": "east", "seelow": "east", "prague": "east", "wake": "pacific", "malaya_sea": "pacific", "bataan": "pacific", "corregidor": "pacific", "javasea": "pacific", "doolittle": "pacific", "milnebay": "pacific", "kokoda": "pacific", "savo": "pacific", "santacruz": "pacific", "bismarcksea": "pacific", "attu": "pacific", "bougainville": "pacific", "kwajalein": "pacific", "saipan": "pacific", "philippinesea": "pacific", "peleliu": "pacific", "manila": "pacific", "manchuria": "china"};
  const ALL_120_ORDER = ["mukden", "jiangqiao", "shanghai1932", "xifengkou", "shanghai", "lugouqiao", "pingxingguan", "xinkou", "nanjing", "taierzhuang", "wanjialing", "westerplatte", "khalkhin", "kunlunguan", "bzura", "riverplate", "suomussalmi", "narvik", "sedan", "dunkirk", "bob", "hundredreg", "mannerheim", "ebenemael", "arras", "taranto", "compass", "tobruk", "crete", "pearl", "changsha", "matapan", "bismarck", "brest", "smolensk", "kiev", "leningrad", "rostov", "wake", "malaya_sea", "hk_shamchun", "hk_gindrinkers", "hk_devil", "hk_kowloon", "hk_northpoint", "hk_wongnaichung", "hk_jardine", "hk_stanley", "moscow", "singapore", "coral", "midway", "atlantic", "sevastopol", "guadalcanal", "stalingrad", "alamein", "yenangyaung", "malta", "stnazaires", "birhakeim", "dieppe", "torch", "rzhev", "caucasus", "uranus", "bataan", "corregidor", "javasea", "doolittle", "milnebay", "kokoda", "savo", "santacruz", "kursk", "tarawa", "changde", "kasserine", "husky", "salerno", "northcape", "kharkov", "dnieper", "bismarcksea", "attu", "bougainville", "cassino", "imphal", "dday", "warsaw", "market", "leyte", "bulge", "songshan", "hengyang", "anzio", "caen", "falaise", "dragoon", "paris", "aachen", "korsun", "bagration", "vilnius", "jassy", "budapest", "kwajalein", "saipan", "philippinesea", "peleliu", "iwojima", "okinawa", "berlin", "xiangxi", "remagen", "konigsberg", "seelow", "prague", "manila", "manchuria"];

  const MAJOR_PINS = new Set([
    "mukden", "shanghai", "khalkhin", "westerplatte", "narvik", "dunkirk", "bob",
    "tobruk", "pearl", "hk_gindrinkers", "hk_wongnaichung", "hk_stanley", "moscow",
    "singapore", "midway", "stalingrad", "alamein", "guadalcanal", "kursk",
    "dday", "bagration", "leyte", "bulge", "iwojima", "okinawa", "berlin"
  ]);

  BATTLE_ORDER.length = 0;
  ALL_120_ORDER.forEach(id => BATTLE_ORDER.push(id));