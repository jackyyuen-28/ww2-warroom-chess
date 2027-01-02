/* ==========================================================================
 * 烽煙棋局 · 真實公有領域古典交響配樂系統、擬真戰鬥音效 & 兵種專屬吃子特效引擎
 * (Public-Domain Classical Orchestral Music, Multi-Layer Combat Foley & VFX)
 * - 採用 Wikimedia Commons 真實免版權古典交響樂錄音（自動附帶離線 Web Audio 備援）
 * - 絕不改動戰鬥地圖渲染 (map-renderer.js)，吃子特效獨立繪製於 #vfx-canvas
 * ========================================================================== */
"use strict";

/* ==========================================================================
 * 1. Real Public-Domain Classical Orchestral Music + Rich Combat Foley Engine
 * ========================================================================== */
const WW2Audio = (function() {
  let ctx = null;
  let sfxEnabled = true;
  let musicEnabled = true;
  let currentTheme = "warroom";
  let currentTrackIdx = 0;
  let unlocked = false;

  /* Real Public-Domain Classical Orchestral & Folk Recordings (Wikimedia Commons) */
  const CLASSICAL_PLAYLIST = [
    { key: "warroom",  title: "貝多芬 · 第七號交響曲〈第二樂章〉",      url: "https://upload.wikimedia.org/wikipedia/commons/0/0c/JOHN_MICHEL_CELLO-BEETHOVEN_SYMPHONY_7_Allegretto.ogg" },
    { key: "us",       title: "德伏札克 · 第九號〈新世界〉交響曲",        url: "https://upload.wikimedia.org/wikipedia/commons/b/bd/Antonin_Dvorak_-_symphony_no._9_in_e_minor_%27from_the_new_world%27%2C_op._95_-_iii._molto_vivace.ogg" },
    { key: "us_march", title: "蘇沙 · 〈星條旗永不落〉進行曲",            url: "https://commons.wikimedia.org/wiki/Special:FilePath/John_Philip_Sousa_-_Stars_and_Stripes_Forever.ogg" },
    { key: "uk",       title: "霍爾斯特 · 行星組曲〈火星：戰爭使者〉",    url: "https://upload.wikimedia.org/wikipedia/commons/5/54/Gustav_Holst_-_the_planets%2C_op._32_-_i._mars%2C_the_bringer_of_war.ogg" },
    { key: "uk_march", title: "艾爾加 · 〈威風凜凜〉進行曲",              url: "https://commons.wikimedia.org/wiki/Special:FilePath/Pomp_and_Circumstance.ogg" },
    { key: "hk",       title: "蘇格蘭風笛 · 〈勇者蘇格蘭〉(香港駐軍)",    url: "https://commons.wikimedia.org/wiki/Special:FilePath/Scotland_the_Brave_-_United_States_Air_Force_Pipe_Band.oga" },
    { key: "france",   title: "法國國歌 · 〈馬賽曲〉",                    url: "https://commons.wikimedia.org/wiki/Special:FilePath/La_Marseillaise.ogg" },
    { key: "fr_bizet", title: "比才 · 〈卡門〉第一幕前奏曲",              url: "https://commons.wikimedia.org/wiki/Special:FilePath/Carmen_-_Prelude_to_Act_1.ogg" },
    { key: "ussr",     title: "柴可夫斯基 · 〈1812 序曲〉",               url: "https://upload.wikimedia.org/wikipedia/commons/0/04/Pyotr_Ilyich_Tchaikovsky_-_1812_overture.ogg" },
    { key: "ussr_folk",title: "俄羅斯民謠 · 〈卡林卡 (Kalinka)〉",        url: "https://commons.wikimedia.org/wiki/Special:FilePath/Kalinka.ogg" },
    { key: "china",    title: "華彥鈞 · 二胡名曲〈二泉映月〉",            url: "https://commons.wikimedia.org/wiki/Special:FilePath/%E4%BA%8C%E6%B3%89%E6%98%A0%E6%9C%88.ogg" },
    { key: "cn_river", title: "東北民樂 · 二胡〈江河水〉",                url: "https://commons.wikimedia.org/wiki/Special:FilePath/%E6%B1%9F%E6%B2%B3%E6%B0%B4.ogg" },
    { key: "cn_fate",  title: "貝多芬 · 第五號〈命運〉交響曲",            url: "https://upload.wikimedia.org/wikipedia/commons/5/5b/Ludwig_van_Beethoven_-_Symphonie_5_c-moll_-_1._Allegro_con_brio.ogg" },
    { key: "germany",  title: "華格納 · 〈女武神的騎行〉",                url: "https://upload.wikimedia.org/wikipedia/commons/2/29/Richard_Wagner_-_Ride_of_the_Valkyries.ogg" },
    { key: "japan",    title: "日本十三弦箏 · 〈傳統古箏獨奏〉",          url: "https://commons.wikimedia.org/wiki/Special:FilePath/Koto_performance.ogg" },
    { key: "jp_dark",  title: "穆索斯基 · 〈荒山之夜〉",                  url: "https://upload.wikimedia.org/wikipedia/commons/c/ca/Modest_Mussorgsky_-_night_on_bald_mountain.ogg" },
    { key: "crisis",   title: "威爾第 · 安魂曲〈震怒之日 Dies Irae〉",    url: "https://commons.wikimedia.org/wiki/Special:FilePath/ICBSA_Verdi_-_Messa_da_requiem_parte_03,_Dies_irae.ogg" },
  ];

  const KEY_TO_IDX = {};
  CLASSICAL_PLAYLIST.forEach((t, i) => { KEY_TO_IDX[t.key] = i; });
  const THEME_TO_IDX = {
    warroom: KEY_TO_IDX.warroom, us: KEY_TO_IDX.us, uk: KEY_TO_IDX.uk, hk: KEY_TO_IDX.hk,
    france: KEY_TO_IDX.france, ussr: KEY_TO_IDX.ussr, china: KEY_TO_IDX.china,
    germany: KEY_TO_IDX.germany, japan: KEY_TO_IDX.japan, crisis: KEY_TO_IDX.crisis
  };

  let bgmAudio = null;
  let usingSynthFallback = false;
  let synthTimer = null;
  let synthStep = 0;
  let masterMusicGain = null;

  function ensureCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      masterMusicGain = ctx.createGain();
      masterMusicGain.gain.value = 0.18;
      masterMusicGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function updateTrackPills() {
    const tr = CLASSICAL_PLAYLIST[currentTrackIdx] || CLASSICAL_PLAYLIST[0];
    const label = musicEnabled
      ? (usingSynthFallback ? `♪ ${tr.title} (合成備援)` : `♪ ${tr.title}`)
      : "♪ 音樂已暫停";
    ["music-track-map", "music-track-game"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = label;
    });
  }

  function stopSynthFallback() {
    if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
  }

  function startSynthFallback() {
    usingSynthFallback = true;
    stopSynthFallback();
    updateTrackPills();
    if (!musicEnabled) return;
    /* 8 culturally distinct scales for offline / Safari synth fallback */
    const SCALES = {
      china:   { bass: [146.8, 0, 146.8, 0, 110, 0, 146.8, 0], mel: [293.7, 329.6, 392.0, 440.0, 493.9, 440.0, 392.0, 0], wave: "triangle" },
      japan:   { bass: [146.8, 0, 0, 155.6, 146.8, 0, 110, 0], mel: [293.7, 311.1, 392.0, 440.0, 466.2, 440.0, 311.1, 0], wave: "sine" },
      hk:      { bass: [146.8, 146.8, 146.8, 146.8, 146.8, 146.8, 146.8, 146.8], mel: [293.7, 329.6, 369.9, 440.0, 493.9, 440.0, 369.9, 329.6], wave: "sawtooth" },
      ussr:    { bass: [110, 0, 164.8, 0, 110, 0, 146.8, 0], mel: [220, 261.6, 293.7, 329.6, 349.2, 329.6, 261.6, 0], wave: "sawtooth" },
      germany: { bass: [98, 0, 98, 0, 110, 0, 82.4, 0], mel: [196, 233.1, 293.7, 233.1, 220, 196, 174.6, 0], wave: "sawtooth" },
      france:  { bass: [130.8, 0, 196, 0, 130.8, 0, 174.6, 0], mel: [261.6, 261.6, 329.6, 392.0, 523.3, 440.0, 392.0, 0], wave: "triangle" },
      uk:      { bass: [110, 0, 110, 0, 98, 0, 87.3, 0], mel: [220, 246.9, 293.7, 329.6, 293.7, 246.9, 220, 0], wave: "triangle" },
      us:      { bass: [130.8, 0, 146.8, 0, 164.8, 0, 196, 0], mel: [261.6, 329.6, 392.0, 329.6, 293.7, 392.0, 261.6, 0], wave: "triangle" },
      crisis:  { bass: [110, 103.8, 98, 92.5, 110, 103.8, 98, 82.4], mel: [440, 415.3, 392, 370, 349.2, 329.6, 293.7, 220], wave: "sawtooth" },
    };
    const sc = SCALES[currentTheme] || SCALES.uk;
    synthTimer = setInterval(() => {
      if (!musicEnabled) return;
      const c = ensureCtx();
      if (!c || c.state !== "running") return;
      const i = synthStep++ % sc.bass.length;
      if (sc.bass[i]) tone(masterMusicGain, sc.wave, sc.bass[i], sc.bass[i], 0.44, 0.16, 0, 340);
      if (sc.mel[i])  tone(masterMusicGain, sc.wave, sc.mel[i], sc.mel[i], 0.40, 0.11, 0, 920);
      if (i % 4 === 0) noise(masterMusicGain, 0.08, 1200, 0.08, 0, "bandpass");
    }, 360);
  }

  function playClassicalIndex(idx) {
    currentTrackIdx = ((idx % CLASSICAL_PLAYLIST.length) + CLASSICAL_PLAYLIST.length) % CLASSICAL_PLAYLIST.length;
    const track = CLASSICAL_PLAYLIST[currentTrackIdx];
    updateTrackPills();
    if (!musicEnabled || !unlocked) return;

    /* Check browser OGG support; if unsupported (e.g. legacy Safari), use seamless synth fallback */
    if (!bgmAudio) {
      bgmAudio = new Audio();
      bgmAudio.loop = true;
      bgmAudio.volume = 0.34;
      bgmAudio.preload = "none";
      bgmAudio.addEventListener("error", () => {
        if (musicEnabled) startSynthFallback();
      });
    }
    if (!bgmAudio.canPlayType("audio/ogg")) {
      startSynthFallback();
      return;
    }

    stopSynthFallback();
    usingSynthFallback = false;
    if (bgmAudio.src !== track.url) {
      bgmAudio.src = track.url;
    }
    bgmAudio.volume = 0.34;
    const p = bgmAudio.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        if (musicEnabled && unlocked) startSynthFallback();
      });
    }
    updateTrackPills();
  }

  function setBattleMusic(factionKey, battle, situation) {
    let pickKey = factionKey || "warroom";
    if (situation === "crisis") {
      pickKey = (factionKey === "uk") ? "uk" : ((factionKey === "germany") ? "germany" : "crisis");
    } else if (battle) {
      const kind = battle.kind || "";
      const isEvacOrSurvive = kind === "survive" || kind === "evac";
      const hasSea = (battle.terrain || []).some(r => r.includes("~"));
      if (factionKey === "china") {
        pickKey = (kind === "evac" || kind === "survive") ? "cn_river" : (battle.id === "nanjing" || battle.id === "changsha" ? "china" : "cn_fate");
      } else if (factionKey === "hk") {
        pickKey = (battle.id === "hk_east_river" || battle.id === "hk_lantau") ? "china"
          : (battle.id === "hk_kaitak_1944" ? "us_march"
          : ((battle.id === "hk_stanley" || battle.id === "hk_aberdeen" || battle.id === "hk_cicala" || battle.id === "hk_liberation_1945") ? "uk_march" : "hk"));
      } else if (factionKey === "ussr") {
        pickKey = (kind === "destroy" || kind === "zone") && !isEvacOrSurvive ? "ussr_folk" : "ussr";
      } else if (factionKey === "us") {
        pickKey = hasSea ? "us" : "us_march";
      } else if (factionKey === "uk") {
        pickKey = isEvacOrSurvive ? "uk" : "uk_march";
      } else if (factionKey === "france") {
        pickKey = isEvacOrSurvive ? "fr_bizet" : "france";
      } else if (factionKey === "japan") {
        pickKey = hasSea ? "jp_dark" : "japan";
      } else if (factionKey === "germany") {
        pickKey = isEvacOrSurvive ? "cn_fate" : "germany";
      }
    }
    const targetIdx = (pickKey in KEY_TO_IDX) ? KEY_TO_IDX[pickKey] : (THEME_TO_IDX[factionKey] ?? 0);
    currentTheme = (situation === "crisis") ? "crisis" : (factionKey || "warroom");
    if (currentTrackIdx === targetIdx && bgmAudio && !bgmAudio.paused) return;
    playClassicalIndex(targetIdx);
  }

  function setMusicTheme(themeKey) {
    const next = (themeKey in THEME_TO_IDX) ? themeKey : "warroom";
    const targetIdx = THEME_TO_IDX[next];
    if (currentTheme === next && bgmAudio && !bgmAudio.paused) return;
    currentTheme = next;
    playClassicalIndex(targetIdx);
  }

  function nextTrack() {
    unlocked = true;
    musicEnabled = true;
    playClassicalIndex(currentTrackIdx + 1);
  }

  function unlockOnGesture() {
    ensureCtx();
    if (!unlocked) {
      unlocked = true;
      if (musicEnabled) playClassicalIndex(THEME_TO_IDX[currentTheme] ?? 0);
    }
  }

  function setMusicEnabled(on) {
    musicEnabled = !!on;
    if (musicEnabled) {
      unlocked = true;
      playClassicalIndex(currentTrackIdx);
    } else {
      if (bgmAudio) bgmAudio.pause();
      stopSynthFallback();
      updateTrackPills();
    }
  }

  function setSfxEnabled(on) { sfxEnabled = !!on; }
  function isMusicEnabled() { return musicEnabled; }
  function isSfxEnabled() { return sfxEnabled; }

  /* ---------- Low-Level Web Audio Acoustic Primitives ---------- */
  function tone(dest, type, f1, f2, dur, vol, delay, filterHz) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t0);
    if (f2 && f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(18, f2), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.015, dur * 0.18));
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
    o.stop(t0 + dur + 0.03);
  }

  function noise(dest, dur, cutoff, vol, delay, filterType, qVal) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const len = Math.max(64, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.36));
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = filterType || "lowpass";
    flt.frequency.setValueAtTime(cutoff, t0);
    if (qVal) flt.Q.setValueAtTime(qVal, t0);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(dest || c.destination);
    src.start(t0);
  }

  /* ---------- Per-Unit Movement Foley ---------- */
  function playUnitMove(unitType) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    if (["tank", "td", "armoredtrain", "katyusha"].includes(unitType)) {
      /* Heavy diesel engine + steel track clank */
      noise(c.destination, 0.22, 340, 0.20, 0, "lowpass");
      tone(c.destination, "sawtooth", 76, 52, 0.20, 0.11, 0, 240);
      tone(c.destination, "triangle", 480, 290, 0.05, 0.06, 0.04);
    } else if (["fighter", "bomber", "kamikaze"].includes(unitType)) {
      /* Prop-plane engine flyby Doppler drop */
      noise(c.destination, 0.28, 1050, 0.14, 0, "bandpass", 1.8);
      tone(c.destination, "sawtooth", 210, 118, 0.26, 0.09, 0, 580);
    } else if (["battleship", "cruiser", "destroyer", "carrier", "flagship", "transport", "mtb", "sub"].includes(unitType)) {
      /* Ocean bow wave + deep turbine hum */
      noise(c.destination, 0.26, 680, 0.15, 0, "bandpass");
      tone(c.destination, "sine", 112, 74, 0.22, 0.09, 0);
    } else {
      /* Marching boots + wooden war-room counter placement */
      tone(c.destination, "triangle", 205, 82, 0.085, 0.16, 0);
      noise(c.destination, 0.06, 1200, 0.11, 0, "lowpass");
      noise(c.destination, 0.05, 900, 0.07, 0.07, "lowpass");
    }
  }

  /* ---------- Rich Multi-Stage Per-Unit Combat & Capture Foley ---------- */
  function playUnitCapture(unitType) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;

    if (["tank", "td", "armoredtrain"].includes(unitType)) {
      /* 88mm/75mm HV cannon crack + sub-bass shock + armor ricochet + shell casing clink */
      tone(c.destination, "sine", 110, 24, 0.42, 0.34, 0);
      tone(c.destination, "sawtooth", 170, 34, 0.34, 0.24, 0, 520);
      noise(c.destination, 0.48, 760, 0.38, 0, "lowpass");
      tone(c.destination, "triangle", 1320, 480, 0.16, 0.13, 0.05); /* Metallic penetration ping */
      tone(c.destination, "sine", 2650, 2400, 0.09, 0.05, 0.26);   /* Brass casing clink */
    } else if (["artillery", "mortar"].includes(unitType)) {
      /* Incoming artillery whistle + earth-shaking double-echo detonation */
      tone(c.destination, "sine", 1380, 320, 0.28, 0.11, 0);
      tone(c.destination, "sine", 86, 20, 0.56, 0.36, 0.22);
      noise(c.destination, 0.62, 480, 0.42, 0.22, "lowpass");
      noise(c.destination, 0.44, 300, 0.18, 0.42, "lowpass"); /* Distant valley echo */
    } else if (unitType === "katyusha") {
      /* Iconic BM-13 Katyusha "Stalin's Organ" howling rocket salvo */
      [0, 0.065, 0.13, 0.195, 0.26].forEach(d => {
        noise(c.destination, 0.24, 2400, 0.18, d, "bandpass", 2.2);
        tone(c.destination, "sawtooth", 720, 250, 0.22, 0.09, d, 1350);
      });
      tone(c.destination, "sine", 92, 24, 0.50, 0.32, 0.28);
      noise(c.destination, 0.55, 560, 0.38, 0.28, "lowpass");
    } else if (unitType === "fighter") {
      /* Prop engine dive + rapid 20mm Hispano/MG151 autocannon burst + explosion */
      tone(c.destination, "sawtooth", 240, 130, 0.35, 0.09, 0, 600);
      [0, 0.05, 0.10, 0.15, 0.20, 0.25].forEach(d => {
        noise(c.destination, 0.042, 2600, 0.24, d, "bandpass", 1.5);
        tone(c.destination, "square", 260, 95, 0.038, 0.11, d, 950);
      });
      noise(c.destination, 0.34, 720, 0.26, 0.28, "lowpass");
    } else if (unitType === "bomber" || unitType === "kamikaze") {
      /* Stuka Jericho-trumpet dive siren + twin heavy bomb craters */
      tone(c.destination, "sawtooth", 960, 260, 0.38, 0.12, 0, 1600);
      tone(c.destination, "sine", 90, 20, 0.52, 0.34, 0.22);
      noise(c.destination, 0.48, 420, 0.38, 0.22, "lowpass");
      noise(c.destination, 0.54, 340, 0.36, 0.38, "lowpass");
    } else if (["battleship", "cruiser", "destroyer", "flagship", "carrier"].includes(unitType)) {
      /* Naval klaxon + triple 16-inch broadside thunder */
      tone(c.destination, "sawtooth", 145, 138, 0.18, 0.09, 0, 420);
      [0.04, 0.14, 0.24].forEach(d => {
        tone(c.destination, "sine", 95, 22, 0.42, 0.28, d);
        noise(c.destination, 0.42, 480, 0.32, d, "lowpass");
      });
    } else if (unitType === "sub" || unitType === "mtb") {
      /* Resonant ASDIC sonar ping + underwater torpedo detonation geyser */
      tone(c.destination, "sine", 1310, 1295, 0.28, 0.13, 0);
      tone(c.destination, "sine", 88, 22, 0.48, 0.32, 0.20);
      noise(c.destination, 0.52, 360, 0.36, 0.20, "lowpass");
    } else {
      /* Infantry / Commando / Partisan / Engineer: rifle/SMG volley + grenade blast */
      [0, 0.055, 0.11, 0.165].forEach(d => {
        noise(c.destination, 0.042, 3000, 0.22, d, "highpass");
        tone(c.destination, "square", 340, 110, 0.036, 0.09, d, 1200);
      });
      tone(c.destination, "sine", 115, 28, 0.32, 0.26, 0.20);
      noise(c.destination, 0.36, 650, 0.32, 0.20, "lowpass");
    }
  }

  function playEvent(kind) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    if (kind === "select") {
      tone(c.destination, "triangle", 460, 620, 0.045, 0.06, 0);
    } else if (kind === "order") {
      /* Authentic military brass bugle call */
      [392, 523.25, 659.25, 783.99].forEach((f, i) =>
        tone(c.destination, "sawtooth", f, f, i === 3 ? 0.34 : 0.12, 0.11, i * 0.10, 1400)
      );
    } else if (kind === "telegraph") {
      [0, 0.07, 0.14, 0.26].forEach((d, i) => tone(c.destination, "sine", 840, 840, i === 3 ? 0.09 : 0.04, 0.08, d));
    } else if (kind === "win") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(c.destination, "triangle", f, f, 0.30, 0.15, i * 0.13)
      );
    } else if (kind === "lose") {
      [329.63, 293.66, 261.63, 196.0].forEach((f, i) =>
        tone(c.destination, "sawtooth", f, f, 0.32, 0.11, i * 0.16, 650)
      );
    }
  }

  return {
    unlockOnGesture, setMusicTheme, setBattleMusic, nextTrack, setMusicEnabled, setSfxEnabled,
    isMusicEnabled, isSfxEnabled, playUnitMove, playUnitCapture, playEvent, updateTrackPills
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

    const sparks = Array.from({ length: 24 }, (_, i) => ({
      a: (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.35,
      sp: sq * (0.45 + Math.random() * 0.88),
      sz: 1.6 + Math.random() * 2.8,
      col: i % 3 === 0 ? "#fff5c8" : (i % 3 === 1 ? "#ff9b38" : "#d94326"),
    }));

    const start = performance.now();
    const duration = family === "bomber" || family === "katyusha" || family === "artillery" ? 680 : 540;

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      ctx.clearRect(0, 0, W, H);

      if (family === "armor") {
        if (t < 0.30) {
          const p = t / 0.30;
          const cx = x1 + (x2 - x1) * p, cy = y1 + (y2 - y1) * p;
          ctx.fillStyle = `rgba(255, 224, 130, ${(1 - p) * 0.9})`;
          ctx.beginPath(); ctx.arc(x1, y1, sq * 0.32 * (1 - p * 0.5), 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fff1b5";
          ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(cx, cy); ctx.stroke();
        }
        if (t >= 0.22) {
          const b = (t - 0.22) / 0.78;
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
            ctx.fillStyle = sp.col; ctx.globalAlpha = 1 - b;
            ctx.beginPath();
            ctx.arc(x2 + Math.cos(sp.a) * sp.sp * b, y2 + Math.sin(sp.a) * sp.sp * b, sp.sz * (1 - b * 0.5), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      } else if (family === "artillery") {
        const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - sq * 1.4;
        if (t < 0.42) {
          const p = t / 0.42;
          const qx = (1 - p) * (1 - p) * x1 + 2 * (1 - p) * p * mx + p * p * x2;
          const qy = (1 - p) * (1 - p) * y1 + 2 * (1 - p) * p * my + p * p * y2;
          ctx.strokeStyle = `rgba(255, 215, 130, ${0.85 - p * 0.3})`;
          ctx.lineWidth = 2.4; ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, qx, qy); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#fff4cc";
          ctx.beginPath(); ctx.arc(qx, qy, 4.2, 0, Math.PI * 2); ctx.fill();
        }
        if (t >= 0.36) {
          const b = (t - 0.36) / 0.64;
          [0.95, 0.62].forEach((mult, idx) => {
            ctx.strokeStyle = idx === 0 ? `rgba(255, 196, 110, ${(1 - b) * 0.88})` : `rgba(230, 92, 46, ${(1 - b) * 0.9})`;
            ctx.lineWidth = 3.5 * (1 - b) + 1;
            ctx.beginPath(); ctx.arc(x2, y2, sq * (0.15 + b * mult), 0, Math.PI * 2); ctx.stroke();
          });
          const g = ctx.createRadialGradient(x2, y2, 2, x2, y2, sq * (0.35 + b * 0.65));
          g.addColorStop(0, `rgba(255, 240, 180, ${(1 - b) * 0.9})`);
          g.addColorStop(0.5, `rgba(218, 92, 34, ${(1 - b) * 0.78})`);
          g.addColorStop(1, "rgba(42, 36, 30, 0)");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(x2, y2, sq * 0.95, 0, Math.PI * 2); ctx.fill();
        }
      } else if (family === "katyusha") {
        [-14, -7, 0, 7, 14].forEach((off, i) => {
          const lt = Math.max(0, Math.min(1, (t - i * 0.06) / 0.68));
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
        const px = x1 + (x2 - x1) * (t * 1.25 - 0.1), py = y1 + (y2 - y1) * (t * 1.25 - 0.1);
        const nx = -Math.sin(ang) * 7, ny = Math.cos(ang) * 7;
        if (t < 0.62) {
          ctx.strokeStyle = `rgba(255, 232, 128, ${0.95 - t})`;
          ctx.lineWidth = 2.0; ctx.setLineDash([8, 6]);
          [-1, 1].forEach(s => {
            ctx.beginPath(); ctx.moveTo(x1 + nx * s, y1 + ny * s); ctx.lineTo(x2 + nx * s * 0.4, y2 + ny * s * 0.4); ctx.stroke();
          });
          ctx.setLineDash([]);
        }
        ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
        ctx.fillStyle = `rgba(14, 18, 22, ${Math.sin(t * Math.PI) * 0.72})`;
        ctx.beginPath();
        ctx.moveTo(16, 0); ctx.lineTo(2, -3); ctx.lineTo(-2, -18); ctx.lineTo(-7, -18);
        ctx.lineTo(-5, -3); ctx.lineTo(-15, -2); ctx.lineTo(-18, -7); ctx.lineTo(-20, 0);
        ctx.lineTo(-18, 7); ctx.lineTo(-15, 2); ctx.lineTo(-5, 3); ctx.lineTo(-7, 18);
        ctx.lineTo(-2, 18); ctx.lineTo(2, 3); ctx.closePath(); ctx.fill();
        ctx.restore();
        if (t > 0.25) {
          const b = (t - 0.25) / 0.75;
          for (const sp of sparks.slice(0, 14)) {
            ctx.fillStyle = sp.col; ctx.globalAlpha = 1 - b;
            ctx.beginPath(); ctx.arc(x2 + Math.cos(sp.a) * sp.sp * 0.7 * b, y2 + Math.sin(sp.a) * sp.sp * 0.7 * b, sp.sz, 0, Math.PI * 2); ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      } else if (family === "bomber") {
        [
          { x: x2 - Math.cos(ang) * sq * 0.26, y: y2 - Math.sin(ang) * sq * 0.26, d: 0.14 },
          { x: x2, y: y2, d: 0.28 },
          { x: x2 + Math.cos(ang) * sq * 0.26, y: y2 + Math.sin(ang) * sq * 0.26, d: 0.42 },
        ].forEach(p => {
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
        [-8, 0, 8].forEach((off, idx) => {
          const lt = Math.max(0, Math.min(1, (t - idx * 0.06) / 0.85));
          if (lt < 0.34) {
            const p = lt / 0.34;
            const cx = x1 + (x2 + off - x1) * p, cy = y1 + (y2 + off * 0.5 - y1) * p;
            ctx.strokeStyle = "#ffd980"; ctx.lineWidth = 2.6;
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
        const p = Math.min(1, t / 0.42);
        const cx = x1 + (x2 - x1) * p, cy = y1 + (y2 - y1) * p;
        ctx.strokeStyle = `rgba(92, 224, 198, ${(1 - t) * 0.85})`; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(x2, y2, sq * (0.2 + t * 0.8), 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(215, 245, 255, ${0.85 * (1 - t * 0.6)})`; ctx.lineWidth = 3.5; ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(cx, cy); ctx.stroke(); ctx.setLineDash([]);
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
        if (t < 0.38) {
          ctx.strokeStyle = `rgba(255, 232, 148, ${1 - t * 2})`; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
        }
        if (t >= 0.20) {
          const b = (t - 0.20) / 0.80;
          ctx.strokeStyle = `rgba(255, 165, 68, ${(1 - b) * 0.9})`; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(x2, y2, sq * (0.16 + b * 0.65), 0, Math.PI * 2); ctx.stroke();
          for (const sp of sparks.slice(0, 14)) {
            ctx.fillStyle = sp.col; ctx.globalAlpha = 1 - b;
            ctx.beginPath(); ctx.arc(x2 + Math.cos(sp.a) * sp.sp * 0.62 * b, y2 + Math.sin(sp.a) * sp.sp * 0.62 * b, sp.sz * 0.9, 0, Math.PI * 2); ctx.fill();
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
