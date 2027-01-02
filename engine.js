/* ==========================================================================
 * 烽煙棋局 · 二戰作戰室統合引擎 (Unified Game Engine, AI, VFX, Audio & UI)
 * ========================================================================== */
"use strict";

const MATE_SCORE = 90000;
const PROMOTABLE = ["tank", "commando", "fighter", "bomber", "td", "katyusha", "artillery", "mortar", "engineer"];
const DELTAS = {
  rook: [[-1, 0], [1, 0], [0, -1], [0, 1]],
  bishop: [[-1, -1], [-1, 1], [1, -1], [1, 1]],
  queen: [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]],
  king: [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]],
  knight: [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]],
};

const AI_LEVELS = {
  recruit: { name: "新兵參謀", stars: "★☆☆", depth: 1, noise: 130, blunder: 0.35,
    desc: "只看眼前一步，偶有戰術失誤。適合熟悉二戰兵種與地形配合的指揮官。" },
  veteran: { name: "老練參謀", stars: "★★☆", depth: 2, noise: 30, blunder: 0.06,
    desc: "計算兩步攻防，佈防穩健且懂得保護要害。推薦多數玩家選用。" },
  ace:     { name: "王牌參謀", stars: "★★★", depth: 3, noise: 0, blunder: 0,
    desc: "深算三步，會設下伏擊並圍獵關鍵將領與司令部。極具戰略挑戰。" },
};

/* ---------- Global Runtime State ---------- */
let st = null;
let selected = null;
let selMoves = [];
let busy = false;
let currentSq = 60;
let briefBid = null;
let briefDiff = "veteran";
let selectedLoadout = "defense";
let selectedDilemmaChoice = "a";
let activeCuratedFilter = "";
let activeTheater = "all";
let activeNationFilter = "all";
let searchQuery = "";
let showMajorLabels = false;
let autoZoomTheater = true;
let hkDetailMapMode = true;
let showThreatMap = false;
let showEnemyIntent = false;
let playAsAxis = false;
let fogOfWarEnabled = false;
let activeHintMove = null;
let moveHistoryStack = [];
let lastInspectedSquare = null;
let soundEnabled = true;
let audioCtx = null;

const HERO_SYS_STORAGE_KEY = "ww2_hero_system_enabled_v1";
window.heroSystemEnabled = localStorage.getItem(HERO_SYS_STORAGE_KEY) !== "0";

const $ = id => document.getElementById(id);

/* ==========================================================================
 * 1. WWII Authentic Web Audio Foley Engine
 * ========================================================================== */
function playTacticalSfx(kind, unitType) {
  if (!soundEnabled) return;
  if (typeof WW2Audio !== "undefined") {
    WW2Audio.unlockOnGesture();
    if (kind === "move") { WW2Audio.playUnitMove(unitType || "infantry"); return; }
    if (kind === "capture") { WW2Audio.playUnitCapture(unitType || "tank"); return; }
    WW2Audio.playEvent(kind);
    return;
  }
}

/* ==========================================================================
 * 2. Core Chess + WWII Terrain + Commander Rules Engine
 * ========================================================================== */
function createState(bid, aiDiff) {
  const rawBattle = BATTLES[bid];
  const swapped = !!(playAsAxis && rawBattle && !rawBattle.isPuzzle);
  const swappedPromo = (rawBattle && rawBattle.promoRows) ? {
    player: rawBattle.promoRows.ai != null && rawBattle.promoRows.ai >= 0 ? rawBattle.promoRows.ai : undefined,
    ai: rawBattle.promoRows.player != null && rawBattle.promoRows.player >= 0 ? rawBattle.promoRows.player : undefined,
  } : undefined;
  const reverseZones = (swapped && rawBattle.kind === "survive" && rawBattle.zones && rawBattle.zones.flags && rawBattle.zones.flags.length)
    ? { flags: rawBattle.zones.flags.slice() } : {};
  const reverseEvacTypes = (swapped && rawBattle.kind === "evac")
    ? ((rawBattle.zones && rawBattle.zones.evacTypes) || ["infantry"]) : null;
  const reverseEndCheck = swapped ? (function(sObj) {
    if (reverseEvacTypes) {
      const rem = piecesOf(sObj, "ai").filter(p => reverseEvacTypes.includes(p.type)).length;
      if (rem === 0) return { result: "win", reason: `【歷史假想大捷】已全數截斷／殲滅敵方關鍵撤離與運輸單位！` };
      if (rawBattle.turnLimit && sObj.playerTurns >= rawBattle.turnLimit) return { result: "lose", reason: `超過 ${rawBattle.turnLimit} 回合，未能阻止敵方完成撤離。` };
      return null;
    }
    if (reverseZones.flags && reverseZones.flags.length) {
      const allTaken = reverseZones.flags.every(([fr, fc]) => sObj.board[fr] && sObj.board[fr][fc] && sObj.board[fr][fc].side === "player");
      if (allTaken) return { result: "win", reason: `【歷史假想大捷】成功攻陷守軍全部核心據點！` };
      if (rawBattle.turnLimit && sObj.playerTurns >= rawBattle.turnLimit) return { result: "lose", reason: `超過 ${rawBattle.turnLimit} 回合，未能攻克核心防線。` };
      return null;
    }
    return null;
  }) : null;
  const reverseObjText = swapped ? (
    reverseEvacTypes
      ? `【歷史假想 · 封鎖反擊】扮演 ${rawBattle.aiSide}：殲滅全部敵方運輸船／撤離目標，或摧毀敵方司令部！`
      : (reverseZones.flags && reverseZones.flags.length
        ? `【歷史假想 · 強攻破陣】扮演 ${rawBattle.aiSide}：攻佔守軍全部核心據點 (F)，或將死敵方司令部！`
        : `【歷史假想】扮演 ${rawBattle.aiSide}：殲滅或將死敵方司令部／旗艦，改寫 ${rawBattle.year} 年戰史！`)
  ) : "";

  const baseBattle = swapped ? {
    ...rawBattle,
    terrain: rawBattle.terrain.slice(),
    flagP: rawBattle.flagA,
    flagA: rawBattle.flagP,
    playerSide: rawBattle.aiSide,
    aiSide: rawBattle.playerSide,
    playerDir: rawBattle.aiDir,
    aiDir: (rawBattle.aiDir === rawBattle.playerDir) ? -rawBattle.playerDir : rawBattle.playerDir,
    promoRows: swappedPromo,
    zones: reverseZones,
    kind: reverseEvacTypes ? "hunt" : (reverseZones.flags ? "zone" : "destroy"),
    track: [],
    aiEval: null,
    pieces: { player: rawBattle.pieces.ai, ai: rawBattle.pieces.player },
    objectiveText: reverseObjText,
    loseText: "我方司令部／旗艦被攻陷，或回合耗盡。",
    endCheck: reverseEndCheck,
  } : { ...rawBattle, terrain: rawBattle.terrain.slice() };
  const battle = baseBattle;

  const stObj = {
    bid, battle, aiDiff: aiDiff || "veteran",
    swapped,
    rows: battle.rows, cols: battle.cols,
    board: Array.from({ length: battle.rows }, () => Array(battle.cols).fill(null)),
    turn: "player",
    playerTurns: 0,
    evac: 0,
    holdCount: 0,
    lastMove: null,
    log: [],
    over: null,
    captured: { player: [], ai: [] },
    loadout: selectedLoadout || "defense",
    dilemmaChoice: selectedDilemmaChoice || "a",
    cmdOrdersLeft: (selectedLoadout === "radio") ? 2 : 1,
    cmdCoverTurns: 0,
    aiCoverTurns: 0,
    telegraphFired: false,
    twistFired: false,
    cp: 35,
    preSwapsLeft: battle.isPuzzle ? 0 : 2,
    swapMode: false,
    swapFirst: null,
    barrageMode: false,
    comboArmed: false,
    comboExtraPending: false,
    aiSkillTelegraphed: false,
    aiSkillHeroId: null,
    aiSkillUsed: false,
    tideTiles: [],
    tideFlooded: false,
    fogOfWar: !!(fogOfWarEnabled && !battle.isPuzzle),
  };
  for (const side of ["player", "ai"]) {
    for (const spec of battle.pieces[side]) {
      stObj.board[spec.r][spec.c] = {
        type: spec.type, side, r: spec.r, c: spec.c,
        startR: spec.r, startC: spec.c,
        hero: null, heroSkillUsed: false, vet: false,
        decoy: !!spec.decoy,
      };
    }
  }
  /* Precompute up to 2 safe dynamic tide/ice tiles on tidal_ice battles */
  const _tGim = (typeof window.getBattleGimmick === "function") ? window.getBattleGimmick(bid) : null;
  if (_tGim && _tGim.id === "tidal_ice") {
    const protectedSet = new Set();
    const z = battle.zones || {};
    for (const [fr, fc] of (z.flags || [])) protectedSet.add(`${fr},${fc}`);
    for (const [br, bc] of (z.bunkers || [])) protectedSet.add(`${br},${bc}`);
    for (let r = 1; r < battle.rows - 1 && stObj.tideTiles.length < 2; r++) {
      for (let c = 1; c < battle.cols - 1 && stObj.tideTiles.length < 2; c++) {
        const ch = battle.terrain[r][c];
        if ((ch === "b" || ch === "i") && !stObj.board[r][c] && !protectedSet.has(`${r},${c}`)) {
          stObj.tideTiles.push({ r, c, orig: ch });
        }
      }
    }
  }
  assignHeroesToBoard(stObj);
  return stObj;
}

function assignHeroesToBoard(stateObj) {
  if (!stateObj || !stateObj.battle || typeof WW2_HEROES === "undefined") return;
  const b = stateObj.battle;
  const rawRoster = (typeof BATTLE_HERO_MAP !== "undefined" && BATTLE_HERO_MAP[stateObj.bid])
    || { p: b.p_heroes || [], a: b.a_heroes || [] };
  const roster = stateObj.swapped ? { p: rawRoster.a || [], a: rawRoster.p || [] } : rawRoster;

  for (const side of ["player", "ai"]) {
    const heroIds = (side === "player" ? roster.p : roster.a) || [];
    if (!heroIds.length) continue;
    const sidePieces = piecesOf(stateObj, side);
    sidePieces.sort((a, b2) => {
      const ka = PIECE_DEFS[a.type]?.isKing ? 100000 : (PIECE_DEFS[a.type]?.value || 0);
      const kb = PIECE_DEFS[b2.type]?.isKing ? 100000 : (PIECE_DEFS[b2.type]?.value || 0);
      return kb - ka;
    });
    const used = new Set();
    for (const hid of heroIds) {
      if (!WW2_HEROES[hid]) continue;
      let chosen = sidePieces.find(p => !used.has(p) && p.type !== "infantry" && p.type !== "transport");
      if (!chosen) chosen = sidePieces.find(p => !used.has(p));
      if (chosen) {
        chosen.hero = hid;
        if (chosen.heroSkillUsed == null) chosen.heroSkillUsed = false;
        used.add(chosen);
      }
    }
  }
}

function terrAt(stObj, r, c) { return TERRAIN[stObj.battle.terrain[r][c]]; }
function terrCode(stObj, r, c) { return stObj.battle.terrain[r][c]; }
function inBounds(stObj, r, c) { return r >= 0 && r < stObj.rows && c >= 0 && c < stObj.cols; }

function piecesOf(stObj, side) {
  const out = [];
  for (let r = 0; r < stObj.rows; r++)
    for (let c = 0; c < stObj.cols; c++) {
      const p = stObj.board[r][c];
      if (p && (!side || p.side === side)) out.push(p);
    }
  return out;
}

function findKing(stObj, side) {
  return piecesOf(stObj, side).find(p => PIECE_DEFS[p.type].isKing) || null;
}

function canStand(def, ter, heroId) {
  if (!ter) return false;
  if (window.heroSystemEnabled && heroId && WW2_HEROES[heroId]) {
    const h = WW2_HEROES[heroId];
    if (h.moveMod === "amphib" && !ter.noGround) return true;
    if (h.moveMod === "allterrain" && ter.land && !ter.noGround) return true;
  }
  if (ter.name === "暗礁") return !def.vehicle && def.domain === "land";
  if (!ter.land) return false;
  if (ter.noGround && !def.ignoreMine) return false;
  if (ter.noVehicle && def.vehicle) return false;
  if (ter.infOnly && !(def.move === "pawn" || def.move === "knight" || def.ignoreMine || def.allowMtn)) return false;
  return true;
}

function isFlanked(stObj, piece) {
  if (!piece || !stObj) return false;
  let adj = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = piece.r + dr, nc = piece.c + dc;
      if (!inBounds(stObj, nr, nc)) continue;
      const o = stObj.board[nr][nc];
      if (o && o.side !== piece.side && PIECE_DEFS[o.type]?.domain !== "air") adj++;
    }
  }
  return adj >= 2;
}

function isEncircled(stObj, piece) {
  if (!piece || !stObj || PIECE_DEFS[piece.type]?.domain === "air") return false;
  let blocked = 0;
  for (const [dr, dc] of DELTAS.rook) {
    const nr = piece.r + dr, nc = piece.c + dc;
    if (!inBounds(stObj, nr, nc)) { blocked++; continue; }
    const o = stObj.board[nr][nc];
    if (o && o.side !== piece.side) { blocked++; continue; }
    const ter = terrAt(stObj, nr, nc);
    if (ter && !canStand(PIECE_DEFS[piece.type], ter, piece.hero) && PIECE_DEFS[piece.type].domain === "land") blocked++;
  }
  return blocked === 4;
}

function isProtectedByCover(stObj, attacker, tr, tc) {
  const target = stObj.board[tr][tc];
  if (!target || target.side === attacker.side) return false;
  if (attacker.r == null || attacker.c == null) return false;
  /* Flanking breakthrough: 2+ adjacent enemy ground units shatter ranged cover! */
  if (isFlanked(stObj, target)) return false;
  /* Night raid gimmick: a single adjacent Commando/Partisan shatters cover! */
  const _gim = (typeof window.getBattleGimmick === "function") ? window.getBattleGimmick(stObj.bid) : null;
  if (_gim && _gim.id === "night_raid") {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = tr + dr, nc = tc + dc;
        if (!inBounds(stObj, nr, nc)) continue;
        const o = stObj.board[nr][nc];
        if (o && o.side !== target.side && (o.type === "commando" || o.type === "partisan")) return false;
      }
    }
  }
  const dist = Math.max(Math.abs(tr - attacker.r), Math.abs(tc - attacker.c));
  if (target.side === "player" && stObj.cmdCoverTurns && stObj.cmdCoverTurns > 0 && dist > 2 && !PIECE_DEFS[target.type].isKing) return true;
  if (target.side === "ai" && stObj.aiCoverTurns && stObj.aiCoverTurns > 0 && dist > 2 && !PIECE_DEFS[target.type].isKing) return true;
  const tCode = terrCode(stObj, tr, tc);
  const isFort = (tCode === "B" || tCode === "H" || tCode === "t") ||
    (target.side === "player" && stObj.loadout === "defense" && (tCode === "h" || tCode === "f"));
  if (isFort && dist > 3 && !PIECE_DEFS[target.type].vehicle && !PIECE_DEFS[target.type].isKing && attacker.type !== "bomber") {
    return true;
  }
  return false;
}

function canEnter(stObj, piece, r, c) {
  const def = PIECE_DEFS[piece.type];
  const code = terrCode(stObj, r, c);
  const ter = terrAt(stObj, r, c);
  const target = stObj.board[r][c];

  if (target) {
    if (target.side === piece.side) return false;
    if (def.noAttack) return false;
    if (isProtectedByCover(stObj, piece, r, c)) return false;
  }

  /* Hero amphibious / all-terrain passability */
  if (window.heroSystemEnabled && piece.hero && WW2_HEROES[piece.hero]) {
    const h = WW2_HEROES[piece.hero];
    if (ter && !ter.noGround) {
      if (h.moveMod === "amphib") return true;
      if (h.moveMod === "allterrain" && ter.land) return true;
    }
  }

  /* Shallow coral reef rules */
  if (code === "r") {
    const allowEmpty = def.domain === "air" ||
      (def.domain === "water" && ["sub", "destroyer", "transport", "mtb"].includes(piece.type)) ||
      (def.domain === "land" && !def.vehicle);
    if (!target) return allowEmpty;
    if (target.type === "sub" && def.domain === "air") return false;
    if (def.domain === "air") return true;
    if (def.domain === "water" && !def.noShore) return true;
    return allowEmpty;
  }

  if (target) {
    if (target.type === "sub" && def.domain === "air") return false;
    if (def.domain === "air") return true;
    if (def.domain === "water") {
      if (piece.type === "sub") return ter.water && PIECE_DEFS[target.type].domain !== "air";
      if (def.noShore) return ter.water || PIECE_DEFS[target.type].domain === "air";
      return true;
    }
    return canStand(def, ter, piece.hero);
  }
  if (def.domain === "air") return true;
  if (def.domain === "water") return ter.water;
  return canStand(def, ter, piece.hero);
}

function pawnDir(stObj, side) { return side === "player" ? stObj.battle.playerDir : stObj.battle.aiDir; }

function promoLastRow(stObj, piece) {
  const ov = stObj.battle.promoRows && stObj.battle.promoRows[piece.side];
  if (ov != null) return ov;
  return pawnDir(stObj, piece.side) === -1 ? 0 : stObj.rows - 1;
}

function promotionAt(stObj, piece, r, c) {
  if (!stObj.battle.promotion) return null;
  if (PIECE_DEFS[piece.type].move !== "pawn") return null;
  if (r !== promoLastRow(stObj, piece)) return null;
  const ter = terrAt(stObj, r, c);
  const opts = PROMOTABLE.filter(t => PIECE_DEFS[t].domain === "air" || canStand(PIECE_DEFS[t], ter));
  return opts.length ? opts : null;
}

function defaultPromo(stObj, opts, r, c) {
  const ter = terrAt(stObj, r, c);
  return canStand(PIECE_DEFS.tank, ter) && opts.includes("tank") ? "tank" : (opts.includes("commando") ? "commando" : opts[0]);
}

function genPieceMoves(stObj, r, c) {
  const piece = stObj.board[r][c];
  if (!piece) return [];
  const def = PIECE_DEFS[piece.type];
  const moves = [];
  const seen = new Set();

  const push = (tr, tc) => {
    const key = `${tr},${tc}`;
    if (seen.has(key)) return;
    seen.add(key);
    const mv = { fr: r, fc: c, tr, tc, capture: !!stObj.board[tr][tc] };
    const pr = promotionAt(stObj, piece, tr, tc);
    if (pr) mv.promote = pr;
    moves.push(mv);
  };

  if (def.move === "pawn") {
    const dir = pawnDir(stObj, piece.side);
    const one = r + dir;
    const fwdBlockedByTerrain = !inBounds(stObj, one, c) || (!stObj.board[one][c] && !canEnter(stObj, piece, one, c));
    if (inBounds(stObj, one, c) && canEnter(stObj, piece, one, c) && !stObj.board[one][c]) {
      push(one, c);
      const two = r + 2 * dir;
      if (r === piece.startR && inBounds(stObj, two, c) && !stObj.board[two][c] && canEnter(stObj, piece, two, c))
        push(two, c);
    } else if (fwdBlockedByTerrain) {
      /* Tactical riverbank/minefield/edge sidestep: infantry blocked by water/mines/edge can maneuver 1 tile laterally to reach a bridge or flank */
      for (const dc of [-1, 1]) {
        const tc = c + dc;
        if (inBounds(stObj, r, tc) && !stObj.board[r][tc] && canEnter(stObj, piece, r, tc)) push(r, tc);
      }
    }
    for (const dc of [-1, 1]) {
      const tc = c + dc;
      if (!inBounds(stObj, one, tc)) continue;
      if (stObj.board[one][tc] && canEnter(stObj, piece, one, tc)) {
        push(one, tc);
      } else if (piece.vet && !stObj.board[one][tc] && canEnter(stObj, piece, one, tc)) {
        /* Veteran star pawn unlocks diagonal forward advance */
        push(one, tc);
      }
    }
  } else if (def.move === "knight" || def.move === "king") {
    for (const [dr, dc] of DELTAS[def.move]) {
      const tr = r + dr, tc = c + dc;
      if (inBounds(stObj, tr, tc) && canEnter(stObj, piece, tr, tc)) push(tr, tc);
    }
    /* MTB torpedo boats can also glide 1 tile orthogonally in narrow coastal channels */
    if (piece.type === "mtb") {
      for (const [dr, dc] of DELTAS.rook) {
        const tr = r + dr, tc = c + dc;
        if (inBounds(stObj, tr, tc) && !stObj.board[tr][tc] && canEnter(stObj, piece, tr, tc)) push(tr, tc);
      }
    }
  } else {
    for (const [dr, dc] of DELTAS[def.move]) {
      let tr = r + dr, tc = c + dc;
      while (inBounds(stObj, tr, tc)) {
        if (!canEnter(stObj, piece, tr, tc)) break;
        push(tr, tc);
        if (stObj.board[tr][tc]) break;
        tr += dr; tc += dc;
      }
    }
    /* Artillery 1-step orthogonal tow/redeploy & diagonal warships 1-step coastal channel glide */
    if (piece.type === "artillery" || piece.type === "cruiser" || piece.type === "sub") {
      for (const [dr, dc] of DELTAS.rook) {
        const tr = r + dr, tc = c + dc;
        if (inBounds(stObj, tr, tc) && !stObj.board[tr][tc] && canEnter(stObj, piece, tr, tc)) push(tr, tc);
      }
    }
  }

  /* Mouse-Holing urban gimmick: Infantry & Engineers step/ambush 1 tile diagonally into adjacent h/u/c */
  const _mhGim = (typeof window.getBattleGimmick === "function") ? window.getBattleGimmick(stObj.bid) : null;
  if (_mhGim && _mhGim.id === "mousehole" && (piece.type === "infantry" || piece.type === "engineer")) {
    for (const [dr, dc] of DELTAS.bishop) {
      const tr = r + dr, tc = c + dc;
      if (!inBounds(stObj, tr, tc)) continue;
      const tcCode = terrCode(stObj, tr, tc);
      if ((tcCode === "h" || tcCode === "u" || tcCode === "c") && canEnter(stObj, piece, tr, tc)) push(tr, tc);
    }
  }

  /* Hero passive tactical movement modifiers */
  if (window.heroSystemEnabled && piece.hero && WW2_HEROES[piece.hero]) {
    const mod = WW2_HEROES[piece.hero].moveMod;
    const tryAdd = (tr, tc) => {
      if (inBounds(stObj, tr, tc) && canEnter(stObj, piece, tr, tc)) push(tr, tc);
    };
    if (mod === "step4" || mod === "amphib") {
      for (const [dr, dc] of DELTAS.rook) tryAdd(r + dr, c + dc);
    } else if (mod === "diag1" || mod === "allterrain") {
      for (const [dr, dc] of DELTAS.bishop) tryAdd(r + dr, c + dc);
    } else if (mod === "king1") {
      for (const [dr, dc] of DELTAS.king) tryAdd(r + dr, c + dc);
    } else if (mod === "knight") {
      for (const [dr, dc] of DELTAS.knight) tryAdd(r + dr, c + dc);
    } else if (mod === "dash2") {
      for (const [dr, dc] of DELTAS.rook) {
        tryAdd(r + dr, c + dc);
        if (inBounds(stObj, r + dr, c + dc) && !stObj.board[r + dr][c + dc]) tryAdd(r + 2 * dr, c + 2 * dc);
      }
    } else if (mod === "shoot3") {
      const dir = pawnDir(stObj, piece.side);
      for (const step of [1, 2, 3]) {
        const tr = r + dir * step;
        if (!inBounds(stObj, tr, c)) break;
        tryAdd(tr, c);
        if (stObj.board[tr][c]) break;
      }
      for (const [dr, dc] of DELTAS.bishop) tryAdd(r + dr, c + dc);
    }
  }

  /* Supply-Cut Encirclement Debuff: encircled ground units on supply_cut maps are limited to 1-tile moves */
  const _scGim = (typeof window.getBattleGimmick === "function") ? window.getBattleGimmick(stObj.bid) : null;
  if (_scGim && _scGim.id === "supply_cut" && def.domain !== "air" && isEncircled(stObj, piece)) {
    return moves.filter(mv => Math.max(Math.abs(mv.tr - r), Math.abs(mv.tc - c)) <= 1);
  }

  return moves;
}

