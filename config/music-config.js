/* ==========================================================================
   PENGATURAN MUSIK PORTOFOLIO — AJI SANJAYA S.kom
   ========================================================================== */

window.MUSIC_SETTINGS = {
  // Volume awal pemutar musik (0.0 sampai 1.0)
  defaultVolume: 0.45,

  // Putar musik otomatis saat pengunjung menekan tombol START GAME?
  autoPlayOnStart: false,

  // Ulangi daftar lagu secara otomatis
  loopPlaylist: true,

  // OPSIONAL: Masukkan YouTube Data API v3 Key untuk pencarian lagu YouTube
  // langsung di dalam Jukebox (wajib batasi HTTP Referrer ke domain Vercel kamu
  // di Google Cloud Console agar kuota API aman dari penyalahgunaan!).
  youtubeApiKey: "",
};

window.PLAYLIST_MUSIK = [
  {
    title: "LAGU 1",
    artist: "my favourite · romance",
    src: "assets/music/Rihanna - Kiss It Better (Explicit).mp3",
    coverImage: "",
    synthPreset: "starlight",
    accent: "#38bdf8",
    icon: "AUDIO",
    note: "Musik favoritku saat santai & menjelajah web.",
  },
  {
    title: "Catnap & Coffee",
    artist: "BGM Bawaan · Cozy Rhodes",
    src: "",
    coverImage: "",
    synthPreset: "catnap",
    accent: "#fb7185",
    icon: "BGM",
    note: "Melodi hangat terinspirasi dari kucing & belajar web dev.",
  },
  {
    title: "Al-Biruni Midnight Code",
    artist: "BGM Bawaan · Arcade Chill",
    src: "",
    coverImage: "",
    synthPreset: "midnight",
    accent: "#34d399",
    icon: "BGM",
    note: "Nuansa retro chill untuk sesi ngoding larut malam.",
  },
];
