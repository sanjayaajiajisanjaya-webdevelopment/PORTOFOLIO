# Panduan Mengaktifkan Firebase Cloud Firestore

Website ini sudah **100% siap terhubung ke Firebase Cloud Firestore** (untuk komentar pengunjung, pengunjung online, total kunjungan, dan jumlah like website) lengkap dengan aturan keamanan ketat di `firestore.rules`.

## Langkah Aktivasi (3 Menit)
1. Buka [console.firebase.google.com](https://console.firebase.google.com) → **Create Project**.
2. Buka menu **Build → Firestore Database → Create Database** (pilih lokasi terdekat, mis. `asia-southeast2` Jakarta).
3. Buka tab **Rules** di Firestore Database, salin seluruh isi file **`firestore.rules`** dari proyek ini, lalu klik **Publish**.
4. Buka **Project Settings (ikon gear) → General → Your Apps → Web (`</>`)** untuk mendapatkan `projectId` dan `apiKey`.
5. Buka `config/portfolio-data.js` dan ubah bagian `firebase`:
   ```js
   firebase: {
     enabled: true,
     projectId: "NAMA-PROJECT-KAMU",
     apiKey: "PASTE_WEB_API_KEY_DISINI",
     databaseId: "(default)",
   },
   ```
6. Push perubahan ke GitHub — Vercel akan otomatis re-deploy!

## Rekomendasi Keamanan Tambahan di Firebase
- Di **Google Cloud Console → Credentials**, batasi `apiKey` Firebase & `youtubeApiKey` (jika dipakai) dengan **HTTP Referrer Restriction** khusus untuk domain `https://portofolioajik.vercel.app/*`.
- Untuk mencegah bot/spam like atau komentar massal, aktifkan **Firebase App Check (reCAPTCHA v3)** dan **Anonymous Auth**.
