/* ==========================================================================
   ArchCode RAG Landing Page Interactions (Clean 8-Screen Flow)
   ========================================================================== */

// Editable Benchmark Data for the Editorial Dot Plot (@5 / @10 / @20)
// ArchCode RAG uses measured values; reference baselines can be updated directly here.
const BENCHMARK_X = ["Recall@5", "Recall@10", "Recall@20"];
const BENCHMARK_X_PCT = [20, 50, 80];
const BENCHMARK_SERIES = [
  {
    id: "archcode",
    name: "ArchCode RAG",
    color: "#e85d2a",
    primary: true,
    hollow: false,
    xJitter: [0, 0, 0],
    values: [88.9, 94.3, 99.3],
    note: "实测值",
  },
  {
    id: "sag",
    name: "SAG Wiki",
    color: "#141c24",
    primary: false,
    hollow: false,
    xJitter: [0, 0, 0],
    values: [66.0, 79.0, 86.0],
    note: "参照路径（≤79% 上限）",
  },
  {
    id: "ragflow",
    name: "RAGFlow",
    color: "#3f4752",
    primary: false,
    hollow: false,
    xJitter: [0, 0, 0],
    values: [61.0, 74.0, 82.0],
    note: "参照路径（≤79% 上限）",
  },
  {
    id: "gnote",
    name: "Google Note",
    color: "#6b7280",
    primary: false,
    hollow: true,
    xJitter: [0, 0, 0],
    values: [56.0, 69.0, 77.0],
    note: "参照路径（≤79% 上限）",
  },
  {
    id: "gpt",
    name: "GPT astra3 直问",
    color: "#9ca3af",
    primary: false,
    hollow: true,
    xJitter: [0, 0, 0],
    values: [48.0, 58.0, 65.0],
    note: "参照路径（≤79% 上限）",
  },
];

function renderBenchmarkDotPlot() {
  const stage = document.getElementById("benchmark-dotplot");
  const dotsWrap = document.getElementById("dotplot-dots");
  const legend = document.getElementById("benchmark-legend");
  const backdropNum = document.getElementById("dotplot-backdrop-num");
  const statusOrb = document.getElementById("dotplot-status-orb");
  const activeNameEl = document.getElementById("dotplot-active-name");
  const tooltip = document.getElementById("chart-tooltip");
  if (!stage || !dotsWrap || !legend) return;

  const yMin = 40;
  const yMax = 100;
  // Map value 40..100 -> top% 92%..18% so 99.3% floating labels never clip at top edge
  const valToTopPct = (val) => 18 + ((yMax - val) / (yMax - yMin)) * 74;

  let selectedId = "archcode";
  const allDotButtons = [];
  const legendButtons = [];

  function selectPath(id) {
    const series = BENCHMARK_SERIES.find((s) => s.id === id) || BENCHMARK_SERIES[0];
    selectedId = series.id;
    stage.setAttribute("data-selected", selectedId);

    // Update giant backdrop number (Recall@10 headline figure for the selected path)
    if (backdropNum) {
      const targetText = `${series.values[1].toFixed(1)}%`;
      if (backdropNum.textContent !== targetText) {
        backdropNum.classList.add("is-swapping");
        window.setTimeout(() => {
          backdropNum.textContent = targetText;
          backdropNum.classList.remove("is-swapping");
        }, 120);
      }
    }

    if (activeNameEl) activeNameEl.textContent = series.name;
    if (statusOrb) {
      if (series.primary) {
        statusOrb.style.background = "";
      } else {
        statusOrb.style.background = series.color;
      }
    }

    allDotButtons.forEach(({ btn, seriesId }) => {
      const isSel = seriesId === selectedId;
      btn.classList.toggle("is-selected", isSel);
      btn.classList.toggle("is-dimmed", !isSel);
    });

    legendButtons.forEach(({ btn, seriesId }) => {
      btn.classList.toggle("is-active", seriesId === selectedId);
      btn.setAttribute("aria-pressed", String(seriesId === selectedId));
    });
  }

  // Create dots only (no connecting lines!)
  BENCHMARK_SERIES.forEach((series) => {
    series.values.forEach((val, i) => {
      const leftPct = BENCHMARK_X_PCT[i] + (series.xJitter?.[i] || 0);
      const topPct = valToTopPct(val);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dot-point";
      if (series.primary) btn.classList.add("dot-point--archcode");
      if (series.hollow) btn.classList.add("dot-point--hollow");
      btn.style.left = `${leftPct}%`;
      btn.style.top = `${topPct}%`;
      btn.setAttribute("aria-label", `${series.name} ${BENCHMARK_X[i]} ${val}%`);

      const circle = document.createElement("span");
      circle.className = "dot-point__circle";
      const label = document.createElement("span");
      label.className = "dot-point__label";
      label.textContent = `${val}%`;
      btn.append(circle, label);

      btn.addEventListener("click", () => selectPath(series.id));

      btn.addEventListener("mouseenter", () => {
        if (!tooltip) return;
        tooltip.innerHTML = `<strong>${series.name}</strong> · ${BENCHMARK_X[i]}: <span class="mono">${val}%</span>`;
        tooltip.style.left = `${leftPct}%`;
        tooltip.style.top = `${topPct}%`;
        tooltip.hidden = false;
      });
      btn.addEventListener("mouseleave", () => {
        if (tooltip) tooltip.hidden = true;
      });

      dotsWrap.append(btn);
      allDotButtons.push({ btn, seriesId: series.id });
    });

    // Legend path selector button
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "legend-chip";
    chip.innerHTML = `<span class="legend-chip__swatch ${series.primary ? "legend-chip__swatch--archcode" : ""}" style="background:${series.color}"></span><span>${series.name}</span>`;
    chip.addEventListener("click", () => selectPath(series.id));
    legend.append(chip);
    legendButtons.push({ btn: chip, seriesId: series.id });
  });

  selectPath("archcode");
}

renderBenchmarkDotPlot();

// 0a. Inline Eval Set Disclosure Toggle Button (right after benchmark intro paragraph)
const evalToggleBtn = document.getElementById("eval-toggle-btn");
const evalInlinePanel = document.getElementById("eval-inline-panel");
if (evalToggleBtn && evalInlinePanel) {
  evalToggleBtn.addEventListener("click", () => {
    const nextOpen = evalInlinePanel.hidden;
    evalInlinePanel.hidden = !nextOpen;
    evalToggleBtn.setAttribute("aria-expanded", String(nextOpen));
  });
}

// 0. Solution Section: 4 Tightly-Packed Reference-Faithful Polar Dot-Matrix Spheres (High-FPS + 4 Bespoke Behaviors)
// Performance architecture:
//   - Zero DOM layout reads per frame (positions cached on resize only)
//   - Per-sphere precomputed Float32Arrays + 12-level luminance batched Canvas draw calls
//   - Static offscreen cache for resting spheres (2, 3, 4) -> 1 drawImage blit when idle
// 4 Distinct Domain Motions on Hover (combined with localized cursor illumination):
//   * Orb 01 (入库):     Chaotic noisy scatter at rest -> cursor locally snaps dots cleanly onto ordered rings (with tidy persistence trail)
//   * Orb 02 (检索):     Multi-hop constellation pulse -> stars twinkle, top seeds radiate 0.75px rays to neighbors & re-select (rerank cycle)
//   * Orb 03 (交互):     Lat/lon memory-tree paths crawl dot-by-dot along spherical meridians & parallels from cursor region
//   * Orb 04 (人工审核): 5-slice Rubik's-sphere mechanical rotation -> misaligned slices rotate & lock into crisp meridian alignment
function initSolutionOrbCarousel() {
  const showcase = document.getElementById("solution-orb-showcase");
  if (!showcase) return;

  const canvas = document.getElementById("solution-orb-canvas");
  const stage = showcase.querySelector(".orb-stage");
  const slots = [...showcase.querySelectorAll(".orb-slot")];
  const hudStep = document.getElementById("orb-hud-step");
  const hudTitle = document.getElementById("orb-hud-title");
  const hudMeta = document.getElementById("orb-hud-meta");
  const hudDesc = document.getElementById("orb-hud-desc");

  const STEPS = [
    { step: "01", title: "入库",       meta: "99.24% 准确率",   desc: "各类型文件清洗 · 混沌归序与表格质检",   href: "#ingest" },
    { step: "02", title: "检索 · 核心", meta: "Recall@10 → 95%", desc: "多路召回 + 星群闪烁重排 + 多跳扩散",   href: "#retrieval" },
    { step: "03", title: "交互",       meta: "可选 LLM 底座",   desc: "项目记忆库 · 沿经纬脉络生长的图形问答", href: "#workspace" },
    { step: "04", title: "人工审核",   meta: "100% 原文回源",   desc: "魔方式分层校准 · 原书坐标精确对齐核验", href: "#trust" },
  ];

  let active = 1;
  let hoveredIdx = -1;

  const updateHud = (idx) => {
    const item = STEPS[idx] || STEPS[1];
    if (hudStep) hudStep.textContent = item.step;
    if (hudTitle) hudTitle.textContent = item.title;
    if (hudMeta) hudMeta.textContent = item.meta;
    if (hudDesc) hudDesc.textContent = item.desc;
  };

  const sync = (nextIdx) => {
    active = (nextIdx + STEPS.length) % STEPS.length;
    slots.forEach((slot, i) => slot.setAttribute("data-active", String(i === active)));
    updateHud(hoveredIdx >= 0 ? hoveredIdx : active);
  };

  showcase.querySelectorAll("[data-orb-select]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-orb-select"));
      sync(idx);
      const target = STEPS[idx]?.href;
      if (target) document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    });
  });

  sync(active);

  if (!canvas || !stage) return;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  // Deterministic PRNG for clean chaos offsets & constellation graphs
  let prngSeed = 202612;
  const rand = () => {
    prngSeed = (prngSeed * 16807) % 2147483647;
    return (prngSeed - 1) / 2147483646;
  };

  // ---------------------------------------------------------------------------
  // 1. Precompute Compact Reference-Faithful Polar Hemisphere Ring Template
  //    28 tightly packed concentric rings per hemisphere -> ~2,500 visible dots/sphere
  //    Preserves silky reference density while running effortlessly at 120fps!
  // ---------------------------------------------------------------------------
  const HALF_RINGS = 28;
  const ringSpecs = [];
  for (let ri = 0; ri <= HALF_RINGS; ri += 1) {
    const u = ri / HALF_RINGS;
    const theta = Math.pow(u, 1.32) * (Math.PI * 0.5);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const count = ri === 0 ? 1 : Math.max(12, Math.round(sinT * 132));
    ringSpecs.push({ ri, u, theta, sinT, cosT, count });
  }

  // Build per-sphere static geometry arrays (side = -1 left pole, +1 right pole)
  // For Orb 0 (Ingest): also store chaos offsets (dx, dy) & per-dot tidy persistence (0..1)
  // For Orb 3 (Review): store 5 Rubik's-slice index (0..4) along X axis so slices rotate smoothly
  const POLE_TILT = 0.34;
  const sphereModels = [0, 1, 2, 3].map((sphereIdx) => {
    const pts = [];
    // Lookup grid for Orb 2 (lat/lon snake paths): indexed by [sideIdx][ri][di]
    const gridLookup = [[], []];

    for (let sIdx = 0; sIdx < 2; sIdx += 1) {
      const side = sIdx === 0 ? -1 : 1;
      const isContactPole = (side === 1 && sphereIdx < 3) || (side === -1 && sphereIdx > 0);
      const contactWeight = isContactPole ? 1.0 : 0.36;

      for (let ri = 0; ri <= HALF_RINGS; ri += 1) {
        const spec = ringSpecs[ri];
        if (side === -1 && spec.u > 0.999) {
          gridLookup[sIdx][ri] = [];
          continue;
        }
        const rowIndices = [];
        const w = spec.cosT * spec.cosT;
        const ang = -side * POLE_TILT * w;
        const cA = Math.cos(ang);
        const sA = Math.sin(ang);
        const cullThresh = -0.30 * spec.cosT - 0.06 * (1 - spec.cosT);
        const poleIntensity = Math.pow(spec.cosT, 1.35);

        // Assign 5 coaxial Rubik's slices along horizontal X (0..4) for Orb 04
        const xNorm = side * spec.cosT; // -1..+1
        const sliceIdx = Math.min(4, Math.max(0, Math.floor(((xNorm + 1) * 0.5) * 5)));

        for (let di = 0; di < spec.count; di += 1) {
          const phi = (di / spec.count) * Math.PI * 2 + (ri % 2) * (Math.PI / spec.count);
          const cosP = Math.cos(phi);
          const sinP = Math.sin(phi);
          const lx = side * spec.cosT;
          const ly = spec.sinT * sinP;
          const lz = spec.sinT * cosP;

          const rx = lx * cA + lz * sA;
          const rz = -lx * sA + lz * cA;
          const ry = ly;

          // Keep all front-visible points (for Orb 04 Rubik rotation we also keep a few limb points)
          const keep = sphereIdx === 3 ? true : rz >= cullThresh;
          if (!keep) {
            rowIndices.push(-1);
            continue;
          }

          const depthVis = Math.max(0, (rz - cullThresh) / (1 - cullThresh));
          const baseAlpha = Math.pow(depthVis, 1.08) * (0.12 + 0.74 * poleIntensity * contactWeight);
          const baseDotNorm = 0.48 + 0.44 * poleIntensity * contactWeight + 0.16 * depthVis;

          // Chaos jitter vectors for Orb 01 (Ingest)
          const jAng = rand() * Math.PI * 2;
          const jMag = 0.045 + rand() * 0.115;

          const idx = pts.length;
          pts.push({
            side,
            sIdx,
            ri,
            di,
            phi,
            u: spec.u,
            cosT: spec.cosT,
            sinT: spec.sinT,
            cA,
            sA,
            cullThresh,
            poleIntensity,
            contactWeight,
            rx,
            ry,
            rz,
            depthVis,
            baseAlpha,
            baseDotNorm,
            // Orb 01 chaos displacement in unit sphere space
            jx: Math.cos(jAng) * jMag,
            jy: Math.sin(jAng) * jMag,
            tidy: 0, // 0 = chaotic, 1 = ordered by cursor sweep
            // Orb 04 Rubik slice index
            sliceIdx,
            // Cached screen positions (updated on resize)
            sx: 0,
            sy: 0,
          });
          rowIndices.push(idx);
        }
        gridLookup[sIdx][ri] = rowIndices;
      }
    }

    return { sphereIdx, pts, gridLookup };
  });

  // ---------------------------------------------------------------------------
  // 2. Orb 02 (Retrieval) Prebuilt Mini Constellation Hop Graph on Front Sphere Center
  // ---------------------------------------------------------------------------
  const orb2Model = sphereModels[1];
  const orb2FrontPool = orb2Model.pts
    .map((p, idx) => ({ p, idx }))
    .filter(({ p }) => p.rz > 0.56 && Math.abs(p.rx) < 0.72 && Math.abs(p.ry) < 0.72);

  // Pick 3 rotating well-spaced mini-constellation sets right across the front sphere face
  const orb2Cycles = [0, 1, 2].map(() => {
    const candidates = [];
    for (let k = 0; k < 18; k += 1) {
      const pick = orb2FrontPool[Math.floor(rand() * orb2FrontPool.length)];
      if (pick) candidates.push(pick.idx);
    }
    // Select 4 well-separated seeds so rays spread cleanly across the front hemisphere
    const seeds = [];
    for (let k = 0; k < candidates.length && seeds.length < 4; k += 1) {
      const cIdx = candidates[k];
      const cp = orb2Model.pts[cIdx];
      const farEnough = seeds.every((sIdx) => {
        const sp = orb2Model.pts[sIdx];
        return Math.hypot(cp.rx - sp.rx, cp.ry - sp.ry) > 0.30;
      });
      if (farEnough) seeds.push(cIdx);
    }
    const hops = seeds.map((seedIdx) => {
      const sp = orb2Model.pts[seedIdx];
      const nearby = orb2FrontPool
        .map(({ p, idx }) => ({
          idx,
          d: Math.hypot(p.rx - sp.rx, p.ry - sp.ry),
        }))
        .filter((o) => o.d > 0.16 && o.d < 0.44)
        .sort((a, b) => a.d - b.d);
      const targets = [];
      for (let t = 0; t < Math.min(4, nearby.length); t += 1) {
        targets.push(nearby[Math.floor((t * nearby.length) / 4)].idx);
      }
      return { seedIdx, targets };
    });
    return { candidates, seeds, hops };
  });

  // ---------------------------------------------------------------------------
  // 3. Orb 03 (Interaction) Front-Face Lat/Lon Memory-Tree Paths Along Spherical Grid
  // ---------------------------------------------------------------------------
  const orb3Model = sphereModels[2];
  function buildFrontLatLonPath(startSIdx, startRi, startPhi, steps) {
    const path = [];
    let sIdx = startSIdx;
    let ri = startRi;
    let phi = startPhi; // front center sits around phi = 0 (cos(phi) > 0.6)
    let mode = 0; // 0 = step along latitude ring (phi), 1 = step across meridian (ri)
    let dir = rand() > 0.5 ? 1 : -1;

    for (let k = 0; k < steps; k += 1) {
      const row = orb3Model.gridLookup[sIdx]?.[ri];
      if (!row || !row.length) break;
      const normPhi = ((phi % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const di = Math.round((normPhi / (Math.PI * 2)) * row.length) % row.length;
      const ptIdx = row[di];
      if (ptIdx >= 0 && orb3Model.pts[ptIdx].rz > 0.35) {
        if (path[path.length - 1] !== ptIdx) path.push(ptIdx);
      }
      if (k > 0 && k % 3 === 0) {
        mode = 1 - mode;
        dir = rand() > 0.5 ? 1 : -1;
      }
      if (mode === 0) {
        // Stay squarely on the front-facing arc (-0.95 .. +0.95 rad around phi=0)
        let nextPhi = phi + dir * 0.15;
        if (nextPhi > 0.92 || nextPhi < -0.92) {
          dir = -dir;
          nextPhi = phi + dir * 0.15;
        }
        phi = nextPhi;
      } else {
        let nextRi = ri + dir * 2;
        if (nextRi > HALF_RINGS - 1) {
          // Cross seamlessly across the equator into the opposite hemisphere!
          sIdx = 1 - sIdx;
          nextRi = HALF_RINGS - 2;
          dir = -1;
        } else if (nextRi < 6) {
          dir = 1;
          nextRi = 8;
        }
        ri = nextRi;
      }
    }
    return path;
  }

  const orb3Paths = [
    buildFrontLatLonPath(0, 18, -0.45, 16),
    buildFrontLatLonPath(1, 20,  0.35, 16),
    buildFrontLatLonPath(0, 24,  0.10, 16),
    buildFrontLatLonPath(1, 14, -0.25, 15),
    buildFrontLatLonPath(0, 14,  0.55, 15),
    buildFrontLatLonPath(1, 24, -0.55, 15),
  ].filter((p) => p.length >= 5);

  // ---------------------------------------------------------------------------
  // 4. Layout Cache + 12-Bucket Fast Luminance Renderer + Static Offscreen Cache
  // ---------------------------------------------------------------------------
  const LUM_BUCKETS = 12;
  const LUM_COLORS = Array.from({ length: LUM_BUCKETS }, (_, b) => {
    const v = Math.round(28 + (b / (LUM_BUCKETS - 1)) * 227);
    return `rgb(${v},${v},${v})`;
  });
  // Reusable flat typed buffers per bucket: [x0, y0, r0, x1, y1, r1, ...]
  const bucketData = Array.from({ length: LUM_BUCKETS }, () => new Float32Array(2400 * 3));
  const bucketLen = new Int32Array(LUM_BUCKETS);

  function resetBuckets() {
    bucketLen.fill(0);
  }

  function pushDot(x, y, r, alpha) {
    if (alpha < 0.04 || r < 0.35) return;
    const bi = Math.min(LUM_BUCKETS - 1, Math.max(0, Math.floor(alpha * LUM_BUCKETS)));
    const len = bucketLen[bi];
    const buf = bucketData[bi];
    if (len + 3 > buf.length) return;
    buf[len] = x;
    buf[len + 1] = y;
    buf[len + 2] = r;
    bucketLen[bi] = len + 3;
  }

  function flushBuckets(targetCtx) {
    for (let bi = 0; bi < LUM_BUCKETS; bi += 1) {
      const len = bucketLen[bi];
      if (len === 0) continue;
      const buf = bucketData[bi];
      targetCtx.fillStyle = LUM_COLORS[bi];
      targetCtx.beginPath();
      for (let i = 0; i < len; i += 3) {
        const x = buf[i];
        const y = buf[i + 1];
        const r = buf[i + 2];
        if (r <= 1.15) {
          // Sub-1.2px micro-dots: crisp tiny square is visually indistinguishable from arc and 8x faster!
          const d = r * 1.92;
          targetCtx.rect(x - r, y - r, d, d);
        } else {
          targetCtx.moveTo(x + r, y);
          targetCtx.arc(x, y, r, 0, Math.PI * 2);
        }
      }
      targetCtx.fill();
    }
  }

  // Offscreen static caches for resting spheres (2 & 3 stay static at rest; 0 & 3 rest with chaos/offset!)
  const staticCaches = [0, 1, 2, 3].map(() => document.createElement("canvas"));
  const staticCacheRect = { w: 0, h: 0 };

  let width = 1084;
  let height = 416;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let slotCenters = [135, 405, 675, 945];
  let sphereR = 114;
  let sphereCy = 238;
  let sphereFov = 336;
  let scaleUnit = 1;

  // Cached reduced-motion flag (no per-frame matchMedia call!)
  const rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduceMotion = rmQuery.matches;
  rmQuery.addEventListener?.("change", (e) => { reduceMotion = e.matches; });

  // Per-sphere smooth hover/activity energies (0..1) + pointer tracking
  const sphereEnergy = [0, 0, 0, 0];
  let pointerTargetX = -9999;
  let pointerTargetY = -9999;
  let pointerX = -9999;
  let pointerY = -9999;
  let pointerTargetStr = 0;
  let pointerStr = 0;
  let orb0Dirty = false; // true while Orb 01 tidy trail is relaxing back to chaos

  // Orb 04 Rubik's 5-slice initial misaligned offsets (radians around X axis)
  const RUBIK_INIT_OFFSETS = [-0.52, 0.38, -0.26, 0.44, -0.34];

  function rebuildGeometryAndCaches() {
    const r = stage.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) return false;
    width = r.width;
    height = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    slotCenters = slots.map((el, i) => {
      const sr = el.getBoundingClientRect();
      return sr.width > 10 ? sr.left - r.left + sr.width * 0.5 : (width / 4) * (i + 0.5);
    });
    const stepX = slotCenters.length >= 2 ? Math.abs(slotCenters[1] - slotCenters[0]) : width / 4;
    const maxVisualR = Math.min((stepX - 4) * 0.5, height * 0.365);
    sphereR = maxVisualR / 1.06;
    sphereCy = height * 0.575;
    sphereFov = sphereR * 2.95;
    scaleUnit = Math.max(0.76, sphereR / 114);

    // Precompute exact resting screen coordinates for every dot in every sphere
    for (let i = 0; i < 4; i += 1) {
      const cx = slotCenters[i];
      const pts = sphereModels[i].pts;
      for (let d = 0; d < pts.length; d += 1) {
        const pt = pts[d];
        const persp = sphereFov / (sphereFov - pt.rz * sphereR);
        pt.sx = cx + pt.rx * sphereR * persp;
        pt.sy = sphereCy + pt.ry * sphereR * persp;
      }
    }

    // Pre-render each sphere's resting state into a tight offscreen canvas for 0.05ms idle blitting!
    const pad = Math.ceil(sphereR * 1.25);
    const cacheSize = pad * 2;
    staticCacheRect.w = cacheSize;
    staticCacheRect.h = cacheSize;

    for (let i = 0; i < 4; i += 1) {
      const oc = staticCaches[i];
      oc.width = Math.round(cacheSize * dpr);
      oc.height = Math.round(cacheSize * dpr);
      const octx = oc.getContext("2d");
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.clearRect(0, 0, cacheSize, cacheSize);

      const cx = slotCenters[i];
      const ox = pad - cx;
      const oy = pad - sphereCy;
      renderSphereInto(octx, i, 0, 0, ox, oy, 0);
    }
    return true;
  }

  // Render a single sphere (either at rest into offscreen cache, or live with its bespoke hover behavior!)
  function renderSphereInto(targetCtx, i, energy, tSec, offsetX = 0, offsetY = 0, activePtrStr = 0) {
    const model = sphereModels[i];
    const pts = model.pts;
    const cx = slotCenters[i] + offsetX;
    const cy = sphereCy + offsetY;

    const breath01 = reduceMotion ? 0.5 : 0.5 + 0.5 * Math.sin(tSec * 2.6 + i * 1.1);
    const spotRadius = sphereR * (0.55 + 0.08 * breath01);
    const spotR2 = spotRadius * spotRadius;
    const invSpotR2 = 1 / spotR2;
    const spotCull2 = spotR2 * 2.5;
    const pX = pointerX + offsetX;
    const pY = pointerY + offsetY;

    resetBuckets();

    // =========================================================================
    // ORB 01 (入库): Chaotic at rest -> Cursor sweeps & snaps dots into crisp order!
    // =========================================================================
    if (i === 0) {
      for (let d = 0; d < pts.length; d += 1) {
        const pt = pts[d];
        const ordX = pt.sx + offsetX;
        const ordY = pt.sy + offsetY;

        let localSpot = 0;
        if (activePtrStr > 0.005) {
          const ddx = ordX - pX;
          const ddy = ordY - pY;
          const dist2 = ddx * ddx + ddy * ddy;
          if (dist2 < spotCull2) {
            localSpot = Math.exp(-dist2 * invSpotR2) * activePtrStr;
          }
        }

        // Chaos amount: 1 when untouched, snaps cleanly to 0 where cursor sweeps (pt.tidy -> 1)
        const chaos = 1 - Math.max(pt.tidy, localSpot);
        const drift = reduceMotion ? 0 : Math.sin(tSec * 2.1 + d * 0.37) * 0.18 * chaos;
        const x = ordX + (pt.jx + drift * 0.04) * sphereR * chaos;
        const y = ordY + (pt.jy + drift * 0.04) * sphereR * chaos;

        // Tidy ordered dots shine crisper & enlarge gently under cursor with breathing feel
        const tidyBoost = pt.tidy * 0.32;
        const alpha = Math.min(1, pt.baseAlpha * (0.85 + 0.15 * (1 - chaos)) + tidyBoost + localSpot * (0.68 + 0.15 * breath01));
        const dotR = pt.baseDotNorm * scaleUnit * (1 + pt.tidy * 0.22 + localSpot * (0.95 + 0.4 * breath01));
        pushDot(x, y, dotR, alpha);
      }
      flushBuckets(targetCtx);
      return;
    }

    // =========================================================================
    // ORB 02 (检索): Star twinkle -> Top seeds radiate 0.75px rays -> Hop & Rerank!
    // =========================================================================
    if (i === 1) {
      const cycleDur = 2.6;
      const cycleIdx = Math.floor(tSec / cycleDur) % orb2Cycles.length;
      const cycT = (tSec % cycleDur) / cycleDur; // 0..1
      const cyc = orb2Cycles[cycleIdx];

      // Draw base sphere dots with local cursor illumination
      for (let d = 0; d < pts.length; d += 1) {
        const pt = pts[d];
        const x = pt.sx + offsetX;
        const y = pt.sy + offsetY;

        let localSpot = 0;
        if (activePtrStr > 0.005) {
          const ddx = x - pX;
          const ddy = y - pY;
          const dist2 = ddx * ddx + ddy * ddy;
          if (dist2 < spotCull2) localSpot = Math.exp(-dist2 * invSpotR2) * activePtrStr;
        }

        const alpha = Math.min(1, pt.baseAlpha + localSpot * (0.62 + 0.16 * breath01) * (0.55 + 0.45 * pt.depthVis));
        const dotR = pt.baseDotNorm * scaleUnit * (1 + localSpot * (0.85 + 0.45 * breath01));
        pushDot(x, y, dotR, alpha);
      }
      flushBuckets(targetCtx);

      // When hovering Orb 02, overlay the crisp live twinkle -> radiate -> rerank cycle!
      if (energy > 0.02) {
        const pTwinkle = Math.min(1, cycT / 0.34);
        const pExpand  = Math.max(0, Math.min(1, (cycT - 0.30) / 0.35));
        const pRerank  = Math.max(0, Math.min(1, (cycT - 0.62) / 0.34));
        const fadeOut  = cycT > 0.88 ? Math.max(0, 1 - (cycT - 0.88) / 0.12) : 1;
        const master = energy * fadeOut;

        // 1) Crisp 0.75px rays from Top-3 seeds to their neighboring hop targets
        if (pExpand > 0.01) {
          targetCtx.lineWidth = 0.78;
          cyc.hops.forEach((h) => {
            const sp = pts[h.seedIdx];
            const sx0 = sp.sx + offsetX;
            const sy0 = sp.sy + offsetY;
            h.targets.forEach((tIdx, ti) => {
              const tp = pts[tIdx];
              const tx = tp.sx + offsetX;
              const ty = tp.sy + offsetY;
              const isWinner = ti === 0;
              const rayA = (isWinner ? 0.68 : 0.32 * (1 - pRerank * 0.7)) * master;
              targetCtx.strokeStyle = `rgba(255,255,255,${rayA.toFixed(3)})`;
              targetCtx.beginPath();
              targetCtx.moveTo(sx0, sy0);
              targetCtx.lineTo(sx0 + (tx - sx0) * pExpand, sy0 + (ty - sy0) * pExpand);
              targetCtx.stroke();
            });
          });
        }

        // 2) Twinkling candidates -> top seeds grow & shine, hop winners crystallize
        cyc.candidates.forEach((cIdx, ci) => {
          const cp = pts[cIdx];
          const isSeed = ci < 3;
          const flick = Math.floor(tSec * 14 + ci * 3) % 2 === 0 ? 1 : 0.45;
          const a = (isSeed ? 0.98 : (1 - pExpand * 0.75) * (0.5 + 0.5 * flick)) * master;
          if (a < 0.05) return;
          const r = (isSeed ? 2.4 + 1.15 * pTwinkle : 1.7 * flick) * scaleUnit;
          targetCtx.fillStyle = `rgba(255,255,255,${Math.min(1, a).toFixed(3)})`;
          targetCtx.beginPath();
          targetCtx.arc(cp.sx + offsetX, cp.sy + offsetY, r, 0, Math.PI * 2);
          targetCtx.fill();
        });

        if (pExpand > 0.55) {
          const hopVis = (pExpand - 0.55) / 0.45;
          cyc.hops.forEach((h) => {
            h.targets.forEach((tIdx, ti) => {
              const tp = pts[tIdx];
              const isWinner = ti === 0;
              const a = (isWinner ? 0.95 : 0.55 * (1 - pRerank * 0.75)) * hopVis * master;
              if (a < 0.05) return;
              const r = (isWinner ? 2.1 + 1.05 * pRerank : 1.55) * scaleUnit;
              targetCtx.fillStyle = `rgba(255,255,255,${Math.min(1, a).toFixed(3)})`;
              targetCtx.beginPath();
              targetCtx.arc(tp.sx + offsetX, tp.sy + offsetY, r, 0, Math.PI * 2);
              targetCtx.fill();
            });
          });
        }
      }
      return;
    }

    // =========================================================================
    // ORB 03 (交互): Lat/Lon Memory-Tree Lines Crawling Along Spherical Grid!
    // =========================================================================
    if (i === 2) {
      for (let d = 0; d < pts.length; d += 1) {
        const pt = pts[d];
        const x = pt.sx + offsetX;
        const y = pt.sy + offsetY;

        let localSpot = 0;
        if (activePtrStr > 0.005) {
          const ddx = x - pX;
          const ddy = y - pY;
          const dist2 = ddx * ddx + ddy * ddy;
          if (dist2 < spotCull2) localSpot = Math.exp(-dist2 * invSpotR2) * activePtrStr;
        }

        const alpha = Math.min(1, pt.baseAlpha + localSpot * (0.64 + 0.16 * breath01) * (0.55 + 0.45 * pt.depthVis));
        const dotR = pt.baseDotNorm * scaleUnit * (1 + localSpot * (0.88 + 0.42 * breath01));
        pushDot(x, y, dotR, alpha);
      }
      flushBuckets(targetCtx);

      if (energy > 0.02) {
        orb3Paths.forEach((path, pi) => {
          const segCount = path.length - 1;
          const cycle = ((tSec * 0.48 + pi * 0.31) % 1.35); // 0..1 grow, 1..1.35 fade smoothly
          const head = Math.min(1, cycle) * segCount;
          const tailFade = cycle > 1.0 ? Math.max(0, 1 - (cycle - 1.0) / 0.35) : 1;
          const alphaPath = energy * tailFade;
          if (alphaPath < 0.04) return;

          // Bias path brightness slightly brighter when closer to mouse cursor
          const midPt = pts[path[Math.floor(path.length * 0.5)]];
          const dCur = Math.hypot(midPt.sx + offsetX - pX, midPt.sy + offsetY - pY);
          const proxBoost = activePtrStr > 0.05 ? 0.48 + 0.52 * Math.exp(-(dCur * dCur) / (spotR2 * 2.4)) : 0.72;

          targetCtx.strokeStyle = `rgba(255,255,255,${(0.76 * alphaPath * proxBoost).toFixed(3)})`;
          targetCtx.lineWidth = 0.92;
          targetCtx.beginPath();

          const fullSegs = Math.floor(head);
          const frac = head - fullSegs;
          for (let s = 0; s < fullSegs && s < segCount; s += 1) {
            const p0 = pts[path[s]];
            const p1 = pts[path[s + 1]];
            if (s === 0) targetCtx.moveTo(p0.sx + offsetX, p0.sy + offsetY);
            targetCtx.lineTo(p1.sx + offsetX, p1.sy + offsetY);
          }
          if (fullSegs < segCount && frac > 0.01) {
            const p0 = pts[path[fullSegs]];
            const p1 = pts[path[fullSegs + 1]];
            if (fullSegs === 0) targetCtx.moveTo(p0.sx + offsetX, p0.sy + offsetY);
            targetCtx.lineTo(
              p0.sx + offsetX + (p1.sx - p0.sx) * frac,
              p0.sy + offsetY + (p1.sy - p0.sy) * frac
            );
          }
          targetCtx.stroke();

          // Lit white step nodes at reached vertices along the lat/lon path
          targetCtx.fillStyle = `rgba(255,255,255,${(0.95 * alphaPath * proxBoost).toFixed(3)})`;
          targetCtx.beginPath();
          const maxV = Math.min(path.length - 1, fullSegs);
          for (let v = 0; v <= maxV; v += 1) {
            const vp = pts[path[v]];
            const nr = (v === maxV ? 2.4 : 1.75) * scaleUnit;
            const vx = vp.sx + offsetX;
            const vy = vp.sy + offsetY;
            targetCtx.moveTo(vx + nr, vy);
            targetCtx.arc(vx, vy, nr, 0, Math.PI * 2);
          }
          targetCtx.fill();
        });
      }
      return;
    }

    // =========================================================================
    // ORB 04 (人工审核): 5-Slice Rubik's Sphere Rotation & Precision Meridian Lock!
    // =========================================================================
    // Smooth mechanical cycle when hovered: slices rotate from misaligned -> locked aligned -> hold -> gently offset
    const cyclePhase = energy > 0.01 && !reduceMotion ? (tSec * 0.45) % 1 : 0;
    // Align curve: 0 -> 1 smoothly, holds crisp alignment in [0.42..0.76], then eases slightly
    let alignProgress = 0;
    if (energy > 0.01) {
      if (reduceMotion) {
        alignProgress = energy;
      } else if (cyclePhase < 0.42) {
        const u = cyclePhase / 0.42;
        alignProgress = (1 - Math.pow(1 - u, 3)) * energy;
      } else if (cyclePhase < 0.78) {
        alignProgress = energy;
      } else {
        const u = (cyclePhase - 0.78) / 0.22;
        alignProgress = (1 - u * u * (3 - 2 * u)) * energy;
      }
    }

    // Subtle pointer-Y torque adds tactile Rubik feel when hovering
    const ptrYOffset = activePtrStr > 0.05 ? ((pY - cy) / sphereR) * 0.14 * energy : 0;
    const sliceAngles = RUBIK_INIT_OFFSETS.map((initAng, s) => {
      const staggeredAlign = Math.max(0, Math.min(1, alignProgress * 1.35 - s * 0.07));
      return initAng * (1 - staggeredAlign) + ptrYOffset * (s - 2) * 0.35;
    });

    const isLocked = alignProgress > 0.85;

    for (let d = 0; d < pts.length; d += 1) {
      const pt = pts[d];
      const dPhi = sliceAngles[pt.sliceIdx];
      const phi = pt.phi + dPhi;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const lx = pt.side * pt.cosT;
      const ly = pt.sinT * sinP;
      const lz = pt.sinT * cosP;

      const rx = lx * pt.cA + lz * pt.sA;
      const rz = -lx * pt.sA + lz * pt.cA;
      if (rz < pt.cullThresh) continue;

      const persp = sphereFov / (sphereFov - rz * sphereR);
      const x = cx + rx * sphereR * persp;
      const y = cy + ly * sphereR * persp;

      let localSpot = 0;
      if (activePtrStr > 0.005) {
        const ddx = x - pX;
        const ddy = y - pY;
        const dist2 = ddx * ddx + ddy * ddy;
        if (dist2 < spotCull2) localSpot = Math.exp(-dist2 * invSpotR2) * activePtrStr;
      }

      const depthVis = Math.max(0, (rz - pt.cullThresh) / (1 - pt.cullThresh));
      // Highlight the horizontal equatorial calibration seam (sinP ≈ 0) sharply when all 5 slices lock!
      const isCalibrationSeam = Math.abs(sinP) < 0.075 && cosP > 0.5;
      const lockBoost = isLocked && isCalibrationSeam ? 0.72 * energy : 0;

      const baseA = Math.pow(depthVis, 1.08) * (0.12 + 0.74 * pt.poleIntensity * pt.contactWeight);
      const alpha = Math.min(1, baseA + lockBoost + localSpot * (0.72 + 0.16 * breath01) * (0.55 + 0.45 * depthVis));
      const dotR = pt.baseDotNorm * scaleUnit * (1 + (isLocked && isCalibrationSeam ? 0.55 * energy : 0) + localSpot * (0.95 + 0.42 * breath01));
      pushDot(x, y, dotR, alpha);
    }
    flushBuckets(targetCtx);
  }

  let rafId = null;
  let lastNow = performance.now();
  let inView = true;

  function drawFrame(nowMs, dtSec) {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);

    const tSec = nowMs * 0.001;
    const pad = staticCacheRect.w * 0.5;

    // Update Orb 01 per-dot tidy persistence trail (brush snaps dots into order, slowly relaxes back over ~1.4s)
    if (sphereEnergy[0] > 0.005 || orb0Dirty) {
      const pts0 = sphereModels[0].pts;
      const brushR2 = (sphereR * 0.58) * (sphereR * 0.58);
      const relax = dtSec * 0.65;
      let anyTidy = false;
      for (let d = 0; d < pts0.length; d += 1) {
        const pt = pts0[d];
        if (pointerStr > 0.05 && hoveredIdx === 0) {
          const ddx = pt.sx - pointerX;
          const ddy = pt.sy - pointerY;
          const dist2 = ddx * ddx + ddy * ddy;
          if (dist2 < brushR2) {
            const targetTidy = Math.exp(-dist2 / (brushR2 * 0.55));
            if (targetTidy > pt.tidy) pt.tidy = Math.min(1, pt.tidy + (targetTidy - pt.tidy) * Math.min(1, dtSec * 16));
          }
        }
        if (pt.tidy > 0) {
          pt.tidy = Math.max(0, pt.tidy - relax);
          if (pt.tidy > 0.005) anyTidy = true;
        }
      }
      orb0Dirty = anyTidy;
    }

    // Draw each of the 4 spheres: ultra-fast offscreen blit when idle, live bespoke animation when active!
    for (let i = 0; i < 4; i += 1) {
      const cx = slotCenters[i];
      const nearCursor = pointerStr > 0.005 && Math.abs(pointerX - cx) < sphereR * 1.85;
      const isLive = sphereEnergy[i] > 0.005 || nearCursor || (i === 0 && orb0Dirty);

      if (!isLive) {
        ctx.drawImage(
          staticCaches[i],
          0, 0, staticCaches[i].width, staticCaches[i].height,
          cx - pad, sphereCy - pad, staticCacheRect.w, staticCacheRect.h
        );
      } else {
        renderSphereInto(ctx, i, sphereEnergy[i], tSec, 0, 0, pointerStr);
      }
    }
  }

  function tick(now) {
    const dt = Math.max(0.001, Math.min(0.05, (now - lastNow) * 0.001));
    lastNow = now;
    const smoothPos = 1 - Math.exp(-dt * 18);
    const smoothE = 1 - Math.exp(-dt * 9);

    pointerX += (pointerTargetX - pointerX) * smoothPos;
    pointerY += (pointerTargetY - pointerY) * smoothPos;
    pointerStr += (pointerTargetStr - pointerStr) * smoothE;
    if (Math.abs(pointerTargetStr - pointerStr) < 0.003) pointerStr = pointerTargetStr;

    let anyActive = pointerTargetStr > 0 || hoveredIdx >= 0 || pointerStr > 0.003 || orb0Dirty;
    for (let i = 0; i < 4; i += 1) {
      const target = hoveredIdx === i ? 1 : 0;
      sphereEnergy[i] += (target - sphereEnergy[i]) * smoothE;
      if (Math.abs(target - sphereEnergy[i]) < 0.003) sphereEnergy[i] = target;
      if (sphereEnergy[i] > 0.003) anyActive = true;
    }

    drawFrame(now, dt);

    if (inView && anyActive) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function ensureOrbAnim() {
    if (!rafId) {
      lastNow = performance.now() - 16;
      rafId = window.requestAnimationFrame(tick);
    }
  }

  // Zero-layout-thrash pointer tracking using cached stage rect
  let cachedStageRect = stage.getBoundingClientRect();
  const refreshRect = () => { cachedStageRect = stage.getBoundingClientRect(); };

  stage.addEventListener("pointerenter", (ev) => {
    inView = true;
    refreshRect();
    const mx = ev.clientX - cachedStageRect.left;
    const my = ev.clientY - cachedStageRect.top;
    pointerX = pointerTargetX = mx;
    pointerY = pointerTargetY = my;
    pointerTargetStr = 1;
    ensureOrbAnim();
  });
  stage.addEventListener("pointermove", (ev) => {
    inView = true;
    if (!cachedStageRect || cachedStageRect.width < 10) refreshRect();
    const mx = ev.clientX - cachedStageRect.left;
    const my = ev.clientY - cachedStageRect.top;
    if (pointerStr < 0.02) {
      pointerX = mx;
      pointerY = my;
    }
    pointerTargetX = mx;
    pointerTargetY = my;
    pointerTargetStr = 1;

    // Fast nearest-sphere detection (no DOM queries!)
    let nextHover = -1;
    let bestD = Infinity;
    for (let i = 0; i < 4; i += 1) {
      const d = Math.abs(mx - slotCenters[i]);
      if (d < bestD) {
        bestD = d;
        nextHover = i;
      }
    }
    if (nextHover !== hoveredIdx) {
      hoveredIdx = nextHover;
      updateHud(hoveredIdx >= 0 ? hoveredIdx : active);
    }
    ensureOrbAnim();
  });

  stage.addEventListener("pointerleave", () => {
    pointerTargetStr = 0;
    if (hoveredIdx !== -1) {
      hoveredIdx = -1;
      updateHud(active);
    }
    ensureOrbAnim();
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) {
          refreshRect();
          drawFrame(performance.now(), 0.016);
          if (pointerTargetStr > 0 || hoveredIdx >= 0 || orb0Dirty) ensureOrbAnim();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(stage);
  }

  window.addEventListener("resize", () => {
    rebuildGeometryAndCaches();
    refreshRect();
    drawFrame(performance.now(), 0.016);
  }, { passive: true });
  window.addEventListener("scroll", refreshRect, { passive: true });

  // Debug / verification helper: set pointer on any sphere & render at deterministic time tMs
  canvas.__previewOrb = (idx, relX = 0.0, relY = 0.0, tMs = 1200) => {
    hoveredIdx = idx;
    for (let i = 0; i < 4; i += 1) sphereEnergy[i] = i === idx ? 1 : 0;
    pointerTargetX = pointerX = slotCenters[idx] + relX * sphereR;
    pointerTargetY = pointerY = sphereCy + relY * sphereR;
    pointerTargetStr = pointerStr = 1;
    if (idx === 0) {
      const pts0 = sphereModels[0].pts;
      const brushR2 = (sphereR * 0.58) * (sphereR * 0.58);
      for (let d = 0; d < pts0.length; d += 1) {
        const pt = pts0[d];
        const dist2 = (pt.sx - pointerX) ** 2 + (pt.sy - pointerY) ** 2;
        pt.tidy = dist2 < brushR2 ? Math.exp(-dist2 / (brushR2 * 0.55)) : 0;
      }
    }
    updateHud(idx);
    const t0 = performance.now();
    drawFrame(tMs, 0.016);
    return +(performance.now() - t0).toFixed(2);
  };

  rebuildGeometryAndCaches();
  refreshRect();
  drawFrame(performance.now(), 0.016);
}

initSolutionOrbCarousel();

// 1. Sticky header border on scroll
const siteHeader = document.getElementById("site-header");
const syncHeaderState = () => {
  if (!siteHeader) return;
  siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
};
syncHeaderState();
window.addEventListener("scroll", syncHeaderState, { passive: true });

// 2. Accessible tablist controller (roving tabindex + hidden="until-found" + beforematch)
function initTabGroup(tabButtons, onSelect) {
  const tabs = [...tabButtons];
  if (!tabs.length) return;

  let activeIndex = Math.max(
    0,
    tabs.findIndex((t) => t.getAttribute("aria-selected") === "true")
  );

  const panels = tabs.map((tab) =>
    document.querySelector(`[role="tabpanel"][aria-labelledby="${tab.id}"]`)
  );

  function selectIndex(nextIdx, shouldFocus = false) {
    activeIndex = (nextIdx + tabs.length) % tabs.length;
    tabs.forEach((tab, idx) => {
      const selected = idx === activeIndex;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = panels[idx];
      if (panel) {
        if (selected) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "until-found");
        }
      }
    });
    if (shouldFocus) tabs[activeIndex].focus();
    if (typeof onSelect === "function") onSelect(activeIndex);
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => selectIndex(idx, false));
    tab.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        selectIndex(idx + 1, true);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        selectIndex(idx - 1, true);
      } else if (event.key === "Home") {
        event.preventDefault();
        selectIndex(0, true);
      } else if (event.key === "End") {
        event.preventDefault();
        selectIndex(tabs.length - 1, true);
      }
    });

    const panel = panels[idx];
    if (panel) {
      panel.addEventListener("beforematch", () => selectIndex(idx, false));
    }
  });

  selectIndex(activeIndex, false);
}

