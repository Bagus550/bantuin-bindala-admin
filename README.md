# BantuIn. — Admin Panel Konfirmasi QRIS

Repository terpisah untuk panel admin verifikasi dan konfirmasi pembayaran **QRIS** pada platform **BantuIn. (Bindala Tech)**.

## Fitur Utama
- **Login Admin Terproteksi (JWT):** Menggunakan kredensial admin yang dikonfigurasi di `server/.env` pada repo utama (`bantuin-bindala-main`).
- **Ringkasan Antrean QRIS:** Statistik real-time untuk status *Menunggu Verifikasi*, *Belum Bayar (Pending QRIS)*, *Sedang Dikerjakan / Terkonfirmasi*, *Dibatalkan / Ditolak*, serta total nominal QRIS terkonfirmasi.
- **Filter & Pencarian Cepat:** Filter berdasarkan status order maupun pencarian kode order (`BND-...`), nama klien, email, layanan, atau nominal.
- **Modal Verifikasi QRIS:** Detail lengkap order, catatan proyek, timestamp konfirmasi user, tombol **Konfirmasi Pembayaran QRIS** (ubah status ke `IN_PROGRESS`), dan tombol **Tolak / Batalkan** dengan alasan penolakan.

## Cara Menjalankan Lokal
Backend API berada di repo web utama, `landing-page-joki/server`, dan dipakai bersama oleh web utama serta panel admin. Isi `ADMIN_USERNAME` dan `ADMIN_PASSWORD` di `server/.env` pada repo utama; jangan commit file `.env`.

Jalankan ketiga proses ini di terminal terpisah:

1. Backend API, dari folder `landing-page-joki/server`:
   ```bash
   npm install
   npm start
   ```
   API berjalan di `http://localhost:4000`.
2. Web utama, dari folder `landing-page-joki`:
   ```bash
   npm run build
   npx serve -l 3000 .
   ```
3. Panel admin, dari folder repo ini:
   ```bash
   npm install
   npm run build
   npm run serve
   ```
   Panel admin berjalan di `http://localhost:5174`.

`ALLOWED_ORIGIN` pada `landing-page-joki/server/.env` harus memuat origin web utama dan admin (default lokal: `http://localhost:3000,http://localhost:5174`). Restart backend setelah mengubah `.env`. URL API panel admin default ke `http://localhost:4000/api`; bila perlu, sesuaikan kolom **Backend API URL** pada form login. Kedua repo berbagi database yang sama.
