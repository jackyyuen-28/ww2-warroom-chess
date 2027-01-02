/* ==========================================================================
 * 烽煙棋局 · 連續實感二戰地形圖與戰術標記渲染引擎 (Continuous Realistic Map Renderer)
 * - 透過連續雙線性/高斯插值高程場 + 多層柏林/值噪聲 + 西北光照山體陰影 + 等高線
 * - 呈現無縫海岸線、連續道路/鐵路/戰壕/橋樑、成片樹冠林區、航空偵察城鎮廢墟與軍事要塞
 * ========================================================================== */
"use strict";

const MapRenderer = (function() {
  let mapStyle = "realistic"; // "realistic" (實景航空地形圖) | "paper" (參謀紙地圖)
  const vfxParticles = [];
  let vfxAnimId = null;

  /* ---------- Deterministic Seeded Hash & Smooth 2D Value Noise ---------- */
  function hash2(x, y, seed) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function smoothNoise(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy, seed);
    const b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed);
    const d = hash2(ix + 1, iy + 1, seed);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function fbm(x, y, seed, octaves) {
    let v = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < (octaves || 3); i++) {
      v += smoothNoise(x * freq, y * freq, seed + i * 97) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.03;
    }
    return v / norm;
  }

  function strSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) % 100000;
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  /* ---------- Theater-Aware Realistic Terrain Palettes ---------- */
  function getThemePalette(theme) {
    const winter = ["moscow", "bulge", "narvik", "kursk", "berlin", "stalingrad"].includes(theme);
    const desert = ["alamein", "tobruk"].includes(theme);
    const volcanic = theme === "iwojima";
    const jungle = ["guadalcanal", "singapore", "imphal", "tarawa", "coral", "leyte"].includes(theme);
    const pacific = ["midway", "pearl", "coral", "tarawa", "leyte", "okinawa"].includes(theme);

    return {
      winter, desert, volcanic, jungle, pacific,
      deepWater:    pacific ? [18, 56, 86]   : (winter ? [26, 46, 62]   : [24, 52, 72]),
      shallowWater: pacific ? [42, 108, 128] : (winter ? [48, 76, 94]   : [46, 88, 106]),
      reefWater:    [52, 126, 124],
      beach:        volcanic ? [78, 69, 62]  : (desert ? [196, 168, 114] : [184, 166, 126]),
      plain:        desert ? [168, 142, 92]  : (volcanic ? [92, 82, 70] : (jungle ? [78, 108, 64] : (winter ? [116, 126, 106] : [104, 118, 76]))),
      forestBase:   jungle ? [44, 76, 44]    : (winter ? [52, 68, 56]   : [58, 78, 48]),
      forestLeaf1:  jungle ? "#2e5730"       : (winter ? "#364a3e"      : "#3c5432"),
      forestLeaf2:  jungle ? "#457a43"       : (winter ? "#4f6657"      : "#567044"),
      mountain:     volcanic ? [68, 60, 56]  : [96, 92, 82],
      mtnCap:       winter ? [208, 216, 222] : [132, 126, 114],
      snow:         [204, 212, 218],
      ice:          [148, 178, 198],
      desertSand:   volcanic ? [82, 72, 64]  : [194, 164, 108],
      marsh:        [68, 86, 64],
      city:         [118, 112, 102],
      house:        [112, 96, 84],
      ruin:         [92, 80, 70],
      trench:       [98, 82, 64],
      mine:         [114, 96, 72],
      airfield:     [88, 98, 82],
      port:         [96, 102, 104],
      road:         [114, 106, 92],
      rail:         [104, 98, 86],
    };
  }

  /* Map each terrain char to base elevation & RGB color */
  function cellProps(ch, pal) {
    switch (ch) {
      case "~": return { elev: -1.0,  water: 1.0,  col: pal.deepWater };
      case "r": return { elev: -0.28, water: 0.72, col: pal.reefWater };
      case "s": return { elev: 0.04,  water: 0.12, col: pal.beach };
      case "b": return { elev: 0.08,  water: 0.0,  col: pal.beach };
      case "p": return { elev: 0.14,  water: 0.0,  col: pal.port };
      case "g": return { elev: 0.12,  water: 0.25, col: pal.marsh };
      case "i": return { elev: 0.02,  water: 0.1,  col: pal.ice };
      case "w": return { elev: 0.28,  water: 0.0,  col: pal.snow };
      case "d": return { elev: 0.26,  water: 0.0,  col: pal.desertSand };
      case ".": return { elev: 0.26,  water: 0.0,  col: pal.plain };
      case "=": return { elev: 0.28,  water: 0.0,  col: pal.road };
      case "l": return { elev: 0.28,  water: 0.0,  col: pal.rail };
      case "a": return { elev: 0.26,  water: 0.0,  col: pal.airfield };
      case "t": return { elev: 0.24,  water: 0.0,  col: pal.trench };
      case "x": return { elev: 0.24,  water: 0.0,  col: pal.mine };
      case "f": return { elev: 0.42,  water: 0.0,  col: pal.forestBase };
      case "c": return { elev: 0.30,  water: 0.0,  col: pal.city };
      case "h": return { elev: 0.32,  water: 0.0,  col: pal.house };
      case "u": return { elev: 0.28,  water: 0.0,  col: pal.ruin };
      case "B":
      case "H": return { elev: 0.46,  water: 0.0,  col: pal.city };
      case "F": return { elev: 0.34,  water: 0.0,  col: pal.city };
      case "m": return { elev: 1.0,   water: 0.0,  col: pal.mountain };
      default:  return { elev: 0.26,  water: 0.0,  col: pal.plain };
    }
  }

  /* Smooth bilinear sample of terrain grid at continuous cell coordinates (gx, gy) */
  function sampleField(grid, rows, cols, gx, gy, pal) {
    const x = clamp(gx - 0.5, 0, cols - 1.0001);
    const y = clamp(gy - 0.5, 0, rows - 1.0001);
    const c0 = Math.floor(x), r0 = Math.floor(y);
    const c1 = Math.min(cols - 1, c0 + 1), r1 = Math.min(rows - 1, r0 + 1);
    let tx = x - c0, ty = y - r0;
    /* Smoothstep for organic, non-boxy transitions */
    tx = tx * tx * (3 - 2 * tx);
    ty = ty * ty * (3 - 2 * ty);

    const p00 = cellProps(grid[r0][c0], pal);
    const p10 = cellProps(grid[r0][c1], pal);
    const p01 = cellProps(grid[r1][c0], pal);
    const p11 = cellProps(grid[r1][c1], pal);

    const w00 = (1 - tx) * (1 - ty);
    const w10 = tx * (1 - ty);
    const w01 = (1 - tx) * ty;
    const w11 = tx * ty;

    return {
      elev:  p00.elev  * w00 + p10.elev  * w10 + p01.elev  * w01 + p11.elev  * w11,
      water: p00.water * w00 + p10.water * w10 + p01.water * w01 + p11.water * w11,
      r:     p00.col[0]* w00 + p10.col[0]* w10 + p01.col[0]* w01 + p11.col[0]* w11,
      g:     p00.col[1]* w00 + p10.col[1]* w10 + p01.col[1]* w01 + p11.col[1]* w11,
      b:     p00.col[2]* w00 + p10.col[2]* w10 + p01.col[2]* w01 + p11.col[2]* w11,
    };
  }

  /* ---------- Main Continuous Terrain Canvas Renderer ---------- */
  function renderTerrain(canvas, battle, sq) {
    if (!canvas || !battle) return;
    const rows = battle.rows, cols = battle.cols;
    const W = cols * sq, H = rows * sq;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";

    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);

    const seed = strSeed(battle.id || "ww2");
    const pal = getThemePalette(battle.theme || "dday");
    const grid = battle.terrain;

    /* === PASS 1: Continuous Pixel-Level Terrain, Organic Coastlines & Relief Shading === */
    const scale = 2; // 2px resolution for fast, silky-smooth rendering
    const rw = Math.max(1, Math.ceil(W / scale));
    const rh = Math.max(1, Math.ceil(H / scale));
    const off = document.createElement("canvas");
    off.width = rw;
    off.height = rh;
    const octx = off.getContext("2d");
    const img = octx.createImageData(rw, rh);
    const data = img.data;

    const elevBuf = new Float32Array(rw * rh);

    for (let py = 0; py < rh; py++) {
      const gyBase = (py * scale) / sq;
      for (let px = 0; px < rw; px++) {
        const gxBase = (px * scale) / sq;

        /* Organic domain warp so borders curve naturally instead of forming squares */
        const wx = (fbm(gxBase * 1.45, gyBase * 1.45, seed + 11, 2) - 0.5) * 0.34;
        const wy = (fbm(gxBase * 1.45 + 7.3, gyBase * 1.45 + 4.1, seed + 29, 2) - 0.5) * 0.34;

        const gx = gxBase + wx;
        const gy = gyBase + wy;
        const s = sampleField(grid, rows, cols, gx, gy, pal);

        const detail = fbm(gxBase * 3.8, gyBase * 3.8, seed + 53, 3);
        const micro = (hash2(px, py, seed + 71) - 0.5) * 10;

        /* Elevation with micro-relief */
        const elev = s.elev + (detail - 0.5) * (s.elev > 0.45 ? 0.28 : 0.1);
        elevBuf[py * rw + px] = elev;

        let r = s.r, g = s.g, b = s.b;

        if (s.water > 0.46) {
          /* Continuous ocean bathymetry & wave ripples */
          const depthT = clamp((s.water - 0.46) / 0.54, 0, 1);
          r = lerp(pal.shallowWater[0], pal.deepWater[0], depthT);
          g = lerp(pal.shallowWater[1], pal.deepWater[1], depthT);
          b = lerp(pal.shallowWater[2], pal.deepWater[2], depthT);

          /* Subtle animated-looking wave bands */
          const wave = Math.sin(gxBase * 14 + detail * 6) * 5;
          r += wave * 0.6; g += wave * 0.8; b += wave;

          /* Coastal surf / foam ring right along shoreline */
          if (s.water < 0.54) {
            const foam = (0.54 - s.water) / 0.08;
            r = lerp(r, 212, foam * 0.55);
            g = lerp(g, 224, foam * 0.55);
            b = lerp(b, 226, foam * 0.55);
          } else if (s.water < 0.68 && Math.abs((s.water * 28) % 1 - 0.5) < 0.09) {
            /* Bathymetric depth contour ring */
            r += 10; g += 14; b += 16;
          }
        } else {
          /* Wet shoreline edge darkening */
          if (s.water > 0.30) {
            const wet = (s.water - 0.30) / 0.16;
            r = lerp(r, pal.beach[0] * 0.78, wet * 0.7);
            g = lerp(g, pal.beach[1] * 0.78, wet * 0.7);
            b = lerp(b, pal.beach[2] * 0.78, wet * 0.7);
          }
          /* High-altitude mountain rock & snow caps */
          if (elev > 0.74) {
            const capT = clamp((elev - 0.74) / 0.26, 0, 1);
            r = lerp(r, pal.mtnCap[0], capT * 0.75);
            g = lerp(g, pal.mtnCap[1], capT * 0.75);
            b = lerp(b, pal.mtnCap[2], capT * 0.75);
          }
          /* Natural soil/foliage mottling */
          const mottle = (detail - 0.5) * 28;
          r += mottle; g += mottle * 0.95; b += mottle * 0.8;
        }

        const idx = (py * rw + px) * 4;
        data[idx]     = clamp(r + micro, 0, 255);
        data[idx + 1] = clamp(g + micro, 0, 255);
        data[idx + 2] = clamp(b + micro, 0, 255);
        data[idx + 3] = 255;
      }
    }

    /* === PASS 2: 3D NW Hillshading + Topographic Contour Lines + Optional Paper Sepia === */
    for (let py = 1; py < rh - 1; py++) {
      for (let px = 1; px < rw - 1; px++) {
        const i = py * rw + px;
        const e = elevBuf[i];
        const idx = i * 4;

        if (e > -0.1) {
          const dx = elevBuf[i + 1] - elevBuf[i - 1];
          const dy = elevBuf[i + rw] - elevBuf[i - rw];
          /* Northwest sun directional relief shading */
          const shade = clamp((-dx - dy) * 2.6, -0.35, 0.35);
          data[idx]     = clamp(data[idx]     * (1 + shade), 0, 255);
          data[idx + 1] = clamp(data[idx + 1] * (1 + shade), 0, 255);
          data[idx + 2] = clamp(data[idx + 2] * (1 + shade), 0, 255);

          /* Cartographic elevation contour lines */
          if (e > 0.14) {
            const band = Math.floor(e * 8.5);
            const bandR = Math.floor(elevBuf[i + 1] * 8.5);
            const bandD = Math.floor(elevBuf[i + rw] * 8.5);
            if (band !== bandR || band !== bandD) {
              data[idx]     = data[idx]     * 0.84;
              data[idx + 1] = data[idx + 1] * 0.82;
              data[idx + 2] = data[idx + 2] * 0.78;
            }
          }
        }

        /* Vintage WWII Staff Paper Map Mode */
        if (mapStyle === "paper") {
          const lum = data[idx] * 0.3 + data[idx + 1] * 0.59 + data[idx + 2] * 0.11;
          const isW = e < -0.15;
          data[idx]     = clamp(isW ? lum * 0.82 + 42 : lum * 0.96 + 56, 0, 255);
          data[idx + 1] = clamp(isW ? lum * 0.90 + 48 : lum * 0.90 + 46, 0, 255);
          data[idx + 2] = clamp(isW ? lum * 0.96 + 50 : lum * 0.74 + 26, 0, 255);
        }
      }
    }

    octx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, W, H);

    /* === PASS 3: Continuous Connected Infrastructure (Roads, Railways, Bridges, Trenches) === */
    const isRoadLike = (r, c) => r >= 0 && r < rows && c >= 0 && c < cols && ["=", "c", "h", "B", "H", "F", "p", "a"].includes(grid[r][c]);
    const isRailLike = (r, c) => r >= 0 && r < rows && c >= 0 && c < cols && ["l", "c", "p"].includes(grid[r][c]);
    const isWater = (r, c) => r >= 0 && r < rows && c >= 0 && c < cols && (grid[r][c] === "~" || grid[r][c] === "r");

    /* 3a. Continuous Strategic Highways (=) */
    ctx.lineCap = "round";
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] !== "=") continue;
        const cx = (c + 0.5) * sq, cy = (r + 0.5) * sq;
        const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
        let linked = 0;
        for (const [dr, dc] of dirs) {
          if (isRoadLike(r + dr, c + dc)) {
            linked++;
            const nx = cx + dc * sq * 0.52, ny = cy + dr * sq * 0.52;
            ctx.strokeStyle = "rgba(42, 36, 28, 0.55)";
            ctx.lineWidth = sq * 0.30;
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny); ctx.stroke();
            ctx.strokeStyle = mapStyle === "paper" ? "rgba(182, 148, 96, 0.85)" : "rgba(154, 142, 118, 0.82)";
            ctx.lineWidth = sq * 0.20;
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny); ctx.stroke();
            ctx.strokeStyle = "rgba(220, 208, 178, 0.35)";
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny); ctx.stroke();
            ctx.setLineDash([]);
          }
        }
        if (!linked) {
          ctx.fillStyle = "rgba(146, 134, 110, 0.7)";
          ctx.beginPath(); ctx.arc(cx, cy, sq * 0.14, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    /* 3b. Continuous Railways (l) with Sleepers */
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] !== "l") continue;
        const cx = (c + 0.5) * sq, cy = (r + 0.5) * sq;
        const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
        let hasConn = false;
        for (const [dr, dc] of dirs) {
          if (isRailLike(r + dr, c + dc)) {
            hasConn = true;
            drawRailSegment(ctx, cx, cy, cx + dc * sq * 0.52, cy + dr * sq * 0.52, sq);
          }
        }
        if (!hasConn) {
          drawRailSegment(ctx, cx - sq * 0.4, cy, cx + sq * 0.4, cy, sq);
        }
      }
    }

    /* 3c. Automatic Bridges where land/city/road spans between water cells */
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = grid[r][c];
        if (isWater(r, c)) continue;
        const hBridge = isWater(r, c - 1) && isWater(r, c + 1);
        const vBridge = isWater(r - 1, c) && isWater(r + 1, c);
        if (hBridge || vBridge) {
          const cx = (c + 0.5) * sq, cy = (r + 0.5) * sq;
          ctx.save();
          ctx.translate(cx, cy);
          if (vBridge) ctx.rotate(Math.PI / 2);
          ctx.fillStyle = "rgba(30, 26, 22, 0.5)";
          ctx.fillRect(-sq * 0.48, -sq * 0.22 + 3, sq * 0.96, sq * 0.44);
          ctx.fillStyle = "#8c7f6c";
          ctx.fillRect(-sq * 0.48, -sq * 0.2, sq * 0.96, sq * 0.4);
          ctx.strokeStyle = "#40382e";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-sq * 0.48, -sq * 0.2); ctx.lineTo(sq * 0.48, -sq * 0.2);
          ctx.moveTo(-sq * 0.48,  sq * 0.2); ctx.lineTo(sq * 0.48,  sq * 0.2);
          ctx.stroke();
          /* Bridge piers */
          ctx.fillStyle = "#544c40";
          for (let k = -0.35; k <= 0.36; k += 0.35) {
            ctx.fillRect(sq * k - 2, -sq * 0.24, 4, sq * 0.48);
          }
          ctx.restore();
        }
      }
    }

    /* 3d. Continuous Zigzagging Earthwork Trenches (t) */
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] !== "t") continue;
        const cx = (c + 0.5) * sq, cy = (r + 0.5) * sq;
        const left = c > 0 && grid[r][c - 1] === "t";
        const right = c < cols - 1 && grid[r][c + 1] === "t";
        const up = r > 0 && grid[r - 1][c] === "t";
        const down = r < rows - 1 && grid[r + 1][c] === "t";

        ctx.save();
        ctx.translate(cx, cy);
        if ((up || down) && !(left || right)) ctx.rotate(Math.PI / 2);
        const span = sq * 0.46;
        /* Earthen parapet */
        ctx.strokeStyle = "rgba(130, 108, 78, 0.72)";
        ctx.lineWidth = sq * 0.19;
        ctx.lineJoin = "miter";
        ctx.beginPath();
        ctx.moveTo(-span, 0);
        ctx.lineTo(-span * 0.45, -sq * 0.11);
        ctx.lineTo(span * 0.15, sq * 0.11);
        ctx.lineTo(span * 0.55, -sq * 0.08);
        ctx.lineTo(span, 0);
        ctx.stroke();
        /* Deep dark trench slit */
        ctx.strokeStyle = "rgba(38, 30, 22, 0.85)";
        ctx.lineWidth = sq * 0.08;
        ctx.stroke();
        ctx.restore();
      }
    }

    /* === PASS 4: Natural Top-Down Reconnaissance Landmarks === */
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = grid[r][c];
        const cx = (c + 0.5) * sq, cy = (r + 0.5) * sq;
        const cSeed = seed + r * 31 + c * 97;

        if (ch === "f") {
          drawForestCluster(ctx, cx, cy, sq, cSeed, pal);
        } else if (ch === "m") {
          drawMountainRidge(ctx, cx, cy, sq, cSeed, pal);
        } else if (ch === "c") {
          drawUrbanBlocks(ctx, cx, cy, sq, cSeed, false);
        } else if (ch === "h") {
          drawUrbanBlocks(ctx, cx, cy, sq, cSeed, true);
        } else if (ch === "u") {
          drawRuins(ctx, cx, cy, sq, cSeed);
        } else if (ch === "a") {
          drawAirfield(ctx, cx, cy, sq);
        } else if (ch === "p") {
          drawPort(ctx, cx, cy, sq, r, c, isWater);
        } else if (ch === "x") {
          drawMinefield(ctx, cx, cy, sq, cSeed);
        } else if (ch === "g") {
          drawMarshReeds(ctx, cx, cy, sq, cSeed);
        } else if (ch === "B" || ch === "H") {
          drawBunker(ctx, cx, cy, sq, ch === "H");
        } else if (ch === "F") {
          drawObjectiveFlag(ctx, cx, cy, sq);
        }
      }
    }

    /* === PASS 5: Evacuation Zone Coastal Markers (e.g. Dunkirk / Kowloon) === */
    if (battle.zones && battle.zones.evacRow != null) {
      const er = battle.zones.evacRow;
      const yTop = er * sq;
      ctx.save();
      ctx.strokeStyle = "rgba(130, 210, 105, 0.78)";
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.strokeRect(2, yTop + 2, W - 4, sq - 4);
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(120, 195, 95, 0.10)";
      ctx.fillRect(0, yTop, W, sq);
      ctx.font = `700 ${Math.max(9, Math.round(sq * 0.17))}px "Courier New", monospace`;
      ctx.fillStyle = "rgba(220, 245, 205, 0.75)";
      ctx.fillText("EVAC ZONE / 撤離登船區", 8, yTop + sq - 6);
      ctx.restore();
    }

    /* === PASS 6: Subtle WWII Map Paper Fold Creases & Cartographic Scale Bar === */
    ctx.save();
    ctx.strokeStyle = "rgba(20, 16, 10, 0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 0); ctx.lineTo(W * 0.5, H);
    ctx.moveTo(0, H * 0.5); ctx.lineTo(W, H * 0.5);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 248, 225, 0.08)";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + 1, 0); ctx.lineTo(W * 0.5 + 1, H);
    ctx.moveTo(0, H * 0.5 + 1); ctx.lineTo(W, H * 0.5 + 1);
    ctx.stroke();

    /* Subtle aged vignette inside map */
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.35, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(12,10,6,0.28)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    ctx.restore();
  }

  /* ---------- Detailed Top-Down Terrain Feature Helpers ---------- */
  function drawRailSegment(ctx, x1, y1, x2, y2, sq) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ux = dx / len, uy = dy / len;
    const px = -uy, py = ux;
    const w = sq * 0.075;

    ctx.strokeStyle = "rgba(54, 44, 34, 0.72)";
    ctx.lineWidth = 2;
    const steps = Math.max(3, Math.floor(len / 5));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = x1 + dx * t, sy = y1 + dy * t;
      ctx.beginPath();
      ctx.moveTo(sx - px * w * 1.45, sy - py * w * 1.45);
      ctx.lineTo(sx + px * w * 1.45, sy + py * w * 1.45);
      ctx.stroke();
    }
    ctx.strokeStyle = "#36332e";
    ctx.lineWidth = 1.4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x1 + px * w * side, y1 + py * w * side);
      ctx.lineTo(x2 + px * w * side, y2 + py * w * side);
      ctx.stroke();
    }
  }

  function drawForestCluster(ctx, cx, cy, sq, seed, pal) {
    /* Procedural clustered tree canopies spilling organically over cell edges */
    const count = 8;
    for (let i = 0; i < count; i++) {
      const a = hash2(i, 1, seed) * Math.PI * 2;
      const dist = (0.12 + hash2(i, 2, seed) * 0.42) * sq;
      const tx = cx + Math.cos(a) * dist;
      const ty = cy + Math.sin(a) * dist;
      const rad = sq * (0.14 + hash2(i, 3, seed) * 0.11);

      /* Ground shadow to SE (sharper contrast so forest pops off plains) */
      ctx.fillStyle = "rgba(8, 14, 6, 0.46)";
      ctx.beginPath();
      ctx.arc(tx + rad * 0.30, ty + rad * 0.34, rad * 1.05, 0, Math.PI * 2);
      ctx.fill();

      /* Canopy base */
      ctx.fillStyle = mapStyle === "paper" ? "rgba(88, 102, 68, 0.80)" : (i % 2 === 0 ? pal.forestLeaf1 : pal.forestLeaf2);
      ctx.beginPath();
      ctx.arc(tx, ty, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = mapStyle === "paper" ? "rgba(44, 52, 34, 0.45)" : "rgba(18, 32, 16, 0.42)";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      /* NW sunlit foliage highlight */
      ctx.fillStyle = mapStyle === "paper" ? "rgba(146, 156, 114, 0.50)" : "rgba(164, 198, 122, 0.36)";
      ctx.beginPath();
      ctx.arc(tx - rad * 0.25, ty - rad * 0.25, rad * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMountainRidge(ctx, cx, cy, sq, seed, pal) {
    const offX = (hash2(1, 2, seed) - 0.5) * sq * 0.18;
    const offY = (hash2(3, 4, seed) - 0.5) * sq * 0.18;
    const px = cx + offX, py = cy + offY - sq * 0.14;
    const r = sq * 0.46;

    /* Shadow slope (SE) */
    ctx.fillStyle = "rgba(24, 20, 18, 0.56)";
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + r, py + r * 0.95);
    ctx.lineTo(px + r * 0.08, py + r * 0.78);
    ctx.closePath();
    ctx.fill();

    /* Sunlit slope (NW) */
    ctx.fillStyle = pal.winter ? "rgba(232, 238, 244, 0.68)" : "rgba(182, 172, 152, 0.52)";
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - r * 0.9, py + r * 0.85);
    ctx.lineTo(px + r * 0.08, py + r * 0.78);
    ctx.closePath();
    ctx.fill();

    /* Crisp ridge crest line & peak highlight */
    ctx.strokeStyle = "rgba(32, 28, 22, 0.68)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px - r * 0.58, py + r * 0.55);
    ctx.lineTo(px, py);
    ctx.lineTo(px + r * 0.58, py + r * 0.60);
    ctx.stroke();
    ctx.fillStyle = pal.winter ? "rgba(255,255,255,0.75)" : "rgba(222,212,190,0.45)";
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - r * 0.22, py + r * 0.24);
    ctx.lineTo(px + r * 0.14, py + r * 0.22);
    ctx.closePath();
    ctx.fill();
  }

  function drawUrbanBlocks(ctx, cx, cy, sq, seed, isDenseHouse) {
    const n = isDenseHouse ? 5 : 4;
    for (let i = 0; i < n; i++) {
      const bx = cx + (hash2(i, 5, seed) - 0.5) * sq * 0.62;
      const by = cy + (hash2(i, 6, seed) - 0.5) * sq * 0.62;
      const bw = sq * (0.20 + hash2(i, 7, seed) * 0.14);
      const bh = sq * (0.16 + hash2(i, 8, seed) * 0.12);
      const rot = (hash2(i, 9, seed) - 0.5) * 0.35;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(rot);
      /* Cast shadow */
      ctx.fillStyle = "rgba(14, 12, 10, 0.48)";
      ctx.fillRect(-bw / 2 + 2.5, -bh / 2 + 2.5, bw, bh);
      /* Roof */
      ctx.fillStyle = isDenseHouse
        ? (i % 2 === 0 ? "#a05e42" : "#8a523b")
        : (i % 2 === 0 ? "#9c9588" : "#827c72");
      ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
      ctx.strokeStyle = "rgba(22, 18, 14, 0.55)";
      ctx.lineWidth = 0.9;
      ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
      /* Roof ridge line */
      ctx.strokeStyle = "rgba(255, 245, 225, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-bw / 2 + 1, 0); ctx.lineTo(bw / 2 - 1, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawRuins(ctx, cx, cy, sq, seed) {
    /* Bomb crater */
    const cr = sq * 0.22;
    ctx.fillStyle = "rgba(28, 22, 18, 0.55)";
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(116, 100, 82, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    /* Broken masonry walls */
    ctx.strokeStyle = "rgba(62, 54, 48, 0.85)";
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      const rx = cx + (hash2(i, 10, seed) - 0.5) * sq * 0.65;
      const ry = cy + (hash2(i, 11, seed) - 0.5) * sq * 0.65;
      const l = sq * 0.16;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + l, ry + (i % 2 ? 2 : -2));
      ctx.lineTo(rx + l, ry + l * 0.7);
      ctx.stroke();
    }
  }

  function drawAirfield(ctx, cx, cy, sq) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 5);
    /* Tarmac strip */
    ctx.fillStyle = "rgba(52, 56, 52, 0.88)";
    ctx.fillRect(-sq * 0.44, -sq * 0.14, sq * 0.88, sq * 0.28);
    /* Runway dashed centerline */
    ctx.strokeStyle = "rgba(232, 226, 204, 0.75)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(-sq * 0.36, 0); ctx.lineTo(sq * 0.36, 0); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawPort(ctx, cx, cy, sq, r, c, isWater) {
    ctx.save();
    ctx.translate(cx, cy);
    /* Concrete pier & warehouse */
    ctx.fillStyle = "#6c6f6d";
    ctx.fillRect(-sq * 0.36, -sq * 0.18, sq * 0.72, sq * 0.36);
    ctx.strokeStyle = "#363836";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-sq * 0.36, -sq * 0.18, sq * 0.72, sq * 0.36);
    /* Jetties */
    ctx.fillStyle = "#52493f";
    if (isWater(r - 1, c)) ctx.fillRect(-sq * 0.08, -sq * 0.48, sq * 0.16, sq * 0.34);
    if (isWater(r + 1, c)) ctx.fillRect(-sq * 0.08,  sq * 0.14, sq * 0.16, sq * 0.34);
    if (isWater(r, c - 1)) ctx.fillRect(-sq * 0.48, -sq * 0.08, sq * 0.34, sq * 0.16);
    if (isWater(r, c + 1)) ctx.fillRect( sq * 0.14, -sq * 0.08, sq * 0.34, sq * 0.16);
    ctx.restore();
  }

  function drawMinefield(ctx, cx, cy, sq, seed) {
    /* Barbed wire coils & subtle amber-red perimeter warning */
    ctx.save();
    ctx.strokeStyle = "rgba(235, 168, 56, 0.65)";
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(cx - sq * 0.42, cy - sq * 0.42, sq * 0.84, sq * 0.84);
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(44, 38, 32, 0.78)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - sq * 0.36, cy - sq * 0.14);
    ctx.lineTo(cx + sq * 0.36, cy + sq * 0.14);
    ctx.moveTo(cx - sq * 0.36, cy + sq * 0.14);
    ctx.lineTo(cx + sq * 0.36, cy - sq * 0.14);
    ctx.stroke();
    /* Red-tipped mine stakes */
    for (let i = 0; i < 4; i++) {
      const mx = cx + (hash2(i, 15, seed) - 0.5) * sq * 0.55;
      const my = cy + (hash2(i, 16, seed) - 0.5) * sq * 0.55;
      ctx.fillStyle = "#c94238";
      ctx.beginPath(); ctx.arc(mx, my, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#1c1410"; ctx.lineWidth = 0.8; ctx.stroke();
    }
    ctx.restore();
  }

  function drawMarshReeds(ctx, cx, cy, sq, seed) {
    ctx.save();
    ctx.fillStyle = "rgba(38, 84, 82, 0.52)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, sq * 0.35, sq * 0.21, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(96, 152, 148, 0.48)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = "rgba(120, 148, 84, 0.82)";
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 5; i++) {
      const rx = cx + (hash2(i, 20, seed) - 0.5) * sq * 0.5;
      const ry = cy + (hash2(i, 21, seed) - 0.5) * sq * 0.35;
      ctx.beginPath();
      ctx.moveTo(rx, ry + 3); ctx.lineTo(rx - 1, ry - 4);
      ctx.moveTo(rx, ry + 3); ctx.lineTo(rx + 2, ry - 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBunker(ctx, cx, cy, sq, isFortress) {
    const r = sq * (isFortress ? 0.33 : 0.27);
    ctx.save();
    ctx.translate(cx, cy);
    /* Shadow */
    ctx.fillStyle = "rgba(0,0,0,0.48)";
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const x = Math.cos(a) * r + 2.5, y = Math.sin(a) * r + 2.5;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
    /* Reinforced concrete octagon */
    ctx.fillStyle = isFortress ? "#8c8678" : "#7e7a70";
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#262420"; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = "rgba(232, 224, 200, 0.35)"; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, -r * 0.18); ctx.lineTo(-r * 0.22, -r * 0.82); ctx.lineTo(r * 0.52, -r * 0.62);
    ctx.stroke();
    /* Firing slit embrasures */
    ctx.strokeStyle = "#141311"; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.52); ctx.lineTo(r * 0.45, -r * 0.52);
    ctx.moveTo(-r * 0.45,  r * 0.52); ctx.lineTo(r * 0.45,  r * 0.52);
    ctx.stroke();
    /* Center cupola */
    ctx.fillStyle = "#5c5952";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d9b45a"; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }

  function drawObjectiveFlag(ctx, cx, cy, sq) {
    /* Subtle tactical target ring + crisp corner pennant */
    ctx.save();
    ctx.strokeStyle = "rgba(232, 196, 107, 0.82)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.arc(cx, cy, sq * 0.38, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    const fx = cx - sq * 0.36, fy = cy - sq * 0.36;
    ctx.strokeStyle = "#1c1812"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx, fy + 14); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = "#c93b32";
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 13, fy + 4); ctx.lineTo(fx, fy + 9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#f2d282"; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.restore();
  }

  /* ---------- Grease-Pencil Tactical Arrows & Combat VFX Overlay ---------- */
  function renderVfxLayer(vfxCanvas, st, sq, activeHintMove) {
    if (!vfxCanvas || !st) return;
    const W = st.cols * sq, H = st.rows * sq;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (vfxCanvas.width !== Math.round(W * dpr) || vfxCanvas.height !== Math.round(H * dpr)) {
      vfxCanvas.width = Math.round(W * dpr);
      vfxCanvas.height = Math.round(H * dpr);
      vfxCanvas.style.width = W + "px";
      vfxCanvas.style.height = H + "px";
    }
    const ctx = vfxCanvas.getContext("2d");
    ctx.save();
    ctx.clearRect(0, 0, vfxCanvas.width, vfxCanvas.height);
    ctx.scale(dpr, dpr);

    /* 1. Grease-pencil arrow for last move */
    if (st.lastMove) {
      const m = st.lastMove;
      const isAi = st.turn === "player"; // last move was AI if it's currently player's turn
      drawTacticalArrow(
        ctx,
        (m.fc + 0.5) * sq, (m.fr + 0.5) * sq,
        (m.tc + 0.5) * sq, (m.tr + 0.5) * sq,
        isAi ? "rgba(218, 76, 62, 0.78)" : "rgba(232, 196, 107, 0.75)",
        false
      );
    }

    /* 2. Staff Officer Hint dashed arrow */
    if (activeHintMove) {
      drawTacticalArrow(
        ctx,
        (activeHintMove.fc + 0.5) * sq, (activeHintMove.fr + 0.5) * sq,
        (activeHintMove.tc + 0.5) * sq, (activeHintMove.tr + 0.5) * sq,
        "rgba(130, 215, 105, 0.9)",
        true
      );
    }

    /* 3. Active Combat Explosion / Smoke / Splash Particles */
    const now = performance.now();
    for (let i = vfxParticles.length - 1; i >= 0; i--) {
      const p = vfxParticles[i];
      const age = (now - p.born) / p.life;
      if (age >= 1) { vfxParticles.splice(i, 1); continue; }
      const x = p.x + p.vx * age;
      const y = p.y + p.vy * age;
      const alpha = (1 - age) * p.alpha;
      const rad = p.r0 + (p.r1 - p.r0) * age;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      if (p.kind === "ring") {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1, 3 * (1 - age));
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();

    if (vfxParticles.length > 0 && !vfxAnimId) {
      vfxAnimId = requestAnimationFrame(() => {
        vfxAnimId = null;
        renderVfxLayer(vfxCanvas, st, sq, activeHintMove);
      });
    }
  }

  function drawTacticalArrow(ctx, x1, y1, x2, y2, color, dashed) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 8) return;
    const ang = Math.atan2(dy, dx);
    const sx = x1 + Math.cos(ang) * 10;
    const sy = y1 + Math.sin(ang) * 10;
    const ex = x2 - Math.cos(ang) * 14;
    const ey = y2 - Math.sin(ang) * 14;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = dashed ? 3 : 3.5;
    ctx.lineCap = "round";
    if (dashed) ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);

    /* Arrowhead */
    const head = 10;
    ctx.beginPath();
    ctx.moveTo(x2 - Math.cos(ang) * 6, y2 - Math.sin(ang) * 6);
    ctx.lineTo(ex - Math.cos(ang - 0.55) * head, ey - Math.sin(ang - 0.55) * head);
    ctx.lineTo(ex - Math.cos(ang + 0.55) * head, ey - Math.sin(ang + 0.55) * head);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function spawnCombatEffect(vfxCanvas, st, sq, r, c, isWaterHit, activeHintMove) {
    const cx = (c + 0.5) * sq, cy = (r + 0.5) * sq;
    const now = performance.now();

    /* Expanding shockwave ring */
    vfxParticles.push({
      kind: "ring", x: cx, y: cy, vx: 0, vy: 0,
      r0: sq * 0.1, r1: sq * 0.72,
      color: isWaterHit ? "#cce8f0" : "#f5a642",
      alpha: 0.9, born: now, life: 420
    });

    /* Fireball / water plume + drifting smoke */
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.4;
      const spd = sq * (0.25 + Math.random() * 0.42);
      const isSmoke = i >= 6;
      vfxParticles.push({
        kind: "dot",
        x: cx, y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - (isSmoke ? sq * 0.25 : 0),
        r0: sq * (isSmoke ? 0.10 : 0.14),
        r1: sq * (isSmoke ? 0.28 : 0.03),
        color: isWaterHit
          ? (isSmoke ? "#9ec4d4" : "#eef8fc")
          : (isSmoke ? "#3a3632" : (i % 2 === 0 ? "#ffcf54" : "#e0562b")),
        alpha: isSmoke ? 0.65 : 0.95,
        born: now,
        life: isSmoke ? 680 : 340
      });
    }

    renderVfxLayer(vfxCanvas, st, sq, activeHintMove);
  }

  return {
    getStyle() { return mapStyle; },
    toggleStyle() { mapStyle = mapStyle === "realistic" ? "paper" : "realistic"; return mapStyle; },
    renderTerrain,
    renderVfxLayer,
    spawnCombatEffect,
  };
})();