// 3. Silky Horizontal Accordion (CSS Grid fr interpolation + dynamic --h-open-w lock so inner visuals never reflow)
function initIngestAccordion() {
  const accordion = document.getElementById("ingest-accordion");
  if (!accordion) return;

  const cards = [...accordion.querySelectorAll("[data-h-card]")];
  const triggers = [...accordion.querySelectorAll("[data-h-trigger]")];
  let activeIdx = 0;

  // Measure the exact expanded card width once & on resize so inner content stays rock-steady during the curtain glide
  const syncOpenWidth = () => {
    const totalW = accordion.clientWidth;
    if (totalW > 200) {
      const openW = Math.round(((totalW - 24) * 5.25) / 7.25);
      accordion.style.setProperty("--h-open-w", `${openW}px`);
    }
  };
  syncOpenWidth();
  window.addEventListener("resize", syncOpenWidth, { passive: true });

  const sync = (nextIdx) => {
    activeIdx = nextIdx;
    accordion.setAttribute("data-active", String(activeIdx));

    cards.forEach((card) => {
      const idx = Number(card.getAttribute("data-h-card"));
      const isOpen = idx === activeIdx;
      card.setAttribute("data-expanded", String(isOpen));
      const body = card.querySelector(".h-card__body");
      if (body) body.setAttribute("aria-hidden", String(!isOpen));
      const btn = card.querySelector("[data-h-trigger]");
      if (btn) btn.setAttribute("aria-expanded", String(isOpen));
    });

    if (activeIdx === 0 && typeof window.__replayWatermarkCleanup === "function") {
      window.setTimeout(() => window.__replayWatermarkCleanup(), 160);
    }
    if (activeIdx === 1 && typeof window.__replayTocProjection === "function") {
      // Trigger burst slightly after curtain starts opening so it feels choreographed, not fighting layout
      window.setTimeout(() => window.__replayTocProjection(), 160);
    }
    if (activeIdx === 2 && typeof window.__replayOcrLoop === "function") {
      window.setTimeout(() => window.__replayOcrLoop(), 160);
    }
  };

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-h-trigger"));
      if (idx !== activeIdx) sync(idx);
    });
  });

  sync(0);
}

initIngestAccordion();

// 3a. Obsidian Monograph Step-by-Step Watermark Character Flicker Cleanup (Card 01)
function initWatermarkCleanupAnimation() {
  const stage = document.getElementById("wm-clean-stage");
  const overlay = document.getElementById("wm-overlay");
  const scanline = document.getElementById("wm-scanline");
  const statusEl = document.getElementById("wm-clean-status");
  const replayBtn = document.getElementById("wm-clean-replay");
  if (!stage || !overlay) return;

  const bands = [
    { cls: "wm-band wm-band--1", text: "住房和城乡建设部 · WATERMARK · 内部扫描 · DRAFT", baseDelay: 60 },
    { cls: "wm-band wm-band--2", text: "仅供查阅 · DO NOT COPY · GB 50016 · 禁止复制", baseDelay: 310 },
    { cls: "wm-band wm-band--3", text: "SCAN COPY · 规范底纹 · WATERMARK · ARCHIVE", baseDelay: 560 },
  ];

  const strays = [
    { left: "12%", top: "18%", text: "WM#04-A", baseDelay: 120 },
    { left: "74%", top: "26%", text: "COPY_ONLY", baseDelay: 240 },
    { left: "16%", top: "64%", text: "STAMP_18°", baseDelay: 480 },
    { left: "70%", top: "68%", text: "NO_EXPORT", baseDelay: 620 },
    { left: "44%", top: "36%", text: "█ 水印通道", baseDelay: 320 },
  ];

  // Deterministic pseudo-random jitter so every letter flickers & vanishes organically step-by-step
  let seed = 3109;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const charSpans = [];

  const appendTokenized = (parent, text, baseDelay, accentRate) => {
    [...text].forEach((ch, idx) => {
      const span = document.createElement("span");
      span.className = "wm-char";
      if (rand() < accentRate) span.classList.add("wm-char--accent");
      span.textContent = ch === " " ? "\u00A0" : ch;
      const delay = Math.round(baseDelay + idx * 18 + rand() * 240);
      span.style.setProperty("--d", `${delay}ms`);
      parent.appendChild(span);
      charSpans.push(span);
    });
  };

  bands.forEach((b) => {
    const div = document.createElement("div");
    div.className = b.cls;
    appendTokenized(div, b.text, b.baseDelay, 0.34);
    overlay.appendChild(div);
  });

  strays.forEach((s) => {
    const div = document.createElement("div");
    div.className = "wm-stray";
    div.style.left = s.left;
    div.style.top = s.top;
    appendTokenized(div, s.text, s.baseDelay, 0.5);
    overlay.appendChild(div);
  });

  let timers = [];
  const clearTimers = () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  };

  function runCleanup() {
    clearTimers();
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduced) {
      stage.setAttribute("data-wm-phase", "clean");
      if (statusEl) statusEl.textContent = "CLEAN · 0 水印 · 纯净结构已保留";
      charSpans.forEach((s) => {
        s.classList.remove("is-vanishing");
        s.classList.add("is-gone");
      });
      return;
    }

    // Step 1: Show dirty watermark clutter clearly
    stage.setAttribute("data-wm-phase", "dirty");
    if (statusEl) statusEl.textContent = "STEP 1/3 · 检测到斜向水印与噪点字符";
    charSpans.forEach((s) => {
      s.classList.remove("is-vanishing", "is-gone");
    });
    if (scanline) {
      scanline.classList.remove("is-sweeping");
      void scanline.offsetWidth;
    }

    // Step 2: Sweep scanline & flicker watermark letters away one by one
    timers.push(
      window.setTimeout(() => {
        stage.setAttribute("data-wm-phase", "cleaning");
        if (statusEl) statusEl.textContent = "STEP 2/3 · 逐字符闪动剥离水印层...";
        if (scanline) scanline.classList.add("is-sweeping");
        charSpans.forEach((s) => s.classList.add("is-vanishing"));
      }, 720)
    );

    // Step 3: All watermark characters vanished -> spotless clean monograph & structural tree
    timers.push(
      window.setTimeout(() => {
        stage.setAttribute("data-wm-phase", "clean");
        if (statusEl) statusEl.textContent = "STEP 3/3 · 0 水印 · 纯净规范结构已保留";
        charSpans.forEach((s) => s.classList.add("is-gone"));
      }, 2750)
    );
  }

  window.__replayWatermarkCleanup = runCleanup;
  stage.addEventListener("click", runCleanup);

  // Auto-trigger cleanup once #ingest enters viewport on first scroll
  let hasPlayedInView = false;
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !hasPlayedInView) {
          hasPlayedInView = true;
          runCleanup();
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(stage);
  } else {
    runCleanup();
  }
}

initWatermarkCleanupAnimation();

