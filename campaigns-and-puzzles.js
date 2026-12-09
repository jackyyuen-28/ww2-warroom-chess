/* ==========================================================================
 * 烽煙棋局 · 核心軍團連戰模式 & 二戰經典戰術殘局解謎系統
 * (Panzer-General Style Campaign Core Army Carryover & Tactical Puzzles)
 * ========================================================================== */
"use strict";

/* ==========================================================================
 * 1. Core Army Campaigns (Surviving Veteran Units & CP Carry Over Between Battles)
 * ========================================================================== */
const CORE_CAMPAIGNS = [
  {
    id: "camp_hk1941",
    title: "1941 香港十八日保衛戰 · 核心軍團連戰",
    faction: "hk",
    flag: "🇭🇰",
    desc: "由深圳河前哨一路苦戰至赤柱半島。每關存活並晉升「★ 王牌」的駐港守軍兵種將繼承至下一場防禦戰，並額外獲得 +25 指揮戰意！",
    stages: ["hk_shamchun", "hk_gindrinkers", "hk_devil", "hk_kowloon", "hk_northpoint", "hk_wongnaichung", "hk_jardine", "hk_stanley"],
  },
  {
    id: "camp_east",
    title: "蘇德東線大反攻 · 近衛紅軍連戰",
    faction: "ussr",
    flag: "☭",
    desc: "從莫斯科城下血戰出發，歷經史達林格勒、庫爾斯克與華沙，最終將紅旗插上柏林國會大廈！",
    stages: ["moscow", "stalingrad", "kursk", "warsaw", "berlin"],
  },
  {
    id: "camp_west",
    title: "西歐解放之路 · 盟軍遠征連戰",
    faction: "uk",
    flag: "🇬🇧",
    desc: "從敦克爾克奇蹟撤退重整旗鼓，撐過不列顛空戰、阿拉敏大捷，重返諾曼第並挺進萊茵河！",
    stages: ["dunkirk", "bob", "alamein", "dday", "market"],
  },
  {
    id: "camp_pacific",
    title: "太平洋跳島血戰 · 聯合艦隊反擊",
    faction: "us",
    flag: "🇺🇸",
    desc: "從珍珠港烈焰中浴火重生，決勝中途島、血戰瓜達爾卡納爾與硫磺島！",
    stages: ["pearl", "midway", "guadalcanal", "iwojima"],
  },
];

const CORE_CAMP_KEY = "ww2_core_campaigns_v1";
let activeCoreCampaignId = null;

function loadCoreCampaignState() {
  try { return JSON.parse(localStorage.getItem(CORE_CAMP_KEY)) || {}; } catch (e) { return {}; }
}
function saveCoreCampaignState(data) {
  try { localStorage.setItem(CORE_CAMP_KEY, JSON.stringify(data)); } catch (e) {}
}

function getCampaignProgress(campId) {
  const all = loadCoreCampaignState();
  return all[campId] || { stageIdx: 0, veterans: [], totalKills: 0, completed: false };
}

function recordCampaignStageWin(stObj) {
  if (!activeCoreCampaignId) return null;
  const camp = CORE_CAMPAIGNS.find(c => c.id === activeCoreCampaignId);
  if (!camp) return null;
  const all = loadCoreCampaignState();
  const cur = all[camp.id] || { stageIdx: 0, veterans: [], totalKills: 0, completed: false };

  /* Collect surviving veteran unit types to carry forward */
  const survivingVets = piecesOf(stObj, "player").filter(p => p.vet).map(p => p.type);
  const mergedVets = Array.from(new Set([...cur.veterans, ...survivingVets])).slice(0, 6);
  const idx = camp.stages.indexOf(stObj.bid);
  const nextIdx = idx >= 0 ? idx + 1 : cur.stageIdx + 1;

  cur.veterans = mergedVets;
  cur.totalKills += (stObj.captured?.player || []).length;
  if (nextIdx >= camp.stages.length) {
    cur.completed = true;
    cur.stageIdx = camp.stages.length;
  } else {
    cur.stageIdx = Math.max(cur.stageIdx, nextIdx);
  }
  all[camp.id] = cur;
  saveCoreCampaignState(all);
  return { camp, cur, nextBid: nextIdx < camp.stages.length ? camp.stages[nextIdx] : null };
}