function attacked(stObj, side, r, c) {
  const enemy = side === "player" ? "ai" : "player";
  for (const p of piecesOf(stObj, enemy)) {
    const def = PIECE_DEFS[p.type];
    if (def.move === "pawn") {
      const dir = pawnDir(stObj, enemy);
      if (p.r + dir === r && Math.abs(p.c - c) === 1 && stObj.board[r][c] && canEnter(stObj, p, r, c)) return true;
    } else if (def.move === "knight" || def.move === "king") {
      for (const [dr, dc] of DELTAS[def.move])
        if (p.r + dr === r && p.c + dc === c && canEnter(stObj, p, r, c)) return true;
    } else {
      for (const [dr, dc] of DELTAS[def.move]) {
        let tr = p.r + dr, tc = p.c + dc;
        while (inBounds(stObj, tr, tc)) {
          if (tr === r && tc === c) { if (canEnter(stObj, p, r, c)) return true; break; }
          if (stObj.board[tr][tc] || !canEnter(stObj, p, tr, tc)) break;
          tr += dr; tc += dc;
        }
      }
    }
    /* Hero extra attack reach */
    if (window.heroSystemEnabled && p.hero && WW2_HEROES[p.hero]) {
      const mod = WW2_HEROES[p.hero].moveMod;
      const dr = r - p.r, dc = c - p.c;
      const adr = Math.abs(dr), adc = Math.abs(dc);
      let reach = false;
      if (mod === "step4" || mod === "amphib") reach = (adr + adc === 1);
      else if (mod === "diag1" || mod === "allterrain") reach = (adr === 1 && adc === 1);
      else if (mod === "king1") reach = (adr <= 1 && adc <= 1 && adr + adc > 0);
      else if (mod === "knight") reach = (adr === 2 && adc === 1) || (adr === 1 && adc === 2);
      else if (mod === "dash2") {
        if (adr + adc === 1) reach = true;
        else if ((adr === 2 && adc === 0) || (adr === 0 && adc === 2)) {
          if (!stObj.board[p.r + dr / 2][p.c + dc / 2]) reach = true;
        }
      } else if (mod === "shoot3") {
        const dir = pawnDir(stObj, enemy);
        if (adr === 1 && adc === 1) reach = true;
        else if (dc === 0 && (dr === dir || dr === 2 * dir || dr === 3 * dir)) {
          let clear = true;
          for (let s = 1; s < Math.abs(dr); s++) if (stObj.board[p.r + dir * s][p.c]) { clear = false; break; }
          if (clear) reach = true;
        }
      }
      if (reach && canEnter(stObj, p, r, c)) return true;
    }
  }
  return false;
}

function inCheck(stObj, side) {
  const k = findKing(stObj, side);
  return k ? attacked(stObj, side, k.r, k.c) : false;
}

function applyMove(stObj, mv, quiet) {
  const p = stObj.board[mv.fr][mv.fc];
  const cap = stObj.board[mv.tr][mv.tc];
  const info = { cap, promotedFrom: null, evac: false, evacPiece: null, prevLastMove: stObj.lastMove };
  stObj.board[mv.fr][mv.fc] = null;
  stObj.board[mv.tr][mv.tc] = p;
  p.r = mv.tr; p.c = mv.tc;

  if (cap) {
    stObj.captured[cap.side].push(cap.type);
    if (!quiet) {
      const hTag = (window.heroSystemEnabled && cap.hero && WW2_HEROES[cap.hero]) ? `【${WW2_HEROES[cap.hero].short}】` : "";
      logMsg(stObj, `${sideName(stObj, p.side)}${PIECE_DEFS[p.type].name} 在 ${coordName(stObj, mv.tr, mv.tc)} 擊毀${sideName(stObj, cap.side)}${hTag}${PIECE_DEFS[cap.type].name}！`, "cap");
    }
  }
  if (mv.promote) {
    const to = (mv.promoteTo && mv.promote.includes(mv.promoteTo))
      ? mv.promoteTo : defaultPromo(stObj, mv.promote, mv.tr, mv.tc);
    info.promotedFrom = p.type;
    p.type = to;
    mv.promotedTo = to;
    if (!quiet) logMsg(stObj, `★ ${sideName(stObj, p.side)}步兵突破前線，晉升為【${PIECE_DEFS[to].name}】！`, "good");
  }
  const ez = stObj.battle.zones && stObj.battle.zones.evacRow;
  const evacTypes = (stObj.battle.zones && stObj.battle.zones.evacTypes) || ["infantry"];
  if (ez != null && p.side === "player" && evacTypes.includes(p.type) && mv.tr === ez) {
    stObj.board[mv.tr][mv.tc] = null;
    stObj.evac++;
    info.evac = true;
    info.evacPiece = p;
    const evacVerb = p.type === "transport" ? "安全抵達母港" : "成功登船撤離";
    if (!quiet) logMsg(stObj, `⚓ 我軍${PIECE_DEFS[p.type].name}在 ${coordName(stObj, mv.tr, mv.tc)} ${evacVerb}！（${stObj.evac}/${stObj.battle.zones.evacNeed}）`, "good");
  }
  if (!quiet && !cap && !info.evac) {
    logMsg(stObj, `${sideName(stObj, p.side)}${PIECE_DEFS[info.promotedFrom ? "infantry" : p.type].name} ${coordName(stObj, mv.fr, mv.fc)} → ${coordName(stObj, mv.tr, mv.tc)}`);
  }
  stObj.lastMove = mv;
  return info;
}

function undoMove(stObj, mv, info) {
  if (info.evac) {
    stObj.evac--;
    const p = info.evacPiece;
    stObj.board[mv.tr][mv.tc] = info.cap || null;
    if (info.cap) { info.cap.r = mv.tr; info.cap.c = mv.tc; stObj.captured[info.cap.side].pop(); }
    stObj.board[mv.fr][mv.fc] = p;
    p.r = mv.fr; p.c = mv.fc;
    stObj.lastMove = info.prevLastMove;
    return;
  }
  const p = stObj.board[mv.tr][mv.tc];
  stObj.board[mv.tr][mv.tc] = info.cap || null;
  if (info.cap) { info.cap.r = mv.tr; info.cap.c = mv.tc; stObj.captured[info.cap.side].pop(); }
  if (info.promotedFrom) p.type = info.promotedFrom;
  stObj.board[mv.fr][mv.fc] = p;
  p.r = mv.fr; p.c = mv.fc;
  stObj.lastMove = info.prevLastMove;
}

function allLegalMoves(stObj, side) {
  const out = [];
  for (const p of piecesOf(stObj, side)) {
    for (const mv of genPieceMoves(stObj, p.r, p.c)) {
      const info = applyMove(stObj, mv, true);
      if (!inCheck(stObj, side)) out.push(mv);
      undoMove(stObj, mv, info);
    }
  }
  return out;
}

function checkGameEnd(stObj) {
  if (stObj.over) return stObj.over;
  if (!findKing(stObj, "ai")) {
    stObj.over = { result: "win", reason: `${stObj.battle.aiSide}司令部／旗艦已被徹底摧毀！` };
    return stObj.over;
  }
  if (!findKing(stObj, "player")) {
    stObj.over = { result: "lose", reason: `${stObj.battle.playerSide}司令部／旗艦已被摧毀！` };
    return stObj.over;
  }
  const obj = stObj.battle.endCheck ? stObj.battle.endCheck(stObj) : null;
  if (obj) { stObj.over = obj; return obj; }
  const side = stObj.turn;
  const moves = allLegalMoves(stObj, side);
  if (moves.length === 0) {
    if (inCheck(stObj, side)) {
      stObj.over = side === "player"
        ? { result: "lose", reason: `${stObj.battle.playerSide}司令部被將死！` }
        : { result: "win", reason: `${stObj.battle.aiSide}司令部被將死！` };
    } else {
      stObj.over = { result: "draw", reason: "僵局——雙方皆無法再行動。" };
    }
    return stObj.over;
  }
  return null;
}

function coordName(stObj, r, c) { return "ABCDEFGHIJKLMNOP"[c] + (stObj.rows - r); }
function sideName(stObj, side) { return side === "player" ? "我軍" : "敵軍"; }
function logMsg(stObj, text, cls) {
  stObj.log.unshift({ text, cls: cls || "", t: stObj.playerTurns });
  if (stObj.log.length > 60) stObj.log.pop();
}

/* ==========================================================================
 * 3. Minimax + Alpha-Beta AI Engine
 * ========================================================================== */
function evaluate(stObj) {
  let v = 0;
  for (let r = 0; r < stObj.rows; r++) {
    for (let c = 0; c < stObj.cols; c++) {
      const p = stObj.board[r][c];
      if (!p) continue;
      const def = PIECE_DEFS[p.type];
      if (!def.isKing) {
        let val = def.value;
        if (def.move === "pawn") {
          const adv = (p.startR - p.r) * pawnDir(stObj, p.side);
          val += Math.max(0, adv) * 8;
        }
        if (window.heroSystemEnabled && p.hero) val += 140;
        v += p.side === "ai" ? val : -val;
      }
    }
  }
  if (stObj.battle.aiEval) {
    try { v += stObj.battle.aiEval(stObj); } catch (e) {}
  }
  return v;
}

function orderMoves(stObj, moves) {
  return moves.map(mv => {
    let sc = 0;
    const target = stObj.board[mv.tr][mv.tc];
    if (target) sc += 10000 + PIECE_DEFS[target.type].value * 10 - PIECE_DEFS[stObj.board[mv.fr][mv.fc].type].value;
    if (mv.promote) sc += 8000;
    return { mv, sc };
  }).sort((a, b) => b.sc - a.sc).map(x => x.mv);
}

function search(stObj, depth, alpha, beta) {
  const side = stObj.turn;
  const moves = allLegalMoves(stObj, side);
  if (moves.length === 0) return inCheck(stObj, side) ? -MATE_SCORE + (10 - depth) * 10 : 0;
  if (depth <= 0) { const v = evaluate(stObj); return side === "ai" ? v : -v; }
  let best = -Infinity;
  for (const mv of orderMoves(stObj, moves)) {
    const info = applyMove(stObj, mv, true);
    stObj.turn = side === "ai" ? "player" : "ai";
    const sc = -search(stObj, depth - 1, -beta, -alpha);
    stObj.turn = side;
    undoMove(stObj, mv, info);
    if (sc > best) best = sc;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

function aiChooseMove(stObj) {
  const lv = AI_LEVELS[stObj.aiDiff] || AI_LEVELS.veteran;
  const moves = allLegalMoves(stObj, "ai");
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];
  if (lv.blunder > 0 && Math.random() < lv.blunder) return moves[Math.floor(Math.random() * moves.length)];
  let best = -Infinity, bestMoves = [];
  for (const mv of orderMoves(stObj, moves)) {
    const info = applyMove(stObj, mv, true);
    stObj.turn = "player";
    let sc = -search(stObj, lv.depth - 1, -Infinity, Infinity);
    stObj.turn = "ai";
    undoMove(stObj, mv, info);
    sc += (Math.random() - 0.5) * lv.noise;
    if (sc > best + 0.5) { best = sc; bestMoves = [mv]; }
    else if (sc >= best - 0.5) bestMoves.push(mv);
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

/* ==========================================================================
 * 4. Nation Doctrines, Loadouts, HK Roster, Ranks, Medals & Save/Load
 * ========================================================================== */
function getBattleNationKey(bid) {
  const b = BATTLES[bid];
  if (!b) return "allies";
  if (BATTLE_THEATERS[bid] === "hk" || bid.startsWith("hk_")) return "hk";
  const f = b.flagP || "", s = b.playerSide || "";
  if (f.includes("🇨🇳") || s.includes("國軍") || s.includes("八路") || s.includes("中國") || s.includes("遠征軍")) return "china";
  if (f.includes("☭") || s.includes("蘇") || s.includes("紅軍")) return "ussr";
  if (f.includes("🇺🇸") || s.includes("美")) return "us";
  if (f.includes("🇬🇧") || f.includes("🇦🇺") || f.includes("🇨🇦") || s.includes("英") || s.includes("皇家") || s.includes("澳") || s.includes("加")) return "uk";
  return "allies";
}

const NATION_DOCTRINES = {
  hk: { badge: "駐港英聯邦守軍", passiveTitle: "【城門築城與山地巷戰】",
    passiveDesc: "駐守碉堡(B)／要塞(H)／戰壕(t)／城市房屋(h)的我軍步兵與工兵獲得遠程掩體防護，敵軍無法從 3 格以外狙殺。",
    orderName: "黃泥涌死守與皇家工兵動員", orderDesc: "部署 1 隊王牌戰鬥工兵，並啟動 2 回合全軍遠程防彈掩護（敵方射程壓制至 2 格內）。", reinfType: "engineer" },
  uk: { badge: "大英帝國與聯邦軍", passiveTitle: "【本土鏈防禦與精銳特勤】",
    passiveDesc: "駐守碉堡(B)／要塞(H)／戰壕(t)的我軍步兵具備遠程掩體防護；王牌老兵步兵解鎖斜向推進。",
    orderName: "SAS 特勤奇襲與防空雷達網", orderDesc: "空降增援 1 隊王牌突擊隊，並啟動 2 回合皇家雷達電子掩護。", reinfType: "commando" },
  us: { badge: "美軍聯合作戰部隊", passiveTitle: "【優勢工兵與灘頭掩體】",
    passiveDesc: "駐守碉堡(B)／要塞(H)／戰壕(t)的我軍步兵具備遠程掩體防護；王牌老兵步兵解鎖斜向推進。",
    orderName: "B-29 精準排雷轟炸與空投支援", orderDesc: "爆破清除最多 2 格雷區(x)，空投 1 隊王牌戰鬥工兵並啟動 2 回合空中掩護。", reinfType: "engineer" },
  ussr: { badge: "蘇聯工農紅軍", passiveTitle: "【鋼鐵街巷堡壘】",
    passiveDesc: "駐守碉堡(B)／要塞(H)／戰壕(t)／城市房屋(h)的我軍步兵獲得遠程掩體防護。",
    orderName: "衛國總動員與凜冬寒潮", orderDesc: "動員增援 1 隊王牌游擊隊，並啟動 2 回合凜冬暴風雪遠程掩護。", reinfType: "partisan" },
  china: { badge: "中國抗戰部隊", passiveTitle: "【崇山街巷死守】",
    passiveDesc: "駐守碉堡(B)／要塞(H)／戰壕(t)／城市房屋(h)的我軍步兵具備遠程掩體防護。",
    orderName: "夜襲伏擊與游擊奇兵", orderDesc: "前線增援 1 隊王牌抗日游擊隊，並啟動 2 回合夜間大霧遠程掩護。", reinfType: "partisan" },
  allies: { badge: "自由同盟與抵抗軍", passiveTitle: "【街壘廢墟掩護】",
    passiveDesc: "駐守碉堡(B)／要塞(H)／戰壕(t)的我軍步兵具備遠程掩體防護。",
    orderName: "地下抵抗軍起義與電訊干擾", orderDesc: "召出 1 隊王牌抵抗軍游擊隊，並啟動 2 回合電訊干擾遠程掩護。", reinfType: "partisan" },
};

const LOADOUT_DEFS = {
  defense: { id: "defense", title: "築城防禦配給", desc: "遠程掩體防護延伸至【城市房屋】與【森林】；指揮官指令可用 1 次。" },
  radio:   { id: "radio",   title: "無線電參謀配給", desc: "本局指揮官主動指令可使用 2 次，提供更充裕的戰場支援。" },
  airdrop: { id: "airdrop", title: "先遣空投增援", desc: "開局即於陣地安全格額外空投 1 隊王牌戰鬥工兵（海戰則為魚雷快艇）。" },
};

const PROFILE_KEY = "ww2_120_profile_v1";
const SAVES_KEY   = "ww2_120_saves_v1";

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      p.wonBattles = p.wonBattles || {};
      p.branchWins = p.branchWins || { army: 0, navy: 0, air: 0, marine: 0 };
      p.medals = p.medals || {};
      return p;
    }
  } catch (e) {}
  return { wonBattles: {}, branchWins: { army: 0, navy: 0, air: 0, marine: 0 }, medals: {}, fastWin: false, aceWins: 0 };
}
let userProfile = loadProfile();
function saveProfile() { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(userProfile)); } catch (e) {} }

function getBattleBranches(bid) {
  const b = BATTLES[bid];
  if (!b) return ["army"];
  const pTypes = new Set(b.pieces.player.map(p => p.type));
  const allTypes = new Set([...pTypes, ...b.pieces.ai.map(p => p.type)]);
  const terrStr = b.terrain.join("");
  const out = [];
  if (["tank","td","artillery","katyusha","armoredtrain","mortar","engineer","partisan","infantry","commando"].some(t => pTypes.has(t))) out.push("army");
  if (["battleship","carrier","cruiser","destroyer","sub","mtb","flagship","transport"].some(t => allTypes.has(t))) out.push("navy");
  if (["fighter","bomber","kamikaze"].some(t => allTypes.has(t)) || terrStr.includes("a")) out.push("air");
  if (terrStr.includes("b") || terrStr.includes("p") || terrStr.includes("r") || allTypes.has("mtb") || allTypes.has("transport")) out.push("marine");
  return out.length ? out : ["army"];
}

const BRANCH_INFO = {
  army:   { icon: "陸", name: "陸軍軍銜", ranks: [[0,"陸軍見習少尉"],[1,"陸軍少尉"],[3,"陸軍上尉"],[6,"陸軍少校"],[10,"陸軍上校"],[15,"陸軍准將"],[22,"陸軍少將"],[30,"陸軍中將"],[40,"陸軍四星上將"],[55,"陸軍五星元帥"]] },
  navy:   { icon: "海", name: "海軍軍銜", ranks: [[0,"海軍見習少尉"],[1,"海軍少尉"],[2,"海軍上尉"],[4,"海軍少校"],[7,"海軍上校"],[11,"海軍准將"],[16,"海軍少將"],[22,"海軍中將"],[28,"海軍四星上將"],[35,"大洋海軍元帥"]] },
  air:    { icon: "空", name: "空軍軍銜", ranks: [[0,"空軍見習少尉"],[1,"空軍少尉"],[3,"空軍上尉"],[6,"空軍少校"],[10,"空軍上校"],[15,"空軍准將"],[22,"空軍少將"],[30,"空軍中將"],[40,"空軍四星上將"],[50,"空軍五星元帥"]] },
  marine: { icon: "陸戰", name: "海軍陸戰隊", ranks: [[0,"陸戰隊少尉"],[2,"陸戰隊上尉"],[4,"陸戰隊少校"],[7,"陸戰隊上校"],[11,"陸戰隊准將"],[16,"陸戰隊少將"],[22,"陸戰隊中將"],[28,"陸戰隊四星上將"],[35,"陸戰隊總司令"]] },
};

const SUPREME_RANKS = [
  [0,"前線見習少尉"],[1,"戰術連長（上尉）"],[3,"主力營長（少校）"],[6,"精銳團長（上校）"],
  [10,"獨立旅長（准將）"],[15,"王牌師長（少將）"],[22,"裝甲軍長（中將）"],[32,"集團軍司令（上將）"],
  [45,"戰區五星元帥"],[60,"三軍總司令"],[85,"同盟國最高統帥"],[120,"二戰傳奇大元帥"]
];