// 3b. Generative Chaos -> Structured Radial Projection Canvas (Card 02: TOC & Slicing)
function initTocProjectionCanvas() {
  const stage = document.getElementById("toc-proj-stage");
  const canvas = document.getElementById("toc-proj-canvas");
  const statusEl = document.getElementById("toc-proj-status");
  const replayBtn = document.getElementById("toc-proj-replay");
  const tooltip = document.getElementById("toc-proj-tooltip");
  const codeEl = document.getElementById("toc-proj-code");
  const metaEl = document.getElementById("toc-proj-meta");
  if (!stage || !canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Deterministic PRNG for chaotic initial cluster offsets
  let seed = 8821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Build ordered radial star-clusters matching reference geometry (normalized coordinates in [0.06..0.94])
  // Origin is center (0.50, 0.51). Nodes snap to crisp horizontal rows & vertical columns in 5 sectors.
  const nodes = [];
  const pushRow = (prefix, sec, meta, yNorm, xList) => {
    xList.forEach((xNorm, idx) => {
      nodes.push({
        tx: xNorm,
        ty: yNorm,
        code: `${prefix}-${sec}-${idx + 1}`,
        meta,
        cxOff: (rand() - 0.5) * 0.14,
        cyOff: (rand() - 0.5) * 0.22,
        jitterPhase: rand() * Math.PI * 2,
        jitterAmp: 2 + rand() * 5,
        delay: rand() * 0.14,
      });
    });
  };
  const pushCol = (prefix, sec, meta, xNorm, yList) => {
    yList.forEach((yNorm, idx) => {
      nodes.push({
        tx: xNorm,
        ty: yNorm,
        code: `${prefix}-${sec}-${idx + 1}`,
        meta,
        cxOff: (rand() - 0.5) * 0.14,
        cyOff: (rand() - 0.5) * 0.22,
        jitterPhase: rand() * Math.PI * 2,
        jitterAmp: 2 + rand() * 5,
        delay: rand() * 0.14,
      });
    });
  };

  // Sector A (Top Fan — 第 1–2 章 总则与术语): stepped crisp horizontal rows
  pushRow("A1", 1, "第 1 章 · 总则条文", 0.08, [0.40, 0.47, 0.50, 0.54, 0.59, 0.65]);
  pushRow("A1", 2, "第 1 章 · 适用范围", 0.17, [0.27, 0.30, 0.33, 0.42, 0.46, 0.51, 0.56, 0.62, 0.69]);
  pushRow("A2", 1, "第 2 章 · 术语定义", 0.27, [0.41, 0.44, 0.48, 0.52, 0.57, 0.61, 0.64, 0.67]);
  pushRow("A2", 2, "第 2 章 · 术语说明", 0.34, [0.43, 0.47, 0.50, 0.54, 0.58]);

  // Sector B (Top-Right Fan — 第 3–4 章 厂房与仓库): stepped outer right rows + vertical edge ticks
  pushRow("B3", 1, "第 3 章 · 厂房耐火", 0.10, [0.89, 0.92]);
  pushRow("B3", 2, "第 3 章 · 防火分区", 0.19, [0.87, 0.91]);
  pushRow("B4", 1, "第 4 章 · 仓库规范", 0.28, [0.74, 0.77, 0.84, 0.87, 0.90, 0.93]);
  pushRow("B4", 2, "第 4 章 · 储罐堆场", 0.36, [0.70, 0.74, 0.79, 0.86, 0.91]);

  // Sector C (Bottom-Right Dense Architectural Fan — 第 5 章 民用建筑与疏散)
  pushCol("C5", 1, "第 5 章 · 防火分类", 0.92, [0.68, 0.71, 0.74, 0.78, 0.81, 0.84, 0.88, 0.91]);
  pushCol("C5", 2, "第 5 章 · 安全疏散", 0.89, [0.73, 0.76, 0.80, 0.83, 0.87, 0.90]);
  pushRow("C5", 5, "第 5 章 · 疏散附表", 0.93, [0.68, 0.71, 0.74, 0.77, 0.80, 0.83, 0.86, 0.89, 0.92]);

  // Sector D (Bottom-Left Fan — 第 6–8 章 构造与消防)
  pushRow("D6", 1, "第 6 章 · 建筑构造", 0.66, [0.22, 0.26, 0.31, 0.36]);
  pushRow("D7", 2, "第 7 章 · 救援设施", 0.78, [0.15, 0.19, 0.24, 0.29, 0.34, 0.38]);
  pushRow("D8", 3, "第 8 章 · 消防系统", 0.91, [0.14, 0.17, 0.20, 0.24, 0.28, 0.32]);

  // Sector E (Left Fan — 附录 A & 条文说明)
  pushRow("A0", 1, "附录 A · 计算口径", 0.37, [0.12, 0.15, 0.19, 0.24, 0.29, 0.34]);
  pushRow("A0", 2, "条文说明 · 强制解释", 0.48, [0.14, 0.18, 0.23, 0.28, 0.33, 0.38]);
  pushRow("A0", 3, "附录 B · 表注锁死", 0.56, [0.18, 0.23, 0.29, 0.35]);

  // Ensure exact signature example code "A1-1-5" exists right on the prominent top-left/left ray
  if (nodes[4]) {
    nodes[4].code = "A1-1-5";
    nodes[4].meta = "第 1 章 · 零重叠原子条文";
  }

  let width = 680;
  let height = 344;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = null;
  let animStart = 0;
  let hoveredIdx = -1;
  let currentProgress = 0; // 0 = chaos, 1 = projected structure
  const CHAOS_HOLD_MS = 720;
  const BURST_MS = 680;

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return false;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextCW = Math.round(rect.width * nextDpr);
    const nextCH = Math.round(rect.height * nextDpr);
    // Avoid reallocating the GPU canvas buffer on every animation frame if dimensions have not changed!
    if (canvas.width !== nextCW || canvas.height !== nextCH) {
      width = rect.width;
      height = rect.height;
      dpr = nextDpr;
      canvas.width = nextCW;
      canvas.height = nextCH;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return true;
  };

  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

  function getNodePos(n, nowMs) {
    const ox = width * 0.5;
    const oy = height * 0.51;
    const elapsed = nowMs - animStart;
    const rawP =
      elapsed <= CHAOS_HOLD_MS
        ? 0
        : Math.min(1, (elapsed - CHAOS_HOLD_MS) / BURST_MS);
    const localP = Math.max(0, Math.min(1, (rawP - n.delay) / (1 - n.delay)));
    const e = easeOutQuart(localP);

    // Messy jitter while crammed in center, damping smoothly to 0 as it locks into structure
    const jitter = (1 - e) * n.jitterAmp;
    const jx = Math.cos(nowMs * 0.008 + n.jitterPhase) * jitter;
    const jy = Math.sin(nowMs * 0.009 + n.jitterPhase * 1.3) * jitter;

    const sx = ox + n.cxOff * width + jx;
    const sy = oy + n.cyOff * height + jy;
    const ex = n.tx * width;
    const ey = n.ty * height;

    return {
      x: sx + (ex - sx) * e,
      y: sy + (ey - sy) * e,
      e,
      ox,
      oy,
    };
  }

  function renderFrame(nowMs) {
    if (!resize()) return;

    const elapsed = nowMs - animStart;
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const effectiveNow = isReduced ? animStart + CHAOS_HOLD_MS + BURST_MS + 500 : nowMs;
    const rawP = isReduced
      ? 1
      : elapsed <= CHAOS_HOLD_MS
        ? 0
        : Math.min(1, (elapsed - CHAOS_HOLD_MS) / BURST_MS);
    currentProgress = rawP;

    const isStructured = rawP >= 0.99;
    stage.setAttribute("data-proj-state", isStructured ? "structured" : "chaos");
    if (statusEl) {
      statusEl.textContent = isStructured
        ? `STRUCTURED · ${nodes.length} 原子条文已投射锚定`
        : rawP > 0
          ? "PROJECTING · 目录骨架瞬间投射中..."
          : "RAW · 混杂无序文本块堆叠";
    }

    ctx.clearRect(0, 0, width, height);
    const ox = width * 0.5;
    const oy = height * 0.51;

    // During chaos state, draw messy tangled overlapping strokes in center
    if (rawP < 0.85) {
      const tangleAlpha = (1 - rawP / 0.85) * 0.28;
      ctx.strokeStyle = `rgba(255, 255, 255, ${tangleAlpha.toFixed(3)})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (let i = 0; i < nodes.length - 1; i += 2) {
        const a = getNodePos(nodes[i], effectiveNow);
        const b = getNodePos(nodes[(i * 7 + 3) % nodes.length], effectiveNow);
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
    }

    // Draw crisp radial projection rays from origin to every node
    const positions = nodes.map((n) => getNodePos(n, effectiveNow));

    positions.forEach((p, idx) => {
      const isHover = idx === hoveredIdx && isStructured;
      if (p.e > 0.02) {
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(p.x, p.y);
        if (isHover) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.65;
        } else {
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.28 * p.e).toFixed(3)})`;
          ctx.lineWidth = 0.75;
        }
        ctx.stroke();
      }
    });

    // Draw terminal crisp monochrome white dots (enlarged pure white when hovered)
    positions.forEach((p, idx) => {
      const isHover = idx === hoveredIdx && isStructured;
      ctx.beginPath();
      ctx.arc(p.x, p.y, isHover ? 4.4 : 2.0, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    });

    // Subtle crisp origin pin
    ctx.beginPath();
    ctx.arc(ox, oy, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    if (!isStructured) {
      rafId = window.requestAnimationFrame(renderFrame);
    } else {
      rafId = null;
    }
  }

  function startAnimation() {
    if (rafId) window.cancelAnimationFrame(rafId);
    hoveredIdx = -1;
    if (tooltip) tooltip.hidden = true;
    animStart = performance.now();
    rafId = window.requestAnimationFrame(renderFrame);
  }

  // Expose replay hook for horizontal accordion opening; clicking canvas also replays cleanly
  window.__replayTocProjection = startAnimation;
  canvas.addEventListener("click", startAnimation);

  // Smooth nearest-node hover lookup (16px snap radius makes tiny dots effortless to inspect!)
  canvas.addEventListener("mousemove", (ev) => {
    if (currentProgress < 0.99) return;
    const rect = canvas.getBoundingClientRect();
    const mx = ev.clientX - rect.left;
    const my = ev.clientY - rect.top;

    let bestIdx = -1;
    let bestDistSq = 18 * 18;
    for (let i = 0; i < nodes.length; i += 1) {
      const dx = nodes[i].tx * width - mx;
      const dy = nodes[i].ty * height - my;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = i;
      }
    }

    if (bestIdx !== hoveredIdx) {
      hoveredIdx = bestIdx;
      renderFrame(animStart + CHAOS_HOLD_MS + BURST_MS + 500);
      if (tooltip) {
        if (hoveredIdx >= 0) {
          const n = nodes[hoveredIdx];
          if (codeEl) codeEl.textContent = n.code;
          if (metaEl) metaEl.textContent = n.meta;
          // Position tooltip cleanly inside stage (flip below dot when near top edge)
          const rawX = n.tx * width;
          const rawY = n.ty * height;
          const flipBelow = rawY < 58;
          tooltip.classList.toggle("is-below", flipBelow);
          tooltip.style.left = `${Math.max(88, Math.min(width - 88, rawX))}px`;
          tooltip.style.top = `${rawY}px`;
          tooltip.hidden = false;
        } else {
          tooltip.hidden = true;
        }
      }
    }
  });

  canvas.addEventListener("mouseleave", () => {
    if (hoveredIdx !== -1) {
      hoveredIdx = -1;
      if (tooltip) tooltip.hidden = true;
      renderFrame(animStart + CHAOS_HOLD_MS + BURST_MS + 500);
    }
  });

  window.addEventListener("resize", () => {
    if (stage.offsetParent !== null) {
      renderFrame(animStart + CHAOS_HOLD_MS + BURST_MS + 500);
    }
  });
}

initTocProjectionCanvas();

// 3c. Monochrome Living White Grid Camera Animation (Card 03: White Lines Inspect -> Stall on Fused Rows -> Zoom -> Flicker Split -> Re-scan Pass -> Pullback)
function initOcrScanAnimation() {
  const stage = document.getElementById("ocr-scan-stage");
  const coverEl = document.getElementById("gcam-fused-cover");
  const ratingEl = document.getElementById("gcam-fused-rating");
  const tagEl = document.getElementById("gcam-zone-tag");
  const microEl = document.getElementById("gcam-micro");
  const statusEl = document.getElementById("gcam-status");
  if (!stage) return;

  const coverFrames = ["20 10 15 MM", "2? 10 1# MM", "20|10|15", "20 / 10 / 15", "20·10·15 MM"];
  const ratingFrames = ["1.25 0.70 1.00 H", "1.2# 0.7? 1.00", "1.25|0.70|1.00", "1.25 / 0.70 / 1.00", "1.25·0.70·1.00 H"];
  let timers = [];
  let scrambleInterval = null;

  const clearAll = () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (scrambleInterval) {
      window.clearInterval(scrambleInterval);
      scrambleInterval = null;
    }
  };

  function runOcrCycle() {
    clearAll();
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduced) {
      stage.setAttribute("data-gphase", "pullback");
      if (microEl) microEl.textContent = "3:3";
      if (statusEl) statusEl.textContent = "QC PASSED";
      return;
    }

    // Reset cleanly
    stage.setAttribute("data-gphase", "idle");
    if (coverEl) coverEl.textContent = "20 10 15 MM";
    if (ratingEl) ratingEl.textContent = "1.25 0.70 1.00 H";
    if (tagEl) tagEl.textContent = "FUSED ROWS · STALLED";
    if (microEl) microEl.textContent = "1:3";
    if (statusEl) statusEl.textContent = "SCANNING";
    void stage.offsetWidth;

    // Beat 1: All white gridlines glide & inspect the grid
    stage.setAttribute("data-gphase", "scan1");

    // Beat 2: White framing lines clamp & stutter on the fused multi-row numbers
    timers.push(
      window.setTimeout(() => {
        stage.setAttribute("data-gphase", "stall");
        if (statusEl) statusEl.textContent = "INTERCEPTED";
      }, 1080)
    );

    // Beat 3: Camera zooms 2.05x smoothly dead-center onto the fused multi-row zone
    timers.push(
      window.setTimeout(() => {
        stage.setAttribute("data-gphase", "zoom");
        if (tagEl) tagEl.textContent = "2.1× MAGNIFY · FUSED";
      }, 1820)
    );

    // Beat 4: Fused digits flicker rapidly while resolving row boundaries
    timers.push(
      window.setTimeout(() => {
        stage.setAttribute("data-gphase", "scramble");
        if (tagEl) tagEl.textContent = "SPLITTING ROWS";
        let fIdx = 0;
        scrambleInterval = window.setInterval(() => {
          fIdx += 1;
          if (coverEl) coverEl.textContent = coverFrames[fIdx % coverFrames.length];
          if (ratingEl) ratingEl.textContent = ratingFrames[fIdx % ratingFrames.length];
        }, 125);
      }, 2720)
    );

    // Beat 5: Numbers lock into 3 crisp separated rows + white gridlines re-scan cleanly straight through
    timers.push(
      window.setTimeout(() => {
        if (scrambleInterval) {
          window.clearInterval(scrambleInterval);
          scrambleInterval = null;
        }
        if (tagEl) tagEl.textContent = "3 ROWS SPLIT · PASS";
        if (microEl) microEl.textContent = "3:3";
        stage.setAttribute("data-gphase", "rescan");
      }, 3760)
    );

    // Beat 6: Camera pulls smoothly back to full-table overview
    timers.push(
      window.setTimeout(() => {
        stage.setAttribute("data-gphase", "pullback");
        if (statusEl) statusEl.textContent = "QC PASSED";
      }, 4680)
    );
  }

  window.__replayOcrLoop = runOcrCycle;
  stage.addEventListener("click", runOcrCycle);
}

initOcrScanAnimation();

// 3a-2. Sculptural Variable-Radius Halftone Dot-Matrix Logos (4 Stored Clause Parts)
function initHalftoneClauseLogos() {
  const svgs = [...document.querySelectorAll(".halftone-svg[data-halftone]")];
  if (!svgs.length) return;

  // 17x17 orthogonal halftone grids: '.' = empty, '1'..'4' = small -> bold kissing dots
  const GRIDS = {
    // 01: Index Folder with Top-Left Tab & Sculpted Front Flap Shading
    folder: [
      ".................",
      "..44444..........",
      ".4444443.........",
      ".44444432222211..",
      ".443222222221111.",
      ".444444444333222.",
      ".444443332222111.",
      ".444433322211111.",
      ".444433222111111.",
      ".444332221114411.",
      ".444332221114411.",
      ".444332221111111.",
      ".444433222211111.",
      ".444443332221111.",
      "..4444443332221..",
      ".................",
      ".................",
    ],
    // 02: Dog-Eared Clause Document with Main Clause & Indented Commentary Bars
    clause: [
      ".................",
      "..444444432......",
      "..4442222232.....",
      "..44311111332....",
      "..443111114432...",
      "..443111111111...",
      "..443144444321...",
      "..443111111111...",
      "..443144443211...",
      "..443111111111...",
      "..443113111111...",
      "..443113344321...",
      "..444211111111...",
      "..444432211111...",
      "...4444433221....",
      ".................",
      ".................",
    ],
    // 03: Merged-Cell Matrix Table + Pinned Footnote Bar Underneath
    table: [
      ".................",
      "..4444444433322..",
      ".444444444333221.",
      ".444333333222111.",
      ".442.............",
      ".4442.2221.22111.",
      ".4442.2211.21111.",
      ".4442............",
      ".4442.3221.22111.",
      ".4442.3211.21111.",
      ".444433322221111.",
      "..4444433222111..",
      ".................",
      "..4444332221111..",
      "..444332211111...",
      ".................",
      ".................",
    ],
    // 04: Angled Target Magnifier + Crisp Coordinate Baseline Dots
    page: [
      ".................",
      "....3333221......",
      "...444322111.....",
      "..44421111111....",
      "..44311333111....",
      "..44311343111....",
      "..44311333111....",
      "..44421111112....",
      "...4443222233....",
      "....4444334443...",
      ".........444443..",
      "..........444443.",
      "...........44443.",
      "............443..",
      "..1112223344.....",
      ".................",
      ".................",
    ],
  };

  const RADII = { 1: 1.25, 2: 1.78, 3: 2.32, 4: 2.86 };
  const STEP = 6;
  const OFFSET = 3;

  svgs.forEach((svg) => {
    const key = svg.getAttribute("data-halftone");
    const rows = GRIDS[key];
    if (!rows) return;
    const circles = [];
    rows.forEach((line, rIdx) => {
      for (let cIdx = 0; cIdx < line.length; cIdx += 1) {
        const ch = line[cIdx];
        const radius = RADII[ch];
        if (!radius) continue;
        const cx = cIdx * STEP + OFFSET;
        const cy = rIdx * STEP + OFFSET;
        circles.push(`<circle cx="${cx}" cy="${cy}" r="${radius}"/>`);
      }
    });
    svg.innerHTML = circles.join("");
  });
}

initHalftoneClauseLogos();

// 4. Segmented Gradient Capsules Expanding In-Place (Reference-Faithful UI)
function initQaInlineCapsules() {
  const stage = document.getElementById("qa-bind-stage");
  const bar = stage?.querySelector(".qa-grad-bar");
  if (!stage || !bar) return;

  const caps = [...bar.querySelectorAll(".qa-gcap")];
  let openIdx = -1;

  const sync = (nextIdx) => {
    openIdx = nextIdx;
    bar.setAttribute("data-open-idx", String(openIdx));
    caps.forEach((cap, i) => {
      const isOpen = i === openIdx;
      cap.setAttribute("data-open", String(isOpen));
      const trigger = cap.querySelector(".qa-gcap__trigger");
      const body = cap.querySelector(".qa-gcap__body");
      if (trigger) trigger.setAttribute("aria-expanded", String(isOpen));
      if (body) body.setAttribute("aria-hidden", String(!isOpen));
    });
  };

  caps.forEach((cap, idx) => {
    const trigger = cap.querySelector(".qa-gcap__trigger");
    trigger?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      sync(openIdx === idx ? -1 : idx);
    });
  });

  // Click any blank area outside capsule shells (including stage whitespace) to collapse
  document.addEventListener("click", (ev) => {
    if (openIdx === -1) return;
    const target = ev.target;
    if (!(target instanceof Element) || !target.closest(".qa-gcap__shell")) {
      sync(-1);
    }
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && openIdx !== -1) sync(-1);
  });

  sync(-1);
}

initQaInlineCapsules();

// 4b. Demo Dialog Step Scrubber Helper
function seekDemoFrame(iframeEl, timeSec) {
  if (!iframeEl) return;
  try {
    const api = iframeEl.contentWindow?.portfolioDemo;
    if (api && typeof api.render === "function") {
      api.render(Number(timeSec), false);
    }
  } catch {
    // Graceful no-op if iframe has not initialized yet
  }
}

// 5. MindMap 55% Zoom Short-Label Toggle
const mmZoomToggle = document.getElementById("mm-zoom-toggle");
const mmCanvasDemo = document.getElementById("mm-canvas-demo");
if (mmZoomToggle && mmCanvasDemo) {
  mmZoomToggle.addEventListener("click", () => {
    const next = mmZoomToggle.getAttribute("aria-pressed") !== "true";
    mmZoomToggle.setAttribute("aria-pressed", String(next));
    mmCanvasDemo.classList.toggle("is-zoomed-out", next);
    mmZoomToggle.textContent = next ? "恢复 100% 完整封面卡" : "切换 55% 缩放短代号视图";
  });
}

// 6. Explicit Project Memory Connection Toggles
document.querySelectorAll(".memory-item__toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    const active = btn.getAttribute("aria-pressed") !== "true";
    btn.setAttribute("aria-pressed", String(active));
    btn.textContent = active ? "已接入" : "未接入";
  });
});

// 7. Native <dialog> Modals (Demo Walkthrough + Mobile Nav)
const modalFrame = document.getElementById("modal-demo-frame");
let currentModalTime = 13.8;
if (modalFrame) {
  modalFrame.addEventListener("load", () => {
    window.setTimeout(() => seekDemoFrame(modalFrame, currentModalTime), 120);
  });
}

document.querySelectorAll("[data-open-dialog]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const id = trigger.getAttribute("data-open-dialog");
    const dlg = id ? document.getElementById(id) : null;
    if (dlg && typeof dlg.showModal === "function") {
      dlg.showModal();
      if (id === "demo-dialog") {
        window.setTimeout(() => seekDemoFrame(modalFrame, currentModalTime), 150);
      }
    }
  });
});

const modalStepButtons = [...document.querySelectorAll("[data-modal-time]")];
modalStepButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const t = Number(btn.getAttribute("data-modal-time"));
    currentModalTime = t;
    modalStepButtons.forEach((b) => {
      b.classList.remove("btn--primary");
      b.classList.add("btn--secondary");
    });
    btn.classList.remove("btn--secondary");
    btn.classList.add("btn--primary");
    seekDemoFrame(modalFrame, t);
  });
});

const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileNavDialog = document.getElementById("mobile-nav-dialog");
if (mobileMenuBtn && mobileNavDialog) {
  mobileMenuBtn.addEventListener("click", () => mobileNavDialog.showModal());
  mobileNavDialog.querySelectorAll("[data-close-mobile]").forEach((link) => {
    link.addEventListener("click", () => mobileNavDialog.close());
  });
}

