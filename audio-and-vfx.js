/* ==========================================================================
 * 烽煙棋局 · 二戰作戰室音樂合成器、兵種專屬戰鬥音效 & 吃子特效引擎
 * (WWII Procedural Music System, Per-Unit Combat Foley & Capture VFX Engine)
 * - 絕不改動戰鬥地圖渲染 (map-renderer.js)，所有吃子特效獨立繪製於 #vfx-canvas
 * ========================================================================== */
"use strict";

/* ==========================================================================
 * 1. WWII Music & Per-Unit Combat Sound Engine (Web Audio API)
 * ========================================================================== */
const WW2Audio = (function() {
  let ctx = null;
  let sfxEnabled = true;
  let musicEnabled = true;
  let currentTheme = "warroom";
  let musicTimer = null;
  let stepIdx = 0;
  let masterMusicGain = null;

  function ensureCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      masterMusicGain = ctx.createGain();
      masterMusicGain.gain.value = 0.22;
      masterMusicGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(dest, type, f1, f2, dur, vol, delay, filterHz) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t0);
    if (f2 && f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.02, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    if (filterHz) {
      const flt = c.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(filterHz, t0);
      o.connect(flt); flt.connect(g);
    } else {
      o.connect(g);
    }
    g.connect(dest || c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  function noise(dest, dur, cutoff, vol, delay, filterType) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const len = Math.max(64, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.38));
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = filterType || "lowpass";
    flt.frequency.setValueAtTime(cutoff, t0);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(dest || c.destination);
    src.start(t0);
  }

  /* ---------- Faction-Flavored WWII Music Themes ---------- */
  const MUSIC_SCORES = {
    warroom: {
      tempoMs: 420,
      bass:   [110, 0, 110, 0, 98, 0, 110, 0, 87.3, 0, 98, 0, 110, 0, 82.4, 0],
      melody: [0, 0, 220, 0, 261.6, 0, 246.9, 0, 0, 0, 196, 0, 220, 0, 0, 0],
      snare:  [1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0],
    },
    us: {
      tempoMs: 310,
      bass:   [146.8, 0, 110, 0, 146.8, 0, 110, 0, 130.8, 0, 110, 0, 146.8, 110, 146.8, 0],
      melody: [293.7, 0, 329.6, 369.9, 440, 0, 369.9, 0, 392, 0, 369.9, 329.6, 293.7, 0, 0, 0],
      snare:  [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0],
    },
    uk: {
      tempoMs: 330,
      bass:   [130.8, 0, 98, 0, 130.8, 0, 98, 0, 110, 0, 98, 0, 130.8, 0, 98, 0],
      melody: [261.6, 0, 329.6, 0, 392, 329.6, 293.7, 0, 329.6, 0, 293.7, 261.6, 246.9, 0, 261.6, 0],
      snare:  [1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0],
    },
    hk: {
      tempoMs: 350,
      bass:   [110, 0, 82.4, 0, 110, 0, 98, 0, 87.3, 0, 82.4, 0, 110, 0, 82.4, 0],
      melody: [220, 0, 261.6, 293.7, 329.6, 0, 293.7, 261.6, 246.9, 0, 220, 196, 220, 0, 0, 0],
      snare:  [1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1],
    },
    ussr: {
      tempoMs: 300,
      bass:   [110, 110, 0, 110, 130.8, 0, 123.5, 0, 110, 110, 0, 98, 87.3, 0, 82.4, 0],
      melody: [220, 0, 261.6, 329.6, 349.2, 329.6, 293.7, 0, 329.6, 0, 293.7, 261.6, 246.9, 220, 164.8, 0],
      snare:  [1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0],
    },
    china: {
      tempoMs: 340,
      bass:   [110, 0, 146.8, 0, 130.8, 0, 110, 0, 98, 0, 110, 0, 146.8, 0, 110, 0],
      melody: [220, 261.6, 293.7, 0, 329.6, 293.7, 261.6, 0, 293.7, 0, 261.6, 220, 196, 0, 220, 0],
      snare:  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0],
    },
    germany: {
      tempoMs: 295,
      bass:   [98, 0, 98, 98, 116.5, 0, 110, 0, 98, 0, 87.3, 0, 98, 98, 73.4, 0],
      melody: [196, 0, 233.1, 0, 261.6, 233.1, 220, 0, 196, 0, 220, 233.1, 196, 0, 0, 0],
      snare:  [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0],
    },
    japan: {
      tempoMs: 330,
      bass:   [98, 0, 98, 0, 110, 0, 98, 0, 73.4, 0, 98, 0, 110, 0, 98, 0],
      melody: [293.7, 0, 311.1, 0, 392, 0, 311.1, 293.7, 261.6, 0, 233.1, 0, 293.7, 0, 0, 0],
      snare:  [1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0],
    },
  };

  function tickMusic() {
    if (!musicEnabled) return;
    const c = ensureCtx();
    if (!c || c.state !== "running") return;
    const sc = MUSIC_SCORES[currentTheme] || MUSIC_SCORES.warroom;
    const i = stepIdx % sc.bass.length;
    stepIdx++;

    const b = sc.bass[i];
    const m = sc.melody[i];
    const s = sc.snare[i];

    if (b) {
      tone(masterMusicGain, "sawtooth", b, b * 0.995, (sc.tempoMs / 1000) * 1.4, 0.26, 0, 340);
      tone(masterMusicGain, "triangle", b * 0.5, b * 0.5, (sc.tempoMs / 1000) * 1.5, 0.30, 0, 240);
    }
    if (m) {
      const wave = (currentTheme === "china" || currentTheme === "japan") ? "triangle" : "sawtooth";
      tone(masterMusicGain, wave, m, m, (sc.tempoMs / 1000) * 1.35, 0.14, 0, 920);
    }
    if (s) {
      /* Muffled military marching snare / timpani tap */
      noise(masterMusicGain, 0.085, 1400, 0.11, 0, "bandpass");
      tone(masterMusicGain, "sine", 115, 62, 0.09, 0.16, 0);
    }
    if (currentTheme === "warroom" && stepIdx % 16 === 7) {
      /* Faint distant shortwave telegraph pip */
      tone(masterMusicGain, "sine", 880, 880, 0.045, 0.05, 0);
      tone(masterMusicGain, "sine", 880, 880, 0.045, 0.05, 0.09);
    }
  }

  function startMusicLoop() {
    if (musicTimer) clearInterval(musicTimer);
    if (!musicEnabled) return;
    const sc = MUSIC_SCORES[currentTheme] || MUSIC_SCORES.warroom;
    musicTimer = setInterval(tickMusic, sc.tempoMs);
  }

  function setMusicTheme(themeKey) {
    const next = MUSIC_SCORES[themeKey] ? themeKey : "warroom";
    if (currentTheme === next && musicTimer) return;
    currentTheme = next;
    stepIdx = 0;
    if (musicEnabled) startMusicLoop();
  }

  function unlockOnGesture() {
    const c = ensureCtx();
    if (c && musicEnabled && !musicTimer) startMusicLoop();
  }

  function setMusicEnabled(on) {
    musicEnabled = !!on;
    if (musicEnabled) {
      ensureCtx();
      startMusicLoop();
    } else if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function setSfxEnabled(on) { sfxEnabled = !!on; }
  function isMusicEnabled() { return musicEnabled; }
  function isSfxEnabled() { return sfxEnabled; }

  /* ---------- Per-Unit Movement Foley ---------- */
  function playUnitMove(unitType) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    if (["tank", "td", "armoredtrain", "katyusha"].includes(unitType)) {
      /* Armored caterpillar tread rumble */
      noise(c.destination, 0.18, 320, 0.16, 0, "lowpass");
      tone(c.destination, "sawtooth", 72, 55, 0.16, 0.09, 0, 260);
    } else if (["fighter", "bomber", "kamikaze"].includes(unitType)) {
      /* Prop-plane flyby whoosh */
      noise(c.destination, 0.22, 950, 0.11, 0, "bandpass");
      tone(c.destination, "sawtooth", 180, 125, 0.22, 0.07, 0, 520);
    } else if (["battleship", "cruiser", "destroyer", "carrier", "flagship", "transport", "mtb", "sub"].includes(unitType)) {
      /* Naval wake wash / deep hull thrum */
      noise(c.destination, 0.22, 650, 0.12, 0, "bandpass");
      tone(c.destination, "sine", 110, 78, 0.18, 0.08, 0);
    } else {
      /* War-room brass/wooden counter clack + boots */
      tone(c.destination, "triangle", 195, 84, 0.08, 0.14, 0);
      noise(c.destination, 0.05, 1100, 0.09, 0, "lowpass");
    }
  }

  /* ---------- Per-Unit Combat & Capture Foley ---------- */
  function playUnitCapture(unitType) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;

    if (["tank", "td", "armoredtrain"].includes(unitType)) {
      /* High-velocity AP cannon boom + metallic armor clang */
      tone(c.destination, "sawtooth", 150, 32, 0.34, 0.24, 0, 480);
      noise(c.destination, 0.42, 680, 0.34, 0, "lowpass");
      tone(c.destination, "triangle", 980, 420, 0.14, 0.11, 0.06); /* Armor ricochet ping */
    } else if (["artillery", "mortar"].includes(unitType)) {
      /* Descending shell whistle + massive earth-shaking explosion */
      tone(c.destination, "sine", 1150, 340, 0.24, 0.09, 0);
      noise(c.destination, 0.52, 460, 0.36, 0.20, "lowpass");
      tone(c.destination, "sawtooth", 96, 26, 0.42, 0.22, 0.20, 300);
    } else if (unitType === "katyusha") {
      /* Signature Katyusha multi-rocket screeching salvo */
      [0, 0.07, 0.14, 0.21].forEach(d => {
        noise(c.destination, 0.22, 2200, 0.16, d, "bandpass");
        tone(c.destination, "sawtooth", 640, 260, 0.20, 0.08, d, 1200);
      });
      noise(c.destination, 0.48, 520, 0.34, 0.26, "lowpass");
    } else if (unitType === "fighter") {
      /* Aircraft dive + rapid twin autocannon burst */
      [0, 0.055, 0.11, 0.165, 0.22].forEach(d => {
        noise(c.destination, 0.045, 2400, 0.22, d, "bandpass");
        tone(c.destination, "square", 240, 90, 0.04, 0.10, d, 900);
      });
      noise(c.destination, 0.28, 720, 0.22, 0.26, "lowpass");
    } else if (unitType === "bomber" || unitType === "kamikaze") {
      /* Stuka dive siren + double carpet-bomb blast */
      tone(c.destination, "sawtooth", 880, 290, 0.34, 0.10, 0, 1400);
      noise(c.destination, 0.42, 420, 0.34, 0.22, "lowpass");
      noise(c.destination, 0.48, 360, 0.32, 0.36, "lowpass");
      tone(c.destination, "sine", 82, 24, 0.45, 0.26, 0.22);
    } else if (["battleship", "cruiser", "destroyer", "flagship", "carrier"].includes(unitType)) {
      /* Naval 16-inch triple broadside thunder */
      [0, 0.10, 0.20].forEach(d => {
        noise(c.destination, 0.36, 480, 0.28, d, "lowpass");
        tone(c.destination, "sawtooth", 110, 28, 0.32, 0.20, d, 320);
      });
    } else if (unitType === "sub" || unitType === "mtb") {
      /* Sonar ping + underwater torpedo detonation */
      tone(c.destination, "sine", 1240, 1220, 0.22, 0.11, 0);
      noise(c.destination, 0.45, 340, 0.32, 0.18, "lowpass");
      tone(c.destination, "sine", 95, 30, 0.38, 0.22, 0.18);
    } else {
      /* Infantry / Commando / Partisan / Engineer: rifle/SMG burst + grenade */
      [0, 0.06, 0.12].forEach(d => {
        noise(c.destination, 0.04, 2800, 0.20, d, "highpass");
        tone(c.destination, "square", 320, 110, 0.035, 0.08, d, 1100);
      });
      noise(c.destination, 0.30, 620, 0.28, 0.18, "lowpass");
      tone(c.destination, "sawtooth", 130, 38, 0.24, 0.16, 0.18);
    }
  }

  function playEvent(kind) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    if (kind === "select") {
      tone(c.destination, "triangle", 440, 580, 0.045, 0.06, 0);
    } else if (kind === "order") {
      [392, 523.25, 659.25].forEach((f, i) => tone(c.destination, "triangle", f, f, i === 2 ? 0.28 : 0.13, 0.13, i * 0.11));
    } else if (kind === "telegraph") {
      [0, 0.07, 0.14, 0.26].forEach((d, i) => tone(c.destination, "sine", 820, 820, i === 3 ? 0.09 : 0.04, 0.07, d));
    } else if (kind === "win") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(c.destination, "triangle", f, f, 0.26, 0.14, i * 0.13));
    } else if (kind === "lose") {
      [329.63, 293.66, 261.63, 196.0].forEach((f, i) => tone(c.destination, "sawtooth", f, f, 0.28, 0.10, i * 0.15, 600));
    }
  }

  return {
    unlockOnGesture, setMusicTheme, setMusicEnabled, setSfxEnabled,
    isMusicEnabled, isSfxEnabled, playUnitMove, playUnitCapture, playEvent
  };
})();


