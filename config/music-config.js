/* ==========================================================================
   PENGATURAN MUSIK & LIRIK PENUH
   - Audius API v1 (api.audius.co): Gratis, full-length stream (opsional API Key)
   - iTunes Search API: Gratis, katalog populer lengkap (preview 30s + cover art)
   - LRCLIB API (lrclib.net): Gratis, lirik penuh tersinkronisasi dari awal-akhir
   - YouTube Embed / Data API v3 (opsional): Isi youtubeApiKey untuk pencarian
     langsung lagu mainstream full-length via YouTube Embed resmi (legal).
   ========================================================================== */

window.MUSIC_SETTINGS = {
  defaultVolume: 0.45,
  autoPlayOnStart: false,
  loopPlaylist: true,
  defaultQuery: "Tulus",
  audiusApiKey: "",   // Opsional: dari https://api.audius.co/plans (rate-limit lebih besar)
  youtubeApiKey: "",  // Opsional: aktifkan YouTube Data API v3 di Google Cloud Console
};

// Opsional: tambahkan file MP3 lokal ke assets/music/ jika ingin playlist default tetap
window.PLAYLIST_MUSIK = [];
