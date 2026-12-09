/* ==========================================================================
 * 烽煙棋局 · 二戰作戰室真實地理衛星／浮雕戰略圖渲染引擎
 * (Real NASA Blue Marble Topography+Bathymetry & ArcGIS 3D Shaded Relief HK Map)
 * - 採用線上真實地理高程圖資並改造為 1940 年代最高統帥部軍用戰略地圖風格
 * - 絕不改動戰鬥地圖 (map-renderer.js)
 * ========================================================================== */
"use strict";

const WorldMapRenderer = (function() {

  const WORLD_SRC = "assets/maps/world_relief.jpg";
  const HK_SRC    = "assets/maps/hk_shaded.jpg";

  let worldImg = null;
  let worldGradedCanvas = null;
  let hkImg = null;
  let hkGradedCanvas = null;
  let onReadyCallback = null;

  /* ---------- Exact Projections matching battles-data.js & ArcGIS HK BBox ---------- */
  function lonToX(lon) { return (lon + 188) / 376 * 1000; }
  function latToY(lat) { return (84 - lat) / 150 * 520; }

  /* HK BBox: lon [113.78, 114.48], lat [22.14, 22.56] -> 1000 x 520 */
  function hkLonToX(lon) { return (lon - 113.78) / 0.70 * 1000; }
  function hkLatToY(lat) { return (22.56 - lat) / 0.42 * 520; }

  /* ---------- One-time WWII Cartographic Color Grading (Offscreen Cache) ---------- */
  function buildGradedWorldCanvas(img) {
    /* Render equirectangular [-180..180, -90..90] onto 2000x1040 matching game projection:
       x in [0..1000] => lon in [-188..188], y in [0..520] => lat in [84..-66] */
    const W = 2000, H = 1040;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");

    /* Helper: map lon/lat to destination canvas pixel */
    const dxOf = lon => ((lon + 188) / 376) * W;
    const dyOf = lat => ((84 - lat) / 150) * H;
    /* Source image covers lon [-180..180] => sx [0..img.width], lat [90..-90] => sy [0..img.height] */
    const syTop = ((90 - 84) / 180) * img.height;
    const syBot = ((90 - (-66)) / 180) * img.height;
    const sH = syBot - syTop;

    /* Main central span [-180..180] */
    ctx.drawImage(img, 0, syTop, img.width, sH, dxOf(-180), dyOf(84), dxOf(180) - dxOf(-180), dyOf(-66) - dyOf(84));

    /* Left wrap [-188..-180] = source [172..180] */
    const wrapFrac = 8 / 360;
    const sWrapW = img.width * wrapFrac;
    ctx.drawImage(img, img.width - sWrapW, syTop, sWrapW, sH, dxOf(-188), dyOf(84), dxOf(-180) - dxOf(-188), dyOf(-66) - dyOf(84));

    /* Right wrap [180..188] = source [-180..-172] */
    ctx.drawImage(img, 0, syTop, sWrapW, sH, dxOf(180), dyOf(84), dxOf(188) - dxOf(180), dyOf(-66) - dyOf(84));

    /* Pixel-level WWII War Room cartographic color grade:
       Transform saturated modern satellite blue/green into authentic 1940s olive-sepia
       shaded relief land + deep Prussian-slate bathymetric ocean */
    try {
      const id = ctx.getImageData(0, 0, W, H);
      const d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const lum = r * 0.299 + g * 0.587 + b * 0.114;
        const isOcean = (b > r + 14 && b > g + 4) || (b > 35 && r < 28 && g < 48);

        if (isOcean) {
          /* Deep Prussian naval chart blue-slate with preserved bathymetry ridges */
          const depth = Math.min(1, lum / 110);
          d[i]     = Math.min(255, Math.round(14 + depth * 32));
          d[i + 1] = Math.min(255, Math.round(27 + depth * 46));
          d[i + 2] = Math.min(255, Math.round(35 + depth * 52));
        } else {
          /* Warm WWII military relief parchment / olive-khaki / desert ochre */
          const aridity = Math.max(0, Math.min(1, (r - g + 18) / 85));
          const snow = Math.max(0, Math.min(1, (lum - 185) / 65));
          const base = 0.42 + (lum / 255) * 0.68;

          let nr = (88 + aridity * 54) * base;
          let ng = (92 + aridity * 34) * base;
          let nb = (62 + aridity * 16) * base;

          /* Preserve polar ice/snow as muted antique ivory rather than blinding white */
          if (snow > 0) {
            nr = nr * (1 - snow * 0.65) + 178 * (snow * 0.65);
            ng = ng * (1 - snow * 0.65) + 174 * (snow * 0.65);
            nb = nb * (1 - snow * 0.65) + 156 * (snow * 0.65);
          }

          d[i]     = Math.max(0, Math.min(255, Math.round(nr)));
          d[i + 1] = Math.max(0, Math.min(255, Math.round(ng)));
          d[i + 2] = Math.max(0, Math.min(255, Math.round(nb)));
        }
      }
      ctx.putImageData(id, 0, 0);
    } catch (e) {
      /* Fallback CSS-style tint if pixel read is ever restricted */
      ctx.fillStyle = "rgba(42, 36, 22, 0.28)";
      ctx.fillRect(0, 0, W, H);
    }

    return c;
  }

  function buildGradedHKCanvas(img) {
    /* hk_shaded.jpg is 1600x832 exact 1000:520 aspect ratio!
       Convert light blue water + warm beige hillshade into 1941 British War Office
       olive-parchment 3D relief + deep Victoria Harbour Prussian teal */
    const W = img.width, H = img.height;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, W, H);

    try {
      const id = ctx.getImageData(0, 0, W, H);
      const d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        /* In ArcGIS World_Shaded_Relief, sea is uniform steel-blue (~164,194,218) where b > r + 15 */
        if (b > r + 14) {
          /* Deep Prussian-teal harbour water with subtle texture */
          const yFrac = Math.floor((i / 4) / W) / H;
          const xFrac = ((i / 4) % W) / W;
          const wave = Math.sin(xFrac * 50 + yFrac * 35) * 3;
          d[i]     = Math.max(0, Math.min(255, Math.round(20 + yFrac * 8 + wave)));
          d[i + 1] = Math.max(0, Math.min(255, Math.round(44 + yFrac * 10 + wave)));
          d[i + 2] = Math.max(0, Math.min(255, Math.round(56 + yFrac * 10 + wave)));
        } else {
          /* Land 3D shaded relief: enhance contrast so ridges & valleys pop sharply */
          const lum = (r * 0.35 + g * 0.45 + b * 0.20) / 255;
          const rel = Math.max(0, Math.min(1, (lum - 0.56) * 2.55 + 0.52));
          /* Olive-drab valleys -> warm khaki slopes -> sunlit parchment ridges */
          d[i]     = Math.max(0, Math.min(255, Math.round(44 + rel * 144)));
          d[i + 1] = Math.max(0, Math.min(255, Math.round(52 + rel * 136)));
          d[i + 2] = Math.max(0, Math.min(255, Math.round(34 + rel * 98)));
        }
      }
      ctx.putImageData(id, 0, 0);
    } catch (e) {
      ctx.fillStyle = "rgba(38, 42, 28, 0.35)";
      ctx.fillRect(0, 0, W, H);
    }
    return c;
  }

  /* ---------- Preload Both Real Maps ---------- */
  function preload(cb) {
    if (cb) onReadyCallback = cb;
    if (!worldImg) {
      worldImg = new Image();
      worldImg.onload = () => {
        worldGradedCanvas = buildGradedWorldCanvas(worldImg);
        if (onReadyCallback) onReadyCallback();
      };
      worldImg.src = WORLD_SRC;
    }
    if (!hkImg) {
      hkImg = new Image();
      hkImg.onload = () => {
        hkGradedCanvas = buildGradedHKCanvas(hkImg);
        if (onReadyCallback) onReadyCallback();
      };
      hkImg.src = HK_SRC;
    }
  }

  /* ---------- Shared War-Room Cartographic Overlays ---------- */
  function drawPaperPatina(ctx, W, H) {
    /* Subtle war-room map table fold creases */
    ctx.save();
    ctx.strokeStyle = "rgba(0, 0, 0, 0.16)";
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach(f => {
      ctx.beginPath(); ctx.moveTo(W * f, 0); ctx.lineTo(W * f, H); ctx.stroke();
    });
    ctx.beginPath(); ctx.moveTo(0, H * 0.5); ctx.lineTo(W, H * 0.5); ctx.stroke();

    /* Warm overhead war-room desk lamp vignette */
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.25, W * 0.5, H * 0.5, W * 0.68);
    vig.addColorStop(0, "rgba(255, 240, 200, 0.04)");
    vig.addColorStop(0.65, "rgba(18, 16, 12, 0.08)");
    vig.addColorStop(1, "rgba(6, 9, 10, 0.52)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    /* Crisp double brass cartographic frame border */
    ctx.strokeStyle = "rgba(198, 168, 96, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(5, 5, W - 10, H - 10);
    ctx.strokeStyle = "rgba(198, 168, 96, 0.18)";
    ctx.lineWidth = 0.75;
    ctx.strokeRect(9, 9, W - 18, H - 18);
    ctx.restore();
  }

  function drawWorldGraticule(ctx, vb) {
    const scaleX = 1000 / vb.w;
    ctx.save();
    ctx.lineWidth = 0.6 / scaleX;
    ctx.strokeStyle = "rgba(218, 198, 142, 0.14)";
    for (let lon = -180; lon <= 180; lon += 30) {
      const x = lonToX(lon);
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 520); ctx.stroke();
    }
    for (let lat = -60; lat <= 75; lat += 15) {
      const y = latToY(lat);
      ctx.setLineDash(lat === 0 ? [5 / scaleX, 3 / scaleX] : []);
      ctx.strokeStyle = lat === 0 ? "rgba(226, 194, 118, 0.28)" : "rgba(218, 198, 142, 0.13)";
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1000, y); ctx.stroke();
    }
    ctx.setLineDash([]);

    /* Strategic sea lanes / theater rhumb accents */
    ctx.strokeStyle = "rgba(205, 178, 112, 0.11)";
    ctx.lineWidth = 0.7 / scaleX;
    ctx.setLineDash([3 / scaleX, 5 / scaleX]);
    const routes = [
      [[-70, 42], [-10, 50]],      /* North Atlantic Convoy */
      [[10, 36], [32, 31]],        /* Mediterranean */
      [[104, 1], [114, 22], [139, 35]], /* South China Sea */
      [[-158, 21], [177, 28], [144, 13]], /* Central Pacific */
    ];
    for (const r of routes) {
      ctx.beginPath();
      r.forEach(([lo, la], idx) => {
        const px = lonToX(lo), py = latToY(la);
        if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }
    ctx.setLineDash([]);

    /* Strategic WWII Campaign Frontline Advance Arrows (HoI4 Grease-Pencil Style) */
    const drawFrontArrow = (pts, color, widthScale) => {
      if (pts.length < 2) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = (widthScale || 1.6) / Math.sqrt(scaleX);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.setLineDash([5 / Math.sqrt(scaleX), 3 / Math.sqrt(scaleX)]);
      ctx.beginPath();
      pts.forEach(([lo, la], idx) => {
        const px = lonToX(lo), py = latToY(la);
        if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);
      /* Arrowhead at final leg */
      const [lo1, la1] = pts[pts.length - 2];
      const [lo2, la2] = pts[pts.length - 1];
      const x1 = lonToX(lo1), y1 = latToY(la1), x2 = lonToX(lo2), y2 = latToY(la2);
      const a = Math.atan2(y2 - y1, x2 - x1);
      const hl = 5.5 / Math.sqrt(scaleX);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - hl * Math.cos(a - 0.45), y2 - hl * Math.sin(a - 0.45));
      ctx.lineTo(x2 - hl * Math.cos(a + 0.45), y2 - hl * Math.sin(a + 0.45));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    /* Allied Western Offensive: UK -> Normandy -> Berlin */
    drawFrontArrow([[-2, 51], [-0.8, 49.4], [2.4, 48.8], [13.4, 52.5]], "rgba(116, 178, 224, 0.48)", 1.7);
    /* Red Army Counteroffensive: Stalingrad -> Kursk -> Warsaw -> Berlin */
    drawFrontArrow([[44.5, 48.7], [36.2, 51.7], [21.0, 52.2], [13.4, 52.5]], "rgba(226, 92, 78, 0.50)", 1.7);
    /* Pacific Island-Hopping: Hawaii -> Midway -> Leyte -> Iwo Jima -> Okinawa */
    drawFrontArrow([[-157.8, 21.3], [-177.4, 28.2], [160.0, -9.4], [141.3, 24.8], [127.8, 26.3]], "rgba(96, 196, 168, 0.46)", 1.6);
    /* China-Burma-India Counteroffensive */
    drawFrontArrow([[96.2, 21.9], [102.7, 25.0], [113.0, 28.2], [114.2, 22.3]], "rgba(228, 178, 86, 0.45)", 1.5);

    /* Theater cartographic watermarks */
    const labels = [
      { txt: "NORTH ATLANTIC", lon: -38, lat: 41, sz: 10 },
      { txt: "PACIFIC THEATER", lon: -145, lat: 10, sz: 11 },
      { txt: "INDIAN OCEAN", lon: 76, lat: -15, sz: 10 },
      { txt: "WESTERN & MED. THEATER", lon: 6, lat: 47, sz: 7.5 },
      { txt: "EASTERN FRONT", lon: 42, lat: 56, sz: 8.5 },
      { txt: "CHINA–BURMA–INDIA", lon: 105, lat: 31, sz: 8 },
    ];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const lb of labels) {
      ctx.font = `700 ${lb.sz / Math.sqrt(scaleX)}px Georgia, serif`;
      ctx.fillStyle = "rgba(232, 214, 162, 0.34)";
      ctx.fillText(lb.txt, lonToX(lb.lon), latToY(lb.lat));
    }
    ctx.restore();
  }

  function drawHKTacticalOverlay(ctx) {
    ctx.save();
    /* Subtle military grid (1941 British War Office Cassini grid style) */
    ctx.strokeStyle = "rgba(220, 202, 148, 0.13)";
    ctx.lineWidth = 0.65;
    for (let x = 80; x < 1000; x += 80) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 520); ctx.stroke();
    }
    for (let y = 65; y < 520; y += 65) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1000, y); ctx.stroke();
    }

    /* Shenzhen River / Sino-British Frontier dashed line */
    const borderPts = [
      [114.01, 22.50], [114.07, 22.52], [114.113, 22.528], [114.16, 22.548], [114.22, 22.548]
    ];
    ctx.strokeStyle = "rgba(230, 188, 102, 0.68)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    borderPts.forEach(([lo, la], i) => {
      const x = hkLonToX(lo), y = hkLatToY(la);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    /* Gin Drinkers' Line (醉酒灣防線) — Crimson fortified defense belt */
    const gdlPts = [
      [114.115, 22.355], [114.145, 22.376], [114.178, 22.362], [114.215, 22.350], [114.258, 22.345]
    ];
    ctx.strokeStyle = "rgba(218, 72, 62, 0.85)";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 4]);
    ctx.beginPath();
    gdlPts.forEach(([lo, la], i) => {
      const x = hkLonToX(lo), y = hkLatToY(la);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    /* Kowloon-Canton Railway (九廣鐵路) */
    const kcrPts = [
      [114.113, 22.528], [114.142, 22.495], [114.165, 22.445], [114.186, 22.382], [114.178, 22.332], [114.172, 22.295]
    ];
    ctx.strokeStyle = "rgba(42, 34, 24, 0.78)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    kcrPts.forEach(([lo, la], i) => {
      const x = hkLonToX(lo), y = hkLatToY(la);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.strokeStyle = "rgba(235, 218, 174, 0.55)";
    ctx.lineWidth = 1.0;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    /* 1941 Battle of Hong Kong Chronological Advance Arrows (Dec 8 -> Dec 25) */
    const hkLegs = [
      [[476, 46], [518, 222]],   /* 12.8 Shenzhen -> 12.9 Gin Drinkers' Line */
      [[518, 222], [544, 306]],  /* -> 12.12 Kowloon */
      [[518, 222], [672, 326]],  /* -> 12.11 Devil's Peak */
      [[672, 326], [604, 336]],  /* -> 12.18 North Point Crossing */
      [[604, 336], [572, 382]],  /* -> 12.19 Wong Nai Chung Gap */
      [[604, 336], [632, 368]],  /* -> 12.20 Jardine's Lookout */
      [[572, 382], [626, 432]],  /* -> 12.24 Stanley Peninsula */
    ];
    ctx.save();
    for (const [[x1, y1], [x2, y2]] of hkLegs) {
      const mx = (x1 + x2) / 2 + (y1 - y2) * 0.12;
      const my = (y1 + y2) / 2 + (x2 - x1) * 0.12;
      ctx.strokeStyle = "rgba(232, 96, 76, 0.62)";
      ctx.lineWidth = 2.0;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx, my, x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
      const a = Math.atan2(y2 - my, x2 - mx);
      ctx.fillStyle = "rgba(244, 118, 92, 0.85)";
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 8 * Math.cos(a - 0.42), y2 - 8 * Math.sin(a - 0.42));
      ctx.lineTo(x2 - 8 * Math.cos(a + 0.42), y2 - 8 * Math.sin(a + 0.42));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    /* Authentic 1941 British War Office Cartographic Labels */
    const hkLabels = [
      { txt: "新界  NEW TERRITORIES", lon: 114.07, lat: 22.44, sz: 11, col: "rgba(242,232,198,0.82)" },
      { txt: "醉酒灣防線 GIN DRINKERS' LINE", lon: 114.175, lat: 22.390, sz: 9, col: "rgba(255,155,142,0.92)" },
      { txt: "九龍半島 KOWLOON", lon: 114.16, lat: 22.332, sz: 9.5, col: "rgba(244,234,198,0.86)" },
      { txt: "維多利亞港 VICTORIA HARBOUR", lon: 114.135, lat: 22.295, sz: 9.5, col: "rgba(170,214,230,0.82)" },
      { txt: "香港島 HONG KONG ISLAND", lon: 114.155, lat: 22.238, sz: 10, col: "rgba(248,236,196,0.88)" },
      { txt: "大嶼山 LANTAU ISLAND", lon: 113.94, lat: 22.255, sz: 10, col: "rgba(236,224,188,0.72)" },
      { txt: "南中國海 SOUTH CHINA SEA", lon: 114.34, lat: 22.17, sz: 10, col: "rgba(160,204,220,0.58)" },
    ];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const lb of hkLabels) {
      const x = hkLonToX(lb.lon), y = hkLatToY(lb.lat);
      ctx.font = `700 ${lb.sz}px "Noto Serif TC", Georgia, serif`;
      ctx.fillStyle = "rgba(12, 16, 18, 0.72)";
      ctx.fillText(lb.txt, x + 1, y + 1);
      ctx.fillStyle = lb.col;
      ctx.fillText(lb.txt, x, y);
    }

    /* Map Title Cartouche (Top-Left) */
    ctx.fillStyle = "rgba(18, 22, 20, 0.78)";
    ctx.fillRect(18, 16, 250, 44);
    ctx.strokeStyle = "rgba(198, 168, 96, 0.65)";
    ctx.lineWidth = 1;
    ctx.strokeRect(18, 16, 250, 44);
    ctx.textAlign = "left";
    ctx.fillStyle = "#e6cfa0";
    ctx.font = '700 12px "Noto Serif TC", Georgia, serif';
    ctx.fillText("1941 香港防禦作戰地形圖", 28, 33);
    ctx.fillStyle = "#a89d80";
    ctx.font = '600 9px "Consolas", monospace';
    ctx.fillText("WAR OFFICE RELIEF CHART · DEC 1941", 28, 49);
    ctx.restore();
  }

  /* ---------- Public API: Render World Map synced to SVG viewBox ---------- */
  function renderWorldMap(canvas, viewBoxStr) {
    if (!canvas) return;
    preload(() => renderWorldMap(canvas, viewBoxStr));

    const parts = (viewBoxStr || "0 0 1000 520").trim().split(/\s+/).map(Number);
    const vb = { x: parts[0] || 0, y: parts[1] || 0, w: parts[2] || 1000, h: parts[3] || 520 };

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.max(600, Math.round((rect.width || 1000) * dpr));
    const H = Math.max(312, Math.round((rect.height || 520) * dpr));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#12212b";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.scale(W / vb.w, H / vb.h);
    ctx.translate(-vb.x, -vb.y);

    if (worldGradedCanvas) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(worldGradedCanvas, 0, 0, worldGradedCanvas.width, worldGradedCanvas.height, 0, 0, 1000, 520);
    } else {
      /* Loading placeholder */
      ctx.fillStyle = "#172936";
      ctx.fillRect(0, 0, 1000, 520);
      ctx.fillStyle = "#cfa64e";
      ctx.font = "600 14px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("正在載入最高統帥部真實地理圖資…", 500, 260);
    }

    drawWorldGraticule(ctx, vb);
    ctx.restore();

    drawPaperPatina(ctx, W, H);
  }

  /* ---------- Public API: Render 1941 HK Topographical Map ---------- */
  function renderHKMap(canvas) {
    if (!canvas) return;
    preload(() => renderHKMap(canvas));

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.max(600, Math.round((rect.width || 1000) * dpr));
    const H = Math.max(312, Math.round((rect.height || 520) * dpr));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#142a38";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.scale(W / 1000, H / 520);

    if (hkGradedCanvas) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(hkGradedCanvas, 0, 0, hkGradedCanvas.width, hkGradedCanvas.height, 0, 0, 1000, 520);
    } else {
      ctx.fillStyle = "#162d3c";
      ctx.fillRect(0, 0, 1000, 520);
      ctx.fillStyle = "#cfa64e";
      ctx.font = "600 14px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("正在載入 1941 香港高程地形圖…", 500, 260);
    }

    drawHKTacticalOverlay(ctx);
    ctx.restore();

    drawPaperPatina(ctx, W, H);
  }

  /* Kick off background preload immediately */
  preload();

  return { renderWorldMap, renderHKMap, preload, hkLonToX, hkLatToY };
})();