// 8. Animated 3-Stage Retrieval Flow & Auto-Highlight Manual Verification (with Pause/Play)
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function initAutoStepper({ stageEl, buttons, toggleBtn, attrName, count, intervalMs, onStep }) {
  if (!stageEl || !buttons.length) return;
  let current = 0;
  let playing = !prefersReducedMotion.matches;
  let timer = null;

  const setStep = (idx) => {
    current = (idx + count) % count;
    stageEl.setAttribute(attrName, String(current));
    buttons.forEach((btn, i) => btn.classList.toggle("is-active", i === current));
    if (typeof onStep === "function") onStep(current);
  };

  const syncToggleLabel = () => {
    if (toggleBtn) toggleBtn.textContent = playing ? "暂停动画" : "播放动画";
  };

  const start = () => {
    if (timer) window.clearInterval(timer);
    if (!playing) return;
    timer = window.setInterval(() => setStep(current + 1), intervalMs);
  };

  buttons.forEach((btn, i) => {
    btn.addEventListener("click", () => {
      setStep(i);
      if (playing) start();
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      playing = !playing;
      syncToggleLabel();
      if (playing) {
        start();
      } else if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    });
  }

  setStep(0);
  syncToggleLabel();
  if (playing) start();
}

// 8a. Section #retrieval: Unified Swiss 1px Architectural Grid Retrieval Canvas (Strict MOTION_RULES.md)
// Visual DNA: Card 03 (full-bleed 1px pure-white living orthogonal grid + camera zoom-in/pull-back)
// 8. Section #retrieval: Unified Constellation Starfield Pipeline (Strict MOTION_RULES.md)
// Visual DNA: 4-Channel Starfield Rays across the ENTIRE pipeline (Origin -> 4-Ch Recall -> Rerank 1 -> Hop 1 -> Rerank 2 -> Hop 2 -> Rerank 3 -> LLM)
//             + Card 03 full-bleed 1px white Swiss architectural gridlines & living 1px calipers
//             + Card 02 0.75px crisp rays, sized solid white stars, concentric reticle rings & white-pill hover probe
// Lifecycle: Plays ONCE on scroll into view -> settles cleanly at full panoramic constellation overview (click to replay!)
function initRetrievalPipelineCanvas() {
  const stageWrap = document.getElementById("retrieval-stage");
  const darkStage = document.getElementById("ret-dark-stage");
  const canvas = document.getElementById("ret-pipeline-canvas");
  const tooltip = document.getElementById("ret-canvas-tooltip");
  if (!stageWrap || !darkStage || !canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let seed = 9467;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const channels = [
    { id: "CH.01", name: "TOC ROUTE" },
    { id: "CH.02", name: "CONCEPT BRIDGE" },
    { id: "CH.03", name: "BM25 BIGRAM" },
    { id: "CH.04", name: "2-HOP GRAPH" },
  ];

  // ---------------------------------------------------------------------------
  // Stage 1: 4-Channel Recall Starfield (48 stars, 12 selected bright)
  // ---------------------------------------------------------------------------
  const laneStars = [];
  for (let ch = 0; ch < 4; ch += 1) {
    // 3 selected bright stars + 9 dim background stars per channel
    const picks = [
      { fx: 0.24 + rand() * 0.18, fy: 0.36 + rand() * 0.42, keep: true, r: 2.35 },
      { fx: 0.48 + rand() * 0.18, fy: 0.34 + rand() * 0.46, keep: true, r: 2.15 },
      { fx: 0.72 + rand() * 0.18, fy: 0.36 + rand() * 0.44, keep: true, r: 2.5 },
    ];
    picks.forEach((p, pi) => {
      laneStars.push({
        id: `ch-${ch}-${pi}`,
        ch,
        fx: p.fx,
        fy: p.fy,
        keep: true,
        r: p.r,
        originRay: true,
        flashSeed: rand() * 10,
      });
    });
    for (let k = 0; k < 9; k += 1) {
      laneStars.push({
        id: `ch-${ch}-bg-${k}`,
        ch,
        fx: 0.1 + rand() * 0.84,
        fy: 0.26 + rand() * 0.64,
        keep: false,
        r: 1.05 + rand() * 0.55,
        originRay: k < 3,
        flashSeed: rand() * 10,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Global Non-Uniform Multi-Hop Galaxy Builder
  // - Each hop expands 3 parallel galaxies (24 candidates total), then performs a
  //   SINGLE GLOBAL RERANK across all 24 candidates together.
  // - Winners are non-uniform across branches (some branches yield 2-3 winners,
  //   while another branch yields 0 winners and turns entirely gray in the back).
  // - Clicking to replay cycles through 3 realistic stochastic run presets.
  // ---------------------------------------------------------------------------
  const RERANK_RUN_PRESETS = [
    // Preset 0 (default): Hop-1 picks 2 from branch #1, 2 from branch #2, 0 from branch #3!
    //                     Hop-2 picks 2 from H1.#1, 0 from H1.#2, 2 from H1.#3!
    {
      hop1Winners: [
        { branch: 0, slot: 1, rank: 1, seed: true,  rFinal: 4.6, code: "5.5.17-续2",   title: "袋形走道限值续片",   score: "0.95" },
        { branch: 1, slot: 2, rank: 2, seed: true,  rFinal: 3.9, code: "表 5.5.17·注3", title: "全楼自喷放宽 25%",   score: "0.93" },
        { branch: 0, slot: 5, rank: 3, seed: true,  rFinal: 3.2, code: "5.5.17-注1",   title: "单多层敞开外廊折算", score: "0.90" },
        { branch: 1, slot: 6, rank: 4, seed: false, rFinal: 2.5, code: "表 5.5.17·注2", title: "楼梯间直通室外",     score: "0.86" },
      ],
      hop2Winners: [
        { branch: 0, slot: 2, rank: 1, seed: true,  rFinal: 4.4, code: "5.5.17-条文说明", title: "袋形走道折算实操口径", score: "0.94" },
        { branch: 2, slot: 3, rank: 2, seed: true,  rFinal: 3.6, code: "GB 50084 · 5.0.1", title: "自喷系统全覆盖判定",   score: "0.91" },
        { branch: 0, slot: 6, rank: 3, seed: true,  rFinal: 3.0, code: "5.5.17-注4",       title: "一二级耐火等级限定",   score: "0.88" },
        { branch: 2, slot: 5, rank: 4, seed: false, rFinal: 2.4, code: "附录 A.0.1-4",     title: "坡地住宅高度分段计算", score: "0.84" },
      ],
    },
    // Preset 1: Hop-1 picks 0 from branch #1, 3 from branch #2, 1 from branch #3!
    //           Hop-2 picks 1 from H1.#1, 3 from H1.#2, 0 from H1.#3!
    {
      hop1Winners: [
        { branch: 1, slot: 1, rank: 1, seed: true,  rFinal: 4.6, code: "表 5.5.17·注3", title: "全楼自喷放宽 25%",   score: "0.96" },
        { branch: 1, slot: 5, rank: 2, seed: true,  rFinal: 3.9, code: "5.5.17-续2",   title: "袋形走道限值续片",   score: "0.92" },
        { branch: 2, slot: 2, rank: 3, seed: true,  rFinal: 3.2, code: "附录 A.0.1",   title: "建筑高度起算口径",   score: "0.89" },
        { branch: 1, slot: 3, rank: 4, seed: false, rFinal: 2.5, code: "表 5.5.17·注2", title: "楼梯间直通室外",     score: "0.85" },
      ],
      hop2Winners: [
        { branch: 1, slot: 2, rank: 1, seed: true,  rFinal: 4.4, code: "GB 50084 · 5.0.1", title: "自喷系统全覆盖判定",   score: "0.95" },
        { branch: 0, slot: 4, rank: 2, seed: true,  rFinal: 3.6, code: "5.5.17-条文说明", title: "袋形走道折算实操口径", score: "0.91" },
        { branch: 1, slot: 6, rank: 3, seed: true,  rFinal: 3.0, code: "5.5.17-注4",       title: "一二级耐火等级限定",   score: "0.88" },
        { branch: 1, slot: 1, rank: 4, seed: false, rFinal: 2.4, code: "2.1.1",            title: "民用建筑分类界线",     score: "0.83" },
      ],
    },
    // Preset 2: Hop-1 picks 3 from branch #1, 0 from branch #2, 1 from branch #3!
    //           Hop-2 picks 0 from H1.#1, 2 from H1.#2, 2 from H1.#3!
    {
      hop1Winners: [
        { branch: 0, slot: 2, rank: 1, seed: true,  rFinal: 4.6, code: "5.5.17-续2",   title: "袋形走道限值续片",   score: "0.95" },
        { branch: 0, slot: 6, rank: 2, seed: true,  rFinal: 3.8, code: "5.5.17-注1",   title: "单多层敞开外廊折算", score: "0.92" },
        { branch: 2, slot: 3, rank: 3, seed: true,  rFinal: 3.2, code: "附录 A.0.1",   title: "建筑高度起算口径",   score: "0.90" },
        { branch: 0, slot: 4, rank: 4, seed: false, rFinal: 2.5, code: "5.5.15",       title: "安全出口数量与间距", score: "0.86" },
      ],
      hop2Winners: [
        { branch: 1, slot: 3, rank: 1, seed: true,  rFinal: 4.3, code: "5.5.17-条文说明", title: "袋形走道折算实操口径", score: "0.94" },
        { branch: 2, slot: 2, rank: 2, seed: true,  rFinal: 3.6, code: "附录 A.0.1-4",     title: "坡地住宅高度分段计算", score: "0.91" },
        { branch: 2, slot: 6, rank: 3, seed: true,  rFinal: 3.0, code: "GB 50084 · 5.0.1", title: "自喷系统全覆盖判定",   score: "0.88" },
        { branch: 1, slot: 5, rank: 4, seed: false, rFinal: 2.4, code: "5.5.17-注4",       title: "一二级耐火等级限定",   score: "0.84" },
      ],
    },
  ];

  // Organic 8-star relative cluster offsets around each parent's vertical band
  const GALAXY_OFFSETS = [
    { fx: 0.19, dy: -0.11 },
    { fx: 0.42, dy: -0.09 },
    { fx: 0.66, dy: -0.06 },
    { fx: 0.30, dy: -0.01 },
    { fx: 0.78, dy: 0.01 },
    { fx: 0.56, dy: 0.05 },
    { fx: 0.25, dy: 0.09 },
    { fx: 0.72, dy: 0.11 },
  ];

  function buildConstellationData(presetIdx) {
    const preset = RERANK_RUN_PRESETS[presetIdx % RERANK_RUN_PRESETS.length];

    // Stage 2: Rerank 01 (16 parallel candidates -> 3 white seeds + 1 white kept + 12 pruned gray)
    const r1Picked = [
      { fx: 0.62, fy: 0.21, tier: "seed", rank: 1, rFinal: 4.8, code: "5.5.17",    title: "公共建筑安全疏散距离", score: "0.96" },
      { fx: 0.47, fy: 0.51, tier: "seed", rank: 2, rFinal: 3.9, code: "表 5.5.17", title: "安全疏散距离限值表",   score: "0.94" },
      { fx: 0.63, fy: 0.81, tier: "seed", rank: 3, rFinal: 3.2, code: "2.1.11",    title: "高层建筑前置术语",     score: "0.91" },
      { fx: 0.32, fy: 0.36, tier: "keep", rank: 4, rFinal: 2.5, code: "5.5.15",    title: "安全出口数量与间距",   score: "0.85" },
    ];
    const r1Stars = r1Picked.map((m, idx) => ({
      id: `r1-${idx}`,
      stage: "R1",
      fx: m.fx,
      fy: m.fy,
      dfx: m.tier === "seed" ? 0.04 : 0.015,
      dfy: 0,
      tier: m.tier,
      rank: m.rank,
      rInit: 2.05,
      rFinal: m.rFinal,
      code: m.code,
      title: m.title,
      score: m.score,
      flashOffset: idx * 0.06,
    }));
    const r1PrunedCoords = [
      [0.16, 0.12], [0.40, 0.09], [0.79, 0.13], [0.24, 0.24],
      [0.18, 0.49], [0.76, 0.37], [0.35, 0.68], [0.22, 0.85],
      [0.45, 0.64], [0.49, 0.91], [0.80, 0.63], [0.84, 0.89],
    ];
    r1PrunedCoords.forEach(([fx, fy], idx) => {
      r1Stars.push({
        id: `r1-p-${idx}`,
        stage: "R1",
        fx,
        fy,
        dfx: -0.018,
        dfy: (fy - 0.5) * 0.03,
        tier: "pruned",
        rank: 0,
        rInit: 2.0,
        rFinal: 1.95,
        code: "",
        title: "",
        score: "",
        flashOffset: 0.04 + (idx % 6) * 0.075,
      });
    });

    // Stage 3: Hop-1 expands 3 parallel galaxies (24 candidates) from R1 Seeds 0, 1, 2
    const hop1Stars = [];
    for (let branch = 0; branch < 3; branch += 1) {
      const parentY = r1Stars[branch].fy;
      GALAXY_OFFSETS.forEach((off, slot) => {
        const win = preset.hop1Winners.find((w) => w.branch === branch && w.slot === slot);
        const jitterX = ((branch * 3 + slot * 7) % 5 - 2) * 0.018;
        const fy = Math.max(0.08, Math.min(0.92, parentY + off.dy * 1.12));
        hop1Stars.push({
          id: `h1-${branch}-${slot}`,
          stage: "HOP 1",
          parentIdx: branch,
          branch,
          fx: Math.max(0.14, Math.min(0.86, off.fx + jitterX)),
          fy,
          dfx: win ? (win.seed ? 0.04 : 0.015) : -0.016,
          dfy: win ? 0 : (fy - 0.5) * 0.025,
          tier: win ? (win.seed ? "seed" : "keep") : "pruned",
          rank: win ? win.rank : 0,
          rInit: 2.0,
          rFinal: win ? win.rFinal : 1.95,
          code: win ? win.code : "",
          title: win ? win.title : "",
          score: win ? win.score : "",
          rayDelay: branch * 0.09 + slot * 0.032,
          flashOffset: (branch * 2 + slot) % 7 * 0.055,
        });
      });
    }

    // Collect Hop-1 Top-3 seeds in rank order (1, 2, 3) -> their Y positions are naturally non-uniform!
    const hop1Seeds = hop1Stars
      .map((s, idx) => ({ s, idx }))
      .filter(({ s }) => s.tier === "seed")
      .sort((a, b) => a.s.rank - b.s.rank);

    // Stage 4: Hop-2 expands 3 parallel galaxies (24 candidates) from Hop-1's Top-3 seeds
    const hop2Stars = [];
    // Spread target vertical anchors slightly if two Hop-1 seeds came from the same branch so galaxies breathe nicely
    const hop2Anchors = hop1Seeds.map((entry, b) => {
      const base = entry.s.fy;
      const spread = (b - 1) * 0.09;
      return Math.max(0.18, Math.min(0.82, base * 0.78 + (0.2 + b * 0.3) * 0.22 + spread * 0.3));
    });

    hop1Seeds.forEach((seedEntry, branch) => {
      const anchorY = hop2Anchors[branch];
      GALAXY_OFFSETS.forEach((off, slot) => {
        const win = preset.hop2Winners.find((w) => w.branch === branch && w.slot === slot);
        const jitterX = ((branch * 5 + slot * 3) % 5 - 2) * 0.018;
        const fy = Math.max(0.08, Math.min(0.92, anchorY + off.dy * 1.12));
        hop2Stars.push({
          id: `h2-${branch}-${slot}`,
          stage: "HOP 2",
          parentIdx: seedEntry.idx,
          branch,
          fx: Math.max(0.14, Math.min(0.86, off.fx + jitterX)),
          fy,
          dfx: win ? (win.seed ? 0.04 : 0.015) : -0.016,
          dfy: win ? 0 : (fy - 0.5) * 0.025,
          tier: win ? (win.seed ? "seed" : "keep") : "pruned",
          rank: win ? win.rank : 0,
          rInit: 2.0,
          rFinal: win ? win.rFinal : 1.95,
          code: win ? win.code : "",
          title: win ? win.title : "",
          score: win ? win.score : "",
          rayDelay: branch * 0.09 + slot * 0.032,
          flashOffset: (branch * 2 + slot) % 7 * 0.055,
        });
      });
    });

    return { r1Stars, hop1Stars, hop2Stars };
  }

  let runPresetIdx = 0;
  let { r1Stars, hop1Stars, hop2Stars } = buildConstellationData(runPresetIdx);

  // ---------------------------------------------------------------------------
  // Timeline (13.4s single-shot -> calm panoramic settle)
  // ---------------------------------------------------------------------------
  const END_MS = 13400;
  let width = 1084;
  let height = 436;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let elapsed = prefersReducedMotion.matches ? END_MS : 0;
  let started = prefersReducedMotion.matches;
  let finished = prefersReducedMotion.matches;
  let lastNow = performance.now();
  let rafId = null;
  let hoveredStarId = null;
  let screenStarHits = [];

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutQuart = (t) => 1 - Math.pow(1 - clamp01(t), 4);
  const easeInOutCubic = (t) => {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  // Mechanical 3-beat flicker pulse during Rerank pass (returns 0..1 spike)
  function rerankFlicker(progress, offset) {
    const local = clamp01((progress - offset) / 0.52);
    if (local <= 0.02 || local >= 0.98) return 0;
    const step = Math.floor(local * 6); // discrete steps(1) mechanical pulse
    return step % 2 === 0 ? 1 : 0.15;
  }

  const resize = () => {
    const r = darkStage.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) return false;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(r.width * nextDpr);
    const ch = Math.round(r.height * nextDpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      width = r.width;
      height = r.height;
      dpr = nextDpr;
      canvas.width = cw;
      canvas.height = ch;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return true;
  };

  // Keep steady full panoramic Swiss framing so header/footer rails never clip during starfield evolution
  function evaluateCamera() {
    return { cx: width * 0.5, cy: height * 0.5, scale: 1 };
  }

  // Helper: draw crisp partial straight ray from (x0, y0) -> (x1, y1)
  function strokeRay(x0, y0, x1, y1, prog) {
    const p = clamp01(prog);
    if (p <= 0.005) return;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(lerp(x0, x1, p), lerp(y0, y1, p));
    ctx.stroke();
  }

  // Helper: draw delicate partial quadratic arc for final star-to-LLM convergence
  function strokeArcPartial(x0, y0, cx, cy, x1, y1, prog) {
    const p = clamp01(prog);
    if (p <= 0.005) return;
    const steps = 20;
    const maxS = Math.max(1, Math.round(steps * p));
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    for (let i = 1; i <= maxS; i += 1) {
      const t = (i / maxS) * p;
      const mt = 1 - t;
      ctx.lineTo(mt * mt * x0 + 2 * mt * t * cx + t * t * x1, mt * mt * y0 + 2 * mt * t * cy + t * t * y1);
    }
    ctx.stroke();
  }

  // Helper: draw crisp single solid dot with explicit opaque monochrome gray/white tone
  function drawSolidDot(x, y, radius, fillStyle) {
    if (radius <= 0.2) return;
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Interpolate opaque monochrome RGB (e.g. candidate #A8A6A2 -> pruned #5A5854 or picked #FFFFFF)
  function lerpGrayColor(fromL, toL, t) {
    const v = Math.round(lerp(fromL, toL, clamp01(t)));
    return `rgb(${v},${Math.max(0, v - 1)},${Math.max(0, v - 3)})`;
  }

  // Legacy alias used by origin/seam/LLM anchor dots
  function drawMonochromeStar(x, y, radius, alpha, { hovered = false } = {}) {
    if (alpha <= 0.01 || radius <= 0.2) return;
    const r = hovered ? Math.max(radius + 1.4, 4.6) : radius;
    const lum = Math.round(clamp01(hovered ? 1 : alpha) * 255);
    drawSolidDot(x, y, r, `rgb(${lum},${lum},${lum})`);
  }

  function draw(tMs) {
    if (!resize()) return;
    // Pure #000000 canvas ground (MOTION_RULES §1)
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);
    screenStarHits = [];

    // -------------------------------------------------------------------------
    // Phase progress values
    // -------------------------------------------------------------------------
    const pOriginRays = clamp01(tMs / 1650);           // Beat 0: Origin shoots dense rays into 4-Channel starfield
    const pRecall     = clamp01((tMs - 250) / 2150);   // Beat 1a: 4-Channel 1px calipers reveal stars & pick bright ones
    const pToR1       = clamp01((tMs - 2050) / 1150);  // Beat 1b: Selected channel stars cast rays into Rerank 01 starfield
    const pRerank1    = clamp01((tMs - 3250) / 1650);  // Beat 2: Rerank 01 flicker + size differentiation (Top 3 + dim rest)
    const pHop1Expand = clamp01((tMs - 4950) / 1450);  // Beat 3a: Top 3 emit rays -> birth 3 Hop-1 star galaxies
    const pRerank2    = clamp01((tMs - 6450) / 1550);  // Beat 3b: Rerank 02 flicker + size differentiation on Hop-1 galaxies
    const pHop2Pulse  = clamp01((tMs - 7950) / 480);   // Beat 4a: Hop-1 Top 3 pulse/amplify again before 2nd jump
    const pHop2Expand = clamp01((tMs - 8150) / 1450);  // Beat 4b: Hop-1 Top 3 emit rays -> birth 3 Hop-2 star galaxies
    const pRerank3    = clamp01((tMs - 9650) / 1400);  // Beat 4c: Rerank 03 flicker + size differentiation on Hop-2 galaxies
    const pLlmGather  = clamp01((tMs - 10850) / 1450); // Beat 5a: ALL reranked bright stars converge to LLM pin
    const pAnswer     = clamp01((tMs - 11950) / 1400); // Beat 5b: Grounded Answer locks in -> STOP

    const cam = evaluateCamera(tMs);

    // Full-bleed 1px Swiss Architectural Grid Coordinates
    // Col 1: Origin | Col 2: 4-Channel | Col 3: Constellation Rerank/Hop1/Hop2 | Col 4: LLM
    const vx = [width * 0.035, width * 0.115, width * 0.335, width * 0.805, width * 0.965];
    const hy = [height * 0.07, height * 0.205, height * 0.255, height * 0.865, height * 0.935];
    const bodyTop = hy[2];
    const bodyBot = hy[3];
    const bodyH = bodyBot - bodyTop;

    // 3 sub-zones inside Col 3 for Rerank 1 | Hop 1 | Hop 2 (separated by delicate dashed vertical rails)
    const col3W = vx[3] - vx[2];
    const sx = [vx[2], vx[2] + col3W * 0.32, vx[2] + col3W * 0.66, vx[3]];

    ctx.save();
    ctx.translate(width * 0.5, height * 0.5);
    ctx.scale(cam.scale, cam.scale);
    ctx.translate(-cam.cx, -cam.cy);

    // =========================================================================
    // 0. FULL-BLEED 1PX PURE WHITE SWISS ARCHITECTURAL GRIDLINES
    // =========================================================================
    ctx.lineWidth = 1 / Math.max(1, cam.scale * 0.78);
    vx.forEach((x, idx) => {
      const isActiveCol =
        (idx === 1 && tMs < 2400) ||
        (idx === 2 && tMs >= 2050 && tMs < 10850) ||
        (idx === 3 && tMs >= 10600);
      ctx.strokeStyle = isActiveCol ? "rgba(255,255,255,0.44)" : "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    });

    // Subtle internal dashed rails separating Rerank 01 / Hop 1 / Hop 2 inside Col 3
    ctx.save();
    ctx.setLineDash([2, 3.5]);
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 0.8 / Math.max(1, cam.scale * 0.8);
    [sx[1], sx[2]].forEach((rx) => {
      ctx.beginPath();
      ctx.moveTo(rx, hy[1]);
      ctx.lineTo(rx, bodyBot);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();

    hy.forEach((y, idx) => {
      ctx.strokeStyle = idx === 1 || idx === 2 ? "rgba(255,255,255,0.30)" : "rgba(255,255,255,0.20)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    });

    // Top Swiss uppercase headers flush to grid intersections
    ctx.font = '400 9.5px "Inter", "Noto Sans SC", sans-serif';
    ctx.fillStyle = "#E5E4E0";
    ctx.fillText("QUERY", vx[0] + 6, hy[0] + 15);
    ctx.fillStyle = "#7C7A76";
    ctx.fillText("Q.00", vx[0] + 6, hy[0] + 28);

    ctx.fillStyle = "#E5E4E0";
    ctx.fillText("4-CHANNEL RECALL", vx[1] + 7, hy[0] + 15);
    ctx.fillStyle = "#7C7A76";
    ctx.fillText("WHITELIST · 0.0% LEAK", vx[1] + 7, hy[0] + 28);

    ctx.fillStyle = "#E5E4E0";
    ctx.fillText("RERANK · MULTI-HOP GALAXY EXPANSION", vx[2] + 8, hy[0] + 15);
    ctx.fillStyle = "#7C7A76";
    ctx.fillText("PICK TOP-3 SEEDS · RADIATE · RERANK ×2", vx[2] + 8, hy[0] + 28);

    ctx.fillStyle = "#E5E4E0";
    ctx.fillText("LLM SYNTHESIS", vx[3] + 8, hy[0] + 15);
    ctx.fillStyle = "#7C7A76";
    ctx.fillText("TEMP 0.1 · GROUNDED", vx[3] + 8, hy[0] + 28);

    // Double-line header band labels (hy[1]..hy[2])
    const bandY = hy[1] + (hy[2] - hy[1]) * 0.68;
    ctx.font = '400 8.5px "Geist Mono", monospace';
    ctx.fillStyle = "#E5E4E0";
    ctx.fillText("ORIGIN", vx[0] + 6, bandY);
    ctx.fillText("CHANNELS", vx[1] + 7, bandY);
    ctx.fillStyle = tMs >= 3250 && tMs < 4950 ? "#FFFFFF" : "#A8A6A2";
    ctx.fillText("01 · RERANK", sx[0] + 8, bandY);
    ctx.fillStyle = tMs >= 4950 && tMs < 8000 ? "#FFFFFF" : "#A8A6A2";
    ctx.fillText("02 · HOP-1 & RERANK", sx[1] + 8, bandY);
    ctx.fillStyle = tMs >= 8000 && tMs < 11050 ? "#FFFFFF" : "#A8A6A2";
    ctx.fillText("03 · HOP-2 & RERANK", sx[2] + 8, bandY);
    ctx.fillStyle = tMs >= 10850 ? "#FFFFFF" : "#E5E4E0";
    ctx.fillText("OUTPUT", vx[3] + 8, bandY);

    // Bottom status bar (hy[3]..hy[4])
    const footY = hy[3] + (hy[4] - hy[3]) * 0.68;
    ctx.font = '400 9px "Geist Mono", monospace';
    ctx.fillStyle = "#E5E4E0";
    const statusLabel =
      tMs < 2100 ? "RADIATING"
      : tMs < 3250 ? "COLLECTING"
      : tMs < 4950 ? "RERANK #01"
      : tMs < 6450 ? "HOP-1 EXPAND"
      : tMs < 8000 ? "RERANK #02"
      : tMs < 9650 ? "HOP-2 EXPAND"
      : tMs < 10900 ? "RERANK #03"
      : tMs < 12200 ? "CONVERGING"
      : "READY";
    ctx.fillText(statusLabel, vx[0] + 6, footY);
    ctx.fillText("94.67%", vx[1] + 7, footY);
    ctx.fillStyle = "#7C7A76";
    ctx.fillText("CONSTELLATION PIPELINE · HOVER STARS · CLICK TO REPLAY", vx[2] + 8, footY);
    ctx.fillStyle = "#E5E4E0";
    ctx.fillText("0.0% LEAK", vx[3] + 8, footY);

    // =========================================================================
    // 1. COL 1 (ORIGIN) -> RADIATING STARFIELD RAYS INTO COL 2 (4-CHANNEL RECALL)
    // =========================================================================
    const qPinX = (vx[0] + vx[1]) * 0.5;
    const qPinY = (bodyTop + bodyBot) * 0.5;
    const laneH = bodyH / 4;

    // 4 horizontal 1px lane dividers inside Col 2
    for (let i = 1; i < 4; i += 1) {
      const ly = bodyTop + laneH * i;
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(vx[1], ly);
      ctx.lineTo(vx[2], ly);
      ctx.stroke();
    }

    // Channel labels + living 1px white vertical caliper per channel
    channels.forEach((ch, idx) => {
      const top = bodyTop + laneH * idx;
      const lp = easeOutQuart(clamp01((pRecall - idx * 0.07) / 0.68));
      ctx.font = '400 8px "Geist Mono", monospace';
      ctx.fillStyle = "#7C7A76";
      ctx.fillText(`${ch.id} · ${ch.name}`, vx[1] + 6, top + 13);

      if (lp > 0.02 && lp < 0.96) {
        const sxLine = lerp(vx[1], vx[2], lp);
        ctx.strokeStyle = "rgba(255,255,255,0.78)";
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(sxLine, top);
        ctx.lineTo(sxLine, top + laneH);
        ctx.stroke();
      }
    });

    // Compute exact coordinates of all 4-Channel stars & draw in strict BACK (gray) -> FRONT (white) order
    const keptChannelCoords = [];
    const dimChannelCoords = [];
    laneStars.forEach((st, idx) => {
      const dx = lerp(vx[1] + 10, vx[2] - 10, st.fx);
      const dy = bodyTop + st.ch * laneH + st.fy * laneH;
      const rayProg = easeOutQuart(clamp01((pOriginRays - (idx % 12) * 0.035) / 0.62));
      const laneProg = easeOutQuart(clamp01((pRecall - st.ch * 0.07) / 0.68));
      const starReveal = Math.max(
        st.originRay ? clamp01((rayProg - 0.82) / 0.18) : 0,
        laneProg >= st.fx ? 1 : 0
      );
      const item = { st, dx, dy, rayProg, starReveal };
      if (st.keep) keptChannelCoords.push(item);
      else dimChannelCoords.push(item);
    });

    // Back layer (Col 1->2): Origin rays to pruned stars + solid gray pruned stars laid calmly in back
    dimChannelCoords.forEach(({ st, dx, dy, rayProg, starReveal }) => {
      if (st.originRay && rayProg > 0.01) {
        ctx.strokeStyle = "rgba(118,116,112,0.22)";
        ctx.lineWidth = 0.55;
        strokeRay(qPinX, qPinY, dx, dy, rayProg);
      }
      if (starReveal <= 0.01) return;
      const pickProg = easeOutQuart(clamp01((pRecall - 0.45 - st.ch * 0.06) / 0.35));
      drawSolidDot(dx, dy, 1.65 * starReveal, lerpGrayColor(156, 86, pickProg));
    });

    // Front layer (Col 1->2): Origin rays to picked stars + crisp pure-white picked stars
    keptChannelCoords.forEach(({ st, dx, dy, rayProg, starReveal }) => {
      if (st.originRay && rayProg > 0.01) {
        const rayA = pToR1 > 0.2 ? 0.3 : 0.46;
        ctx.strokeStyle = `rgba(255,255,255,${(rayA * rayProg).toFixed(3)})`;
        ctx.lineWidth = 0.75;
        strokeRay(qPinX, qPinY, dx, dy, rayProg);
      }
      if (starReveal <= 0.01) return;
      const pickProg = easeOutQuart(clamp01((pRecall - 0.45 - st.ch * 0.06) / 0.35));
      const flash = pickProg > 0.05 && pickProg < 0.75 ? Math.sin(pickProg * Math.PI) : 0;
      drawSolidDot(dx, dy, lerp(1.85, st.r, pickProg) + flash * 0.65, lerpGrayColor(180, 255, pickProg));
    });

    // Origin crisp white dot on top of its emitted rays
    drawSolidDot(qPinX, qPinY, 3.6, "#FFFFFF");

    // =========================================================================
    // 2. PRECOMPUTE STAR POSITIONS FOR SUB-BANDS 3A (RERANK 1), 3B (HOP 1), 3C (HOP 2)
    // =========================================================================
    const r1E = easeInOutCubic(pRerank1);
    const r2E = easeInOutCubic(pRerank2);
    const r3E = easeInOutCubic(pRerank3);

    const resolveStarPos = (bandIdx, st, rerankE) => {
      const padX = 14;
      const padY = 20;
      const x0 = sx[bandIdx] + padX;
      const x1 = sx[bandIdx + 1] - padX;
      const y0 = bodyTop + padY;
      const y1 = bodyBot - padY;
      const fx = clamp01(st.fx + st.dfx * rerankE);
      const fy = clamp01(st.fy + st.dfy * rerankE);
      return { x: lerp(x0, x1, fx), y: lerp(y0, y1, fy) };
    };

    const r1Pos = r1Stars.map((st) => resolveStarPos(0, st, r1E));
    const hop1Pos = hop1Stars.map((st) => resolveStarPos(1, st, r2E));
    const hop2Pos = hop2Stars.map((st) => resolveStarPos(2, st, r3E));

    // Identify hovered lineage so hovering any white star highlights its exact cross-hop rays
    const hoveredLineage = new Set();
    if (hoveredStarId) {
      hoveredLineage.add(hoveredStarId);
      const h2Hit = hop2Stars.find((s) => s.id === hoveredStarId);
      if (h2Hit) {
        const p1 = hop1Stars[h2Hit.parentIdx];
        if (p1) {
          hoveredLineage.add(p1.id);
          const p0 = r1Stars[p1.parentIdx];
          if (p0) hoveredLineage.add(p0.id);
        }
      }
      const h1Hit = hop1Stars.find((s) => s.id === hoveredStarId);
      if (h1Hit) {
        const p0 = r1Stars[h1Hit.parentIdx];
        if (p0) hoveredLineage.add(p0.id);
        hop2Stars.forEach((s) => {
          if (hop1Stars[s.parentIdx]?.id === h1Hit.id && s.tier !== "pruned") hoveredLineage.add(s.id);
        });
      }
      const r1Hit = r1Stars.find((s) => s.id === hoveredStarId);
      if (r1Hit) {
        const r1Idx = r1Stars.indexOf(r1Hit);
        hop1Stars.forEach((s, h1i) => {
          if (s.parentIdx === r1Idx && s.tier !== "pruned") {
            hoveredLineage.add(s.id);
            hop2Stars.forEach((s2) => {
              if (s2.parentIdx === h1i && s2.tier !== "pruned") hoveredLineage.add(s2.id);
            });
          }
        });
      }
    }

    // =========================================================================
    // 3. BACKDROP LAYER (PRUNED GRAY RAYS + SOLID GRAY PRUNED STARS LAID BEHIND EVERYTHING)
    // =========================================================================
    const seamX = vx[2];
    const seamY = (bodyTop + bodyBot) * 0.5;
    const pInSeam = pToR1 > 0.01 ? easeOutQuart(clamp01(pToR1 / 0.52)) : 0;
    const pOutSeam = pToR1 > 0.01 ? easeOutQuart(clamp01((pToR1 - 0.36) / 0.64)) : 0;

    // 3a. Pruned rays & solid gray stars in Sub-band 3A (Rerank 01)
    if (pOutSeam > 0.01) {
      r1Stars.forEach((st, idx) => {
        if (st.tier !== "pruned") return;
        const dst = r1Pos[idx];
        const lp = easeOutQuart(clamp01((pOutSeam - (idx % 6) * 0.04) / 0.75));
        if (lp <= 0.01) return;
        const lineA = lerp(0.24, 0.16, r1E);
        ctx.strokeStyle = `rgba(128,126,122,${lineA.toFixed(3)})`;
        ctx.lineWidth = 0.58;
        strokeRay(seamX, seamY, dst.x, dst.y, lp);
      });
    }
    if (pToR1 > 0.42) {
      const appearE = easeOutQuart(clamp01((pToR1 - 0.42) / 0.55));
      r1Stars.forEach((st, idx) => {
        if (st.tier !== "pruned") return;
        const pos = r1Pos[idx];
        const flick = rerankFlicker(pRerank1, st.flashOffset);
        const r = lerp(st.rInit, st.rFinal, r1E) * appearE + (flick > 0 && pRerank1 < 0.92 ? flick * 0.4 : 0);
        const fill = flick > 0.5 && pRerank1 < 0.92 ? "#C8C6C2" : lerpGrayColor(168, 92, r1E);
        drawSolidDot(pos.x, pos.y, r, fill);
      });
    }

    // 3b. Pruned rays & solid gray stars in Sub-band 3B (Hop-1 Global Rerank)
    if (pHop1Expand > 0.01) {
      hop1Stars.forEach((st, idx) => {
        if (st.tier !== "pruned") return;
        const src = r1Pos[st.parentIdx];
        const dst = hop1Pos[idx];
        const rayP = easeOutQuart(clamp01((pHop1Expand - st.rayDelay) / 0.55));
        if (rayP <= 0.01) return;
        const lineA = hoveredStarId ? 0.1 : lerp(0.32, 0.18, r2E);
        ctx.strokeStyle = `rgba(128,126,122,${lineA.toFixed(3)})`;
        ctx.lineWidth = 0.58;
        strokeRay(src.x, src.y, dst.x, dst.y, rayP);
      });
    }
    if (pHop1Expand > 0.25) {
      hop1Stars.forEach((st, idx) => {
        if (st.tier !== "pruned") return;
        const rayP = easeOutQuart(clamp01((pHop1Expand - st.rayDelay) / 0.55));
        const appear = clamp01((rayP - 0.72) / 0.28);
        if (appear <= 0.01) return;
        const pos = hop1Pos[idx];
        const flick = rerankFlicker(pRerank2, st.flashOffset);
        const r = lerp(st.rInit, st.rFinal, r2E) * appear + (flick > 0 && pRerank2 < 0.92 ? flick * 0.4 : 0);
        const fill = flick > 0.5 && pRerank2 < 0.92 ? "#C8C6C2" : lerpGrayColor(168, 92, r2E);
        drawSolidDot(pos.x, pos.y, r, fill);
      });
    }

    // 3c. Pruned rays & solid gray stars in Sub-band 3C (Hop-2 Global Rerank)
    if (pHop2Expand > 0.01) {
      hop2Stars.forEach((st, idx) => {
        if (st.tier !== "pruned") return;
        const src = hop1Pos[st.parentIdx];
        const dst = hop2Pos[idx];
        const rayP = easeOutQuart(clamp01((pHop2Expand - st.rayDelay) / 0.55));
        if (rayP <= 0.01) return;
        const lineA = hoveredStarId ? 0.1 : lerp(0.32, 0.18, r3E);
        ctx.strokeStyle = `rgba(128,126,122,${lineA.toFixed(3)})`;
        ctx.lineWidth = 0.58;
        strokeRay(src.x, src.y, dst.x, dst.y, rayP);
      });
    }
    if (pHop2Expand > 0.25) {
      hop2Stars.forEach((st, idx) => {
        if (st.tier !== "pruned") return;
        const rayP = easeOutQuart(clamp01((pHop2Expand - st.rayDelay) / 0.55));
        const appear = clamp01((rayP - 0.72) / 0.28);
        if (appear <= 0.01) return;
        const pos = hop2Pos[idx];
        const flick = rerankFlicker(pRerank3, st.flashOffset);
        const r = lerp(st.rInit, st.rFinal, r3E) * appear + (flick > 0 && pRerank3 < 0.92 ? flick * 0.4 : 0);
        const fill = flick > 0.5 && pRerank3 < 0.92 ? "#C8C6C2" : lerpGrayColor(168, 92, r3E);
        drawSolidDot(pos.x, pos.y, r, fill);
      });
    }

    // =========================================================================
    // 4. LIVING 1PX RERANK CALIPER SCANS (3A, 3B, 3C)
    // =========================================================================
    if (pRerank1 > 0.02 && pRerank1 < 0.94) {
      const scanX = lerp(sx[0] + 4, sx[1] - 4, easeInOutCubic(pRerank1));
      ctx.strokeStyle = "rgba(255,255,255,0.68)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(scanX, bodyTop);
      ctx.lineTo(scanX, bodyBot);
      ctx.stroke();
    }
    if (pRerank2 > 0.02 && pRerank2 < 0.94) {
      const scanX = lerp(sx[1] + 4, sx[2] - 4, easeInOutCubic(pRerank2));
      ctx.strokeStyle = "rgba(255,255,255,0.68)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(scanX, bodyTop);
      ctx.lineTo(scanX, bodyBot);
      ctx.stroke();
    }
    if (pRerank3 > 0.02 && pRerank3 < 0.94) {
      const scanX = lerp(sx[2] + 4, sx[3] - 4, easeInOutCubic(pRerank3));
      ctx.strokeStyle = "rgba(255,255,255,0.68)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(scanX, bodyTop);
      ctx.lineTo(scanX, bodyBot);
      ctx.stroke();
    }

    // =========================================================================
    // 5. FOREGROUND RAYS (ALL SURVIVING WHITE PATHS + LLM CONVERGENCE)
    // =========================================================================
    // 5a. 4-Channel picked stars -> seam focal pin -> R1 picked stars
    if (pToR1 > 0.01) {
      keptChannelCoords.forEach((src, i) => {
        const lp = easeOutQuart(clamp01((pInSeam - (i % 4) * 0.05) / 0.8));
        if (lp <= 0.01) return;
        ctx.strokeStyle = "rgba(255,255,255,0.24)";
        ctx.lineWidth = 0.72;
        strokeRay(src.dx, src.dy, seamX, seamY, lp);
      });

      if (pOutSeam > 0.01) {
        r1Stars.forEach((st, idx) => {
          if (st.tier === "pruned") return;
          const dst = r1Pos[idx];
          const lp = easeOutQuart(clamp01((pOutSeam - (idx % 6) * 0.04) / 0.75));
          if (lp <= 0.01) return;
          ctx.strokeStyle = st.tier === "seed" ? "rgba(255,255,255,0.34)" : "rgba(255,255,255,0.22)";
          ctx.lineWidth = st.tier === "seed" ? 0.8 : 0.65;
          strokeRay(seamX, seamY, dst.x, dst.y, lp);
        });
      }
    }

    // 5b. R1 Top-3 seeds -> Hop-1 picked white stars
    if (pHop1Expand > 0.01) {
      hop1Stars.forEach((st, idx) => {
        if (st.tier === "pruned") return;
        const src = r1Pos[st.parentIdx];
        const dst = hop1Pos[idx];
        const rayP = easeOutQuart(clamp01((pHop1Expand - st.rayDelay) / 0.55));
        if (rayP <= 0.01) return;
        const inLin = hoveredLineage.has(st.id) && hoveredLineage.has(r1Stars[st.parentIdx].id);
        let rayA = st.tier === "seed" ? 0.52 : 0.36;
        if (hoveredStarId) rayA = inLin ? 0.95 : 0.14;
        ctx.strokeStyle = `rgba(255,255,255,${rayA.toFixed(3)})`;
        ctx.lineWidth = inLin ? 1.3 : 0.82;
        strokeRay(src.x, src.y, dst.x, dst.y, rayP);
      });
    }

    // 5c. Hop-1 Top-3 seeds -> Hop-2 picked white stars
    if (pHop2Expand > 0.01) {
      hop2Stars.forEach((st, idx) => {
        if (st.tier === "pruned") return;
        const src = hop1Pos[st.parentIdx];
        const dst = hop2Pos[idx];
        const rayP = easeOutQuart(clamp01((pHop2Expand - st.rayDelay) / 0.55));
        if (rayP <= 0.01) return;
        const inLin = hoveredLineage.has(st.id) && hoveredLineage.has(hop1Stars[st.parentIdx].id);
        let rayA = st.tier === "seed" ? 0.52 : 0.36;
        if (hoveredStarId) rayA = inLin ? 0.95 : 0.14;
        ctx.strokeStyle = `rgba(255,255,255,${rayA.toFixed(3)})`;
        ctx.lineWidth = inLin ? 1.3 : 0.82;
        strokeRay(src.x, src.y, dst.x, dst.y, rayP);
      });
    }

    // 5d. All surviving white stars across Rerank 1 + Hop 1 + Hop 2 -> converge to LLM pin
    const llmPinX = vx[3] + 24;
    const llmPinY = bodyTop + bodyH * 0.32;
    const gatherE = easeOutQuart(pLlmGather);
    const ansE = easeOutQuart(pAnswer);

    const allKeptStars = [];
    r1Stars.forEach((st, i) => {
      if (st.tier !== "pruned") allKeptStars.push({ id: st.id, x: r1Pos[i].x, y: r1Pos[i].y, seed: st.tier === "seed" });
    });
    hop1Stars.forEach((st, i) => {
      if (st.tier !== "pruned") allKeptStars.push({ id: st.id, x: hop1Pos[i].x, y: hop1Pos[i].y, seed: st.tier === "seed" });
    });
    hop2Stars.forEach((st, i) => {
      if (st.tier !== "pruned") allKeptStars.push({ id: st.id, x: hop2Pos[i].x, y: hop2Pos[i].y, seed: st.tier === "seed" });
    });

    if (pLlmGather > 0.01) {
      allKeptStars.forEach((src, idx) => {
        const lp = easeOutQuart(clamp01((pLlmGather - (idx % 7) * 0.045) / 0.68));
        if (lp <= 0.01) return;
        const isHi = hoveredStarId && hoveredLineage.has(src.id);
        let alpha = src.seed ? 0.38 : 0.24;
        if (hoveredStarId) alpha = isHi ? 0.95 : 0.08;

        ctx.strokeStyle = `rgba(255,255,255,${(alpha * lp).toFixed(3)})`;
        ctx.lineWidth = isHi ? 1.35 : src.seed ? 0.8 : 0.65;
        const midX = (src.x + llmPinX) * 0.52;
        const bowY = lerp(src.y, llmPinY, 0.35) + (src.y < llmPinY ? -14 : 14) * ((llmPinX - src.x) / (width * 0.5));
        strokeArcPartial(src.x, src.y, midX, bowY, llmPinX, llmPinY, lp);
      });
    }

    // =========================================================================
    // 6. FOREGROUND SOLID PURE-WHITE STARS (ALWAYS CRISP #FFFFFF ON TOP)
    // =========================================================================
    if (pInSeam > 0.55) {
      drawSolidDot(seamX, seamY, 2.3, "#FFFFFF");
    }

    // 6a. R1 winning white stars
    if (pToR1 > 0.42) {
      const appearE = easeOutQuart(clamp01((pToR1 - 0.42) / 0.55));
      r1Stars.forEach((st, idx) => {
        if (st.tier === "pruned") return;
        const pos = r1Pos[idx];
        const flick = rerankFlicker(pRerank1, st.flashOffset);
        const isSeed = st.tier === "seed";
        const isHov = hoveredStarId === st.id;
        const inLin = hoveredLineage.has(st.id);

        let r = lerp(st.rInit, st.rFinal, r1E) * appearE;
        if (flick > 0 && pRerank1 < 0.92) r += isSeed ? flick * 1.4 : flick * 0.7;
        if (isHov) r = Math.max(r + 1.4, 4.8);

        const fill = hoveredStarId && !inLin ? "#6E6C68" : lerpGrayColor(175, 255, r1E);
        drawSolidDot(pos.x, pos.y, r, fill);

        if (isSeed && r1E > 0.72) {
          ctx.font = '400 8px "Geist Mono", monospace';
          ctx.textAlign = "center";
          ctx.fillStyle = hoveredStarId && !inLin ? "#6E6C68" : `rgba(255,255,255,${((r1E - 0.72) / 0.28 * 0.78).toFixed(2)})`;
          ctx.fillText(`0${st.rank}`, pos.x, pos.y - r - 5);
          ctx.textAlign = "left";
        }

        screenStarHits.push({
          id: st.id,
          x: pos.x,
          y: pos.y,
          r: 14,
          label: `R1 #0${st.rank} · ${st.code} (${st.score})`,
        });
      });
    }

    // 6b. Hop-1 winning white stars (from global non-uniform rerank)
    if (pHop1Expand > 0.25) {
      hop1Stars.forEach((st, idx) => {
        if (st.tier === "pruned") return;
        const rayP = easeOutQuart(clamp01((pHop1Expand - st.rayDelay) / 0.55));
        const appear = clamp01((rayP - 0.72) / 0.28);
        if (appear <= 0.01) return;

        const pos = hop1Pos[idx];
        const flick = rerankFlicker(pRerank2, st.flashOffset);
        const isSeed = st.tier === "seed";
        const isHov = hoveredStarId === st.id;
        const inLin = hoveredLineage.has(st.id);

        const ampBoost = isSeed && pHop2Pulse > 0 && pHop2Pulse < 1
          ? Math.sin(pHop2Pulse * Math.PI) * 1.9
          : 0;

        let r = lerp(st.rInit, st.rFinal, r2E) * appear + ampBoost;
        if (flick > 0 && pRerank2 < 0.92) r += isSeed ? flick * 1.35 : flick * 0.65;
        if (isHov) r = Math.max(r + 1.4, 4.8);

        const fill = hoveredStarId && !inLin ? "#6E6C68" : lerpGrayColor(175, 255, r2E);
        drawSolidDot(pos.x, pos.y, r, fill);

        if (isSeed && r2E > 0.72) {
          ctx.font = '400 8px "Geist Mono", monospace';
          ctx.textAlign = "center";
          ctx.fillStyle = hoveredStarId && !inLin ? "#6E6C68" : `rgba(255,255,255,${((r2E - 0.72) / 0.28 * 0.78).toFixed(2)})`;
          ctx.fillText(`H1.${st.rank}`, pos.x, pos.y - r - 5);
          ctx.textAlign = "left";
        }

        screenStarHits.push({
          id: st.id,
          x: pos.x,
          y: pos.y,
          r: 14,
          label: `HOP-1 #0${st.rank} · ${st.code} (${st.score})`,
        });
      });
    }

    // 6c. Hop-2 winning white stars (from global non-uniform rerank)
    if (pHop2Expand > 0.25) {
      hop2Stars.forEach((st, idx) => {
        if (st.tier === "pruned") return;
        const rayP = easeOutQuart(clamp01((pHop2Expand - st.rayDelay) / 0.55));
        const appear = clamp01((rayP - 0.72) / 0.28);
        if (appear <= 0.01) return;

        const pos = hop2Pos[idx];
        const flick = rerankFlicker(pRerank3, st.flashOffset);
        const isSeed = st.tier === "seed";
        const isHov = hoveredStarId === st.id;
        const inLin = hoveredLineage.has(st.id);

        let r = lerp(st.rInit, st.rFinal, r3E) * appear;
        if (flick > 0 && pRerank3 < 0.92) r += isSeed ? flick * 1.3 : flick * 0.65;
        if (isHov) r = Math.max(r + 1.4, 4.8);

        const fill = hoveredStarId && !inLin ? "#6E6C68" : lerpGrayColor(175, 255, r3E);
        drawSolidDot(pos.x, pos.y, r, fill);

        if (isSeed && r3E > 0.72) {
          ctx.font = '400 8px "Geist Mono", monospace';
          ctx.textAlign = "center";
          ctx.fillStyle = hoveredStarId && !inLin ? "#6E6C68" : `rgba(255,255,255,${((r3E - 0.72) / 0.28 * 0.78).toFixed(2)})`;
          ctx.fillText(`H2.${st.rank}`, pos.x, pos.y - r - 5);
          ctx.textAlign = "left";
        }

        screenStarHits.push({
          id: st.id,
          x: pos.x,
          y: pos.y,
          r: 14,
          label: `HOP-2 #0${st.rank} · ${st.code} (${st.score})`,
        });
      });
    }

    // Crisp LLM convergence solid dot + label
    drawSolidDot(llmPinX, llmPinY, gatherE > 0.2 ? 3.8 : 2.4, gatherE > 0.2 ? "#FFFFFF" : "#666460");

    ctx.font = '500 9px "Geist Mono", monospace';
    ctx.fillStyle = gatherE > 0.4 ? "#FFFFFF" : "#7C7A76";
    ctx.fillText("LLM · 0.1", llmPinX + 12, llmPinY + 3);

    // Dashed vertical orthogonal drop -> Grounded Answer rail
    const ansTop = bodyTop + bodyH * 0.54;
    ctx.save();
    ctx.setLineDash([2, 2.5]);
    ctx.strokeStyle = ansE > 0.05 ? "rgba(255,255,255,0.62)" : "rgba(255,255,255,0.16)";
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(llmPinX, llmPinY + 8);
    ctx.lineTo(llmPinX, lerp(llmPinY + 8, ansTop, Math.max(0.2, ansE)));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.strokeStyle = ansE > 0.1 ? "rgba(255,255,255,0.52)" : "rgba(255,255,255,0.14)";
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(llmPinX, ansTop);
    ctx.lineTo(vx[4] - 8, ansTop);
    ctx.stroke();

    if (ansE > 0.08) {
      const ax = llmPinX + 6;
      const aw = vx[4] - ax - 10;
      ctx.font = '400 8.5px "Geist Mono", monospace';
      ctx.fillStyle = `rgba(255,255,255,${(0.92 * ansE).toFixed(2)})`;
      ctx.fillText("GROUNDED ANSWER", ax, ansTop + 17);

      [0.92, 0.78, 0.86, 0.56].forEach((wFrac, li) => {
        const lp = easeOutQuart(clamp01((pAnswer - 0.12 - li * 0.09) / 0.36));
        if (lp <= 0.02) return;
        ctx.fillStyle = `rgba(255,255,255,${(0.22 + 0.38 * lp).toFixed(2)})`;
        ctx.fillRect(ax, ansTop + 28 + li * 12, aw * wFrac * lp, 2);
      });

      if (pAnswer > 0.56) {
        const cp = easeOutQuart((pAnswer - 0.56) / 0.4);
        ctx.font = '500 8px "Geist Mono", "Noto Sans SC", monospace';
        ctx.fillStyle = `rgba(255,255,255,${(0.92 * cp).toFixed(2)})`;
        ctx.fillText("5.5.17 · 注3 · A.0.1", ax, ansTop + 88);
        ctx.strokeStyle = `rgba(255,255,255,${(0.38 * cp).toFixed(2)})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(ax, ansTop + 93);
        ctx.lineTo(vx[4] - 10, ansTop + 93);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function tick(now) {
    const dt = Math.min(64, now - lastNow);
    lastNow = now;
    if (started && !finished && !prefersReducedMotion.matches) {
      elapsed += dt;
      if (elapsed >= END_MS) {
        elapsed = END_MS;
        finished = true;
      }
    }
    draw(elapsed);
    if (started && !finished) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function ensureRunning() {
    if (!rafId) {
      lastNow = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  }

  // Play ONCE when scrolled into view, then settle calmly (MOTION_RULES §5)
  if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !started) {
          started = true;
          finished = false;
          elapsed = 0;
          ensureRunning();
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(darkStage);
  } else {
    started = true;
    ensureRunning();
  }

  draw(elapsed);

  // Click anywhere to replay with next non-uniform global-rerank distribution
  canvas.addEventListener("click", () => {
    runPresetIdx = (runPresetIdx + 1) % RERANK_RUN_PRESETS.length;
    ({ r1Stars, hop1Stars, hop2Stars } = buildConstellationData(runPresetIdx));
    hoveredStarId = null;
    started = true;
    finished = false;
    elapsed = 0;
    ensureRunning();
  });

  // Hover any retained star highlights its lineage rays + unified white-pill probe
  canvas.addEventListener("mousemove", (ev) => {
    const r = canvas.getBoundingClientRect();
    const mx = ev.clientX - r.left;
    const my = ev.clientY - r.top;
    let best = null;
    let bestD = Infinity;
    for (let i = 0; i < screenStarHits.length; i += 1) {
      const h = screenStarHits[i];
      const d = Math.hypot(mx - h.x, my - h.y);
      if (d <= h.r && d < bestD) {
        bestD = d;
        best = h;
      }
    }
    const nextId = best ? best.id : null;
    if (nextId !== hoveredStarId) {
      hoveredStarId = nextId;
      if (finished || !rafId) draw(elapsed);
    }
    if (tooltip) {
      if (best) {
        tooltip.textContent = best.label;
        tooltip.style.left = `${Math.max(108, Math.min(width - 108, best.x))}px`;
        tooltip.style.top = `${Math.max(36, best.y)}px`;
        tooltip.hidden = false;
      } else {
        tooltip.hidden = true;
      }
    }
  });

  canvas.addEventListener("mouseleave", () => {
    if (hoveredStarId !== null) {
      hoveredStarId = null;
      if (finished || !rafId) draw(elapsed);
    }
    if (tooltip) tooltip.hidden = true;
  });

  window.addEventListener("resize", () => {
    if (finished || !rafId) draw(elapsed);
  });

  canvas.__seekRetMs = (ms) => {
    elapsed = Math.max(0, Math.min(END_MS, Number(ms) || 0));
    finished = elapsed >= END_MS;
    started = true;
    draw(elapsed);
  };
  canvas.__setRetRun = (idx) => {
    runPresetIdx = Math.abs(Number(idx) || 0) % RERANK_RUN_PRESETS.length;
    ({ r1Stars, hop1Stars, hop2Stars } = buildConstellationData(runPresetIdx));
    draw(elapsed);
  };
  canvas.__getRetState = () => ({ elapsed, endMs: END_MS, runPresetIdx, started, finished, rafRunning: rafId !== null });
}

initRetrievalPipelineCanvas();

// 8b. Reference-Faithful Silk-Filament Convergence -> Flat-Segment Nodes -> 1 Main Trunk + 2 Staggered Branches
// 8b. Fixed-Camera Left-to-Right Dense Memory Tree (Zero Dots · Negative-Space Pause Gaps · Uniform Fluid Growth)
// - Zero camera pan/zoom, zero node dots: each turn pause is expressed by a crisp negative-space gap (~8px)
// - Uniform continuous left-to-right growth wave (no per-segment stop-and-go easing!)
// - Left: 32 dense filaments (4 technical memory layers) -> pause gap (接入)
// - Main trunk: 8 uniform segments (col 0..8, furthest by +1 segment)
// - Branch 1 (from col 2): 2 segments (col 2..4) + elongated WORKING incremental memory injection
// - Branch 2 (from col 3): 4 segments (col 3..7) + elongated SHORT-TERM incremental memory injection
function initMemoryTreeCanvas() {
  const stage = document.getElementById("mem-dark-stage");
  const canvas = document.getElementById("mem-pipeline-canvas");
  const tooltip = document.getElementById("mem-canvas-tooltip");
  if (!stage || !canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (tooltip) tooltip.hidden = true;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutQuad = (t) => 1 - (1 - clamp01(t)) * (1 - clamp01(t));

  // Smooth linear-interior progression: gentle 8% ease-in, 84% perfectly uniform speed, gentle 8% ease-out
  function uniformFlow(t) {
    const x = clamp01(t);
    const a = 0.08;
    const v = 1 / (1 - a); // normalized constant cruise speed
    if (x < a) return 0.5 * v * (x * x) / a;
    if (x > 1 - a) {
      const r = 1 - x;
      return 1 - 0.5 * v * (r * r) / a;
    }
    return 0.5 * v * a + v * (x - a);
  }

  // Exact De Casteljau cubic Bezier partial stroke -> hardware-antialiased vector smoothness
  function strokeSmoothCubic(x0, y0, c1x, c1y, c2x, c2y, x3, y3, prog) {
    const t = clamp01(prog);
    if (t <= 0.002) return;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    if (t >= 0.998) {
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, x3, y3);
    } else {
      const x01 = lerp(x0, c1x, t);
      const y01 = lerp(y0, c1y, t);
      const x12 = lerp(c1x, c2x, t);
      const y12 = lerp(c1y, c2y, t);
      const x23 = lerp(c2x, x3, t);
      const y23 = lerp(c2y, y3, t);
      const x012 = lerp(x01, x12, t);
      const y012 = lerp(y01, y12, t);
      const x123 = lerp(x12, x23, t);
      const y123 = lerp(y12, y23, t);
      const x0123 = lerp(x012, x123, t);
      const y0123 = lerp(y012, y123, t);
      ctx.bezierCurveTo(x01, y01, x012, y012, x0123, y0123);
    }
    ctx.stroke();
  }

  // Strictly horizontal-tangent S-curve (G1 smooth, zero kinks)
  function strokeHorizontalSCurve(x0, y0, x3, y3, prog, tension = 0.54) {
    const dx = x3 - x0;
    strokeSmoothCubic(x0, y0, x0 + dx * tension, y0, x3 - dx * tension, y3, x3, y3, prog);
  }

  // 4 technical memory architecture layers comprising 32 dense incoming filaments (8 per layer)
  const MEMORY_GROUPS = [
    { id: "g0", label: "LONG-TERM",  sub: "长期记忆", startMs: 80,  count: 8 },
    { id: "g1", label: "SEMANTIC",   sub: "语义记忆", startMs: 260, count: 8 },
    { id: "g2", label: "EPISODIC",   sub: "情景记忆", startMs: 440, count: 8 },
    { id: "g3", label: "SHORT-TERM", sub: "短期记忆", startMs: 620, count: 8 },
  ];

  const filaments = [];
  MEMORY_GROUPS.forEach((grp, gIdx) => {
    const bandTop = 0.14 + gIdx * 0.19;
    const bandH = 0.145;
    for (let k = 0; k < grp.count; k += 1) {
      const f = k / (grp.count - 1);
      const isLead = k === 3 || k === 4;
      filaments.push({
        groupId: grp.id,
        fy: bandTop + f * bandH,
        startMs: grp.startMs + k * 28,
        durMs: 1350,
        alpha: isLead ? 0.62 : 0.24 + (k % 3) * 0.08,
        lineWidth: isLead ? 0.95 : 0.65,
      });
    }
  });

  // All discrete conversation segments (no dots: crisp negative-space gap separates every turn!)
  // Main:     8 segments (col 0..8 -> furthest by +1 turn beyond Branch 2)
  // Branch 1: 2 segments (col 2..4 -> ends at col 4)
  // Branch 2: 4 segments (col 3..7 -> ends at col 7)
  const SEGMENTS = [
    // Main trunk (8 turns)
    { id: "m1", lane: "main",    fromLane: "main",    c0: 0, c1: 1 },
    { id: "m2", lane: "main",    fromLane: "main",    c0: 1, c1: 2 },
    { id: "m3", lane: "main",    fromLane: "main",    c0: 2, c1: 3 },
    { id: "m4", lane: "main",    fromLane: "main",    c0: 3, c1: 4 },
    { id: "m5", lane: "main",    fromLane: "main",    c0: 4, c1: 5 },
    { id: "m6", lane: "main",    fromLane: "main",    c0: 5, c1: 6 },
    { id: "m7", lane: "main",    fromLane: "main",    c0: 6, c1: 7 },
    { id: "m8", lane: "main",    fromLane: "main",    c0: 7, c1: 8 },
    // Branch 1 (splits from col 2, 2 turns total)
    { id: "b1_1", lane: "branch1", fromLane: "main",    c0: 2, c1: 3 },
    { id: "b1_2", lane: "branch1", fromLane: "branch1", c0: 3, c1: 4 },
    // Branch 2 (splits from col 3, 4 turns total)
    { id: "b2_1", lane: "branch2", fromLane: "main",    c0: 3, c1: 4 },
    { id: "b2_2", lane: "branch2", fromLane: "branch2", c0: 4, c1: 5 },
    { id: "b2_3", lane: "branch2", fromLane: "branch2", c0: 5, c1: 6 },
    { id: "b2_4", lane: "branch2", fromLane: "branch2", c0: 6, c1: 7 },
  ];

  // Mid-branch live memory injections (8 filaments matching left groups, elongated horizontally)
  // Arrive seamlessly right at the pause gap before B1-2 (col 3) & before B2-3 (col 5)
  const branch1Injections = Array.from({ length: 8 }, (_, k) => {
    const isLead = k === 3 || k === 4;
    return {
      offsetY: -70 + (k / 7) * 44,
      alpha: isLead ? 0.62 : 0.24 + (k % 3) * 0.08,
      lineWidth: isLead ? 0.95 : 0.65,
      stagger: k * 24,
    };
  });

  const branch2Injections = Array.from({ length: 8 }, (_, k) => {
    const isLead = k === 3 || k === 4;
    return {
      offsetY: 26 + (k / 7) * 44,
      alpha: isLead ? 0.62 : 0.24 + (k % 3) * 0.08,
      lineWidth: isLead ? 0.95 : 0.65,
      stagger: k * 24,
    };
  });

  // Global continuous timeline:
  //   0..1950ms:     32 left memory filaments stream uniformly into col 0
  //   1950..7650ms:  ONE continuous uniform wave sweeps col 0 -> col 8 (no per-segment pauses!)
  const INGRESS_END_MS = 1950;
  const WAVE_DUR_MS = 5700;
  const END_MS = INGRESS_END_MS + WAVE_DUR_MS + 350;

  let width = 1083;
  let height = 460;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let elapsed = prefersReducedMotion.matches ? END_MS : 0;
  let started = prefersReducedMotion.matches;
  let finished = prefersReducedMotion.matches;
  let lastNow = performance.now();
  let hoveredId = null;
  let screenHitBoxes = [];
  let rafId = null;

  const resize = () => {
    const r = stage.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) return false;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(r.width * nextDpr);
    const ch = Math.round(r.height * nextDpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      width = r.width;
      height = r.height;
      dpr = nextDpr;
      canvas.width = cw;
      canvas.height = ch;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return true;
  };

  function draw(tMs) {
    if (!resize()) return;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);
    screenHitBoxes = [];

    ctx.lineCap = "butt";
    ctx.lineJoin = "round";

    const xLabelRight = width * 0.128;
    const xLeft       = width * 0.142;
    const xStubEnd    = width * 0.194;
    const xCol0       = width * 0.335;
    const xCol8       = width * 0.935;
    const colStep     = (xCol8 - xCol0) / 8;

    // Crisp negative-space pause gap replacing every node dot (~8px clear gap)
    const gapHalf = 4.2;

    const yMain    = Math.round(height * 0.50) + 0.5;
    const yBranch1 = Math.round(height * 0.255) + 0.5;
    const yBranch2 = Math.round(height * 0.745) + 0.5;

    const laneY = (lane) => (lane === "main" ? yMain : lane === "branch1" ? yBranch1 : yBranch2);
    const colX = (c) => xCol0 + c * colStep;

    // Single continuous uniform horizontal wave front across col 0..8 (zero per-segment stuttering!)
    const waveProg = uniformFlow(clamp01((tMs - INGRESS_END_MS) / WAVE_DUR_MS));
    const waveCol = waveProg * 8; // smoothly advances 0 -> 8 at steady cruise speed

    const isHoverGroup = hoveredId && hoveredId.startsWith("g");
    const isHoverMain = hoveredId === "main";
    const isHoverB1 = hoveredId === "branch1";
    const isHoverB2 = hoveredId === "branch2";

    // =========================================================================
    // 1. 32 DENSE INCOMING MEMORY FILAMENTS -> CONVERGE TO (xCol0 - gapHalf, yMain)
    // =========================================================================
    MEMORY_GROUPS.forEach((grp, gIdx) => {
      const grpProg = easeOutQuad(clamp01((tMs - grp.startMs) / 550));
      if (grpProg <= 0.01) return;
      const bandTopY = (0.14 + gIdx * 0.19) * height;
      const bandBotY = bandTopY + 0.145 * height;
      const bandMidY = (bandTopY + bandBotY) * 0.5;
      const activeG = !hoveredId || hoveredId === grp.id || isHoverMain || isHoverB1 || isHoverB2;

      ctx.strokeStyle = `rgba(255,255,255,${((activeG ? 0.34 : 0.1) * grpProg).toFixed(3)})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(xLeft - 6, bandTopY);
      ctx.lineTo(xLeft - 6, bandBotY);
      ctx.stroke();

      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.font = '500 8.5px "Geist Mono", monospace';
      ctx.fillStyle = `rgba(255,255,255,${((activeG ? 0.86 : 0.22) * grpProg).toFixed(3)})`;
      ctx.fillText(grp.label, xLabelRight, bandMidY - 6);

      ctx.font = '300 10px "Inter", "Noto Sans SC", sans-serif';
      ctx.fillStyle = `rgba(255,255,255,${((activeG ? 0.48 : 0.14) * grpProg).toFixed(3)})`;
      ctx.fillText(grp.sub, xLabelRight, bandMidY + 8);

      screenHitBoxes.push({ id: grp.id, x0: 16, x1: xStubEnd, y0: bandTopY - 4, y1: bandBotY + 4 });
    });

    const ingressTargetX = xCol0 - gapHalf;
    const totalIngressSpan = ingressTargetX - xLeft;
    const stubRatio = (xStubEnd - xLeft) / totalIngressSpan;

    filaments.forEach((f) => {
      // Uniform smooth flow across both straight stub + cubic convergence (no speed jump at bend!)
      const p = uniformFlow(clamp01((tMs - f.startMs) / f.durMs));
      if (p <= 0.003) return;
      const y0 = f.fy * height;
      const stubP = clamp01(p / stubRatio);
      const curveP = clamp01((p - stubRatio) / (1 - stubRatio));

      const dimByHover = isHoverGroup && hoveredId !== f.groupId;
      const hiByHover = hoveredId === f.groupId;
      const a = dimByHover ? f.alpha * 0.2 : hiByHover ? Math.min(0.95, f.alpha * 1.45) : f.alpha;

      ctx.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`;
      ctx.lineWidth = hiByHover ? f.lineWidth * 1.25 : f.lineWidth;

      ctx.beginPath();
      ctx.moveTo(xLeft, y0);
      ctx.lineTo(lerp(xLeft, xStubEnd, stubP), y0);
      ctx.stroke();

      if (curveP > 0.002) {
        strokeHorizontalSCurve(xStubEnd, y0, ingressTargetX, yMain, curveP, 0.54);
      }
    });

    // Concise "接入" label centered right over the pause gap at col 0
    if (tMs > INGRESS_END_MS - 350) {
      const fade = clamp01((tMs - (INGRESS_END_MS - 350)) / 420);
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.font = '400 10.5px "Inter", "Noto Sans SC", sans-serif';
      ctx.fillStyle = `rgba(255,255,255,${((isHoverGroup ? 0.45 : 0.92) * fade).toFixed(3)})`;
      ctx.fillText("接入", xCol0, yMain - 10);
    }

    // =========================================================================
    // 2. MID-BRANCH INCREMENTAL MEMORY INJECTIONS (UNIFORM STYLE & SMOOTH FLOW)
    //    Merge right into the pause gap at col 3 (Branch 1) and col 5 (Branch 2)
    // =========================================================================
    const drawIncrementalGroup = (mergeCol, targetY, injections, label, sub, isHoverBranch) => {
      const targetX = colX(mergeCol) - gapHalf;
      const injX0 = targetX - colStep * 2.45;
      const injStubEnd = injX0 + colStep * 0.66;
      const span = targetX - injX0;
      const sRatio = (injStubEnd - injX0) / span;

      const topY = targetY + injections[0].offsetY;
      const botY = targetY + injections[injections.length - 1].offsetY;
      const midY = (topY + botY) * 0.5;

      // Time the injection so its filaments arrive smoothly right as the wave reaches mergeCol!
      const arriveMs = INGRESS_END_MS + (mergeCol / 8) * WAVE_DUR_MS;
      const injDurMs = 1150;
      const groupStartMs = arriveMs - injDurMs;
      const grpProg = easeOutQuad(clamp01((tMs - groupStartMs) / 500));

      if (grpProg > 0.01) {
        const activeG = !hoveredId || isHoverBranch;
        ctx.strokeStyle = `rgba(255,255,255,${((activeG ? 0.34 : 0.1) * grpProg).toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(injX0 - 6, topY);
        ctx.lineTo(injX0 - 6, botY);
        ctx.stroke();

        const labelX = injX0 - 15;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.font = '500 8.5px "Geist Mono", monospace';
        ctx.fillStyle = `rgba(255,255,255,${((activeG ? 0.86 : 0.22) * grpProg).toFixed(3)})`;
        ctx.fillText(label, labelX, midY - 6);

        ctx.font = '300 10px "Inter", "Noto Sans SC", sans-serif';
        ctx.fillStyle = `rgba(255,255,255,${((activeG ? 0.48 : 0.14) * grpProg).toFixed(3)})`;
        ctx.fillText(sub, labelX, midY + 8);
      }

      injections.forEach((inj) => {
        const p = uniformFlow(clamp01((tMs - (groupStartMs + inj.stagger)) / injDurMs));
        if (p <= 0.003) return;
        const yStart = targetY + inj.offsetY;
        const stubP = clamp01(p / sRatio);
        const curveP = clamp01((p - sRatio) / (1 - sRatio));
        const a = hoveredId && !isHoverBranch ? inj.alpha * 0.2 : isHoverBranch ? Math.min(0.95, inj.alpha * 1.45) : inj.alpha;

        ctx.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctx.lineWidth = isHoverBranch ? inj.lineWidth * 1.25 : inj.lineWidth;

        ctx.beginPath();
        ctx.moveTo(injX0, yStart);
        ctx.lineTo(lerp(injX0, injStubEnd, stubP), yStart);
        ctx.stroke();

        if (curveP > 0.002) {
          strokeHorizontalSCurve(injStubEnd, yStart, targetX, targetY, curveP, 0.54);
        }
      });
    };

    // Branch 1 receives WORKING incremental memory at col 4 pause (or col 3 pause before turn 2)
    drawIncrementalGroup(3, yBranch1, branch1Injections, "WORKING", "增量接入", isHoverB1);
    // Branch 2 receives SHORT-TERM incremental memory at col 5 pause before turn 3
    drawIncrementalGroup(5, yBranch2, branch2Injections, "SHORT-TERM", "增量接入", isHoverB2);

    // =========================================================================
    // 3. UNIFORM FLUID SEGMENTS WITH CRISP NEGATIVE-SPACE PAUSE GAPS (ZERO DOTS!)
    // =========================================================================
    SEGMENTS.forEach((seg) => {
      // Directly driven by the continuous waveCol -> 100% uniform fluid growth across every turn & gap!
      const segP = clamp01((waveCol - seg.c0) / (seg.c1 - seg.c0));
      if (segP <= 0.002) return;

      const x0 = colX(seg.c0) + gapHalf;
      // Terminal ends of Main (col 8), Branch 1 (col 4), Branch 2 (col 7) end cleanly at exact column;
      // internal turns stop at -gapHalf to form the crisp negative-space pause gap!
      const isTerminal =
        (seg.lane === "main" && seg.c1 === 8) ||
        (seg.lane === "branch1" && seg.c1 === 4) ||
        (seg.lane === "branch2" && seg.c1 === 7);
      const x1 = isTerminal ? colX(seg.c1) : colX(seg.c1) - gapHalf;
      const y0 = laneY(seg.fromLane);
      const y1 = laneY(seg.lane);

      const isMain = seg.lane === "main";
      const inHover =
        !hoveredId ||
        (isMain && (isHoverMain || isHoverB1 || isHoverB2 || isHoverGroup)) ||
        (seg.lane === "branch1" && isHoverB1) ||
        (seg.lane === "branch2" && isHoverB2);

      const alpha = inHover ? (isMain ? 0.94 : 0.88) : 0.2;
      ctx.strokeStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
      ctx.lineWidth = hoveredId && inHover && !isHoverGroup ? 1.55 : isMain ? 1.3 : 1.15;

      if (Math.abs(y0 - y1) < 1) {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(lerp(x0, x1, segP), y0);
        ctx.stroke();
      } else {
        strokeHorizontalSCurve(x0, y0, x1, y1, segP, 0.54);
      }
    });

    // Clean minimal end tags (BRANCH 1 at col 4, BRANCH 2 at col 7, MAIN at col 8)
    const drawEndTag = (text, c, y, appearCol, alignRight, active) => {
      if (waveCol < appearCol) return;
      const fade = clamp01((waveCol - appearCol) / 0.45);
      ctx.font = '500 10px "Geist Mono", monospace';
      ctx.fillStyle = `rgba(255,255,255,${((active ? 0.92 : 0.24) * fade).toFixed(3)})`;
      if (alignRight) {
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.fillText(text, colX(c), y - 10);
      } else {
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(text, colX(c) + 12, y + 0.5);
      }
    };

    drawEndTag("BRANCH 1", 4, yBranch1, 3.65, false, !hoveredId || isHoverB1);
    drawEndTag("BRANCH 2", 7, yBranch2, 6.65, false, !hoveredId || isHoverB2);
    drawEndTag("MAIN",     8, yMain,    7.65, true,  !hoveredId || isHoverMain);

    // Register clean lane hitboxes for hover lineage highlight
    screenHitBoxes.push({ id: "main",    x0: xCol0,     x1: xCol8 + 8,  y0: yMain - 18,    y1: yMain + 18 });
    screenHitBoxes.push({ id: "branch1", x0: colX(2.6), x1: colX(4) + 74, y0: yBranch1 - 22, y1: yBranch1 + 18 });
    screenHitBoxes.push({ id: "branch2", x0: colX(3.6), x1: colX(7) + 74, y0: yBranch2 - 18, y1: yBranch2 + 22 });

    // Swiss Monograph corner index (MOTION_RULES §4)
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "right";
    ctx.font = '200 20px "Inter", sans-serif';
    ctx.fillStyle = "#7C7A76";
    ctx.fillText("05", width - 24, 34);
    ctx.font = 'italic 300 9.5px "Inter", sans-serif';
    ctx.fillStyle = "#5E5D5A";
    ctx.fillText("Memory Tree", width - 24, 46);
    ctx.font = '300 9.5px "Inter", sans-serif';
    ctx.fillStyle = "#4F4E4B";
    ctx.fillText("ArchCode RAG . Explicit Memory", width - 24, height - 14);
    ctx.textAlign = "left";
  }

  function tick(now) {
    const dt = Math.min(64, now - lastNow);
    lastNow = now;
    if (started && !finished && !prefersReducedMotion.matches) {
      elapsed += dt;
      if (elapsed >= END_MS) {
        elapsed = END_MS;
        finished = true;
      }
    }
    draw(elapsed);
    if (started && !finished) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function ensureRunning() {
    if (!rafId) {
      lastNow = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !started) {
          started = true;
          finished = false;
          elapsed = 0;
          ensureRunning();
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(stage);
  } else {
    started = true;
    ensureRunning();
  }

  draw(elapsed);

  canvas.addEventListener("click", () => {
    started = true;
    finished = false;
    elapsed = 0;
    ensureRunning();
  });

  canvas.addEventListener("mousemove", (ev) => {
    const r = canvas.getBoundingClientRect();
    const mx = ev.clientX - r.left;
    const my = ev.clientY - r.top;
    const found = screenHitBoxes.find((b) => mx >= b.x0 && mx <= b.x1 && my >= b.y0 && my <= b.y1);
    const nextHover = found ? found.id : null;
    if (nextHover !== hoveredId) {
      hoveredId = nextHover;
      if (finished || !rafId) draw(elapsed);
    }
  });

  canvas.addEventListener("mouseleave", () => {
    if (hoveredId !== null) {
      hoveredId = null;
      if (finished || !rafId) draw(elapsed);
    }
  });

  window.addEventListener("resize", () => {
    if (finished || !rafId) draw(elapsed);
  });

  canvas.__seekMemoryMs = (ms) => {
    elapsed = Math.max(0, Math.min(END_MS, Number(ms) || 0));
    finished = elapsed >= END_MS;
    started = true;
    draw(elapsed);
  };
  canvas.__getMemoryState = () => ({ elapsed, endMs: END_MS, started, finished, rafRunning: rafId !== null });
}

initMemoryTreeCanvas();

// 10. Section #trust: Pure Monochrome Abstract Coordinate Canvas (Strict MOTION_RULES.md + ZERO Text)
// Visual DNA: Card 03 (pure #000000 + living 1px white caliper gridlines + smooth 1.52x camera zoom focus -> pullback & STOP)
//           + Card 02 (crisp 2px solid white dots + 0.75px hairline link)
// ZERO text characters anywhere — plays ONCE on scroll into view and stops calmly; click any dot cluster to re-focus!
function initVerifyCoordCanvas() {
  const canvas = document.getElementById("verify-coord-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 1084;
  let height = 452;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutQuart = (t) => 1 - Math.pow(1 - clamp01(t), 4);
  const easeInOutCubic = (t) => {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const lerpGrayColor = (fromVal, toVal, t) => {
    const g = Math.round(lerp(fromVal, toVal, clamp01(t)));
    return `rgb(${g},${g},${g})`;
  };

  // Deterministic PRNG for quiet background candidate stars in Col 2 (matches Retrieval starfield)
  let seed = 7331;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const bgStars = Array.from({ length: 18 }, (_, i) => ({
    fx: 0.08 + rand() * 0.82,
    fy: 0.08 + rand() * 0.84,
    r: 1.15 + rand() * 0.65,
    originRay: i < 7,
    delay: (i % 7) * 0.045,
  }));

  // Three matched clauses + their original specification text (Card 01 De-Watermark clean monograph style)
  const ITEMS = [
    {
      id: 0,
      code: "5.1.1",
      title: "建筑分类定性",
      page: "P.38",
      bboxTag: "BBOX 01",
      clauseFy: 0.25,
      segments: [
        { text: "5.1.1 ", bold: true },
        { text: "民用建筑根据其建筑高度和层数可分为单、多层民用建筑和高层民用建筑。建筑高度" },
        { text: "大于 27m、不大于 54m", bold: true },
        { text: " 的住宅建筑应划归" },
        { text: "二类高层住宅建筑", bold: true },
        { text: "。" },
      ],
    },
    {
      id: 1,
      code: "表 5.5.29",
      title: "袋形走道限值",
      page: "P.118",
      bboxTag: "BBOX 02",
      clauseFy: 0.53,
      segments: [
        { text: "表 5.5.29 ", bold: true },
        { text: "住宅建筑直通疏散走道的户门至最近安全出口的直线距离：一、二级耐火等级高层住宅，位于" },
        { text: "袋形走道两侧或尽端", bold: true },
        { text: "的户门疏散距离" },
        { text: "不应大于 20m", bold: true },
        { text: "。" },
      ],
    },
    {
      id: 2,
      code: "注 3",
      title: "自喷放宽 25%",
      page: "P.118",
      bboxTag: "BBOX 03",
      clauseFy: 0.81,
      segments: [
        { text: "表 5.5.29 注 3 ", bold: true },
        { text: "建筑物内" },
        { text: "全部设置自动喷水灭火系统", bold: true },
        { text: "时，其安全疏散距离可按本表的规定" },
        { text: "增加 25%", bold: true },
        { text: "，折算袋形走道限值" },
        { text: "放宽至 25m", bold: true },
        { text: "。" },
      ],
    },
  ];

  // Cached responsive layout (computed on resize so draw() does zero text measurement work per frame)
  let layout = null;

  function tokenizeSegments(segments) {
    const tokens = [];
    segments.forEach((seg) => {
      const parts = seg.text.match(/[A-Za-z0-9.%·\-]+|\s+|[^\sA-Za-z0-9.%·\-]/g) || [];
      parts.forEach((p) => tokens.push({ text: p, bold: Boolean(seg.bold) }));
    });
    return tokens;
  }

  function wrapRichParagraph(segments, maxW, fontRegular, fontBold) {
    const tokens = tokenizeSegments(segments);
    const lines = [];
    let current = [];
    let curW = 0;

    tokens.forEach((tok) => {
      ctx.font = tok.bold ? fontBold : fontRegular;
      const w = ctx.measureText(tok.text).width;
      if (current.length > 0 && curW + w > maxW) {
        lines.push(current);
        current = [];
        curW = 0;
        if (/^\s+$/.test(tok.text)) return;
      }
      current.push({ text: tok.text, bold: tok.bold, w });
      curW += w;
    });
    if (current.length > 0) lines.push(current);
    return lines;
  }

  function computeLayout() {
    const compact = width < 760;
    const vx = compact
      ? [0, width * 0.12, width * 0.34, width * 0.56, width]
      : [0, width * 0.115, width * 0.32, width * 0.555, width];
    const hy = [0, 42, 66, height - 26, height];
    const bodyTop = hy[2];
    const bodyBot = hy[3];
    const bodyH = bodyBot - bodyTop;

    // Col 4: Original Code Archive Coordinate Plane
    const padL = compact ? 32 : 48;
    const padR = compact ? 16 : 26;
    const padT = 16;
    const padB = 26;
    const pageX0 = vx[3] + padL;
    const pageX1 = vx[4] - padR;
    const pageY0 = bodyTop + padT;
    const pageY1 = bodyBot - padB;
    const pageW = Math.max(120, pageX1 - pageX0);
    const pageH = Math.max(140, pageY1 - pageY0);

    const fontSize = compact ? 9.5 : 10.5;
    const lineH = compact ? 15 : 17;
    const fontRegular = `300 ${fontSize}px "Inter", "Noto Sans SC", sans-serif`;
    const fontBold = `600 ${fontSize}px "Inter", "Noto Sans SC", sans-serif`;

    // Inset text nicely inside page coordinate plane so X/Y dashed projections are crisp and legible
    const insetX = compact ? 14 : 22;
    const textX0 = pageX0 + insetX;
    const textMaxW = Math.max(90, pageW - insetX * 2);
    const headerH = compact ? 46 : 54;

    const wrapped = ITEMS.map((it) => wrapRichParagraph(it.segments, textMaxW, fontRegular, fontBold));
    const totalLines = wrapped.reduce((acc, ls) => acc + ls.length, 0);
    const blocksStartY = pageY0 + headerH + 14;
    const blocksEndY = pageY1 - 14;
    const blocksAvailH = Math.max(120, blocksEndY - blocksStartY);
    const blockGap = Math.max(22, (blocksAvailH - totalLines * lineH) / Math.max(1, ITEMS.length - 1));

    let cursorY = blocksStartY;
    const blocks = ITEMS.map((it, idx) => {
      const lines = wrapped[idx];
      const textH = lines.length * lineH;
      const padBx = 9;
      const padBy = 7;
      const bx = textX0 - padBx;
      const by = cursorY - padBy;
      const bw = textMaxW + padBx * 2;
      const bh = textH + padBy * 2 - 2;
      cursorY += textH + blockGap;

      // Exact normalized PDF bounding box relative to the archive page plane
      const nx = clamp01((bx - pageX0) / pageW);
      const ny = clamp01((by - pageY0) / pageH);
      const nw = clamp01(bw / pageW);
      const nh = clamp01(bh / pageH);

      return {
        idx,
        lines,
        textX: textX0,
        textY: by + padBy,
        bx,
        by,
        bw,
        bh,
        anchorX: bx,
        anchorY: by + bh * 0.5,
        normStr: `[${nx.toFixed(2)}, ${ny.toFixed(2)}, ${nw.toFixed(2)}, ${nh.toFixed(2)}]`,
        nx,
        ny,
        nw,
        nh,
      };
    });

    // Col 1 Origin + Col 2 Clause Stars + Col 3 Coordinate Anchors
    const qPinX = (vx[0] + vx[1]) * 0.5;
    const qPinY = bodyTop + bodyH * 0.53;

    ctx.font = `400 ${compact ? 8 : 9}px "Geist Mono", monospace`;
    const sampleCoordW = ctx.measureText("[0.04, 0.45, 0.92, 0.16]").width;

    const clauseNodes = ITEMS.map((it, idx) => {
      const cx = lerp(vx[1], vx[2], compact ? 0.22 : 0.24);
      const cy = bodyTop + bodyH * it.clauseFy;
      const coordInX = lerp(vx[2], vx[3], compact ? 0.09 : 0.10);
      const coordOutX = Math.min(vx[3] - 10, coordInX + 10 + sampleCoordW + 10);
      // Smoothly align Col 3 coordinate node between Col 2 clause & Col 4 passage anchor
      const coordY = lerp(cy, blocks[idx].anchorY, 0.55);
      return {
        idx,
        cx,
        cy,
        coordInX,
        coordOutX,
        coordY,
      };
    });

    layout = {
      compact,
      vx,
      hy,
      bodyTop,
      bodyBot,
      bodyH,
      pageX0,
      pageX1,
      pageY0,
      pageY1,
      pageW,
      pageH,
      fontSize,
      lineH,
      fontRegular,
      fontBold,
      qPinX,
      qPinY,
      blocks,
      clauseNodes,
    };
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return false;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(rect.width * nextDpr);
    const ch = Math.round(rect.height * nextDpr);
    if (canvas.width !== cw || canvas.height !== ch || !layout) {
      width = Math.round(rect.width);
      height = Math.round(rect.height);
      dpr = nextDpr;
      canvas.width = cw;
      canvas.height = ch;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      computeLayout();
    }
    return true;
  }
  resize();

  // Drawing primitives (unified with initRetrievalPipelineCanvas: single solid dots + smooth cubic rays)
  function drawSolidDot(x, y, r, fill) {
    if (r <= 0.15) return;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function strokeRay(x0, y0, x1, y1, prog, bend = 0.48) {
    const p = clamp01(prog);
    if (p <= 0.005) return null;
    const dx = x1 - x0;
    const c1x = x0 + dx * bend;
    const c1y = y0;
    const c2x = x1 - dx * bend;
    const c2y = y1;
    const steps = 28;
    const maxS = Math.max(1, Math.round(steps * p));
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    let lx = x0;
    let ly = y0;
    for (let i = 1; i <= maxS; i += 1) {
      const t = (i / maxS) * p;
      const mt = 1 - t;
      const px = mt * mt * mt * x0 + 3 * mt * mt * t * c1x + 3 * mt * t * t * c2x + t * t * t * x1;
      const py = mt * mt * mt * y0 + 3 * mt * mt * t * c1y + 3 * mt * t * t * c2y + t * t * t * y1;
      ctx.lineTo(px, py);
      lx = px;
      ly = py;
    }
    ctx.stroke();
    return { x: lx, y: ly };
  }

  // Mechanical coordinate decode string during Phase 3 lock (Card 01/03 DNA)
  function scrambleCoord(finalStr, prog, itemSeed) {
    if (prog >= 0.96) return finalStr;
    const step = Math.floor(prog * 14);
    const digits = "0123456789";
    let out = "";
    const lockCount = Math.floor(prog * finalStr.length);
    for (let i = 0; i < finalStr.length; i += 1) {
      const ch = finalStr[i];
      if (i < lockCount || !/[0-9]/.test(ch)) {
        out += ch;
      } else {
        out += digits[(step * 7 + i * 3 + itemSeed * 5) % 10];
      }
    }
    return out;
  }

  const END_MS = 8200;
  let elapsed = prefersReducedMotion.matches ? END_MS : 0;
  let started = prefersReducedMotion.matches;
  let finished = prefersReducedMotion.matches;
  let hoveredIdx = -1;
  let pinnedIdx = 1; // Default settled focus: Clause 2 ("表 5.5.29" core limit)
  let lastNow = performance.now();
  let rafId = null;

  function resolveActiveIdx(tMs) {
    if (hoveredIdx >= 0) return hoveredIdx;
    if (tMs >= END_MS - 120) return pinnedIdx;
    if (tMs >= 4400 && tMs < 5550) return 0;
    if (tMs >= 5550 && tMs < 6700) return 1;
    if (tMs >= 6700) return 2;
    return -1;
  }

  function draw(tMs) {
    if (!resize() || !layout) return;
    const {
      compact,
      vx,
      hy,
      bodyTop,
      bodyBot,
      pageX0,
      pageX1,
      pageY0,
      pageY1,
      pageH,
      lineH,
      fontRegular,
      fontBold,
      qPinX,
      qPinY,
      blocks,
      clauseNodes,
    } = layout;

    // Pure #000000 monochrome canvas ground (MOTION_RULES §1)
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);

    // Phase normalized timelines
    const pIndex   = clamp01(tMs / 1550);              // Phase 1: Original archive caliper scans & emits coords
    const pQuery   = clamp01((tMs - 1350) / 1650);     // Phase 2: Query Q.00 radiates to clauses
    const pCoords  = clamp01((tMs - 2800) / 1650);     // Phase 3: Each clause returns its origin bbox & projects back
    const pVerify  = clamp01((tMs - 4400) / 3500);     // Phase 4: Sequential lock 01 -> 02 -> 03 -> settle
    const indexE   = easeInOutCubic(pIndex);
    const activeIdx = resolveActiveIdx(tMs);

    // =========================================================================
    // 0. FULL-BLEED 1PX PURE WHITE SWISS ARCHITECTURAL GRIDLINES (Retrieval DNA)
    // =========================================================================
    ctx.lineWidth = 1;
    vx.forEach((x, idx) => {
      if (idx === 0 || idx === 4) return;
      const isActiveCol =
        (idx === 1 && tMs >= 1350 && tMs < 3050) ||
        (idx === 2 && tMs >= 2800 && tMs < 4600) ||
        (idx === 3 && (tMs < 1550 || tMs >= 4200));
      ctx.strokeStyle = isActiveCol ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.20)";
      ctx.beginPath();
      ctx.moveTo(Math.round(x) + 0.5, 0);
      ctx.lineTo(Math.round(x) + 0.5, height);
      ctx.stroke();
    });

    hy.forEach((y, idx) => {
      if (idx === 0 || idx === 4) return;
      ctx.strokeStyle = idx === 1 || idx === 2 ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.20)";
      ctx.beginPath();
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(width, Math.round(y) + 0.5);
      ctx.stroke();
    });

    // Top Swiss uppercase headers flush to grid intersections
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.font = '400 9.5px "Inter", "Noto Sans SC", sans-serif';

    ctx.fillStyle = "#E5E4E0";
    ctx.fillText("QUERY", vx[0] + 8, hy[0] + 16);
    ctx.fillStyle = "#7C7A76";
    ctx.fillText("Q.00", vx[0] + 8, hy[0] + 29);

    ctx.fillStyle = "#E5E4E0";
    ctx.fillText("MATCHED CLAUSES", vx[1] + 8, hy[0] + 16);
    ctx.fillStyle = "#7C7A76";
    ctx.fillText("RECALL · 3 HITS", vx[1] + 8, hy[0] + 29);

    ctx.fillStyle = "#E5E4E0";
    ctx.fillText("RETURNED COORDS", vx[2] + 8, hy[0] + 16);
    ctx.fillStyle = "#7C7A76";
    ctx.fillText("GENERATED FROM ARCHIVE", vx[2] + 8, hy[0] + 29);

    ctx.fillStyle = "#E5E4E0";
    ctx.fillText("ORIGINAL CODE ARCHIVE", vx[3] + 10, hy[0] + 16);
    ctx.fillStyle = "#7C7A76";
    ctx.fillText("DE-WATERMARK CLEAN TEXT · X/Y INDEXED", vx[3] + 10, hy[0] + 29);

    // Double-line sub-band headers (hy[1]..hy[2])
    const bandY = hy[1] + (hy[2] - hy[1]) * 0.68;
    ctx.font = '400 8.5px "Geist Mono", monospace';
    ctx.fillStyle = tMs >= 1350 && tMs < 3050 ? "#FFFFFF" : "#A8A6A2";
    ctx.fillText("ORIGIN", vx[0] + 8, bandY);
    ctx.fillStyle = tMs >= 1650 && tMs < 3200 ? "#FFFFFF" : "#A8A6A2";
    ctx.fillText("CLAUSES", vx[1] + 8, bandY);
    ctx.fillStyle = tMs >= 2800 && tMs < 4600 ? "#FFFFFF" : "#A8A6A2";
    ctx.fillText("PDF BBOX [x,y,w,h]", vx[2] + 8, bandY);
    ctx.fillStyle = tMs < 1550 || tMs >= 4400 ? "#FFFFFF" : "#A8A6A2";
    ctx.fillText("GB 50016 · SPECIFICATION PAGE", vx[3] + 10, bandY);

    // Bottom monochrome status bar (hy[3]..hy[4])
    const footY = hy[3] + (hy[4] - hy[3]) * 0.68;
    ctx.font = '400 9px "Geist Mono", monospace';
    const statusLabel =
      tMs < 1550 ? "INDEXING ARCHIVE"
      : tMs < 2950 ? "MATCHING CLAUSES"
      : tMs < 4450 ? "RETURNING COORDS"
      : tMs < 7900 ? "LOCKING BBOX"
      : "VERIFIED · 3/3";
    ctx.fillStyle = "#E5E4E0";
    ctx.fillText(statusLabel, vx[0] + 8, footY);
    ctx.fillStyle = "#7C7A76";
    ctx.fillText("3 CLAUSES", vx[1] + 8, footY);
    ctx.fillText("1:1 ORIGIN BBOX", vx[2] + 8, footY);
    ctx.fillText(
      compact ? "HOVER CLAUSE · CLICK REPLAY" : "HOVER CLAUSE OR TEXT TO TRACE COORD · CLICK BLANK TO REPLAY",
      vx[3] + 10,
      footY
    );

    // =========================================================================
    // 1. COL 4: ORIGINAL CODE ARCHIVE (Card 01 De-Watermark Style + X/Y Rulers)
    // =========================================================================
    const axisLeftX = Math.round(pageX0 - (compact ? 12 : 18)) + 0.5;
    const axisBotY = Math.round(pageY1 + 10) + 0.5;

    // Crisp 1px X & Y coordinate axes around the specification page
    ctx.strokeStyle = "rgba(255,255,255,0.26)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(axisLeftX, pageY0);
    ctx.lineTo(axisLeftX, pageY1);
    ctx.moveTo(pageX0, axisBotY);
    ctx.lineTo(pageX1, axisBotY);
    ctx.stroke();

    // Axis ticks & numeric coordinate scale (0.0 .. 1.0)
    ctx.font = '400 7.5px "Geist Mono", monospace';
    ctx.fillStyle = "#5E5D5A";
    for (let k = 0; k <= 5; k += 1) {
      const f = k / 5;
      const ty = Math.round(lerp(pageY0, pageY1, f)) + 0.5;
      const tx = Math.round(lerp(pageX0, pageX1, f)) + 0.5;
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.moveTo(axisLeftX - 3, ty);
      ctx.lineTo(axisLeftX + 2.5, ty);
      ctx.moveTo(tx, axisBotY - 2.5);
      ctx.lineTo(tx, axisBotY + 3);
      ctx.stroke();

      if (!compact) {
        ctx.textAlign = "right";
        ctx.fillText(f.toFixed(1), axisLeftX - 5, ty + 2.5);
      }
      ctx.textAlign = "center";
      ctx.fillText(f.toFixed(1), tx, axisBotY + 11);
    }
    ctx.textAlign = "left";

    // Card 01 Monograph Header inside Col 4 (.mono-title + .mono-meta)
    const headX = blocks[0].textX;
    ctx.font = `300 ${compact ? 13.5 : 15.5}px "Inter", "Noto Sans SC", sans-serif`;
    ctx.fillStyle = "#8F8E8B";
    ctx.fillText("GB 50016-2014 · 建筑设计防火规范", headX, pageY0 + 16);

    ctx.font = '300 9px "Inter", "Noto Sans SC", sans-serif';
    ctx.fillStyle = "#73726E";
    ctx.fillText("Original Archive . Coordinate Plane", headX, pageY0 + 30);
    ctx.font = '400 9.5px "Geist Mono", monospace';
    ctx.fillStyle = "#D6D5D2";
    ctx.fillText("(bbox) indexed", headX, pageY0 + 42);

    // Phase 1 Living 1px White Caliper scanning Col 4 to generate coordinates
    const scanY = lerp(pageY0, pageY1, indexE);
    if (pIndex > 0.01 && pIndex < 0.99) {
      ctx.strokeStyle = "rgba(255,255,255,0.72)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(axisLeftX - 4, scanY);
      ctx.lineTo(pageX1, scanY);
      ctx.stroke();
      drawSolidDot(axisLeftX, scanY, 2.4, "#FFFFFF");
    }

    // Draw the 3 Original Specification Passages (Card 01 .mono-prose + .mono-prose strong)
    blocks.forEach((blk, idx) => {
      const it = ITEMS[idx];
      const scanned = pIndex >= clamp01((blk.anchorY - pageY0) / pageH);
      const scanFlash = pIndex > 0.01 && pIndex < 0.99
        ? Math.max(0, 1 - Math.abs(scanY - blk.anchorY) / 36)
        : 0;
      const isFocused = activeIdx === idx;
      const coordArrived = clamp01((pCoords - idx * 0.14 - 0.35) / 0.55);

      if (isFocused && (pVerify > 0.01 || hoveredIdx >= 0)) {
        // Active locked 1px crisp pure-white coordinate bounding box
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1;
        ctx.strokeRect(
          Math.round(blk.bx) + 0.5,
          Math.round(blk.by) + 0.5,
          Math.round(blk.bw),
          Math.round(blk.bh)
        );

        // Flush top-right inverted monochrome bbox tag
        const tagText = `${it.page} · ${it.bboxTag}`;
        ctx.font = '600 8px "Geist Mono", monospace';
        const tagW = ctx.measureText(tagText).width + 10;
        const tagH = 13;
        const tagX = Math.round(blk.bx + blk.bw - tagW);
        const tagY = Math.round(blk.by - tagH);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(tagX, tagY, tagW, tagH);
        ctx.fillStyle = "#000000";
        ctx.fillText(tagText, tagX + 5, tagY + 9.5);

        // 1px dashed X/Y projection rails onto the Archive Coordinate Axes
        ctx.save();
        ctx.setLineDash([2, 3]);
        ctx.strokeStyle = "rgba(255,255,255,0.34)";
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(axisLeftX, Math.round(blk.by) + 0.5);
        ctx.lineTo(blk.bx, Math.round(blk.by) + 0.5);
        ctx.moveTo(axisLeftX, Math.round(blk.by + blk.bh) + 0.5);
        ctx.lineTo(blk.bx, Math.round(blk.by + blk.bh) + 0.5);
        ctx.moveTo(Math.round(blk.bx) + 0.5, blk.by + blk.bh);
        ctx.lineTo(Math.round(blk.bx) + 0.5, axisBotY);
        ctx.moveTo(Math.round(blk.bx + blk.bw) + 0.5, blk.by + blk.bh);
        ctx.lineTo(Math.round(blk.bx + blk.bw) + 0.5, axisBotY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Highlighted solid white span brackets + single solid dots on X and Y axes
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(axisLeftX, blk.by);
        ctx.lineTo(axisLeftX, blk.by + blk.bh);
        ctx.moveTo(blk.bx, axisBotY);
        ctx.lineTo(blk.bx + blk.bw, axisBotY);
        ctx.stroke();

        drawSolidDot(axisLeftX, blk.by, 2.1, "#FFFFFF");
        drawSolidDot(axisLeftX, blk.by + blk.bh, 2.1, "#FFFFFF");
        drawSolidDot(blk.bx, axisBotY, 2.1, "#FFFFFF");
        drawSolidDot(blk.bx + blk.bw, axisBotY, 2.1, "#FFFFFF");
      } else if (scanFlash > 0.05) {
        ctx.save();
        ctx.setLineDash([2, 2.5]);
        ctx.strokeStyle = `rgba(255,255,255,${(0.2 + 0.55 * scanFlash).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.strokeRect(
          Math.round(blk.bx) + 0.5,
          Math.round(blk.by) + 0.5,
          Math.round(blk.bw),
          Math.round(blk.bh)
        );
        ctx.setLineDash([]);
        ctx.restore();
      } else if (scanned || coordArrived > 0.1) {
        ctx.save();
        ctx.setLineDash([2, 3.5]);
        ctx.strokeStyle = `rgba(255,255,255,${coordArrived > 0.1 ? "0.18" : "0.11"})`;
        ctx.lineWidth = 0.8;
        ctx.strokeRect(
          Math.round(blk.bx) + 0.5,
          Math.round(blk.by) + 0.5,
          Math.round(blk.bw),
          Math.round(blk.bh)
        );
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Render De-Watermark clean specification text (Card 01 .mono-prose & .mono-prose strong)
      const regularColor = isFocused
        ? "#A8A6A2"
        : scanFlash > 0.1
          ? lerpGrayColor(94, 152, scanFlash)
          : "#5E5D5A";
      const boldColor = isFocused
        ? "#FFFFFF"
        : scanFlash > 0.1
          ? lerpGrayColor(138, 238, scanFlash)
          : "#9A9894";

      blk.lines.forEach((lineTokens, li) => {
        let tx = blk.textX;
        const ty = blk.textY + (li + 0.82) * lineH;
        lineTokens.forEach((tok) => {
          ctx.font = tok.bold ? fontBold : fontRegular;
          ctx.fillStyle = tok.bold ? boldColor : regularColor;
          ctx.fillText(tok.text, tx, ty);
          tx += tok.w;
        });
      });

      // Phase 1: Dashed right-to-left indexing pulse showing coordinates originate from Original Archive
      if (pIndex > 0.05 && pCoords < 0.35) {
        const idxPulse = easeOutQuart(clamp01((pIndex - (0.18 + idx * 0.24)) / 0.42));
        if (idxPulse > 0.01) {
          const fadeOut = 1 - clamp01(pCoords / 0.35);
          const cn = clauseNodes[idx];
          ctx.save();
          ctx.setLineDash([2, 3]);
          ctx.strokeStyle = `rgba(255,255,255,${(0.32 * fadeOut).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          const tip = strokeRay(blk.anchorX, blk.anchorY, cn.coordInX, cn.coordY, idxPulse, 0.42);
          ctx.setLineDash([]);
          ctx.restore();
          if (tip && idxPulse < 0.96) {
            drawSolidDot(tip.x, tip.y, 2.0, `rgba(255,255,255,${(0.75 * fadeOut).toFixed(3)})`);
          }
          drawSolidDot(blk.anchorX, blk.anchorY, 2.1, `rgba(255,255,255,${(0.6 * fadeOut).toFixed(3)})`);
        }
      }
    });

    // =========================================================================
    // 2. COL 1 (QUERY) -> COL 2 (MATCHED CLAUSES STARFIELD, BACK -> FRONT)
    // =========================================================================
    ctx.font = '300 9.5px "Inter", "Noto Sans SC", sans-serif';
    ctx.fillStyle = "#8F8E8B";
    ctx.textAlign = "center";
    ctx.fillText("54m 住宅", qPinX, qPinY + 24);
    ctx.fillText("袋形走道限值?", qPinX, qPinY + 38);
    ctx.textAlign = "left";

    // Back layer: Pruned/candidate background stars in Col 2 (solid opaque gray #5C5A56, Retrieval DNA)
    bgStars.forEach((st) => {
      const dx = lerp(vx[1] + 10, vx[2] - 10, st.fx);
      const dy = lerp(bodyTop + 14, bodyBot - 14, st.fy);
      const rayProg = easeOutQuart(clamp01((pQuery - st.delay) / 0.62));
      if (st.originRay && rayProg > 0.01) {
        ctx.strokeStyle = "rgba(118,116,112,0.20)";
        ctx.lineWidth = 0.55;
        strokeRay(qPinX, qPinY, dx, dy, rayProg);
      }
      const reveal = easeOutQuart(clamp01((pQuery - st.delay - 0.18) / 0.45));
      if (reveal > 0.02) {
        drawSolidDot(dx, dy, st.r * reveal, lerpGrayColor(135, 84, clamp01((pQuery - 0.5) / 0.5)));
      }
    });

    // Front layer: Origin -> 3 Matched Clause Stars + Labels + Coordinate Payload + Archive Ray
    clauseNodes.forEach((cn, idx) => {
      const it = ITEMS[idx];
      const blk = blocks[idx];
      const isFocused = activeIdx === idx;
      const hasFocus = activeIdx >= 0;
      const qRayProg = easeOutQuart(clamp01((pQuery - idx * 0.1) / 0.68));
      const clauseReveal = easeOutQuart(clamp01((pQuery - 0.36 - idx * 0.1) / 0.38));

      // Col 1 -> Col 2 ray (Query -> Clause)
      if (qRayProg > 0.01) {
        ctx.strokeStyle = isFocused
          ? "#FFFFFF"
          : hasFocus
            ? "rgba(255,255,255,0.20)"
            : "rgba(255,255,255,0.52)";
        ctx.lineWidth = isFocused ? 1.35 : 0.78;
        strokeRay(qPinX, qPinY, cn.cx, cn.cy, qRayProg);
      }

      // Col 2: Matched clause single solid dot + Swiss label
      if (clauseReveal > 0.01) {
        const r = isFocused ? 4.2 : lerp(2.2, 3.1, clauseReveal);
        const dotFill = isFocused || !hasFocus ? "#FFFFFF" : "#9E9C98";
        drawSolidDot(cn.cx, cn.cy, r, dotFill);

        ctx.font = `${isFocused ? 600 : 500} 11.5px "Inter", "Noto Sans SC", sans-serif`;
        ctx.fillStyle = isFocused ? "#FFFFFF" : hasFocus ? "#8F8E8B" : "#E5E4E0";
        ctx.fillText(it.code, cn.cx + 12, cn.cy - 2);

        ctx.font = '300 9.5px "Inter", "Noto Sans SC", sans-serif';
        ctx.fillStyle = isFocused ? "#C8C6C2" : "#6E6C68";
        ctx.fillText(it.title, cn.cx + 12, cn.cy + 12);
      }

      // Col 2 -> Col 3: Ray from behind the matched clause to its Returned Coordinate node
      const cRay1 = easeOutQuart(clamp01((pCoords - idx * 0.12) / 0.45));
      if (cRay1 > 0.01) {
        const labelEndX = Math.min(vx[2] - 8, cn.cx + (compact ? 74 : 96));
        ctx.strokeStyle = isFocused
          ? "#FFFFFF"
          : hasFocus
            ? "rgba(255,255,255,0.20)"
            : "rgba(255,255,255,0.48)";
        ctx.lineWidth = isFocused ? 1.35 : 0.78;
        strokeRay(labelEndX, cn.cy, cn.coordInX, cn.coordY, cRay1);
      }

      // Col 3: Returned Coordinate Anchor Dot + Mono Payload (x, y, w, h from Original Archive)
      const cTextProg = clamp01((pCoords - 0.16 - idx * 0.12) / 0.45);
      if (cTextProg > 0.01) {
        const cr = isFocused ? 3.4 : 2.5;
        drawSolidDot(cn.coordInX, cn.coordY, cr, isFocused ? "#FFFFFF" : hasFocus ? "#8F8E8B" : "#D6D5D2");

        ctx.font = `${isFocused ? 600 : 500} 9.5px "Geist Mono", monospace`;
        ctx.fillStyle = isFocused ? "#FFFFFF" : hasFocus ? "#8F8E8B" : "#D6D5D2";
        ctx.fillText(`${it.page} · ${it.bboxTag}`, cn.coordInX + 10, cn.coordY - 3);

        const displayCoord = scrambleCoord(blk.normStr, cTextProg, idx + 1);
        ctx.font = `400 ${compact ? 8 : 9}px "Geist Mono", monospace`;
        ctx.fillStyle = isFocused ? "#E5E4E0" : "#6E6C68";
        ctx.fillText(displayCoord, cn.coordInX + 10, cn.coordY + 11);

        // Crisp flush hairline rail under the coordinate payload leading seamlessly into the outgoing ray
        ctx.strokeStyle = isFocused ? "rgba(255,255,255,0.52)" : "rgba(255,255,255,0.14)";
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(cn.coordInX + 10, cn.coordY + 17);
        ctx.lineTo(cn.coordOutX - 4, cn.coordY + 17);
        ctx.stroke();
      }

      // Col 3 -> Col 4: Coordinate Projection Ray directly from right edge of payload to Original Archive BBox
      const cRay2 = easeOutQuart(clamp01((pCoords - 0.36 - idx * 0.12) / 0.56));
      if (cRay2 > 0.01) {
        ctx.strokeStyle = isFocused
          ? "#FFFFFF"
          : hasFocus
            ? "rgba(255,255,255,0.20)"
            : "rgba(255,255,255,0.46)";
        ctx.lineWidth = isFocused ? 1.35 : 0.78;
        const tip = strokeRay(cn.coordOutX, cn.coordY, blk.anchorX, blk.anchorY, cRay2, 0.46);
        if (tip && cRay2 < 0.96) {
          drawSolidDot(tip.x, tip.y, 2.3, "#FFFFFF");
        }
        if (cRay2 >= 0.94) {
          drawSolidDot(blk.anchorX, blk.anchorY, isFocused ? 3.4 : 2.3, isFocused ? "#FFFFFF" : "#9E9C98");
        }
      }
    });

    // Col 1: Crisp single solid white Query Origin dot drawn on top of all rays
    drawSolidDot(qPinX, qPinY, 3.8, "#FFFFFF");
  }

  function tick(now) {
    const dt = Math.min(64, now - lastNow);
    lastNow = now;
    if (started && !finished && !prefersReducedMotion.matches) {
      elapsed += dt;
      if (elapsed >= END_MS) {
        elapsed = END_MS;
        finished = true;
      }
    }
    draw(elapsed);
    if (started && !finished) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function ensureRunning() {
    if (!rafId) {
      lastNow = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  }

  // Hit-test across Col 2 clauses, Col 3 coordinates, and Col 4 specification passages
  function hitTestItem(mx, my) {
    if (!layout) return -1;
    const { vx, bodyTop, bodyBot, blocks, clauseNodes } = layout;
    if (my < bodyTop || my > bodyBot) return -1;

    if (mx >= vx[3]) {
      for (let i = 0; i < blocks.length; i += 1) {
        const b = blocks[i];
        if (mx >= b.bx - 12 && mx <= b.bx + b.bw + 12 && my >= b.by - 8 && my <= b.by + b.bh + 8) {
          return i;
        }
      }
      return -1;
    }

    if (mx >= vx[1] && mx < vx[3]) {
      for (let i = 0; i < clauseNodes.length; i += 1) {
        const cn = clauseNodes[i];
        const refY = mx < vx[2] ? cn.cy : cn.coordY;
        if (Math.abs(my - refY) <= 30) return i;
      }
    }
    return -1;
  }

  canvas.addEventListener("mousemove", (ev) => {
    const r = canvas.getBoundingClientRect();
    const mx = ev.clientX - r.left;
    const my = ev.clientY - r.top;
    const nextHover = hitTestItem(mx, my);
    if (nextHover !== hoveredIdx) {
      hoveredIdx = nextHover;
      if (!rafId) draw(elapsed);
    }
  });

  canvas.addEventListener("mouseleave", () => {
    if (hoveredIdx !== -1) {
      hoveredIdx = -1;
      if (!rafId) draw(elapsed);
    }
  });

  canvas.addEventListener("click", (ev) => {
    const r = canvas.getBoundingClientRect();
    const hit = hitTestItem(ev.clientX - r.left, ev.clientY - r.top);
    if (hit >= 0) {
      pinnedIdx = hit;
      hoveredIdx = hit;
      started = true;
      finished = true;
      elapsed = END_MS;
      draw(elapsed);
      return;
    }
    hoveredIdx = -1;
    started = true;
    finished = false;
    elapsed = 0;
    ensureRunning();
  });

  // Play ONCE on scroll into view -> settle cleanly (MOTION_RULES §5)
  if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !started) {
          started = true;
          finished = false;
          elapsed = 0;
          ensureRunning();
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(canvas);
  } else {
    started = true;
    ensureRunning();
  }

  draw(elapsed);

  window.addEventListener("resize", () => {
    layout = null;
    if (finished || !rafId) draw(elapsed);
  });

  canvas.__seekVerifyMs = (ms) => {
    elapsed = Math.max(0, Math.min(END_MS, Number(ms) || 0));
    finished = elapsed >= END_MS;
    started = true;
    draw(elapsed);
  };
  canvas.__setVerifyFocus = (idx) => {
    hoveredIdx = idx;
    draw(elapsed);
  };
  canvas.__getVerifyState = () => ({ elapsed, endMs: END_MS, started, finished, rafRunning: rafId !== null });
}

initVerifyCoordCanvas();

// ==========================================================================
// 11. Unkey 2026 Visual Motion & Interactions
//     - Procedural Monochrome Film-Grain Volumetric Diagonal Light Beams (Hero + Closing CTA)
//     - Full-Width 4-Column Unkey Strip Tabs synced bidirectionally with 4 Dot-Matrix Spheres
//     - Signature Unkey blur(4px) -> 0 Scroll Reveal Observer
// ==========================================================================
function initUnkeyBeamCanvas(canvasId, { beamTilt = -0.58, intensity = 1 } = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Pre-bake a crisp monochrome photographic stipple film-grain tile (256x256)
  const grainTile = document.createElement("canvas");
  grainTile.width = 256;
  grainTile.height = 256;
  const gctx = grainTile.getContext("2d");
  if (gctx) {
    const img = gctx.createImageData(256, 256);
    const data = img.data;
    let s = canvasId === "hero-beam-canvas" ? 13371 : 91827;
    const rng = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.floor(rng() * 255);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 52;
    }
    gctx.putImageData(img, 0, 0);
  }
  const grainPattern = ctx.createPattern(grainTile, "repeat");

  let w = 0;
  let h = 0;
  let visible = false;
  let rafId = null;
  let t0 = performance.now();

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const cw = Math.round(r.width * dpr);
    const ch = Math.round(r.height * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      w = r.width;
      h = r.height;
      canvas.width = cw;
      canvas.height = ch;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return true;
  };

  function draw(tSec) {
    if (!resize()) return;
    ctx.fillStyle = "#08090c";
    ctx.fillRect(0, 0, w, h);

    // Subtle sweeping volumetric diagonal silver light folds (Unkey Hero / Closing aesthetic)
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(beamTilt);

    const drift1 = Math.sin(tSec * 0.28) * w * 0.045;
    const drift2 = Math.cos(tSec * 0.21) * w * 0.04;

    const beams = [
      { cx: -w * 0.16 + drift1, bw: w * 0.32, a: 0.44 * intensity },
      { cx: w * 0.09 + drift2, bw: w * 0.24, a: 0.34 * intensity },
      { cx: w * 0.30 - drift1 * 0.7, bw: w * 0.28, a: 0.28 * intensity },
    ];

    beams.forEach((b) => {
      const grad = ctx.createLinearGradient(b.cx - b.bw, 0, b.cx + b.bw, 0);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.32, `rgba(218,222,232,${(b.a * 0.48).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(248,250,255,${b.a.toFixed(3)})`);
      grad.addColorStop(0.68, `rgba(210,214,224,${(b.a * 0.44).toFixed(3)})`);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(b.cx - b.bw, -h * 1.4, b.bw * 2, h * 2.8);
    });
    ctx.restore();

    // Soft organic shadow crease for photographic depth
    const vig = ctx.createRadialGradient(w * 0.48, h * 0.42, w * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    vig.addColorStop(0, "rgba(255,255,255,0.03)");
    vig.addColorStop(0.68, "rgba(4,4,6,0.22)");
    vig.addColorStop(1, "rgba(4,4,6,0.72)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Signature Unkey photographic monochrome film-grain overlay
    if (grainPattern) {
      ctx.save();
      ctx.globalCompositeOperation = "overlay";
      const jitterX = prefersReducedMotion.matches ? 0 : Math.floor((tSec * 12) % 64);
      const jitterY = prefersReducedMotion.matches ? 0 : Math.floor((tSec * 9) % 64);
      ctx.translate(-jitterX, -jitterY);
      ctx.fillStyle = grainPattern;
      ctx.fillRect(jitterX, jitterY, w + 64, h + 64);
      ctx.restore();
    }
  }

  function loop(now) {
    if (!visible || prefersReducedMotion.matches) {
      rafId = null;
      return;
    }
    draw((now - t0) * 0.001);
    rafId = window.requestAnimationFrame(loop);
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible && !rafId) rafId = window.requestAnimationFrame(loop);
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);
  } else {
    draw(0);
  }

  draw(0);
  window.addEventListener("resize", () => draw((performance.now() - t0) * 0.001));
}

// ==========================================================================
// 11b. ArchCode RAG Original 4-Keyword Full-Bleed Hero Reel (Unkey Visual Grammar, 100% Original Content)
//      4 Signature Architectural & Code-Regulation Keywords -> 4 Distinct Visual Languages:
//        01 剥离净页 — Diagonal Optical Peeling Blade + Blueprint Watermark Shatter & Table Row Split
//        02 多跳召回 — Concentric Polar Chapter Atlas + Whitelist Sector Lock + 2-Hop Citation Arcs
//        03 脉络记忆 — Orthogonal CAD Context Bus + Staggered Directed Engineering Reasoning Tree
//        04 回源锚定 — Scanned Regulation Elevation + Gliding 1.45x Optical Loupe + Vernier X/Y Calipers
// ==========================================================================
function initUnkeyHeroReel() {
  const canvas = document.getElementById("hero-reel-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const sceneBtns = Array.from(document.querySelectorAll(".uk-reel-btn[data-hero-scene]"));
  const pauseBtn = document.getElementById("uk-hero-pause-btn");

  const SCENE_COUNT = 4;
  const SCENE_MS = 5200;
  const FADE_MS = 380;

  // Subtle darkroom film-grain tile (unifying stock without obscuring drafting lines)
  const grainTile = document.createElement("canvas");
  grainTile.width = 256;
  grainTile.height = 256;
  (() => {
    const g = grainTile.getContext("2d");
    if (!g) return;
    const img = g.createImageData(256, 256);
    const d = img.data;
    let s = 88217;
    const r = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.floor(r() * 255);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 26;
    }
    g.putImageData(img, 0, 0);
  })();
  const patGrain = ctx.createPattern(grainTile, "repeat");

  let w = 1280;
  let h = 760;
  let visible = true;
  let paused = prefersReducedMotion.matches;
  let elapsedMs = 0;
  let lastNow = performance.now();
  let rafId = null;
  let activeSceneUi = -1;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutQuart = (t) => 1 - Math.pow(1 - clamp01(t), 4);
  const easeInOutCubic = (t) => {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const cw = Math.round(r.width * dpr);
    const ch = Math.round(r.height * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      w = r.width;
      h = r.height;
      canvas.width = cw;
      canvas.height = ch;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return true;
  };

  function updateUiForScene(idx) {
    if (idx === activeSceneUi) return;
    activeSceneUi = idx;
    sceneBtns.forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.getAttribute("data-hero-scene")) === idx);
    });
  }

  // =========================================================================
  // SCENE 0: 剥离净页 (DE-WATERMARK · 99.24%)
  // Full-screen scanned building-code table sheet swept by a 1px diagonal optical blade:
  // Right of blade = slanted scan watermarks + fused jammed decimals;
  // Left of blade  = crystal-clear 1px orthogonal table rows + cobalt QC Pass seals!
  // =========================================================================
  function renderScenePeel(p, tSec, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;

    // Blade sweeps smoothly left -> right across entire viewport
    const sweep = easeInOutCubic(clamp01((p - 0.06) / 0.78));
    const bladeTopX = lerp(-w * 0.08, w * 1.14, sweep);
    const tiltDx = -h * 0.30; // razor-sharp architectural diagonal cut

    // Table geometry positioned cleanly in upper-middle safe zone (clears top controls & bottom H1!)
    const tx = w * 0.14;
    const ty = h * 0.18;
    const tw = w * 0.72;
    const th = h * 0.34;
    const colXs = [tx, tx + tw * 0.30, tx + tw * 0.56, tx + tw * 0.80, tx + tw];
    const rowYs = [ty, ty + th * 0.19, ty + th * 0.44, ty + th * 0.69, ty + th];

    // --- LAYER A (RIGHT OF BLADE): Dirty Scanned Blueprint + Diagonal Watermarks + Fused Rows ---
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bladeTopX, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h);
    ctx.lineTo(bladeTopX + tiltDx, h);
    ctx.closePath();
    ctx.clip();

    // Subtle dirty scan-paper haze
    const scanHaze = ctx.createRadialGradient(w * 0.52, h * 0.36, 40, w * 0.52, h * 0.36, w * 0.6);
    scanHaze.addColorStop(0, "rgba(140,145,158,0.16)");
    scanHaze.addColorStop(1, "rgba(4,4,6,0)");
    ctx.fillStyle = scanHaze;
    ctx.fillRect(0, 0, w, h);

    // Broken / noisy dashed table outlines on uncleaned side
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 4]);
    colXs.forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, ty);
      ctx.lineTo(x, ty + th);
      ctx.stroke();
    });
    rowYs.forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(tx, y);
      ctx.lineTo(tx + tw, y);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Tangled / fused multi-row OCR numbers (uncleaned state)
    ctx.font = '400 13px "JetBrains Mono", monospace';
    ctx.fillStyle = "rgba(180,184,196,0.42)";
    ctx.fillText("GB 50016 · 表 5.1.2  [RAW SCAN · NOISE DETECTED]", tx + 14, ty + th * 0.12);
    ctx.font = '400 15px "JetBrains Mono", monospace';
    ctx.fillStyle = "rgba(205,210,222,0.52)";
    ctx.fillText("20 10 15 MM  /  1.25 0.70 1.00 H", colXs[1] + 18, ty + th * 0.56);
    ctx.fillText("FUSED_DECIMALS · STALLED", colXs[2] + 18, ty + th * 0.84);

    // Heavy slanted repeating "住建部扫描 · 水印干扰" watermark bands across the whole uncleaned region
    ctx.save();
    ctx.translate(w * 0.5, h * 0.42);
    ctx.rotate(-0.42);
    ctx.font = '500 18px "JetBrains Mono", "Noto Sans SC", sans-serif';
    ctx.fillStyle = "rgba(255,255,255,0.13)";
    for (let wy = -h * 0.8; wy <= h * 0.8; wy += 76) {
      for (let wx = -w * 0.8; wx <= w * 0.8; wx += 310) {
        ctx.fillText("住建部规范扫描件 · WATERMARK · 仅供查阅", wx + (wy % 152), wy);
      }
    }
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let wx = -w; wx <= w; wx += 44) {
      ctx.beginPath();
      ctx.moveTo(wx, -h);
      ctx.lineTo(wx, h);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore(); // end Dirty clip

    // --- LAYER B (LEFT OF BLADE): Crystal-Clear Purified Architectural Blueprint + Split Table ---
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(bladeTopX, 0);
    ctx.lineTo(bladeTopX + tiltDx, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.clip();

    // Crisp pure-black void + subtle full-bleed architectural hairlines
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    colXs.forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h * 0.72);
      ctx.stroke();
    });

    // Razor-sharp purified 1px solid table grid
    ctx.strokeStyle = "rgba(255,255,255,0.34)";
    ctx.lineWidth = 1;
    ctx.strokeRect(tx, ty, tw, th);
    colXs.slice(1, -1).forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, ty);
      ctx.lineTo(x, ty + th);
      ctx.stroke();
    });
    rowYs.slice(1, -1).forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(tx, y);
      ctx.lineTo(tx + tw, y);
      ctx.stroke();
    });

    // Purified table header & cleanly split 3-row structural data
    ctx.font = '500 11.5px "JetBrains Mono", "Noto Sans SC", monospace';
    ctx.fillStyle = "#9194a1";
    ctx.fillText("构件类型 / ELEMENT", colXs[0] + 14, ty + th * 0.12);
    ctx.fillText("保护层 / COVER", colXs[1] + 14, ty + th * 0.12);
    ctx.fillText("耐火极限 / RATING", colXs[2] + 14, ty + th * 0.12);
    ctx.fillText("质检 / QC GATE", colXs[3] + 14, ty + th * 0.12);

    const cleanRows = [
      ["预应力钢筋混凝土楼板", "20 MM", "1.25 H", "PASS · 0.99"],
      ["现浇整体式楼板",       "10 MM", "0.70 H", "PASS · 0.99"],
      ["预制钢筋混凝土板",     "15 MM", "1.00 H", "PASS · 0.99"],
    ];
    cleanRows.forEach((rData, ri) => {
      const cy = (rowYs[ri + 1] + rowYs[ri + 2]) * 0.5 + 4;
      ctx.font = '400 13.5px "Inter", "Noto Sans SC", sans-serif';
      ctx.fillStyle = "#ffffff";
      ctx.fillText(rData[0], colXs[0] + 14, cy);

      ctx.font = '500 14px "JetBrains Mono", monospace';
      ctx.fillStyle = "#ffffff";
      ctx.fillText(rData[1], colXs[1] + 14, cy);
      ctx.fillStyle = ri === 0 ? "#E2FA2E" : "#ffffff";
      ctx.fillText(rData[2], colXs[2] + 14, cy);

      ctx.font = '400 11.5px "JetBrains Mono", monospace';
      ctx.fillStyle = "#2DF0E6";
      ctx.fillText(rData[3], colXs[3] + 14, cy);
    });

    // Electric-cobalt QC vertex seals at purified table corners
    ctx.fillStyle = "#345BFF";
    ctx.fillRect(Math.round(tx - 5), Math.round(ty - 5), 10, 10);
    ctx.fillRect(Math.round(colXs[3] - 5), Math.round(rowYs[1] - 5), 10, 10);
    ctx.restore(); // end Clean clip

    // --- THE DIAGONAL 1PX OPTICAL PEELING BLADE + SOFT VOLUMETRIC EDGE GLOW ---
    if (sweep > 0.01 && sweep < 0.99) {
      const bx0 = bladeTopX;
      const bx1 = bladeTopX + tiltDx;
      ctx.save();
      ctx.strokeStyle = "rgba(52, 91, 255, 0.35)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(bx0, 0);
      ctx.lineTo(bx1, h);
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(bx0, 0);
      ctx.lineTo(bx1, h);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // =========================================================================
  // SCENE 1: 多跳召回 (MULTI-HOP · 94.67%)
  // Full-screen concentric polar architectural chapter atlas:
  // Whitelisted chapters light up cleanly (0.0% out-of-scope leak);
  // Acid-lime primary hit (5.5.17) launches curved 2-Hop citation arcs across chapters!
  // =========================================================================
  function renderSceneCompass(p, tSec, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;

    const cx = w * 0.57;
    const cy = h * 0.46;
    const maxR = Math.min(w * 0.28, h * 0.29);
    const rings = [
      { r: maxR * 0.28, label: "R1 · 术语定性" },
      { r: maxR * 0.54, label: "R2 · 正文条文" },
      { r: maxR * 0.80, label: "R3 · 跨页附表" },
      { r: maxR * 1.04, label: "R4 · 附录口径" },
    ];

    // Subtle full-screen cross-axis hairlines through compass origin
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h * 0.82);
    ctx.stroke();

    // 12 radial chapter spokes + degree ticks
    for (let i = 0; i < 12; i += 1) {
      const ang = (i / 12) * Math.PI * 2;
      const inWhitelist = i >= 7 || i <= 2; // Active project whitelist arc
      ctx.strokeStyle = inWhitelist ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.04)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * (maxR * 0.14), cy + Math.sin(ang) * (maxR * 0.14));
      ctx.lineTo(cx + Math.cos(ang) * (maxR * 1.12), cy + Math.sin(ang) * (maxR * 1.12));
      ctx.stroke();
    }

    // Concentric rings (Bright white in Whitelist arc; dim dashed outside Whitelist!)
    rings.forEach((rg, ri) => {
      // Out-of-scope masked sector (bottom-left quadrant -> 0.0% LEAK)
      ctx.strokeStyle = "rgba(255,255,255,0.07)";
      ctx.setLineDash([3, 4]);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(cx, cy, rg.r, Math.PI * 0.42, Math.PI * 1.12);
      ctx.stroke();
      ctx.setLineDash([]);

      // Active whitelisted chapter sector
      ctx.strokeStyle = ri === 1 ? "rgba(255,255,255,0.34)" : "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, rg.r, -Math.PI * 0.88, Math.PI * 0.42);
      ctx.stroke();

      ctx.font = '400 10px "JetBrains Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = "rgba(255,255,255,0.38)";
      ctx.fillText(rg.label, cx + 8, cy - rg.r - 5);
    });

    // Expanding query sonar pulse from center
    const pulseR = easeOutQuart(clamp01(p * 1.4)) * maxR * 1.06;
    const pulseA = (1 - clamp01(p * 1.25)) * 0.45;
    if (pulseA > 0.02) {
      ctx.strokeStyle = `rgba(255,255,255,${pulseA.toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR, -Math.PI * 0.88, Math.PI * 0.42);
      ctx.stroke();
    }

    // Key Regulation Nodes positioned cleanly on the polar rings
    const polarPt = (ringR, deg) => {
      const a = (deg * Math.PI) / 180;
      return { x: cx + Math.cos(a) * ringR, y: cy + Math.sin(a) * ringR };
    };

    const hitPrimary = polarPt(rings[1].r, -34);  // 5.5.17 (Primary Acid-Lime Lock!)
    const hitHop1A   = polarPt(rings[0].r, -135); // 2.1.11 (Term Definition)
    const hitHop1B   = polarPt(rings[2].r, 18);   // 表 5.5.29 注 3 (Table Footnote)
    const hitHop2    = polarPt(rings[3].r, -20);  // 附录 A.0.1 (Appendix Calc — safely below header!)

    const pHit1 = easeOutQuart(clamp01((p - 0.14) / 0.25));
    const pHop1 = easeOutQuart(clamp01((p - 0.36) / 0.28));
    const pHop2 = easeOutQuart(clamp01((p - 0.60) / 0.28));

    // Helper: draw progressive curved citation arc between two nodes
    const drawCitationArc = (from, to, bend, prog, strokeStyle) => {
      if (prog <= 0.01) return;
      const mx = (from.x + to.x) * 0.5 + bend.x;
      const my = (from.y + to.y) * 0.5 + bend.y;
      const steps = 28;
      const maxS = Math.max(1, Math.round(steps * prog));
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      for (let i = 1; i <= maxS; i += 1) {
        const t = (i / steps) * prog;
        const mt = 1 - t;
        ctx.lineTo(mt * mt * from.x + 2 * mt * t * mx + t * t * to.x, mt * mt * from.y + 2 * mt * t * my + t * t * to.y);
      }
      ctx.stroke();
    };

    // Origin -> Primary Hit ray
    if (pHit1 > 0.01) {
      ctx.strokeStyle = "rgba(255,255,255,0.68)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(lerp(cx, hitPrimary.x, pHit1), lerp(cy, hitPrimary.y, pHit1));
      ctx.stroke();
    }

    // 2-Hop Curved Citation Leaps from Primary Hit across Chapters!
    drawCitationArc(hitPrimary, hitHop1A, { x: -16, y: -42 }, pHop1, "rgba(255,255,255,0.82)");
    drawCitationArc(hitPrimary, hitHop1B, { x: 46, y: 12 }, pHop1, "rgba(226,250,46,0.82)");
    drawCitationArc(hitHop1B, hitHop2, { x: 56, y: -48 }, pHop2, "rgba(52,91,255,0.88)");

    // Center Origin Dot
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();

    // Primary Acid-Lime Square Lock (#E2FA2E)
    if (pHit1 > 0.45) {
      const sc = clamp01((pHit1 - 0.45) / 0.55);
      ctx.fillStyle = "#E2FA2E";
      ctx.fillRect(hitPrimary.x - 7, hitPrimary.y - 7, 14, 14);
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillStyle = `rgba(255,255,255,${sc.toFixed(2)})`;
      ctx.fillText("5.5.17  [0.97]", hitPrimary.x + 14, hitPrimary.y + 4);
    }

    // Hop-1 Nodes
    if (pHop1 > 0.55) {
      const sc = clamp01((pHop1 - 0.55) / 0.45);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(hitHop1A.x - 5, hitHop1A.y - 5, 10, 10);
      ctx.fillStyle = "#345BFF";
      ctx.fillRect(hitHop1B.x - 6, hitHop1B.y - 6, 12, 12);

      ctx.font = '400 11.5px "JetBrains Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = `rgba(255,255,255,${sc.toFixed(2)})`;
      ctx.textAlign = "right";
      ctx.fillText("2.1.11 术语 [0.91]", hitHop1A.x - 12, hitHop1A.y + 4);
      ctx.textAlign = "left";
      ctx.fillText("表 5.5.29 注3 [0.94]", hitHop1B.x + 14, hitHop1B.y + 4);
    }

    // Hop-2 Outer Appendix Node
    if (pHop2 > 0.55) {
      const sc = clamp01((pHop2 - 0.55) / 0.45);
      ctx.fillStyle = "#2DF0E6";
      ctx.fillRect(hitHop2.x - 5, hitHop2.y - 5, 10, 10);
      ctx.font = '400 11.5px "JetBrains Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = `rgba(255,255,255,${sc.toFixed(2)})`;
      ctx.fillText("附录 A.0.1 [0.90]", hitHop2.x + 12, hitHop2.y + 4);
    }

    // Left-side architectural telemetry panel (clean CAD text block)
    const lx = w * 0.08;
    const ly = h * 0.24;
    ctx.font = '400 11.5px "JetBrains Mono", monospace';
    ctx.fillStyle = "#ffffff";
    ctx.fillText("KEYWORD 02 // 多跳召回 · MULTI-HOP ATLAS", lx, ly);
    ctx.fillStyle = "#787b87";
    ctx.fillText("ACTIVE WHITELIST : CH.02 · CH.05 · APP.A", lx, ly + 22);
    ctx.fillText("OUT-OF-SCOPE LEAK: 0.0%", lx, ly + 40);
    ctx.fillStyle = "#E2FA2E";
    ctx.fillText("RECALL@10        : 94.67%", lx, ly + 58);

    ctx.restore();
  }

  // =========================================================================
  // SCENE 2: 脉络记忆 (MEMORY TREE · DAG)
  // Full-screen Orthogonal CAD Blueprint Reasoning Topology:
  // Left explicit Project Context Modules -> 90-deg traces -> Central Cobalt Memory Bus
  // -> Staggered Directed Engineering Reasoning Tree branching into parallel derivations!
  // =========================================================================
  function renderSceneMemoryCad(p, tSec, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;

    // Subtle CAD drafting grid in background
    ctx.strokeStyle = "rgba(255,255,255,0.035)";
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h * 0.78);
      ctx.stroke();
    }
    for (let y = step; y < h * 0.78; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const pBus   = easeOutQuart(clamp01(p / 0.32));
    const pTrunk = easeOutQuart(clamp01((p - 0.24) / 0.28));
    const pForkA = easeOutQuart(clamp01((p - 0.48) / 0.26));
    const pForkB = easeOutQuart(clamp01((p - 0.62) / 0.28));

    // Helper: Crisp 0px CAD Drafting Node Card
    const drawCadNode = (x, y, nw, nh, tag, title, { active = true, accent = null } = {}) => {
      ctx.fillStyle = active ? "rgba(14,15,20,0.92)" : "rgba(10,11,15,0.55)";
      ctx.fillRect(x, y, nw, nh);
      ctx.strokeStyle = active ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, nw, nh);
      if (accent) {
        ctx.fillStyle = accent;
        ctx.fillRect(x, y, nw, 2.5);
      }
      ctx.font = '400 10px "JetBrains Mono", monospace';
      ctx.fillStyle = active ? "#787b87" : "#444752";
      ctx.fillText(tag, x + 12, y + 15);
      ctx.font = '400 12.5px "Inter", "Noto Sans SC", sans-serif';
      ctx.fillStyle = active ? "#ffffff" : "#555866";
      ctx.fillText(title, x + 12, y + 33);
    };

    // Helper: 90-degree Orthogonal Manhattan Trace with animated progress
    const drawOrthoTrace = (pts, prog, strokeStyle) => {
      if (prog <= 0.01) return;
      let total = 0;
      const lens = [];
      for (let i = 0; i < pts.length - 1; i += 1) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        lens.push(l);
        total += l;
      }
      let rem = total * clamp01(prog);
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 0; i < lens.length && rem > 0; i += 1) {
        const l = lens[i];
        const f = Math.min(1, rem / Math.max(1, l));
        ctx.lineTo(lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f));
        rem -= l;
      }
      ctx.stroke();
    };

    // Left: 4 Explicit Project Context Modules (compact vertical cadence clearing bottom H1)
    const modX = w * 0.08;
    const modW = Math.min(194, w * 0.18);
    const modH = 42;
    const busX = w * 0.33;
    const busY = h * 0.34;

    const mods = [
      { y: h * 0.175,              tag: "CTX 01 · LINKED", title: "地块条件 · 54m 住宅", linked: true },
      { y: h * 0.175 + 50,         tag: "CTX 02 · LINKED", title: "GB 50016 防火规范", linked: true },
      { y: h * 0.175 + 100,        tag: "CTX 03 · LINKED", title: "地方规划技术规定",   linked: true },
      { y: h * 0.175 + 150,        tag: "CTX 04 · MUTED",  title: "旧版地库纪要(未接入)", linked: false },
    ];

    mods.forEach((m, idx) => {
      drawCadNode(modX, m.y, modW, modH, m.tag, m.title, { active: m.linked });
      if (m.linked) {
        const midX = lerp(modX + modW, busX, 0.52);
        drawOrthoTrace(
          [[modX + modW, m.y + modH * 0.5], [midX, m.y + modH * 0.5], [midX, busY], [busX, busY]],
          clamp01((pBus - idx * 0.1) / 0.75),
          "rgba(255,255,255,0.58)"
        );
      }
    });

    // Central Explicit Memory Pack Bus (Electric Cobalt Square Seal)
    ctx.fillStyle = "#345BFF";
    ctx.fillRect(busX - 8, busY - 8, 16, 16);
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillStyle = "#abaebb";
    ctx.fillText("MEMORY BUS", busX - 30, busY - 15);

    // Trunk Node: Q1 Classification
    const n1X = w * 0.43;
    const n1Y = busY - 27;
    const nW = Math.min(210, w * 0.18);
    const nH = 54;
    drawOrthoTrace([[busX + 8, busY], [n1X, busY]], pTrunk, "rgba(255,255,255,0.85)");
    if (pTrunk > 0.35) {
      drawCadNode(n1X, n1Y, nW, nH, "Q1 · 5.1.1", "二类高层住宅定性", { active: true, accent: "#2DF0E6" });
    }

    // Branch A (Upper): Dead-End Corridor Limit
    const n2AX = w * 0.69;
    const n2AY = h * 0.20;
    const forkX = lerp(n1X + nW, n2AX, 0.42);
    drawOrthoTrace(
      [[n1X + nW, busY], [forkX, busY], [forkX, n2AY + nH * 0.5], [n2AX, n2AY + nH * 0.5]],
      pForkA,
      "rgba(255,255,255,0.72)"
    );
    if (pForkA > 0.45) {
      drawCadNode(n2AX, n2AY, nW, nH, "Q2A · 表 5.5.29", "袋形走道基准 ≤ 20m", { active: true, accent: "#ffffff" });
    }

    // Branch B (Lower, Staggered): Full Sprinkler Relaxation (+25% -> 25m)
    const n2BX = w * 0.69;
    const n2BY = h * 0.42;
    drawOrthoTrace(
      [[n1X + nW, busY], [forkX, busY], [forkX, n2BY + nH * 0.5], [n2BX, n2BY + nH * 0.5]],
      pForkB,
      "rgba(226,250,46,0.85)"
    );
    if (pForkB > 0.45) {
      drawCadNode(n2BX, n2BY, nW, nH, "Q2B · 注 3 · +25%", "全楼自喷放宽至 25m", { active: true, accent: "#E2FA2E" });
    }

    ctx.restore();
  }

  // =========================================================================
  // SCENE 3: 回源锚定 (GROUNDED · 100%)
  // Full-screen monochrome scanned building-code elevation with X/Y vernier ruler ticks
  // + gliding 1.45x Optical Magnifier Loupe that hard-locks onto 表 5.5.29 -> 注 3
  // with Acid-Lime verbatim highlight and live coordinate calipers!
  // =========================================================================
  function renderSceneLoupe(p, tSec, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;

    // Top & Right Edge Precision Vernier Ruler Ticks (0.00 .. 1.00)
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.fillStyle = "rgba(255,255,255,0.34)";
    ctx.font = '400 9.5px "JetBrains Mono", monospace';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 20; i += 1) {
      const rx = (i / 20) * w;
      const major = i % 5 === 0;
      ctx.beginPath();
      ctx.moveTo(rx, 54);
      ctx.lineTo(rx, 54 + (major ? 10 : 5));
      ctx.stroke();
      if (major && i > 0 && i < 20) {
        ctx.fillText((i / 20).toFixed(2), rx + 4, 72);
      }
    }
    for (let j = 0; j <= 12; j += 1) {
      const ry = 60 + (j / 12) * (h * 0.68);
      const major = j % 3 === 0;
      ctx.beginPath();
      ctx.moveTo(w - 6, ry);
      ctx.lineTo(w - 6 - (major ? 10 : 5), ry);
      ctx.stroke();
    }

    // Background scanned specification page layout (centered upper-right drafting sheet)
    const px = w * 0.16;
    const py = h * 0.15;
    const pw = w * 0.68;
    const ph = h * 0.50;

    // Helper: draw the authentic GB 50016 P.118 specification sheet at any scale (for background & 1.45x loupe!)
    const drawSpecSheet = (isLoupe) => {
      ctx.strokeStyle = isLoupe ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.14)";
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, pw, ph);

      // Header bar
      ctx.font = '500 12px "JetBrains Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = isLoupe ? "#ffffff" : "rgba(255,255,255,0.36)";
      ctx.fillText("GB 50016-2014（2018年版） · 第 5.5 节 安全疏散 · 原书 P.118", px + 18, py + 28);

      // Horizontal table structure
      const r0 = py + 44;
      const r1 = py + 84;
      const r2 = py + 132;
      const r3 = py + 180;
      [r0, r1, r2, r3].forEach((ry) => {
        ctx.strokeStyle = isLoupe ? "rgba(255,255,255,0.34)" : "rgba(255,255,255,0.12)";
        ctx.beginPath();
        ctx.moveTo(px + 18, ry);
        ctx.lineTo(px + pw - 18, ry);
        ctx.stroke();
      });

      ctx.font = '400 13px "Inter", "Noto Sans SC", sans-serif';
      ctx.fillStyle = isLoupe ? "#d6d9e4" : "rgba(255,255,255,0.28)";
      ctx.fillText("表 5.5.29  住宅建筑直通疏散走道的户门至最近安全出口的直线距离（m）", px + 24, r0 + 25);

      ctx.fillStyle = isLoupe ? "#ffffff" : "rgba(255,255,255,0.34)";
      ctx.fillText("高层住宅（一、二级耐火等级） · 位于袋形走道两侧或尽端", px + 24, r1 + 30);

      // Highlighted target limit 1: 不应大于 20m
      const limX = px + pw * 0.72;
      if (isLoupe) {
        ctx.fillStyle = "#E2FA2E";
        ctx.fillRect(limX - 8, r1 + 12, 118, 26);
        ctx.fillStyle = "#040406";
        ctx.font = '600 14px "JetBrains Mono", "Noto Sans SC", monospace';
        ctx.fillText("不应大于 20m", limX, r1 + 30);
      } else {
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.font = '500 14px "JetBrains Mono", "Noto Sans SC", monospace';
        ctx.fillText("不应大于 20m", limX, r1 + 30);
      }

      // Footnote target 2: 注 3 增加 25%
      ctx.font = '400 13px "Inter", "Noto Sans SC", sans-serif';
      ctx.fillStyle = isLoupe ? "#e5e7f0" : "rgba(255,255,255,0.28)";
      ctx.fillText("注 3：建筑物内全部设置自动喷水灭火系统时，其安全疏散距离", px + 24, r2 + 30);
      const n3X = px + pw * 0.64;
      if (isLoupe) {
        ctx.fillStyle = "#E2FA2E";
        ctx.fillRect(n3X - 8, r2 + 12, 166, 26);
        ctx.fillStyle = "#040406";
        ctx.font = '600 14px "JetBrains Mono", "Noto Sans SC", monospace';
        ctx.fillText("可按本表增加 25%", n3X, r2 + 30);
      } else {
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.font = '500 14px "JetBrains Mono", "Noto Sans SC", monospace';
        ctx.fillText("可按本表增加 25%", n3X, r2 + 30);
      }
    };

    // Draw muted 1.0x base specification page
    drawSpecSheet(false);

    // Gliding Optical Loupe Target Coordinates (Target 1: 20m -> Target 2: 注 3 +25%)
    const t1X = px + pw * 0.76;
    const t1Y = py + 109;
    const t2X = px + pw * 0.72;
    const t2Y = py + 157;

    const uMove1 = easeInOutCubic(clamp01(p / 0.30));
    const uJump  = easeInOutCubic(clamp01((p - 0.52) / 0.24));
    const lx = lerp(lerp(px + pw * 0.34, t1X, uMove1), t2X, uJump);
    const ly = lerp(lerp(py + 68, t1Y, uMove1), t2Y, uJump);

    // Full-screen orthogonal vernier laser hairlines snapped to loupe center
    ctx.strokeStyle = "rgba(255,255,255,0.52)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lx, 54);
    ctx.lineTo(lx, h * 0.78);
    ctx.moveTo(0, ly);
    ctx.lineTo(w, ly);
    ctx.stroke();

    // 1.38x Magnified Optical Loupe Window (clean single-row aperture so adjacent highlights never bleed in!)
    const lw = Math.min(340, w * 0.30);
    const lh = 72;
    const bx = lx - lw * 0.5;
    const by = ly - lh * 0.5;
    const zoom = 1.38;

    ctx.save();
    ctx.beginPath();
    ctx.rect(bx, by, lw, lh);
    ctx.clip();

    ctx.fillStyle = "#08090d";
    ctx.fillRect(bx, by, lw, lh);

    // Zoomed 1.38x interior rendering centered exactly on (lx, ly)!
    ctx.translate(lx, ly);
    ctx.scale(zoom, zoom);
    ctx.translate(-lx, -ly);
    drawSpecSheet(true);
    ctx.restore();

    // Loupe Frame + Electric-Cobalt Corner Brackets + Live Vernier Readout
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx, by, lw, lh);

    ctx.fillStyle = "#345BFF";
    ctx.fillRect(Math.round(bx - 5), Math.round(by - 5), 10, 10);
    ctx.fillRect(Math.round(bx + lw - 5), Math.round(by + lh - 5), 10, 10);

    ctx.font = '400 11px "JetBrains Mono", monospace';
    ctx.fillStyle = "#ffffff";
    const coordStr =
      uJump > 0.5
        ? `LOCKED // P.118 · 注 3 · X:${(lx / w).toFixed(3)} Y:${(ly / h).toFixed(3)} · 100% VERBATIM`
        : `LOCKED // P.118 · 表 5.5.29 · X:${(lx / w).toFixed(3)} Y:${(ly / h).toFixed(3)} · 100% VERBATIM`;
    ctx.fillText(coordStr, bx, by - 10);

    ctx.restore();
  }

  const RENDERERS = [renderScenePeel, renderSceneCompass, renderSceneMemoryCad, renderSceneLoupe];

  function drawFrame(totalMs) {
    if (!resize()) return;
    ctx.fillStyle = "#040406";
    ctx.fillRect(0, 0, w, h);

    const cycleMs = SCENE_MS * SCENE_COUNT;
    const tMod = ((totalMs % cycleMs) + cycleMs) % cycleMs;
    const sceneIdx = Math.floor(tMod / SCENE_MS);
    const localMs = tMod - sceneIdx * SCENE_MS;
    const localP = clamp01(localMs / SCENE_MS);
    const tSec = totalMs * 0.001;

    updateUiForScene(sceneIdx);

    if (localMs > SCENE_MS - FADE_MS) {
      const fadeU = clamp01((localMs - (SCENE_MS - FADE_MS)) / FADE_MS);
      const nextIdx = (sceneIdx + 1) % SCENE_COUNT;
      RENDERERS[sceneIdx](localP, tSec, 1 - fadeU);
      RENDERERS[nextIdx](0.02, tSec, fadeU);
    } else {
      RENDERERS[sceneIdx](localP, tSec, 1);
    }

    // Subtle darkroom film grain unifying all 4 original architectural scenes
    if (patGrain) {
      ctx.save();
      ctx.globalCompositeOperation = "overlay";
      const fStep = paused ? 0 : Math.floor(tSec * 10);
      const gx = (fStep * 29) % 256;
      const gy = (fStep * 17) % 256;
      ctx.translate(-gx, -gy);
      ctx.fillStyle = patGrain;
      ctx.fillRect(gx, gy, w + 256, h + 256);
      ctx.restore();
    }
  }

  function tick(now) {
    const dt = Math.min(64, now - lastNow);
    lastNow = now;
    if (visible && !paused) {
      elapsedMs += dt;
    }
    drawFrame(elapsedMs);
    if (visible && !paused) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function ensureRunning() {
    if (!rafId && visible && !paused) {
      lastNow = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  }

  sceneBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-hero-scene")) || 0;
      elapsedMs = idx * SCENE_MS + 650;
      drawFrame(elapsedMs);
      ensureRunning();
    });
  });

  if (pauseBtn) {
    const syncPauseBtn = () => {
      pauseBtn.textContent = paused ? "▶" : "❚❚";
      pauseBtn.setAttribute("aria-label", paused ? "播放首屏背景动画" : "暂停首屏背景动画");
    };
    syncPauseBtn();
    pauseBtn.addEventListener("click", () => {
      paused = !paused;
      syncPauseBtn();
      if (!paused) {
        ensureRunning();
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    });
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible && !paused) {
          ensureRunning();
        } else if (!visible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.04 }
    );
    io.observe(canvas);
  }

  window.addEventListener("resize", () => drawFrame(elapsedMs));

  elapsedMs = 1700;
  drawFrame(elapsedMs);
  ensureRunning();

  canvas.__seekHeroScene = (idx, progress = 0.62) => {
    const safeIdx = Math.max(0, Math.min(SCENE_COUNT - 1, Number(idx) || 0));
    elapsedMs = safeIdx * SCENE_MS + Math.max(0, Math.min(0.86, Number(progress) || 0.62)) * SCENE_MS;
    drawFrame(elapsedMs);
  };
}

