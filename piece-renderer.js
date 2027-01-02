/* ==========================================================================
 * 烽煙棋局 · 二戰實感軍棋單位圖繪與兵種定義 (Realistic WWII Military Miniatures)
 * - 48x48 多層立體塗裝軍武微縮圖示（裝甲縫隙、炮塔陰影、艦橋甲板、座艙玻璃、鋼盔步槍）
 * ========================================================================== */
"use strict";

const ICON_SVG = {
  /* 步兵：M1/布羅迪鋼盔 + 步槍刺刀 + 肩帶 */
  infantry: `
    <ellipse cx="24" cy="40" rx="13" ry="3.5" fill="rgba(0,0,0,.35)"/>
    <path d="M13 39 L15 26 Q24 22 33 26 L35 39 Z" fill="#c7bfa8" stroke="#22201a" stroke-width="1.4"/>
    <path d="M19 25 L24 34 L29 25" fill="none" stroke="#4a4435" stroke-width="2"/>
    <circle cx="24" cy="19" r="6.2" fill="#e0cbb0" stroke="#2a241c" stroke-width="1.2"/>
    <path d="M14 18 C14 10 34 10 34 18 L37 20 L11 20 Z" fill="#6b7a54" stroke="#1e2416" stroke-width="1.4"/>
    <path d="M17 15 Q24 12 31 15" fill="none" stroke="rgba(255,255,240,.35)" stroke-width="1.5"/>
    <line x1="34" y1="38" x2="38" y2="8" stroke="#5e462d" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="37.5" y1="12" x2="39" y2="5" stroke="#d8dde0" stroke-width="1.6"/>`,

  /* 突擊隊：傘兵降落傘 + 衝鋒槍 */
  commando: `
    <path d="M8 19 A16 14 0 0 1 40 19 Q34 15 29 19 Q24 15 19 19 Q14 15 8 19 Z" fill="#dcd4be" stroke="#2a261d" stroke-width="1.4"/>
    <path d="M16 17 Q24 7 32 17" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1.2"/>
    <path d="M12 19 L21 30 M24 18 L24 29 M36 19 L27 30" stroke="#a69e88" stroke-width="1.1"/>
    <circle cx="24" cy="31" r="3.4" fill="#6b7a54" stroke="#1e2416" stroke-width="1.2"/>
    <path d="M19 35 H29 L31 43 H17 Z" fill="#b8ae96" stroke="#22201a" stroke-width="1.3"/>
    <line x1="16" y1="38" x2="33" y2="35" stroke="#2b2b2b" stroke-width="2.2" stroke-linecap="round"/>`,

  /* 戰機：俯視二戰單翼戰鬥機（噴火/野馬/零戰塗裝細節） */
  fighter: `
    <path d="M24 4 L27 12 L27 18 L43 24 L43 28 L27 26 L26 35 L33 39 L33 42 L24 40 L15 42 L15 39 L22 35 L21 26 L5 28 L5 24 L21 18 L21 12 Z" fill="#d4d8d2" stroke="#1d211e" stroke-width="1.4" stroke-linejoin="round"/>
    <line x1="20" y1="5" x2="28" y2="5" stroke="#222" stroke-width="1.8"/>
    <ellipse cx="24" cy="19" rx="2.3" ry="5" fill="#4b7b96" stroke="#1a2a33" stroke-width="1"/>
    <circle cx="13" cy="24.5" r="2.6" fill="#c9463c" stroke="#f2ebd9" stroke-width="1"/>
    <circle cx="35" cy="24.5" r="2.6" fill="#c9463c" stroke="#f2ebd9" stroke-width="1"/>
    <line x1="24" y1="24" x2="24" y2="39" stroke="rgba(0,0,0,.28)" stroke-width="1"/>`,

  /* 轟炸機：重型雙/四引擎俯視轟炸機（B-17 / He-111） */
  bomber: `
    <path d="M24 3 L28 11 L28 16 L45 22 L45 27 L28 25 L27 36 L35 40 L35 44 L24 41.5 L13 44 L13 40 L21 36 L20 25 L3 27 L3 22 L20 16 L20 11 Z" fill="#bfc4bc" stroke="#1b1f1c" stroke-width="1.4" stroke-linejoin="round"/>
    <rect x="11" y="16" width="3.8" height="7" rx="1.5" fill="#4b504b" stroke="#181a18" stroke-width="1"/>
    <rect x="33.2" y="16" width="3.8" height="7" rx="1.5" fill="#4b504b" stroke="#181a18" stroke-width="1"/>
    <line x1="9" y1="16" x2="17" y2="16" stroke="#181a18" stroke-width="1.5"/>
    <line x1="31" y1="16" x2="39" y2="16" stroke="#181a18" stroke-width="1.5"/>
    <path d="M21 12 Q24 9 27 12 L26.5 17 H21.5 Z" fill="#4b7b96" stroke="#1a2a33" stroke-width="1"/>
    <circle cx="24" cy="24" r="2.2" fill="#8b9188" stroke="#222" stroke-width="0.9"/>`,

  /* 坦克：俯視二戰主力戰車（T-34 / 謝爾曼 / 虎式細節） */
  tank: `
    <rect x="9" y="13" width="7" height="27" rx="2.5" fill="#2d2f2b" stroke="#121411" stroke-width="1.3"/>
    <rect x="32" y="13" width="7" height="27" rx="2.5" fill="#2d2f2b" stroke="#121411" stroke-width="1.3"/>
    <path d="M10 17 H15 M10 21 H15 M10 25 H15 M10 29 H15 M10 33 H15 M10 37 H15" stroke="#5c5f58" stroke-width="1"/>
    <path d="M33 17 H38 M33 21 H38 M33 25 H38 M33 29 H38 M33 33 H38 M33 37 H38" stroke="#5c5f58" stroke-width="1"/>
    <rect x="14" y="15" width="20" height="23" rx="2" fill="#9ea68c" stroke="#1f2419" stroke-width="1.4"/>
    <rect x="17" y="31" width="14" height="5" rx="1" fill="#5e6650" stroke="#2a2e23" stroke-width="0.9"/>
    <path d="M18 19 L20 15 H28 L30 19 L29 29 H19 Z" fill="#c2cab0" stroke="#1f2419" stroke-width="1.4"/>
    <circle cx="22.5" cy="23.5" r="2.5" fill="#7c856b" stroke="#1f2419" stroke-width="1"/>
    <rect x="22.3" y="3" width="3.4" height="15" rx="1" fill="#d8dfd0" stroke="#1a1f16" stroke-width="1.2"/>
    <rect x="21.4" y="2.5" width="5.2" height="2.6" rx="0.8" fill="#464a42" stroke="#1a1f16" stroke-width="0.9"/>`,

  /* 潛艇：俯視 U-艇 / 貓鯊級潛艇 */
  sub: `
    <path d="M24 3 C29 10 30 22 29 35 L25.5 44 H22.5 L19 35 C18 22 19 10 24 3 Z" fill="#7d8c94" stroke="#172026" stroke-width="1.4"/>
    <path d="M16 14 L20 16 M32 14 L28 16 M18 39 L22 39 M30 39 L26 39" stroke="#445259" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="24" cy="23" rx="3.4" ry="7.5" fill="#4a5861" stroke="#172026" stroke-width="1.3"/>
    <circle cx="24" cy="21" r="1.6" fill="#d8e3e8"/>
    <line x1="24" y1="9" x2="24" y2="15" stroke="rgba(255,255,255,.45)" stroke-width="1.2"/>`,

  /* 驅逐艦：俯視高速護航驅逐艦 */
  destroyer: `
    <path d="M24 3 L29 12 L29.5 36 L27 44 H21 L18.5 36 L19 12 Z" fill="#b4bfc4" stroke="#1b2429" stroke-width="1.4"/>
    <rect x="21.5" y="13" width="5" height="9" rx="1" fill="#6b777d" stroke="#1b2429" stroke-width="1.1"/>
    <circle cx="24" cy="10" r="2.2" fill="#e2e8eb" stroke="#1b2429" stroke-width="1"/>
    <line x1="24" y1="10" x2="24" y2="5.5" stroke="#1b2429" stroke-width="1.5"/>
    <rect x="22" y="25" width="4" height="5" rx="1" fill="#465054"/>
    <circle cx="24" cy="36" r="2.2" fill="#e2e8eb" stroke="#1b2429" stroke-width="1"/>
    <line x1="24" y1="36" x2="24" y2="41" stroke="#1b2429" stroke-width="1.4"/>`,

  /* 戰列艦：俯視巨型戰列艦（大和 / 俾斯麥 / 愛荷華） */
  battleship: `
    <path d="M24 2 L31 11 L32.5 34 L29 45 H19 L15.5 34 L17 11 Z" fill="#b8c0c4" stroke="#182024" stroke-width="1.5"/>
    <path d="M20 13 H28 L29 33 H19 Z" fill="#828d94" stroke="#182024" stroke-width="1.1"/>
    <rect x="20.5" y="18" width="7" height="10" rx="1.2" fill="#525c61" stroke="#182024" stroke-width="1.1"/>
    <circle cx="24" cy="12" r="2.8" fill="#e6ecef" stroke="#182024" stroke-width="1.1"/>
    <path d="M22.8 11 V5.5 M25.2 11 V5.5" stroke="#182024" stroke-width="1.3"/>
    <circle cx="24" cy="35" r="2.8" fill="#e6ecef" stroke="#182024" stroke-width="1.1"/>
    <path d="M22.8 36 V41.5 M25.2 36 V41.5" stroke="#182024" stroke-width="1.3"/>`,

  /* 航空母艦：俯視飛行甲板 + 艦島 + 跑道線 */
  carrier: `
    <path d="M17 4 H31 L33 43 H15 Z" fill="#6f7a7d" stroke="#171d20" stroke-width="1.5"/>
    <line x1="23" y1="6" x2="23" y2="41" stroke="#e8e2cc" stroke-width="1.4" stroke-dasharray="3.5 3"/>
    <rect x="29" y="15" width="4.5" height="13" rx="1" fill="#c4ccd0" stroke="#171d20" stroke-width="1.1"/>
    <path d="M21 30 L24 34 L18 34 Z" fill="#e8e2cc"/>
    <path d="M21 12 L24 16 L18 16 Z" fill="#e8e2cc"/>`,

  /* 旗艦：艦隊司令部旗艦（金色星徽 + 雙聯裝艦橋） */
  flagship: `
    <path d="M24 2 L32 12 L33 35 L29 45 H19 L15 35 L16 12 Z" fill="#c8be9d" stroke="#241e12" stroke-width="1.5"/>
    <rect x="19.5" y="16" width="9" height="14" rx="1.5" fill="#6e6348" stroke="#241e12" stroke-width="1.1"/>
    <polygon points="24,18 25.5,21.5 29,21.8 26.2,24 27,27.5 24,25.5 21,27.5 21.8,24 19,21.8 22.5,21.5" fill="#f5d46e" stroke="#2e2208" stroke-width="0.8"/>
    <circle cx="24" cy="10.5" r="2.6" fill="#ebe3cc" stroke="#241e12" stroke-width="1"/>
    <line x1="24" y1="10" x2="24" y2="4.5" stroke="#241e12" stroke-width="1.6"/>`,

  /* 運輸船：自由輪商船貨艙 */
  transport: `
    <path d="M24 4 L30 12 V37 L27 44 H21 L18 37 V12 Z" fill="#a89f8e" stroke="#24201a" stroke-width="1.4"/>
    <rect x="20.5" y="13" width="7" height="6" fill="#6e5a42" stroke="#24201a" stroke-width="1"/>
    <rect x="20.5" y="21" width="7" height="6" fill="#6e5a42" stroke="#24201a" stroke-width="1"/>
    <rect x="20" y="30" width="8" height="7" fill="#dfd9c8" stroke="#24201a" stroke-width="1.1"/>`,

  /* 司令部：軍部碉堡 + 五星旗幟 */
  hq: `
    <rect x="8" y="22" width="32" height="19" rx="2" fill="#9c937e" stroke="#211d16" stroke-width="1.5"/>
    <rect x="12" y="26" width="24" height="11" fill="#6e6858" stroke="#211d16" stroke-width="1.1"/>
    <rect x="15" y="30" width="5" height="7" fill="#2b2720"/>
    <rect x="28" y="30" width="5" height="7" fill="#2b2720"/>
    <line x1="24" y1="22" x2="24" y2="5" stroke="#dfd8c5" stroke-width="2.2"/>
    <path d="M24 6 L40 11 L24 16 Z" fill="#cfa64e" stroke="#241c0a" stroke-width="1.2"/>
    <polygon points="29,9.5 29.8,11.2 31.6,11.3 30.2,12.4 30.6,14.1 29,13.1 27.4,14.1 27.8,12.4 26.4,11.3 28.2,11.2" fill="#241c0a"/>`,

  /* 重型火炮：野戰重型榴彈炮（雙輪 + 駐鋤 + 長炮管） */
  artillery: `
    <path d="M12 37 L22 25 L26 25 L36 37" fill="none" stroke="#636b55" stroke-width="3.2" stroke-linecap="round"/>
    <rect x="12" y="21" width="4.5" height="11" rx="1.5" fill="#2b2d29" stroke="#111" stroke-width="1.2"/>
    <rect x="31.5" y="21" width="4.5" height="11" rx="1.5" fill="#2b2d29" stroke="#111" stroke-width="1.2"/>
    <rect x="16" y="22" width="16" height="7" rx="1.5" fill="#a8b096" stroke="#1e2219" stroke-width="1.3"/>
    <rect x="22" y="4" width="4" height="22" rx="1.2" fill="#d8ded0" stroke="#1a1f16" stroke-width="1.3"/>
    <rect x="20.8" y="3.5" width="6.4" height="3" rx="0.8" fill="#464a42" stroke="#1a1f16" stroke-width="1"/>`,

  /* 驅逐戰車：低矮傾斜裝甲獵豹 / SU-152 */
  td: `
    <rect x="9" y="13" width="7" height="28" rx="2.5" fill="#2a2c28" stroke="#121411" stroke-width="1.3"/>
    <rect x="32" y="13" width="7" height="28" rx="2.5" fill="#2a2c28" stroke="#121411" stroke-width="1.3"/>
    <polygon points="15,15 33,15 35,38 13,38" fill="#8f987c" stroke="#1e2218" stroke-width="1.4"/>
    <polygon points="17,19 31,19 30,33 18,33" fill="#bac2a8" stroke="#1e2218" stroke-width="1.3"/>
    <rect x="22.3" y="2" width="3.4" height="19" rx="1" fill="#e0e6d8" stroke="#1a1f16" stroke-width="1.2"/>
    <line x1="20" y1="27" x2="28" y2="27" stroke="#424a36" stroke-width="2"/>`,

  /* 戰鬥工兵：鋼盔 + 交叉工兵鏟/爆破鉗 + 盾紋 */
  engineer: `
    <polygon points="24,6 37,13 35,31 24,42 13,31 11,13" fill="#707862" stroke="#1c2117" stroke-width="1.5"/>
    <line x1="15" y1="33" x2="33" y2="15" stroke="#dfd8c2" stroke-width="3" stroke-linecap="round"/>
    <line x1="33" y1="33" x2="15" y2="15" stroke="#dfd8c2" stroke-width="3" stroke-linecap="round"/>
    <rect x="29" y="12" width="6" height="6" rx="1" fill="#c79e48" stroke="#1c160a" stroke-width="1"/>
    <circle cx="24" cy="24" r="4" fill="#c9463c" stroke="#1e1410" stroke-width="1.2"/>`,

  /* 特攻戰機：高速銳翼攻擊機（赤色太陽/閃電塗裝） */
  kamikaze: `
    <path d="M24 3 L28 13 L45 21 L45 25 L28 24 L26 35 L33 40 L33 43 L24 40 L15 43 L15 40 L22 35 L20 24 L3 25 L3 21 L20 13 Z" fill="#cfc7b4" stroke="#211816" stroke-width="1.4"/>
    <circle cx="24" cy="21" r="4.5" fill="#c9362b" stroke="#f5efe2" stroke-width="1.2"/>
    <circle cx="12" cy="21.5" r="2.4" fill="#c9362b"/>
    <circle cx="36" cy="21.5" r="2.4" fill="#c9362b"/>`,

  /* 重巡洋艦：俯視修長重巡洋艦（203mm主炮） */
  cruiser: `
    <path d="M24 2 L30 11 L31 35 L28 45 H20 L17 35 L18 11 Z" fill="#aebbc2" stroke="#182026" stroke-width="1.4"/>
    <rect x="20.5" y="16" width="7" height="13" rx="1" fill="#5e6b73" stroke="#182026" stroke-width="1.1"/>
    <circle cx="24" cy="11" r="2.4" fill="#e6edf0" stroke="#182026" stroke-width="1"/>
    <line x1="24" y1="11" x2="24" y2="5.5" stroke="#182026" stroke-width="1.6"/>
    <circle cx="24" cy="35" r="2.4" fill="#e6edf0" stroke="#182026" stroke-width="1"/>
    <line x1="24" y1="35" x2="24" y2="41" stroke="#182026" stroke-width="1.6"/>`,

  /* 游擊隊：軍帽 + 交叉步槍與星徽 */
  partisan: `
    <path d="M12 19 C15 11 33 11 36 19 L34 23 H14 Z" fill="#6b5c43" stroke="#1f1a12" stroke-width="1.4"/>
    <polygon points="24,14 25,16.5 27.6,16.7 25.6,18.2 26.2,20.8 24,19.4 21.8,20.8 22.4,18.2 20.4,16.7 23,16.5" fill="#d94e43"/>
    <line x1="12" y1="40" x2="36" y2="23" stroke="#d8d2c0" stroke-width="2.6" stroke-linecap="round"/>
    <line x1="36" y1="40" x2="12" y2="23" stroke="#d8d2c0" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="24" cy="31.5" r="4.5" fill="#4f5c41" stroke="#1b2116" stroke-width="1.3"/>`,

  /* 迫擊炮：座板 + 支架 + 曲射炮筒與炮彈 */
  mortar: `
    <rect x="11" y="34" width="26" height="6" rx="2" fill="#59614e" stroke="#1a1f16" stroke-width="1.4"/>
    <path d="M18 34 L24 20 L30 34" fill="none" stroke="#c8cfbc" stroke-width="2.4"/>
    <rect x="21" y="9" width="6" height="22" rx="2" transform="rotate(-24 24 20)" fill="#d8ded0" stroke="#1a1f16" stroke-width="1.3"/>
    <circle cx="33" cy="11" r="3" fill="#e8b84b" stroke="#241a08" stroke-width="1.1"/>`,

  /* 魚雷快艇：俯視高速 MTB / PT 艇 + 雙魚雷發射管 */
  mtb: `
    <path d="M24 4 L31 16 L30 40 H18 L17 16 Z" fill="#9fb0b8" stroke="#182226" stroke-width="1.4"/>
    <rect x="20.5" y="18" width="7" height="10" rx="1.5" fill="#4e5f66" stroke="#182226" stroke-width="1.1"/>
    <line x1="18.5" y1="12" x2="18.5" y2="26" stroke="#cfa64e" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="29.5" y1="12" x2="29.5" y2="26" stroke="#cfa64e" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M16 43 Q24 39 32 43" fill="none" stroke="rgba(220,242,250,.7)" stroke-width="1.8"/>`,

  /* 喀秋莎火箭炮：卡車底盤 + 多管火箭發射架 */
  katyusha: `
    <rect x="14" y="11" width="20" height="29" rx="2.5" fill="#637054" stroke="#1a2115" stroke-width="1.4"/>
    <rect x="16" y="12" width="16" height="8" rx="1.5" fill="#8b997a" stroke="#1a2115" stroke-width="1.1"/>
    <line x1="17" y1="20" x2="17" y2="39" stroke="#d8cfc0" stroke-width="2.2"/>
    <line x1="21.5" y1="20" x2="21.5" y2="39" stroke="#d8cfc0" stroke-width="2.2"/>
    <line x1="26.5" y1="20" x2="26.5" y2="39" stroke="#d8cfc0" stroke-width="2.2"/>
    <line x1="31" y1="20" x2="31" y2="39" stroke="#d8cfc0" stroke-width="2.2"/>
    <path d="M17 19 L21.5 19 L26.5 19 L31 19" stroke="#e05638" stroke-width="2.5" stroke-linecap="round"/>`,

  /* 裝甲列車：重裝甲鐵道炮車 */
  armoredtrain: `
    <rect x="13" y="5" width="22" height="38" rx="3" fill="#6e706d" stroke="#181918" stroke-width="1.5"/>
    <rect x="16" y="9" width="16" height="30" rx="1.5" fill="#949692" stroke="#242624" stroke-width="1.1"/>
    <circle cx="24" cy="15" r="4" fill="#c7cac4" stroke="#181918" stroke-width="1.2"/>
    <line x1="24" y1="14" x2="24" y2="4" stroke="#181918" stroke-width="2.4"/>
    <circle cx="24" cy="33" r="4" fill="#c7cac4" stroke="#181918" stroke-width="1.2"/>
    <line x1="24" y1="34" x2="24" y2="44" stroke="#181918" stroke-width="2.4"/>
    <rect x="20" y="21" width="8" height="6" fill="#3a3c3a"/>`,
};