function applyCoreCampaignBonuses(stObj) {
  if (!activeCoreCampaignId) return;
  const prog = getCampaignProgress(activeCoreCampaignId);
  if (!prog.veterans || !prog.veterans.length) return;
  let promoted = 0;
  for (const vt of prog.veterans) {
    const unit = piecesOf(stObj, "player").find(p => p.type === vt && !p.vet);
    if (unit) { unit.vet = true; promoted++; }
  }
  if (promoted > 0) {
    stObj.cp = Math.min(100, (stObj.cp || 25) + 25);
    logMsg(stObj, `★ 核心軍團繼承：${promoted} 支歷戰王牌老兵隨軍出征，開局額外獲得 +25 戰意 CP！`, "good");
  }
}

window.startCoreCampaignStage = function(campId, stageIndex) {
  const camp = CORE_CAMPAIGNS.find(c => c.id === campId);
  if (!camp) return;
  const bid = camp.stages[Math.min(stageIndex, camp.stages.length - 1)];
  if (!BATTLES[bid]) return;
  activeCoreCampaignId = campId;
  closeModal();
  openBrief(bid);
};

window.resetCoreCampaign = function(campId) {
  const all = loadCoreCampaignState();
  delete all[campId];
  saveCoreCampaignState(all);
  showCoreCampaignsModal();
};

