/* ==========================================================================
   AJI SANJAYA S.kom — 2D Pixel RPG Island World Engine v2
   Features:
   - 8 Interactive Buildings + Guestbook Board + Pond Fishing Spot
   - 2 Interactive NPCs (Guru TIK/KKA & Teman XII Al-Biruni)
   - Day / Sunset / Night Dynamic Lighting Cycle
   - Customizable Character (Aji) & Companion Cat (Mochi)
   - Virtual Analog Joystick for Android / iPhone / Tablet
   - Persistent Progress & Achievements via localStorage
   ========================================================================== */

(function () {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const minimapCanvas = document.getElementById("minimapCanvas");
  const mmCtx = minimapCanvas.getContext("2d");

  const data = window.PORTFOLIO_DATA || {};
  const store = window.AjiStore;
  const audio = window.AjiAudio;
  const ui = window.AjiUI;
  const musicSettings = window.AjiMusicSettings || {};
  const ic = (name, size = 15) => (window.AjiIcons ? window.AjiIcons.svg(name, size) : "");

  // World Size (spacious expanded island — zero crowding!)
  const WORLD_W = 3000;
  const WORLD_H = 2100;
  const ISLAND = { x: 150, y: 130, w: 2700, h: 1840, r: 120 };

  // DOM References
  const titleScreen = document.getElementById("titleScreen");
  const playerNameInput = document.getElementById("playerNameInput");
  const startGameBtn = document.getElementById("startGameBtn");
  const openQuickFromTitleBtn = document.getElementById("openQuickFromTitleBtn");
  const titleTagline = document.getElementById("titleTagline");
  const titleDesktopNote = document.getElementById("titleDesktopNote");
  const hud = document.getElementById("hud");
  const hudPlayerName = document.getElementById("hudPlayerName");

  const statZones = document.getElementById("statZones");
  const statStars = document.getElementById("statStars");
  const statCats = document.getElementById("statCats");
  const xpBarFill = document.getElementById("xpBarFill");
  const hudLevel = document.getElementById("hudLevel");
  const interactBanner = document.getElementById("interactBanner");
  const interactBannerText = document.getElementById("interactBannerText");

  const miniDiscBtn = document.getElementById("miniDiscBtn");
  const miniDiscIcon = document.getElementById("miniDiscIcon");
  const miniTrackInfoBtn = document.getElementById("miniTrackInfoBtn");
  const miniTrackTitle = document.getElementById("miniTrackTitle");
  const miniPlayBtn = document.getElementById("miniPlayBtn");
  const miniNextBtn = document.getElementById("miniNextBtn");

  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const paletteBtn = document.getElementById("paletteBtn");
  const mapPreviewBtn = document.getElementById("mapPreviewBtn");
  const langToggleBtn = document.getElementById("langToggleBtn");
  const sfxToggleBtn = document.getElementById("sfxToggleBtn");
  const achBtn = document.getElementById("achBtn");
  const customizeBtn = document.getElementById("customizeBtn");
  const quickViewBtn = document.getElementById("quickViewBtn");
  const helpBtn = document.getElementById("helpBtn");
  const eteriousDockBtn = document.getElementById("eteriousDockBtn");
  const petCatDockBtn = document.getElementById("petCatDockBtn");
  const touchInteractBtn = document.getElementById("touchInteractBtn");

  const joyBase = document.getElementById("joyBase");
  const joyKnob = document.getElementById("joyKnob");

  // State
  let gameStarted = false;
  let walkTarget = null;
  let pendingTarget = null;
  let time = 0;
  let lastFrame = performance.now();
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let questCompleteShown = false;

  // Player (starts in grand central plaza)
  const player = {
    x: 1500,
    y: 1050,
    speed: 265,
    sprintMult: 1.55,
    facing: "down",
    walkPhase: 0,
    moving: false,
    radius: 16,
  };

  // Companion Cat (Mochi)
  const cat = {
    x: 1448,
    y: 1076,
    facing: "right",
    walkPhase: 0,
    moving: false,
    speech: "",
    speechTimer: 0,
    bounce: 0,
  };

  const cam = { x: player.x, y: player.y };
  const keys = new Set();
  const joyVec = { x: 0, y: 0, active: false, pointerId: null };

  // 12 Unique Spacious Landmarks across the expanded island
  const landmarks = [
    // Row 1 — North
    { id: "about", label: "ABOUT ME", prompt: "Baca About Me", x: 520, y: 400, w: 174, h: 120, doorX: 520, doorY: 484, color: "#e07a5f" },
    { id: "music", label: "JUKEBOX", prompt: "Musik & Lirik Penuh", x: 1500, y: 340, w: 158, h: 112, doorX: 1500, doorY: 422, color: "#ff8fab" },
    { id: "funfact", label: "FUN FACT", prompt: "Fun Fact & Kontak", x: 2480, y: 400, w: 192, h: 128, doorX: 2480, doorY: 488, color: "#52b788" },

    // Row 2 — Upper Mid (NEW UNIQUE PLACES!)
    { id: "journey", label: "CODING LAB", prompt: "Timeline Perjalanan Belajar", x: 960, y: 660, w: 176, h: 120, doorX: 960, doorY: 744, color: "#818cf8" },
    { id: "observatory", label: "OBSERVATORY", prompt: "Menara Bintang & Lencana", x: 2040, y: 660, w: 176, h: 122, doorX: 2040, doorY: 746, color: "#f59e0b" },

    // Row 3 — Center West & East
    { id: "classmates", label: "XII AL-BIRUNI", prompt: "Kelas & Teman-Teman", x: 460, y: 1050, w: 176, h: 118, doorX: 460, doorY: 1134, color: "#38bdf8" },
    { id: "gallery", label: "GALERI FOTO", prompt: "Lihat Galeri Foto", x: 2540, y: 1050, w: 176, h: 120, doorX: 2540, doorY: 1134, color: "#a78bfa" },

    // Row 4 — Lower Mid (NEW UNIQUE PLACES!)
    { id: "catpark", label: "CAT SANCTUARY", prompt: "Taman Kucing Mochi", x: 960, y: 1460, w: 176, h: 116, doorX: 960, doorY: 1542, color: "#fb7185" },
    { id: "coffee", label: "KEDAI KOPI", prompt: "Ruang Santai & Inspirasi", x: 2040, y: 1460, w: 172, h: 116, doorX: 2040, doorY: 1542, color: "#d97706" },

    // Row 5 — South (plus Mosque & Library!)
    { id: "cahaya", label: "CV. CAHAYA", prompt: "Proyek CV. Cahaya Abadi", x: 520, y: 1710, w: 192, h: 128, doorX: 520, doorY: 1796, color: "#3b82f6" },
    { id: "arcade", label: "ARCADE GAME", prompt: "Main Teka-Teki & Game", x: 1500, y: 1760, w: 186, h: 120, doorX: 1500, doorY: 1844, color: "#f59e0b" },
    { id: "smastic", label: "SMASTIC V2", prompt: "Proyek SMASTIC V2", x: 2480, y: 1710, w: 196, h: 134, doorX: 2480, doorY: 1802, color: "#72efdd" },

    // Extra Architectural Highlights (North-Center Flanks)
    { id: "mosque", label: "MUSHOLLA", prompt: "Ruang Refleksi & Doa", x: 1020, y: 310, w: 174, h: 126, doorX: 1020, doorY: 398, color: "#10b981" },
    { id: "library", label: "PERPUSTAKAAN", prompt: "Arsip & Kutipan", x: 1980, y: 310, w: 174, h: 122, doorX: 1980, doorY: 398, color: "#f59e0b" },
  ];

  // Guestbook notice board right at the grand central plaza!
  const board = { id: "guestbook", x: 1690, y: 980, label: "BUKU TAMU", prompt: "Baca / Tulis Komentar" };

  // Scenic pond + fishing spot
  const pond = { x: 1500, y: 1420, rx: 148, ry: 82 };
  const fishSpot = { id: "fishing", x: 1500, y: 1420, label: "MANCING", prompt: "Mancing Ikan untuk Mochi" };

  // 2 Special Featured NPCs
  const npcs = [
    {
      id: "npc_teacher",
      name: "Guru TIK",
      bubble: "Halo!",
      x: 1320,
      y: 940,
      homeX: 1320,
      color: "#0ea5e9",
      hair: "#1f2937",
      prompt: "Ngobrol: Guru TIK/KKA",
    },
    {
      id: "npc_friend",
      name: "Al-Biruni",
      bubble: "Yo!",
      x: 1690,
      y: 1140,
      homeX: 1690,
      color: "#10b981",
      hair: "#3b2314",
      prompt: "Ngobrol: Teman Kelas",
    },
  ];

  // 67 ETERIOUS Cohort NPCs placed cleanly in 4 spacious campus lawns (zero overlap!)
  const eteriousRaw = Array.isArray(window.ETERIOUS_MEMBERS) ? window.ETERIOUS_MEMBERS : [];
  const eteriousNpcs = [];
  const zoneSigns = [
    { x: 960, y: 265, text: "XII AL-JAHIZ · COWOK", color: "#3b82f6" },
    { x: 2040, y: 265, text: "XII AL-JAHIZ · CEWEK", color: "#ff8fab" },
    { x: 700, y: 1215, text: "XII AL-BIRUNI · COWOK", color: "#38bdf8" },
    { x: 2290, y: 1215, text: "XII AL-BIRUNI · CEWEK", color: "#a78bfa" },
  ];

  const groups = {
    jahizM: { list: eteriousRaw.filter((m) => m.cls === "XII Al-Jahiz" && m.gender === "M"), x0: 660, y0: 475, cols: 5, dx: 64, dy: 58 },
    jahizF: { list: eteriousRaw.filter((m) => m.cls === "XII Al-Jahiz" && m.gender === "F"), x0: 2020, y0: 475, cols: 5, dx: 64, dy: 56 },
    biruniM: { list: eteriousRaw.filter((m) => m.cls === "XII Al-Biruni" && m.gender === "M"), x0: 520, y0: 1265, cols: 5, dx: 82, dy: 62 },
    biruniF: { list: eteriousRaw.filter((m) => m.cls === "XII Al-Biruni" && m.gender === "F"), x0: 2140, y0: 1265, cols: 4, dx: 94, dy: 70 },
  };

  Object.values(groups).forEach((g) => {
    g.list.forEach((m, i) => {
      const col = i % g.cols;
      const row = Math.floor(i / g.cols);
      const jitterX = (row % 2 === 1 ? 10 : 0);
      const bx = g.x0 + col * g.dx + jitterX;
      const by = g.y0 + row * g.dy;
      eteriousNpcs.push({
        ...m,
        homeX: bx,
        homeY: by,
        x: bx,
        y: by,
        targetX: bx,
        targetY: by,
        waitTimer: 0.4 + Math.random() * 2.5,
        speed: 28 + Math.random() * 34,
        walkPhase: Math.random() * Math.PI * 2,
        moving: false,
        facing: "down",
        phase: (i * 0.73 + col * 1.1) % (Math.PI * 2),
        prompt: `Sapa ${m.name} (${m.cls})`,
      });
    });
  });

  function pickWanderPoint(npc) {
    for (let tries = 0; tries < 14; tries++) {
      const tx = ISLAND.x + 85 + Math.random() * (ISLAND.w - 170);
      const ty = ISLAND.y + 85 + Math.random() * (ISLAND.h - 170);
      // Avoid pond
      const ex = (tx - pond.x) / (pond.rx + 36);
      const ey = (ty - pond.y) / (pond.ry + 32);
      if (Math.hypot(ex, ey) < 1) continue;
      // Avoid building footprints
      let hit = false;
      for (const lm of landmarks) {
        if (Math.abs(tx - lm.x) < lm.w / 2 + 28 && Math.abs(ty - lm.y) < lm.h / 2 + 28) {
          hit = true;
          break;
        }
      }
      if (!hit) {
        npc.targetX = tx;
        npc.targetY = ty;
        return;
      }
    }
    npc.targetX = npc.homeX;
    npc.targetY = npc.homeY;
  }

  function scatterAllNpcs() {
    for (const et of eteriousNpcs) {
      pickWanderPoint(et);
      et.waitTimer = Math.random() * 0.9; // start dispersing quickly!
    }
  }

  // 6 Collectible Stars spread across the expanded island
  const stars = [
    { id: 1, x: 310, y: 740, label: "Star of Curiosity" },
    { id: 2, x: 1210, y: 660, label: "Code Spark" },
    { id: 3, x: 1790, y: 660, label: "Melody Star" },
    { id: 4, x: 2690, y: 760, label: "Memory Glow" },
    { id: 5, x: 1220, y: 1420, label: "Pond Reflection" },
    { id: 6, x: 1790, y: 1420, label: "Night Cat Star" },
  ];

  // Scenic Trees framing the spacious island
  const trees = [
    { x: 260, y: 260, type: "pine", s: 1.2 }, { x: 330, y: 310, type: "round", s: 1.0 },
    { x: 250, y: 620, type: "round", s: 1.1 }, { x: 245, y: 860, type: "pine", s: 1.15 },
    { x: 255, y: 1260, type: "pine", s: 1.2 }, { x: 270, y: 1560, type: "round", s: 1.1 },
    { x: 310, y: 1860, type: "pine", s: 1.05 }, { x: 860, y: 220, type: "pine", s: 1.1 },
    { x: 1230, y: 240, type: "round", s: 0.95 }, { x: 1770, y: 240, type: "round", s: 0.95 },
    { x: 2150, y: 220, type: "pine", s: 1.15 }, { x: 2720, y: 260, type: "pine", s: 1.2 },
    { x: 2660, y: 320, type: "round", s: 1.0 }, { x: 2750, y: 640, type: "round", s: 1.1 },
    { x: 2740, y: 920, type: "pine", s: 1.15 }, { x: 2740, y: 1320, type: "pine", s: 1.15 },
    { x: 2720, y: 1620, type: "round", s: 1.1 }, { x: 2680, y: 1860, type: "pine", s: 1.0 },
    { x: 860, y: 1880, type: "round", s: 1.05 }, { x: 1220, y: 1890, type: "pine", s: 1.0 },
    { x: 1780, y: 1890, type: "pine", s: 1.0 }, { x: 2160, y: 1880, type: "round", s: 1.05 },
    { x: 740, y: 880, type: "round", s: 0.9 }, { x: 2260, y: 880, type: "round", s: 0.9 },
  ];

  // Warm Lanterns along main roads & plazas
  const lanterns = [
    { x: 1330, y: 900 }, { x: 1670, y: 900 },
    { x: 1330, y: 1200 }, { x: 1670, y: 1200 },
    { x: 700, y: 500 }, { x: 2300, y: 500 },
    { x: 700, y: 1690 }, { x: 2300, y: 1690 },
    { x: 1380, y: 450 }, { x: 1620, y: 450 },
    { x: 1360, y: 1740 }, { x: 1640, y: 1740 },
    { x: 830, y: 1050 }, { x: 2170, y: 1050 },
  ];

  // Flowers
  const flowers = [];
  for (let i = 0; i < 82; i++) {
    const seed = i * 9301 + 49297;
    const fx = ISLAND.x + 70 + ((seed * 17) % (ISLAND.w - 140));
    const fy = ISLAND.y + 70 + ((seed * 31) % (ISLAND.h - 140));
    const colors = ["#ffd166", "#ff8fab", "#fff8ea", "#72efdd", "#a5b4fc"];
    flowers.push({ x: fx, y: fy, color: colors[i % colors.length], s: (i % 3) + 2 });
  }

  // Night Sky Stars (in ocean backdrop)
  const skyStars = Array.from({ length: 65 }, () => ({
    x: Math.random(),
    y: Math.random(),
    phase: Math.random() * Math.PI * 2,
    s: Math.random() > 0.7 ? 2.5 : 1.5,
  }));

  // Fireflies & water sparkles
  const fireflies = Array.from({ length: 30 }, (_, i) => ({
    x: ISLAND.x + 60 + Math.random() * (ISLAND.w - 120),
    y: ISLAND.y + 60 + Math.random() * (ISLAND.h - 120),
    phase: Math.random() * Math.PI * 2,
    speed: 0.5 + Math.random() * 0.7,
    ampX: 16 + Math.random() * 24,
    ampY: 12 + Math.random() * 20,
    color: i % 3 === 0 ? "#72efdd" : "#ffd166",
  }));

  const waterSparkles = Array.from({ length: 48 }, () => ({
    x: Math.random() * WORLD_W,
    y: Math.random() * WORLD_H,
    phase: Math.random() * Math.PI * 2,
    len: 10 + Math.random() * 14,
  }));

  const particles = [];
  const smokePuffs = [];
  const musicNotes = [];

  /* ===================== THEME (AUTO / DAY / SUNSET / NIGHT) ===================== */
  function getEffectiveTheme() {
    const mode = store.state.settings.themeMode || "auto";
    if (mode !== "auto") return mode;
    const h = new Date().getHours();
    if (h >= 6 && h < 16) return "day";
    if (h >= 16 && h < 19) return "sunset";
    return "night";
  }

  const THEME_PALETTES = {
    day: {
      seaTop: "#1b78a8", seaBot: "#12527a",
      grass: "#3b8c60", grassLight: "#4ea373",
      overlay: "rgba(255, 248, 220, 0.04)",
      lanternAlpha: 0.08, fireflyAlpha: 0.25, starAlpha: 0.0,
      btnIcon: "☀️",
    },
    sunset: {
      seaTop: "#40316e", seaBot: "#1e2752",
      grass: "#2f6e52", grassLight: "#3b7f5d",
      overlay: "rgba(255, 138, 92, 0.14)",
      lanternAlpha: 0.22, fireflyAlpha: 0.65, starAlpha: 0.35,
      btnIcon: "🌅",
    },
    night: {
      seaTop: "#101b36", seaBot: "#0a1226",
      grass: "#265c45", grassLight: "#2e6d52",
      overlay: "rgba(10, 18, 42, 0.16)",
      lanternAlpha: 0.34, fireflyAlpha: 1.0, starAlpha: 0.9,
      btnIcon: "🌙",
    },
  };

  function updateThemeBtn() {
    const mode = store.state.settings.themeMode || "auto";
    const eff = getEffectiveTheme();
    const iconMap = { day: "sun", sunset: "sunset", night: "moon" };
    themeToggleBtn.innerHTML =
      mode === "auto"
        ? `${ic("clock", 13)} <span>Auto</span>`
        : ic(iconMap[eff] || "moon", 14);
  }

  function cycleTheme() {
    const order = ["auto", "day", "sunset", "night"];
    const cur = store.state.settings.themeMode || "auto";
    const next = order[(order.indexOf(cur) + 1) % order.length];
    store.state.settings.themeMode = next;
    store.save();
    updateThemeBtn();
    audio.playBlip();
    const names = { auto: "Auto (jam lokal)", day: "Siang Cerah", sunset: "Sore Senja", night: "Malam Bintang" };
    ui.showToast(`🌤 Suasana: ${names[next]}`, "gold");
  }

  /* ===================== LANGUAGE (ID / EN UI CHROME) ===================== */
  function applyLang() {
    const lang = store.state.settings.lang || "id";
    langToggleBtn.textContent = lang === "id" ? "ID" : "EN";
    if (titleTagline) titleTagline.textContent = lang === "id" ? data.profile.taglineId : data.profile.taglineEn;
    if (titleDesktopNote) titleDesktopNote.textContent = lang === "id" ? data.profile.desktopNoteId : data.profile.desktopNoteEn;
    if (startGameBtn) startGameBtn.innerHTML = `${ic("play", 14)} ${lang === "id" ? "START GAME" : "PLAY NOW"}`;
    if (openQuickFromTitleBtn) openQuickFromTitleBtn.innerHTML = `${ic("file", 14)} ${lang === "id" ? "Mode Ringkas" : "Quick Read"}`;
    if (quickViewBtn) quickViewBtn.innerHTML = `${ic("file", 13)} <span>${lang === "id" ? "Ringkas" : "Summary"}</span>`;
    const mmHead = document.querySelector(".minimap-header");
    if (mmHead) mmHead.textContent = lang === "id" ? "PETA PULAU" : "ISLAND MAP";
  }

  /* ===================== HELPERS & STATS ===================== */
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function dist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); }

  function spawnBurst(x, y, color = "#ffd166", count = 14, glyph = null) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 120;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1,
        size: 3 + Math.random() * 4,
        color, glyph,
      });
    }
  }

  function updateHudStats() {
    if (hudPlayerName) hudPlayerName.textContent = store.getPlayerName().toUpperCase();
    const vCount = store.state.visitedZones.length;
    const sCount = store.state.collectedStars.length;
    statZones.textContent = `Zona ${vCount}/${landmarks.length}`;
    statStars.textContent = `Bintang ${sCount}/${stars.length}`;
    statCats.textContent = `Mochi ${store.state.catPets}`;

    const total = vCount * 12 + sCount * 10 + Math.min(store.state.catPets, 5) * 3 + store.state.achievements.length * 6;
    const maxTotal = landmarks.length * 12 + stars.length * 10 + 15 + (data.achievements || []).length * 6;
    const pct = Math.min(100, Math.round((total / maxTotal) * 100));
    xpBarFill.style.width = `${Math.max(8, pct)}%`;
    hudLevel.textContent = pct >= 100 ? "MAX ★" : `LV.${12 + Math.floor(pct / 20)}`;

    document.querySelectorAll(".warp-btn[data-warp]").forEach((btn) => {
      btn.classList.toggle("visited", store.state.visitedZones.includes(btn.dataset.warp));
    });

    if (vCount >= landmarks.length) store.unlockAchievement("explorer");
    if (sCount >= stars.length) store.unlockAchievement("star_hunter");
    if (store.state.catPets >= 5) store.unlockAchievement("cat_lover");

    if (vCount >= landmarks.length && sCount >= stars.length && !questCompleteShown) {
      questCompleteShown = true;
      audio.playFanfare();
      ui.showToast("🏆 QUEST COMPLETE! Semua zona & bintang ditemukan!", "emerald");
      spawnBurst(player.x, player.y - 20, "#ffd166", 24);
    }
  }

  store.onAchievement((meta) => {
    audio.playFanfare();
    ui.showToast(`🏆 Lencana Baru: ${meta.icon} ${meta.title}!`, "emerald");
    spawnBurst(player.x, player.y - 28, "#72efdd", 18, meta.icon);
  });

  function openZone(id) {
    const et = eteriousNpcs.find((n) => n.id === id);
    if (et) {
      ui.openEteriousNpc(et);
      return;
    }
    const lm = landmarks.find((l) => l.id === id);
    if (lm && !store.state.visitedZones.includes(lm.id)) {
      store.state.visitedZones.push(lm.id);
      store.save();
      ui.showToast(`✨ Zona baru: ${lm.label}!`, "emerald");
      updateHudStats();
    }
    ui.openModal(id);
  }

  function warpToNpc(npcId, openAfter = true) {
    const target = eteriousNpcs.find((n) => n.id === npcId);
    if (!target) return;
    audio.playWarp();
    spawnBurst(player.x, player.y, "#72efdd", 10);
    player.x = target.x;
    player.y = target.y + 34;
    player.facing = "up";
    cat.x = player.x - 36;
    cat.y = player.y + 10;
    walkTarget = null;
    pendingTarget = null;
    spawnBurst(player.x, player.y, "#ffd166", 12);
    if (openAfter) ui.openEteriousNpc(target);
  }

  function warpTo(targetId, openAfter = true) {
    audio.playWarp();
    spawnBurst(player.x, player.y, "#72efdd", 12);

    const lm = landmarks.find((l) => l.id === targetId);
    if (lm) {
      player.x = lm.doorX;
      player.y = lm.doorY + 28;
      player.facing = "up";
    } else if (targetId === "guestbook") {
      player.x = board.x;
      player.y = board.y + 42;
      player.facing = "up";
    } else if (targetId === "fishing") {
      player.x = pond.x;
      player.y = pond.y - 10;
      player.facing = "down";
    }

    cat.x = player.x - 42;
    cat.y = player.y + 10;
    walkTarget = null;
    pendingTarget = null;
    spawnBurst(player.x, player.y, "#ffd166", 12);
    if (openAfter) openZone(targetId);
  }

  function petTheCat() {
    store.state.catPets += 1;
    store.save();
    cat.bounce = 1;
    const phrases = ["Meow! ~", "Purrr... ♥", "Ngeong! Halo!", "Suka musik juga! ♫", "Elus lagi dong!", "Mochi senang! ✨"];
    cat.speech = phrases[(store.state.catPets - 1) % phrases.length];
    cat.speechTimer = 2.2;
    audio.playMeow();
    spawnBurst(cat.x, cat.y - 18, "#ff8fab", 8, "♥");
    if (store.state.catPets === 1) ui.showToast("🐱 Meow! Kamu mengelus Mochi!", "pink");
    updateHudStats();
  }

  // Hook UI actions back into World
  ui.setWorldHooks({
    onWarp: warpTo,
    onWarpToNpc: warpToNpc,
    onStatsChange: updateHudStats,
    onCatFeed: (fish) => {
      cat.speech = `Yum! ${fish.icon} ♥`;
      cat.speechTimer = 2.8;
      cat.bounce = 1;
      spawnBurst(cat.x, cat.y - 18, "#ff8fab", 10, "♥");
    },
    onCelebrate: () => {
      spawnBurst(player.x, player.y - 24, "#ffd166", 20, "★");
      spawnBurst(player.x, player.y - 24, "#72efdd", 14);
    },
    onThemeChange: (mode) => {
      store.state.settings.themeMode = mode;
      store.save();
      updateThemeBtn();
    },
    getThemeMode: () => store.state.settings.themeMode || "auto",
  });

  /* ===================== AUDIO HUD SYNC ===================== */
  audio.onChange((st) => {
    miniTrackTitle.textContent = (st.track && st.track.title) || "Cari Musik & Lirik";
    miniDiscIcon.innerHTML = ic("music", 14);
    miniDiscBtn.classList.toggle("spinning", st.isPlaying);
    miniPlayBtn.innerHTML = st.isPlaying ? ic("pause", 13) : ic("play", 13);
    sfxToggleBtn.innerHTML = st.sfxEnabled ? ic("volume", 14) : ic("mute", 14);
    sfxToggleBtn.classList.toggle("muted", !st.sfxEnabled);
    ui.syncAudioToJukebox(st);
  });

  miniDiscBtn.addEventListener("click", () => ui.openModal("music"));
  miniTrackInfoBtn.addEventListener("click", () => ui.openModal("music"));
  miniPlayBtn.addEventListener("click", () => audio.togglePlay());
  miniNextBtn.addEventListener("click", () => audio.next());
  themeToggleBtn.addEventListener("click", cycleTheme);
  if (paletteBtn) paletteBtn.addEventListener("click", () => ui.openModal("palette"));
  if (mapPreviewBtn) mapPreviewBtn.addEventListener("click", () => ui.openModal("map"));
  if (minimapCanvas) minimapCanvas.addEventListener("click", () => ui.openModal("map"));

  // Silent background visit & presence registration (displayed ONLY inside Buku Tamu!)
  store.registerVisit();
  setInterval(() => {
    if (!document.hidden) store.sendHeartbeat();
  }, 25000);
  langToggleBtn.addEventListener("click", () => {
    store.state.settings.lang = store.state.settings.lang === "id" ? "en" : "id";
    store.save();
    applyLang();
    audio.playBlip();
    ui.showToast(store.state.settings.lang === "id" ? "Bahasa UI: Indonesia" : "UI Language: English", "gold");
  });
  sfxToggleBtn.addEventListener("click", () => audio.toggleSfx());
  achBtn.addEventListener("click", () => ui.openModal("achievements"));
  customizeBtn.addEventListener("click", () => ui.openModal("customize"));
  quickViewBtn.addEventListener("click", () => ui.openModal("quick"));
  helpBtn.addEventListener("click", () => ui.openModal("help"));
  if (eteriousDockBtn) eteriousDockBtn.addEventListener("click", () => ui.openModal("eterious"));
  petCatDockBtn.addEventListener("click", () => {
    cat.x = player.x + 36;
    cat.y = player.y + 8;
    petTheCat();
  });

  document.querySelectorAll(".warp-btn[data-warp]").forEach((btn) => {
    btn.addEventListener("click", () => warpTo(btn.dataset.warp, true));
  });

  function startGame() {
    if (gameStarted) return;
    const typed = playerNameInput ? playerNameInput.value.trim() : "";
    const chosenName = typed ? store.setPlayerName(typed) : store.getPlayerName();
    gameStarted = true;
    audio.playStart();
    store.unlockAchievement("first_step");
    titleScreen.classList.add("fade-out");
    hud.classList.remove("hidden");
    setTimeout(() => titleScreen.classList.add("hidden"), 360);
    ui.showToast(`Halo ${chosenName}, selamat datang di Pulau Aji.`, "gold");
    scatterAllNpcs();
    ui.updateHudAvatar();
    updateHudStats();
    if (musicSettings.autoPlayOnStart) audio.playTrack(audio.currentIndex, true);
  }

  if (playerNameInput) {
    // Always blank on new visit/reopen — player name is NOT saved on device
    playerNameInput.value = "";
    playerNameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        startGame();
      }
    });
  }

  startGameBtn.addEventListener("click", startGame);
  openQuickFromTitleBtn.addEventListener("click", () => {
    startGame();
    ui.openModal("quick");
  });

  /* ===================== INTERACTION DETECTION ===================== */
  function getNearbyTarget() {
    for (const lm of landmarks) {
      if (dist(player.x, player.y, lm.doorX, lm.doorY) < 108) {
        return { kind: "zone", id: lm.id, text: lm.prompt };
      }
    }
    if (dist(player.x, player.y, board.x, board.y) < 76) {
      return { kind: "zone", id: board.id, text: board.prompt };
    }
    for (const npc of npcs) {
      if (dist(player.x, player.y, npc.x, npc.y) < 76) {
        return { kind: "npc", id: npc.id, text: npc.prompt };
      }
    }
    // Nearest ETERIOUS classmate NPC
    let bestEt = null;
    let bestEtDist = 62;
    for (const et of eteriousNpcs) {
      const d = dist(player.x, player.y, et.x, et.y);
      if (d < bestEtDist) {
        bestEtDist = d;
        bestEt = et;
      }
    }
    if (bestEt) {
      return { kind: "npc_et", id: bestEt.id, text: bestEt.prompt };
    }
    if (dist(player.x, player.y, pond.x, pond.y) < 72) {
      return { kind: "fish", id: "fishing", text: fishSpot.prompt };
    }
    if (dist(player.x, player.y, cat.x, cat.y) < 70) {
      return { kind: "cat", id: "cat", text: "Elus Mochi (Kucing)" };
    }
    return null;
  }

  function triggerInteract() {
    if (!gameStarted || ui.isModalOpen()) return;
    const near = getNearbyTarget();
    if (!near) return;
    if (near.kind === "cat") petTheCat();
    else openZone(near.id);
  }

  interactBanner.addEventListener("click", triggerInteract);
  touchInteractBtn.addEventListener("click", triggerInteract);

  /* ===================== KEYBOARD + VIRTUAL JOYSTICK ===================== */
  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if (!gameStarted) {
      const tag = e.target && e.target.tagName;
      if ((code === "Enter" || code === "Space") && tag !== "INPUT") { e.preventDefault(); startGame(); }
      return;
    }
    if (code === "Escape") {
      if (ui.isLightboxOpen()) { e.preventDefault(); ui.closeLightbox(); return; }
      if (ui.isModalOpen()) { e.preventDefault(); ui.closeModal(); return; }
    }
    if ((e.ctrlKey || e.metaKey) && code === "KeyK") {
      e.preventDefault();
      if (ui.getActiveModal() === "palette") ui.closeModal();
      else ui.openModal("palette");
      return;
    }
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (code === "KeyM") {
      e.preventDefault();
      if (ui.getActiveModal() === "music") ui.closeModal();
      else ui.openModal("music");
      return;
    }
    if (ui.isModalOpen()) return;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) e.preventDefault();
    keys.add(code);
    if (code === "KeyE" || code === "Enter" || code === "Space") triggerInteract();
  });

  window.addEventListener("keyup", (e) => keys.delete(e.code));

  // Smooth virtual analog joystick
  if (joyBase && joyKnob) {
    const maxR = 34;
    const handleMove = (clientX, clientY) => {
      const rect = joyBase.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const d = Math.hypot(dx, dy);
      if (d > maxR) {
        dx = (dx / d) * maxR;
        dy = (dy / d) * maxR;
      }
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      joyVec.x = dx / maxR;
      joyVec.y = dy / maxR;
      walkTarget = null;
      pendingTarget = null;
    };
    const endJoy = () => {
      joyVec.active = false;
      joyVec.pointerId = null;
      joyVec.x = 0;
      joyVec.y = 0;
      joyKnob.style.transform = "translate(0px, 0px)";
    };

    joyBase.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      joyVec.active = true;
      joyVec.pointerId = e.pointerId;
      joyBase.setPointerCapture(e.pointerId);
      handleMove(e.clientX, e.clientY);
    });
    joyBase.addEventListener("pointermove", (e) => {
      if (!joyVec.active || e.pointerId !== joyVec.pointerId) return;
      handleMove(e.clientX, e.clientY);
    });
    joyBase.addEventListener("pointerup", endJoy);
    joyBase.addEventListener("pointercancel", endJoy);
  }

  // Click / tap anywhere on world
  canvas.addEventListener("pointerdown", (e) => {
    if (!gameStarted || ui.isModalOpen()) return;
    const rect = canvas.getBoundingClientRect();
    const wx = e.clientX - rect.left + cam.x - viewW / 2;
    const wy = e.clientY - rect.top + cam.y - viewH / 2;

    if (dist(wx, wy, cat.x, cat.y) < 36) { petTheCat(); return; }
    if (dist(wx, wy, board.x, board.y) < 42) { openZone("guestbook"); return; }

    for (const npc of npcs) {
      if (dist(wx, wy, npc.x, npc.y) < 36) {
        if (dist(player.x, player.y, npc.x, npc.y) < 92) openZone(npc.id);
        else { walkTarget = { x: npc.x, y: npc.y + 32 }; pendingTarget = npc.id; }
        return;
      }
    }
    for (const et of eteriousNpcs) {
      if (dist(wx, wy, et.x, et.y) < 28) {
        if (dist(player.x, player.y, et.x, et.y) < 78) ui.openEteriousNpc(et);
        else { walkTarget = { x: et.x, y: et.y + 28 }; pendingTarget = et.id; }
        return;
      }
    }

    for (const lm of landmarks) {
      if (Math.abs(wx - lm.x) <= lm.w / 2 + 12 && Math.abs(wy - (lm.y - 10)) <= lm.h / 2 + 24) {
        if (dist(player.x, player.y, lm.doorX, lm.doorY) < 120) openZone(lm.id);
        else { walkTarget = { x: lm.doorX, y: lm.doorY + 20 }; pendingTarget = lm.id; }
        return;
      }
    }

    // Clicked pond bridge?
    if (Math.abs(wx - pond.x) < 48 && Math.abs(wy - pond.y) < 62) {
      if (dist(player.x, player.y, pond.x, pond.y) < 88) openZone("fishing");
      else { walkTarget = { x: pond.x, y: pond.y }; pendingTarget = "fishing"; }
      return;
    }

    pendingTarget = null;
    walkTarget = {
      x: clamp(wx, ISLAND.x + 28, ISLAND.x + ISLAND.w - 28),
      y: clamp(wy, ISLAND.y + 36, ISLAND.y + ISLAND.h - 28),
    };
    spawnBurst(walkTarget.x, walkTarget.y, "#fff8ea", 5);
  });

  /* ===================== COLLISIONS ===================== */
  function resolveCollisions(nx, ny) {
    let x = clamp(nx, ISLAND.x + 28, ISLAND.x + ISLAND.w - 28);
    let y = clamp(ny, ISLAND.y + 38, ISLAND.h + ISLAND.y - 28);

    for (const lm of landmarks) {
      const bx1 = lm.x - lm.w / 2 + 6;
      const bx2 = lm.x + lm.w / 2 - 6;
      const by1 = lm.y - lm.h / 2 + 10;
      const by2 = lm.y + lm.h / 2 - 22;
      if (x + player.radius > bx1 && x - player.radius < bx2 && y + 10 > by1 && y - 10 < by2) {
        const dxL = Math.abs(x + player.radius - bx1);
        const dxR = Math.abs(bx2 - (x - player.radius));
        const dyT = Math.abs(y + 10 - by1);
        const dyB = Math.abs(by2 - (y - 10));
        const m = Math.min(dxL, dxR, dyT, dyB);
        if (m === dxL) x = bx1 - player.radius;
        else if (m === dxR) x = bx2 + player.radius;
        else if (m === dyT) y = by1 - 10;
        else y = by2 + 10;
      }
    }

    // Pond oval collision except wooden bridge
    const onBridge = Math.abs(x - pond.x) < 28;
    if (!onBridge) {
      const ex = (x - pond.x) / (pond.rx + 12);
      const ey = (y - pond.y) / (pond.ry + 10);
      const mag = Math.hypot(ex, ey);
      if (mag < 1) {
        const s = 1 / (mag || 0.001);
        x = pond.x + ex * s * (pond.rx + 12);
        y = pond.y + ey * s * (pond.ry + 10);
      }
    }

    return { x, y };
  }

  /* ===================== UPDATE LOOP ===================== */
  function update(dt) {
    time += dt;

    // Gentle idle patrol for special NPCs
    npcs[0].x = npcs[0].homeX + Math.sin(time * 0.6) * 28;
    npcs[1].x = npcs[1].homeX + Math.cos(time * 0.5) * 24;

    // 67 ETERIOUS NPCs: neat formation on title screen, free-roaming once game starts!
    if (gameStarted) {
      for (const et of eteriousNpcs) {
        // Politely pause when player stands very close
        if (dist(player.x, player.y, et.x, et.y) < 58) {
          et.moving = false;
          continue;
        }
        if (et.waitTimer > 0) {
          et.waitTimer -= dt;
          et.moving = false;
          continue;
        }
        const dx = et.targetX - et.x;
        const dy = et.targetY - et.y;
        const d = Math.hypot(dx, dy);
        if (d < 8) {
          et.moving = false;
          et.waitTimer = 1.6 + Math.random() * 4.2;
          pickWanderPoint(et);
        } else {
          const step = et.speed * dt;
          const nx = et.x + (dx / d) * step;
          const ny = et.y + (dy / d) * step;
          // Bounce away gently from pond or island edge
          const ex = (nx - pond.x) / (pond.rx + 20);
          const ey = (ny - pond.y) / (pond.ry + 16);
          if (Math.hypot(ex, ey) < 1) {
            pickWanderPoint(et);
            continue;
          }
          et.x = clamp(nx, ISLAND.x + 42, ISLAND.x + ISLAND.w - 42);
          et.y = clamp(ny, ISLAND.y + 48, ISLAND.y + ISLAND.h - 42);
          et.moving = true;
          et.walkPhase += dt * 7.5;
          et.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
        }
      }
    } else {
      for (const et of eteriousNpcs) {
        et.x = et.homeX + Math.sin(time * 0.55 + et.phase) * 4;
        et.moving = false;
      }
    }

    if (!gameStarted) {
      cam.x += (1500 + Math.sin(time * 0.2) * 320 - cam.x) * Math.min(1, dt * 2);
      cam.y += (980 + Math.cos(time * 0.15) * 180 - cam.y) * Math.min(1, dt * 2);
      updateAmbient(dt);
      return;
    }

    let ix = joyVec.x;
    let iy = joyVec.y;
    if (!ui.isModalOpen()) {
      if (keys.has("KeyW") || keys.has("ArrowUp")) iy -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) iy += 1;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) ix -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) ix += 1;
    }

    if (Math.hypot(ix, iy) > 0.08) {
      walkTarget = null;
      pendingTarget = null;
    } else if (walkTarget && !ui.isModalOpen()) {
      const dx = walkTarget.x - player.x;
      const dy = walkTarget.y - player.y;
      const d = Math.hypot(dx, dy);
      if (d < 10) {
        walkTarget = null;
        if (pendingTarget) {
          const target = pendingTarget;
          pendingTarget = null;
          openZone(target);
        }
      } else {
        ix = dx / d;
        iy = dy / d;
      }
    }

    const mag = Math.hypot(ix, iy);
    const sprinting = keys.has("ShiftLeft") || keys.has("ShiftRight");
    if (mag > 0.08) {
      const clampedMag = Math.min(1, mag);
      const spd = player.speed * clampedMag * (sprinting ? player.sprintMult : 1);
      const res = resolveCollisions(
        player.x + (ix / mag) * spd * dt,
        player.y + (iy / mag) * spd * dt
      );
      player.x = res.x;
      player.y = res.y;
      player.moving = true;
      player.walkPhase += dt * (sprinting ? 14 : 9.5);
      if (Math.abs(ix) > Math.abs(iy)) player.facing = ix > 0 ? "right" : "left";
      else player.facing = iy > 0 ? "down" : "up";
    } else {
      player.moving = false;
    }

    // Companion Cat Follow
    const gx = player.x + (player.facing === "right" ? -42 : player.facing === "left" ? 42 : -36);
    const gy = player.y + (player.facing === "down" ? -16 : 22);
    const cdx = gx - cat.x;
    const cdy = gy - cat.y;
    const cd = Math.hypot(cdx, cdy);
    if (cd > 26) {
      const csp = Math.min(215, cd * 3.2);
      cat.x += (cdx / cd) * csp * dt;
      cat.y += (cdy / cd) * csp * dt;
      cat.moving = true;
      cat.walkPhase += dt * 11;
      cat.facing = cdx >= 0 ? "right" : "left";
    } else {
      cat.moving = false;
    }
    if (cat.speechTimer > 0) cat.speechTimer -= dt;
    if (cat.bounce > 0) cat.bounce = Math.max(0, cat.bounce - dt * 3.5);

    // Collect stars
    for (const s of stars) {
      if (store.state.collectedStars.includes(s.id)) continue;
      if (dist(player.x, player.y, s.x, s.y) < 38) {
        store.state.collectedStars.push(s.id);
        store.save();
        audio.playCoin();
        spawnBurst(s.x, s.y, "#ffd166", 16, "★");
        ui.showToast(`★ ${s.label} (${store.state.collectedStars.length}/${stars.length})`, "gold");
        updateHudStats();
      }
    }

    // Nearby prompt banner
    const near = getNearbyTarget();
    if (near && !ui.isModalOpen()) {
      interactBanner.classList.remove("hidden");
      interactBannerText.textContent = near.text;
    } else {
      interactBanner.classList.add("hidden");
    }

    // Smooth camera clamped cleanly inside world
    const dcx = clamp(player.x, Math.min(WORLD_W / 2, viewW / 2), Math.max(WORLD_W / 2, WORLD_W - viewW / 2));
    const dcy = clamp(player.y, Math.min(WORLD_H / 2, viewH / 2), Math.max(WORLD_H / 2, WORLD_H - viewH / 2));
    cam.x += (dcx - cam.x) * Math.min(1, dt * 6.5);
    cam.y += (dcy - cam.y) * Math.min(1, dt * 6.5);

    updateAmbient(dt);
    ui.tickVisualizer();
  }

  function updateAmbient(dt) {
    if (Math.random() < dt * 2.5) smokePuffs.push({ x: 466, y: 315, r: 7, life: 2.2, maxLife: 2.2 });
    for (let i = smokePuffs.length - 1; i >= 0; i--) {
      const p = smokePuffs[i];
      p.life -= dt; p.y -= 22 * dt; p.x += Math.sin(time * 2 + i) * 8 * dt; p.r += 4.5 * dt;
      if (p.life <= 0) smokePuffs.splice(i, 1);
    }

    const nRate = audio.isPlaying ? 3.8 : 0.9;
    if (Math.random() < dt * nRate) {
      musicNotes.push({
        x: 1500 + (Math.random() - 0.5) * 70, y: 330, vy: 28 + Math.random() * 16,
        life: 1.9, maxLife: 1.9, glyph: Math.random() > 0.5 ? "♪" : "♫",
        color: Math.random() > 0.5 ? "#7dd3fc" : "#fb7185",
      });
    }
    for (let i = musicNotes.length - 1; i >= 0; i--) {
      const n = musicNotes[i];
      n.life -= dt; n.y -= n.vy * dt; n.x += Math.sin(time * 3 + i) * 14 * dt;
      if (n.life <= 0) musicNotes.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 150 * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  /* ===================== DRAWING ===================== */
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

  function drawWorld() {
    const pal = THEME_PALETTES[getEffectiveTheme()];

    const sea = ctx.createLinearGradient(0, 0, 0, viewH);
    sea.addColorStop(0, pal.seaTop);
    sea.addColorStop(1, pal.seaBot);
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, viewW, viewH);

    // Night/sunset twinkling sky stars
    if (pal.starAlpha > 0) {
      for (const st of skyStars) {
        const a = pal.starAlpha * (0.4 + 0.6 * Math.sin(time * 2.5 + st.phase));
        ctx.fillStyle = `rgba(255, 248, 234, ${a.toFixed(3)})`;
        ctx.fillRect(st.x * viewW, st.y * viewH, st.s, st.s);
      }
    }

    ctx.save();
    ctx.translate(Math.round(viewW / 2 - cam.x), Math.round(viewH / 2 - cam.y));

    for (const w of waterSparkles) {
      const a = 0.16 + 0.18 * Math.sin(time * 2.1 + w.phase);
      ctx.fillStyle = `rgba(114, 239, 221, ${a.toFixed(3)})`;
      ctx.fillRect(w.x + Math.sin(time + w.phase) * 8, w.y, w.len, 3);
    }

    // Island foam & cliff
    const fp = 14 + Math.sin(time * 2.3) * 3;
    ctx.fillStyle = "rgba(180, 245, 238, 0.28)";
    rr(ctx, ISLAND.x - fp, ISLAND.y - fp, ISLAND.w + fp * 2, ISLAND.h + fp * 2, ISLAND.r + 14);
    ctx.fill();

    ctx.fillStyle = "#5c3d2e"; rr(ctx, ISLAND.x, ISLAND.y + 24, ISLAND.w, ISLAND.h, ISLAND.r); ctx.fill();
    ctx.fillStyle = "#7f5539"; rr(ctx, ISLAND.x, ISLAND.y + 12, ISLAND.w, ISLAND.h, ISLAND.r); ctx.fill();
    ctx.fillStyle = "#e9c46a"; rr(ctx, ISLAND.x, ISLAND.y, ISLAND.w, ISLAND.h, ISLAND.r); ctx.fill();
    ctx.fillStyle = pal.grass; rr(ctx, ISLAND.x + 18, ISLAND.y + 18, ISLAND.w - 36, ISLAND.h - 36, ISLAND.r - 14); ctx.fill();
    ctx.fillStyle = pal.grassLight; rr(ctx, ISLAND.x + 76, ISLAND.y + 76, ISLAND.w - 152, ISLAND.h - 152, 72); ctx.fill();

    // Grass pattern
    ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
    for (let gx = ISLAND.x + 80; gx < ISLAND.x + ISLAND.w - 80; gx += 64) {
      for (let gy = ISLAND.y + 80; gy < ISLAND.y + ISLAND.h - 80; gy += 64) {
        if (((gx + gy) / 64) % 2 === 0) ctx.fillRect(gx, gy, 32, 32);
      }
    }

    drawPaths();

    for (const f of flowers) {
      ctx.fillStyle = f.color; ctx.fillRect(f.x, f.y, f.s + 1, f.s + 1);
      ctx.fillStyle = "#fff8ea"; ctx.fillRect(f.x + 1, f.y + 1, 1.5, 1.5);
    }

    drawPond();

    // Grand Central Plaza with Animated Sparkling Fountain
    ctx.fillStyle = "#c9b294";
    ctx.beginPath(); ctx.arc(1500, 1050, 162, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e0cdb3";
    ctx.beginPath(); ctx.arc(1500, 1050, 146, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#a38764"; ctx.lineWidth = 4; ctx.stroke();

    // Inner plaza decorative ring
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(1500, 1050, 104, 0, Math.PI * 2); ctx.stroke();

    // Central Stone Fountain
    ctx.fillStyle = "#64748b";
    ctx.beginPath(); ctx.arc(1500, 1050, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath(); ctx.arc(1500, 1050, 36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7dd3fc";
    const rip = (Math.sin(time * 3.8) + 1) * 0.5;
    ctx.beginPath(); ctx.arc(1500, 1050, 14 + rip * 18, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,255,255,${(0.65 - rip * 0.45).toFixed(2)})`; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath(); ctx.arc(1500, 1050, 11, 0, Math.PI * 2); ctx.fill();
    // Sparkling water jets
    ctx.fillStyle = "rgba(224, 242, 254, 0.9)";
    ctx.beginPath(); ctx.arc(1500, 1040 - Math.sin(time * 6) * 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1490 - rip * 5, 1044 + rip * 4, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1510 + rip * 5, 1044 + rip * 4, 2.5, 0, Math.PI * 2); ctx.fill();

    if (walkTarget) {
      const r = 10 + Math.sin(time * 9) * 3;
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(walkTarget.x, walkTarget.y, r * 1.3, r * 0.75, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Depth-sorted entities
    const list = [];
    trees.forEach((t) => list.push({ y: t.y, draw: () => drawTree(t) }));
    lanterns.forEach((l) => list.push({ y: l.y, draw: () => drawLantern(l) }));
    landmarks.forEach((lm) => list.push({ y: lm.y + lm.h / 2 - 20, draw: () => drawLandmark(lm) }));
    list.push({ y: board.y, draw: drawGuestbookBoard });
    stars.forEach((s) => { if (!store.state.collectedStars.includes(s.id)) list.push({ y: s.y, draw: () => drawStarItem(s) }); });
    npcs.forEach((n) => list.push({ y: n.y, draw: () => drawNpc(n) }));
    eteriousNpcs.forEach((et) => list.push({ y: et.y, draw: () => drawEteriousNpc(et) }));
    list.push({ y: cat.y, draw: drawCat });
    list.push({ y: player.y, draw: drawPlayer });

    list.sort((a, b) => a.y - b.y);
    list.forEach((i) => i.draw());

    // Cohort lawn banners visible during title screen formation
    if (!gameStarted) {
      for (const zs of zoneSigns) {
        drawFloatingBadge(zs.x, zs.y, zs.text, zs.color);
      }
    }

    // Fishing badge on bridge
    drawFloatingBadge(pond.x, pond.y - 34, "MANCING", "#38bdf8");

    // Smoke & Music Notes
    for (const p of smokePuffs) {
      ctx.fillStyle = `rgba(241, 245, 249, ${((p.life / p.maxLife) * 0.45).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    for (const n of musicNotes) {
      ctx.globalAlpha = Math.max(0, n.life / n.maxLife);
      ctx.fillStyle = n.color;
      ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(n.glyph, n.x, n.y);
      ctx.globalAlpha = 1;
    }

    // Fireflies
    for (const f of fireflies) {
      const fx = f.x + Math.sin(time * f.speed + f.phase) * f.ampX;
      const fy = f.y + Math.cos(time * f.speed * 0.8 + f.phase) * f.ampY;
      const pulse = pal.fireflyAlpha * (0.4 + 0.6 * Math.sin(time * 3.5 + f.phase));
      ctx.fillStyle = f.color === "#72efdd"
        ? `rgba(114, 239, 221, ${(pulse * 0.28).toFixed(3)})`
        : `rgba(255, 209, 102, ${(pulse * 0.28).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(fx, fy, 10, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = f.color; ctx.fillRect(fx - 1.5, fy - 1.5, 3, 3);
      ctx.globalAlpha = 1;
    }

    // Particles
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      if (p.glyph) {
        ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(p.glyph, p.x, p.y);
      } else {
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    }

    // Cat speech bubble
    if (cat.speechTimer > 0) {
      ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
      const tw = ctx.measureText(cat.speech).width + 18;
      ctx.fillStyle = "#fff8ea"; rr(ctx, cat.x - tw / 2, cat.y - 54, tw, 24, 9); ctx.fill();
      ctx.strokeStyle = "#18203a"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#18203a"; ctx.textAlign = "center";
      ctx.fillText(cat.speech, cat.x, cat.y - 38);
    }

    // Lantern glow pools
    ctx.globalCompositeOperation = "lighter";
    for (const l of lanterns) {
      const g = ctx.createRadialGradient(l.x, l.y - 18, 4, l.x, l.y - 18, 78);
      g.addColorStop(0, `rgba(255, 209, 102, ${pal.lanternAlpha})`);
      g.addColorStop(1, "rgba(255, 209, 102, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(l.x, l.y - 18, 78, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";

    // Atmospheric tint overlay
    ctx.fillStyle = pal.overlay;
    ctx.fillRect(cam.x - viewW, cam.y - viewH, viewW * 2, viewH * 2);

    ctx.restore();
    drawMinimap();
  }

  function drawFloatingBadge(x, y, text, borderColor) {
    const floatY = y + Math.sin(time * 2.8) * 3;
    ctx.font = 'bold 7.5px "Press Start 2P", monospace';
    const tw = ctx.measureText(text).width + 16;
    ctx.fillStyle = "rgba(18, 25, 48, 0.92)";
    rr(ctx, x - tw / 2, floatY, tw, 20, 7); ctx.fill();
    ctx.strokeStyle = borderColor; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff8ea"; ctx.textAlign = "center";
    ctx.fillText(text, x, floatY + 13);
  }

  function drawPaths() {
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const seg = (x1, y1, x2, y2) => {
      ctx.strokeStyle = "#9d7e5c"; ctx.lineWidth = 64; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = "#d9c2a3"; ctx.lineWidth = 50; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    };
    // Main horizontal avenues
    seg(520, 495, 2480, 495);
    seg(460, 1050, 2540, 1050);
    seg(520, 1810, 2480, 1810);
    // Main vertical boulevards
    seg(520, 495, 520, 1810);
    seg(2480, 495, 2480, 1810);
    seg(1500, 420, 1500, 1810);
    // Scenic diagonal/inner walkways to the 4 unique places
    seg(960, 745, 960, 1545);
    seg(2040, 745, 2040, 1545);
    seg(960, 745, 2040, 745);
    seg(960, 1545, 2040, 1545);
  }

  function drawPond() {
    ctx.fillStyle = "#e9c46a"; ctx.beginPath(); ctx.ellipse(pond.x, pond.y, pond.rx + 12, pond.ry + 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2667a8"; ctx.beginPath(); ctx.ellipse(pond.x, pond.y, pond.rx, pond.ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3a86c8"; ctx.beginPath(); ctx.ellipse(pond.x, pond.y - 4, pond.rx - 14, pond.ry - 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(pond.x - 82 + Math.sin(time * 2) * 8, pond.y - 16, 26, 3);
    ctx.fillRect(pond.x + 50 + Math.cos(time * 1.7) * 6, pond.y + 10, 22, 3);
    ctx.fillStyle = "#52b788";
    ctx.beginPath(); ctx.arc(pond.x - 66, pond.y + 20, 11, 0.3, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(pond.x + 70, pond.y - 18, 9, 0.9, Math.PI * 2 + 0.5); ctx.fill();
    // Wooden Bridge
    ctx.fillStyle = "#6c4829"; ctx.fillRect(pond.x - 28, pond.y - pond.ry - 10, 56, pond.ry * 2 + 20);
    ctx.fillStyle = "#a47148";
    for (let by = pond.y - pond.ry - 6; by < pond.y + pond.ry + 10; by += 12) ctx.fillRect(pond.x - 24, by, 48, 8);
    ctx.fillStyle = "#4f321b";
    ctx.fillRect(pond.x - 28, pond.y - pond.ry - 10, 5, pond.ry * 2 + 20);
    ctx.fillRect(pond.x + 23, pond.y - pond.ry - 10, 5, pond.ry * 2 + 20);
  }

  function drawGuestbookBoard() {
    ctx.save();
    ctx.translate(board.x, board.y);
    ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.beginPath(); ctx.ellipse(0, 16, 28, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6c4829"; ctx.fillRect(-18, -12, 6, 28); ctx.fillRect(12, -12, 6, 28);
    ctx.fillStyle = "#8d6346"; rr(ctx, -28, -42, 56, 36, 6); ctx.fill();
    ctx.strokeStyle = "#4f321b"; ctx.lineWidth = 3; ctx.stroke();
    // Sticky notes
    ctx.fillStyle = "#ffd166"; ctx.fillRect(-20, -34, 14, 12);
    ctx.fillStyle = "#ff8fab"; ctx.fillRect(-2, -32, 12, 12);
    ctx.fillStyle = "#72efdd"; ctx.fillRect(12, -34, 10, 11);
    ctx.fillStyle = "#fff8ea"; ctx.fillRect(-16, -18, 28, 8);
    drawFloatingBadge(0, -68, "BUKU TAMU", "#ffd166");
    ctx.restore();
  }

  function drawTree(t) {
    const sway = Math.sin(time * 1.8 + t.x * 0.03) * 2.2;
    ctx.save(); ctx.translate(t.x, t.y); ctx.scale(t.s, t.s);
    ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(0, 6, 26, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6c4829"; ctx.fillRect(-7, -22, 14, 28);
    if (t.type === "pine") {
      ctx.fillStyle = "#1b4332"; ctx.beginPath(); ctx.moveTo(sway * 0.6, -86); ctx.lineTo(-30, -34); ctx.lineTo(30, -34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#2d6a4f"; ctx.beginPath(); ctx.moveTo(sway, -104); ctx.lineTo(-24, -56); ctx.lineTo(24, -56); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#40916c"; ctx.beginPath(); ctx.moveTo(sway * 1.2, -118); ctx.lineTo(-16, -80); ctx.lineTo(16, -80); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = "#1b4332"; ctx.beginPath(); ctx.arc(sway * 0.5, -44, 29, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2d6a4f"; ctx.beginPath(); ctx.arc(sway - 12, -52, 21, 0, Math.PI * 2); ctx.arc(sway + 12, -50, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#52b788"; ctx.beginPath(); ctx.arc(sway - 6, -64, 15, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawLantern(l) {
    ctx.save(); ctx.translate(l.x, l.y);
    ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.beginPath(); ctx.ellipse(0, 3, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2c3554"; ctx.fillRect(-3, -34, 6, 36); ctx.fillRect(-8, -36, 16, 4);
    ctx.fillStyle = "#ffd166"; ctx.fillRect(-5, -31, 10, 10);
    ctx.fillStyle = "#fff8ea"; ctx.fillRect(-3, -29, 6, 6);
    ctx.restore();
  }

  function drawStarItem(s) {
    const bob = Math.sin(time * 4 + s.id) * 6;
    ctx.save(); ctx.translate(s.x, s.y + bob);
    ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(0, 18 - bob, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,209,102,0.35)"; ctx.beginPath(); ctx.arc(0, 0, 19 + Math.sin(time * 6) * 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd166"; ctx.strokeStyle = "#fff8ea"; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const r = i % 2 === 0 ? 12 : 5.5;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawLandmark(lm) {
    const isNear = dist(player.x, player.y, lm.doorX, lm.doorY) < 108;
    const isVisited = store.state.visitedZones.includes(lm.id);

    ctx.save(); ctx.translate(lm.x, lm.y);
    ctx.fillStyle = "rgba(0,0,0,0.28)"; rr(ctx, -lm.w / 2 - 4, -lm.h / 2 + 24, lm.w + 8, lm.h - 10, 14); ctx.fill();
    if (isNear) {
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4;
      rr(ctx, -lm.w / 2 - 10, -lm.h / 2 + 12, lm.w + 20, lm.h - 2, 16); ctx.stroke();
    }

    if (lm.id === "about") {
      ctx.fillStyle = "#f4e1c1"; ctx.fillRect(-70, -20, 140, 68);
      ctx.fillStyle = "#9e4736"; ctx.fillRect(-58, -86, 22, 34);
      ctx.fillStyle = "#e07a5f"; ctx.beginPath(); ctx.moveTo(0, -82); ctx.lineTo(-88, -14); ctx.lineTo(88, -14); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#7a2e1d"; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = "#6c4829"; ctx.fillRect(-16, 10, 32, 38);
      ctx.fillStyle = "#ffd166"; ctx.fillRect(-54, 4, 24, 22); ctx.fillRect(30, 4, 24, 22);
    } else if (lm.id === "funfact") {
      ctx.fillStyle = "#edf6f9"; ctx.fillRect(-82, -24, 164, 76);
      ctx.fillStyle = "#2d6a4f"; ctx.fillRect(-92, -42, 184, 22);
      ctx.fillStyle = "#40916c"; ctx.beginPath(); ctx.moveTo(-94, -40); ctx.lineTo(0, -86); ctx.lineTo(94, -40); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(0, -74, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1b4332"; rr(ctx, -20, 8, 40, 44, [20, 20, 0, 0]); ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.fillRect(-64, -2, 26, 24); ctx.fillRect(38, -2, 26, 24);
    } else if (lm.id === "classmates") {
      ctx.fillStyle = "#e0f2fe"; rr(ctx, -74, -22, 148, 70, 8); ctx.fill();
      ctx.fillStyle = "#0284c7"; ctx.fillRect(-80, -38, 160, 20);
      ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.moveTo(-82, -36); ctx.lineTo(0, -76); ctx.lineTo(82, -36); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.fillRect(-52, 2, 26, 22); ctx.fillRect(26, 2, 26, 22);
      ctx.fillStyle = "#075985"; ctx.fillRect(-16, 12, 32, 36);
    } else if (lm.id === "gallery") {
      ctx.fillStyle = "#f5f3ff"; rr(ctx, -74, -22, 148, 72, 8); ctx.fill();
      ctx.fillStyle = "#7c3aed"; ctx.fillRect(-80, -38, 160, 20);
      // Camera lens facade
      ctx.fillStyle = "#1e1b4b"; rr(ctx, -30, -8, 60, 38, 10); ctx.fill();
      ctx.fillStyle = "#a78bfa"; ctx.beginPath(); ctx.arc(0, 11, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(0, 11, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.fillRect(16, -2, 8, 6);
    } else if (lm.id === "music") {
      ctx.fillStyle = "#5c3d2e"; ctx.fillRect(-62, -26, 10, 68); ctx.fillRect(52, -26, 10, 68);
      ctx.fillStyle = "#8d6346"; rr(ctx, -70, 26, 140, 22, 6); ctx.fill();
      ctx.fillStyle = "#ff8fab"; ctx.beginPath(); ctx.moveTo(-78, -22); ctx.lineTo(0, -70); ctx.lineTo(78, -22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#1d243b"; rr(ctx, -32, -8, 64, 42, 8); ctx.fill();
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3; ctx.stroke();
      const beat = audio.isPlaying ? Math.sin(time * 14) * 2.5 : 0;
      ctx.fillStyle = "#72efdd";
      ctx.beginPath(); ctx.arc(-14, 14, 9 + beat * 0.4, 0, Math.PI * 2); ctx.arc(14, 14, 9 + beat * 0.4, 0, Math.PI * 2); ctx.fill();
    } else if (lm.id === "arcade") {
      ctx.fillStyle = "#2b1d42"; rr(ctx, -76, -26, 152, 76, 10); ctx.fill();
      ctx.fillStyle = "#f59e0b"; ctx.fillRect(-82, -40, 164, 18);
      // Glowing arcade screen sign
      ctx.fillStyle = "#111827"; ctx.fillRect(-52, -16, 104, 30);
      ctx.fillStyle = "#ff8fab"; ctx.fillRect(-38, -6, 12, 12);
      ctx.fillStyle = "#72efdd"; ctx.fillRect(-14, -10, 12, 18);
      ctx.fillStyle = "#ffd166"; ctx.fillRect(10, -4, 12, 12);
      ctx.fillStyle = "#52b788"; ctx.fillRect(30, -10, 12, 18);
      ctx.fillStyle = "#ffd166"; ctx.fillRect(-20, 22, 40, 28);
    } else if (lm.id === "cahaya") {
      ctx.fillStyle = "#1e2a4d"; rr(ctx, -78, -32, 156, 82, 8); ctx.fill();
      ctx.fillStyle = "#3b82f6"; ctx.fillRect(-84, -46, 168, 18);
      ctx.fillStyle = "#0b1224"; ctx.fillRect(-52, -20, 104, 34);
      ctx.fillStyle = "#52b788"; ctx.fillRect(-40, -2, 14, 12);
      ctx.fillStyle = "#72efdd"; ctx.fillRect(-20, -10, 14, 20);
      ctx.fillStyle = "#ffd166"; ctx.fillRect(0, -16, 14, 26);
      ctx.fillStyle = "#ff8fab"; ctx.fillRect(20, -6, 14, 16);
      ctx.fillStyle = "#72efdd"; ctx.fillRect(-22, 22, 44, 28);
    } else if (lm.id === "smastic") {
      ctx.fillStyle = "#263459"; rr(ctx, -82, -32, 164, 86, 8); ctx.fill();
      ctx.fillStyle = "#34487a"; ctx.fillRect(-38, -80, 76, 54);
      ctx.fillStyle = "#72efdd"; ctx.fillRect(-44, -84, 88, 10);
      ctx.fillStyle = "#ffd166"; ctx.fillRect(-3, -108, 6, 26);
      ctx.beginPath(); ctx.arc(0, -110, 6 + Math.sin(time * 5) * 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#72efdd"; rr(ctx, -24, 6, 48, 48, [24, 24, 0, 0]); ctx.fill();
      ctx.fillStyle = "#0e2b38"; rr(ctx, -16, 14, 32, 40, [16, 16, 0, 0]); ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.fillRect(-66, -12, 24, 16); ctx.fillRect(42, -12, 24, 16);
    } else if (lm.id === "journey") {
      // Coding Lab / Library
      ctx.fillStyle = "#1e293b"; rr(ctx, -78, -26, 156, 76, 10); ctx.fill();
      ctx.fillStyle = "#6366f1"; ctx.fillRect(-84, -40, 168, 18);
      ctx.fillStyle = "#0f172a"; ctx.fillRect(-52, -12, 104, 30);
      ctx.fillStyle = "#38bdf8"; ctx.fillRect(-42, -4, 38, 4); ctx.fillRect(-42, 6, 62, 4);
      ctx.fillStyle = "#34d399"; ctx.fillRect(-42, 14, 28, 4);
      ctx.fillStyle = "#cbd5e1"; ctx.fillRect(-18, 26, 36, 24);
    } else if (lm.id === "observatory") {
      // Star Observatory Dome
      ctx.fillStyle = "#334155"; rr(ctx, -64, -12, 128, 64, 10); ctx.fill();
      ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(0, -14, 58, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = "#fcd34d"; ctx.fillRect(-4, -84, 8, 20);
      ctx.beginPath(); ctx.arc(0, -86, 6 + Math.sin(time * 4) * 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#7dd3fc"; ctx.fillRect(-18, 14, 36, 38);
    } else if (lm.id === "catpark") {
      // Cozy Cat Sanctuary Pavilion
      ctx.fillStyle = "#fef3c7"; rr(ctx, -72, -20, 144, 68, 12); ctx.fill();
      ctx.fillStyle = "#fb7185"; ctx.beginPath(); ctx.moveTo(-80, -18); ctx.lineTo(0, -64); ctx.lineTo(80, -18); ctx.closePath(); ctx.fill();
      // Cat ears on roof!
      ctx.beginPath(); ctx.moveTo(-42, -46); ctx.lineTo(-32, -76); ctx.lineTo(-14, -52); ctx.fill();
      ctx.beginPath(); ctx.moveTo(42, -46); ctx.lineTo(32, -76); ctx.lineTo(14, -52); ctx.fill();
      ctx.fillStyle = "#7c2d12"; ctx.fillRect(-16, 12, 32, 36);
      ctx.fillStyle = "#fde68a"; ctx.fillRect(-52, 2, 24, 20); ctx.fillRect(28, 2, 24, 20);
    } else if (lm.id === "coffee") {
      // Cozy Coffee Corner
      ctx.fillStyle = "#78350f"; rr(ctx, -72, -22, 144, 70, 10); ctx.fill();
      ctx.fillStyle = "#d97706"; ctx.fillRect(-78, -36, 156, 16);
      // Striped awning
      ctx.fillStyle = "#fff8ea";
      for (let ax = -70; ax < 64; ax += 26) ctx.fillRect(ax, -24, 13, 12);
      ctx.fillStyle = "#fde68a"; ctx.fillRect(-54, 4, 30, 22); ctx.fillRect(24, 4, 30, 22);
      ctx.fillStyle = "#451a03"; ctx.fillRect(-15, 14, 30, 34);
    } else if (lm.id === "mosque") {
      // Serene Musholla / Mosque Architecture
      ctx.fillStyle = "#f1f5f9"; rr(ctx, -74, -18, 148, 68, 8); ctx.fill();
      ctx.fillStyle = "#e2e8f0"; ctx.fillRect(-78, -86, 20, 74);
      ctx.fillStyle = "#10b981"; ctx.beginPath(); ctx.moveTo(-68, -108); ctx.lineTo(-82, -84); ctx.lineTo(-54, -84); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#059669"; ctx.beginPath(); ctx.arc(4, -20, 44, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#34d399"; ctx.beginPath(); ctx.arc(-6, -34, 18, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#fcd34d"; ctx.fillRect(2, -78, 4, 16);
      ctx.beginPath(); ctx.arc(4, -82, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#064e3b"; rr(ctx, -14, 10, 36, 40, [18, 18, 0, 0]); ctx.fill();
      ctx.fillStyle = "#fde68a";
      rr(ctx, -50, 8, 22, 26, [11, 11, 0, 0]); ctx.fill();
      rr(ctx, 36, 8, 22, 26, [11, 11, 0, 0]); ctx.fill();
    } else if (lm.id === "library") {
      // Classic Brick & Skylight Library
      ctx.fillStyle = "#fef3c7"; rr(ctx, -76, -24, 152, 74, 8); ctx.fill();
      ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(-86, -20); ctx.lineTo(86, -20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#7dd3fc"; ctx.fillRect(-24, -46, 48, 16);
      ctx.fillStyle = "#fff8ea";
      ctx.fillRect(-62, -16, 10, 62); ctx.fillRect(-30, -16, 10, 62);
      ctx.fillRect(20, -16, 10, 62); ctx.fillRect(52, -16, 10, 62);
      ctx.fillStyle = "#78350f"; rr(ctx, -16, 12, 32, 38, [14, 14, 0, 0]); ctx.fill();
    }

    const labelText = isVisited ? `✓ ${lm.label}` : lm.label;
    drawFloatingBadge(0, -lm.h / 2 - 42, labelText, isVisited ? "#52b788" : isNear ? "#ffd166" : "#fff4d9");
    ctx.restore();
  }

  function drawNpc(npc) {
    const bob = Math.sin(time * 3.5 + npc.homeX) * 2;
    ctx.save(); ctx.translate(npc.x, npc.y);
    ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(0, 12, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, -bob);
    ctx.fillStyle = "#1e293b"; ctx.fillRect(-7, 2, 5, 10); ctx.fillRect(2, 2, 5, 10);
    ctx.fillStyle = npc.color; rr(ctx, -11, -15, 22, 19, 5); ctx.fill();
    ctx.fillStyle = "#f7c8a0"; rr(ctx, -10, -33, 20, 19, 6); ctx.fill();
    ctx.fillStyle = npc.hair; rr(ctx, -11, -37, 22, 10, [6, 6, 2, 2]); ctx.fill();
    ctx.fillStyle = "#1d243b"; ctx.fillRect(-5, -24, 2.5, 3); ctx.fillRect(2.5, -24, 2.5, 3);
    drawFloatingBadge(0, -59, npc.name, "#fff4d9");
    ctx.restore();
  }

  function drawEteriousNpc(m) {
    const dPlayer = dist(player.x, player.y, m.x, m.y);
    const isMet = store.state.metNpcs.includes(m.id);
    const bob = m.moving ? Math.abs(Math.sin(m.walkPhase)) * 3 : Math.sin(time * 2.8 + m.phase) * 1.2;
    const legSwing = m.moving ? Math.sin(m.walkPhase) * 3.5 : 0;
    ctx.save();
    ctx.translate(m.x, m.y);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.24)";
    ctx.beginPath(); ctx.ellipse(0, 11, 11, 5, 0, 0, Math.PI * 2); ctx.fill();

    // Subtle golden highlight ring when close
    if (dPlayer < 62) {
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, 10, 15, 7, 0, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.translate(0, -bob);
    // Animated legs
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-6, 1 + legSwing * 0.4, 4.5, 9);
    ctx.fillRect(1.5, 1 - legSwing * 0.4, 4.5, 9);
    // Outfit
    ctx.fillStyle = m.color || "#3b82f6";
    rr(ctx, -10, -14, 20, 17, 5); ctx.fill();

    if (m.gender === "F") {
      // Neat Hijab
      ctx.fillStyle = m.hijab || "#fbcfe8";
      rr(ctx, -11, -34, 22, 23, 8); ctx.fill();
      ctx.fillStyle = "#f7c8a0";
      rr(ctx, -7.5, -28, 15, 14, 5); ctx.fill();
    } else {
      // Boy Head & Hair
      ctx.fillStyle = "#f7c8a0";
      rr(ctx, -9, -30, 18, 17, 5); ctx.fill();
      ctx.fillStyle = m.hair || "#1f2937";
      rr(ctx, -10, -34, 20, 9, [6, 6, 2, 2]); ctx.fill();
    }

    // Eyes
    ctx.fillStyle = "#1d243b";
    ctx.fillRect(-4.5, -22, 2, 2.5);
    ctx.fillRect(2.5, -22, 2, 2.5);

    // Status dot (green if greeted, small gold dot otherwise)
    ctx.fillStyle = isMet ? "#52b788" : "#ffd166";
    ctx.beginPath(); ctx.arc(10, -34, 3, 0, Math.PI * 2); ctx.fill();

    // Name tag shown cleanly when near player (no screen clutter!)
    if (dPlayer < 165) {
      ctx.font = 'bold 9px "Plus Jakarta Sans", sans-serif';
      const tw = ctx.measureText(m.name).width + 12;
      ctx.fillStyle = isMet ? "rgba(27,67,50,0.9)" : "rgba(18,25,48,0.88)";
      rr(ctx, -tw / 2, -52, tw, 15, 5); ctx.fill();
      ctx.strokeStyle = isMet ? "#52b788" : "#ffd166"; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = "#fff8ea"; ctx.textAlign = "center";
      ctx.fillText(m.name, 0, -41);
    }

    ctx.restore();
  }

  function drawPlayer() {
    const app = store.state.appearance;
    const sprinting = keys.has("ShiftLeft") || keys.has("ShiftRight");
    const bob = player.moving ? Math.abs(Math.sin(player.walkPhase)) * 4.5 : Math.sin(time * 3) * 1.4;
    const legSwing = player.moving ? Math.sin(player.walkPhase) * 6 : 0;
    const armSwing = player.moving ? -Math.sin(player.walkPhase) * 5 : Math.sin(time * 2) * 1;
    const blinking = Math.sin(time * 0.9) > 0.97;

    ctx.save(); ctx.translate(player.x, player.y);
    // Soft ground halo + shadow
    if (player.moving) {
      ctx.strokeStyle = sprinting ? "rgba(56,189,248,0.55)" : "rgba(255,255,255,0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 14, 20 + Math.sin(time * 8) * 2, 9, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "rgba(0,0,0,0.34)"; ctx.beginPath(); ctx.ellipse(0, 14, 16, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, -bob);

    // Legs & sneakers
    ctx.fillStyle = "#0f172a";
    rr(ctx, -8.5, 2 + legSwing * 0.45, 6.5, 11, 2.5); ctx.fill();
    rr(ctx, 2, 2 - legSwing * 0.45, 6.5, 11, 2.5); ctx.fill();
    ctx.fillStyle = "#f8fafc";
    rr(ctx, -9.5, 10 + legSwing * 0.45, 8.5, 4.5, 2); ctx.fill();
    rr(ctx, 1, 10 - legSwing * 0.45, 8.5, 4.5, 2); ctx.fill();

    // Arms (animated swing)
    ctx.fillStyle = app.hoodieDark || "#2563eb";
    rr(ctx, -16, -13 + armSwing * 0.4, 5, 15, 2.5); ctx.fill();
    rr(ctx, 11, -13 - armSwing * 0.4, 5, 15, 2.5); ctx.fill();
    ctx.fillStyle = "#f7c8a0";
    ctx.beginPath(); ctx.arc(-13.5, 3 + armSwing * 0.4, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(13.5, 3 - armSwing * 0.4, 2.6, 0, Math.PI * 2); ctx.fill();

    // Layered Hoodie torso + drawstrings + pocket
    ctx.fillStyle = app.hoodieColor || "#3b82f6";
    rr(ctx, -12.5, -17, 25, 22, 6); ctx.fill();
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(-3.5, -16, 7, 18);
    // Hoodie drawstrings
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(-5.5, -16, 1.5, 8); ctx.fillRect(4, -16, 1.5, 8);
    // Subtle chest emblem
    ctx.fillStyle = "#fcd34d"; ctx.beginPath(); ctx.arc(7.5, -10, 2, 0, Math.PI * 2); ctx.fill();

    // Head with soft cheek blush
    ctx.fillStyle = "#f7c8a0"; rr(ctx, -11.5, -38, 23, 22, 7.5); ctx.fill();
    // Hair volume
    ctx.fillStyle = "#1e1b4b"; rr(ctx, -12.5, -42, 25, 12, [8, 8, 3, 3]); ctx.fill();
    ctx.fillStyle = "#312e81"; ctx.fillRect(-7, -40, 8, 3); // subtle hair sheen
    if (player.facing !== "down") ctx.fillRect(-11.5, -33, 23, 10);

    // Accessories
    if (app.accessory === "cap") {
      ctx.fillStyle = "#e07a5f"; rr(ctx, -13.5, -45, 27, 9.5, 4); ctx.fill();
      ctx.fillRect(2, -39, 16, 4);
    } else if (app.accessory === "headphone") {
      ctx.fillStyle = "#38bdf8";
      rr(ctx, -15, -32, 4.5, 12, 2); ctx.fill();
      rr(ctx, 10.5, -32, 4.5, 12, 2); ctx.fill();
      ctx.fillRect(-12, -44, 24, 4);
    } else if (app.accessory === "crown") {
      ctx.fillStyle = "#fcd34d";
      ctx.fillRect(-9.5, -48, 19, 6);
      ctx.fillRect(-9.5, -53, 4, 6); ctx.fillRect(-2, -54, 4, 7); ctx.fillRect(5.5, -53, 4, 6);
    }

    if (player.facing !== "up") {
      const lx = player.facing === "right" ? 2.2 : player.facing === "left" ? -2.2 : 0;
      // Soft blush cheeks
      ctx.fillStyle = "rgba(251,113,133,0.35)";
      ctx.beginPath(); ctx.ellipse(-7 + lx, -22, 2.5, 1.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(7 + lx, -22, 2.5, 1.5, 0, 0, Math.PI * 2); ctx.fill();

      // Blinking expressive eyes
      ctx.fillStyle = "#0f172a";
      if (blinking) {
        ctx.fillRect(-6.5 + lx, -25.5, 4, 1.5);
        ctx.fillRect(2.5 + lx, -25.5, 4, 1.5);
      } else {
        rr(ctx, -6.2 + lx, -28, 3.2, 4.6, 1.2); ctx.fill();
        rr(ctx, 3 + lx, -28, 3.2, 4.6, 1.2); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.fillRect(-5.6 + lx, -27.5, 1.3, 1.3);
        ctx.fillRect(3.6 + lx, -27.5, 1.3, 1.3);
      }

      if (app.accessory === "glasses") {
        ctx.strokeStyle = "#fcd34d"; ctx.lineWidth = 1.5;
        rr(ctx, -8.2 + lx, -29.2, 7.2, 6.6, 2); ctx.stroke();
        rr(ctx, 1 + lx, -29.2, 7.2, 6.6, 2); ctx.stroke();
      }
      ctx.fillStyle = "#c96a56"; rr(ctx, -2 + lx, -20.5, 4, 1.8, 1); ctx.fill();
    }

    const pLabel = store.getPlayerName().toUpperCase();
    ctx.font = 'bold 8.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = "center";
    const nameW = Math.max(52, ctx.measureText(pLabel).width + 16);
    ctx.fillStyle = "rgba(15,23,42,0.78)"; rr(ctx, -nameW / 2, -66, nameW, 16, 8); ctx.fill();
    ctx.strokeStyle = "rgba(125,211,252,0.65)"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = "#f8fafc"; ctx.fillText(pLabel, 0, -55);
    ctx.restore();
  }

  function drawCat() {
    const style = store.state.appearance.catStyle || "orange";
    const pal = {
      orange: { body: "#f4a261", belly: "#fff8ea", spot: null },
      black: { body: "#263248", belly: "#475569", spot: null },
      calico: { body: "#fff8ea", belly: "#fff8ea", spot: "#e76f51" },
      white: { body: "#f8fafc", belly: "#e2e8f0", spot: null },
    }[style] || { body: "#f4a261", belly: "#fff8ea", spot: null };

    const hop = cat.moving ? Math.abs(Math.sin(cat.walkPhase)) * 3.5 : 0;
    const by = Math.sin(cat.bounce * Math.PI) * 10;

    ctx.save(); ctx.translate(cat.x, cat.y);
    ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.beginPath(); ctx.ellipse(0, 8, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, -hop - by);
    if (cat.facing === "left") ctx.scale(-1, 1);

    ctx.strokeStyle = pal.body; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-10, -2); ctx.quadraticCurveTo(-18, -10 + Math.sin(time * 6) * 4, -14, -17); ctx.stroke();
    ctx.fillStyle = pal.body; rr(ctx, -11, -8, 22, 13, 6); ctx.fill();
    ctx.fillStyle = pal.belly; ctx.fillRect(-5, -2, 12, 6);
    if (pal.spot) { ctx.fillStyle = pal.spot; ctx.fillRect(-8, -7, 7, 6); }
    ctx.fillStyle = pal.body; rr(ctx, 2, -20, 15, 13, 5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(4, -18); ctx.lineTo(6, -26); ctx.lineTo(10, -18); ctx.moveTo(11, -18); ctx.lineTo(14, -26); ctx.lineTo(17, -18); ctx.fill();
    ctx.fillStyle = style === "black" ? "#ffd166" : "#18203a";
    ctx.fillRect(10, -15, 2.5, 2.5); ctx.fillRect(14, -15, 2.5, 2.5);
    ctx.fillStyle = "#ff8fab"; ctx.fillRect(13, -12, 2, 2);
    ctx.restore();
  }

  function drawMinimap() {
    const mw = minimapCanvas.width;
    const mh = minimapCanvas.height;
    const sx = mw / WORLD_W;
    const sy = mh / WORLD_H;

    mmCtx.fillStyle = "#0e1a30"; mmCtx.fillRect(0, 0, mw, mh);
    mmCtx.fillStyle = "#2d6a4f";
    mmCtx.beginPath(); mmCtx.roundRect(ISLAND.x * sx, ISLAND.y * sy, ISLAND.w * sx, ISLAND.h * sy, 8); mmCtx.fill();
    mmCtx.fillStyle = "#3a86c8";
    mmCtx.beginPath(); mmCtx.ellipse(pond.x * sx, pond.y * sy, pond.rx * sx, pond.ry * sy, 0, 0, Math.PI * 2); mmCtx.fill();

    for (const s of stars) {
      if (store.state.collectedStars.includes(s.id)) continue;
      mmCtx.fillStyle = "#ffd166"; mmCtx.fillRect(s.x * sx - 1.5, s.y * sy - 1.5, 3, 3);
    }
    for (const et of eteriousNpcs) {
      mmCtx.fillStyle = store.state.metNpcs.includes(et.id) ? "#52b788" : (et.gender === "F" ? "#ff8fab" : "#38bdf8");
      mmCtx.fillRect(et.x * sx - 0.8, et.y * sy - 0.8, 1.8, 1.8);
    }
    for (const lm of landmarks) {
      mmCtx.fillStyle = store.state.visitedZones.includes(lm.id) ? "#52b788" : lm.color;
      mmCtx.fillRect(lm.x * sx - 3.5, lm.y * sy - 3.5, 7, 7);
    }
    mmCtx.fillStyle = "#f4a261"; mmCtx.beginPath(); mmCtx.arc(cat.x * sx, cat.y * sy, 2.4, 0, Math.PI * 2); mmCtx.fill();
    mmCtx.fillStyle = "#fff8ea"; mmCtx.beginPath(); mmCtx.arc(player.x * sx, player.y * sy, 3.6, 0, Math.PI * 2); mmCtx.fill();
  }

  /* ===================== BOOTSTRAP ===================== */
  window.AjiWorldInfo = {
    worldW: WORLD_W,
    worldH: WORLD_H,
    island: ISLAND,
    pond,
    getLandmarks: () => landmarks,
    getPlayer: () => ({ x: player.x, y: player.y }),
    getEterious: () => eteriousNpcs.map((e) => ({ x: e.x, y: e.y, gender: e.gender, met: store.state.metNpcs.includes(e.id) })),
  };

  applyLang();
  updateThemeBtn();
  ui.updateHudAvatar();
  updateHudStats();

  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    update(dt);
    drawWorld();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
