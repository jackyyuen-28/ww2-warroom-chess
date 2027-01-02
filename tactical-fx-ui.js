/* ==========================================================================
 * 烽煙棋局 · 電影級對決橫幅、1940 戰時報紙號外 & 動態戰場天氣粒子引擎
 * (Tactical Clash Cut-in, 1940s Wartime Newspaper AAR & Dynamic Weather Layer)
 * - 完全獨立於 map-renderer.js，絕不改動戰鬥地圖底圖
 * ========================================================================== */
"use strict";

/* ==========================================================================
 * 1. Tactical Clash Cut-in Banner (Advance Wars / HoI4 Filmstrip Style)
 * ========================================================================== */
const ClashCutin = (function() {
  let hideTimer = null;
  let enabled = true;

  function setEnabled(v) { enabled = !!v; }
  function isEnabled() { return enabled; }

  function show(attacker, defender, stObj) {
    if (!enabled || !attacker || !defender) return;
    /* Trigger on hero units or heavy/signature WWII units so gameplay stays snappy */
    const heavy = ["tank", "td", "battleship", "carrier", "flagship", "bomber", "fighter", "artillery", "katyusha", "armoredtrain", "sub", "kamikaze", "hq"];
    const isHero = !!(window.heroSystemEnabled && (attacker.hero || defender.hero));
    if (!isHero && !heavy.includes(attacker.type)) return;

    const host = document.getElementById("clash-cutin-banner");
    if (!host) return;

    const atkFac = attacker.side === "player" ? (stObj.playerFaction || "us") : (stObj.aiFaction || "germany");
    const defFac = defender.side === "player" ? (stObj.playerFaction || "us") : (stObj.aiFaction || "germany");

    const atkHero = (window.heroSystemEnabled && attacker.hero && typeof WW2_HEROES !== "undefined") ? WW2_HEROES[attacker.hero] : null;
    const defHero = (window.heroSystemEnabled && defender.hero && typeof WW2_HEROES !== "undefined") ? WW2_HEROES[defender.hero] : null;

    const atkName = (typeof getFactionUnitName === "function") ? getFactionUnitName(attacker.type, atkFac) : (PIECE_DEFS[attacker.type]?.name || attacker.type);
    const defName = (typeof getFactionUnitName === "function") ? getFactionUnitName(defender.type, defFac) : (PIECE_DEFS[defender.type]?.name || defender.type);

    const atkImg = atkHero && typeof getHeroPortraitUrl === "function" && getHeroPortraitUrl(atkHero.id)
      ? getHeroPortraitUrl(atkHero.id)
      : (typeof getUnitPhotoUrl === "function" ? getUnitPhotoUrl(attacker.type, atkFac) : "");
    const defImg = defHero && typeof getHeroPortraitUrl === "function" && getHeroPortraitUrl(defHero.id)
      ? getHeroPortraitUrl(defHero.id)
      : (typeof getUnitPhotoUrl === "function" ? getUnitPhotoUrl(defender.type, defFac) : "");

    const quote = atkHero ? atkHero.quote : (attacker.side === "player" ? "「精準命中目標！繼續推進！」" : "「敵軍主力發動猛烈突擊！」");

    host.innerHTML = `
      <div class="clash-side clash-atk ${attacker.side === "ai" ? "is-ai" : "is-player"}">
        ${atkImg ? `<div class="clash-thumb"><img src="${atkImg}" referrerpolicy="no-referrer" onerror="this.parentElement.style.display='none'"/></div>` : ""}
        <div class="clash-meta">
          <div class="clash-tag">${attacker.side === "player" ? "我軍突擊" : "敵軍進攻"}${atkHero ? " · ★ " + atkHero.short : ""}</div>
          <div class="clash-unit">${atkName}</div>
          <div class="clash-quote">${quote.slice(0, 26)}</div>
        </div>
      </div>
      <div class="clash-vs">⚔</div>
      <div class="clash-side clash-def ${defender.side === "ai" ? "is-ai" : "is-player"}">
        <div class="clash-meta" style="text-align:right">
          <div class="clash-tag">${defender.side === "player" ? "我軍受損" : "敵軍目標"}${defHero ? " · " + defHero.short : ""}</div>
          <div class="clash-unit">${defName}</div>
          <div class="clash-kia-stamp">擊破 · DESTROYED</div>
        </div>
        ${defImg ? `<div class="clash-thumb defeated"><img src="${defImg}" referrerpolicy="no-referrer" onerror="this.parentElement.style.display='none'"/></div>` : ""}
      </div>`;

    host.classList.remove("hidden", "fade-out");
    void host.offsetWidth;
    host.classList.add("visible");

    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      host.classList.add("fade-out");
      setTimeout(() => host.classList.remove("visible", "fade-out"), 260);
    }, 1050);
  }

  return { show, setEnabled, isEnabled };
})();


