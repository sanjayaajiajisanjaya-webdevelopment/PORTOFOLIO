/* ==========================================================================
   PENGATURAN MUSIK — EPIDEMIC SOUND API
   --------------------------------------------------------------------------
   Pemutar musik menggunakan proxy serverless aman di: /api/epidemic
   Pasang Environment Variable berikut di Vercel Project Settings:
     - EPIDEMIC_SOUND_API_KEY   (API key resmi Epidemic Sound Partner)
     - EPIDEMIC_SOUND_API_BASE  (opsional, default partner-content-api.epidemicsound.com/v0)
   Jangan pernah menaruh API key rahasia langsung di file JavaScript publik!
   ========================================================================== */

window.MUSIC_SETTINGS = {
  endpoint: "/api/epidemic",
  defaultVolume: 0.45,
  autoPlayOnStart: false,
  loopPlaylist: true,
  defaultQuery: "lofi chill",
};

// Daftar lagu lokal opsional (kosong secara default; hasil pencarian berasal dari Epidemic Sound API)
window.PLAYLIST_MUSIK = [];
