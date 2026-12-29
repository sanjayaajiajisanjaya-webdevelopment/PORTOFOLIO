/* ==========================================================================
   🗂️ PUSAT DATA PORTOFOLIO — AJI SANJAYA S.kom
   ==========================================================================
   SEMUA isi web ini (biodata, proyek, kelas & teman, galeri foto, kuis,
   dan pengaturan komentar online Supabase) bisa kamu ubah dari file ini!
   ========================================================================== */

window.PORTFOLIO_DATA = {
  /* ------------------------------------------------------------------------
     1. PROFIL & BIODATA
     ------------------------------------------------------------------------ */
  profile: {
    name: "AJI SANJAYA S.kom",
    shortName: "AJI",
    levelBase: 12,
    subtitle: "XII Al-Biruni · SMA Sains Tahfizh Islamic Center Siak",
    taglineId:
      "Jelajahi pulau kecilku, ngobrol dengan NPC kelas & guru TIK, main teka-teki & game seru, lihat galeri foto, dan dengarkan musik favorit!",
    taglineEn:
      "Explore my little island, chat with class & ICT teacher NPCs, play riddles & mini-games, browse the photo gallery, and listen to music!",
    desktopNoteId: "📱 Ramah di Android, iPhone, Tablet & Desktop / PC",
    desktopNoteEn: "📱 Friendly on Android, iPhone, Tablet & Desktop / PC",
  },

  /* ------------------------------------------------------------------------
     2. ABOUT ME (dialog perkenalan)
     ------------------------------------------------------------------------ */
  aboutParagraphs: [
    {
      text: "Halo semuaaa! 👋 Apa kabar? Semoga sehat selalu.",
      style: "greeting",
      mood: "happy",
    },
    {
      text: "Get to know : aku siswa biasa yang sedang menempuh pendidikan di SMA Sains Tahfizh Islamic Center Siak, sekarang duduk di kelas XII Al-Biruni.",
      style: "normal",
      mood: "smile",
    },
    {
      text: "Awalnya aku membuat website ini karena iseng dan penasaran, udah gitu juga dapat motivasi dari guru TIK/KKA ku di sekolah haha: seperti apa sih sebuah website bekerja?",
      style: "normal",
      mood: "excited",
    },
    {
      text: "Dari rasa penasaran itu aku mulai belajar bagaimana tulisan, gambar, dan warna bisa tersusun rapi di layar, dan bagaimana kode sederhana akhirnya bisa dilihat siapa saja di dunia. Semuanya masih proses belajar, tapi aku menikmati setiap langkahnya. Oiya, web ini lebih bagus lagi tampilannya kalau dibuka di desktop/PC.",
      style: "normal",
      mood: "focus",
    },
    {
      text: "Makasih udah dateng yaaa. Aku berharap semoga ke depannya kita sukses selalu dan menggapai impian kita masing-masing. Thank uu ✨",
      style: "closing",
      mood: "happy",
    },
  ],

  /* ------------------------------------------------------------------------
     3. FUN FACT & KONTAK
     ------------------------------------------------------------------------ */
  funFacts: [
    {
      icon: "🏫",
      label: "Sekolah IC",
      value: "SMA Sains Tahfizh Islamic Center, Siak",
    },
    {
      icon: "🎓",
      label: "Kelas dua belas",
      value: "XII Al-Biruni · IG: ",
      linkText: "biru_xii_gency",
      linkUrl: "https://instagram.com/biru_xii_gency",
    },
    {
      icon: "💻",
      label: "Yang aku pelajari",
      value: "Bikin website / web development",
    },
    {
      icon: "🐱",
      label: "Hobi / favorit",
      value: "I like a cat and music 🎵",
    },
  ],

  socials: [
    {
      platform: "Instagram",
      handle: "@jayajisann",
      badge: "IG",
      cls: "ig",
      type: "link",
      url: "https://instagram.com/jayajisann",
    },
    {
      platform: "TikTok",
      handle: "@aj_iik",
      badge: "TT",
      cls: "tt",
      type: "link",
      url: "https://www.tiktok.com/@aj_iik",
    },
    {
      platform: "Facebook",
      handle: "Aji Sanjaya",
      badge: "FB",
      cls: "fb",
      type: "link",
      url: "https://www.facebook.com/search/top?q=Aji%20Sanjaya",
    },
    {
      platform: "Gmail",
      handle: "jayajisann@gmail.com",
      badge: "GM",
      cls: "gm",
      type: "copy",
      copyValue: "jayajisann@gmail.com",
    },
    {
      platform: "Discord",
      handle: "asnjaaa (ak4nsa)",
      badge: "DC",
      cls: "dc",
      type: "copy",
      copyValue: "asnjaaa",
    },
  ],

  /* ------------------------------------------------------------------------
     4. DAFTAR PROYEK
     Untuk menampilkan screenshot asli:
     - Taruh gambar di folder: assets/projects/
     - Isi `screenshot: "assets/projects/nama-file.png"`
     - Isi `liveUrl` / `repoUrl` jika sudah online di Vercel / GitHub
     ------------------------------------------------------------------------ */
  projects: [
    {
      id: "cahaya",
      kicker: "PROYEK #01 · WEB APP",
      title: "CV.CAHAYA ABADI — Manajemen Utang",
      shortLabel: "CV. CAHAYA",
      description:
        "Aplikasi pencatatan utang usaha dengan dashboard, grafik, pembayaran bertahap, login, dan mode gelap. Memakai HTML, CSS, JavaScript, Supabase, dan Vercel.",
      tech: ["HTML", "CSS", "JavaScript", "Supabase", "Vercel"],
      screenshot: "",
      liveUrl: "https://cvcahayaabadi.vercel.app",
      repoUrl: "https://github.com/sanjayaajiajisanjaya-webdevelopment/CATATAN-HUTANG",
      mockType: "cahaya",
      highlights: [
        "Dashboard & grafik keuangan",
        "Pencatatan pembayaran bertahap",
        "Sistem login aman",
        "Dukungan mode gelap",
      ],
    },
    {
      id: "smastic",
      kicker: "PROYEK #02 · PORTAL SEKOLAH",
      title: "SMASTIC V2 — Portal Sekolah",
      shortLabel: "SMASTIC V2",
      description:
        "Website portal sekolah yang aku buat untuk belajar. Fitur yang sudah bisa dipakai:",
      tech: ["HTML", "CSS", "JavaScript", "Mobile Friendly", "Dark/Light Mode"],
      screenshot: "",
      liveUrl: "https://prosmasticv2.vercel.app",
      repoUrl: "https://github.com/sanjayaajiajisanjaya-webdevelopment/SMASTICV2",
      mockType: "smastic",
      features: [
        { icon: "📷", text: "Absensi wajah dan token" },
        { icon: "🧑‍💼", text: "Dashboard per peran" },
        { icon: "📖", text: "Setoran tahfidz" },
        { icon: "🖼️", text: "Galeri dengan unggah foto" },
        { icon: "🗓️", text: "Jadwal pelajaran" },
        { icon: "⚽", text: "Ekstrakurikuler" },
        { icon: "📝", text: "Pengajuan izin online" },
        { icon: "🎓", text: "SPMB online" },
        { icon: "📅", text: "Kalender akademik" },
        { icon: "🏅", text: "Nilai dan poin kedisiplinan" },
        { icon: "🌓", text: "Mode gelap dan terang" },
        { icon: "📱", text: "Tampilan ramah HP" },
      ],
    },
    // ▼▼▼ CARA TAMBAH PROYEK BARU (copy format ini!) ▼▼▼
    // {
    //   id: "proyek-baru",
    //   kicker: "PROYEK #03 · WEB APP",
    //   title: "Nama Proyek Barumu",
    //   shortLabel: "PROYEK 3",
    //   description: "Deskripsi singkat proyek...",
    //   tech: ["HTML", "CSS", "JavaScript"],
    //   screenshot: "assets/projects/proyek-3.png",
    //   liveUrl: "https://...",
    //   repoUrl: "https://github.com/...",
    //   highlights: ["Fitur 1", "Fitur 2"],
    // },
  ],

  /* ------------------------------------------------------------------------
     5. SEKILAS TENTANG KELAS XII AL-BIRUNI & TEMAN-TEMAN
     Silakan ganti nama / cerita / fakta teman-temanmu di sini!
     ------------------------------------------------------------------------ */
  classInfo: {
    name: "XII Al-Biruni",
    school: "SMA Sains Tahfizh Islamic Center Siak",
    instagram: "biru_xii_gency",
    instagramUrl: "https://instagram.com/biru_xii_gency",
    motto: "Kompak belajar, bareng berjuang, sukses bersama! 🚀",
    description:
      "Kelas dua belas yang penuh cerita — dari belajar sains, setoran tahfidz, bercanda di jam istirahat, sampai saling dukung mengejar mimpi masing-masing. Terima kasih buat semua kenangan seru bareng teman-teman XII Al-Biruni!",
    highlights: [
      { icon: "📚", title: "Belajar Bareng", text: "Diskusi tugas & persiapan ujian selalu lebih seru kalau bareng-bareng." },
      { icon: "📖", title: "Semangat Tahfidz", text: "Saling mengingatkan murajaah dan setoran setiap hari." },
      { icon: "😂", title: "Receh & Kompak", text: "Selalu ada saja candaan yang bikin suasana kelas nggak pernah sepi." },
      { icon: "🌟", title: "Mimpi Besar", text: "Semoga kita semua lulus dengan hasil terbaik dan sukses ke depannya!" },
    ],
    // Kamu bisa tambah / edit daftar teman atau peran seru di kelas di bawah ini:
    friends: [
      {
        name: "Geng XII Al-Biruni",
        role: "Keluarga Kelas",
        icon: "💙",
        note: "Teman seperjuangan di SMA Sains Tahfizh IC Siak.",
        ig: "biru_xii_gency",
      },
      {
        name: "Guru TIK / KKA",
        role: "Mentor & Inspirasi",
        icon: "🧑‍🏫",
        note: "Sumber motivasi awal: 'seperti apa sih sebuah website bekerja?'",
        ig: "",
      },
      {
        name: "Tim Ngoding & Diskusi",
        role: "Teman Eksperimen",
        icon: "💻",
        note: "Tempat tukar ide soal HTML, CSS, JavaScript, dan tampilan web.",
        ig: "",
      },
      {
        name: "Mochi (Kucing Virtual)",
        role: "Maskot Pulau Aji",
        icon: "🐱",
        note: "Selalu menemani Aji saat jalan-jalan, ngoding, dan dengar musik!",
        ig: "",
      },
      // ▼▼▼ TAMBAHKAN NAMA TEMANMU DI SINI ▼▼▼
      // {
      //   name: "Nama Teman",
      //   role: "Ketua Kelas / Bestie",
      //   icon: "😎",
      //   note: "Teman paling kocak di kelas!",
      //   ig: "username_ig"
      // },
    ],
  },

  /* ------------------------------------------------------------------------
     6. GALERI FOTO
     ------------------------------------------------------------------------ */
  galleryCategories: [
    { id: "all", label: "Semua" },
    { id: "me", label: "Foto Saya" },
    { id: "friends", label: "Teman & Kelas" },
    { id: "coding", label: "Dokumentasi Web" },
    { id: "fav", label: "Favorit" },
  ],
  photos: [],

  /* ------------------------------------------------------------------------
     7. TEKA-TEKI & KUIS SANTAI (bisa tambah soal sebanyak yang kamu mau!)
     ------------------------------------------------------------------------ */
  quizQuestions: [
    {
      q: "Bahasa apa yang dipakai untuk menyusun struktur dasar sebuah halaman website?",
      options: ["HTML", "Photoshop", "Excel", "Bluetooth"],
      answer: 0,
      hint: "Singkatan dari HyperText Markup Language!",
      funFact: "Benar! HTML itu seperti kerangka rumah, CSS catnya, dan JavaScript listriknya.",
    },
    {
      q: "Aku selalu ada di depanmu, tapi nggak pernah bisa kamu lihat. Aku punya banyak hari esok. Siapakah aku?",
      options: ["Masa depan", "Bayangan", "Cermin", "Jam dinding"],
      answer: 0,
      hint: "Berkaitan dengan impian dan langkah yang belum terjadi!",
      funFact: "Keren! Semoga masa depan kita semua cerah dan penuh hal baik. 🌟",
    },
    {
      q: "Di portofolio ini, hewan lucu apa yang selalu mengikuti Aji?",
      options: ["Kucing (Mochi)", "Kelinci", "Panda", "Bebek"],
      answer: 0,
      hint: "Clue: 'I like a cat and music!'",
      funFact: "Meow! Jangan lupa elus Mochi dan kasih ikan dari kolam ya!",
    },
    {
      q: "Proyek aplikasi pencatatan utang usaha yang dibuat Aji memakai Supabase & Vercel adalah...",
      options: ["CV.CAHAYA ABADI", "SMASTIC V2", "Toko Pixel", "CatNotes"],
      answer: 0,
      hint: "Nama sebuah CV dengan grafik & pembayaran bertahap!",
      funFact: "Mantap! CV.CAHAYA ABADI punya fitur dashboard, grafik, login, & mode gelap.",
    },
    {
      q: "Semakin banyak kamu mengambilku, semakin besar aku jadinya. Apakah aku?",
      options: ["Lubang", "Uang", "Buku", "Bintang"],
      answer: 0,
      hint: "Coba bayangkan menggali tanah di halaman!",
      funFact: "Tepat sekali! Logika yang tajam! 🧩",
    },
    {
      q: "Bagian web mana yang biasanya mengatur warna, tata letak, dan tampilan responsif di HP?",
      options: ["CSS", "MP3", "PDF", "USB"],
      answer: 0,
      hint: "Cascading Style Sheets!",
      funFact: "Yup! CSS bikin tampilan nyaman dilihat di Android, iPhone, tablet, maupun PC.",
    },
    {
      q: "Apa nama kelas Aji di SMA Sains Tahfizh Islamic Center Siak?",
      options: ["XII Al-Biruni", "XII Al-Khawarizmi", "XI Ibnu Sina", "X Al-Farabi"],
      answer: 0,
      hint: "Cek IG kelas: biru_xii_gency!",
      funFact: "Betul! Salam kompak buat seluruh teman-teman XII Al-Biruni! 💙",
    },
    {
      q: "Apa yang punya banyak kunci tapi tidak bisa membuka satu pun pintu?",
      options: ["Keyboard / Piano", "Gembok", "Tas", "Peta"],
      answer: 0,
      hint: "Dipakai programmer buat ngetik kode atau musisi buat main lagu!",
      funFact: "Keduanya pas banget sama hobi Aji: ngoding & musik! ⌨️🎹",
    },
  ],

  /* ------------------------------------------------------------------------
     8. PENGATURAN BUKU TAMU / KOMENTAR PENGUNJUNG
     - Secara default, komentar langsung aktif tersimpan di browser (`localStorage`).
     - Jika ingin komentar ONLINE (terlihat semua pengunjung di dunia),
       isi `supabaseUrl` dan `supabaseAnonKey` di bawah ini.
       Panduan lengkap SQL & cara setting ada di file: SUPABASE_SETUP.md
     ------------------------------------------------------------------------ */
  /* ------------------------------------------------------------------------
     8. PENGATURAN BACKEND DUAL-MODE (XAMPP MySQL + Supabase Cloud + Lokal)
     ------------------------------------------------------------------------
     PENTING:
     - Saat web di-host publik di Vercel, pengunjung internet TIDAK bisa
       mengakses http://localhost (XAMPP) di laptop pribadimu.
     - Solusi terbaik yang sudah disiapkan di proyek ini:
       1) Di Vercel (publik/online) -> aktifkan `supabase` (lihat SUPABASE_SETUP.md)
       2) Di komputer lokal (XAMPP) -> gunakan `backend/api.php` + MySQL
       3) Tanpa keduanya -> otomatis memakai penyimpanan lokal browser
     mode: "auto" | "supabase" | "xampp" | "local"
     ------------------------------------------------------------------------ */
  /* ------------------------------------------------------------------------
     8. BACKEND MULTI-MODE: Firebase Firestore -> Supabase -> XAMPP -> Lokal
     mode: "auto" | "firebase" | "supabase" | "xampp" | "local"
     ------------------------------------------------------------------------ */
  backend: {
    mode: "auto",
    xamppApiUrl: "http://localhost/web1/backend/api.php",
  },

  firebase: {
    enabled: false, // Ubah ke true setelah mengisi projectId & apiKey Firebase kamu
    projectId: "",  // contoh: "portofolio-aji"
    apiKey: "",     // Web API Key dari Firebase Console -> Project Settings
    databaseId: "(default)",
  },

  supabase: {
    enabled: false,
    url: "",
    anonKey: "",
    table: "portfolio_comments",
  },

  starterComments: [
    {
      id: "seed-1",
      name: "Guru TIK / KKA",
      role: "Motivator",
      emoji: "🧑‍🏫",
      rating: 5,
      message: "Keren banget hasil rasa penasarannya! Terus belajar, bereksperimen, dan jangan pernah takut mencoba hal baru ya!",
      likes: 7,
      createdAt: "2026-12-20T09:00:00Z",
      isSeed: true,
    },
    {
      id: "seed-2",
      name: "Teman XII Al-Biruni",
      role: "Kelas",
      emoji: "💙",
      rating: 5,
      message: "Seru banget webnya kayak main game! Kucing Mochinya gemes, sukses terus buat kita semua!",
      likes: 5,
      createdAt: "2026-12-21T14:20:00Z",
      isSeed: true,
    },
    {
      id: "seed-3",
      name: "Pengunjung Pulau",
      role: "Visitor",
      emoji: "🌟",
      rating: 5,
      message: "Mini-game Flip & Match sama teka-tekinya bikin betah. Musiknya juga enak banget buat santai!",
      likes: 4,
      createdAt: "2026-12-22T18:45:00Z",
      isSeed: true,
    },
  ],

  /* ------------------------------------------------------------------------
     9. KONFIGURASI LENCANA / ACHIEVEMENTS
     ------------------------------------------------------------------------ */
  achievements: [
    { id: "first_step", icon: "👣", title: "Langkah Pertama", desc: "Mulai menjelajahi Pulau Aji" },
    { id: "explorer", icon: "🗺️", title: "Penjelajah Hebat", desc: "Kunjungi semua zona di pulau" },
    { id: "star_hunter", icon: "⭐", title: "Pemburu Bintang", desc: "Kumpulkan 6 bintang emas" },
    { id: "cat_lover", icon: "🐱", title: "Cat Lover Sejati", desc: "Elus Mochi sebanyak 5 kali" },
    { id: "audiophile", icon: "🎧", title: "Audiophile", desc: "Putar lagu di Jukebox" },
    { id: "quiz_master", icon: "🧩", title: "Jago Teka-Teki", desc: "Selesaikan kuis dengan skor ≥ 6/8" },
    { id: "memory_win", icon: "🃏", title: "Ingatan Tajam", desc: "Menangkan game Flip & Match" },
    { id: "fisherman", icon: "🎣", title: "Teman Mochi", desc: "Tangkap ikan untuk Mochi" },
    { id: "gallery_fan", icon: "📸", title: "Penikmat Kenangan", desc: "Buka Galeri Foto & Kelas" },
    { id: "commenter", icon: "💬", title: "Pemberi Semangat", desc: "Tinggalkan komentar di Buku Tamu" },
    { id: "eterious_friend", icon: "🤝", title: "Sahabat ETERIOUS", desc: "Sapa minimal 10 teman angkatan ETERIOUS" },
  ],
};