const UK_SOLUTION_STEPS = [
  {
    kicker: "01 · INGEST · 99.24% ACCURACY",
    title: "各类型规范文件清洗",
    sub: "多轮表格复读与建筑规范质检闸门",
    desc: "兼容扫描国标、混排位图表格 PDF 与 DOCX：无损剥离斜向水印、三源目录锚定切分，初扫异常自动放大复读直至通过质检。",
    href: "#ingest",
  },
  {
    kicker: "02 · CORE TARGET · Recall@10 → 95%",
    title: "多路召回 + JEV 判断 + 重扩",
    sub: "将建筑规范查询召回率推向 95% 实用线",
    desc: "围绕真实建筑与城乡规划规范重构多路召回与星群重排通路，打破通用 RAG 79% 天花板，确保跨页附表、表底注与前置术语零遗漏。",
    href: "#retrieval",
  },
  {
    kicker: "03 · MEMORY · EDITABLE DAG TREE",
    title: "项目记忆库与图形化问答",
    sub: "显式连线上下文 · 可选 BYOK LLM 底座",
    desc: "告别线性聊天框，将地块条件与规范库显式接入有向记忆树；按推导脉络分叉追问，并支持自由切换大模型底座或离线降级。",
    href: "#memory",
  },
  {
    kicker: "04 · VERIFY · 100% GROUNDED",
    title: "原文精确对照与原页高亮",
    sub: "入库建坐标，结果一键钉回原书扫描页",
    desc: "文档入库阶段即绑定每条正文与附表的精确页面坐标；问答命中后自动高亮原 PDF 扫描截图，大幅降低最后一步人工核查成本。",
    href: "#trust",
  },
];

