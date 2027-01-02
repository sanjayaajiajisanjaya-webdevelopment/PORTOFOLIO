# Panduan Mengaktifkan Fitur Buku Tamu Online (Firebase Cloud Firestore)

Website portofolio ini sudah terhubung dengan **Firebase Cloud Firestore** untuk menyimpan secara online:
- **Komentar pengunjung** (`portfolio_comments`)
- **Total kunjungan & jumlah like website** (`portfolio_stats`: `total_visits`, `site_likes`)
- **Pengunjung online real-time** (`portfolio_presence`)
- **Like per proyek** (`project_likes`: `cahaya`, `smastic`)

Selama Firebase belum diisi, Buku Tamu tetap bisa dicoba secara **lokal di browser** masing-masing pengunjung (tidak error, tetapi tidak tersinkronisasi antar perangkat).

---

## Langkah 1 — Buat Proyek Firebase (Gratis / Spark Plan)
1. Buka [console.firebase.google.com](https://console.firebase.google.com) dan login dengan akun Google kamu.
2. Klik **Create a project** (atau **Add project**).
3. Beri nama proyek, misalnya `portofolio-aji`.
4. Google Analytics boleh dimatikan agar lebih cepat → klik **Create project**.

## Langkah 2 — Buat Database Cloud Firestore
1. Di menu kiri, buka **Build → Firestore Database**.
2. Klik **Create database**.
3. Pilih lokasi terdekat agar cepat diakses dari Indonesia: **`asia-southeast2` (Jakarta)**.
4. Pilih **Start in production mode** → klik **Create**.

## Langkah 3 — Pasang Aturan Keamanan (`firestore.rules`)
1. Masih di halaman **Firestore Database**, buka tab **Rules**.
2. Hapus seluruh isi editor bawaan di Firebase Console.
3. Salin seluruh isi file **`firestore.rules`** dari repository proyek ini, lalu tempel ke editor tersebut.
4. Klik tombol **Publish**.

> File `firestore.rules` sudah mengunci struktur data agar hanya 4 koleksi di atas yang bisa diakses, membatasi panjang pesan/nama, melarang hapus massal, dan hanya mengizinkan tombol like naik `+1` per klik.

## Langkah 4 — Ambil `projectId` dan `apiKey`
1. Klik ikon **gear (⚙) → Project settings**.
2. Di tab **General**, gulir ke bawah ke bagian **Your apps**.
3. Klik ikon **Web (`</>`)** → beri nama panggilan aplikasi (mis. `Portofolio Web`) → klik **Register app**.
   *(Tidak perlu mencentang Firebase Hosting karena web sudah di-host di Vercel.)*
4. Dari objek `firebaseConfig`, catat **2 nilai** berikut:
   - `projectId` (contoh: `"portofolio-aji-12345"`)
   - `apiKey` (contoh: `"AIzaSy..."`)

## Langkah 5 — Masukkan ke `config/portfolio-data.js`
Buka file `config/portfolio-data.js` (bisa langsung di GitHub lewat tombol ikon pensil/Edit), cari bagian `firebase:` lalu ubah menjadi:

```js
firebase: {
  enabled: true,
  projectId: "GANTI_DENGAN_PROJECT_ID_KAMU",
  apiKey: "GANTI_DENGAN_WEB_API_KEY_KAMU",
  databaseId: "(default)",
},
```

> Catatan keamanan: `apiKey` Web Firebase memang dirancang untuk ditaruh di frontend (bukan password server). Yang melindungi database adalah **Firestore Security Rules** (Langkah 3) dan pembatasan domain di Langkah 7. Jangan pernah menaruh file **Service Account JSON** atau **`FIREBASE_TOKEN`** ke GitHub!

## Langkah 6 — Simpan & Redeploy
- Jika edit langsung di GitHub: klik **Commit changes...** ke branch `main`.
- Jika edit di komputer lokal: commit & push ke GitHub.
- Setelah itu Vercel akan otomatis **redeploy** ke `https://portofolioajik.vercel.app`.
  *(Jika tidak otomatis, buka Vercel Dashboard → project `portofolioajik` → **Deployments** → **Redeploy**.)*

---

## Langkah 7 — Rekomendasi Keamanan Tambahan (Sangat Disarankan)
1. Buka **Google Cloud Console → APIs & Services → Credentials**.
2. Klik **Browser key (auto created by Firebase)**.
3. Pada **Application restrictions**, pilih **Websites** dan tambahkan:
   - `https://portofolioajik.vercel.app/*`
4. Pada **API restrictions**, batasi hanya ke **Cloud Firestore API**.
5. Klik **Save**.

---

## Cara Mengecek Apakah Buku Tamu Sudah Online
1. Buka `https://portofolioajik.vercel.app`.
2. Masuk ke peta dan buka bangunan **Buku Tamu**.
3. Lihat kotak status di bagian atas Buku Tamu — statusnya akan berubah menjadi terhubung ke **Firebase Firestore** (bukan mode lokal).
4. Kirim satu komentar percobaan, lalu buka web di HP / tab Incognito. Jika komentar dan angka kunjungan/like langsung sama, berarti Buku Tamu sudah **100% online**.

## Mengatasi Kendala Umum
| Masalah | Penyebab | Solusi |
|---|---|---|
| Status tetap mode lokal | `enabled` masih `false` atau `projectId`/`apiKey` kosong | Cek kembali Langkah 5 dan pastikan tidak ada salah ketik tanda kutip. |
| Error `PERMISSION_DENIED` | Rules belum di-publish atau masih pakai mode terkunci bawaan | Ulangi Langkah 3: salin isi `firestore.rules` lalu klik **Publish**. |
| Error `NOT_FOUND` / database tidak ada | Database Firestore belum dibuat | Ulangi Langkah 2 dan pastikan Database ID-nya `(default)`. |
| Gagal di domain baru | HTTP Referrer restriction belum menyertakan domain baru | Tambahkan domain baru di Langkah 7. |
| Komentar spam muncul | Belum ada moderasi manual | Hapus dokumennya langsung dari **Firebase Console → Firestore Database → `portfolio_comments`**. |