const PIECE_DEFS = {
  infantry:   { name: "步兵",     chess: "兵 (Pawn)",       move: "pawn",   domain: "land",  vehicle: false, value: 100,
    desc: "向前直行一格（起始位置可兩格），斜前方吃子。抵達敵方底線可任選晉升為坦克、突擊隊、戰機或轟炸機；擊敵授星後解鎖斜向推進。" },
  commando:   { name: "突擊隊",   chess: "馬 (Knight)",     move: "knight", domain: "land",  vehicle: false, value: 300,
    desc: "走「日」字，可跳過任何單位與地形。山林、廢墟、河道都擋不住精銳突擊隊。" },
  fighter:    { name: "戰機",     chess: "象 (Bishop)",     move: "bishop", domain: "air",   vehicle: false, value: 320,
    desc: "沿斜線飛行任意距離（航線上有單位則受阻）。無視地形，可攻擊陸、海、空任何目標。" },
  bomber:     { name: "轟炸機",   chess: "車 (Rook)·飛行",  move: "rook",   domain: "air",   vehicle: false, value: 480,
    desc: "沿直線飛行任意距離（航線上有單位則受阻）。無視地形，可對陸、海、空目標實施重型轟炸。" },
  tank:       { name: "坦克",     chess: "車 (Rook)",       move: "rook",   domain: "land",  vehicle: true,  value: 500,
    desc: "沿直線行駛任意距離。火力強大，但無法進入森林、房屋、廢墟、山地、戰壕與沼澤。" },
  sub:        { name: "潛艇",     chess: "象 (Bishop)·水下", move: "bishop", domain: "water", vehicle: false, value: 300, noAir: true, waterOnly: true,
    desc: "沿斜線潛航任意距離，只能停留在海域。可伏擊敵艦，但攻擊不了飛機，飛機也發現不了它。" },
  destroyer:  { name: "驅逐艦",   chess: "車 (Rook)·海上",  move: "rook",   domain: "water", vehicle: false, value: 400,
    desc: "沿直線航行任意距離，只能停留在海域。可用艦砲轟擊岸上目標並對空射擊。" },
  battleship: { name: "戰列艦",   chess: "后 (Queen)·海上", move: "queen",  domain: "water", vehicle: false, value: 850,
    desc: "直線與斜線任意航行，只能停留在海域。海上巨無霸，可轟擊岸上與空中目標。" },
  carrier:    { name: "航空母艦", chess: "車 (Rook)·海上",  move: "rook",   domain: "water", vehicle: false, value: 550, noShore: true,
    desc: "沿直線航行任意距離，只能停留在海域。對海、對空作戰，但艦炮無法轟擊岸上。" },
  flagship:   { name: "旗艦",     chess: "王 (King)·海上",  move: "king",   domain: "water", vehicle: false, value: 100000, isKing: true,
    desc: "艦隊司令部，每次航行一格，只能在海域。被擊沉（將死）即戰敗！" },
  transport:  { name: "運輸船",   chess: "王 (King)·無武裝", move: "king",  domain: "water", vehicle: false, value: 350, noAttack: true,
    desc: "每回合航行一格，沒有任何武裝。護航艦與戰機必須時刻守在它身邊。" },
  hq:         { name: "司令部",   chess: "王 (King)",       move: "king",   domain: "land",  vehicle: false, value: 100000, isKing: true,
    desc: "全軍指揮中心，每次移動一格，只能在陸地。被攻陷（將死）即戰敗！" },
  artillery:  { name: "重型火炮", chess: "象 (Bishop)·遠程", move: "bishop", domain: "land",  vehicle: true,  value: 380,
    desc: "沿斜線射擊與推進任意距離。曲射火力可壓制敵軍陣地，但無法進入森林、房屋、廢墟、山地與沼澤。" },
  td:         { name: "驅逐戰車", chess: "后 (Queen)·重裝甲", move: "queen", domain: "land",  vehicle: true,  value: 680,
    desc: "直線與斜線任意馳騁的裝甲獵手（88炮獵豹、螢火蟲、SU-152）。受制於森林、房屋、廢墟、山地與沼澤。" },
  engineer:   { name: "戰鬥工兵", chess: "王 (King)·全地形破障", move: "king", domain: "land", vehicle: false, value: 260, ignoreMine: true,
    desc: "八方移動一格的精銳步兵。唯一能安全踏入並穿越「雷區(x)」、城市房屋(h)、戰壕與山地的破障部隊！" },
  kamikaze:   { name: "特攻戰機", chess: "后 (Queen)·高速空中", move: "queen", domain: "air",  vehicle: false, value: 620,
    desc: "沿直線與斜線高速俯衝的王牌攻擊機／特攻機。無視一切地形，對陸海空目標皆具毀滅性威脅。" },
  cruiser:    { name: "重巡洋艦", chess: "象 (Bishop)·海上艦炮", move: "bishop", domain: "water", vehicle: false, value: 440,
    desc: "沿斜線高速巡航的艦艇。只能停留在海域，但其203毫米主炮可沿斜線轟擊岸上陣地與空中敵機。" },
  partisan:   { name: "游擊隊",   chess: "馬 (Knight)·叢林巷戰", move: "knight", domain: "land", vehicle: false, value: 330, ignoreMine: true,
    desc: "走「日」字奇襲敵後的游擊武裝。熟知地形，可跨越障礙並安全潛入雷區、城市房屋、沼澤、密林與崇山峻嶺。" },
  mortar:     { name: "迫擊炮",   chess: "象 (Bishop)·山地曲射", move: "bishop", domain: "land", vehicle: false, allowMtn: true, value: 350,
    desc: "由步兵攜行的輕便曲射火炮，沿斜線移動與攻擊。可進入城市房屋(h)、山地(m)、森林(f)與戰壕(t)提供火力支援！" },
  mtb:        { name: "魚雷快艇", chess: "馬 (Knight)·高速海戰", move: "knight", domain: "water", vehicle: false, noShore: true, value: 340,
    desc: "走「日」字高速穿插的魚雷快艇（如皇家海軍第2魚雷艇支隊與美軍PT艇）。可跨越障礙與暗礁(r)奇襲敵艦！" },
  katyusha:   { name: "喀秋莎火箭炮", chess: "車 (Rook)·飽和齊射", move: "rook", domain: "land", vehicle: true, value: 520,
    desc: "沿直線任意馳騁與轟擊的多管火箭炮車。在平原、公路與鐵路上擁有毀滅性壓制力，但無法進入房屋、山地與森林。" },
  armoredtrain:{ name: "裝甲列車", chess: "后 (Queen)·鐵道堡壘", move: "queen", domain: "land", vehicle: true, value: 640,
    desc: "配備重炮與機槍塔的鋼鐵裝甲列車，沿直線與斜線移動攻擊。在鐵路與平原威力驚人，無法進入山地、森林與房屋。" },
};

