/* ==========================================================================
   Storage, Progress, Achievements & Firebase Cloud Firestore ONLY Adapter
   - No XAMPP, no Supabase.
   - Bumped key (v3) resets all old cached comments, visits, online & likes.
   - Player's display name is strictly IN-MEMORY (cleared on close/reload).
   - Clear diagnostic reporting so any Firebase misconfiguration is visible.
   ========================================================================== */

(function () {
  const STORAGE_KEY = "aji_rpg_portfolio_v3";
  const data = window.PORTFOLIO_DATA || {};

  const DEFAULT_STATE = {
    visitedZones: [],
    collectedStars: [],
    catPets: 0,
    fishCaught: 0,
    bestQuizScore: 0,
    memoryWins: 0,
    memoryBestMoves: null,
    hasPlayedMusic: false,
    hasOpenedGallery: false,
    hasCommented: false,
    metNpcs: [],
    achievements: [],
    projectLikes: {},
    likedComments: [],
    localComments: [],
    savedOnlineTracks: [],
    siteStats: {
      totalVisits: 0,
      siteLikes: 0,
      hasLikedSite: false,
    },
    appearance: {
      hoodieColor: "#3b82f6",
      hoodieDark: "#2563eb",
      accessory: "glasses",
      catStyle: "orange",
    },
    settings: {
      themeMode: "auto",
      lang: "id",
      lastTrackIndex: 0,
      volume: null,
      sfxEnabled: true,
    },
    lastCommentTs: 0,
  };

  function safeParse(raw) {
    try { return raw ? JSON.parse(raw) : null; } catch { return null; }
  }

  function loadState() {
    let saved = null;
    try {
      // Clear legacy v2 key so old counters/comments are freshly reset
      localStorage.removeItem("aji_rpg_portfolio_v2");
      saved = safeParse(localStorage.getItem(STORAGE_KEY));
    } catch { saved = null; }
    const merged = {
      ...DEFAULT_STATE,
      ...(saved || {}),
      siteStats: { ...DEFAULT_STATE.siteStats, ...((saved && saved.siteStats) || {}) },
      appearance: { ...DEFAULT_STATE.appearance, ...((saved && saved.appearance) || {}) },
      settings: { ...DEFAULT_STATE.settings, ...((saved && saved.settings) || {}) },
      projectLikes: { ...((saved && saved.projectLikes) || {}) },
    };
    if (merged.appearance && "playerName" in merged.appearance) delete merged.appearance.playerName;
    if (!Array.isArray(merged.localComments)) merged.localComments = [];
    if (!Array.isArray(merged.metNpcs)) merged.metNpcs = [];
    if (!Array.isArray(merged.savedOnlineTracks)) merged.savedOnlineTracks = [];
    return merged;
  }

  const state = loadState();
  const listeners = new Set();
  let achievementHandler = null;

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    listeners.forEach((fn) => fn(state));
  }

  const onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
  const onAchievement = (fn) => { achievementHandler = fn; };

  function unlockAchievement(id) {
    if (!id || state.achievements.includes(id)) return false;
    state.achievements.push(id);
    save();
    const meta = (data.achievements || []).find((a) => a.id === id);
    if (achievementHandler && meta) achievementHandler(meta);
    return true;
  }

  function resetProgress() {
    const keepSettings = { ...state.settings };
    const keepAppearance = { ...state.appearance };
    state.visitedZones = [];
    state.collectedStars = [];
    state.catPets = 0;
    state.fishCaught = 0;
    state.bestQuizScore = 0;
    state.memoryWins = 0;
    state.memoryBestMoves = null;
    state.hasPlayedMusic = false;
    state.hasOpenedGallery = false;
    state.hasCommented = false;
    state.metNpcs = [];
    state.achievements = [];
    state.settings = keepSettings;
    state.appearance = keepAppearance;
    save();
  }

  const BLOCKED_WORDS = ["anjing", "babi", "bangsat", "kontol", "memek", "tolol", "goblok"];
  function sanitizeText(str, maxLen = 300) {
    let clean = String(str || "").trim().slice(0, maxLen);
    BLOCKED_WORDS.forEach((w) => {
      clean = clean.replace(new RegExp(`\\b${w}\\b`, "gi"), "***");
    });
    return clean;
  }

  // Strictly in-memory player name (cleared automatically when closing/reopening browser)
  let sessionPlayerName = "";
  const sessionId = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
  const getRawPlayerName = () => sessionPlayerName;
  const getPlayerName = () => sanitizeText(sessionPlayerName, 18) || "Pengembara";
  const setPlayerName = (name) => { sessionPlayerName = sanitizeText(name, 18); return getPlayerName(); };

  // ---------------- FIREBASE FIRESTORE HELPERS ----------------
  let lastDiagnostic = { ok: false, status: "unconfigured", message: "Firebase belum diisi (isi projectId & apiKey di config/portfolio-data.js)." };

  function isFirebaseActive() {
    const fb = data.firebase;
    return Boolean(fb && fb.enabled && fb.projectId && fb.apiKey);
  }

  function fbBase() {
    const fb = data.firebase || {};
    return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(fb.projectId)}/databases/${encodeURIComponent(fb.databaseId || "(default)")}/documents`;
  }

  function fbKey() {
    return `key=${encodeURIComponent((data.firebase && data.firebase.apiKey) || "")}`;
  }

  function fbDecode(fields = {}) {
    const out = {};
    for (const [k, v] of Object.entries(fields)) {
      if ("stringValue" in v) out[k] = v.stringValue;
      else if ("integerValue" in v) out[k] = Number(v.integerValue);
      else if ("doubleValue" in v) out[k] = Number(v.doubleValue);
      else if ("booleanValue" in v) out[k] = Boolean(v.booleanValue);
      else if ("timestampValue" in v) out[k] = v.timestampValue;
      else out[k] = null;
    }
    return out;
  }

  const getBackendStatus = () => ({ ...lastDiagnostic, configured: isFirebaseActive() });

  // ---------------- COMMENTS ----------------
  async function fetchComments() {
    if (!isFirebaseActive()) {
      lastDiagnostic = {
        ok: false,
        status: "unconfigured",
        message: "Firebase belum diaktifkan. Isi firebase.enabled, projectId & apiKey di config/portfolio-data.js lalu deploy ulang.",
      };
      return {
        online: false,
        diagnostic: lastDiagnostic,
        comments: [...state.localComments].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      };
    }

    try {
      const res = await fetch(`${fbBase()}/portfolio_comments?pageSize=60&${fbKey()}`);
      if (!res.ok) {
        const errText = res.status === 403
          ? "Akses ditolak (403). Publish file firestore.rules di Firebase Console -> Firestore -> Rules."
          : res.status === 404
          ? "Database Firestore tidak ditemukan (404). Pastikan Firestore Database sudah dibuat di Firebase Console."
          : `Error Firebase (${res.status}). Periksa projectId & apiKey.`;
        lastDiagnostic = { ok: false, status: `http_${res.status}`, message: errText };
        return { online: false, diagnostic: lastDiagnostic, comments: [...state.localComments] };
      }

      const j = await res.json();
      const rows = ((j && j.documents) || []).map((d) => {
        const f = fbDecode(d.fields);
        return {
          id: d.name.split("/").pop(),
          name: f.name || "Anonim",
          role: f.role || "Visitor",
          emoji: f.emoji || "V",
          rating: Number(f.rating) || 5,
          message: f.message || "",
          likes: Number(f.likes) || 0,
          createdAt: f.createdAt || new Date().toISOString(),
        };
      });
      rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      lastDiagnostic = { ok: true, status: "connected", message: "Terhubung ke Firebase Cloud Firestore." };
      return { online: true, diagnostic: lastDiagnostic, comments: rows };
    } catch {
      lastDiagnostic = { ok: false, status: "network", message: "Gagal menghubungi server Firebase. Periksa koneksi internet." };
      return { online: false, diagnostic: lastDiagnostic, comments: [...state.localComments] };
    }
  }

  async function postComment({ name, role, emoji, rating, message }) {
    const now = Date.now();
    if (now - state.lastCommentTs < 6000) return { ok: false, error: "Tunggu beberapa detik sebelum mengirim komentar lagi." };
    const cleanName = sanitizeText(name, 40) || "Anonim";
    const cleanMsg = sanitizeText(message, 320);
    if (cleanMsg.length < 2) return { ok: false, error: "Tulis komentar minimal 2 karakter." };

    const payload = {
      name: cleanName,
      role: sanitizeText(role, 24) || "Visitor",
      emoji: sanitizeText(emoji, 16) || "V",
      rating: Math.max(1, Math.min(5, Number(rating) || 5)),
      message: cleanMsg,
      likes: 0,
      createdAt: new Date(now).toISOString(),
    };

    if (isFirebaseActive()) {
      try {
        const res = await fetch(`${fbBase()}/portfolio_comments?${fbKey()}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fields: {
              name: { stringValue: payload.name },
              role: { stringValue: payload.role },
              emoji: { stringValue: payload.emoji },
              rating: { integerValue: String(payload.rating) },
              message: { stringValue: payload.message },
              likes: { integerValue: "0" },
              createdAt: { stringValue: payload.createdAt },
            },
          }),
        });
        if (res.ok) {
          lastDiagnostic = { ok: true, status: "connected", message: "Terhubung ke Firebase Cloud Firestore." };
          state.lastCommentTs = now;
          state.hasCommented = true;
          save();
          unlockAchievement("commenter");
          return { ok: true, online: true, comment: await res.json() };
        }
        const errBody = await res.text().catch(() => "");
        const msg = res.status === 403
          ? "Firebase menolak komentar (403). Periksa firestore.rules di Firebase Console."
          : `Gagal menyimpan ke Firebase (${res.status}). ${errBody.slice(0, 80)}`;
        lastDiagnostic = { ok: false, status: `http_${res.status}`, message: msg };
        return { ok: false, error: msg };
      } catch {
        return { ok: false, error: "Koneksi ke Firebase gagal saat mengirim komentar." };
      }
    }

    // Local preview fallback when Firebase hasn't been configured yet
    const entry = { id: `local-${now}`, ...payload, isOwn: true };
    state.localComments.unshift(entry);
    state.lastCommentTs = now;
    state.hasCommented = true;
    save();
    unlockAchievement("commenter");
    return { ok: true, online: false, comment: entry };
  }

  async function toggleLikeComment(comment) {
    const id = comment.id;
    if (state.likedComments.includes(id)) return false;
    state.likedComments.push(id);
    const localIdx = state.localComments.findIndex((c) => c.id === id);
    if (localIdx !== -1) state.localComments[localIdx].likes = (state.localComments[localIdx].likes || 0) + 1;
    save();

    if (isFirebaseActive() && !String(id).startsWith("local-")) {
      try {
        const nextLikes = (Number(comment.likes) || 0) + 1;
        await fetch(`${fbBase()}/portfolio_comments/${encodeURIComponent(id)}?updateMask.fieldPaths=likes&${fbKey()}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fields: { likes: { integerValue: String(nextLikes) } } }),
        });
      } catch {}
    }
    return true;
  }

  function deleteLocalComment(id) {
    const before = state.localComments.length;
    state.localComments = state.localComments.filter((c) => c.id !== id);
    if (state.localComments.length !== before) { save(); return true; }
    return false;
  }

  // ---------------- LIVE VISITOR STATS (SHOWN ONLY IN BUKU TAMU) ----------------
  let liveStatsCache = {
    online: 0,
    totalVisits: state.siteStats.totalVisits || 0,
    siteLikes: state.siteStats.siteLikes || 0,
  };
  const statsListeners = new Set();
  const getSiteStats = () => ({
    online: Math.max(0, Number(liveStatsCache.online) || 0),
    totalVisits: Math.max(0, Number(liveStatsCache.totalVisits) || 0),
    siteLikes: Math.max(0, Number(liveStatsCache.siteLikes) || 0),
    hasLikedSite: Boolean(state.siteStats && state.siteStats.hasLikedSite),
  });
  const onStats = (fn) => { statsListeners.add(fn); fn(getSiteStats()); return () => statsListeners.delete(fn); };
  const emitStats = () => { const snap = getSiteStats(); statsListeners.forEach((fn) => fn(snap)); };

  async function fbPresenceAndStats(incrementVisit) {
    await fetch(`${fbBase()}/portfolio_presence/${encodeURIComponent(sessionId)}?${fbKey()}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { displayName: { stringValue: getPlayerName() }, lastSeen: { integerValue: String(Date.now()) } } }),
    });
    if (incrementVisit) {
      let cur = 0;
      const vRes = await fetch(`${fbBase()}/portfolio_stats/total_visits?${fbKey()}`);
      if (vRes.ok) cur = Number(fbDecode((await vRes.json()).fields).value) || 0;
      const next = cur + 1;
      await fetch(`${fbBase()}/portfolio_stats/total_visits?${fbKey()}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields: { value: { integerValue: String(next) } } }),
      });
      liveStatsCache.totalVisits = next;
    } else {
      const vRes = await fetch(`${fbBase()}/portfolio_stats/total_visits?${fbKey()}`);
      if (vRes.ok) liveStatsCache.totalVisits = Number(fbDecode((await vRes.json()).fields).value) || liveStatsCache.totalVisits;
    }
    const lRes = await fetch(`${fbBase()}/portfolio_stats/site_likes?${fbKey()}`);
    if (lRes.ok) liveStatsCache.siteLikes = Number(fbDecode((await lRes.json()).fields).value) || liveStatsCache.siteLikes;

    const pRes = await fetch(`${fbBase()}/portfolio_presence?pageSize=100&${fbKey()}`);
    if (pRes.ok) {
      const pj = await pRes.json();
      const cutoff = Date.now() - 90000;
      const cnt = ((pj && pj.documents) || []).filter((d) => (Number(fbDecode(d.fields).lastSeen) || 0) >= cutoff).length;
      liveStatsCache.online = cnt;
    }
    emitStats();
  }

  async function registerVisit() {
    if (isFirebaseActive()) {
      try { await fbPresenceAndStats(true); return getSiteStats(); } catch {}
    }
    state.siteStats.totalVisits = (Number(state.siteStats.totalVisits) || 0) + 1;
    save();
    liveStatsCache.totalVisits = state.siteStats.totalVisits;
    liveStatsCache.online = 1;
    emitStats();
    return getSiteStats();
  }

  async function sendHeartbeat() {
    if (isFirebaseActive()) {
      try { await fbPresenceAndStats(false); } catch {}
    }
  }

  async function likeWebsite() {
    if (state.siteStats.hasLikedSite) return { ok: false, stats: getSiteStats() };
    state.siteStats.hasLikedSite = true;
    state.siteStats.siteLikes = (Number(state.siteStats.siteLikes) || 0) + 1;
    save();
    liveStatsCache.siteLikes = Math.max(liveStatsCache.siteLikes + 1, state.siteStats.siteLikes);
    emitStats();

    if (isFirebaseActive()) {
      try {
        let cur = 0;
        const lRes = await fetch(`${fbBase()}/portfolio_stats/site_likes?${fbKey()}`);
        if (lRes.ok) cur = Number(fbDecode((await lRes.json()).fields).value) || 0;
        const next = cur + 1;
        await fetch(`${fbBase()}/portfolio_stats/site_likes?${fbKey()}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fields: { value: { integerValue: String(next) } } }),
        });
        liveStatsCache.siteLikes = next;
        emitStats();
      } catch {}
    }
    return { ok: true, stats: getSiteStats() };
  }

  window.AjiStore = {
    state, save, onChange, onStats, onAchievement, unlockAchievement, resetProgress,
    sanitizeText, getRawPlayerName, getPlayerName, setPlayerName,
    getSiteStats, registerVisit, sendHeartbeat, likeWebsite,
    isFirebaseActive, getBackendStatus,
    fetchComments, postComment, toggleLikeComment, deleteLocalComment,
  };
})();