const MEDAL_DEFS = [
  { id: "first_win",  icon: "★", name: "初戰告捷勳章", desc: "贏得第一場二戰戰役勝利。" },
  { id: "hk_hero",    icon: "🇭🇰", name: "香江保衛者勳章", desc: "在香港保衛戰系列贏得至少 3 場戰役。" },
  { id: "hk_master",  icon: "♛", name: "皇家香港十字勳章", desc: "攻克全部 8 場香港保衛戰戰役。" },
  { id: "army_5",     icon: "⚔", name: "鋼鐵洪流勳章", desc: "累積贏得 6 場陸軍戰役。" },
  { id: "navy_5",     icon: "⚓", name: "大洋海狼勳章", desc: "累積贏得 4 場海軍戰役。" },
  { id: "air_5",      icon: "✈", name: "不列顛飛鷹勳章", desc: "累積贏得 6 場空軍戰役。" },
  { id: "marine_5",   icon: "⚓", name: "兩棲先鋒勳章", desc: "累積贏得 4 場海軍陸戰隊戰役。" },
  { id: "gen_15",     icon: "✠", name: "鐵十字騎士勳章", desc: "累積攻克 15 場不同戰役。" },
  { id: "china_8",    icon: "🇨🇳", name: "青天白日勳章", desc: "在中國／印緬戰區贏得 8 場戰役。" },
  { id: "europe_12",  icon: "★", name: "自由歐洲解放勳章", desc: "在歐洲／北非戰區贏得 12 場戰役。" },
  { id: "east_10",    icon: "☭", name: "蘇聯英雄金星勳章", desc: "在蘇德東線戰區贏得 10 場戰役。" },
  { id: "pacific_10", icon: "★", name: "太平洋榮譽勳章", desc: "在太平洋戰區贏得 10 場戰役。" },
  { id: "ace_3",      icon: "✪", name: "王牌參謀剋星", desc: "在王牌 AI 難度贏得 3 場戰役。" },
  { id: "blitz",      icon: "⚡", name: "閃電戰大師", desc: "在 6 回合內贏得任意一場戰役。" },
  { id: "supreme_60", icon: "♛", name: "三軍總司令權杖", desc: "累積攻克 60 場戰役。" },
  { id: "grand_120",  icon: "★", name: "二戰傳奇大滿貫", desc: "攻克全部 120 場史詩戰役。" },
];

function getRankFromTable(wins, table) {
  let cur = table[0][1], nextAt = null, nextTitle = null;
  for (let i = 0; i < table.length; i++) {
    if (wins >= table[i][0]) {
      cur = table[i][1];
      if (i + 1 < table.length) { nextAt = table[i + 1][0]; nextTitle = table[i + 1][1]; }
      else { nextAt = null; nextTitle = null; }
    }
  }
  return { title: cur, nextAt, nextTitle };
}

function recomputeProfileStats() {
  const wonIds = Object.keys(userProfile.wonBattles || {});
  const bw = { army: 0, navy: 0, air: 0, marine: 0 };
  let aceCount = 0;
  for (const bid of wonIds) {
    const rec = userProfile.wonBattles[bid];
    if (!rec) continue;
    if (rec.bestDiff === "ace") aceCount++;
    for (const br of getBattleBranches(bid)) bw[br] = (bw[br] || 0) + 1;
  }
  userProfile.branchWins = bw;
  userProfile.aceWins = Math.max(userProfile.aceWins || 0, aceCount);
}

function evaluateMedals() {
  const newly = [];
  const wonIds = Object.keys(userProfile.wonBattles || {});
  const totalWins = wonIds.length;
  const th = { hk: 0, china: 0, europe: 0, east: 0, pacific: 0 };
  for (const bid of wonIds) if (BATTLE_THEATERS[bid]) th[BATTLE_THEATERS[bid]]++;
  const bw = userProfile.branchWins;
  const checks = {
    first_win: totalWins >= 1, hk_hero: th.hk >= 3, hk_master: th.hk >= 8,
    army_5: bw.army >= 6, navy_5: bw.navy >= 4, air_5: bw.air >= 6, marine_5: bw.marine >= 4,
    gen_15: totalWins >= 15, china_8: th.china >= 8, europe_12: th.europe >= 12,
    east_10: th.east >= 10, pacific_10: th.pacific >= 10,
    ace_3: (userProfile.aceWins || 0) >= 3, blitz: !!userProfile.fastWin,
    supreme_60: totalWins >= 60, grand_120: totalWins >= 120,
  };
  for (const m of MEDAL_DEFS) {
    if (checks[m.id] && !userProfile.medals[m.id]) { userProfile.medals[m.id] = Date.now(); newly.push(m); }
  }
  return newly;
}
recomputeProfileStats();
evaluateMedals();
saveProfile();

function recordBattleVictory(stObj) {
  const bid = stObj.bid;
  const oldSup = getRankFromTable(Object.keys(userProfile.wonBattles).length, SUPREME_RANKS).title;
  const prev = userProfile.wonBattles[bid];
  const ord = { recruit: 1, veteran: 2, ace: 3 };
  userProfile.wonBattles[bid] = {
    wonAt: Date.now(),
    bestDiff: (!prev || (ord[stObj.aiDiff] || 2) > (ord[prev.bestDiff] || 0)) ? stObj.aiDiff : prev.bestDiff,
    turns: stObj.playerTurns,
  };
  if (stObj.playerTurns <= 6) userProfile.fastWin = true;
  recomputeProfileStats();
  const newSup = getRankFromTable(Object.keys(userProfile.wonBattles).length, SUPREME_RANKS).title;
  const promotions = newSup !== oldSup ? [`最高統帥部晉升：榮升 <b>${newSup}</b>！`] : [];
  const newMedals = evaluateMedals();
  saveProfile();
  updateHeaderRankBadge();
  buildMap();
  return { promotions, newMedals, isFirstClear: !prev };
}

/* ==========================================================================
 * 5. World Strategic Map & 1941 HK Campaign Submap
 * ========================================================================== */
const THEATER_META = {
  all:     { name: "全球戰區", viewBox: "0 0 1000 520", scale: 1.0 },
  hk:      { name: "1941 香港保衛戰", viewBox: "720 172 154 80", scale: 0.42 },
  china:   { name: "中國／印緬戰區", viewBox: "620 92 300 156", scale: 0.58 },
  europe:  { name: "歐洲／北非戰區", viewBox: "360 36 300 156", scale: 0.58 },
  east:    { name: "蘇德東線戰區", viewBox: "470 36 260 135", scale: 0.56 },
  pacific: { name: "太平洋戰區", viewBox: "580 76 420 218", scale: 0.72 },
};

const HK_GEO_OFFSET = {
  hk_shamchun: { dx: -5.5, dy: -9.5 }, hk_taipo:       { dx: -1.8, dy: -7.8 },
  hk_shingmun: { dx: -6.8, dy: -6.0 }, hk_gindrinkers: { dx: -8.5, dy: -3.8 },
  hk_cicala:   { dx: -10.5, dy: -2.0 }, hk_kaitak:     { dx:  2.2, dy: -3.2 },
  hk_east_river: { dx: 9.5, dy: -7.5 }, hk_kowloon:    { dx: -1.5, dy: -1.8 },
  hk_devil:    { dx:  6.5, dy: -3.2 }, hk_lyemun:      { dx:  7.8, dy:  0.8 },
  hk_northpoint:{ dx: 1.2, dy:  3.0 }, hk_kaitak_1944: { dx:  4.2, dy:  1.2 },
  hk_leightonhill:{ dx: -1.2, dy: 4.0 }, hk_wongnaichung:{ dx: -4.8, dy: 5.8 },
  hk_mountbutler:{ dx: 3.5, dy: 5.2 }, hk_jardine:     { dx:  6.8, dy:  4.8 },
  hk_bennetshill:{ dx: -6.2, dy: 7.4 }, hk_aberdeen:   { dx: -3.5, dy:  9.8 },
  hk_repulsebay:{ dx: 0.4, dy: 10.6 }, hk_stanley:     { dx:  3.2, dy: 10.2 },
  hk_lantau:   { dx: -14.2, dy: 4.2 }, hk_liberation_1945:{ dx: -5.8, dy: 13.8 },
};

const HK_SUBMAP_COORDS = {
  /* Exact real GPS projected onto ArcGIS HK Shaded Relief (lon 113.78..114.48, lat 22.14..22.56) */
  hk_shamchun:     { x: 476, y: 46,  label: "① 深圳河前哨 (12.8)" },
  hk_taipo:        { x: 528, y: 120, label: "② 大埔道伏擊 (12.8)" },
  hk_kaitak:       { x: 590, y: 274, label: "③ 啟德空襲 (12.8)" },
  hk_shingmun:     { x: 486, y: 174, label: "④ 城門碉堡 (12.9)" },
  hk_gindrinkers:  { x: 518, y: 222, label: "⑤ 醉酒灣防線 (12.9)" },
  hk_cicala:       { x: 454, y: 258, label: "⑥ 蟬號藍巴勒 (12.10)" },
  hk_devil:        { x: 672, y: 312, label: "⑦ 魔鬼山要塞 (12.11)" },
  hk_kowloon:      { x: 544, y: 298, label: "⑧ 九龍撤退 (12.12)" },
  hk_lyemun:       { x: 690, y: 344, label: "⑨ 鯉魚門渡海 (12.18)" },
  hk_northpoint:   { x: 604, y: 332, label: "⑩ 北角搶灘 (12.18)" },
  hk_wongnaichung: { x: 572, y: 378, label: "⑪ 黃泥涌峽 (12.19)" },
  hk_mountbutler:  { x: 616, y: 356, label: "⑫ 畢拿山反攻 (12.19)" },
  hk_jardine:      { x: 632, y: 368, label: "⑬ 渣甸山嶺 (12.20)" },
  hk_repulsebay:   { x: 586, y: 416, label: "⑭ 淺水灣傾城 (12.20)" },
  hk_leightonhill: { x: 562, y: 348, label: "⑮ 禮頓山巷戰 (12.22)" },
  hk_bennetshill:  { x: 540, y: 398, label: "⑯ 班納山水塘 (12.23)" },
  hk_stanley:      { x: 626, y: 432, label: "⑰ 赤柱半島 (12.24)" },
  hk_aberdeen:     { x: 522, y: 424, label: "⑱ 陳策突圍 (12.25)" },
  hk_east_river:   { x: 760, y: 196, label: "⑲ 東江大營救 (1942)" },
  hk_lantau:       { x: 306, y: 348, label: "⑳ 大嶼山夜襲 (1943)" },
  hk_kaitak_1944:  { x: 638, y: 292, label: "㉑ 飛虎空襲維港 (1944)" },
  hk_liberation_1945:{ x: 472, y: 468, label: "㉒ 夏慤重光掃雷 (1945)" },
};

function getFilteredBattles() {
  const q = searchQuery.trim().toLowerCase();
  const curIds = (activeCuratedFilter && typeof window.CURATED_PLAYLISTS !== "undefined" && window.CURATED_PLAYLISTS[activeCuratedFilter])
    ? new Set(window.CURATED_PLAYLISTS[activeCuratedFilter].ids) : null;
  return BATTLE_ORDER.filter(bid => {
    const b = BATTLES[bid];
    if (!b) return false;
    if (curIds && !curIds.has(bid)) return false;
    if (activeTheater !== "all" && BATTLE_THEATERS[bid] !== activeTheater) return false;
    if (activeNationFilter !== "all" && getBattleNationKey(bid) !== activeNationFilter) return false;
    if (!q) return true;
    const hNames = (BATTLE_HERO_MAP[bid]?.p || []).map(id => WW2_HEROES[id]?.name || "").join(" ");
    const hay = `${b.name} ${b.nameEn} ${b.year} ${b.location} ${PLACE_NAMES[bid] || ""} ${SHORT_NAMES[bid] || ""} ${b.playerSide} ${b.aiSide} ${hNames}`.toLowerCase();
    return hay.includes(q);
  });
}

function computeDeoverlappedPositions(filtered, scale) {
  const nodes = [];
  const hkScale = (activeTheater === "hk" && autoZoomTheater) ? 1.55 : 0.92;
  for (const bid of filtered) {
    const pos = MAP_POS[bid];
    if (!pos) continue;
    const ox = lonToX(pos.lon), oy = latToY(pos.lat);
    let x = ox, y = oy;
    if (HK_GEO_OFFSET[bid]) { x += HK_GEO_OFFSET[bid].dx * hkScale; y += HK_GEO_OFFSET[bid].dy * hkScale; }
    nodes.push({ bid, ox, oy, x, y });
  }
  const minDist = 9.2 * scale;
  for (let it = 0; it < 22; it++) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d < minDist) {
          if (d < 0.01) { const ang = ((i * 7 + j * 13) % 12) * Math.PI / 6; dx = Math.cos(ang) * 0.1; dy = Math.sin(ang) * 0.1; d = 0.1; }
          const push = (minDist - d) * 0.42;
          a.x -= (dx / d) * push; a.y -= (dy / d) * push;
          b.x += (dx / d) * push; b.y += (dy / d) * push;
        }
      }
    }
    for (const n of nodes) if (!HK_GEO_OFFSET[n.bid]) { n.x += (n.ox - n.x) * 0.08; n.y += (n.oy - n.y) * 0.08; }
  }
  const map = {};
  for (const n of nodes) map[n.bid] = n;
  return map;
}

function buildMap() {
  const filtered = getFilteredBattles();
  const worldmap = $("worldmap");
  const wmCanvas = $("worldmap-canvas");
  const isHKSubmap = (activeTheater === "hk" && hkDetailMapMode);

  const thMeta = isHKSubmap ? { name: "1941 香港全境作戰圖", viewBox: "0 0 1000 520", scale: 1.0 }
    : ((autoZoomTheater && THEATER_META[activeTheater]) ? THEATER_META[activeTheater] : THEATER_META.all);
  const scale = thMeta.scale || 1.0;

  if (worldmap) {
    worldmap.setAttribute("viewBox", thMeta.viewBox);
    worldmap.classList.toggle("show-major-labels", showMajorLabels);
    worldmap.classList.toggle("hk-detail-mode", isHKSubmap);
  }
  const compass = $("compass");
  if (compass) compass.style.display = (thMeta.viewBox === "0 0 1000 520") ? "" : "none";

  /* Render continuous procedural WWII relief cartography on synced canvas */
  if (wmCanvas && typeof WorldMapRenderer !== "undefined") {
    if (isHKSubmap) WorldMapRenderer.renderHKMap(wmCanvas);
    else WorldMapRenderer.renderWorldMap(wmCanvas, thMeta.viewBox);
  }

  const hkToggleBtn = $("btn-toggle-hkmap");
  if (hkToggleBtn) {
    hkToggleBtn.style.display = activeTheater === "hk" ? "" : "none";
    hkToggleBtn.textContent = hkDetailMapMode ? "1941香港沙盤（切回世界圖）" : "世界圖（切換1941香港沙盤）";
  }

  const pins = $("pins");
  let html = "";
  if (isHKSubmap) {
    for (const bid of filtered) {
      const b = BATTLES[bid], hc = HK_SUBMAP_COORDS[bid];
      if (!b || !hc) continue;
      const isWon = userProfile.wonBattles[bid] ? " won-pin" : "";
      html += `
      <g class="pin th-hk major-pin${isWon}" data-bid="${bid}">
        <circle class="pin-ring" cx="${hc.x}" cy="${hc.y}" r="11"/>
        <circle class="pin-dot" cx="${hc.x}" cy="${hc.y}" r="7"/>
        <circle cx="${hc.x}" cy="${hc.y}" r="18" fill="transparent"/>
        <text class="pin-short-label" x="${hc.x}" y="${hc.y - 14}" text-anchor="middle" style="font-size:12.5px;font-weight:700;fill:#f5e7c1;paint-order:stroke;stroke:rgba(14,16,12,.95);stroke-width:3.5px">${userProfile.wonBattles[bid] ? "✓ " : ""}${hc.label}</text>
      </g>`;
    }
  } else {
    const posMap = computeDeoverlappedPositions(filtered, scale);
    const rDot = +(4.4 * scale).toFixed(2), rRing = +(6.4 * scale).toFixed(2), rHit = +(10 * scale).toFixed(2), fontSz = +(12 * scale).toFixed(2);
    for (const bid of filtered) {
      const b = BATTLES[bid], adj = posMap[bid];
      if (!b || !adj) continue;
      const x = +adj.x.toFixed(2), y = +adj.y.toFixed(2);
      const ox = +adj.ox.toFixed(2), oy = +adj.oy.toFixed(2);
      const moved = Math.hypot(x - ox, y - oy) > 2.5 * scale;
      const isMajor = MAJOR_PINS.has(bid) ? " major-pin" : "";
      const isWon = userProfile.wonBattles[bid] ? " won-pin" : "";
      const thCls = ` th-${BATTLE_THEATERS[bid] || "europe"}`;
      html += `
      <g class="pin${thCls}${isMajor}${isWon}" data-bid="${bid}">
        ${moved ? `<line class="pin-tether" x1="${ox}" y1="${oy}" x2="${x}" y2="${y}"/>` : ""}
        <circle class="pin-ring" cx="${x}" cy="${y}" r="${rRing}" style="stroke-width:${+(1.4 * scale).toFixed(2)}px"/>
        <circle class="pin-dot" cx="${x}" cy="${y}" r="${rDot}"/>
        <circle cx="${x}" cy="${y}" r="${rHit}" fill="transparent"/>
        <text class="pin-short-label" x="${x}" y="${+(y - 9 * scale).toFixed(2)}" text-anchor="middle" style="font-size:${fontSz}px;fill:#f5efe0;paint-order:stroke;stroke:rgba(14,16,12,.95);stroke-width:${+(3.2 * scale).toFixed(2)}px">${userProfile.wonBattles[bid] ? "✓ " : ""}${SHORT_NAMES[bid] || b.name}</text>
      </g>`;
    }
  }
  pins.innerHTML = html;
  pins.querySelectorAll(".pin").forEach(el => {
    el.addEventListener("click", () => { playTacticalSfx("select"); openBrief(el.dataset.bid); });
    el.addEventListener("mouseenter", () => highlightPin(el.dataset.bid, true));
    el.addEventListener("mouseleave", () => highlightPin(el.dataset.bid, false));
  });

  /* Sidebar Archive List */
  const kindName = { evac: "撤離", survive: "死守", hunt: "殲滅", zone: "攻佔" };
  let lhtml = "";
  filtered.forEach(bid => {
    const b = BATTLES[bid];
    const globalIdx = BATTLE_ORDER.indexOf(bid) + 1;
    const won = !!userProfile.wonBattles[bid];
    const hShort = window.heroSystemEnabled && BATTLE_HERO_MAP[bid]?.p
      ? BATTLE_HERO_MAP[bid].p.slice(0, 2).map(id => WW2_HEROES[id]?.short).filter(Boolean).join("·") : "";
    lhtml += `
    <button class="bl-item" data-bid="${bid}">
      <span class="bl-idx">${String(globalIdx).padStart(3, "0")}</span>
      <span class="bl-main">
        <span class="bl-name">${b.flagP} ${b.name}${won ? `<span class="bl-won-badge">✓</span>` : ""}</span>
        <span class="bl-meta">${b.year} · ${PLACE_NAMES[bid] || ""} (${b.cols}×${b.rows}) · <i class="bl-kind">${kindName[b.kind] || "任務"}</i>${hShort ? ` · <b style="color:var(--accent)">${hShort}</b>` : ""}</span>
      </span>
      <span class="bl-stars">${"★".repeat(b.difficulty)}${"☆".repeat(5 - b.difficulty)}</span>
    </button>`;
  });
  $("battle-list-items").innerHTML = lhtml;
  $("battle-list-items").querySelectorAll(".bl-item").forEach(el => {
    el.addEventListener("click", () => { playTacticalSfx("select"); openBrief(el.dataset.bid); });
    el.addEventListener("mouseenter", () => highlightPin(el.dataset.bid, true));
    el.addEventListener("mouseleave", () => highlightPin(el.dataset.bid, false));
  });

  const headSmall = document.querySelector("#battle-list .bl-head small");
  if (headSmall) headSmall.textContent = `戰役檔案 ${filtered.length} / ${BATTLE_ORDER.length} · 已攻克 ${Object.keys(userProfile.wonBattles).length} 役`;
  const hint = $("map-hint");
  if (hint) hint.innerHTML = `當前視角：<b>${thMeta.name}</b> · 游標移至圖釘檢視情報，點擊進入作戰簡報`;
}

function highlightPin(bid, on) {
  const pin = document.querySelector(`#pins .pin[data-bid="${bid}"]`);
  if (pin) { pin.classList.toggle("lit", on); if (on && pin.parentNode) pin.parentNode.appendChild(pin); }
  const item = document.querySelector(`#battle-list-items .bl-item[data-bid="${bid}"]`);
  if (item) item.classList.toggle("bl-lit", on);
  if (on) showPinHoverCard(bid); else hidePinHoverCard();
}

