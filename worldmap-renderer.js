/* ==========================================================================
 * 烽煙棋局 · 二戰作戰室連續實感世界戰略圖 & 1941 香港地形圖渲染引擎
 * (WWII War Room Relief Cartography Canvas Renderer for World & HK 1941 Maps)
 * - 與戰鬥地圖 (map-renderer.js) 共用一致的西北光照浮雕、水深等深線、地形等高線與復古紙紋視覺語言
 * - 絕不改動戰鬥地圖本身
 * ========================================================================== */
"use strict";

const WorldMapRenderer = (function() {

  /* ---------- Deterministic Noise ---------- */
  function hash2(x, y, seed) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function fbm(x, y, seed, oct) {
    let v = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < (oct || 3); i++) {
      v += smoothNoise(x * freq, y * freq, seed + i * 97) * amp;
      norm += amp; amp *= 0.5; freq *= 2.02;
    }
    return v / norm;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- High-Detail Geographic Lon/Lat Coastlines (Natural Equirectangular) ---------- */
  /* Uses exact same projection as battles-data.js: lonToX(lon)=(lon+188)/376*1000, latToY(lat)=(84-lat)/150*520 */
  const WORLD_POLYS = [
    /* North & Central America */
    [[-168,66],[-162,70],[-154,71],[-140,70],[-126,70],[-112,68],[-95,69],[-82,66],[-80,62],[-85,56],[-78,52],[-76,60],[-65,60],[-56,52],[-60,46],[-66,44],[-70,42],[-74,40],[-76,35],[-80,31],[-80,25],[-83,28],[-89,30],[-97,26],[-97,19],[-90,21],[-87,21],[-88,16],[-83,15],[-83,10],[-78,8],[-80,9],[-85,10],[-92,15],[-104,19],[-109,24],[-112,28],[-114,31],[-110,23],[-115,28],[-118,34],[-122,38],[-124,43],[-124,49],[-130,54],[-138,59],[-148,60],[-158,56],[-165,55],[-162,59],[-166,62]],
    /* Greenland */
    [[-52,60],[-43,60],[-36,66],[-22,70],[-18,77],[-28,82],[-48,82],[-64,78],[-70,76],[-58,72],[-53,66]],
    /* Iceland */
    [[-24,64],[-22,66],[-14,66],[-14,64],[-19,63.5]],
    /* Cuba & Hispaniola */
    [[-84,22],[-80,23],[-75,20],[-78,20],[-82,21.5]],
    [[-74,18.5],[-69,19.5],[-68.5,18.2],[-72,18]],
    /* South America */
    [[-78,9],[-74,11],[-68,11],[-61,10],[-52,5],[-50,0],[-42,-3],[-35,-6],[-38,-14],[-40,-21],[-44,-23],[-49,-28],[-54,-35],[-58,-38],[-65,-42],[-67,-48],[-68,-54],[-72,-55],[-75,-48],[-73,-39],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-79,2]],
    /* British Isles (Great Britain + Ireland) */
    [[-5.5,50],[-1,50.8],[1.7,52.5],[0,53.5],[-1.5,55.5],[-2,57.7],[-5,58.6],[-6,56.5],[-3.5,54],[-5,51.5]],
    [[-10,51.8],[-9.5,54.2],[-6,55.2],[-6,52.2]],
    /* Continental Europe + Scandinavia + Russia + Asia */
    [[-9.2,37],[-9.4,41.5],[-8.8,43.4],[-2,43.4],[-4.5,48.2],[2,51],[5,53.2],[8.5,54],[8.5,57],[10.5,57.5],[10.5,54.5],[14,54],[19,54.8],[21,56],[24,57.5],[24,59.5],[29,60],[22,60.5],[21,63.5],[25,65.5],[21,64],[17,60],[16,56],[12.5,56],[11,59],[5.5,59],[5.5,62],[11,65],[15,68.5],[20,70],[28,71],[32,69],[41,67],[39,65],[44,66],[44,68],[58,69],[66,71],[72,73],[84,73],[102,77],[114,74],[136,72],[160,70],[178,66],[172,62],[162,60],[160,55],[156,51],[162,56],[152,60],[140,56],[136,54],[141,51],[136,44],[131,42.5],[128,40],[129,35.2],[126.5,35],[126,38],[124,40],[121,39],[122,40.8],[118,39],[120,37.5],[122.5,37],[119.5,35],[121.8,31.3],[121,28],[118,24.5],[114.2,22.3],[110,20.5],[108,21.5],[106,18],[109,13],[105,9],[102,12],[100,13.5],[100.5,8],[103.8,1.4],[101.5,3],[99,7],[98,13],[96,16.5],[94,16],[92,21],[88,22],[85,19.5],[80,13],[77.5,8],[73,16],[72,21],[68,23],[66,25],[60,25],[56,26.5],[51,29.5],[48,30],[50,26],[56,24],[59,22],[53,16],[44,12.5],[41,17],[35,28],[32.5,31.2],[35.5,33],[36,36.8],[30,36.5],[26.5,39],[29,41.2],[27,42],[30,46],[34,45],[36.5,45.5],[39,47],[41,42],[36,41.5],[29,41.3],[26,40.5],[23,38],[22,36.5],[20,39.5],[18,42],[13.5,45.5],[12.5,44],[16,41.5],[18.5,40],[16,38],[14,40.5],[10,44],[6,43.2],[3,42.5],[0,39],[-5.5,36]],
    /* Corsica, Sardinia, Sicily, Crete, Cyprus */
    [[9,42.8],[9.5,41.4],[8.5,41.4]],
    [[8.3,41],[9.7,40.8],[9.5,39],[8.3,39.2]],
    [[12.5,38],[15.6,38.2],[15.1,36.7],[12.6,37.4]],
    [[23.5,35.5],[26.3,35.2],[25.5,35],[23.6,35.2]],
    [[32.3,35],[34.5,35.6],[33.8,34.7]],
    /* Africa */
    [[-6,35.8],[3,36.8],[10.5,37],[11.5,33],[20,32.5],[25,31.6],[32.5,31.2],[35,24],[40,18],[43.5,12],[51,11.8],[49,5],[41,-1],[40,-10],[40,-16],[35,-24],[31,-30],[25,-34],[18.4,-34.2],[15,-26],[12,-17],[12,-6],[9,4],[3,6.3],[-4,5],[-11,6.5],[-17.5,14.8],[-16,21],[-10,30]],
    /* Madagascar */
    [[49.3,-12],[50.4,-16],[47,-25],[43.5,-24],[44.5,-17]],
    /* Sri Lanka */
    [[80,9.5],[81.8,7.2],[80.2,6],[79.7,8]],
    /* Taiwan & Hainan */
    [[121.6,25.2],[121.9,24.5],[121,22],[120.2,23.2]],
    [[109.5,20],[111,19.8],[110.5,18.3],[108.8,18.7]],
    /* Japan (Hokkaido, Honshu, Shikoku, Kyushu) */
    [[141.5,45.4],[145.5,43.3],[143,42],[140,41.6],[140.5,43.5]],
    [[141.3,41.4],[142,39],[140.8,35.7],[139,34.8],[135.5,33.5],[131,34],[133,35.5],[136.5,36.8],[139.5,38.5],[140,40.8]],
    [[132.5,33.4],[134.6,34],[134.2,33.2],[132.6,32.8]],
    [[130.5,33.8],[131.8,32.5],[130.7,31],[129.8,32.5]],
    /* Sakhalin */
    [[142.5,54.2],[143.5,51],[142.8,46],[141.8,46.5],[142,52]],
    /* Philippines (Luzon, Visayas, Mindanao) */
    [[120.8,18.5],[122.4,17],[124,13],[121,13.5],[120,16]],
    [[122.5,11.5],[125.2,11.5],[124.8,9.8],[122.2,10]],
    [[123.5,8.5],[126.5,8.8],[125.5,5.8],[122,7]],
    /* Maritime Southeast Asia (Sumatra, Java, Borneo, Sulawesi, New Guinea) */
    [[95.3,5.5],[99.5,3.2],[104.5,-1],[105.8,-5.8],[103.5,-5],[99,0.5],[95.5,4.2]],
    [[105.5,-6.2],[114.4,-7.8],[114.2,-8.6],[106,-7.2]],
    [[109,1.8],[115,5],[118.5,6.8],[119,1.5],[116,-3.8],[111,-3.2],[109.5,-0.5]],
    [[119,1],[125,1.5],[122.5,-4.5],[119.5,-5.5],[118.8,-2]],
    [[131,-1.5],[136,-2],[141,-2.6],[147,-6.5],[150.6,-10.4],[147,-9.5],[143,-8.5],[138,-8],[134,-4.5]],
    /* Australia & Tasmania */
    [[114,-22],[122,-18],[130,-12],[136,-12.5],[136,-15.5],[141,-17],[142.5,-10.8],[146,-18],[153,-26],[153.5,-29],[150,-37.5],[145,-38.5],[139,-36],[134,-33],[128,-32],[121,-34],[115,-34.5],[113.5,-26]],
    [[144.8,-40.8],[148.2,-41],[147,-43.4],[145.2,-42.5]],
    /* New Zealand */
    [[172.8,-34.5],[178.4,-37.7],[175.4,-41.4],[173.8,-39]],
    [[173.8,-41],[170.5,-46],[166.5,-46],[171,-42]],
    /* Solomon Islands & New Britain */
    [[155.5,-6.3],[161.8,-10.5],[160.2,-9.7],[154.8,-6.8]],
    [[148.3,-5.8],[152.2,-4.2],[151.6,-5.2],[148.8,-6.2]],
  ];

  /* Major World Mountain Ranges (lon, lat, radiusLon, radiusLat, height) */
  const WORLD_MOUNTAINS = [
    /* Himalayas & Tibetan Plateau */
    [86, 30, 14, 5, 1.0], [95, 29, 10, 5, 0.95], [76, 35, 9, 4, 0.9], [100, 34, 9, 5, 0.8],
    /* Alps, Pyrenees, Carpathians, Balkans */
    [10, 46.5, 5.5, 2.2, 0.85], [0, 42.7, 3, 1.2, 0.65], [24, 46, 4.5, 2.5, 0.65], [21, 41, 3.5, 2.5, 0.65],
    /* Caucasus & Urals & Scandinavia */
    [43.5, 42.8, 5, 2, 0.9], [60, 60, 3.5, 10, 0.55], [12, 64, 5, 6, 0.65],
    /* Anatolia & Iranian Zagros */
    [35, 39, 7, 2.5, 0.7], [48, 33, 6, 4, 0.75],
    /* North China / Manchuria / Japan / Burma / PNG */
    [120, 46, 5, 6, 0.55], [108, 33, 6, 4, 0.65], [138, 36.5, 2.2, 2.5, 0.7], [97, 23, 3.5, 5, 0.75], [142, -5.5, 7, 2.2, 0.8],
    /* Rockies & Andes */
    [-115, 46, 8, 13, 0.85], [-105, 36, 6, 9, 0.75], [-71, -18, 4.5, 16, 0.95], [-71, -40, 3.5, 13, 0.85],
    /* Atlas & Ethiopian Highlands */
    [-4, 32.5, 6, 2, 0.65], [39, 9, 5, 5, 0.75],
  ];

  /* Major Strategic Rivers (for realistic WWII map detail) */
  const WORLD_RIVERS = [
    /* Volga */   [[33,57],[38,58],[44,56.3],[49,54.5],[45.5,51.5],[44.5,48.7],[48,46.2]],
    /* Dnieper */ [[33,55.5],[30.5,52],[30.5,50.4],[35,48.5],[32.5,46.6]],
    /* Danube */  [[9,48],[16.4,48.2],[19,47.5],[20.5,44.8],[26,44.2],[29.5,45.2]],
    /* Rhine */   [[9,46.8],[7.6,47.6],[8.2,50],[6.8,51.2],[4.2,51.9]],
    /* Yangtze */ [[94,34],[100,28],[106.5,29.5],[114.3,30.6],[118.8,32.1],[121.8,31.4]],
    /* Yellow */  [[98,35],[106,38.5],[111,40.5],[111,34.8],[115,35.2],[119,37.8]],
    /* Nile */    [[32.5,0],[32.5,15.6],[33,22],[31.2,30.1],[31,31.4]],
  ];

  /* ---------- High-Detail 1941 Hong Kong Topographical Geography (in 1000x520 space) ---------- */
  const HK_LAND_POLYS = [
    /* New Territories Mainland & Kowloon Peninsula */
    [[90,0],[875,0],[880,48],[835,72],[778,86],[740,74],[708,82],[662,115],[636,126],[668,142],[712,135],[745,112],[795,126],[825,165],[805,212],[762,216],[732,192],[702,210],[718,242],[694,268],[668,264],[642,248],[618,260],[578,248],[545,256],[512,272],[482,282],[462,272],[452,246],[436,225],[406,216],[372,202],[338,200],[298,214],[252,222],[214,210],[182,188],[168,162],[195,142],[185,118],[152,112],[122,95],[105,65]],
    /* Hong Kong Island (accurate silhouette: Kennedy Town -> Central -> Causeway Bay -> North Point -> Shau Kei Wan -> Chai Wan -> Cape D'Aguilar -> Stanley -> Repulse Bay -> Aberdeen -> Pok Fu Lam) */
    [[392,332],[422,318],[462,314],[502,316],[540,315],[576,312],[616,320],[652,336],[678,355],[696,384],[688,412],[678,438],[662,448],[645,436],[640,408],[622,404],[604,424],[596,456],[586,482],[566,484],[554,458],[552,428],[526,422],[496,416],[470,404],[444,398],[420,382],[396,364],[386,348]],
    /* Lantau Island */
    [[118,320],[162,292],[216,272],[268,264],[306,274],[324,296],[308,324],[278,342],[242,368],[198,386],[148,396],[112,380],[98,354]],
    /* Tsing Yi Island */
    [[334,232],[364,226],[376,246],[356,262],[332,254]],
    /* Lamma Island */
    [[352,418],[388,410],[404,434],[396,466],[376,482],[356,464],[362,440]],
    /* Cheung Chau & Peng Chau */
    [[268,392],[284,390],[286,414],[270,412]],
    [[318,322],[334,320],[336,336],[320,336]],
    /* Stonecutters Island (1941) */
    [[416,246],[442,244],[444,256],[416,258]],
    /* Ap Lei Chau */
    [[448,406],[472,408],[470,422],[446,418]],
  ];

  /* Real 1941 Hong Kong Mountain Peaks (x, y, rx, ry, elev) */
  const HK_PEAKS = [
    /* Tai Mo Shan 957m */    [345, 134, 66, 42, 1.0],
    /* Needle Hill & Grassy */[428, 152, 34, 24, 0.72],
    /* Ma On Shan 702m */     [605, 148, 46, 32, 0.85],
    /* Lion Rock 495m */      [502, 182, 36, 22, 0.68],
    /* Kowloon Peak 602m */   [588, 198, 42, 26, 0.78],
    /* Devil's Peak 222m */   [676, 246, 26, 20, 0.56],
    /* Castle Peak 583m */    [215, 162, 36, 28, 0.74],
    /* Lantau Peak 934m */    [192, 344, 52, 34, 0.95],
    /* Victoria Peak 552m */  [442, 352, 36, 24, 0.76],
    /* Mt Nicholson / Wong Nai Chung */ [506, 364, 30, 22, 0.66],
    /* Jardine's Lookout & Mt Butler */ [574, 356, 36, 24, 0.72],
    /* Violet Hill & Twins */ [536, 402, 30, 22, 0.64],
    /* Stanley Mound */       [575, 452, 22, 18, 0.50],
  ];

  /* ---------- Canvas Render: World Strategic Relief Map ---------- */
  function renderWorldMap(canvas, viewBoxStr) {
    if (!canvas) return;
    const vb = (viewBoxStr || "0 0 1000 520").split(/\s+/).map(Number);
    const [vx, vy, vw, vh] = vb;

    const W = 1000, H = 520;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const cw = Math.round(W * dpr), ch = Math.round(H * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    /* Render at 500x260 offscreen pixel buffer for crisp continuous topography + bathymetry */
    const rw = 500, rh = 260;
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = rw; maskCanvas.height = rh;
    const mctx = maskCanvas.getContext("2d");

    /* Map (vx..vx+vw, vy..vy+vh) into (0..rw, 0..rh) */
    const toPx = x => ((x - vx) / vw) * rw;
    const toPy = y => ((y - vy) / vh) * rh;

    /* 1. Draw sharp land mask */
    mctx.fillStyle = "#000";
    mctx.fillRect(0, 0, rw, rh);
    mctx.fillStyle = "#fff";
    for (const poly of WORLD_POLYS) {
      mctx.beginPath();
      for (let i = 0; i < poly.length; i++) {
        const px = toPx(lonToX(poly[i][0]));
        const py = toPy(latToY(poly[i][1]));
        if (i === 0) mctx.moveTo(px, py); else mctx.lineTo(px, py);
      }
      mctx.closePath();
      mctx.fill();
    }
    const sharpMask = mctx.getImageData(0, 0, rw, rh).data;

    /* 2. Draw blurred coastal shelf mask for realistic ocean bathymetry */
    const blurCanvas = document.createElement("canvas");
    blurCanvas.width = rw; blurCanvas.height = rh;
    const bctx = blurCanvas.getContext("2d");
    bctx.filter = "blur(6px)";
    bctx.drawImage(maskCanvas, 0, 0);
    const shelfMask = bctx.getImageData(0, 0, rw, rh).data;

    /* 3. Pixel-level continuous WWII relief & naval chart rendering */
    const outCanvas = document.createElement("canvas");
    outCanvas.width = rw; outCanvas.height = rh;
    const octx = outCanvas.getContext("2d");
    const img = octx.createImageData(rw, rh);
    const data = img.data;
    const elevBuf = new Float32Array(rw * rh);

    for (let py = 0; py < rh; py++) {
      const sy = vy + (py / rh) * vh;
      const lat = 84 - (sy / 520) * 150;
      for (let px = 0; px < rw; px++) {
        const sx = vx + (px / rw) * vw;
        const lon = (sx / 1000) * 376 - 188;
        const i = py * rw + px;
        const idx = i * 4;

        const isLand = sharpMask[idx] > 120;
        const shelf = shelfMask[idx] / 255;
        const n1 = fbm(sx * 0.025, sy * 0.025, 1941, 3);
        const n2 = fbm(sx * 0.08, sy * 0.08, 1944, 2);
        const grain = (hash2(px, py, 1945) - 0.5) * 9;

        if (!isLand) {
          /* WWII Naval Chart Bathymetry Ocean */
          elevBuf[i] = -1.0;
          const depth = clamp(1 - shelf * 1.4, 0, 1);
          let r = lerp(52, 23, depth);
          let g = lerp(84, 42, depth);
          let b = lerp(96, 56, depth);

          /* Subtle bathymetric contour bands near coasts */
          if (shelf > 0.08 && shelf < 0.72) {
            const band = (shelf * 10) % 1;
            if (band < 0.14) { r += 12; g += 16; b += 17; }
          }
          /* Subtle aged chart water texture */
          const wt = (n1 - 0.5) * 12;
          data[idx]     = clamp(r + wt + grain * 0.7, 0, 255);
          data[idx + 1] = clamp(g + wt + grain * 0.7, 0, 255);
          data[idx + 2] = clamp(b + wt + grain * 0.7, 0, 255);
          data[idx + 3] = 255;
        } else {
          /* Continuous WWII Topographical Land Elevation & Biome */
          let elev = 0.18 + n1 * 0.22 + n2 * 0.08;
          for (let m = 0; m < WORLD_MOUNTAINS.length; m++) {
            const mt = WORLD_MOUNTAINS[m];
            const dx = (lon - mt[0]) / mt[2];
            const dy = (lat - mt[1]) / mt[3];
            const d2 = dx * dx + dy * dy;
            if (d2 < 1.8) {
              elev += Math.exp(-d2 * 1.8) * mt[4] * (0.75 + n2 * 0.5);
            }
          }
          elevBuf[i] = elev;

          /* Biome palette matching our WWII battle map (olive-drab / desert ochre / tundra / alpine) */
          let r = 104, g = 114, b = 78; // Temperate olive plain
          const absLat = Math.abs(lat);

          /* Sahara / Arabia / Central Asia / Australia desert ochre */
          const inDesert = (lon > -16 && lon < 62 && lat > 14 && lat < 33)
            || (lon > 55 && lon < 105 && lat > 36 && lat < 46)
            || (lon > 115 && lon < 142 && lat < -20 && lat > -32);
          if (inDesert) {
            const dt = 0.65 + n1 * 0.3;
            r = lerp(r, 178, dt); g = lerp(g, 152, dt); b = lerp(b, 102, dt);
          } else if (absLat < 16) {
            /* Tropical jungle deeper green */
            r = lerp(r, 72, 0.55); g = lerp(g, 96, 0.55); b = lerp(b, 58, 0.55);
          } else if (absLat > 57) {
            /* Subarctic / Siberian / Greenland tundra & snow */
            const st = clamp((absLat - 57) / 16, 0, 1);
            r = lerp(r, 178, st * 0.78); g = lerp(g, 184, st * 0.78); b = lerp(b, 174, st * 0.78);
          }

          /* Mountain highlands ochre-rock & snow peaks */
          if (elev > 0.55) {
            const mt = clamp((elev - 0.55) / 0.55, 0, 1);
            r = lerp(r, 134, mt * 0.75);
            g = lerp(g, 120, mt * 0.75);
            b = lerp(b, 94,  mt * 0.75);
          }
          if (elev > 0.92) {
            const sp = clamp((elev - 0.92) / 0.3, 0, 1);
            r = lerp(r, 214, sp * 0.7); g = lerp(g, 212, sp * 0.7); b = lerp(b, 204, sp * 0.7);
          }

          /* Natural mottling + aged map patina */
          const mot = (n1 - 0.5) * 24;
          data[idx]     = clamp(r + mot + grain, 0, 255);
          data[idx + 1] = clamp(g + mot * 0.95 + grain, 0, 255);
          data[idx + 2] = clamp(b + mot * 0.8 + grain, 0, 255);
          data[idx + 3] = 255;
        }
      }
    }

    /* 4. 3D NW Hillshading + Topographic Contours + Crisp Ink Coastlines */
    for (let py = 1; py < rh - 1; py++) {
      for (let px = 1; px < rw - 1; px++) {
        const i = py * rw + px;
        const e = elevBuf[i];
        const idx = i * 4;
        if (e > -0.5) {
          /* Crisp coastline ink outline */
          if (elevBuf[i - 1] < -0.5 || elevBuf[i + 1] < -0.5 || elevBuf[i - rw] < -0.5 || elevBuf[i + rw] < -0.5) {
            data[idx] *= 0.48; data[idx + 1] *= 0.46; data[idx + 2] *= 0.40;
            continue;
          }
          const dx = elevBuf[i + 1] - elevBuf[i - 1];
          const dy = elevBuf[i + rw] - elevBuf[i - rw];
          const shade = clamp((-dx - dy) * 3.0, -0.36, 0.36);
          data[idx]     = clamp(data[idx]     * (1 + shade), 0, 255);
          data[idx + 1] = clamp(data[idx + 1] * (1 + shade), 0, 255);
          data[idx + 2] = clamp(data[idx + 2] * (1 + shade), 0, 255);

          /* Fine topographic elevation contours */
          const b0 = Math.floor(e * 6.5);
          if (b0 !== Math.floor(elevBuf[i + 1] * 6.5) || b0 !== Math.floor(elevBuf[i + rw] * 6.5)) {
            data[idx] *= 0.86; data[idx + 1] *= 0.84; data[idx + 2] *= 0.78;
          }
        }
      }
    }

    octx.putImageData(img, 0, 0);

    /* 5. Draw onto high-DPI visible canvas + vector rivers, rhumb lines, graticule & patina */
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(outCanvas, 0, 0, W, H);

    const mapX = x => ((x - vx) / vw) * W;
    const mapY = y => ((y - vy) / vh) * H;

    /* Strategic Rivers */
    ctx.strokeStyle = "rgba(42, 76, 94, 0.65)";
    ctx.lineWidth = Math.max(1.1, 1.5 * (1000 / vw) * 0.55);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const riv of WORLD_RIVERS) {
      ctx.beginPath();
      for (let i = 0; i < riv.length; i++) {
        const rx = mapX(lonToX(riv[i][0])), ry = mapY(latToY(riv[i][1]));
        if (i === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
      }
      ctx.stroke();
    }

    /* Subtle Rhumb Lines (Naval Chart Compass Rays) */
    ctx.strokeStyle = "rgba(218, 204, 168, 0.08)";
    ctx.lineWidth = 0.8;
    const hubs = [[mapX(340), mapY(220)], [mapX(880), mapY(250)]];
    for (const [hx, hy] of hubs) {
      for (let a = 0; a < 16; a++) {
        const ang = (a * Math.PI) / 8;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + Math.cos(ang) * 900, hy + Math.sin(ang) * 900);
        ctx.stroke();
      }
    }

    /* Latitude / Longitude Graticule & Coordinate Ticks */
    ctx.strokeStyle = "rgba(215, 206, 182, 0.16)";
    ctx.lineWidth = 0.7;
    ctx.fillStyle = "rgba(222, 210, 180, 0.45)";
    ctx.font = '600 9.5px "Courier New", monospace';
    for (let lon = -150; lon <= 180; lon += 30) {
      const gx = mapX(lonToX(lon));
      if (gx < 0 || gx > W) continue;
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      ctx.fillText(`${Math.abs(lon)}°${lon < 0 ? "W" : (lon > 0 ? "E" : "")}`, gx + 3, 12);
    }
    for (let lat = -60; lat <= 75; lat += 15) {
      const gy = mapY(latToY(lat));
      if (gy < 0 || gy > H) continue;
      ctx.save();
      if (lat === 0) { ctx.strokeStyle = "rgba(218, 190, 125, 0.35)"; ctx.setLineDash([6, 5]); }
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      ctx.restore();
      ctx.fillText(`${Math.abs(lat)}°${lat > 0 ? "N" : (lat < 0 ? "S" : "EQ")}`, 5, gy - 3);
    }

    /* Vintage War Room Paper Fold Creases & Warm Lamp Vignette */
    drawWarRoomPatina(ctx, W, H);
    ctx.restore();
  }

  /* ---------- Canvas Render: 1941 Hong Kong Topographical War Map ---------- */
  function renderHKMap(canvas) {
    if (!canvas) return;
    const W = 1000, H = 520;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const cw = Math.round(W * dpr), ch = Math.round(H * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    const rw = 500, rh = 260;
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = rw; maskCanvas.height = rh;
    const mctx = maskCanvas.getContext("2d");

    mctx.fillStyle = "#000"; mctx.fillRect(0, 0, rw, rh);
    mctx.fillStyle = "#fff";
    for (const poly of HK_LAND_POLYS) {
      mctx.beginPath();
      for (let i = 0; i < poly.length; i++) {
        const px = poly[i][0] * 0.5, py = poly[i][1] * 0.5;
        if (i === 0) mctx.moveTo(px, py); else mctx.lineTo(px, py);
      }
      mctx.closePath();
      mctx.fill();
    }
    const sharpMask = mctx.getImageData(0, 0, rw, rh).data;

    const blurCanvas = document.createElement("canvas");
    blurCanvas.width = rw; blurCanvas.height = rh;
    const bctx = blurCanvas.getContext("2d");
    bctx.filter = "blur(5px)";
    bctx.drawImage(maskCanvas, 0, 0);
    const shelfMask = bctx.getImageData(0, 0, rw, rh).data;

    const outCanvas = document.createElement("canvas");
    outCanvas.width = rw; outCanvas.height = rh;
    const octx = outCanvas.getContext("2d");
    const img = octx.createImageData(rw, rh);
    const data = img.data;
    const elevBuf = new Float32Array(rw * rh);

    for (let py = 0; py < rh; py++) {
      const sy = py * 2;
      for (let px = 0; px < rw; px++) {
        const sx = px * 2;
        const i = py * rw + px;
        const idx = i * 4;
        const isLand = sharpMask[idx] > 120;
        const shelf = shelfMask[idx] / 255;
        const n1 = fbm(sx * 0.016, sy * 0.016, 1941, 3);
        const n2 = fbm(sx * 0.055, sy * 0.055, 1208, 2);
        const grain = (hash2(px, py, 1225) - 0.5) * 9;

        if (!isLand) {
          elevBuf[i] = -1.0;
          const depth = clamp(1 - shelf * 1.45, 0, 1);
          let r = lerp(56, 24, depth);
          let g = lerp(94, 48, depth);
          let b = lerp(104, 62, depth);
          if (shelf > 0.1 && shelf < 0.72 && ((shelf * 9) % 1) < 0.14) { r += 12; g += 15; b += 16; }
          const wt = (n1 - 0.5) * 10;
          data[idx]     = clamp(r + wt + grain * 0.6, 0, 255);
          data[idx + 1] = clamp(g + wt + grain * 0.6, 0, 255);
          data[idx + 2] = clamp(b + wt + grain * 0.6, 0, 255);
          data[idx + 3] = 255;
        } else {
          let elev = 0.14 + n1 * 0.18 + n2 * 0.06;
          for (let k = 0; k < HK_PEAKS.length; k++) {
            const pk = HK_PEAKS[k];
            const dx = (sx - pk[0]) / pk[2], dy = (sy - pk[1]) / pk[3];
            const d2 = dx * dx + dy * dy;
            if (d2 < 2.0) elev += Math.exp(-d2 * 1.7) * pk[4] * (0.78 + n2 * 0.44);
          }
          elevBuf[i] = elev;

          /* Hong Kong subtropical green hills -> rocky highland ridge -> urban brick-grey */
          let r = 88, g = 108, b = 70;
          if (elev > 0.48) {
            const mt = clamp((elev - 0.48) / 0.55, 0, 1);
            r = lerp(r, 128, mt * 0.72);
            g = lerp(g, 118, mt * 0.72);
            b = lerp(b, 86,  mt * 0.72);
          }
          /* Kowloon & HK Island North Shore Urban Districts */
          const inKowloon = sx > 455 && sx < 555 && sy > 205 && sy < 278;
          const inVictoriaCity = sx > 410 && sx < 570 && sy > 314 && sy < 338;
          if (inKowloon || inVictoriaCity) {
            r = lerp(r, 126, 0.55); g = lerp(g, 106, 0.55); b = lerp(b, 90, 0.55);
          }
          const mot = (n1 - 0.5) * 20;
          data[idx]     = clamp(r + mot + grain, 0, 255);
          data[idx + 1] = clamp(g + mot * 0.95 + grain, 0, 255);
          data[idx + 2] = clamp(b + mot * 0.8 + grain, 0, 255);
          data[idx + 3] = 255;
        }
      }
    }

    /* 3D NW Hillshading + Dense British War Office Topographic Contours */
    for (let py = 1; py < rh - 1; py++) {
      for (let px = 1; px < rw - 1; px++) {
        const i = py * rw + px;
        const e = elevBuf[i];
        const idx = i * 4;
        if (e > -0.5) {
          if (elevBuf[i - 1] < -0.5 || elevBuf[i + 1] < -0.5 || elevBuf[i - rw] < -0.5 || elevBuf[i + rw] < -0.5) {
            data[idx] *= 0.46; data[idx + 1] *= 0.44; data[idx + 2] *= 0.38;
            continue;
          }
          const dx = elevBuf[i + 1] - elevBuf[i - 1];
          const dy = elevBuf[i + rw] - elevBuf[i - rw];
          const shade = clamp((-dx - dy) * 3.4, -0.38, 0.38);
          data[idx]     = clamp(data[idx]     * (1 + shade), 0, 255);
          data[idx + 1] = clamp(data[idx + 1] * (1 + shade), 0, 255);
          data[idx + 2] = clamp(data[idx + 2] * (1 + shade), 0, 255);

          const b0 = Math.floor(e * 9.5);
          if (b0 !== Math.floor(elevBuf[i + 1] * 9.5) || b0 !== Math.floor(elevBuf[i + rw] * 9.5)) {
            data[idx] *= 0.84; data[idx + 1] *= 0.82; data[idx + 2] *= 0.76;
          }
        }
      }
    }
    octx.putImageData(img, 0, 0);

    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(outCanvas, 0, 0, W, H);

    /* Shenzhen River */
    ctx.strokeStyle = "rgba(44, 88, 108, 0.85)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(125, 76); ctx.quadraticCurveTo(310, 86, 445, 62); ctx.quadraticCurveTo(610, 42, 775, 56);
    ctx.stroke();

    /* Shing Mun Reservoir */
    ctx.fillStyle = "#31687e";
    ctx.strokeStyle = "#1c3c4a";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(386, 158, 19, 9, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    /* Kowloon-Canton Railway (Lo Wu -> Tai Po -> Sha Tin -> Tsim Sha Tsui) */
    ctx.strokeStyle = "rgba(38, 32, 26, 0.78)";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(432, 65); ctx.quadraticCurveTo(510, 115, 530, 165); ctx.quadraticCurveTo(510, 215, 488, 276);
    ctx.stroke();
    ctx.setLineDash([]);

    /* Gin Drinkers' Line (Red Staff-Map Defense Arc with Bunker Ticks) */
    ctx.strokeStyle = "rgba(196, 52, 44, 0.88)";
    ctx.lineWidth = 2.6;
    ctx.setLineDash([9, 4]);
    ctx.beginPath();
    ctx.moveTo(328, 192); ctx.quadraticCurveTo(455, 162, 568, 194); ctx.quadraticCurveTo(640, 216, 688, 252);
    ctx.stroke();
    ctx.setLineDash([]);

    /* Subtle Military Grid */
    ctx.strokeStyle = "rgba(215, 206, 182, 0.14)";
    ctx.lineWidth = 0.6;
    for (let x = 50; x < W; x += 50) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 50; y < H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    /* Cartographic Labels */
    ctx.font = '700 11.5px "Noto Serif TC", Georgia, serif';
    ctx.fillStyle = "rgba(242, 234, 214, 0.88)";
    ctx.textAlign = "center";
    const labels = [
      [438, 46, "深圳河防線 · 羅湖橋"],
      [338, 122, "大帽山 (957m)"],
      [505, 164, "醉酒灣防線 (GIN DRINKERS' LINE)"],
      [502, 232, "九龍半島 · 啟德"],
      [742, 272, "鯉魚門海峽"],
      [200, 344, "大嶼山 (LANTAU)"],
      [438, 355, "太平山 (552m)"],
      [520, 442, "淺水灣"],
    ];
    for (const [lx, ly, txt] of labels) {
      ctx.fillStyle = "rgba(12, 14, 10, 0.78)";
      ctx.fillText(txt, lx + 1, ly + 1);
      ctx.fillStyle = txt.includes("醉酒灣") ? "#f2948c" : "#eee4cc";
      ctx.fillText(txt, lx, ly);
    }

    ctx.font = 'italic 700 12.5px Georgia, serif';
    ctx.fillStyle = "rgba(176, 208, 220, 0.65)";
    ctx.fillText("V I C T O R I A   H A R B O U R   (維多利亞港)", 510, 300);
    ctx.fillText("S O U T H   C H I N A   S E A", 215, 468);

    drawWarRoomPatina(ctx, W, H);
    ctx.restore();
  }

  function drawWarRoomPatina(ctx, W, H) {
    /* Subtle paper fold creases */
    ctx.strokeStyle = "rgba(14, 12, 8, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 0); ctx.lineTo(W * 0.5, H);
    ctx.moveTo(0, H * 0.5); ctx.lineTo(W, H * 0.5);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 248, 224, 0.08)";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + 1, 0); ctx.lineTo(W * 0.5 + 1, H);
    ctx.moveTo(0, H * 0.5 + 1); ctx.lineTo(W, H * 0.5 + 1);
    ctx.stroke();

    /* Warm WWII War Room overhead brass lamp vignette */
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, H * 0.35, W * 0.5, H * 0.5, W * 0.62);
    vig.addColorStop(0, "rgba(255, 236, 188, 0.04)");
    vig.addColorStop(0.7, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(10, 12, 8, 0.44)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  return { renderWorldMap, renderHKMap };
})();
