# Panduan Backend: Rekomendasi Supabase (Vercel) & XAMPP (Lokal)

## Rekomendasi Terbaik
- **Untuk hosting publik di Vercel:** **Gunakan Supabase**. Gratis, HTTPS aktif 24 jam, tidak bergantung pada laptop menyala, dan langsung mendukung komentar publik, **jumlah pengunjung online**, **total kunjungan**, serta **jumlah like website** secara real-time di seluruh dunia.
- **Untuk belajar / uji coba di laptop:** **Gunakan XAMPP (Apache + MySQL)** lewat `backend/api.php` dan `backend/schema.sql`.

---

## A. Setup Supabase (Rekomendasi Utama untuk Vercel)

1. Buka dashboard **Supabase** → pilih proyekmu → buka **SQL Editor**.
2. Jalankan SQL berikut:

```sql
-- 1. Komentar Pengunjung
create table if not exists public.portfolio_comments (
  id uuid default gen_random_uuid() primary key,
  name text not null check (char_length(name) between 1 and 40),
  role text not null default 'Visitor',
  emoji text not null default 'V',
  rating int not null default 5 check (rating between 1 and 5),
  message text not null check (char_length(message) between 2 and 320),
  likes int not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Statistik Website (total_visits & site_likes)
create table if not exists public.portfolio_stats (
  stat_key text primary key,
  stat_value bigint not null default 0
);
insert into public.portfolio_stats (stat_key, stat_value) values
  ('total_visits', 0),
  ('site_likes', 0)
on conflict (stat_key) do nothing;

-- 3. Kehadiran Pengunjung Online (Presence heartbeat)
create table if not exists public.portfolio_presence (
  session_id text primary key,
  display_name text not null default 'Pengunjung',
  last_seen timestamptz not null default now()
);

alter table public.portfolio_comments enable row level security;
alter table public.portfolio_stats enable row level security;
alter table public.portfolio_presence enable row level security;

create policy "Public read comments" on public.portfolio_comments for select using (true);
create policy "Public insert comments" on public.portfolio_comments for insert
  with check (char_length(name) between 1 and 40 and char_length(message) between 2 and 320);
create policy "Public like comments" on public.portfolio_comments for update using (true) with check (true);

create policy "Public read stats" on public.portfolio_stats for select using (true);
create policy "Public update stats" on public.portfolio_stats for update using (true) with check (true);

create policy "Public read presence" on public.portfolio_presence for select using (true);
create policy "Public upsert presence" on public.portfolio_presence for insert with check (true);
create policy "Public update presence" on public.portfolio_presence for update using (true) with check (true);
```

3. Salin **Project URL** dan **anon public key** dari **Settings → API**.
4. Masukkan ke `config/portfolio-data.js`:

```js
supabase: {
  enabled: true,
  url: "https://NAMA-PROYEK.supabase.co",
  anonKey: "PASTE_ANON_KEY_DISINI",
  table: "portfolio_comments",
},
```

5. Push ke GitHub → **Deploy di Vercel** (Framework Preset: **Other**).

---

## B. Setup XAMPP MySQL (Untuk Lokal di Laptop)

1. Start **Apache** & **MySQL** di XAMPP Control Panel.
2. Salin folder `web1` ke `C:\xampp\htdocs\web1\`.
3. Import `backend/schema.sql` melalui `http://localhost/phpmyadmin`.
4. Buka `http://localhost/web1/`.