function showPinHoverCard(bid) {
  if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
  const card = $("map-hover-card"), wrap = $("map-wrap"), pinEl = document.querySelector(`#pins .pin[data-bid="${bid}"]`);
  const b = BATTLES[bid];
  if (!card || !wrap || !b) return;
  const idx = BATTLE_ORDER.indexOf(bid) + 1;
  const won = userProfile.wonBattles[bid];
  const thNames = { hk: "香港戰區", china: "中國／印緬", europe: "歐洲／北非", east: "蘇德東線", pacific: "太平洋" };
  card.innerHTML = `
    <div class="mhc-top"><span>CASE #${String(idx).padStart(3, "0")} · ${thNames[BATTLE_THEATERS[bid]] || "戰區"}</span><span>${"★".repeat(b.difficulty)}${"☆".repeat(5 - b.difficulty)}</span></div>
    <div class="mhc-title">${b.flagP} ${b.name}</div>
    <div class="mhc-meta">${b.year} 年 · ${b.location || PLACE_NAMES[bid] || ""}<br>${b.playerSide} vs ${b.aiSide} · ${b.cols}×${b.rows}</div>
    <div class="mhc-badges">
      ${getBattleBranches(bid).map(k => `<span class="mhc-tag">${BRANCH_INFO[k].name.replace("軍銜","")}</span>`).join("")}
      <span class="mhc-tag" style="color:${won ? "var(--good)" : "var(--accent)"}">${won ? "已攻克" : "點擊檢閱簡報"}</span>
    </div>`;
  card.classList.add("visible");
  if (pinEl) {
    const wr = wrap.getBoundingClientRect(), dr = (pinEl.querySelector(".pin-dot") || pinEl).getBoundingClientRect();
    let left = dr.left - wr.left + dr.width / 2 + 16, top = dr.top - wr.top - 55;
    if (left + 290 > wr.width - 12) left = dr.left - wr.left - 300;
    card.style.left = `${Math.max(12, Math.round(left))}px`;
    card.style.top = `${Math.max(48, Math.min(wr.height - 135, Math.round(top)))}px`;
  }
}
function hidePinHoverCard() { const c = $("map-hover-card"); if (c) c.classList.remove("visible"); }

/* ==========================================================================
 * 6. Screen Switching & Classified Battle Dossier (Briefing Screen)
 * ========================================================================== */
function showScreen(name, theme, factionKey) {
  for (const s of ["map", "brief", "game"]) $("screen-" + s).classList.toggle("hidden", s !== name);
  const fClass = (factionKey && typeof getFactionTheme === "function") ? (" " + getFactionTheme(factionKey).cssClass) : "";
  document.body.className = "theme-" + (theme || "map") + fClass;
  if (name !== "game" && typeof WeatherLayer !== "undefined") WeatherLayer.stop();
  if (typeof WW2Audio !== "undefined") {
    WW2Audio.setMusicTheme(name === "map" ? "warroom" : (factionKey || "us"));
  }
  window.scrollTo(0, 0);
}

function forceIcons(pieces) {
  const counts = {};
  for (const p of pieces) counts[p.type] = (counts[p.type] || 0) + 1;
  return Object.entries(counts).map(([t, n]) =>
    `<span title="${PIECE_DEFS[t].name}" style="display:inline-flex;align-items:center;gap:2px">${pieceIcon(t)}${n > 1 ? `×${n}` : ""}</span>`
  ).join(" ");
}

function getBriefBannerKey(bid, b) {
  const txt = `${b.theme || ""} ${b.location || ""} ${b.name || ""}`;
  if (["alamein", "tobruk"].includes(b.theme) || /阿拉曼|托布魯克|北非|利比亞|突尼西亞|凱塞林|加查拉|馬雷斯|埃及|沙漠|西迪|巴爾迪亞|梅爾薩/.test(txt)) {
    return "desert";
  }
  const th = (typeof BATTLE_THEATERS !== "undefined" && BATTLE_THEATERS[bid]) || "";
  if (["hk", "china", "east", "pacific", "europe"].includes(th)) return th;
  if (["moscow", "stalingrad", "kursk", "berlin"].includes(b.theme)) return "east";
  if (["midway", "pearl", "coral", "tarawa", "leyte", "okinawa", "iwojima", "guadalcanal"].includes(b.theme)) return "pacific";
  return "europe";
}

