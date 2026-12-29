/* ==========================================================================
   Storage, Progress, Achievements & Multi-Backend Adapter
   Priority (mode: "auto"):
     1) Firebase Cloud Firestore REST API (recommended for Vercel!)
     2) Supabase Cloud REST API
     3) XAMPP PHP/MySQL (local testing via backend/api.php)
     4) Seamless Local Browser Fallback (localStorage)
   Note: Player's display name is strictly IN-MEMORY and cleared on close/reload.
   ========================================================================== */

(function () {
  const STORAGE_KEY = "aji_rpg_portfolio_v2";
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
    localComments: null,
    localPhotos: [],
    savedOnlineTracks: [],
    siteStats: {
      totalVisits: 1,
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
    try { saved = safeParse(localStorage.getItem(STORAGE_KEY)); } catch { saved = null; }
    const merged = {
      ...DEFAULT_STATE,
      ...(saved || {}),
      siteStats: { ...DEFAULT_STATE.siteStats, ...((saved && saved.siteStats) || {}) },
      appearance: { ...DEFAULT_STATE.appearance, ...((saved && saved.appearance) || {}) },
      settings: { ...DEFAULT_STATE.settings, ...((saved && saved.settings) || {}) },
      projectLikes: { ...((saved && saved.projectLikes) || {}) },
    };
    if (merged.appearance && "playerName" in merged.appearance) delete merged.appearance.playerName;
    if (!Array.isArray(merged.localComments)) {
      merged.localComments = [];
    } else {
      // Remove any old template/seed comments cached in localStorage
      merged.localComments = merged.localComments.filter(
        (c) => c && !c.isSeed && !String(c.id || "").startsWith("seed-")
      );
    }
    if (!Array.isArray(merged.localPhotos)) merged.localPhotos = [];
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

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function onAchievement(fn) { achievementHandler = fn; }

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

  // Strictly in-memory player name (cleared on browser close/reload!)
  let sessionPlayerName = "";
  const sessionId = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
  const getRawPlayerName = () => sessionPlayerName;
  const getPlayerName = () => sanitizeText(sessionPlayerName, 18) || "Pengembara";
  const setPlayerName = (name) => { sessionPlayerName = sanitizeText(name, 18); return getPlayerName(); };

  // ---------------- BACKEND HELPERS ----------------
  let activeBackend = "local";
  const getActiveBackend = () => activeBackend;

  function getBackendConfig() {
    const cfg = data.backend || {};
    return {
      mode: cfg.mode || "auto",
      xamppApiUrl: (cfg.xamppApiUrl || "http://localhost/web1/backend/api.php").replace(/\/$/, ""),
    };
  }

  function isLocalHostEnv() {
    const h = window.location.hostname || "";
    return window.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1";
  }

  function isFirebaseActive() {
    const fb = data.firebase;
    return Boolean(fb && fb.enabled && fb.projectId && fb.apiKey);
  }
  function fbBase() {
    const fb = data.firebase || {};
    return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(fb.projectId)}/databases/${encodeURIComponent(fb.databaseId || "(default)")}/documents`;
  }
  function fbKey() { return `key=${encodeURIComponent((data.firebase && data.firebase.apiKey) || "")}`; }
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

  function isSupabaseActive() {
    const sb = data.supabase;
    return Boolean(sb && sb.enabled && sb.url && sb.anonKey && sb.url.startsWith("http"));
  }

  // ---------------- COMMENTS ----------------
  async function fetchComments() {
    const cfg = getBackendConfig();

    if ((cfg.mode === "firebase" || cfg.mode === "auto") && isFirebaseActive()) {
      try {
        const res = await fetch(`${fbBase()}/portfolio_comments?pageSize=60&${fbKey()}`);
        if (res.ok) {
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
              backendSource: "firebase",
            };
          });
          rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          activeBackend = "firebase";
          return { online: true, backend: "firebase", comments: rows };
        }
      } catch {}
    }

    if ((cfg.mode === "supabase" || cfg.mode === "auto") && isSupabaseActive()) {
      const sb = data.supabase;
      try {
        const ep = `${sb.url.replace(/\/$/, "")}/rest/v1/${encodeURIComponent(sb.table || "portfolio_comments")}?select=*&order=created_at.desc&limit=60`;
        const res = await fetch(ep, { headers: { apikey: sb.anonKey, Authorization: `Bearer ${sb.anonKey}` } });
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows)) {
            activeBackend = "supabase";
            return {
              online: true,
              backend: "supabase",
              comments: rows.map((r) => ({
                id: r.id, name: r.name, role: r.role || "Visitor", emoji: r.emoji || "V",
                rating: Number(r.rating) || 5, message: r.message, likes: Number(r.likes) || 0,
                createdAt: r.created_at || new Date().toISOString(), backendSource: "supabase", isOnline: true,
              })),
            };
          }
        }
      } catch {}
    }

    const allowXampp = cfg.mode === "xampp" || (cfg.mode === "auto" && (isLocalHostEnv() || !cfg.xamppApiUrl.includes("localhost")));
    if (allowXampp && cfg.xamppApiUrl) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 2000);
      try {
        const res = await fetch(`${cfg.xamppApiUrl}?action=comments`, { signal: ctrl.signal });
        clearTimeout(t);
        if (res.ok) {
          const j = await res.json();
          if (j && j.ok && Array.isArray(j.comments)) {
            activeBackend = "xampp";
            return {
              online: true,
              backend: "xampp",
              comments: j.comments.map((r) => ({
                id: `xampp-${r.id}`, rawId: r.id, name: r.name, role: r.role || "Visitor",
                emoji: r.emoji || "V", rating: Number(r.rating) || 5, message: r.message,
                likes: Number(r.likes) || 0, createdAt: r.created_at || new Date().toISOString(),
                backendSource: "xampp",
              })),
            };
          }
        }
      } catch { clearTimeout(t); }
    }

    activeBackend = "local";
    return {
      online: false,
      backend: "local",
      comments: [...state.localComments].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    };
  }

  async function postComment({ name, role, emoji, rating, message }) {
    const now = Date.now();
    if (now - state.lastCommentTs < 6000) return { ok: false, error: "Tunggu sebentar sebelum mengirim komentar lagi." };
    const cleanName = sanitizeText(name, 40) || "Anonim";
    const cleanMsg = sanitizeText(message, 320);
    if (cleanMsg.length < 2) return { ok: false, error: "Tulis komentar minimal 2 karakter." };

    const payload = {
      name: cleanName,
      role: sanitizeText(role, 24) || "Visitor",
      emoji: emoji || "V",
      rating: Math.max(1, Math.min(5, Number(rating) || 5)),
      message: cleanMsg,
      likes: 0,
    };

    const cfg = getBackendConfig();

    if ((cfg.mode === "firebase" || cfg.mode === "auto") && isFirebaseActive()) {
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
              createdAt: { stringValue: new Date(now).toISOString() },
            },
          }),
        });
        if (res.ok) {
          activeBackend = "firebase";
          state.lastCommentTs = now; state.hasCommented = true; save();
          unlockAchievement("commenter");
          return { ok: true, online: true, backend: "firebase", comment: await res.json() };
        }
      } catch {}
    }

    if ((cfg.mode === "supabase" || cfg.mode === "auto") && isSupabaseActive()) {
      const sb = data.supabase;
      try {
        const ep = `${sb.url.replace(/\/$/, "")}/rest/v1/${encodeURIComponent(sb.table || "portfolio_comments")}`;
        const res = await fetch(ep, {
          method: "POST",
          headers: {
            "Content-Type": "application/json", apikey: sb.anonKey,
            Authorization: `Bearer ${sb.anonKey}`, Prefer: "return=representation",
          },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          activeBackend = "supabase";
          state.lastCommentTs = now; state.hasCommented = true; save();
          unlockAchievement("commenter");
          const created = await res.json();
          return { ok: true, online: true, backend: "supabase", comment: created && created[0] };
        }
      } catch {}
    }

    const allowXampp = cfg.mode === "xampp" || (cfg.mode === "auto" && (isLocalHostEnv() || !cfg.xamppApiUrl.includes("localhost")));
    if (allowXampp && cfg.xamppApiUrl) {
      try {
        const res = await fetch(`${cfg.xamppApiUrl}?action=comments`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const j = await res.json();
          if (j && j.ok) {
            activeBackend = "xampp";
            state.lastCommentTs = now; state.hasCommented = true; save();
            unlockAchievement("commenter");
            return { ok: true, online: true, backend: "xampp", comment: j.comment };
          }
        }
      } catch {}
    }

    activeBackend = "local";
    const entry = { id: `local-${now}`, ...payload, createdAt: new Date(now).toISOString(), isOwn: true };
    state.localComments.unshift(entry);
    state.lastCommentTs = now; state.hasCommented = true; save();
    unlockAchievement("commenter");
    return { ok: true, online: false, backend: "local", comment: entry };
  }

  async function toggleLikeComment(comment) {
    const id = comment.id;
    if (state.likedComments.includes(id)) return false;
    state.likedComments.push(id);
    const localIdx = state.localComments.findIndex((c) => c.id === id);
    if (localIdx !== -1) state.localComments[localIdx].likes = (state.localComments[localIdx].likes || 0) + 1;
    save();

    if (comment.backendSource === "firebase") {
      try {
        const nextLikes = (Number(comment.likes) || 0) + 1;
        await fetch(`${fbBase()}/portfolio_comments/${encodeURIComponent(id)}?updateMask.fieldPaths=likes&${fbKey()}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fields: { likes: { integerValue: String(nextLikes) } } }),
        });
      } catch {}
    } else if (comment.backendSource === "xampp" && comment.rawId) {
      try { await fetch(`${getBackendConfig().xamppApiUrl}?action=like_comment&id=${encodeURIComponent(comment.rawId)}`, { method: "PATCH" }); } catch {}
    } else if ((comment.backendSource === "supabase" || comment.isOnline) && isSupabaseActive()) {
      const sb = data.supabase;
      try {
        await fetch(`${sb.url.replace(/\/$/, "")}/rest/v1/${encodeURIComponent(sb.table || "portfolio_comments")}?id=eq.${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", apikey: sb.anonKey, Authorization: `Bearer ${sb.anonKey}` },
          body: JSON.stringify({ likes: (comment.likes || 0) + 1 }),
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

  // ---------------- LIVE VISITOR STATS ----------------
  let liveStatsCache = {
    online: 1,
    totalVisits: state.siteStats.totalVisits || 1,
    siteLikes: state.siteStats.siteLikes || 0,
  };
  const statsListeners = new Set();
  const getSiteStats = () => ({
    online: Math.max(1, Number(liveStatsCache.online) || 1),
    totalVisits: Math.max(1, Number(liveStatsCache.totalVisits) || 1),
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
      liveStatsCache.online = Math.max(1, cnt);
    }
    activeBackend = "firebase";
    emitStats();
  }

  async function registerVisit() {
    const cfg = getBackendConfig();
    state.siteStats.totalVisits = (Number(state.siteStats.totalVisits) || 0) + 1;
    save();
    liveStatsCache.totalVisits = Math.max(liveStatsCache.totalVisits, state.siteStats.totalVisits);

    if ((cfg.mode === "firebase" || cfg.mode === "auto") && isFirebaseActive()) {
      try { await fbPresenceAndStats(true); return getSiteStats(); } catch {}
    }

    if ((cfg.mode === "supabase" || cfg.mode === "auto") && isSupabaseActive()) {
      const sb = data.supabase;
      const base = sb.url.replace(/\/$/, "");
      const headers = { "Content-Type": "application/json", apikey: sb.anonKey, Authorization: `Bearer ${sb.anonKey}` };
      try {
        await fetch(`${base}/rest/v1/portfolio_presence`, {
          method: "POST", headers: { ...headers, Prefer: "resolution=merge-duplicates" },
          body: JSON.stringify({ session_id: sessionId, display_name: getPlayerName(), last_seen: new Date().toISOString() }),
        });
        const sRes = await fetch(`${base}/rest/v1/portfolio_stats?select=stat_key,stat_value`, { headers });
        if (sRes.ok) {
          const map = {}; (await sRes.json()).forEach((r) => { map[r.stat_key] = Number(r.stat_value) || 0; });
          const next = (map.total_visits || 0) + 1;
          await fetch(`${base}/rest/v1/portfolio_stats?stat_key=eq.total_visits`, { method: "PATCH", headers, body: JSON.stringify({ stat_value: next }) });
          liveStatsCache.totalVisits = next; liveStatsCache.siteLikes = map.site_likes || 0;
        }
        const pRes = await fetch(`${base}/rest/v1/portfolio_presence?select=session_id&last_seen=gte.${encodeURIComponent(new Date(Date.now() - 90000).toISOString())}`, { headers });
        if (pRes.ok) liveStatsCache.online = Math.max(1, (await pRes.json()).length);
        activeBackend = "supabase"; emitStats(); return getSiteStats();
      } catch {}
    }

    const allowXampp = cfg.mode === "xampp" || (cfg.mode === "auto" && (isLocalHostEnv() || !cfg.xamppApiUrl.includes("localhost")));
    if (allowXampp && cfg.xamppApiUrl) {
      try {
        const res = await fetch(`${cfg.xamppApiUrl}?action=visit`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, name: getPlayerName() }),
        });
        if (res.ok) {
          const j = await res.json();
          if (j && j.ok) {
            liveStatsCache = { online: Number(j.online) || 1, totalVisits: Number(j.totalVisits) || 1, siteLikes: Number(j.siteLikes) || 0 };
            activeBackend = "xampp"; emitStats(); return getSiteStats();
          }
        }
      } catch {}
    }
    emitStats();
    return getSiteStats();
  }

  async function sendHeartbeat() {
    const cfg = getBackendConfig();
    if ((cfg.mode === "firebase" || cfg.mode === "auto") && isFirebaseActive()) {
      try { await fbPresenceAndStats(false); return; } catch {}
    }
    if ((cfg.mode === "supabase" || cfg.mode === "auto") && isSupabaseActive()) {
      const sb = data.supabase;
      const base = sb.url.replace(/\/$/, "");
      const headers = { "Content-Type": "application/json", apikey: sb.anonKey, Authorization: `Bearer ${sb.anonKey}` };
      try {
        await fetch(`${base}/rest/v1/portfolio_presence`, {
          method: "POST", headers: { ...headers, Prefer: "resolution=merge-duplicates" },
          body: JSON.stringify({ session_id: sessionId, display_name: getPlayerName(), last_seen: new Date().toISOString() }),
        });
        const pRes = await fetch(`${base}/rest/v1/portfolio_presence?select=session_id&last_seen=gte.${encodeURIComponent(new Date(Date.now() - 90000).toISOString())}`, { headers });
        if (pRes.ok) liveStatsCache.online = Math.max(1, (await pRes.json()).length);
        emitStats(); return;
      } catch {}
    }
    const allowXampp = cfg.mode === "xampp" || (cfg.mode === "auto" && (isLocalHostEnv() || !cfg.xamppApiUrl.includes("localhost")));
    if (allowXampp && cfg.xamppApiUrl) {
      try {
        const res = await fetch(`${cfg.xamppApiUrl}?action=heartbeat`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, name: getPlayerName() }),
        });
        if (res.ok) {
          const j = await res.json();
          if (j && j.ok) {
            liveStatsCache = { online: Number(j.online) || 1, totalVisits: Number(j.totalVisits) || 1, siteLikes: Number(j.siteLikes) || 0 };
            emitStats();
          }
        }
      } catch {}
    }
  }

  async function likeWebsite() {
    if (state.siteStats.hasLikedSite) return { ok: false, stats: getSiteStats() };
    state.siteStats.hasLikedSite = true;
    state.siteStats.siteLikes = (Number(state.siteStats.siteLikes) || 0) + 1;
    save();
    liveStatsCache.siteLikes = Math.max(liveStatsCache.siteLikes + 1, state.siteStats.siteLikes);
    emitStats();

    const cfg = getBackendConfig();
    if ((cfg.mode === "firebase" || cfg.mode === "auto") && isFirebaseActive()) {
      try {
        let cur = 0;
        const lRes = await fetch(`${fbBase()}/portfolio_stats/site_likes?${fbKey()}`);
        if (lRes.ok) cur = Number(fbDecode((await lRes.json()).fields).value) || 0;
        const next = cur + 1;
        await fetch(`${fbBase()}/portfolio_stats/site_likes?${fbKey()}`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fields: { value: { integerValue: String(next) } } }),
        });
        liveStatsCache.siteLikes = next; emitStats();
      } catch {}
    } else if ((cfg.mode === "supabase" || cfg.mode === "auto") && isSupabaseActive()) {
      const sb = data.supabase;
      const base = sb.url.replace(/\/$/, "");
      const headers = { "Content-Type": "application/json", apikey: sb.anonKey, Authorization: `Bearer ${sb.anonKey}` };
      try {
        const sRes = await fetch(`${base}/rest/v1/portfolio_stats?stat_key=eq.site_likes&select=stat_value`, { headers });
        if (sRes.ok) {
          const rows = await sRes.json();
          const next = ((rows && rows[0] && Number(rows[0].stat_value)) || 0) + 1;
          await fetch(`${base}/rest/v1/portfolio_stats?stat_key=eq.site_likes`, { method: "PATCH", headers, body: JSON.stringify({ stat_value: next }) });
          liveStatsCache.siteLikes = next; emitStats();
        }
      } catch {}
    } else {
      const allowXampp = cfg.mode === "xampp" || (cfg.mode === "auto" && (isLocalHostEnv() || !cfg.xamppApiUrl.includes("localhost")));
      if (allowXampp && cfg.xamppApiUrl) {
        try {
          const res = await fetch(`${cfg.xamppApiUrl}?action=like_site`, { method: "POST" });
          if (res.ok) {
            const j = await res.json();
            if (j && j.ok) { liveStatsCache.siteLikes = Number(j.siteLikes) || liveStatsCache.siteLikes; emitStats(); }
          }
        } catch {}
      }
    }
    return { ok: true, stats: getSiteStats() };
  }

  window.AjiStore = {
    state, save, onChange, onStats, onAchievement, unlockAchievement, resetProgress,
    sanitizeText, getRawPlayerName, getPlayerName, setPlayerName,
    getSiteStats, registerVisit, sendHeartbeat, likeWebsite,
    getActiveBackend, isFirebaseActive, isSupabaseActive,
    fetchComments, postComment, toggleLikeComment, deleteLocalComment,
  };
})();