const DOMAIN_NAME = { land: "陸", water: "海", air: "空" };

const PIECE_GLYPH = {
  infantry: "步", commando: "突", fighter: "戰", bomber: "轟", tank: "坦",
  sub: "潛", destroyer: "驅", battleship: "艦", carrier: "母", flagship: "旗",
  transport: "運", hq: "司", artillery: "炮", td: "殲", engineer: "工",
  kamikaze: "特", cruiser: "巡", partisan: "游", mortar: "迫", mtb: "艇",
  katyusha: "火", armoredtrain: "列"
};

const PIECE_ART_VARIANTS = {
  tank_germany: true,
  tank_ussr: true,
  tank_uk: true,
  fighter_japan: true,
  fighter_germany: true,
  fighter_us: true,
  fighter_ussr: true,
  bomber_germany: true,
  battleship_japan: true,
  battleship_germany: true
};

function pieceIcon(type, cls, factionKey) {
  const safe = PIECE_DEFS[type] ? type : "infantry";
  const label = (PIECE_DEFS[safe] && PIECE_DEFS[safe].name) || safe;
  const varKey = (factionKey && PIECE_ART_VARIANTS[safe + "_" + factionKey]) ? (safe + "_" + factionKey) : safe;
  return `<img class="picon picon-art ${cls || ""}" src="assets/pieces/${varKey}.jpg?v=20270102c" alt="${label}" decoding="async" draggable="false" />`;
}