function openBrief(bid) {
  briefBid = bid; briefDiff = "veteran";
  const b = BATTLES[bid];
  const effFlagP = (playAsAxis && !b.isPuzzle) ? b.flagA : b.flagP;
  const effFlagA = (playAsAxis && !b.isPuzzle) ? b.flagP : b.flagA;
  const pFaction = (typeof detectFactionKey === "function") ? detectFactionKey(effFlagP, playAsAxis ? "" : bid, "player") : "us";
  const aFaction = (typeof detectFactionKey === "function") ? detectFactionKey(effFlagA, playAsAxis ? bid : "", "ai") : "germany";
  const fTheme = (typeof getFactionTheme === "function") ? getFactionTheme(pFaction) : null;
  showScreen("brief", b.theme, pFaction);
  const briefStamp = $("brief-hq-stamp");
  if (briefStamp && fTheme) {
    const crest = (typeof renderFactionCrestHTML === "function") ? renderFactionCrestHTML(pFaction, 24) : fTheme.emblem;
    briefStamp.innerHTML = `${crest} ${fTheme.hqTitle} // ${fTheme.stamp}`;
  }
  const natKey = getBattleNationKey(bid);
  const doc = NATION_DOCTRINES[natKey] || NATION_DOCTRINES.allies;
  const aiCards = Object.entries(AI_LEVELS).map(([k, lv]) => `
    <div class="ai-card ${k === briefDiff ? "selected" : ""}" data-diff="${k}">
      <div class="ai-name">${lv.name}</div>
      <div class="ai-stars">${lv.stars}</div>
      <div class="ai-desc">${lv.desc}</div>
    </div>`).join("");
  const loadoutHtml = Object.values(LOADOUT_DEFS).map(ld => `
    <div class="loadout-card ${ld.id === selectedLoadout ? "selected" : ""}" data-ld="${ld.id}">
      <div class="lc-title">${ld.title}</div>
      <div class="lc-desc">${ld.desc}</div>
    </div>`).join("");

  const tempSt = createState(bid, "veteran");
  const renderHeroCards = (side, isAi) => piecesOf(tempSt, side).filter(p => p.hero && WW2_HEROES[p.hero]).map(p => {
    const h = WW2_HEROES[p.hero];
    const fKey = isAi ? aFaction : pFaction;
    const uName = (typeof getFactionUnitName === "function") ? getFactionUnitName(p.type, fKey) : PIECE_DEFS[p.type].name;
    const portHtml = (typeof renderHeroPortraitHTML === "function") ? renderHeroPortraitHTML(h, 58) : "";
    return `<div class="hero-roster-card ${isAi ? "ai-hero-card" : ""}">
      <div class="hero-card-flex">
        ${portHtml}
        <div class="hero-card-body">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;flex-wrap:wrap">
            <b style="color:${isAi ? "#f09a92" : "var(--accent-bright)"}">${h.name}</b>
            <span style="font-size:10.5px;color:var(--dim)">${coordName(tempSt, p.r, p.c)} · ${uName}</span>
          </div>
          <div style="font-size:11px;color:#b8c7d4;margin:2px 0">${h.rank}</div>
          <div style="font-size:11px;color:var(--good)">機動：${h.moveDesc}</div>
          <div style="font-size:11px;color:#e8b36b">絕技${h.skillName}：${h.skillDesc}</div>
        </div>
      </div>
    </div>`;
  }).join("");

  const qObj = (typeof window.BATTLE_QUOTES !== "undefined" && window.BATTLE_QUOTES[bid]) ? window.BATTLE_QUOTES[bid] : null;
  const quoteHtml = qObj ? `
    <blockquote class="brief-literary-quote">
      <div class="blq-head"><span class="blq-tag">✦ 文學題記${qObj.tag ? " · " + qObj.tag : ""}</span></div>
      <div class="blq-zh">「${qObj.zh}」</div>
      ${qObj.en ? `<div class="blq-rule"></div><div class="blq-en">${qObj.en}</div>` : ""}
      <footer class="blq-by">—— ${qObj.by}</footer>
    </blockquote>` : "";
  const bigBriefCrest = (typeof renderFactionCrestHTML === "function") ? renderFactionCrestHTML(pFaction, 68) : "";
  $("brief-body").innerHTML = `
    <div class="brief-hero-banner" style="background-image:url('assets/banners/${getBriefBannerKey(bid, b)}.jpg?v=20270102d')">
      <div class="brief-hero-scrim"></div>
      <div class="brief-hero-content">
        <div class="brief-hero-row">
          ${bigBriefCrest}
          <div>
            <div id="brief-title-row">
              <h2>${b.flagP} ${b.name}</h2>
              <span class="en">${b.nameEn}</span>
              <span class="stamp-badge">TOP SECRET // 作戰命令</span>
            </div>
            <div class="brief-meta">年份：${b.year} 年 ｜ 戰場：${b.location} ｜ 交戰：${b.playerSide} 對 ${b.aiSide} ${b.flagA}</div>
          </div>
        </div>
      </div>
    </div>
    ${quoteHtml}
    <div class="brief-cols">
      <div>
        <div class="brief-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h3 style="margin:0;border:none;padding:0">歷史對陣將領與戰術特技</h3>
            <button id="btn-hero-sys-brief" class="btn sm hero-sys-toggle-btn ${window.heroSystemEnabled ? "" : "off"}" onclick="toggleHeroSystem()">
              ${window.heroSystemEnabled ? "戰將系統：開啟" : "戰將系統：關閉"}
            </button>
          </div>
          <div style="font-size:12px;color:var(--accent-bright);margin-bottom:4px">我方掛帥將領（${b.playerSide}）</div>
          <div class="hero-roster-grid">${renderHeroCards("player", false)}</div>
          <div style="font-size:12px;color:#e6827a;margin:10px 0 4px">敵方坐鎮將領（${b.aiSide}）</div>
          <div class="hero-roster-grid">${renderHeroCards("ai", true)}</div>
        </div>
        <div class="brief-card"><h3>陣營作戰學說</h3>
          <div class="doctrine-box player-doc">
            <div class="doc-head"><span>${doc.badge}</span><span>主動指令＋掩體被動</span></div>
            <div class="doc-item"><b>${doc.passiveTitle}：</b>${doc.passiveDesc}</div>
            <div class="doc-item"><b>主動指令【${doc.orderName}】：</b>${doc.orderDesc}</div>
          </div>
        </div>
        <div class="brief-card"><h3>戰情簡報</h3><p>${b.briefing}</p></div>
        ${(function() {
          const gm = (typeof window.getBattleGimmick === "function") ? window.getBattleGimmick(bid) : null;
          const tw = (typeof window.BATTLE_TWISTS !== "undefined") ? window.BATTLE_TWISTS[bid] : null;
          if (!gm && !tw) return "";
          return `<div class="brief-card gimmick-banner-card">
            <h3>戰場專屬機制與史實轉折 · Battlefield Gimmick</h3>
            ${gm ? `<div class="gimmick-row"><span class="gimmick-icon">${gm.icon}</span><div><b>${gm.nameZh}</b> <span class="en-sub">${gm.nameEn}</span><div class="gm-desc">${gm.descZh}</div><div class="gm-desc-en">${gm.descEn}</div></div></div>` : ""}
            ${tw ? `<div class="twist-preview"><b>第 ${tw.turn} 回合轉折 / Turn ${tw.turn} Twist：</b>${tw.zh}<div class="gm-desc-en">${tw.en}</div></div>` : ""}
          </div>`;
        })()}
        ${(function() {
          const edu = (typeof window.getBattleEdu === "function") ? window.getBattleEdu(bid) : null;
          if (!edu) return "";
          return `<div class="brief-card edu-bilingual-card" id="edu-card-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <h3 style="margin:0;border:none;padding:0">雙語歷史檔案 · Bilingual History Study</h3>
              <div class="edu-lang-tabs">
                <button class="edu-ltab active" data-lang="both">雙語</button>
                <button class="edu-ltab" data-lang="zh">中文</button>
                <button class="edu-ltab" data-lang="en">English</button>
              </div>
            </div>
            <div class="edu-meta-line">${edu.titleEn} · <span>${edu.dateEn}</span></div>
            <div class="edu-grid" id="edu-grid-wrap">
              <div class="edu-col-zh">
                <div class="edu-col-tag">中文史料</div>
                <p>${edu.zh}</p>
                <div class="edu-lesson"><b>歷史啟示：</b>${edu.lessonZh}</div>
              </div>
              <div class="edu-col-en">
                <div class="edu-col-tag">ENGLISH SUMMARY</div>
                <p>${edu.en}</p>
                <div class="edu-lesson"><b>Key Takeaway:</b> ${edu.lessonEn}</div>
              </div>
            </div>
            ${edu.factZh ? `<div class="edu-fact-box"><b>冷知識 / Did You Know?</b><div class="edu-fact-zh">${edu.factZh}</div><div class="edu-fact-en">${edu.factEn || ""}</div></div>` : ""}
          </div>`;
        })()}
        <div class="brief-card"><h3>作戰目標與地形情報</h3>
          <p><b>勝利條件：</b>${b.objectiveText}</p>
          <p class="dim"><b>失敗條件：</b>${b.loseText}</p>
          <p style="margin-top:8px"><b>地形規則：</b>${b.terrainNote}</p>
        </div>
      </div>
      <div>
        <div class="brief-card"><h3>連續實景戰場預覽（${b.cols}×${b.rows}）</h3>
          <div class="mini-preview-wrap">
            <canvas id="brief-mini-canvas" class="mini-board-canvas"></canvas>
            <div style="font-size:11.5px;color:var(--dim)">綠點＝我軍初始部署 ｜ 紅點＝敵軍初始部署</div>
          </div>
        </div>
        <div class="brief-card"><h3>雙方兵力編制</h3>
          <div class="force-row"><span class="force-flag">${b.flagP}</span><b>${b.playerSide}</b></div>
          <div class="force-row" style="margin-left:24px">${forceIcons(b.pieces.player)}</div>
          <div class="force-row" style="margin-top:10px"><span class="force-flag">${b.flagA}</span><b>${b.aiSide}</b></div>
          <div class="force-row" style="margin-left:24px">${forceIcons(b.pieces.ai)}</div>
        </div>
        ${(function() {
          const dl = (typeof window.BATTLE_DILEMMAS !== "undefined") ? window.BATTLE_DILEMMAS[bid] : null;
          if (!dl) return "";
          const mkCard = opt => `<div class="dilemma-card ${opt.id === selectedDilemmaChoice ? "selected" : ""}" data-dl="${opt.id}">
            <div class="dilemma-title">${opt.titleZh}</div>
            <div class="dilemma-en">${opt.titleEn}</div>
            <div class="dilemma-desc">${opt.descZh}<br><span style="color:var(--dim);font-size:10.5px">${opt.descEn}</span></div>
          </div>`;
          return `<div class="brief-card"><h3>${dl.promptZh} · ${dl.promptEn}</h3><div class="dilemma-grid">${mkCard(dl.a)}${mkCard(dl.b)}</div></div>`;
        })()}
        <div class="brief-card"><h3>戰前戰術配給</h3><div class="loadout-pick">${loadoutHtml}</div></div>
        <div class="brief-card"><h3>敵方參謀 AI 難度</h3><div class="ai-pick">${aiCards}</div></div>
        <div class="brief-card"><h3>進階戰場模式（歷史假想／情報戰）</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn sm ${playAsAxis ? "" : "ghost"}" id="btn-toggle-axis" style="flex:1">
              ${playAsAxis ? "✓ 歷史假想：扮演敵方（軸心／對手）" : "陣營切換：史實預設陣營"}
            </button>
            <button class="btn sm ${fogOfWarEnabled ? "" : "ghost"}" id="btn-toggle-fow" style="flex:1">
              ${fogOfWarEnabled ? "✓ 戰爭迷霧：開啟（偵察視野）" : "戰爭迷霧：關閉"}
            </button>
          </div>
        </div>
        <div id="btn-start-row"><button class="btn big" id="btn-start">下達作戰命令 · 開戰</button></div>
      </div>
    </div>`;

  /* Render realistic continuous mini-map preview on briefing canvas */
  const miniCanvas = $("brief-mini-canvas");
  if (miniCanvas) {
    const msq = Math.min(34, Math.floor(380 / b.cols));
    MapRenderer.renderTerrain(miniCanvas, b, msq);
    const ctx = miniCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.save(); ctx.scale(dpr, dpr);
    for (const side of ["player", "ai"]) {
      for (const sp of b.pieces[side]) {
        const cx = (sp.c + 0.5) * msq, cy = (sp.r + 0.5) * msq;
        ctx.fillStyle = side === "player" ? "#78b363" : "#cf483e";
        ctx.beginPath(); ctx.arc(cx, cy, msq * 0.27, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#161410"; ctx.lineWidth = 1.4; ctx.stroke();
      }
    }
    ctx.restore();
  }

  $("brief-body").querySelectorAll(".ai-card").forEach(el => el.onclick = () => {
    playTacticalSfx("select"); briefDiff = el.dataset.diff;
    $("brief-body").querySelectorAll(".ai-card").forEach(x => x.classList.toggle("selected", x === el));
  });
  $("brief-body").querySelectorAll(".loadout-card").forEach(el => el.onclick = () => {
    playTacticalSfx("select"); selectedLoadout = el.dataset.ld;
    $("brief-body").querySelectorAll(".loadout-card").forEach(x => x.classList.toggle("selected", x === el));
  });
  $("brief-body").querySelectorAll(".dilemma-card").forEach(el => el.onclick = () => {
    playTacticalSfx("select"); selectedDilemmaChoice = el.dataset.dl;
    $("brief-body").querySelectorAll(".dilemma-card").forEach(x => x.classList.toggle("selected", x === el));
  });
  if ($("btn-toggle-axis")) $("btn-toggle-axis").onclick = () => {
    playTacticalSfx("select");
    playAsAxis = !playAsAxis;
    openBrief(briefBid);
  };
  if ($("btn-toggle-fow")) $("btn-toggle-fow").onclick = () => {
    playTacticalSfx("select");
    fogOfWarEnabled = !fogOfWarEnabled;
    openBrief(briefBid);
  };
  $("brief-body").querySelectorAll(".edu-ltab").forEach(btn => btn.onclick = () => {
    playTacticalSfx("select");
    const mode = btn.dataset.lang;
    $("brief-body").querySelectorAll(".edu-ltab").forEach(x => x.classList.toggle("active", x === btn));
    const card = $("edu-card-box");
    if (card) card.setAttribute("data-mode", mode);
  });
  $("btn-start").onclick = () => startBattle(briefBid, briefDiff);
}

/* ==========================================================================
 * 7. Active Battle Screen, Continuous Map, VFX & Reconnaissance HUD
 * ========================================================================== */
function startBattle(bid, diff) {
  moveHistoryStack = [];
  activeHintMove = null;
  lastInspectedSquare = null;
  st = createState(bid, diff);
  const pFaction = (typeof detectFactionKey === "function") ? detectFactionKey(st.battle.flagP, bid, "player") : "us";
  const aFaction = (typeof detectFactionKey === "function") ? detectFactionKey(st.battle.flagA, bid, "ai") : "germany";
  st.playerFaction = pFaction;
  st.aiFaction = aFaction;
  selected = null; selMoves = []; busy = false;
  showScreen("game", st.battle.theme, pFaction);
  if (typeof WW2Audio !== "undefined" && typeof WW2Audio.setBattleMusic === "function") {
    WW2Audio.setBattleMusic(pFaction, st.battle, "normal");
  }
  $("game-title").innerHTML = `${st.battle.flagP} ${st.battle.name}（${st.battle.year}） · ${AI_LEVELS[diff].name}`;
  const hqPill = $("faction-hq-pill");
  if (hqPill && typeof getFactionTheme === "function") {
    const ft = getFactionTheme(pFaction);
    const crest = (typeof renderFactionCrestHTML === "function") ? renderFactionCrestHTML(pFaction, 24) : ft.emblem;
    hqPill.innerHTML = `${crest} ${ft.hqTitle}`;
  }
  const hqStrip = $("hq-crest-strip");
  if (hqStrip && typeof getFactionTheme === "function") {
    const ft = getFactionTheme(pFaction);
    const bigCrest = (typeof renderFactionCrestHTML === "function") ? renderFactionCrestHTML(pFaction, 44) : "";
    hqStrip.innerHTML = `${bigCrest}<div class="hq-strip-text"><div class="hq-strip-name">${ft.name}</div><div class="hq-strip-sub">${ft.hqTitle}</div></div>`;
  }

  if (st.loadout === "airdrop") {
    const doc = NATION_DOCTRINES[getBattleNationKey(bid)] || NATION_DOCTRINES.allies;
    let rType = doc.reinfType || "engineer";
    let sqPos = findSafeSpawnSquare(st, rType);
    if (!sqPos) { rType = "mtb"; sqPos = findSafeSpawnSquare(st, rType); }
    if (sqPos) {
      st.board[sqPos.r][sqPos.c] = { type: rType, side: "player", r: sqPos.r, c: sqPos.c, startR: sqPos.r, startC: sqPos.c, vet: true };
      logMsg(st, `先遣空投：王牌【${PIECE_DEFS[rType].name}】已部署於 ${coordName(st, sqPos.r, sqPos.c)}！`, "good");
    }
  }
  applyPreBattleDilemma(st, false);

  buildBoard();
  buildLegend();
  if (typeof applyCoreCampaignBonuses === "function") applyCoreCampaignBonuses(st);
  if (typeof WeatherLayer !== "undefined") WeatherLayer.start($("weather-canvas"), st.battle);
  logMsg(st, `—— 作戰命令啟動：${st.battle.name}（${st.battle.year}）——`, "good");
  logMsg(st, `任務：${st.battle.objectiveText}`);
  const k = findKing(st, "player");
  if (k) updateSelectedUnitPanel(k.r, k.c);
  playTacticalSfx("order");
  saveBattleSlot("auto", true);
  renderAll();
}

function buildBoard() {
  const board = $("board");
  board.style.gridTemplateColumns = `repeat(${st.cols}, var(--sq))`;
  board.style.gridTemplateRows = `repeat(${st.rows}, var(--sq))`;
  let html = "";
  for (let r = 0; r < st.rows; r++) {
    for (let c = 0; c < st.cols; c++) {
      html += `<div class="cell" data-r="${r}" data-c="${c}"></div>`;
    }
  }
  board.innerHTML = html;
  board.onclick = onBoardClick;
  board.onmousemove = onBoardHover;
  board.onmouseleave = () => updateReconBar(null, null);

  let rl = "", cl = "";
  for (let r = 0; r < st.rows; r++) rl += `<span style="height:var(--sq)">${st.rows - r}</span>`;
  for (let c = 0; c < st.cols; c++) cl += `<span style="width:var(--sq)">${"ABCDEFGHIJKLMNOP"[c]}</span>`;
  $("row-labels").innerHTML = rl;
  $("col-labels").innerHTML = cl;

  computeSq();
}

function computeSq() {
  if (!st) return;
  const isMobile = window.innerWidth <= 900;
  if (isMobile) {
    const availW = Math.max(240, window.innerWidth - 36);
    const availH = Math.max(260, Math.floor(window.innerHeight * 0.56));
    currentSq = Math.max(24, Math.min(Math.floor(availW / st.cols), Math.floor(availH / st.rows), 58));
  } else {
    const availH = window.innerHeight - 215;
    const availW = window.innerWidth - 415;
    currentSq = Math.max(30, Math.min(Math.floor(availH / st.rows), Math.floor(availW / st.cols), 70));
  }
  document.body.classList.toggle("compact-board", currentSq <= 34);
  document.documentElement.style.setProperty("--sq", currentSq + "px");
  const stage = $("board-stage");
  if (stage) {
    stage.style.width = (st.cols * currentSq) + "px";
    stage.style.height = (st.rows * currentSq) + "px";
  }
  const wc = $("weather-canvas");
  if (wc) { wc.width = st.cols * currentSq; wc.height = st.rows * currentSq; }
  const ic = $("intent-canvas");
  if (ic) { ic.width = st.cols * currentSq; ic.height = st.rows * currentSq; }
  MapRenderer.renderTerrain($("terrain-canvas"), st.battle, currentSq);
  MapRenderer.renderVfxLayer($("vfx-canvas"), st, currentSq, activeHintMove);
  renderEnemyIntentArrows();
}
window.addEventListener("resize", () => { if (st) computeSq(); });
window.addEventListener("orientationchange", () => setTimeout(() => { if (st) computeSq(); }, 120));

function cellEl(r, c) { return $("board").querySelector(`.cell[data-r="${r}"][data-c="${c}"]`); }

function onBoardHover(e) {
  if (!st) return;
  const cell = e.target.closest(".cell");
  if (!cell) { updateReconBar(null, null); return; }
  updateReconBar(+cell.dataset.r, +cell.dataset.c);
}

function updateReconBar(r, c) {
  const bar = $("recon-bar");
  if (!bar || !st) return;
  if (r == null || c == null || !inBounds(st, r, c)) {
    bar.innerHTML = `<span>偵察游標：移至地圖格位檢視座標、地形掩護與單位情報</span><span>快捷鍵：[Z]悔棋 [T]威脅網 [H]建議 [G]切換地圖風格 [M]音效</span>`;
    return;
  }
  const code = terrCode(st, r, c);
  const ter = terrAt(st, r, c);
  const p = st.board[r][c];
  let ruleHint = ter.water ? "海域（軍艦／空軍）" : (ter.noGround ? "雷區（僅工兵／游擊隊／空軍）" : (ter.infOnly ? "山地（僅步兵／突擊隊／工兵／迫擊炮）" : (ter.noVehicle ? "禁裝甲進入" : "全陸軍通行")));
  const isFort = ["B", "H", "t"].includes(code) || (st.loadout === "defense" && ["h", "f"].includes(code));
  const coverTxt = isFort ? `<span class="recon-cover">[掩體：防禦>3格遠程狙擊]</span>` : "";
  const threatTxt = attacked(st, "player", r, c) ? `<span class="recon-warn">[敵軍火力射程內]</span>` : "";
  let unitTxt = "";
  if (p) {
    const h = (window.heroSystemEnabled && p.hero && WW2_HEROES[p.hero]) ? `· ${WW2_HEROES[p.hero].short}` : "";
    unitTxt = `｜ <b>${p.side === "player" ? "我軍" : "敵軍"} ${PIECE_DEFS[p.type].name}${h}</b>`;
  }
  bar.innerHTML = `<span>座標 <b>${coordName(st, r, c)}</b> · ${ter.name}（${ruleHint}） ${coverTxt} ${unitTxt}</span><span>${threatTxt}</span>`;
}

function renderAll() {
  renderPieces();
  renderBanners();
  renderObjectives();
  renderForces();
  renderLog();
  renderTurn();
  renderTacticalUI();
  MapRenderer.renderVfxLayer($("vfx-canvas"), st, currentSq, activeHintMove);
  updateSelectedUnitPanel();
  syncHeroToggleButtons();
}

function renderPieces() {
  $("board").querySelectorAll(".piece").forEach(el => el.remove());
  $("board").querySelectorAll(".cell").forEach(el =>
    el.classList.remove("sel", "legal", "legalcap", "legalprom", "lastmove", "incheck", "enemy-threat", "hint-from", "hint-to"));

  if (showThreatMap && !st.over) {
    for (let r = 0; r < st.rows; r++)
      for (let c = 0; c < st.cols; c++)
        if (attacked(st, "player", r, c)) cellEl(r, c).classList.add("enemy-threat");
  }

  const pFac = (typeof detectFactionKey === "function") ? detectFactionKey(st.battle.flagP, st.bid, "player") : null;
  const aFac = (typeof detectFactionKey === "function") ? detectFactionKey(st.battle.flagA, st.bid, "ai") : null;
  for (let r = 0; r < st.rows; r++) {
    for (let c = 0; c < st.cols; c++) {
      const p = st.board[r][c];
      if (!p) continue;
      const cell = cellEl(r, c);
      const def = PIECE_DEFS[p.type];
      const div = document.createElement("div");
      const uFac = p.side === "player" ? pFac : aFac;
      div.className = `piece ${p.side} fac-${uFac || "us"} domain-${def.domain}`;
      if (p.side === "player" && st.turn === "player" && !busy && !st.over) div.classList.add("movable");
      div.innerHTML = pieceIcon(p.type, "", uFac);
      const glyph = (typeof PIECE_GLYPH !== "undefined" && PIECE_GLYPH[p.type]) ? PIECE_GLYPH[p.type] : "";
      if (glyph) div.insertAdjacentHTML("beforeend", `<span class="unit-glyph">${glyph}</span>`);

      if (window.heroSystemEnabled && p.hero && WW2_HEROES[p.hero]) {
        const h = WW2_HEROES[p.hero];
        div.classList.add("is-hero");
        const pUrl = (typeof getHeroPortraitUrl === "function") ? getHeroPortraitUrl(h.id) : "";
        if (pUrl) {
          div.insertAdjacentHTML("beforeend", `<span class="piece-hero-medallion" title="${h.name}"><img src="${pUrl}" referrerpolicy="no-referrer" onerror="this.parentElement.style.display='none'"/></span>`);
        }
        div.insertAdjacentHTML("beforeend", `<span class="hero-tag">${h.short}</span>`);
      }
      if (p.vet) div.insertAdjacentHTML("beforeend", `<span class="vet-star" title="王牌老兵">★</span>`);
      if (p.decoy && p.side === "player") div.insertAdjacentHTML("beforeend", `<span class="decoy-badge" title="充氣假目標 (Decoy)：被敵軍擊毀時反饋 +25 CP 與 1 回合掩護！">欺</span>`);

      const tCode = terrCode(st, r, c);
      const isFort = ["B", "H", "t"].includes(tCode) || (p.side === "player" && st.loadout === "defense" && ["h", "f"].includes(tCode));
      const flanked = isFlanked(st, p);
      if (flanked) {
        div.insertAdjacentHTML("beforeend", `<span class="flank-badge" title="遭兩翼夾擊：遠程掩體失效！">破</span>`);
      } else if (isEncircled(st, p)) {
        div.insertAdjacentHTML("beforeend", `<span class="flank-badge" title="四面受阻：孤立狀態">孤</span>`);
      } else if (p.side === "player" && ((isFort && !def.vehicle) || st.cmdCoverTurns > 0)) {
        div.insertAdjacentHTML("beforeend", `<span class="entrench-badge" title="掩體防護生效">盾</span>`);
      }
      cell.appendChild(div);
    }
  }

  /* Optional Fog of War visibility overlay */
  if (st.fogOfWar) {
    const vis = Array.from({ length: st.rows }, () => Array(st.cols).fill(false));
    for (const u of piecesOf(st, "player")) {
      const rad = ["fighter", "bomber", "destroyer", "partisan", "commando", "mtb"].includes(u.type) ? 5 : 3;
      for (let rr = Math.max(0, u.r - rad); rr <= Math.min(st.rows - 1, u.r + rad); rr++) {
        for (let cc = Math.max(0, u.c - rad); cc <= Math.min(st.cols - 1, u.c + rad); cc++) {
          if (Math.max(Math.abs(rr - u.r), Math.abs(cc - u.c)) <= rad) vis[rr][cc] = true;
        }
      }
    }
    for (let rr = 0; rr < st.rows; rr++) {
      for (let cc = 0; cc < st.cols; cc++) {
        const ce = cellEl(rr, cc);
        if (ce) ce.classList.toggle("fogged", !vis[rr][cc]);
      }
    }
  }

  renderEnemyIntentArrows();

  if (st.lastMove) {
    cellEl(st.lastMove.fr, st.lastMove.fc).classList.add("lastmove");
    cellEl(st.lastMove.tr, st.lastMove.tc).classList.add("lastmove");
  }
  for (const side of ["player", "ai"]) {
    if (inCheck(st, side)) {
      const k = findKing(st, side);
      if (k) cellEl(k.r, k.c).classList.add("incheck");
    }
  }
  if (activeHintMove && !st.over) {
    cellEl(activeHintMove.fr, activeHintMove.fc).classList.add("hint-from");
    cellEl(activeHintMove.tr, activeHintMove.tc).classList.add("hint-to");
  }
  if (selected) {
    cellEl(selected.r, selected.c).classList.add("sel");
    for (const mv of selMoves) {
      const el = cellEl(mv.tr, mv.tc);
      el.classList.add(mv.capture ? "legalcap" : "legal");
      if (mv.promote) el.classList.add("legalprom");
    }
  }
  if (st.tideTiles && st.tideTiles.length && st.playerTurns % 3 === 2) {
    for (const tt of st.tideTiles) {
      const ce = cellEl(tt.r, tt.c);
      if (ce) ce.classList.add("tide-warn");
    }
  }
  if (st.barrageMode) {
    for (const tgt of getBarrageTargets(st)) {
      const ce = cellEl(tgt.r, tgt.c);
      if (ce) ce.classList.add("barrage-target");
    }
  }
  if (st.swapMode && st.swapFirst) {
    const ce = cellEl(st.swapFirst.r, st.swapFirst.c);
    if (ce) ce.classList.add("swap-pick");
  }
}

function onBoardClick(e) {
  if (!st || st.over || busy || st.turn !== "player") return;
  const cell = e.target.closest(".cell");
  if (!cell) return;
  const r = +cell.dataset.r, c = +cell.dataset.c;
  updateReconBar(r, c);
  const p = st.board[r][c];
  if (p) updateSelectedUnitPanel(r, c);

  /* Stand-Off Artillery / Naval Barrage targeting */
  if (st.barrageMode) {
    if (getBarrageTargets(st).some(t => t.r === r && t.c === c)) {
      executeBarrage(r, c);
      return;
    }
    st.barrageMode = false;
    renderAll();
    return;
  }

  /* Pre-Battle Free Swap mode (Turn 0) */
  if (st.swapMode && st.playerTurns === 0 && st.preSwapsLeft > 0) {
    if (!p || p.side !== "player" || PIECE_DEFS[p.type].isKing) {
      st.swapFirst = null; renderPieces(); return;
    }
    if (!st.swapFirst) {
      st.swapFirst = { r, c }; playTacticalSfx("select"); renderPieces(); return;
    }
    if (st.swapFirst.r === r && st.swapFirst.c === c) {
      st.swapFirst = null; renderPieces(); return;
    }
    const p1 = st.board[st.swapFirst.r][st.swapFirst.c];
    const d1 = PIECE_DEFS[p1.type], d2 = PIECE_DEFS[p.type];
    const t1 = terrAt(st, st.swapFirst.r, st.swapFirst.c), t2 = terrAt(st, r, c);
    const ok1 = d1.domain === "air" || (d1.domain === "water" ? t2.water : canStand(d1, t2, p1.hero));
    const ok2 = d2.domain === "air" || (d2.domain === "water" ? t1.water : canStand(d2, t1, p.hero));
    if (ok1 && ok2) {
      const r1 = p1.r, c1 = p1.c;
      st.board[r1][c1] = p; p.r = r1; p.c = c1; p.startR = r1; p.startC = c1;
      st.board[r][c] = p1; p1.r = r; p1.c = c; p1.startR = r; p1.startC = c;
      st.preSwapsLeft--;
      st.swapFirst = null;
      if (st.preSwapsLeft <= 0) st.swapMode = false;
      playTacticalSfx("move", p1.type);
      logMsg(st, `戰前部署換位：${coordName(st, r1, c1)} ⇄ ${coordName(st, r, c)}（餘 ${st.preSwapsLeft} 次）`, "good");
      renderAll();
    } else {
      st.swapFirst = null;
      logMsg(st, "無法換位：單位無法駐守對方格位地形。", "cap");
      renderAll();
    }
    return;
  }

  if (selected) {
    const mv = selMoves.find(m => m.tr === r && m.tc === c);
    if (mv) { doPlayerMove(mv); return; }
  }
  if (p && p.side === "player") {
    const heavyTypes = ["tank", "td", "artillery", "katyusha", "fighter", "bomber", "battleship", "cruiser", "destroyer"];
    if (st.comboExtraPending && !heavyTypes.includes(p.type)) {
      logMsg(st, "協同追擊：請選擇重裝／火砲／海空主力單位發動追加攻擊！", "good");
      return;
    }
    playTacticalSfx("select");
    selected = { r, c };
    selMoves = allLegalMoves(st, "player").filter(m => m.fr === r && m.fc === c);
    renderPieces();
  } else {
    selected = null; selMoves = []; renderPieces();
  }
}

function doPlayerMove(mv) {
  selected = null; selMoves = [];
  if (mv.promote) { showPromoteChoice(mv); return; }
  finishPlayerMove(mv);
}

function showPromoteChoice(mv) {
  busy = true; renderTurn();
  const pFac = (typeof detectFactionKey === "function") ? detectFactionKey(st.battle.flagP, st.bid, "player") : null;
  const ov = document.createElement("div");
  ov.className = "promote-overlay";
  ov.innerHTML = `<div class="promote-box">
    <div class="promote-title">前線突破 · 部隊整編晉升</div>
    <div class="promote-sub">步兵抵達敵方底線，選擇整編後的精銳兵種</div>
    <div class="promote-opts">${mv.promote.map(t => `
      <button class="promote-opt" data-t="${t}">
        <span class="po-icon">${pieceIcon(t, "", pFac)}</span>
        <b>${PIECE_DEFS[t].name}</b>
        <small>${PIECE_DEFS[t].chess}</small>
      </button>`).join("")}</div>
  </div>`;
  document.body.appendChild(ov);
  ov.querySelectorAll(".promote-opt").forEach(btn => btn.onclick = () => {
    mv.promoteTo = btn.dataset.t;
    ov.remove();
    busy = false;
    finishPlayerMove(mv);
  });
}

function applyPreBattleDilemma(stObj, quiet) {
  const dl = (typeof window.BATTLE_DILEMMAS !== "undefined") ? window.BATTLE_DILEMMAS[stObj.bid] : null;
  if (!dl || stObj.swapped) return null;
  const opt = (stObj.dilemmaChoice === "b" ? dl.b : dl.a);
  if (!opt || !opt.effect) return null;
  const ef = opt.effect;
  if (ef.cp) stObj.cp = Math.min(100, (stObj.cp || 0) + ef.cp);
  if (ef.cover) stObj.cmdCoverTurns = Math.max(stObj.cmdCoverTurns || 0, ef.cover);
  if (ef.orders) stObj.cmdOrdersLeft = (stObj.cmdOrdersLeft || 0) + ef.orders;
  if (ef.spawn) {
    const sqPos = findSafeSpawnSquare(stObj, ef.spawn);
    if (sqPos) {
      stObj.board[sqPos.r][sqPos.c] = {
        type: ef.spawn, side: "player", r: sqPos.r, c: sqPos.c,
        startR: sqPos.r, startC: sqPos.c, hero: null, heroSkillUsed: false,
        vet: !ef.decoy, decoy: !!ef.decoy,
      };
    }
  }
  if (!quiet) logMsg(stObj, `戰前抉擇【${opt.titleZh}】：${opt.descZh}`, "good");
  return opt.id;
}
window.applyPreBattleDilemma = applyPreBattleDilemma;

function getBarrageCost(stObj) {
  const gm = (typeof window.getBattleGimmick === "function") ? window.getBattleGimmick(stObj.bid) : null;
  return (gm && gm.id === "artillery_barrage") ? 20 : 30;
}

function getBarrageTargets(stObj) {
  if (!stObj) return [];
  const shooters = new Set(["artillery", "mortar", "katyusha", "battleship"]);
  const seen = new Set();
  const out = [];
  for (const p of piecesOf(stObj, "player")) {
    if (!shooters.has(p.type)) continue;
    for (const mv of genPieceMoves(stObj, p.r, p.c)) {
      const tgt = stObj.board[mv.tr][mv.tc];
      if (!tgt || tgt.side !== "ai" || PIECE_DEFS[tgt.type].isKing) continue;
      const k = `${mv.tr},${mv.tc}`;
      if (!seen.has(k)) { seen.add(k); out.push({ r: mv.tr, c: mv.tc, type: tgt.type }); }
    }
  }
  return out;
}
window.getBarrageTargets = getBarrageTargets;

window.toggleBarrageMode = function() {
  if (!st || st.over || busy || st.turn !== "player") return;
  const cost = getBarrageCost(st);
  if ((st.cp || 0) < cost) return;
  st.barrageMode = !st.barrageMode;
  st.swapMode = false; st.swapFirst = null;
  selected = null; selMoves = [];
  playTacticalSfx("select");
  if (st.barrageMode && getBarrageTargets(st).length === 0) {
    st.barrageMode = false;
    logMsg(st, "目前砲兵／戰列艦射程內無可砲擊之非旗艦敵軍。", "cap");
  }
  renderAll();
};

window.toggleSwapMode = function() {
  if (!st || st.over || busy || st.turn !== "player" || st.playerTurns > 0 || st.preSwapsLeft <= 0) return;
  st.swapMode = !st.swapMode;
  st.swapFirst = null;
  st.barrageMode = false;
  selected = null; selMoves = [];
  playTacticalSfx("select");
  renderAll();
};

window.executeBarrage = function(tr, tc, quiet) {
  if (!st || st.over) return false;
  const cost = getBarrageCost(st);
  if ((st.cp || 0) < cost) return false;
  const tgt = st.board[tr] && st.board[tr][tc];
  if (!tgt || tgt.side !== "ai" || PIECE_DEFS[tgt.type].isKing) return false;
  st.cp -= cost;
  st.barrageMode = false;
  st.captured.ai.push(tgt.type);
  st.board[tr][tc] = null;
  if (!quiet) {
    playTacticalSfx("capture", "artillery");
    triggerImpactShake();
    if (typeof WeatherLayer !== "undefined") WeatherLayer.addBattleSmoke(tr, tc, currentSq);
    if (typeof WW2VFX !== "undefined") WW2VFX.playCapture($("vfx-canvas"), tr, tc, tr, tc, currentSq, "artillery");
    logMsg(st, `💥 原位砲擊！消耗 ${cost} CP 遠距精準摧毀 ${coordName(st, tr, tc)} 敵軍【${PIECE_DEFS[tgt.type].name}】！`, "good");
    st.turn = "ai";
    renderAll();
    const end1 = checkGameEnd(st);
    if (end1) { showResult(end1); return true; }
    busy = true; renderTurn();
    setTimeout(() => {
      try {
        const mv2 = aiChooseMove(st);
        if (mv2) {
          const aiDefSnap = st.board[mv2.tr][mv2.tc] ? { ...st.board[mv2.tr][mv2.tc] } : null;
          const aiAtkSnap = st.board[mv2.fr][mv2.fc] ? { ...st.board[mv2.fr][mv2.fc] } : null;
          applyMove(st, mv2);
          if (aiDefSnap) {
            st.cp = Math.min(100, (st.cp || 0) + 15);
            applyGimmickOnCapture(st, aiAtkSnap, aiDefSnap, mv2.tr, mv2.tc, false);
          }
        }
        st.playerTurns++;
        st.cp = Math.min(100, (st.cp || 0) + 12);
        if (st.cmdCoverTurns > 0) st.cmdCoverTurns--;
        if (st.aiCoverTurns > 0) st.aiCoverTurns--;
        triggerMidBattleTwist(st, false);
        handleAiTelegraphedSkill(st, false);
      } finally {
        st.turn = "player"; busy = false; renderAll();
        const end2 = checkGameEnd(st);
        if (end2) showResult(end2);
      }
    }, 420);
  }
  return true;
};

function handleAiTelegraphedSkill(stObj, quiet) {
  if (!window.heroSystemEnabled || stObj.aiSkillUsed || stObj.aiDiff === "recruit") return null;
  if (stObj.aiSkillTelegraphed) {
    const heroUnit = piecesOf(stObj, "ai").find(p => p.hero === stObj.aiSkillHeroId);
    stObj.aiSkillUsed = true;
    stObj.aiSkillTelegraphed = false;
    if (!heroUnit) {
      stObj.cp = Math.min(100, (stObj.cp || 0) + 25);
      if (!quiet) logMsg(stObj, "✓ 斬首成功！打斷敵將反擊絕技，額外獲得 +25 CP！", "good");
      return "interrupted";
    }
    stObj.aiCoverTurns = Math.max(stObj.aiCoverTurns || 0, 1);
    const k = findKing(stObj, "ai");
    if (k) {
      for (const [dr, dc] of DELTAS.king) {
        const nr = k.r + dr, nc = k.c + dc;
        if (!inBounds(stObj, nr, nc) || stObj.board[nr][nc]) continue;
        if (canStand(PIECE_DEFS.infantry, terrAt(stObj, nr, nc))) {
          stObj.board[nr][nc] = { type: "infantry", side: "ai", r: nr, c: nc, startR: nr, startC: nc, hero: null, heroSkillUsed: false, vet: false, decoy: false };
          break;
        }
      }
    }
    if (!quiet) {
      const hName = WW2_HEROES[stObj.aiSkillHeroId]?.short || "敵將";
      logMsg(stObj, `⚠ 敵將反擊！【${hName}】發動防禦掩護並緊急增援 1 隊步兵！`, "cap");
    }
    return "fired";
  }
  if (stObj.playerTurns >= 4) {
    const heroUnit = piecesOf(stObj, "ai").find(p => p.hero && WW2_HEROES[p.hero] && !PIECE_DEFS[p.type].isKing);
    if (heroUnit) {
      stObj.aiSkillTelegraphed = true;
      stObj.aiSkillHeroId = heroUnit.hero;
      if (!quiet) {
        const hName = WW2_HEROES[heroUnit.hero]?.short || "敵將";
        logMsg(stObj, `⚠ 電報預警：敵將【${hName}】(${coordName(stObj, heroUnit.r, heroUnit.c)}) 將於下回合發動反擊增援！`, "cap");
      }
      return "telegraphed";
    }
  }
  return null;
}
window.handleAiTelegraphedSkill = handleAiTelegraphedSkill;

function applyGimmickOnCapture(stObj, atkSnap, defSnap, tr, tc, quiet) {
  /* Interrupt telegraphed AI hero if player captures them! */
  if (defSnap && defSnap.side === "ai" && stObj.aiSkillTelegraphed && defSnap.hero === stObj.aiSkillHeroId) {
    stObj.aiSkillTelegraphed = false;
    stObj.aiSkillUsed = true;
    stObj.cp = Math.min(100, (stObj.cp || 0) + 25);
    if (!quiet) logMsg(stObj, "✓ 斬首成功！擊破敵將打斷反擊絕技（+25 CP）！", "good");
    return "ai_interrupt";
  }
  const gm = (typeof window.getBattleGimmick === "function") ? window.getBattleGimmick(stObj.bid) : null;
  if (!gm) return null;
  /* Decoy Bluff: enemy popped an inflatable decoy tank! */
  if (defSnap && defSnap.decoy && defSnap.side === "player" && atkSnap && atkSnap.side === "ai") {
    stObj.cp = Math.min(100, (stObj.cp || 0) + 25);
    stObj.cmdCoverTurns = Math.max(stObj.cmdCoverTurns || 0, 1);
    if (!quiet) logMsg(stObj, "🎈 欺敵成功！敵軍擊破了充氣假目標，白白露出破綻！（我軍 +25 CP 與 1 回合掩護）", "good");
    return "decoy_pop";
  }
  if (!atkSnap || atkSnap.side !== "player") return null;
  const mover = stObj.board[tr] && stObj.board[tr][tc];
  const tCode = terrCode(stObj, tr, tc);
  if (gm.id === "supply_cut" && defSnap && (isFlanked(stObj, defSnap) || isEncircled(stObj, defSnap))) {
    stObj.cp = Math.min(100, (stObj.cp || 0) + 30);
    if (mover) mover.vet = true;
    if (!quiet) logMsg(stObj, "⛓ 斷補合圍！殲滅孤立敵軍額外獲 +30 CP 並晉升王牌！", "good");
    return "supply_cut";
  }
  if (gm.id === "air_superiority" && (atkSnap.type === "fighter" || atkSnap.type === "bomber")) {
    stObj.cp = Math.min(100, (stObj.cp || 0) + 15);
    if (mover) mover.vet = true;
    if (!quiet) logMsg(stObj, "✈ 制空權連擊！空戰擊殺額外獲 +15 CP！", "good");
    return "air_superiority";
  }
  if (gm.id === "fortress_siege" && (tCode === "B" || tCode === "H" || tCode === "t")) {
    stObj.cp = Math.min(100, (stObj.cp || 0) + 20);
    if (!quiet) logMsg(stObj, "🏰 要塞攻堅！拔除陣地守軍額外獲 +20 CP！", "good");
    return "fortress_siege";
  }
  if (gm.id === "artillery_barrage" && ["artillery", "mortar", "katyusha", "battleship"].includes(atkSnap.type)) {
    stObj.cp = Math.min(100, (stObj.cp || 0) + 15);
    if (!quiet) logMsg(stObj, "💥 砲火急襲！遠程火力擊毀額外獲 +15 CP！", "good");
    return "artillery_barrage";
  }
  if (gm.id === "night_raid") {
    stObj.cp = Math.min(100, (stObj.cp || 0) + 15);
    if (!quiet) logMsg(stObj, "🔦 夜戰奇襲！暗夜殲敵額外獲 +15 CP！", "good");
    return "night_raid";
  }
  return null;
}
window.applyGimmickOnCapture = applyGimmickOnCapture;

function triggerMidBattleTwist(stObj, quiet) {
  const gm = (typeof window.getBattleGimmick === "function") ? window.getBattleGimmick(stObj.bid) : null;
  if (gm && gm.id === "tidal_ice" && stObj.playerTurns > 0 && stObj.playerTurns % 3 === 0) {
    stObj.cp = Math.min(100, (stObj.cp || 0) + 15);
    if (stObj.tideTiles && stObj.tideTiles.length) {
      stObj.tideFlooded = !stObj.tideFlooded;
      const rowsArr = stObj.battle.terrain.map(row => row.split(""));
      let changed = false;
      for (const tt of stObj.tideTiles) {
        if (!stObj.board[tt.r][tt.c]) {
          rowsArr[tt.r][tt.c] = stObj.tideFlooded ? "~" : tt.orig;
          changed = true;
        }
      }
      if (changed) {
        stObj.battle.terrain = rowsArr.map(r => r.join(""));
        if (!quiet && typeof MapRenderer !== "undefined" && $("terrain-canvas")) {
          MapRenderer.renderTerrain($("terrain-canvas"), stObj.battle, currentSq);
        }
      }
    }
    if (!quiet) logMsg(stObj, `🌊 潮汐／冰層劇變：部分濱水／冰面地形已${stObj.tideFlooded ? "漲潮淹沒" : "退潮結冰"}（我軍 +15 CP）！`, "good");
  }
  const tw = (typeof window.BATTLE_TWISTS !== "undefined") ? window.BATTLE_TWISTS[stObj.bid] : null;
  if (tw && !stObj.twistFired && stObj.playerTurns === tw.turn) {
    stObj.twistFired = true;
    if (tw.type === "spawn_player" && tw.unit) {
      const sqPos = findSafeSpawnSquare(stObj, tw.unit);
      if (sqPos) {
        stObj.board[sqPos.r][sqPos.c] = {
          type: tw.unit, side: "player", r: sqPos.r, c: sqPos.c,
          startR: sqPos.r, startC: sqPos.c, hero: null, heroSkillUsed: false, vet: true, decoy: false,
        };
      }
    } else if (tw.type === "cp_and_cover") {
      if (tw.cp) stObj.cp = Math.min(100, (stObj.cp || 0) + tw.cp);
      if (tw.cover) stObj.cmdCoverTurns = Math.max(stObj.cmdCoverTurns || 0, tw.cover);
    }
    if (!quiet) {
      playTacticalSfx("telegraph");
      logMsg(stObj, tw.zh, "good");
    }
    return tw.type;
  }
  if (!tw && stObj.playerTurns === 3 && !stObj.telegraphFired) {
    stObj.telegraphFired = true;
    stObj.cmdCoverTurns = Math.max(stObj.cmdCoverTurns, 1);
    if (!quiet) {
      playTacticalSfx("telegraph");
      logMsg(stObj, "電報急訊：最高統帥部截獲敵軍電文，我軍本回合獲得遠程防彈掩護！", "good");
    }
    return "telegraph";
  }
  return null;
}
window.triggerMidBattleTwist = triggerMidBattleTwist;

function triggerImpactShake() {
  const b = $("board-with-labels");
  if (!b) return;
  b.classList.remove("impact-shake");
  void b.offsetWidth;
  b.classList.add("impact-shake");
}

function finishPlayerMove(mv) {
  /* Push undo snapshot */
  moveHistoryStack.push({
    turn: st.turn, playerTurns: st.playerTurns, evac: st.evac, holdCount: st.holdCount,
    lastMove: st.lastMove ? { ...st.lastMove } : null,
    cmdOrdersLeft: st.cmdOrdersLeft, cmdCoverTurns: st.cmdCoverTurns,
    captured: JSON.parse(JSON.stringify(st.captured)),
    pieces: piecesOf(st).map(p => ({ ...p })),
  });
  if (moveHistoryStack.length > 15) moveHistoryStack.shift();

  activeHintMove = null;
  const defenderSnap = st.board[mv.tr][mv.tc] ? { ...st.board[mv.tr][mv.tc] } : null;
  const attackerSnap = st.board[mv.fr][mv.fc] ? { ...st.board[mv.fr][mv.fc] } : null;
  const isCap = !!defenderSnap;
  const attackerType = attackerSnap ? attackerSnap.type : "infantry";
  const isWater = terrAt(st, mv.tr, mv.tc)?.water;
  applyMove(st, mv);

  if (isCap) {
    st.cp = Math.min(100, (st.cp || 0) + 20);
    applyGimmickOnCapture(st, attackerSnap, defenderSnap, mv.tr, mv.tc, false);
    playTacticalSfx("capture", attackerType);
    triggerImpactShake();
    if (typeof ClashCutin !== "undefined") ClashCutin.show(attackerSnap, defenderSnap, st);
    if (typeof WeatherLayer !== "undefined") WeatherLayer.addBattleSmoke(mv.tr, mv.tc, currentSq);
    if (typeof WW2VFX !== "undefined") {
      WW2VFX.playCapture($("vfx-canvas"), mv.fr, mv.fc, mv.tr, mv.tc, currentSq, attackerType);
    } else {
      MapRenderer.spawnCombatEffect($("vfx-canvas"), st, currentSq, mv.tr, mv.tc, isWater, activeHintMove);
    }
    const mover = st.board[mv.tr][mv.tc];
    if (mover && mover.side === "player" && !mover.vet) {
      mover.vet = true;
      const uName = (typeof getFactionUnitName === "function") ? getFactionUnitName(mover.type, st.playerFaction) : PIECE_DEFS[mover.type].name;
      logMsg(st, `★ 戰功授星：我軍【${uName}】晉升為王牌老兵！`, "good");
    }
  } else {
    playTacticalSfx("move", attackerType);
  }

  /* Combined Arms Combo: infantry/engineer/commando/partisan grants 1 heavy-unit follow-up move! */
  const scoutTypes = ["infantry", "engineer", "commando", "partisan"];
  const heavyTypes = ["tank", "td", "artillery", "katyusha", "fighter", "bomber", "battleship", "cruiser", "destroyer"];
  if (st.comboArmed && scoutTypes.includes(attackerType) && !st.comboExtraPending) {
    const hasHeavyMove = allLegalMoves(st, "player").some(m => st.board[m.fr][m.fc] && heavyTypes.includes(st.board[m.fr][m.fc].type));
    if (hasHeavyMove) {
      st.comboArmed = false;
      st.comboExtraPending = true;
      st.turn = "player";
      logMsg(st, "★ 協同追擊觸發！立即再指揮 1 支重裝／火砲／海空主力發動追加行動！", "good");
      renderAll();
      const endCombo = checkGameEnd(st);
      if (endCombo) showResult(endCombo);
      return;
    }
  }
  st.comboExtraPending = false;
  st.swapMode = false; st.swapFirst = null; st.barrageMode = false;
  st.turn = "ai";
  renderAll();
  const end1 = checkGameEnd(st);
  if (end1) { showResult(end1); return; }

  busy = true; renderTurn();
  setTimeout(() => {
    try {
      const mv2 = aiChooseMove(st);
      if (mv2) {
        const aiDefSnap = st.board[mv2.tr][mv2.tc] ? { ...st.board[mv2.tr][mv2.tc] } : null;
        const aiAtkSnap = st.board[mv2.fr][mv2.fc] ? { ...st.board[mv2.fr][mv2.fc] } : null;
        const aiCap = !!aiDefSnap;
        const aiType = aiAtkSnap ? aiAtkSnap.type : "infantry";
        const aiWater = terrAt(st, mv2.tr, mv2.tc)?.water;
        applyMove(st, mv2);
        if (aiCap) {
          st.cp = Math.min(100, (st.cp || 0) + 15);
          applyGimmickOnCapture(st, aiAtkSnap, aiDefSnap, mv2.tr, mv2.tc, false);
          playTacticalSfx("capture", aiType);
          triggerImpactShake();
          if (typeof ClashCutin !== "undefined") ClashCutin.show(aiAtkSnap, aiDefSnap, st);
          if (typeof WeatherLayer !== "undefined") WeatherLayer.addBattleSmoke(mv2.tr, mv2.tc, currentSq);
          if (typeof WW2VFX !== "undefined") {
            WW2VFX.playCapture($("vfx-canvas"), mv2.fr, mv2.fc, mv2.tr, mv2.tc, currentSq, aiType);
          } else {
            MapRenderer.spawnCombatEffect($("vfx-canvas"), st, currentSq, mv2.tr, mv2.tc, aiWater, null);
          }
        } else {
          playTacticalSfx("move", aiType);
        }
      }
      st.playerTurns++;
      st.cp = Math.min(100, (st.cp || 0) + 12);
      if (st.cmdCoverTurns > 0) st.cmdCoverTurns--;
      if (st.aiCoverTurns > 0) st.aiCoverTurns--;
      triggerMidBattleTwist(st, false);
      handleAiTelegraphedSkill(st, false);
    } catch (err) {
      console.error("AI turn error:", err);
    } finally {
      st.turn = "player";
      busy = false;
      renderAll();
      saveBattleSlot("auto", true);
      const end2 = checkGameEnd(st);
      if (end2) showResult(end2);
    }
  }, 460);
}

/* ==========================================================================
 * 8. Commander Orders, Hero Skills, Tactical Tools & Side Panels
 * ========================================================================== */
function findSafeSpawnSquare(stObj, unitType) {
  const def = PIECE_DEFS[unitType];
  const k = findKing(stObj, "player");
  const cr = k ? k.r : Math.floor(stObj.rows / 2), cc = k ? k.c : Math.floor(stObj.cols / 2);
  const cands = [];
  for (let r = 0; r < stObj.rows; r++)
    for (let c = 0; c < stObj.cols; c++) {
      if (stObj.board[r][c]) continue;
      const ter = terrAt(stObj, r, c);
      if (def.domain === "water" ? (!ter || !ter.water) : !canStand(def, ter)) continue;
      cands.push({ r, c, dist: Math.abs(r - cr) + Math.abs(c - cc) });
    }
  cands.sort((a, b) => a.dist - b.dist);
  return cands[0] || null;
}

window.triggerCommanderOrder = function() {
  if (!st || st.over || busy || st.turn !== "player" || st.cmdOrdersLeft <= 0) return;
  const natKey = getBattleNationKey(st.bid);
  const doc = NATION_DOCTRINES[natKey] || NATION_DOCTRINES.allies;
  st.cmdOrdersLeft--;
  st.cmdCoverTurns = 2;
  activeHintMove = null;
  playTacticalSfx("order");

  let cleared = 0;
  if (natKey === "us") {
    const rows = st.battle.terrain.map(r => r.split(""));
    for (let r = 0; r < st.rows && cleared < 2; r++)
      for (let c = 0; c < st.cols && cleared < 2; c++)
        if (rows[r][c] === "x") { rows[r][c] = "."; cleared++; }
    if (cleared) {
      st.battle.terrain = rows.map(r => r.join(""));
      MapRenderer.renderTerrain($("terrain-canvas"), st.battle, currentSq);
    }
  }
  let rType = doc.reinfType || "engineer";
  let sqPos = findSafeSpawnSquare(st, rType);
  if (!sqPos) { rType = "mtb"; sqPos = findSafeSpawnSquare(st, rType); }
  let msg = "";
  if (sqPos) {
    st.board[sqPos.r][sqPos.c] = { type: rType, side: "player", r: sqPos.r, c: sqPos.c, startR: sqPos.r, startC: sqPos.c, vet: true };
    msg = `，於 ${coordName(st, sqPos.r, sqPos.c)} 部署王牌【${PIECE_DEFS[rType].name}】`;
  }
  logMsg(st, `發動指揮官指令【${doc.orderName}】：全軍獲 2 回合遠程掩護${msg}${cleared ? `（清除 ${cleared} 處雷區）` : ""}！`, "good");
  renderAll();
};

window.triggerHeroSkill = function(heroId) {
  if (!window.heroSystemEnabled || !st || st.over || busy || st.turn !== "player") return;
  const hp = piecesOf(st, "player").find(p => p.hero === heroId && !p.heroSkillUsed);
  const h = WW2_HEROES[heroId];
  if (!hp || !h) return;
  hp.heroSkillUsed = true;
  hp.vet = true;
  playTacticalSfx("order");

  const aiUnits = piecesOf(st, "ai").filter(ep => !PIECE_DEFS[ep.type].isKing)
    .map(ep => ({ ep, d: Math.max(Math.abs(ep.r - hp.r), Math.abs(ep.c - hp.c)), val: PIECE_DEFS[ep.type].value }))
    .sort((a, b) => a.d - b.d || b.val - a.val);

  let eff = "";
  if (h.skillType === "fire_aoe" || h.skillType === "slay_adj") {
    const maxD = h.skillType === "fire_aoe" ? 3 : 2;
    const hit = aiUnits.find(x => x.d <= maxD);
    st.cmdCoverTurns = Math.max(st.cmdCoverTurns, 2);
    if (hit) {
      const v = hit.ep;
      st.captured.player.push(v.type);
      st.board[v.r][v.c] = null;
      playTacticalSfx("capture");
      triggerImpactShake();
      MapRenderer.spawnCombatEffect($("vfx-canvas"), st, currentSq, v.r, v.c, terrAt(st, v.r, v.c)?.water, null);
      eff = `摧毀 ${coordName(st, v.r, v.c)} 敵軍【${PIECE_DEFS[v.type].name}】！`;
    } else {
      st.cmdOrdersLeft++;
      eff = "實施火力壓制，全軍獲 2 回合掩護並補充 1 次指揮官指令！";
    }
  } else if (h.skillType === "summon") {
    let sqPos = findSafeSpawnSquare(st, "commando");
    let rt = "commando";
    if (!sqPos) { rt = "mtb"; sqPos = findSafeSpawnSquare(st, rt); }
    if (sqPos) {
      st.board[sqPos.r][sqPos.c] = { type: rt, side: "player", r: sqPos.r, c: sqPos.c, startR: sqPos.r, startC: sqPos.c, vet: true };
      eff = `於 ${coordName(st, sqPos.r, sqPos.c)} 緊急增援王牌【${PIECE_DEFS[rt].name}】！`;
    } else { st.cmdCoverTurns = Math.max(st.cmdCoverTurns, 2); eff = "全軍獲 2 回合掩護！"; }
  } else if (h.skillType === "promote_all") {
    let cnt = 0;
    for (const fp of piecesOf(st, "player")) if (!fp.vet && cnt < 4) { fp.vet = true; cnt++; }
    st.cmdOrdersLeft++;
    eff = `我軍 ${cnt} 支單位晉升王牌老兵，並補充 1 次指揮官指令！`;
  } else if (h.skillType === "clear_trap") {
    const rows = st.battle.terrain.map(r => r.split(""));
    let cl = 0;
    for (let r = 0; r < st.rows && cl < 3; r++)
      for (let c = 0; c < st.cols && cl < 3; c++)
        if (rows[r][c] === "x") { rows[r][c] = "."; cl++; }
    if (cl) { st.battle.terrain = rows.map(r => r.join("")); MapRenderer.renderTerrain($("terrain-canvas"), st.battle, currentSq); }
    st.cmdCoverTurns = Math.max(st.cmdCoverTurns, 3);
    eff = `爆破清除 ${cl} 處雷區，全軍獲 3 回合掩護！`;
  } else {
    st.cmdCoverTurns = Math.max(st.cmdCoverTurns, 3);
    for (const fp of piecesOf(st, "player")) if (Math.abs(fp.r - hp.r) <= 2 && Math.abs(fp.c - hp.c) <= 2) fp.vet = true;
    eff = "周圍友軍晉升王牌，全軍獲 3 回合鋼鐵掩護！";
  }

  logMsg(st, `名將絕技【${h.name}】發動${h.skillName}：${eff}`, "good");
  const end = checkGameEnd(st);
  if (end) { showResult(end); return; }
  renderAll();
};

window.undoLastTurn = function() {
  if (!st || busy || !moveHistoryStack.length) return;
  const snap = moveHistoryStack.pop();
  st.turn = snap.turn; st.playerTurns = snap.playerTurns; st.evac = snap.evac; st.holdCount = snap.holdCount;
  st.lastMove = snap.lastMove; st.over = null; st.cmdOrdersLeft = snap.cmdOrdersLeft; st.cmdCoverTurns = snap.cmdCoverTurns;
  st.captured = JSON.parse(JSON.stringify(snap.captured));
  st.board = Array.from({ length: st.rows }, () => Array(st.cols).fill(null));
  for (const p of snap.pieces) st.board[p.r][p.c] = { ...p };
  selected = null; selMoves = []; activeHintMove = null;
  playTacticalSfx("select");
  logMsg(st, `戰術回溯：退回第 ${st.playerTurns} 回合。`, "good");
  renderAll();
};

window.toggleThreatOverlay = function() { showThreatMap = !showThreatMap; playTacticalSfx("select"); renderAll(); };

window.requestTacticalHint = function() {
  if (!st || st.over || busy || st.turn !== "player") return;
  const moves = allLegalMoves(st, "player");
  if (!moves.length) return;
  playTacticalSfx("telegraph");
  let bestMv = moves[0], bestSc = -Infinity;
  for (const mv of orderMoves(st, moves)) {
    const info = applyMove(st, mv, true);
    st.turn = "ai";
    const sc = -search(st, 1, -Infinity, Infinity);
    st.turn = "player";
    undoMove(st, mv, info);
    if (sc > bestSc) { bestSc = sc; bestMv = mv; }
  }
  activeHintMove = bestMv;
  selected = { r: bestMv.fr, c: bestMv.fc };
  selMoves = moves.filter(m => m.fr === bestMv.fr && m.fc === bestMv.fc);
  logMsg(st, `參謀建議：${coordName(st, bestMv.fr, bestMv.fc)} → ${coordName(st, bestMv.tr, bestMv.tc)}${bestMv.capture ? "（殲敵）" : ""}`, "good");
  renderAll();
};

function renderTacticalUI() {
  if (!st) return;
  const doc = NATION_DOCTRINES[getBattleNationKey(st.bid)] || NATION_DOCTRINES.allies;
  const ld = LOADOUT_DEFS[st.loadout || "defense"] || LOADOUT_DEFS.defense;
  const wBar = $("weather-telegraph-bar");
  if (wBar) {
    const gm = (typeof window.getBattleGimmick === "function") ? window.getBattleGimmick(st.bid) : null;
    const gmBadge = gm ? `<span class="gimmick-pill" title="${gm.descZh} / ${gm.descEn}">${gm.icon} ${gm.nameZh} · ${gm.nameEn}</span>` : "";
    const aiAlert = st.aiSkillTelegraphed ? `<span class="ai-skill-alert">⚠ 敵將反擊預警：${WW2_HEROES[st.aiSkillHeroId]?.short || "敵將"}</span>` : "";
    const coverText = st.cmdCoverTurns > 0
      ? `<b>戰術掩護生效（餘 ${st.cmdCoverTurns} 回合）</b>`
      : `碉堡／要塞／戰壕提供遠程防彈掩護`;
    wBar.innerHTML = `<span>${gmBadge}${coverText}${aiAlert}</span><span style="color:var(--accent-bright)">${doc.badge} · ${ld.title}</span>`;
  }
  const body = $("cmd-console-body");
  if (!body) return;
  const canOrder = st.turn === "player" && !busy && !st.over && st.cmdOrdersLeft > 0;
  let heroHtml = "";
  if (window.heroSystemEnabled) {
    const alive = piecesOf(st, "player").filter(p => p.hero && WW2_HEROES[p.hero]);
    if (alive.length) {
      heroHtml = `<div class="hero-skill-bar">
        <div style="font-size:11px;color:var(--accent-bright);font-weight:700">在場將領主動絕技：</div>
        ${alive.map(p => {
          const h = WW2_HEROES[p.hero];
          const ok = st.turn === "player" && !busy && !st.over && !p.heroSkillUsed;
          const pUrl = (typeof getHeroPortraitUrl === "function") ? getHeroPortraitUrl(h.id) : "";
          const thumb = pUrl ? `<span class="skill-hero-thumb"><img src="${pUrl}" alt="${h.short}" referrerpolicy="no-referrer" onerror="this.parentElement.style.display='none'"/></span>` : "";
          return `<button class="hero-skill-btn" onclick="triggerHeroSkill('${h.id}')" ${ok ? "" : "disabled"} title="${h.skillDesc}">
            <span style="display:flex;align-items:center;min-width:0">${thumb}<span><b>${h.short}</b> · ${h.skillName} (${coordName(st, p.r, p.c)})</span></span>
            <span style="flex-shrink:0;margin-left:6px">${p.heroSkillUsed ? "已施展" : "發動"}</span>
          </button>`;
        }).join("")}
      </div>`;
    }
  }
  const cpVal = Math.min(100, Math.max(0, st.cp || 0));
  const myTurn = st.turn === "player" && !busy && !st.over;
  const bCost = getBarrageCost(st);
  const canSwap = myTurn && st.playerTurns === 0 && st.preSwapsLeft > 0;
  body.innerHTML = `
    <div class="cp-gauge-box">
      <div class="cp-gauge-head"><span>戰意指揮點數 (CP)</span><b>${cpVal} / 100</b></div>
      <div class="cp-gauge-bar"><div class="cp-gauge-fill" style="width:${cpVal}%"></div></div>
      <div class="cp-actions-row">
        <button class="cp-btn" onclick="spendCP('cover')" ${myTurn && cpVal >= 30 ? "" : "disabled"} title="花費 30 CP：全軍獲得 2 回合遠程防彈掩護">30CP 掩體</button>
        <button class="cp-btn" onclick="spendCP('recharge')" ${myTurn && cpVal >= 45 ? "" : "disabled"} title="花費 45 CP：重整全場將領主動絕技">45CP 充能</button>
        <button class="cp-btn" onclick="spendCP('order')" ${myTurn && cpVal >= 65 ? "" : "disabled"} title="花費 65 CP：補發 1 次統帥部作戰指令">65CP 指令</button>
      </div>
      <div class="cp-actions-row" style="margin-top:4px;grid-template-columns:1fr 1fr 1fr">
        <button class="cp-btn ${st.barrageMode ? "active" : ""}" onclick="toggleBarrageMode()" ${myTurn && cpVal >= bCost ? "" : "disabled"} title="花費 ${bCost} CP：重砲／戰列艦原位摧毀射程內 1 敵軍">${bCost}CP 砲擊</button>
        <button class="cp-btn ${st.comboArmed || st.comboExtraPending ? "active" : ""}" onclick="spendCP('combo')" ${myTurn && cpVal >= 40 && !st.comboArmed && !st.comboExtraPending ? "" : "disabled"} title="花費 40 CP：先動步／工／突，緊接追加 1 次重裝／海空行動">40CP 協同</button>
        <button class="cp-btn ${st.swapMode ? "active" : ""}" onclick="toggleSwapMode()" ${canSwap ? "" : "disabled"} title="第 0 回合開戰前可免費互換 2 次己方單位位置">換位(${st.preSwapsLeft})</button>
      </div>
    </div>
    <button class="cmd-order-btn" onclick="triggerCommanderOrder()" ${canOrder ? "" : "disabled"} title="${doc.orderDesc}">
      <span>${doc.orderName}</span>
      <span style="font-family:var(--font-mono);font-size:11px">餘 ${st.cmdOrdersLeft} 次</span>
    </button>
    ${heroHtml}
    <div class="tactical-tools-row" style="grid-template-columns:repeat(4,1fr)">
      <button class="tac-tool-btn" onclick="undoLastTurn()" ${!busy && moveHistoryStack.length ? "" : "disabled"}>悔棋(${moveHistoryStack.length})</button>
      <button class="tac-tool-btn ${showThreatMap ? "active" : ""}" onclick="toggleThreatOverlay()">威脅網</button>
      <button class="tac-tool-btn ${showEnemyIntent ? "active" : ""}" onclick="toggleEnemyIntent()">敵意圖</button>
      <button class="tac-tool-btn" onclick="requestTacticalHint()" ${myTurn ? "" : "disabled"}>參謀</button>
    </div>`;
}

window.spendCP = function(kind) {
  if (!st || st.over || busy || st.turn !== "player") return;
  if (kind === "cover" && (st.cp || 0) >= 30) {
    st.cp -= 30;
    st.cmdCoverTurns = Math.max(st.cmdCoverTurns || 0, 2);
    playTacticalSfx("order");
    logMsg(st, "戰意消耗 30 CP：緊急構築野戰工事，全軍獲得 2 回合遠程防彈掩護！", "good");
    renderAll();
  } else if (kind === "recharge" && (st.cp || 0) >= 45) {
    st.cp -= 45;
    for (const p of piecesOf(st, "player")) if (p.hero) p.heroSkillUsed = false;
    playTacticalSfx("order");
    logMsg(st, "戰意消耗 45 CP：前線士氣沸騰，所有存活將領主動絕技已重新充能！", "good");
    renderAll();
  } else if (kind === "order" && (st.cp || 0) >= 65) {
    st.cp -= 65;
    st.cmdOrdersLeft = (st.cmdOrdersLeft || 0) + 1;
    playTacticalSfx("order");
    logMsg(st, "戰意消耗 65 CP：最高統帥部批准增援，獲得額外 1 次陣營作戰指令！", "good");
    renderAll();
  } else if (kind === "combo" && (st.cp || 0) >= 40 && !st.comboArmed && !st.comboExtraPending) {
    st.cp -= 40;
    st.comboArmed = true;
    playTacticalSfx("order");
    logMsg(st, "戰意消耗 40 CP：啟動【協同追擊】！先移動步兵／工兵／突擊隊後，即可立即追加 1 次重裝／海空行動！", "good");
    renderAll();
  }
};

function renderEnemyIntentArrows() {
  const canvas = $("intent-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!showEnemyIntent || !st || st.over) return;

  /* Find top 2 highest-value enemy capture threats (Into the Breach style) */
  const aiMoves = allLegalMoves(st, "ai").filter(m => m.capture);
  aiMoves.sort((a, b) => {
    const va = PIECE_DEFS[st.board[a.tr][a.tc]?.type]?.value || 0;
    const vb = PIECE_DEFS[st.board[b.tr][b.tc]?.type]?.value || 0;
    return vb - va;
  });
  const top = aiMoves.slice(0, 2);
  ctx.save();
  for (const mv of top) {
    const x1 = (mv.fc + 0.5) * currentSq, y1 = (mv.fr + 0.5) * currentSq;
    const x2 = (mv.tc + 0.5) * currentSq, y2 = (mv.tr + 0.5) * currentSq;
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = "rgba(245, 78, 66, 0.88)";
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255, 94, 78, 0.95)";
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 12 * Math.cos(a - 0.42), y2 - 12 * Math.sin(a - 0.42));
    ctx.lineTo(x2 - 12 * Math.cos(a + 0.42), y2 - 12 * Math.sin(a + 0.42));
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

window.toggleEnemyIntent = function() {
  showEnemyIntent = !showEnemyIntent;
  playTacticalSfx("select");
  renderTacticalUI();
  renderEnemyIntentArrows();
};

function updateSelectedUnitPanel(r, c) {
  const box = $("sel-box"), badge = $("sel-coord-badge");
  if (!box || !st) return;
  if (r == null || c == null) {
    if (selected) { r = selected.r; c = selected.c; }
    else if (lastInspectedSquare) { r = lastInspectedSquare.r; c = lastInspectedSquare.c; }
  }
  if (r == null || c == null || !inBounds(st, r, c) || !st.board[r][c]) {
    if (badge) badge.textContent = "點擊單位";
    box.innerHTML = `<span style="color:var(--dim)">點擊棋盤上任一單位檢視兵種戰力、地形適性與領軍歷史將領檔案。</span>`;
    return;
  }
  lastInspectedSquare = { r, c };
  const p = st.board[r][c], def = PIECE_DEFS[p.type], ter = terrAt(st, r, c);
  if (badge) badge.textContent = `${coordName(st, r, c)} · ${ter.name}`;
  const fKey = p.side === "player" ? (st.playerFaction || "us") : (st.aiFaction || "germany");
  const histName = (typeof getFactionUnitName === "function") ? getFactionUnitName(p.type, fKey) : def.name;
  const unitPhotoHtml = (typeof renderUnitPhotoHTML === "function") ? renderUnitPhotoHTML(p.type, fKey, 76) : "";
  const h = (window.heroSystemEnabled && p.hero) ? WW2_HEROES[p.hero] : null;
  const heroPort = (h && typeof renderHeroPortraitHTML === "function") ? renderHeroPortraitHTML(h, 54) : "";
  box.innerHTML = (h ? `
    <div class="hero-roster-card ${p.side === "ai" ? "ai-hero-card" : ""}" style="margin-bottom:7px">
      <div class="hero-card-flex">
        ${heroPort}
        <div class="hero-card-body">
          <div style="display:flex;justify-content:space-between;gap:4px;flex-wrap:wrap"><b style="color:${p.side === "ai" ? "#f09a92" : "var(--accent-bright)"}">${h.name}</b><span style="font-size:10.5px;color:var(--dim)">${h.rank}</span></div>
          <div style="font-size:11px;color:var(--good);margin-top:2px">機動：${h.moveDesc}</div>
          <div style="font-size:11px;color:#e8b36b">絕技${h.skillName}：${h.skillDesc}</div>
          <div style="font-size:10.5px;color:var(--dim);margin-top:3px;font-style:italic">${h.quote}</div>
        </div>
      </div>
    </div>` : "") + unitPhotoHtml + `
    <div style="font-size:12.5px"><b>${histName}</b> <span style="font-size:11px;color:var(--accent)">[${def.name}]</span>（${p.side === "player" ? "我軍" : "敵軍"}${p.vet ? " · ★王牌" : ""}）· ${def.chess}</div>
    <div style="font-size:11.5px;color:var(--dim);margin-top:3px;line-height:1.45">${def.desc}</div>`;
}
window.updateSelectedUnitPanel = updateSelectedUnitPanel;

function renderTurn() {
  const ti = $("turn-indicator"), th = $("thinking");
  if (st.over) { ti.textContent = "戰役結束"; ti.className = ""; th.classList.add("hidden"); return; }
  if (busy) { ti.textContent = ""; th.classList.remove("hidden"); }
  else {
    th.classList.add("hidden");
    const chk = inCheck(st, "player");
    ti.textContent = chk ? "警報：司令部正遭受直接攻擊！" : "▶ 我軍回合 — 請下達作戰移動指令";
    ti.className = chk ? "foe" : "you";
    if (!st._crisisMusicTriggered && typeof WW2Audio !== "undefined" && typeof WW2Audio.setBattleMusic === "function") {
      const late = st.battle.turnLimit && st.playerTurns >= Math.ceil(st.battle.turnLimit * 0.72);
      if (chk || late) {
        st._crisisMusicTriggered = true;
        WW2Audio.setBattleMusic(st.playerFaction, st.battle, "crisis");
      }
    }
  }
}

function renderBanners() {
  const pFac = (typeof detectFactionKey === "function") ? detectFactionKey(st.battle.flagP, st.bid, "player") : null;
  const aFac = (typeof detectFactionKey === "function") ? detectFactionKey(st.battle.flagA, st.bid, "ai") : null;
  const lost = side => st.captured[side].map(t => pieceIcon(t, "", side === "player" ? pFac : aFac)).join("");
  $("ai-banner").innerHTML = `<span>${st.battle.flagA} <b>${st.battle.aiSide}</b>（${AI_LEVELS[st.aiDiff].name}）</span><span class="lost">${lost("ai")}</span>`;
  $("player-banner").innerHTML = `<span>${st.battle.flagP} <b>${st.battle.playerSide}</b>（我方）</span><span class="lost">${lost("player")}</span>`;
}

function renderObjectives() {
  $("obj-text").textContent = st.battle.objectiveText;
  const b = st.battle;
  let html = "";
  if (b.turnLimit) {
    const survive = b.kind === "survive";
    html += `<div class="pg-row"><span>${survive ? "堅守回合" : "回合進度"}</span><b class="acc">${Math.min(st.playerTurns, b.turnLimit)} / ${b.turnLimit}</b></div>`;
  }
  const z = b.zones || {};
  if (z.evacRow != null) html += `<div class="pg-row"><span>${z.evacLabel || "已登船撤離"}</span><b class="good">${st.evac} / ${z.evacNeed}</b></div>`;
  if (z.flags) {
    html += zoneChips(z.flags, "據點");
    if (z.holdNeed) html += `<div class="pg-row"><span>連續固守</span><b class="acc">${st.holdCount} / ${z.holdNeed}</b></div>`;
  }
  if (z.bunkers) html += zoneChips(z.bunkers, "碉堡");
  for (const t of (b.track || [])) {
    const n = piecesOf(st, t.side).filter(p => t.types.includes(p.type)).length;
    html += `<div class="pg-row"><span>${t.label}</span><b class="${t.zeroGood && n === 0 ? "good" : ""}">${n} / ${t.total}</b></div>`;
  }
  $("obj-progress").innerHTML = html;
}

function zoneChips(zones, label) {
  const chips = zones.map(([r, c], i) => {
    const p = st.board[r][c];
    const cls = !p ? "n" : (p.side === "player" ? "p" : "a");
    return `<span class="zone-chip ${cls}">${zones.length > 1 ? label + (i + 1) : label} ${!p ? "空" : (p.side === "player" ? "我軍" : "敵軍")}</span>`;
  }).join("");
  return `<div class="pg-row"><span>控制狀態</span><span class="zone-status">${chips}</span></div>`;
}

function renderForces() {
  const pFac = (typeof detectFactionKey === "function") ? detectFactionKey(st.battle.flagP, st.bid, "player") : null;
  const aFac = (typeof detectFactionKey === "function") ? detectFactionKey(st.battle.flagA, st.bid, "ai") : null;
  const mk = (side, name, flag) => {
    const counts = {}, lost = {};
    for (const p of st.battle.pieces[side]) counts[p.type] = (counts[p.type] || 0) + 1;
    for (const t of st.captured[side]) lost[t] = (lost[t] || 0) + 1;
    const fac = side === "player" ? pFac : aFac;
    let icons = "";
    for (const [t, n] of Object.entries(counts)) {
      for (let i = 0; i < n; i++) {
        const dead = (lost[t] || 0) > 0;
        if (dead) lost[t]--;
        icons += `<span class="${dead ? "dead" : ""}" title="${PIECE_DEFS[t].name}">${pieceIcon(t, "", fac)}</span>`;
      }
    }
    return `<div class="fl-side"><div class="fl-name">${flag} ${name}</div><div class="fl-units">${icons}</div></div>`;
  };
  $("forces-lists").innerHTML = mk("player", st.battle.playerSide, st.battle.flagP) + mk("ai", st.battle.aiSide, st.battle.flagA);
}

function buildLegend() {
  const seen = new Set();
  for (const row of st.battle.terrain) for (const ch of row) seen.add(ch);
  let html = "";
  for (const ch of ["~","b",".","c","h","f","u","m","s","w","i","d","x","g","t","r","l","p","a","=","B","H","F"]) {
    if (!seen.has(ch)) continue;
    html += `<span class="tl-item"><span class="tl-swatch" style="background:${TERR_COLOR[ch]}"></span>${TERRAIN[ch].name}</span>`;
  }
  $("terrain-legend").innerHTML = html;
}

function renderLog() {
  $("battle-log").innerHTML = st.log.map(l => `<div class="lg ${l.cls}">[T${String(l.t).padStart(2, "0")}] ${l.text}</div>`).join("");
}

/* ==========================================================================
 * 9. Modals: Result, Honors, Save/Load, Unit Codex, Hero Codex & Help
 * ========================================================================== */
function showResult(end) {
  st.over = end;
  playTacticalSfx(end.result === "win" ? "win" : "lose");
  let honorHtml = "";
  let campNextBid = null;
  if (end.result === "win") {
    if (st.battle.isPuzzle && typeof markPuzzleSolved === "function") {
      markPuzzleSolved(st.bid);
    } else {
      const res = recordBattleVictory(st);
      const items = [res.isFirstClear ? `首次攻克【${st.battle.name}】！` : `再次告捷【${st.battle.name}】！`];
      res.promotions.forEach(p => items.push(p));
      res.newMedals.forEach(m => items.push(`獲頒勳章：<b>${m.name}</b>（${m.desc}）`));
      if (typeof recordCampaignStageWin === "function") {
        const cres = recordCampaignStageWin(st);
        if (cres) {
          campNextBid = cres.nextBid;
          items.push(`核心軍團連戰推進：${cres.cur.stageIdx}/${cres.camp.stages.length}（王牌老兵已繼承！）`);
        }
      }
      honorHtml = `<div class="promo-toast-box"><h4>最高統帥部戰功通報</h4><ul>${items.map(x => `<li>${x}</li>`).join("")}</ul></div>`;
    }
  }
  renderAll();
  const modalHtml = (typeof NewspaperAAR !== "undefined")
    ? NewspaperAAR.renderHTML(st, end, honorHtml)
    : `<div class="result-big ${end.result}">${end.result === "win" ? "作戰勝利" : "作戰失利"}</div><p style="text-align:center">${end.reason || ""}</p>${honorHtml}`;
  const btns = [];
  if (campNextBid) {
    btns.push({ label: "前進下一連戰戰役 →", cls: "btn", fn: () => { closeModal(); openBrief(campNextBid); } });
  }
  btns.push({ label: "再戰一場", cls: campNextBid ? "btn ghost" : "btn", fn: () => { closeModal(); startBattle(st.bid, st.aiDiff); } });
  if (!st.battle.isPuzzle) {
    btns.push({ label: "調整難度與配給", cls: "btn ghost", fn: () => { closeModal(); openBrief(st.bid); } });
  } else {
    btns.push({ label: "挑戰其他殘局", cls: "btn ghost", fn: () => { closeModal(); showPuzzlesModal(); } });
  }
  btns.push({ label: "返回戰略作戰室", cls: "btn ghost", fn: () => { closeModal(); showScreen("map"); } });
  openModal(modalHtml, btns, true);
}

function updateHeaderRankBadge() {
  const total = Object.keys(userProfile.wonBattles).length;
  const sup = getRankFromTable(total, SUPREME_RANKS);
  const pill = $("cmd-rank-pill");
  if (pill) pill.innerHTML = `<span><b>${sup.title}</b></span><span>|</span><span>已勝 <b>${total}</b>/${BATTLE_ORDER.length}</span><span>|</span><span>勳章 <b>${Object.keys(userProfile.medals).length}</b>/${MEDAL_DEFS.length}</span>`;
}

window.showHonorsModal = function() {
  recomputeProfileStats();
  const total = Object.keys(userProfile.wonBattles).length;
  const sup = getRankFromTable(total, SUPREME_RANKS);
  const pct = Math.min(100, Math.round((total / (sup.nextAt || BATTLE_ORDER.length)) * 100));
  const brHtml = Object.entries(BRANCH_INFO).map(([k, info]) => {
    const w = userProfile.branchWins[k] || 0, rk = getRankFromTable(w, info.ranks);
    return `<div class="branch-card"><div class="bc-top"><span class="bc-name">${info.name}</span><span style="color:var(--accent)">${w} 勝</span></div><div class="bc-rank">${rk.title}</div><div class="bc-sub">${rk.nextAt ? `距【${rk.nextTitle}】尚需 ${rk.nextAt - w} 勝` : "已達最高軍銜"}</div></div>`;
  }).join("");
  const mHtml = MEDAL_DEFS.map(m => `<div class="medal-card ${userProfile.medals[m.id] ? "unlocked" : ""}"><div class="medal-icon">${m.icon}</div><div class="medal-info"><b>${m.name}</b><small>${m.desc}</small></div></div>`).join("");
  openModal(`
    <h2>最高統帥部 · 軍銜與榮譽勳章館</h2>
    <div class="honors-hero">
      <div class="honors-supreme-title">${sup.title}</div>
      <div style="font-size:12.5px;margin-top:3px">已攻克戰役：<b>${total} / ${BATTLE_ORDER.length}</b> ｜ 勳章：<b>${Object.keys(userProfile.medals).length} / ${MEDAL_DEFS.length}</b></div>
      <div class="honors-bar-wrap"><div class="honors-bar-fill" style="width:${pct}%"></div></div>
    </div>
    <h3>四大軍種軍銜</h3><div class="branch-grid">${brHtml}</div>
    <h3>榮譽勳章</h3><div class="medals-grid">${mHtml}</div>
  `, [{ label: "存檔／備份進度", cls: "btn ghost", fn: () => showSaveLoadModal() }, { label: "關閉", cls: "btn", fn: closeModal }], true);
};

/* Save / Load */
function loadAllSaves() { try { return JSON.parse(localStorage.getItem(SAVES_KEY)) || {}; } catch (e) { return {}; } }
function writeAllSaves(s) { try { localStorage.setItem(SAVES_KEY, JSON.stringify(s)); } catch (e) {} }

window.saveBattleSlot = function(slotKey, silent) {
  if (!st) return false;
  const saves = loadAllSaves();
  saves[slotKey] = {
    bid: st.bid, battleName: st.battle.name, year: st.battle.year, flagP: st.battle.flagP,
    aiDiff: st.aiDiff, turn: st.turn, playerTurns: st.playerTurns, turnLimit: st.battle.turnLimit,
    evac: st.evac, holdCount: st.holdCount, lastMove: st.lastMove, log: st.log.slice(0, 40),
    over: st.over, captured: st.captured, loadout: st.loadout, cmdOrdersLeft: st.cmdOrdersLeft, cmdCoverTurns: st.cmdCoverTurns,
    pieces: piecesOf(st).map(p => ({ ...p })), savedAt: new Date().toLocaleString("zh-HK", { hour12: false }),
  };
  writeAllSaves(saves);
  if (!silent) showSaveLoadModal(`已成功將戰局存入 ${slotKey.toUpperCase()}！`);
  return true;
};

window.loadBattleSlot = function(slotKey) {
  const data = loadAllSaves()[slotKey];
  if (!data || !BATTLES[data.bid]) return false;
  st = createState(data.bid, data.aiDiff);
  st.turn = data.turn; st.playerTurns = data.playerTurns; st.evac = data.evac || 0; st.holdCount = data.holdCount || 0;
  st.lastMove = data.lastMove; st.log = data.log || []; st.over = data.over || null;
  st.captured = data.captured || { player: [], ai: [] }; st.loadout = data.loadout || "defense";
  st.cmdOrdersLeft = data.cmdOrdersLeft ?? 1; st.cmdCoverTurns = data.cmdCoverTurns || 0;
  st.board = Array.from({ length: st.rows }, () => Array(st.cols).fill(null));
  for (const p of (data.pieces || [])) st.board[p.r][p.c] = { ...p };
  selected = null; selMoves = []; busy = false; activeHintMove = null;
  closeModal();
  showScreen("game", st.battle.theme);
  $("game-title").innerHTML = `${st.battle.flagP} ${st.battle.name}（${st.battle.year}） · ${AI_LEVELS[st.aiDiff].name}`;
  buildBoard(); buildLegend();
  logMsg(st, `已讀取戰局存檔（第 ${st.playerTurns} 回合）。`, "good");
  renderAll();
  return true;
};

window.deleteBattleSlot = function(k) { const s = loadAllSaves(); s[k] = null; writeAllSaves(s); showSaveLoadModal("已清除該存檔槽。"); };

window.showSaveLoadModal = function(notice) {
  const saves = loadAllSaves();
  const inGame = !!st && !$("screen-game").classList.contains("hidden");
  const slots = [
    { key: "auto", title: "自動存檔 (AUTO)", isAuto: true },
    { key: "slot1", title: "戰局存檔槽 1" },
    { key: "slot2", title: "戰局存檔槽 2" },
    { key: "slot3", title: "戰局存檔槽 3" },
  ];
  const html = slots.map(s => {
    const d = saves[s.key];
    return `<div class="save-slot-card ${s.isAuto ? "auto-slot" : ""}">
      <div class="save-slot-meta">
        <div style="font-size:11.5px;color:var(--dim)">${s.title}</div>
        ${d ? `<b>${d.flagP || ""} ${d.battleName}（${d.year}）</b><small>第 ${d.playerTurns}/${d.turnLimit || "?"} 回合 · ${d.savedAt}</small>` : `<b style="color:var(--dim)">— 空白存檔槽 —</b>`}
      </div>
      <div class="save-slot-btns">
        ${inGame && !s.isAuto ? `<button class="btn sm" onclick="saveBattleSlot('${s.key}')">存入</button>` : ""}
        ${d ? `<button class="btn sm ghost" onclick="loadBattleSlot('${s.key}')">讀取</button><button class="btn sm ghost" onclick="deleteBattleSlot('${s.key}')">清除</button>` : ""}
      </div>
    </div>`;
  }).join("");
  openModal(`<h2>戰局存檔與讀檔</h2>${notice ? `<p style="color:var(--good)">${notice}</p>` : ""}<div class="save-slot-list">${html}</div>`,
    [{ label: "關閉", cls: "btn", fn: closeModal }], false);
};

window.showCodex = function() {
  const fKeys = [
    ["us", "🇺🇸美"], ["uk", "🇬🇧英"], ["ussr", "☭蘇"], ["china", "🇨🇳中"], ["germany", "🇩🇪德"], ["japan", "🇯🇵日"]
  ];
  const items = Object.entries(PIECE_DEFS).map(([k, d]) => {
    const photo = (typeof renderUnitPhotoHTML === "function") ? renderUnitPhotoHTML(k, st?.playerFaction || "us", 86) : "";
    const fTags = (typeof getFactionUnitName === "function")
      ? fKeys.map(([fk, fl]) => `<span class="codex-faction-tag">${fl}：${getFactionUnitName(k, fk)}</span>`).join("")
      : "";
    return `
    <div class="codex-item-rich">
      ${photo}
      <div class="codex-item-top">
        <div class="ci-icon" style="width:44px;height:44px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#5c7049,#313f25);border:2px solid #c5b68a">${pieceIcon(k)}</div>
        <div style="flex:1;min-width:0">
          <div class="ci-name">${d.name} <span style="color:var(--dim);font-weight:400;font-size:12px">· ${DOMAIN_NAME[d.domain]}軍</span></div>
          <div class="ci-chess">走法 = ${d.chess}</div>
          <div class="ci-desc">${d.desc}</div>
        </div>
      </div>
      <div class="codex-faction-tags">${fTags}</div>
    </div>`;
  }).join("");
  openModal(`<h2>二戰兵種編制與各國番號圖鑑（共 ${Object.keys(PIECE_DEFS).length} 種）</h2><div class="codex-grid">${items}</div>`,
    [{ label: "關閉", cls: "btn", fn: closeModal }], true);
};

let heroCodexFaction = "all", heroCodexSearch = "";
window.showHeroCodex = function(fac) {
  if (fac) heroCodexFaction = fac;
  const allH = Object.values(WW2_HEROES);
  const facNames = { all: `全部 (${allH.length})`, hk: "香港守軍", china: "中國抗戰", us: "美軍", uk_allies: "英法波芬", ussr: "蘇聯紅軍", axis_de: "德義軸心", axis_jp: "日本陸海軍" };
  const q = heroCodexSearch.trim().toLowerCase();
  const list = allH.filter(h => (heroCodexFaction === "all" || h.faction === heroCodexFaction) && (!q || `${h.name} ${h.rank} ${h.unit} ${h.bio}`.toLowerCase().includes(q)));
  const tabs = Object.entries(facNames).map(([k, l]) => `<button class="bl-tab ${heroCodexFaction === k ? "active" : ""}" onclick="showHeroCodex('${k}')">${l}</button>`).join("");
  const cards = list.map(h => `<div class="hero-roster-card ${h.faction.startsWith("axis") ? "ai-hero-card" : ""}">
    <div class="hero-card-flex">
      ${typeof renderHeroPortraitHTML === "function" ? renderHeroPortraitHTML(h, 62) : ""}
      <div class="hero-card-body">
        <b style="color:${h.faction.startsWith("axis") ? "#f09a92" : "var(--accent-bright)"}">${h.name}</b>
        <div style="font-size:11px;color:#b8c7d4">${h.rank} · ${h.nation}</div>
        <div style="font-size:11px;color:var(--good)">機動：${h.moveDesc}</div>
        <div style="font-size:11px;color:#e8b36b">絕技${h.skillName}：${h.skillDesc}</div>
        <div style="font-size:10.5px;color:var(--dim);margin-top:3px">${h.bio}</div>
      </div>
    </div>
  </div>`).join("");
  openModal(`
    <h2>二戰歷史名將錄（共 ${allH.length} 組歷史將帥檔案）</h2>
    <div style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap">
      <input type="text" id="hero-codex-search" class="bl-search-input" style="flex:1;min-width:220px" value="${heroCodexSearch.replace(/"/g, "&quot;")}" placeholder="搜尋將領姓名、軍銜或番號..." />
    </div>
    <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px">${tabs}</div>
    <div class="hero-codex-grid">${cards}</div>
  `, [{ label: "兵種圖鑑", cls: "btn ghost", fn: showCodex }, { label: "關閉", cls: "btn", fn: closeModal }], true);
  const inp = $("hero-codex-search");
  if (inp) inp.oninput = () => { heroCodexSearch = inp.value; showHeroCodex(); const n = $("hero-codex-search"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } };
};

window.showHelp = function() {
  openModal(`<h2>作戰手冊 · 玩法說明</h2>
    <h3>基本戰棋規則</h3>
    <p>· 本作融合國際象棋走法與二戰海陸空聯合作戰：坦克＝車、戰機＝象、轟炸機＝空中車、突擊隊＝馬、步兵＝兵、司令部／旗艦＝王。
· 司令部／旗艦被「將死」即戰敗；各戰役另有獨特歷史任務（撤離、固守、攻佔要塞、殲滅敵軍主力）。</p>
    <h3>連續地形與掩體機制</h3>
    <p>· 地圖採連續實景地形渲染，游標移至任意位置可於底部「偵察游標列」檢視地形屬性。
· 碉堡、要塞與戰壕（選用築城配給時含房屋與森林）可為非裝甲守軍提供「遠程掩體防護」，免疫敵軍 3 格以外之遠程狙擊。
· 步兵擊毀敵軍將晉升「★ 王牌老兵」，解鎖斜前方推進能力。</p>
    <h3>快捷鍵</h3>
    <p>· [Z] 戰術悔棋 ｜ [T] 切換敵軍威脅網 ｜ [H] 參謀建議 ｜ [G] 切換實景航空圖／參謀紙地圖 ｜ [M] 音效開關 ｜ [Esc] 取消選取</p>`,
    [{ label: "明瞭，返回作戰室", cls: "btn", fn: closeModal }], false, true);
};

window.toggleHeroSystem = function() {
  window.heroSystemEnabled = !window.heroSystemEnabled;
  try { localStorage.setItem(HERO_SYS_STORAGE_KEY, window.heroSystemEnabled ? "1" : "0"); } catch (e) {}
  syncHeroToggleButtons();
  if (st) {
    if (selected && st.board[selected.r][selected.c]) selMoves = allLegalMoves(st, "player").filter(m => m.fr === selected.r && m.fc === selected.c);
    logMsg(st, window.heroSystemEnabled ? "已開啟【二戰戰將系統】。" : "已關閉【二戰戰將系統】（純兵種模式）。", "good");
    renderAll();
  }
  if (!$("screen-brief").classList.contains("hidden") && briefBid) openBrief(briefBid);
  if (!$("screen-map").classList.contains("hidden")) buildMap();
};

function syncHeroToggleButtons() {
  const on = !!window.heroSystemEnabled;
  [["btn-hero-sys-map", on ? "戰將系統：開" : "戰將系統：關"],
   ["btn-hero-sys-game", on ? "戰將：開" : "戰將：關"],
   ["btn-hero-sys-brief", on ? "戰將系統：開啟" : "戰將系統：關閉"]].forEach(([id, txt]) => {
    const el = $(id);
    if (el) { el.textContent = txt; el.classList.toggle("off", !on); }
  });
}

window.toggleMapStyle = function() {
  const style = MapRenderer.toggleStyle();
  const btn = $("btn-map-style");
  if (btn) btn.textContent = style === "realistic" ? "圖資：實景航空" : "圖資：參謀紙圖";
  playTacticalSfx("select");
  if (st) MapRenderer.renderTerrain($("terrain-canvas"), st.battle, currentSq);
};

function openModal(html, btns, wide) {
  $("modal-box").classList.toggle("wide", !!wide);
  $("modal-content").innerHTML = html;
  $("modal-btns").innerHTML = "";
  for (const b of (btns || [])) {
    const el = document.createElement("button");
    el.className = b.cls || "btn";
    el.textContent = b.label;
    el.onclick = b.fn;
    $("modal-btns").appendChild(el);
  }
  $("modal-overlay").classList.remove("hidden");
}
function closeModal() { $("modal-overlay").classList.add("hidden"); }

/* ==========================================================================
 * 10. Initialization & Keyboard Shortcuts
 * ========================================================================== */
window.addEventListener("DOMContentLoaded", () => {
  updateHeaderRankBadge();
  syncHeroToggleButtons();
  buildMap();

  $("btn-codex-map").onclick = showCodex;
  $("btn-help-map").onclick = showHelp;
  $("btn-honors-map").onclick = showHonorsModal;
  $("btn-saveload-map").onclick = () => showSaveLoadModal();
  $("btn-herocodex-map").onclick = () => showHeroCodex();
  if ($("btn-campaigns-map")) $("btn-campaigns-map").onclick = () => showCoreCampaignsModal();
  if ($("btn-puzzles-map")) $("btn-puzzles-map").onclick = () => showPuzzlesModal();
  $("btn-hero-sys-map").onclick = toggleHeroSystem;
  $("cmd-rank-pill").onclick = showHonorsModal;

  $("btn-brief-back").onclick = () => showScreen("map");
  $("btn-game-back").onclick = () => showScreen("map");
  $("btn-codex-game").onclick = showCodex;
  $("btn-heroes-game").onclick = () => showHeroCodex();
  $("btn-hero-sys-game").onclick = toggleHeroSystem;
  $("btn-saveload-game").onclick = () => showSaveLoadModal();
  $("btn-map-style").onclick = toggleMapStyle;
  $("btn-restart").onclick = () => { if (st) startBattle(st.bid, st.aiDiff); };

  const toggleSfx = () => {
    soundEnabled = !soundEnabled;
    if (typeof WW2Audio !== "undefined") WW2Audio.setSfxEnabled(soundEnabled);
    const t = soundEnabled ? "音效：開" : "音效：關";
    $("btn-sfx-map").textContent = t;
    $("btn-sfx-game").textContent = t;
    if (soundEnabled) playTacticalSfx("select");
  };
  $("btn-sfx-map").onclick = toggleSfx;
  $("btn-sfx-game").onclick = toggleSfx;

  const toggleMusic = () => {
    if (typeof WW2Audio === "undefined") return;
    const next = !WW2Audio.isMusicEnabled();
    WW2Audio.setMusicEnabled(next);
    const t = next ? "音樂：開" : "音樂：關";
    if ($("btn-music-map")) $("btn-music-map").textContent = t;
    if ($("btn-music-game")) $("btn-music-game").textContent = t;
  };
  if ($("btn-music-map")) $("btn-music-map").onclick = toggleMusic;
  if ($("btn-music-game")) $("btn-music-game").onclick = toggleMusic;

  const cycleClassicalTrack = () => {
    if (typeof WW2Audio === "undefined") return;
    WW2Audio.nextTrack();
    if ($("btn-music-map")) $("btn-music-map").textContent = "音樂：開";
    if ($("btn-music-game")) $("btn-music-game").textContent = "音樂：開";
  };
  if ($("music-track-map")) $("music-track-map").onclick = cycleClassicalTrack;
  if ($("music-track-game")) $("music-track-game").onclick = cycleClassicalTrack;

  /* Unlock Web Audio music & foley on first user gesture */
  const unlockOnce = () => {
    if (typeof WW2Audio !== "undefined") WW2Audio.unlockOnGesture();
    window.removeEventListener("pointerdown", unlockOnce);
    window.removeEventListener("keydown", unlockOnce);
  };
  window.addEventListener("pointerdown", unlockOnce);
  window.addEventListener("keydown", unlockOnce);

  $("bl-search-input").oninput = e => { searchQuery = e.target.value; buildMap(); };
  document.querySelectorAll(".bl-tab").forEach(btn => btn.onclick = () => {
    playTacticalSfx("select"); activeTheater = btn.dataset.th;
    activeCuratedFilter = "";
    document.querySelectorAll(".curated-pill").forEach(x => x.classList.remove("active"));
    document.querySelectorAll(".bl-tab").forEach(x => x.classList.toggle("active", x === btn));
    buildMap();
  });
  document.querySelectorAll(".curated-pill").forEach(btn => btn.onclick = () => {
    playTacticalSfx("select");
    const cid = btn.dataset.cur;
    activeCuratedFilter = (activeCuratedFilter === cid) ? "" : cid;
    document.querySelectorAll(".curated-pill").forEach(x => x.classList.toggle("active", x.dataset.cur === activeCuratedFilter));
    if (activeCuratedFilter) {
      activeTheater = "all"; activeNationFilter = "all";
      document.querySelectorAll(".bl-tab").forEach(x => x.classList.toggle("active", x.dataset.th === "all"));
      document.querySelectorAll(".bl-ntab").forEach(x => x.classList.toggle("active", x.dataset.nat === "all"));
    }
    buildMap();
  });
  document.querySelectorAll(".bl-ntab").forEach(btn => btn.onclick = () => {
    playTacticalSfx("select"); activeNationFilter = btn.dataset.nat;
    document.querySelectorAll(".bl-ntab").forEach(x => x.classList.toggle("active", x === btn));
    if (activeNationFilter === "hk") {
      activeTheater = "hk";
      document.querySelectorAll(".bl-tab").forEach(x => x.classList.toggle("active", x.dataset.th === "hk"));
    }
    /* Preview faction War Room aesthetic live on the main map! */
    const mapFac = { hk: "hk", uk: "uk", us: "us", ussr: "ussr", china: "china", allies: "uk" }[activeNationFilter] || "";
    document.body.className = "theme-map" + (mapFac && typeof getFactionTheme === "function" ? " " + getFactionTheme(mapFac).cssClass : "");
    if (typeof WW2Audio !== "undefined") WW2Audio.setMusicTheme(mapFac || "warroom");
    buildMap();
  });
  document.querySelectorAll(".map-legend-item[data-th]").forEach(el => el.onclick = () => {
    playTacticalSfx("select"); activeTheater = el.dataset.th;
    document.querySelectorAll(".bl-tab").forEach(x => x.classList.toggle("active", x.dataset.th === activeTheater));
    buildMap();
  });
  $("btn-toggle-labels").onclick = () => {
    showMajorLabels = !showMajorLabels;
    $("btn-toggle-labels").classList.toggle("active", !showMajorLabels);
    $("btn-toggle-labels").textContent = showMajorLabels ? "常駐重點地標" : "純光點懸停顯名";
    buildMap();
  };
  $("btn-toggle-zoom").onclick = () => {
    autoZoomTheater = !autoZoomTheater;
    $("btn-toggle-zoom").classList.toggle("active", autoZoomTheater);
    $("btn-toggle-zoom").textContent = autoZoomTheater ? "戰區自動縮放：開" : "保持全球視角";
    buildMap();
  };
  $("btn-toggle-hkmap").onclick = () => {
    hkDetailMapMode = !hkDetailMapMode;
    $("btn-toggle-hkmap").classList.toggle("active", hkDetailMapMode);
    buildMap();
  };

  $("modal-overlay").addEventListener("click", e => {
    if (e.target === $("modal-overlay") && !st?.over) closeModal();
  });

  window.addEventListener("keydown", e => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.key === "Escape") {
      if (!$("modal-overlay").classList.contains("hidden") && !st?.over) closeModal();
      else if (selected) { selected = null; selMoves = []; renderPieces(); }
    } else if (!$("screen-game").classList.contains("hidden")) {
      const k = e.key.toLowerCase();
      if (k === "z") undoLastTurn();
      else if (k === "t") toggleThreatOverlay();
      else if (k === "h") requestTacticalHint();
      else if (k === "g") toggleMapStyle();
      else if (k === "m") toggleSfx();
    }
  });
});