/* ==========================================================================
 * 2. Per-Unit Signature Capture VFX Engine (Independent #vfx-canvas Overlay)
 * ========================================================================== */
const WW2VFX = (function() {
  let animId = null;

  function playCapture(canvas, fr, fc, tr, tc, sq, unitType) {
    if (!canvas) return;
    if (animId) { cancelAnimationFrame(animId); animId = null; }
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const x1 = (fc + 0.5) * sq, y1 = (fr + 0.5) * sq;
    const x2 = (tc + 0.5) * sq, y2 = (tr + 0.5) * sq;
    const ang = Math.atan2(y2 - y1, x2 - x1);

    const family = ["tank", "td", "armoredtrain"].includes(unitType) ? "armor"
      : ["artillery", "mortar"].includes(unitType) ? "artillery"
      : unitType === "katyusha" ? "katyusha"
      : unitType === "fighter" ? "fighter"
      : (unitType === "bomber" || unitType === "kamikaze") ? "bomber"
      : ["battleship", "cruiser", "destroyer", "flagship", "carrier"].includes(unitType) ? "naval"
      : (unitType === "sub" || unitType === "mtb") ? "torpedo"
      : "infantry";

    /* Pre-seed particles */
    const sparks = Array.from({ length: 22 }, (_, i) => ({
      a: (i / 22) * Math.PI * 2 + (Math.random() - 0.5) * 0.35,
      sp: sq * (0.45 + Math.random() * 0.85),
      sz: 1.6 + Math.random() * 2.8,
      col: i % 3 === 0 ? "#fff5c8" : (i % 3 === 1 ? "#ff9b38" : "#d94326"),
    }));

    const start = performance.now();
    const duration = family === "bomber" || family === "katyusha" || family === "artillery" ? 680 : 540;

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      ctx.clearRect(0, 0, W, H);

      if (family === "armor") {
        /* 1. Muzzle flash + supersonic AP tracer + fiery armor-piercing shockwave */
        if (t < 0.30) {
          const p = t / 0.30;
          const cx = x1 + (x2 - x1) * p, cy = y1 + (y2 - y1) * p;
          /* Muzzle blast */
          ctx.fillStyle = `rgba(255, 224, 130, ${(1 - p) * 0.9})`;
          ctx.beginPath(); ctx.arc(x1, y1, sq * 0.32 * (1 - p * 0.5), 0, Math.PI * 2); ctx.fill();
          /* AP tracer streak */
          ctx.strokeStyle = "#fff1b5";
          ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(cx, cy); ctx.stroke();
        }
        if (t >= 0.22) {
          const b = (t - 0.22) / 0.78;
          /* Scorch ring + fiery burst */
          ctx.strokeStyle = `rgba(255, 170, 62, ${(1 - b) * 0.95})`;
          ctx.lineWidth = 3 * (1 - b) + 1;
          ctx.beginPath(); ctx.arc(x2, y2, sq * (0.18 + b * 0.85), 0, Math.PI * 2); ctx.stroke();

          const g = ctx.createRadialGradient(x2, y2, 1, x2, y2, sq * (0.65 * Math.sin(b * Math.PI * 0.85) + 0.1));
          g.addColorStop(0, `rgba(255, 250, 210, ${(1 - b) * 0.95})`);
          g.addColorStop(0.45, `rgba(255, 128, 36, ${(1 - b) * 0.85})`);
          g.addColorStop(1, "rgba(60, 20, 8, 0)");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(x2, y2, sq * 0.75, 0, Math.PI * 2); ctx.fill();

          for (const sp of sparks) {
            ctx.fillStyle = sp.col;
            ctx.globalAlpha = 1 - b;
            ctx.beginPath();
            ctx.arc(x2 + Math.cos(sp.a) * sp.sp * b, y2 + Math.sin(sp.a) * sp.sp * b, sp.sz * (1 - b * 0.5), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      } else if (family === "artillery") {
        /* 2. High-arcing parabolic artillery shell + earth-shaking shockwave */
        const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - sq * 1.4;
        if (t < 0.42) {
          const p = t / 0.42;
          const qx = (1 - p) * (1 - p) * x1 + 2 * (1 - p) * p * mx + p * p * x2;
          const qy = (1 - p) * (1 - p) * y1 + 2 * (1 - p) * p * my + p * p * y2;
          ctx.strokeStyle = `rgba(255, 215, 130, ${0.85 - p * 0.3})`;
          ctx.lineWidth = 2.4;
          ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, qx, qy); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#fff4cc";
          ctx.beginPath(); ctx.arc(qx, qy, 4.2, 0, Math.PI * 2); ctx.fill();
        }
        if (t >= 0.36) {
          const b = (t - 0.36) / 0.64;
          /* Double concentric concussion rings */
          [0.95, 0.62].forEach((mult, idx) => {
            ctx.strokeStyle = idx === 0 ? `rgba(255, 196, 110, ${(1 - b) * 0.88})` : `rgba(230, 92, 46, ${(1 - b) * 0.9})`;
            ctx.lineWidth = 3.5 * (1 - b) + 1;
            ctx.beginPath(); ctx.arc(x2, y2, sq * (0.15 + b * mult), 0, Math.PI * 2); ctx.stroke();
          });
          /* Smoke & flame plume */
          const g = ctx.createRadialGradient(x2, y2, 2, x2, y2, sq * (0.35 + b * 0.65));
          g.addColorStop(0, `rgba(255, 240, 180, ${(1 - b) * 0.9})`);
          g.addColorStop(0.5, `rgba(218, 92, 34, ${(1 - b) * 0.78})`);
          g.addColorStop(1, `rgba(42, 36, 30, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(x2, y2, sq * 0.95, 0, Math.PI * 2); ctx.fill();
        }
      } else if (family === "katyusha") {
        /* 3. Five-rocket Katyusha salvo with fiery tails + staggered fireballs */
        const offsets = [-14, -7, 0, 7, 14];
        offsets.forEach((off, i) => {
          const delay = i * 0.06;
          const lt = Math.max(0, Math.min(1, (t - delay) / 0.68));
          if (lt <= 0) return;
          const tx = x2 + off * 0.9, ty = y2 + ((i % 2 === 0 ? -1 : 1) * 7);
          if (lt < 0.48) {
            const p = lt / 0.48;
            const cx = x1 + (tx - x1) * p, cy = y1 + (ty - y1) * p;
            ctx.strokeStyle = `rgba(235, 228, 210, ${(1 - p * 0.4) * 0.55})`;
            ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(cx, cy); ctx.stroke();
            ctx.fillStyle = "#ffae34";
            ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
          } else {
            const b = (lt - 0.48) / 0.52;
            const g = ctx.createRadialGradient(tx, ty, 1, tx, ty, sq * 0.45 * (0.4 + b));
            g.addColorStop(0, `rgba(255, 245, 200, ${(1 - b) * 0.92})`);
            g.addColorStop(0.5, `rgba(255, 110, 28, ${(1 - b) * 0.85})`);
            g.addColorStop(1, "rgba(30, 22, 16, 0)");
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(tx, ty, sq * 0.55, 0, Math.PI * 2); ctx.fill();
          }
        });
      } else if (family === "fighter") {
        /* 4. Fighter swooping shadow + twin wing-mounted autocannon tracer strafing */
        const px = x1 + (x2 - x1) * (t * 1.25 - 0.1);
        const py = y1 + (y2 - y1) * (t * 1.25 - 0.1);
        const nx = -Math.sin(ang) * 7, ny = Math.cos(ang) * 7;

        /* Twin tracer streams */
        if (t < 0.62) {
          ctx.strokeStyle = `rgba(255, 232, 128, ${0.95 - t})`;
          ctx.lineWidth = 2.0;
          ctx.setLineDash([8, 6]);
          [-1, 1].forEach(s => {
            ctx.beginPath();
            ctx.moveTo(x1 + nx * s, y1 + ny * s);
            ctx.lineTo(x2 + nx * s * 0.4, y2 + ny * s * 0.4);
            ctx.stroke();
          });
          ctx.setLineDash([]);
        }
        /* Sweeping aircraft silhouette */
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.fillStyle = `rgba(14, 18, 22, ${Math.sin(t * Math.PI) * 0.72})`;
        ctx.beginPath();
        ctx.moveTo(16, 0); ctx.lineTo(2, -3); ctx.lineTo(-2, -18); ctx.lineTo(-7, -18);
        ctx.lineTo(-5, -3); ctx.lineTo(-15, -2); ctx.lineTo(-18, -7); ctx.lineTo(-20, 0);
        ctx.lineTo(-18, 7); ctx.lineTo(-15, 2); ctx.lineTo(-5, 3); ctx.lineTo(-7, 18);
        ctx.lineTo(-2, 18); ctx.lineTo(2, 3); ctx.closePath();
        ctx.fill();
        ctx.restore();

        /* Impact sparks at target */
        if (t > 0.25) {
          const b = (t - 0.25) / 0.75;
          for (const sp of sparks.slice(0, 14)) {
            ctx.fillStyle = sp.col;
            ctx.globalAlpha = 1 - b;
            ctx.beginPath();
            ctx.arc(x2 + Math.cos(sp.a) * sp.sp * 0.7 * b, y2 + Math.sin(sp.a) * sp.sp * 0.7 * b, sp.sz, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      } else if (family === "bomber") {
        /* 5. Heavy bomber sweep + triple carpet-bomb fireballs */
        const pts = [
          { x: x2 - Math.cos(ang) * sq * 0.26, y: y2 - Math.sin(ang) * sq * 0.26, d: 0.14 },
          { x: x2, y: y2, d: 0.28 },
          { x: x2 + Math.cos(ang) * sq * 0.26, y: y2 + Math.sin(ang) * sq * 0.26, d: 0.42 },
        ];
        pts.forEach(p => {
          if (t < p.d) return;
          const b = Math.min(1, (t - p.d) / 0.56);
          const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, sq * (0.28 + b * 0.52));
          g.addColorStop(0, `rgba(255, 250, 215, ${(1 - b) * 0.95})`);
          g.addColorStop(0.42, `rgba(255, 118, 28, ${(1 - b) * 0.88})`);
          g.addColorStop(0.75, `rgba(72, 48, 36, ${(1 - b) * 0.65})`);
          g.addColorStop(1, "rgba(20, 16, 14, 0)");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, sq * 0.85, 0, Math.PI * 2); ctx.fill();
        });
      } else if (family === "naval") {
        /* 6. Naval triple broadside arcs + towering white/gold sea-blast plumes */
        [-8, 0, 8].forEach((off, idx) => {
          const lt = Math.max(0, Math.min(1, (t - idx * 0.06) / 0.85));
          if (lt < 0.34) {
            const p = lt / 0.34;
            const cx = x1 + (x2 + off - x1) * p, cy = y1 + (y2 + off * 0.5 - y1) * p;
            ctx.strokeStyle = "#ffd980";
            ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(cx, cy); ctx.stroke();
          } else {
            const b = (lt - 0.34) / 0.66;
            ctx.strokeStyle = `rgba(182, 224, 244, ${(1 - b) * 0.88})`;
            ctx.lineWidth = 3 * (1 - b) + 1;
            ctx.beginPath(); ctx.arc(x2 + off, y2 + off * 0.4, sq * (0.15 + b * 0.72), 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = `rgba(255, 210, 120, ${(1 - b) * 0.72})`;
            ctx.beginPath(); ctx.arc(x2 + off, y2 + off * 0.4, sq * 0.34 * (1 - b * 0.3), 0, Math.PI * 2); ctx.fill();
          }
        });
      } else if (family === "torpedo") {
        /* 7. Submarine / MTB frothy white torpedo wake + sonar ping + geyser */
        const p = Math.min(1, t / 0.42);
        const cx = x1 + (x2 - x1) * p, cy = y1 + (y2 - y1) * p;
        /* Sonar ring at target */
        ctx.strokeStyle = `rgba(92, 224, 198, ${(1 - t) * 0.85})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(x2, y2, sq * (0.2 + t * 0.8), 0, Math.PI * 2); ctx.stroke();
        /* Bubble wake */
        ctx.strokeStyle = `rgba(215, 245, 255, ${0.85 * (1 - t * 0.6)})`;
        ctx.lineWidth = 3.5;
        ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(cx, cy); ctx.stroke();
        ctx.setLineDash([]);
        if (t >= 0.38) {
          const b = (t - 0.38) / 0.62;
          const g = ctx.createRadialGradient(x2, y2, 1, x2, y2, sq * (0.3 + b * 0.65));
          g.addColorStop(0, `rgba(238, 252, 255, ${(1 - b) * 0.95})`);
          g.addColorStop(0.5, `rgba(110, 200, 228, ${(1 - b) * 0.78})`);
          g.addColorStop(1, "rgba(20, 60, 80, 0)");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(x2, y2, sq * 0.9, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        /* 8. Infantry / Commando / Partisan / Engineer: rifle tracer burst + grenade flash */
        if (t < 0.38) {
          ctx.strokeStyle = `rgba(255, 232, 148, ${1 - t * 2})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 5]);
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.setLineDash([]);
        }
        if (t >= 0.20) {
          const b = (t - 0.20) / 0.80;
          ctx.strokeStyle = `rgba(255, 165, 68, ${(1 - b) * 0.9})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(x2, y2, sq * (0.16 + b * 0.65), 0, Math.PI * 2); ctx.stroke();
          for (const sp of sparks.slice(0, 14)) {
            ctx.fillStyle = sp.col;
            ctx.globalAlpha = 1 - b;
            ctx.beginPath();
            ctx.arc(x2 + Math.cos(sp.a) * sp.sp * 0.62 * b, y2 + Math.sin(sp.a) * sp.sp * 0.62 * b, sp.sz * 0.9, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }

      if (t < 1) {
        animId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, W, H);
        animId = null;
      }
    }
    animId = requestAnimationFrame(frame);
  }

  return { playCapture };
})();