function initUnkeySolutionTabs() {
  const tabs = Array.from(document.querySelectorAll(".uk-mono-tab[data-orb-tab]"));
  const slots = Array.from(document.querySelectorAll(".orb-slot[data-orb-slot]"));
  const copyWrap = document.getElementById("uk-solution-copy");
  const elKicker = document.getElementById("uk-sol-kicker");
  const elTitle = document.getElementById("uk-sol-title");
  const elSub = document.getElementById("uk-sol-sub");
  const elDesc = document.getElementById("uk-sol-desc");
  const elLink = document.getElementById("uk-sol-link");
  if (!tabs.length || !slots.length) return;

  let currentIdx = -1;

  const updateCopy = (idxNum) => {
    if (idxNum === currentIdx) return;
    currentIdx = idxNum;
    const spec = UK_SOLUTION_STEPS[idxNum] || UK_SOLUTION_STEPS[1];
    if (elKicker) elKicker.textContent = spec.kicker;
    if (elTitle) elTitle.textContent = spec.title;
    if (elSub) elSub.textContent = spec.sub;
    if (elDesc) elDesc.textContent = spec.desc;
    if (elLink) elLink.setAttribute("href", spec.href);
    if (copyWrap && !prefersReducedMotion.matches) {
      copyWrap.classList.remove("uk-blur-swap");
      void copyWrap.offsetWidth;
      copyWrap.classList.add("uk-blur-swap");
    }
  };

  const syncTabsFromSlots = () => {
    const activeSlot = slots.find((s) => s.getAttribute("data-active") === "true");
    const activeIdx = activeSlot ? activeSlot.getAttribute("data-orb-slot") : "1";
    tabs.forEach((t) => {
      const match = t.getAttribute("data-orb-tab") === activeIdx;
      t.classList.toggle("is-active", match);
      t.setAttribute("aria-selected", String(match));
    });
    updateCopy(Number(activeIdx) || 0);
  };

  tabs.forEach((tab) => {
    const idx = tab.getAttribute("data-orb-tab");
    const triggerOrb = () => {
      const btn = document.querySelector(`.orb-btn[data-orb-select="${idx}"]`);
      if (btn) btn.click();
      syncTabsFromSlots();
    };
    tab.addEventListener("click", triggerOrb);
  });

  const mo = new MutationObserver(syncTabsFromSlots);
  slots.forEach((s) => mo.observe(s, { attributes: true, attributeFilter: ["data-active"] }));
  syncTabsFromSlots();
}