/* ==========================================================================
 * 2. 1940s Wartime Newspaper After-Action Report (HoI4 Inspired)
 * ========================================================================== */
const NewspaperAAR = (function() {
  const MASTHEADS = {
    us:      { paper: "THE STARS AND STRIPES", sub: "美軍戰地特別號外 · ALLIED WAR EDITION" },
    uk:      { paper: "THE LONDON WAR GAZETTE", sub: "大英帝國戰時號外 · WHITEHALL DISPATCH" },
    hk:      { paper: "香江戰時號外 · HONG KONG DISPATCH", sub: "1941 香港防禦戰前線特刊" },
    ussr:    { paper: "ПРАВДА · 真理報前線號外", sub: "蘇聯紅軍最高統帥部戰報" },
    china:   { paper: "大公報 · 抗戰前線號外", sub: "中華民國戰區長官部戰報" },
    germany: { paper: "SIGNAL · 國防軍戰線特報", sub: "OKW 最高統帥部公報" },
    japan:   { paper: "大本營發表 · 戰時號外", sub: "帝國陸海軍戰況特報" },
    france:  { paper: "COMBAT · 自由法國戰報", sub: "法蘭西解放前線特刊 · ÉDITION SPÉCIALE" },
  };

  function computeGrade(stObj, isWin) {
    if (!isWin) return { grade: "F", label: "戰線失守" };
    const limit = stObj.battle.turnLimit || 30;
    const losses = (stObj.captured?.ai || []).length;
    const kind = stObj.battle.kind || "destroy";
    if (kind === "survive") {
      if (losses <= 3) return { grade: "S", label: "鐵血死守" };
      if (losses <= 6) return { grade: "A", label: "固若金湯" };
      return { grade: "B", label: "浴血守成" };
    }
    if (kind === "evac") {
      if (losses <= 3) return { grade: "S", label: "奇蹟撤離" };
      if (losses <= 6) return { grade: "A", label: "有序轉進" };
      return { grade: "B", label: "突圍成功" };
    }
    if (stObj.playerTurns <= Math.ceil(limit * 0.55) && losses <= 3) return { grade: "S", label: "閃擊名將" };
    if (stObj.playerTurns <= Math.ceil(limit * 0.80) && losses <= 6) return { grade: "A", label: "傑出指揮" };
    return { grade: "B", label: "艱苦克敵" };
  }

  function renderHTML(stObj, end, promoHtml) {
    const fKey = stObj.playerFaction || "us";
    const mh = MASTHEADS[fKey] || MASTHEADS.us;
    const isWin = end.result === "win";
    const g = computeGrade(stObj, isWin);
    const enemyKilled = (stObj.captured?.player || []).length;
    const playerLost  = (stObj.captured?.ai || []).length;

    /* Find MVP surviving player unit */
    const aliveP = piecesOf(stObj, "player");
    let mvp = aliveP.find(p => p.vet && p.hero) || aliveP.find(p => p.vet) || aliveP.find(p => p.hero) || aliveP[0];
    const mvpName = mvp ? ((typeof getFactionUnitName === "function") ? getFactionUnitName(mvp.type, fKey) : PIECE_DEFS[mvp.type]?.name) : "前線全體官兵";
    const mvpHero = (mvp && mvp.hero && typeof WW2_HEROES !== "undefined") ? WW2_HEROES[mvp.hero] : null;
    const mvpPortrait = mvpHero && typeof renderHeroPortraitHTML === "function" ? renderHeroPortraitHTML(mvpHero, 66) : "";

    const headline = isWin
      ? `${stObj.battle.name}大捷！${stObj.battle.playerSide}突破戰線`
      : `${stObj.battle.name}激戰失利 · 戰局陷入危急`;

    const crestHtml = (typeof renderFactionCrestHTML === "function") ? renderFactionCrestHTML(fKey, 48) : "";
    return `
      <div class="wartime-newspaper news-faction-${fKey} ${isWin ? "news-win" : "news-lose"}">
        <div class="news-masthead">
          <div class="news-meta-line"><span>EXTRA EDITION · ${stObj.battle.year}</span><span>${stObj.battle.location}</span><span>NO. ${Math.max(1, stObj.playerTurns)}</span></div>
          <div class="news-title-row">${crestHtml}<div class="news-paper-title">${mh.paper}</div></div>
          <div class="news-paper-sub">${mh.sub}</div>
        </div>
        <div class="news-headline-row">
          <div class="news-headline">${headline}</div>
          <div class="news-grade-stamp grade-${g.grade}"><b>${g.grade}</b><span>${g.label}</span></div>
        </div>
        <div class="news-columns">
          <div class="news-col-main">
            <p class="news-lead"><b>【前線急電】</b>${end.reason}</p>
            <p class="news-body">${stObj.battle.resultText[isWin ? "win" : "lose"]}</p>
            <div class="news-stats-strip">
              <div><small>作戰回合</small><b>${stObj.playerTurns}</b></div>
              <div><small>殲滅敵軍</small><b>${enemyKilled}</b></div>
              <div><small>我軍戰損</small><b>${playerLost}</b></div>
              <div><small>剩餘戰意</small><b>${stObj.cp || 0} CP</b></div>
            </div>
          </div>
          <div class="news-col-side">
            <div class="news-mvp-box">
              <div class="news-mvp-title">本戰授勳 MVP</div>
              <div class="news-mvp-body">
                ${mvpPortrait}
                <div>
                  <b>${mvpHero ? mvpHero.name : mvpName}</b>
                  <small>${mvpHero ? mvpName : (mvp?.vet ? "★ 晉升王牌老兵" : "堅守戰線")}</small>
                </div>
              </div>
            </div>
          </div>
        </div>
        ${promoHtml || ""}
        ${(function() {
          const q = (typeof window.BATTLE_QUOTES !== "undefined" && window.BATTLE_QUOTES[stObj.bid]) ? window.BATTLE_QUOTES[stObj.bid] : null;
          if (!q) return "";
          return `<div class="news-quote-strip">「${q.zh}」<span>—— ${q.by}</span></div>`;
        })()}
        <div class="news-history-box">
          <h4>歷史檔案回顧 · HISTORICAL TAKEAWAY</h4>
          ${(function() {
            const edu = (typeof window.getBattleEdu === "function") ? window.getBattleEdu(stObj.bid) : null;
            if (!edu) return `<p>${stObj.battle.history}</p>`;
            return `<p><b>中文：</b>${edu.zh}</p>
              <p style="margin-top:5px"><b>English:</b> ${edu.en}</p>
              <p style="margin-top:5px;color:#5a3e10"><b>歷史啟示 / Lesson：</b>${edu.lessonZh} / ${edu.lessonEn}</p>
              ${edu.factZh ? `<p style="margin-top:4px;font-style:italic"><b>Did You Know?</b> ${edu.factZh} — ${edu.factEn || ""}</p>` : ""}`;
          })()}
        </div>
      </div>`;
  }

  return { renderHTML };
})();


