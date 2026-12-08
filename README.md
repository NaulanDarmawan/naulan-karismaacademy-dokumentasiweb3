# Karisma Docs

Dokumentasi web interaktif untuk memahami arsitektur, alur bisnis, relasi database, dan daftar endpoint dari seluruh aplikasi aktif di ekosistem Karisma Academy.

Web ini dibuat menggunakan Vue 3, Vite, Tailwind CSS, FontAwesome, SweetAlert2, dan GSAP supaya ringan dibuka langsung dari browser, baik di laptop saat development maupun lewat link GitHub Pages untuk dibaca dan dicoba oleh tim.

## Project yang Didokumentasikan

Dokumentasi ini fokus pada 5 aplikasi utama dan 3 layanan pendukung yang saling terhubung:

1. `cms-karisma` (port `8000`): Panel admin dan mentor berbasis Laravel 12 dan Filament 3 untuk mengelola kursus, batch, harga, voucher, transaksi, penilaian tugas, dan tiket bantuan.
2. `karisma-bootcamp-api` (port `3002`): REST API berbasis Bun dan Hono yang menghubungkan database MySQL, Redis Bridge, dan MinIO ke web utama.
3. `karisma` (port `3000`): Web utama dan Learning Center berbasis Next.js 15 yang diakses siswa.
4. `new-karisma-hybrid-api / backend-v3` (port `3003`): REST API berbasis Bun dan Hono untuk program Hybrid, Event, E-Course, pembayaran Xendit v3, upload tugas praktik, dan generator sertifikat PDF.
5. `new-karisma-hybrid-api / frontend-v2` (port `5173`): Aplikasi frontend React + Vite untuk program Hybrid dan penerima transfer sesi dari Redis Bridge.
6. Infrastruktur pendukung: MySQL (`karisma_bootcamp`), Redis (port `6379`), dan MinIO Docker (port `9000` dan `9001`).

## Fitur di Dalam Dokumentasi

- **Gambaran Umum dan Peta Arsitektur Interaktif**: Menampilkan hubungan antar frontend, API, CMS, database, Redis, dan MinIO lengkap dengan port, variabel `.env`, file penting, dan catatan masalah umum.
- **Panduan Per Aplikasi**: Penjelasan fungsi tiap aplikasi, peta struktur folder, modul utama, serta daftar file kunci yang bisa langsung disalin path-nya.
- **Simulasi 8 Alur Bisnis**: Penjelasan langkah demi langkah dari input materi di CMS, proses daftar dan login, checkout Xendit, belajar di LMS, penilaian mentor di CMS, sertifikat QR, sampai Redis Session Bridge.
- **Diagram Relasi Database (ERD) dan Simulasi SQL**: Menampilkan tabel per domain, penanda Primary Key dan Foreign Key yang bisa diklik untuk melompat ke tabel tujuan, serta simulasi alur query SQL pada skenario nyata.
- **API Explorer dan Playground**: Daftar endpoint dari port `3002` dan `3003` yang bisa difilter dan langsung dicoba. Saat dibuka lewat GitHub Pages (`https://`), Playground otomatis memakai **Mode Simulasi (Mock)** agar tetap bisa dimainkan tanpa server lokal, termasuk simulasi login JWT dan token sekali pakai Redis Bridge (`/bridge/save` dan `/bridge/retrieve`). Saat dibuka di lokal, kamu bisa beralih ke **Mode Live Server**.
- **Runbook dan Checklist Testing**: Urutan menyalakan semua project di laptop, solusi troubleshooting yang pernah ditemui, dan checklist testing manual yang progresnya tersimpan di browser.

## Menjalankan di Laptop (Lokal)

Pastikan Node.js dan npm sudah terpasang, lalu jalankan perintah berikut di folder `karisma-docs`:

```bash
npm install
npm run dev
```

Setelah berjalan, buka `http://127.0.0.1:4000` di browser.

Untuk membuat hasil build statis (misalnya untuk uji preview sebelum deploy):

```bash
npm run build
npm run preview
```

## Deploy ke GitHub Pages

Project ini sudah disiapkan agar otomatis terbit ke GitHub Pages menggunakan workflow di `.github/workflows/deploy.yml` dan konfigurasi `base: './'` di `vite.config.js`.

Langkah untuk mempublikasikan ke akun GitHub `NaulanDarmawan`:

1. Buat repository baru di GitHub (`naulan-karismaacademy-dokumentasiweb3`).
2. Inisialisasi Git di folder `karisma-docs`, lalu hubungkan ke repository tersebut:
   ```bash
   git init
   git add .
   git commit -m "init: karisma interactive docs"
   git branch -M main
   git remote add origin https://github.com/NaulanDarmawan/naulan-karismaacademy-dokumentasiweb3.git
   git push -u origin main
   ```
3. Buka repository di GitHub, masuk ke menu **Settings**, pilih bagian **Pages** di sidebar kiri.
4. Pada bagian **Build and deployment** -> **Source**, ubah menjadi **GitHub Actions**.
5. Tunggu proses workflow selesai di tab **Actions**. Setelah hijau, dokumentasi bisa langsung dibuka dan dimainkan lewat link:
   `https://naulandarmawan.github.io/naulan-karismaacademy-dokumentasiweb3/`

## Catatan Keamanan

Password admin CMS lokal sengaja tidak ditulis di dokumentasi ini dan diganti dengan placeholder `<PASSWORD_ADMIN_CMS>` agar aman jika repository bersifat publik. Minta kredensial lokal langsung ke tim internal sebelum mencoba login ke CMS di laptop masing-masing.