const UK_QA_CLAUSES = [
  {
    meta: "GB 50016 · P.38 · 建筑分类定性",
    code: "5.1.1",
    page: "P.38",
    explainHtml:
      "<strong>建筑分类定性。</strong>建筑高度 54m 落在「大于 27m 且不大于 54m」区间内，定性为二类高层住宅建筑，按高层住宅标准核定疏散距离。",
    quoteHtml:
      '5.1.1 <mark class="uk-lime-mark">建筑高度大于 27m，但不大于 54m 的住宅建筑为二类高层住宅建筑</mark>。',
  },
  {
    meta: "GB 50016 · P.118 · 袋形走道限值",
    code: "表 5.5.29",
    page: "P.118",
    explainHtml:
      "<strong>基准疏散距离上限。</strong>一、二级耐火等级高层住宅，位于袋形走道两侧或尽端的户门至最近安全出口直线距离，基准上限为 20m。",
    quoteHtml:
      '表 5.5.29 高层住宅建筑（一、二级耐火等级），位于袋形走道两侧或尽端时，<mark class="uk-lime-mark">不应大于 20m</mark>。',
  },
  {
    meta: "表 5.5.29 · P.118 · 自喷放宽 25%",
    code: "注 3",
    page: "P.118",
    explainHtml:
      "<strong>表底注释放宽口径。</strong>建筑物内全部设置自动喷水灭火系统时，可在 20m 基础上增加 25%，折算放宽至 25m。",
    quoteHtml:
      '注 3：建筑物内全部设置自动喷水灭火系统时，其安全疏散距离<mark class="uk-lime-mark">可按本表的规定增加 25%</mark>。',
  },
];