/* ==========================================================================
 * 3. Dynamic Atmospheric Weather & Lingering Battle Smoke Layer
 * ========================================================================== */
const WeatherLayer = (function() {
  let rafId = null;
  let particles = [];
  let smokes = [];
  let mode = "none";
  let canvasRef = null;

  function detectMode(battle) {
    if (!battle) return "none";
    const key = `${battle.theme || ""} ${battle.id || ""} ${battle.name || ""}`.toLowerCase();
    const hasSnow = (battle.terrain || []).some(row => row.includes("w") || row.includes("i"));
    if (hasSnow || /winter|snow|stalingrad|moscow|leningrad|bulge|finland|suomussalmi|narvik|northcape/.test(key)) return "snow";
    const hasDesert = (battle.terrain || []).some(row => row.includes("d"));
    if (hasDesert || /alamein|tobruk|africa|desert|kasserine|tunisia|gazala|compass|crusader/.test(key)) return "sand";
    if (/dunkirk|atlantic|hk_|guadalcanal|imphal|kohima|burma|singapore|malaya|leyte|monsoon|bataan/.test(key)) return "rain";
    return "embers";
  }

  function start(canvas, battle) {
    stop();
    if (!canvas || !battle) return;
    canvasRef = canvas;
    mode = detectMode(battle);
    smokes = [];
    const W = canvas.width || 600, H = canvas.height || 480;
    const count = mode === "snow" ? 55 : (mode === "rain" ? 48 : (mode === "sand" ? 36 : 20));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: mode === "snow" ? (-0.35 - Math.random() * 0.45)
        : mode === "rain" ? (-0.9 - Math.random() * 0.6)
        : mode === "sand" ? (1.1 + Math.random() * 1.4)
        : (0.15 - Math.random() * 0.3),
      vy: mode === "snow" ? (0.45 + Math.random() * 0.65)
        : mode === "rain" ? (3.2 + Math.random() * 2.2)
        : mode === "sand" ? (0.18 + Math.random() * 0.25)
        : (-0.25 - Math.random() * 0.35),
      sz: mode === "snow" ? (1.2 + Math.random() * 2.0)
        : mode === "rain" ? (8 + Math.random() * 7)
        : (1.2 + Math.random() * 1.8),
      a: 0.16 + Math.random() * 0.32,
    }));

    function tick() {
      if (!canvasRef) return;
      const ctx = canvasRef.getContext("2d");
      const cw = canvasRef.width, ch = canvasRef.height;
      ctx.clearRect(0, 0, cw, ch);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -12) p.x = cw + 8;
        if (p.x > cw + 12) p.x = -8;
        if (p.y < -12) p.y = ch + 8;
        if (p.y > ch + 12) p.y = -8;

        if (mode === "snow") {
          ctx.fillStyle = `rgba(236, 244, 255, ${p.a})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2); ctx.fill();
        } else if (mode === "rain") {
          ctx.strokeStyle = `rgba(190, 218, 232, ${p.a * 0.68})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.vx * 2.2, p.y + p.sz); ctx.stroke();
        } else if (mode === "sand") {
          ctx.fillStyle = `rgba(235, 206, 148, ${p.a * 0.72})`;
          ctx.fillRect(p.x, p.y, p.sz * 2.4, 1.1);
        } else {
          /* Subtle rising war-front ember sparks */
          ctx.fillStyle = `rgba(255, 168, 82, ${p.a * 0.65})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.sz * 0.75, 0, Math.PI * 2); ctx.fill();
        }
      }

      /* Lingering battlefield smoke from recent captures */
      for (let i = smokes.length - 1; i >= 0; i--) {
        const s = smokes[i];
        s.life -= 0.008;
        s.y -= 0.22;
        s.x += 0.14;
        s.r += 0.12;
        if (s.life <= 0) { smokes.splice(i, 1); continue; }
        const g = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r);
        g.addColorStop(0, `rgba(55, 50, 44, ${s.life * 0.42})`);
        g.addColorStop(1, "rgba(30, 28, 24, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  function addBattleSmoke(r, c, sq) {
    const cx = (c + 0.5) * sq, cy = (r + 0.5) * sq;
    for (let i = 0; i < 4; i++) {
      smokes.push({
        x: cx + (Math.random() - 0.5) * sq * 0.35,
        y: cy + (Math.random() - 0.5) * sq * 0.35,
        r: sq * (0.22 + Math.random() * 0.18),
        life: 0.95 + Math.random() * 0.35,
      });
    }
  }

  function stop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (canvasRef) {
      const ctx = canvasRef.getContext("2d");
      ctx.clearRect(0, 0, canvasRef.width, canvasRef.height);
    }
    particles = [];
    smokes = [];
  }

  return { start, stop, addBattleSmoke };
})();
