/* ==========================================================================
   🎓 DATA ANGKATAN ETERIOUS — 67 NPC Teman-Teman
   ==========================================================================
   Terdiri dari:
   - Cewek XII Al-Jahiz  : 20 orang
   - Cowok XII Al-Jahiz  : 15 orang
   - Cowok XII Al-Biruni : 20 orang
   - Cewek XII Al-Biruni : 12 orang
   Total                 : 67 NPC

   Kamu bisa bebas mengubah kata-kata motivasi, warna baju/hijab,
   atau menambah catatan teman di file ini!
   ========================================================================== */

window.ETERIOUS_INFO = {
  name: "ETERIOUS IX",
  school: "SMA Sains Tahfizh Islamic Center Siak",
  tagline: "MEMBER OF ETERIOUS IX — satu angkatan, sejuta cerita, melangkah bersama menuju masa depan terbaik.",
};

(function () {
  const GIRL_OUTFITS = [
    { top: "#ec4899", hijab: "#fbcfe8" },
    { top: "#10b981", hijab: "#a7f3d0" },
    { top: "#8b5cf6", hijab: "#ddd6fe" },
    { top: "#0ea5e9", hijab: "#bae6fd" },
    { top: "#f59e0b", hijab: "#fde68a" },
    { top: "#f43f5e", hijab: "#fecdd3" },
    { top: "#14b8a6", hijab: "#99f6e4" },
    { top: "#6366f1", hijab: "#c7d2fe" },
  ];

  const BOY_OUTFITS = [
    { top: "#3b82f6", hair: "#1f2937" },
    { top: "#10b981", hair: "#3b2314" },
    { top: "#6366f1", hair: "#111827" },
    { top: "#0ea5e9", hair: "#2b1d14" },
    { top: "#f59e0b", hair: "#1f2937" },
    { top: "#475569", hair: "#0f172a" },
    { top: "#14b8a6", hair: "#312016" },
    { top: "#ef4444", hair: "#1f2937" },
  ];

  const RAW_MEMBERS = [
    // ==================== CEWEK XII AL-JAHIZ (20) ====================
    { name: "Nadhira", cls: "XII Al-Jahiz", gender: "F", quote: "Jangan pernah meremehkan langkah kecil hari ini, karena dari situlah mimpi besar dimulai." },
    { name: "Nadin", cls: "XII Al-Jahiz", gender: "F", quote: "Tetap jadi diri sendiri yang tulus — cahaya terbaikmu selalu datang dari ketenangan hati." },
    { name: "Nazifa", cls: "XII Al-Jahiz", gender: "F", quote: "Belajar itu bukan perlombaan siapa tercepat, tapi siapa yang paling konsisten dan ikhlas." },
    { name: "Levi", cls: "XII Al-Jahiz", gender: "F", quote: "Berani mencoba hal baru adalah cara paling keren untuk tumbuh lebih kuat setiap hari." },
    { name: "Puan", cls: "XII Al-Jahiz", gender: "F", quote: "Kesuksesan lahir dari doa yang tak putus dan usaha yang tidak kenal menyerah." },
    { name: "Nayya", cls: "XII Al-Jahiz", gender: "F", quote: "Setiap hari adalah halaman baru, tulislah cerita yang kelak kamu banggakan!" },
    { name: "Zahwa", cls: "XII Al-Jahiz", gender: "F", quote: "Senyum kecil bisa mengubah suasana hari seseorang — jangan pelit menebar kebaikan." },
    { name: "Rahma", cls: "XII Al-Jahiz", gender: "F", quote: "Proses memang kadang melelahkan, tapi hasilnya akan jauh lebih indah dari yang dibayangkan." },
    { name: "Naqiya", cls: "XII Al-Jahiz", gender: "F", quote: "Jaga niat baik di setiap langkah, insyaAllah semua urusan akan dimudahkan jalannya." },
    { name: "Lila", cls: "XII Al-Jahiz", gender: "F", quote: "Gagal satu kali bukan berarti berakhir; itu cuma latihan menuju versi dirimu yang lebih hebat." },
    { name: "Aurel", cls: "XII Al-Jahiz", gender: "F", quote: "Percaya pada kemampuanmu sendiri — kamu jauh lebih mampu dari yang kamu kira!" },
    { name: "Nisa", cls: "XII Al-Jahiz", gender: "F", quote: "Ketenangan datang saat kita fokus pada yang bisa kita usahakan dan serahkan sisanya pada Allah." },
    { name: "Yasmin", cls: "XII Al-Jahiz", gender: "F", quote: "Jadilah seperti bunga yang tetap mekar dan harum meski sedang melewati musim yang sulit." },
    { name: "Zahra", cls: "XII Al-Jahiz", gender: "F", quote: "Teruslah bermimpi setinggi langit, sambil menjaga kaki tetap membumi dan rendah hati." },
    { name: "Nabila", cls: "XII Al-Jahiz", gender: "F", quote: "Konsistensi kecil setiap hari akan mengalahkan semangat besar yang hanya sesekali." },
    { name: "Aya", cls: "XII Al-Jahiz", gender: "F", quote: "Jangan takut berjalan pelan, yang penting jangan pernah berhenti melangkah maju." },
    { name: "Zikrah", cls: "XII Al-Jahiz", gender: "F", quote: "Setiap ayat dan ilmu yang dihafal dengan sabar akan jadi penerang jalan masa depan." },
    { name: "Marsya", cls: "XII Al-Jahiz", gender: "F", quote: "Energi positif itu menular — tetap semangat dan saling dukung satu sama lain ya!" },
    { name: "Cintya", cls: "XII Al-Jahiz", gender: "F", quote: "Karya hebat selalu berawal dari keberanian untuk memulai meski belum terasa sempurna." },
    { name: "Nanda", cls: "XII Al-Jahiz", gender: "F", quote: "Masa SMA akan jadi kenangan termanis, nikmati setiap proses dan persahabatan kita!" },

    // ==================== COWOK XII AL-JAHIZ (15) ====================
    { name: "Bambang", cls: "XII Al-Jahiz", gender: "M", quote: "Kerja keras tidak pernah mengkhianati hasil — gas terus sampai garis finis!" },
    { name: "Dava", cls: "XII Al-Jahiz", gender: "M", quote: "Hadapi masalah dengan kepala dingin, solusi terbaik selalu muncul saat kita tenang." },
    { name: "Abi", cls: "XII Al-Jahiz", gender: "M", quote: "Jangan bandingkan awal perjuanganmu dengan pencapaian orang lain. Fokus pada progresmu!" },
    { name: "Yoga", cls: "XII Al-Jahiz", gender: "M", quote: "Disiplin hari ini adalah kebebasan dan kebanggaan di masa depan." },
    { name: "Zalfan", cls: "XII Al-Jahiz", gender: "M", quote: "Sedikit demi sedikit lama-lama jadi bukit; terus kumpulkan ilmu dan pengalaman!" },
    { name: "Nashwan", cls: "XII Al-Jahiz", gender: "M", quote: "Optimis adalah kunci — setiap tantangan pasti membawa peluang untuk naik level." },
    { name: "Faiz", cls: "XII Al-Jahiz", gender: "M", quote: "Jadilah pemenang atas rasa malasmu sendiri, karena itulah kemenangan paling sulit." },
    { name: "Zikri", cls: "XII Al-Jahiz", gender: "M", quote: "Ingat tujuan awalmu saat mulai lelah; perjalanan yang jauh butuh hati yang kuat." },
    { name: "Dennis", cls: "XII Al-Jahiz", gender: "M", quote: "Santai boleh, tapi tanggung jawab dan target masa depan tetap nomor satu!" },
    { name: "Habib", cls: "XII Al-Jahiz", gender: "M", quote: "Persahabatan sejati adalah saling mengingatkan dalam kebaikan dan kesabaran." },
    { name: "Faqih", cls: "XII Al-Jahiz", gender: "M", quote: "Ilmu yang bermanfaat dan akhlak yang baik akan selalu membawa kita ke tempat terbaik." },
    { name: "Syafiq", cls: "XII Al-Jahiz", gender: "M", quote: "Jatuh itu biasa, tapi bangkit lagi dengan semangat lebih besar itu luar biasa!" },
    { name: "Zharfi", cls: "XII Al-Jahiz", gender: "M", quote: "Jangan tunggu waktu yang sempurna untuk mulai; ciptakan momen terbaikmu sekarang." },
    { name: "Azmi", cls: "XII Al-Jahiz", gender: "M", quote: "Tekad kuat yang disertai doa tulus mampu menembus rintangan yang tampak mustahil." },
    { name: "Rifqi", cls: "XII Al-Jahiz", gender: "M", quote: "Teruslah belajar, berkarya, dan jadilah alasan orang tuamu tersenyum bangga." },

    // ==================== COWOK XII AL-BIRUNI (20) ====================
    { name: "Abbyuu", cls: "XII Al-Biruni", gender: "M", quote: "Langkah berani hari ini akan membuka pintu kesempatan yang tak terduga esok hari." },
    { name: "Abiyyu", cls: "XII Al-Biruni", gender: "M", quote: "Jaga semangat dan rasa syukur; hati yang bersyukur selalu terasa ringan menjalani ujian." },
    { name: "Adid", cls: "XII Al-Biruni", gender: "M", quote: "Kalau lelah, istirahat sejenak — bukan berhenti. Mimpi kita masih menunggu di depan!" },
    { name: "Syauqi", cls: "XII Al-Biruni", gender: "M", quote: "Rindu akan kesuksesan harus dibayar dengan kesungguhan dan fokus setiap hari." },
    { name: "Aji", cls: "XII Al-Biruni", gender: "M", quote: "Berawal dari iseng dan rasa penasaran, ternyata kode sederhana bisa jadi dunia yang seru!" },
    { name: "Azmi", cls: "XII Al-Biruni", gender: "M", quote: "Tetap solid dan saling menguatkan — bersama XII Al-Biruni kita bisa melewati semuanya!" },
    { name: "Candi", cls: "XII Al-Biruni", gender: "M", quote: "Bangun masa depan seperti menyusun candi: kokohkan fondasi dengan sabar dan teliti." },
    { name: "David", cls: "XII Al-Biruni", gender: "M", quote: "Kualitas dirimu ditentukan oleh kebiasaan kecil yang kamu lakukan saat tak ada yang melihat." },
    { name: "Fadil", cls: "XII Al-Biruni", gender: "M", quote: "Buktikan dengan karya dan hasil nyata, bukan hanya sekadar kata-kata." },
    { name: "Fatih", cls: "XII Al-Biruni", gender: "M", quote: "Setiap kesulitan selalu berpasangan dengan kemudahan; tetap yakin dan melangkah terus." },
    { name: "Fattan", cls: "XII Al-Biruni", gender: "M", quote: "Jadilah pribadi yang menginspirasi lewat sikap baik, semangat belajar, dan karya positif." },
    { name: "Hafi", cls: "XII Al-Biruni", gender: "M", quote: "Hati yang lapang menerima masukan akan selalu tumbuh lebih cepat daripada ego." },
    { name: "Hafiz", cls: "XII Al-Biruni", gender: "M", quote: "Jaga hafalan, jaga ibadah, dan jaga semangat — kesuksesan dunia akhirat pasti mengikuti." },
    { name: "Affa", cls: "XII Al-Biruni", gender: "M", quote: "Hidup bukan soal menunggu badai reda, tapi belajar tetap melaju di tengah hujan." },
    { name: "Alif", cls: "XII Al-Biruni", gender: "M", quote: "Mulai dari langkah pertama yang tegak; dari angka satu, kita bisa menuju tak terhingga." },
    { name: "Taqif", cls: "XII Al-Biruni", gender: "M", quote: "Kecerdasan sejati adalah menggunakan ilmu untuk membantu sesama dan menebar manfaat." },
    { name: "Zaki", cls: "XII Al-Biruni", gender: "M", quote: "Berpikir tajam, bertindak bijak, dan jangan lupa tetap menikmati perjalanan!" },
    { name: "Sayuti", cls: "XII Al-Biruni", gender: "M", quote: "Sejarah hebat ditulis oleh anak muda yang berani bermimpi dan tekun berjuang." },
    { name: "Valiant", cls: "XII Al-Biruni", gender: "M", quote: "Berani melangkah keluar dari zona nyaman adalah awal dari petualangan terbaikmu!" },
    { name: "Yardan", cls: "XII Al-Biruni", gender: "M", quote: "Sukses itu perjalanan panjang; mari kita jalani dengan doa, tawa, dan kebersamaan!" },

    // ==================== CEWEK XII AL-BIRUNI (12) ====================
    { name: "Aira", cls: "XII Al-Biruni", gender: "F", quote: "Bawa semangat segar ke mana pun kamu pergi, seperti angin pagi yang menenangkan." },
    { name: "Ayu", cls: "XII Al-Biruni", gender: "F", quote: "Kebaikan hati dan tutur kata lembut selalu meninggalkan jejak terindah di ingatan." },
    { name: "Zulfa", cls: "XII Al-Biruni", gender: "F", quote: "Mendekatlah pada ilmu dan doa, maka setiap langkah akan terasa lebih bermakna." },
    { name: "Dzhikra", cls: "XII Al-Biruni", gender: "F", quote: "Jangan lupa bersyukur hari ini; hal-hal kecil yang kita miliki adalah doa kita dulu." },
    { name: "Fani", cls: "XII Al-Biruni", gender: "F", quote: "Tetap ceria dan percaya diri! Kamu punya keunikan yang membuatmu bersinar." },
    { name: "Fhatiah", cls: "XII Al-Biruni", gender: "F", quote: "Setiap pintu kesuksesan butuh kunci bernama kesabaran, usaha, dan doa orang tua." },
    { name: "Naffa", cls: "XII Al-Biruni", gender: "F", quote: "Lakukan yang terbaik di setiap kesempatan, karena kita tak pernah tahu pintu mana yang terbuka." },
    { name: "Nailla", cls: "XII Al-Biruni", gender: "F", quote: "Raih impianmu satu per satu dengan tenang; apa yang ditakdirkan untukmu tak akan tertukar." },
    { name: "Najwa", cls: "XII Al-Biruni", gender: "F", quote: "Bisikkan semua harapanmu dalam doa, lalu perjuangkan dengan segenap kemampuan terbaik." },
    { name: "Rosa", cls: "XII Al-Biruni", gender: "F", quote: "Tetaplah kuat dan anggun di tengah tantangan — kamu layak meraih kebahagiaan terbaik!" },
    { name: "Sheza", cls: "XII Al-Biruni", gender: "F", quote: "Berani bermimpi besar, bekerja dengan hati, dan selalu sebarkan energi positif." },
    { name: "Jihan", cls: "XII Al-Biruni", gender: "F", quote: "Semoga seluruh keluarga ETERIOUS selalu kompak, sukses, dan bertemu lagi di puncak mimpi!" },
  ];

  window.ETERIOUS_MEMBERS = RAW_MEMBERS.map((m, idx) => {
    const slug = `${m.cls.replace(/\s+/g, "").toLowerCase()}_${m.gender.toLowerCase()}_${m.name.toLowerCase().replace(/[^a-z0-9]/g, "")}_${idx}`;
    if (m.gender === "F") {
      const look = GIRL_OUTFITS[idx % GIRL_OUTFITS.length];
      return {
        id: `et_${slug}`,
        idx,
        name: m.name,
        cls: m.cls,
        gender: "F",
        angkatan: "ETERIOUS",
        quote: m.quote,
        color: look.top,
        hijab: look.hijab,
        hair: "#1f2937",
      };
    }
    const look = BOY_OUTFITS[idx % BOY_OUTFITS.length];
    return {
      id: `et_${slug}`,
      idx,
      name: m.name,
      cls: m.cls,
      gender: "M",
      angkatan: "ETERIOUS",
      quote: m.quote,
      color: look.top,
      hijab: null,
      hair: look.hair,
    };
  });
})();