function initUnkeyQaBento() {
  const tabs = Array.from(document.querySelectorAll(".uk-mono-tab[data-uk-clause]"));
  const inspector = document.getElementById("uk-qa-inspector");
  const elMeta = document.getElementById("uk-qa-meta");
  const elCode = document.getElementById("uk-qa-code");
  const elExplain = document.getElementById("uk-qa-explain");
  const elPage = document.getElementById("uk-qa-page");
  const elQuote = document.getElementById("uk-qa-quote");
  if (!tabs.length || !inspector) return;

  const selectClause = (idx) => {
    const item = UK_QA_CLAUSES[idx] || UK_QA_CLAUSES[0];
    tabs.forEach((t) => {
      const active = Number(t.getAttribute("data-uk-clause")) === idx;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    if (elMeta) elMeta.textContent = item.meta;
    if (elCode) elCode.textContent = item.code;
    if (elExplain) elExplain.innerHTML = item.explainHtml;
    if (elPage) elPage.textContent = item.page;
    if (elQuote) elQuote.innerHTML = item.quoteHtml;
    if (!prefersReducedMotion.matches) {
      inspector.classList.remove("uk-blur-swap");
      void inspector.offsetWidth;
      inspector.classList.add("uk-blur-swap");
    }
  };

  tabs.forEach((t) => {
    t.addEventListener("click", () => selectClause(Number(t.getAttribute("data-uk-clause")) || 0));
  });
}

function initUnkeyScrollReveals() {
  const els = Array.from(document.querySelectorAll(".uk-reveal"));
  if (!els.length) return;

  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
  );

  els.forEach((el) => io.observe(el));
}

initUnkeyHeroReel();
initUnkeyBeamCanvas("closing-beam-canvas", { beamTilt: -0.44, intensity: 1.48 });
initUnkeySolutionTabs();
initUnkeyQaBento();
initUnkeyScrollReveals();