window.showCoreCampaignsModal = function() {
  const cards = CORE_CAMPAIGNS.map(c => {
    const prog = getCampaignProgress(c.id);
    const total = c.stages.length;
    const done = Math.min(prog.stageIdx, total);
    const pct = Math.round((done / total) * 100);
    const vetBadges = (prog.veterans || []).map(v => `<span class="codex-faction-tag">★ ${PIECE_DEFS[v]?.name || v}</span>`).join("");
    const stagePills = c.stages.map((bid, i) => {
      const b = BATTLES[bid];
      const cls = i < done ? "p" : (i === done ? "a" : "n");
      return `<span class="zone-chip ${cls}" style="cursor:pointer" onclick="startCoreCampaignStage('${c.id}', ${i})">${i + 1}. ${b ? b.name : bid}</span>`;
    }).join("");
    return `<div class="brief-card" style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:5px">
        <b style="font-size:15px;color:var(--accent-bright)">${c.flag} ${c.title}</b>
        <span style="font-family:var(--font-mono);font-size:11.5px;color:var(--good)">進度 ${done}/${total} (${pct}%) · 累計殲敵 ${prog.totalKills}</span>
      </div>
      <div style="font-size:12px;color:var(--dim);margin-bottom:7px">${c.desc}</div>
      <div class="zone-status" style="margin-bottom:8px">${stagePills}</div>
      ${vetBadges ? `<div style="font-size:11px;margin-bottom:8px;display:flex;gap:5px;flex-wrap:wrap;align-items:center"><span style="color:var(--accent)">繼承王牌核心：</span>${vetBadges}</div>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn sm" onclick="startCoreCampaignStage('${c.id}', ${Math.min(done, total - 1)})">${done === 0 ? "啟動核心連戰" : (done >= total ? "重溫最終戰" : `續戰第 ${done + 1} 關`)}</button>
        ${done > 0 ? `<button class="btn ghost sm" onclick="resetCoreCampaign('${c.id}')">重設此連戰</button>` : ""}
      </div>
    </div>`;
  }).join("");

  openModal(`
    <h2>核心軍團連戰模式（Panzer General 繼承制）</h2>
    <p class="dim">在連戰模式中，每場戰役存活並立功晉升「★ 王牌老兵」的精銳部隊將隨您轉戰下一關，並於開局額外注入 +25 指揮戰意 CP。</p>
    ${cards}
  `, [{ label: "返回作戰室", cls: "btn", fn: closeModal }], true);
};


/* ==========================================================================
 * 2. Handcrafted WWII Tactical Puzzles (2–4 Turn Checkmate / Breakthrough)
 * ========================================================================== */
const PUZZLE_SOLVED_KEY = "ww2_puzzles_solved_v1";
function loadSolvedPuzzles() {
  try { return JSON.parse(localStorage.getItem(PUZZLE_SOLVED_KEY)) || {}; } catch (e) { return {}; }
}
function markPuzzleSolved(pid) {
  const s = loadSolvedPuzzles();
  s[pid] = true;
  try { localStorage.setItem(PUZZLE_SOLVED_KEY, JSON.stringify(s)); } catch (e) {}
}

const TACTICAL_PUZZLES = [
  {
    id: "pz_hk_christmas",
    name: "殘局① · 聖誕夜維港魚雷突圍",
    nameEn: "PUZZLE 01 · HONG KONG CHRISTMAS BREAKOUT",
    year: 1941, location: "香港 · 維多利亞港",
    flagP: "🇭🇰", flagA: "🇯🇵",
    playerSide: "第2魚雷艇支隊", aiSide: "日軍封鎖艦隊",
    difficulty: 2, theme: "hk", cols: 8, rows: 7, turnLimit: 4, isPuzzle: true,
    terrain: [
      "~~~~~~~~",
      "~~~~~~~~",
      "~~....~~",
      "~~~~~~~~",
      "~~....~~",
      "..cccc..",
      "........",
    ],
    playerDir: -1, aiDir: 1, promotion: false,
    pieces: {
      player: [P("hq", 6, 3), P("mtb", 4, 1), P("mtb", 4, 6), P("commando", 5, 4), P("destroyer", 3, 2)],
      ai:     [P("flagship", 0, 4), P("cruiser", 1, 3), P("destroyer", 1, 5), P("infantry", 2, 4)],
    },
    briefing: "1941 年 12 月 25 日夜，陳策將軍與皇家海軍第 2 魚雷艇支隊必須突破日軍封鎖線！",
    objectiveText: "在 4 回合內擊沉日軍封鎖旗艦！",
    loseText: "超過 4 回合或我方司令部失守。",
    terrainNote: "善用驅逐艦與高速魚雷快艇交叉火力，切斷敵方護衛艦並直取旗艦。",
    history: "1941 年聖誕夜，陳策將軍與英軍官兵乘 5 艘 MTB 魚雷快艇在槍林彈雨中成功突圍至惠陽。",
    resultText: { win: "魚雷精準命中！突圍船隊順利衝出鯉魚門！", lose: "封鎖線太過嚴密，請重新計算海空協同路線。" },
    endCheck(st) {
      if (!findKing(st, "ai")) return { result: "win", reason: "成功擊沉敵方封鎖旗艦！" };
      if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "超過 4 回合時限。" };
      return null;
    },
  },
  {
    id: "pz_stalingrad_salvo",
    name: "殘局② · 史達林格勒喀秋莎破圍",
    nameEn: "PUZZLE 02 · STALINGRAD KATYUSHA BREAKTHROUGH",
    year: 1942, location: "蘇聯 · 史達林格勒廢墟",
    flagP: "☭", flagA: "🇩🇪",
    playerSide: "蘇聯近衛第62軍", aiSide: "德軍第6集團軍",
    difficulty: 2, theme: "stalingrad", cols: 8, rows: 7, turnLimit: 4, isPuzzle: true,
    terrain: [
      "ww.cc.ww",
      "w..uB..w",
      "..u..u..",
      "w..cc..w",
      "........",
      "w......w",
      "wwwwwwww",
    ],
    playerDir: -1, aiDir: 1, promotion: false,
    pieces: {
      player: [P("hq", 6, 4), P("katyusha", 5, 2), P("tank", 4, 5), P("infantry", 2, 4), P("infantry", 3, 3), P("commando", 4, 2)],
      ai:     [P("hq", 1, 4), P("tank", 2, 3), P("artillery", 0, 3), P("infantry", 1, 3)],
    },
    briefing: "德軍司令部躲在碉堡掩體中！利用兩翼步兵側翼夾擊破除掩體防護，再用喀秋莎與 T-34 一舉殲滅！",
    objectiveText: "在 4 回合內攻陷德軍司令部（提示：兩名步兵鄰接夾擊可破除掩體）！",
    loseText: "超過 4 回合或我軍司令部失守。",
    terrainNote: "碉堡內的敵軍免疫 3 格以外遠程打擊，但一旦遭兩支我軍地面部隊相鄰夾擊，掩體將被攻破！",
    history: "史達林格勒巷戰中，紅軍「貼身戰術」與喀秋莎火箭齊射徹底粉碎了德軍第六集團軍的防線。",
    resultText: { win: "喀秋莎齊射覆蓋！敵軍前線司令部化為焦土！", lose: "敵軍守住了碉堡防線，再試一次側翼夾擊！" },
    endCheck(st) {
      if (!findKing(st, "ai")) return { result: "win", reason: "攻陷史達林格勒德軍前線司令部！" };
      if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "超過 4 回合時限。" };
      return null;
    },
  },
  {
    id: "pz_midway_5min",
    name: "殘局③ · 中途島命運五分鐘",
    nameEn: "PUZZLE 03 · FIVE MINUTES AT MIDWAY",
    year: 1942, location: "太平洋 · 中途島海域",
    flagP: "🇺🇸", flagA: "🇯🇵",
    playerSide: "美軍第16特遣艦隊", aiSide: "日本第一機動艦隊",
    difficulty: 2, theme: "midway", cols: 8, rows: 7, turnLimit: 3, isPuzzle: true,
    terrain: [
      "~~~~~~~~",
      "~~~~~~~~",
      "~~~~~~~~",
      "~~~bb~~~",
      "~~~~~~~~",
      "~~~~~~~~",
      "~~~~~~~~",
    ],
    playerDir: -1, aiDir: 1, promotion: false,
    pieces: {
      player: [P("flagship", 6, 3), P("carrier", 6, 5), P("bomber", 4, 2), P("bomber", 4, 6), P("fighter", 5, 4)],
      ai:     [P("flagship", 0, 4), P("carrier", 1, 2), P("carrier", 1, 6), P("fighter", 2, 4)],
    },
    briefing: "1942 年 6 月 4 日上午 10:22，日本航母甲板堆滿魚雷與航空燃油！趁零式戰機低空攔截之際，發動致命俯衝轟炸！",
    objectiveText: "在 3 回合內擊沉日本機動艦隊旗艦！",
    loseText: "超過 3 回合或我方旗艦沉沒。",
    terrainNote: "轟炸機沿直線長距打擊，戰機斜線截殺敵方護航零戰，清出轟炸走廊。",
    history: "短短五分鐘內，美軍無畏式俯衝轟炸機重創赤城、加賀、蒼龍三艘主力航母，徹底扭轉太平洋戰局。",
    resultText: { win: "命運五分鐘重演！日本機動艦隊主力重創！", lose: "錯失防空空檔，重新調整俯衝順序！" },
    endCheck(st) {
      if (!findKing(st, "ai")) return { result: "win", reason: "三回合內精準擊沉敵方旗艦！" };
      if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "超過 3 回合時限。" };
      return null;
    },
  },
  {
    id: "pz_taierzhuang_night",
    name: "殘局④ · 台兒莊大刀隊夜襲",
    nameEn: "PUZZLE 04 · TAIERZHUANG NIGHT RAID",
    year: 1938, location: "中國山東 · 台兒莊城垣",
    flagP: "🇨🇳", flagA: "🇯🇵",
    playerSide: "國民革命軍第31師", aiSide: "日軍瀨谷支隊",
    difficulty: 2, theme: "china", cols: 8, rows: 7, turnLimit: 4, isPuzzle: true,
    terrain: [
      "..cccc..",
      ".c.uu.c.",
      ".u....u.",
      "..f..f..",
      "........",
      "..c..c..",
      "........",
    ],
    playerDir: -1, aiDir: 1, promotion: false,
    pieces: {
      player: [P("hq", 6, 4), P("commando", 4, 2), P("commando", 4, 5), P("partisan", 3, 3), P("artillery", 6, 1)],
      ai:     [P("hq", 0, 4), P("tank", 1, 2), P("infantry", 1, 1), P("infantry", 2, 5)],
    },
    briefing: "日軍戰車堵住正街，但台兒莊廢墟與民房正是大刀敢死隊躍進奇襲的絕佳掩護！",
    objectiveText: "在 4 回合內突襲並殲滅日軍指揮部！",
    loseText: "超過 4 回合或我方司令部失守。",
    terrainNote: "突擊隊（馬步）可越過廢墟與坦克阻擋，直撲敵後指揮中樞！",
    history: "1938 年春，國軍於台兒莊以近戰夜襲與外線包圍重創日軍精銳，取得抗戰正面戰場首次重大勝利。",
    resultText: { win: "大刀隊夜襲奏功！台兒莊城頭捷報頻傳！", lose: "敵軍重組火網，再試一次迂迴奇襲！" },
    endCheck(st) {
      if (!findKing(st, "ai")) return { result: "win", reason: "成功夜襲殲滅日軍指揮部！" };
      if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "超過 4 回合時限。" };
      return null;
    },
  },
  {
    id: "pz_normandy_bunker",
    name: "殘局⑤ · 奧馬哈灘頭強攻壁壘",
    nameEn: "PUZZLE 05 · OMAHA BEACH BREAKOUT",
    year: 1944, location: "法國 · 諾曼第奧馬哈海灘",
    flagP: "🇺🇸", flagA: "🇩🇪",
    playerSide: "美軍第1步兵師", aiSide: "德軍第352步兵師",
    difficulty: 3, theme: "dday", cols: 8, rows: 7, turnLimit: 4, isPuzzle: true,
    terrain: [
      "..B..B..",
      "..x..x..",
      "bbbbbbbb",
      "bbbbbbbb",
      "~~~~~~~~",
      "~~~~~~~~",
      "~~~~~~~~",
    ],
    playerDir: -1, aiDir: 1, promotion: false,
    pieces: {
      player: [P("flagship", 5, 3), P("engineer", 3, 2), P("commando", 3, 5), P("battleship", 5, 1), P("fighter", 4, 6)],
      ai:     [P("hq", 0, 5), P("artillery", 0, 2), P("tank", 1, 4), P("infantry", 2, 4)],
    },
    briefing: "海灘佈滿雷區與混凝土碉堡！以戰鬥工兵掃雷、遊騎兵躍上懸崖，配合戰列艦重炮粉碎大西洋壁壘！",
    objectiveText: "在 4 回合內摧毀德軍懸崖指揮部！",
    loseText: "超過 4 回合或登陸旗艦沉沒。",
    terrainNote: "戰列艦可跨海轟擊岸上目標；工兵與突擊隊可突破雷區與防線。",
    history: "1944 年 6 月 6 日，美軍工兵與遊騎兵在戰艦抵近炮火支援下炸開德軍障礙，打開通往歐洲內陸之門。",
    resultText: { win: "大西洋壁壘已被撕開缺口！盟軍登陸成功！", lose: "灘頭火力過於猛烈，請善用艦炮與突擊隊配合！" },
    endCheck(st) {
      if (!findKing(st, "ai")) return { result: "win", reason: "成功攻克奧馬哈懸崖指揮部！" };
      if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "超過 4 回合時限。" };
      return null;
    },
  },
  {
    id: "pz_berlin_reichstag",
    name: "殘局⑥ · 柏林國會大廈最後總攻",
    nameEn: "PUZZLE 06 · STORMING THE REICHSTAG",
    year: 1945, location: "德國 · 柏林市中心",
    flagP: "☭", flagA: "🇩🇪",
    playerSide: "白俄羅斯第一方面軍", aiSide: "柏林城防殘部",
    difficulty: 3, theme: "berlin", cols: 8, rows: 7, turnLimit: 4, isPuzzle: true,
    terrain: [
      "cc.FF.cc",
      "c..uu..c",
      "..u..u..",
      "cc....cc",
      "........",
      "..c..c..",
      "........",
    ],
    playerDir: -1, aiDir: 1, promotion: false,
    pieces: {
      player: [P("hq", 6, 3), P("tank", 4, 2), P("tank", 4, 5), P("artillery", 6, 6), P("commando", 3, 4)],
      ai:     [P("hq", 0, 3), P("td", 1, 2), P("tank", 1, 5), P("infantry", 2, 3), P("infantry", 2, 4)],
    },
    briefing: "1945 年 4 月 30 日，歐戰最後時刻！以雙輛近衛 T-34 搭配重炮與突擊隊，4 回合內徹底終結第三帝國！",
    objectiveText: "在 4 回合內將死柏林城防司令部！",
    loseText: "超過 4 回合或我軍司令部失守。",
    terrainNote: "廢墟阻擋敵我坦克直線通行，但重炮與突擊隊可直接越障打擊核心。",
    history: "1945 年 4 月 30 日晚間，紅軍第 150 步兵師將勝利紅旗插上柏林國會大廈圓頂。",
    resultText: { win: "紅旗插上國會大廈！歐洲戰場迎來最終勝利！", lose: "城防殘部負隅頑抗，再試一次重炮開路！" },
    endCheck(st) {
      if (!findKing(st, "ai")) return { result: "win", reason: "攻克柏林國會大廈！歐戰終結！" };
      if (st.playerTurns >= st.battle.turnLimit) return { result: "lose", reason: "超過 4 回合時限。" };
      return null;
    },
  },
];

/* Register puzzles into BATTLES dictionary without adding to world map pins */
if (typeof BATTLES !== "undefined") {
  for (const pz of TACTICAL_PUZZLES) {
    BATTLES[pz.id] = pz;
  }
}

window.startTacticalPuzzle = function(pid) {
  activeCoreCampaignId = null;
  closeModal();
  startBattle(pid, "veteran");
};

window.showPuzzlesModal = function() {
  const solved = loadSolvedPuzzles();
  const solvedCount = TACTICAL_PUZZLES.filter(p => solved[p.id]).length;
  const cards = TACTICAL_PUZZLES.map(p => {
    const ok = !!solved[p.id];
    return `<div class="brief-card" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <div style="flex:1;min-width:220px">
        <div style="display:flex;align-items:center;gap:7px">
          <b style="color:${ok ? "var(--good)" : "var(--accent-bright)"};font-size:14.5px">${p.flagP} ${p.name}</b>
          ${ok ? `<span class="zone-chip p">✓ 已破局</span>` : `<span class="zone-chip a">${p.turnLimit} 回合限時</span>`}
        </div>
        <div style="font-size:11.5px;color:var(--dim);margin-top:3px">${p.objectiveText}</div>
      </div>
      <button class="btn sm" onclick="startTacticalPuzzle('${p.id}')">${ok ? "再次挑戰" : "立即解局"}</button>
    </div>`;
  }).join("");

  openModal(`
    <h2>二戰經典戰術殘局挑戰（已破局 ${solvedCount}/${TACTICAL_PUZZLES.length}）</h2>
    <p class="dim">精選二戰歷史決定性瞬間，每局僅限 3–4 回合，考驗海陸空協同、側翼夾擊破掩體與精準斬首戰術！</p>
    ${cards}
  `, [{ label: "返回作戰室", cls: "btn", fn: closeModal }], true);
};
