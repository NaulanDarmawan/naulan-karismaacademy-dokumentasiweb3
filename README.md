# Karisma Docs

Dokumentasi web interaktif untuk memahami arsitektur, alur bisnis, relasi database, dan daftar endpoint dari seluruh aplikasi aktif di ekosistem Karisma Academy.

Link live dokumentasi: `https://naulandarmawan.github.io/naulan-karismaacademy-dokumentasiweb3/`

Web ini dibangun menggunakan Vue 3, Vite, Tailwind CSS, FontAwesome, SweetAlert2, dan GSAP agar ringan dibuka langsung di browser maupun dijalankan secara lokal saat development.

## Project yang Didokumentasikan

Dokumentasi ini fokus pada 5 aplikasi utama dan 3 layanan pendukung yang saling terhubung:

1. `cms-karisma` (port `8000`): Panel admin dan mentor berbasis Laravel 12 dan Filament 3 untuk mengelola kursus, batch, harga, voucher, transaksi, penilaian tugas, dan tiket bantuan.
2. `karisma-bootcamp-api` (port `3002`): REST API berbasis Bun dan Hono yang menghubungkan database MySQL, Redis Bridge, dan MinIO ke web utama.
3. `karisma` (port `3000`): Web utama dan Learning Center berbasis Next.js 15 yang diakses siswa.
4. `new-karisma-hybrid-api / backend-v3` (port `3003`): REST API berbasis Bun dan Hono untuk program Hybrid, Event, E-Course, pembayaran Xendit v3, upload tugas praktik, dan generator sertifikat PDF.
5. `new-karisma-hybrid-api / frontend-v2` (port `5173`): Aplikasi frontend React dan Vite untuk program Hybrid serta penerima transfer sesi dari Redis Bridge.
6. Infrastruktur pendukung: MySQL (`karisma_bootcamp`), Redis (port `6379`), dan MinIO Docker (port `9000` dan `9001`).

## Fitur di Dalam Dokumentasi

- **Gambaran Umum dan Peta Arsitektur Interaktif**: Menampilkan hubungan antar frontend, API, CMS, database, Redis, dan MinIO lengkap dengan port, variabel `.env`, file penting, dan catatan masalah umum.
- **Panduan Per Aplikasi**: Penjelasan fungsi tiap aplikasi, peta struktur folder, modul utama, serta daftar file kunci yang bisa langsung disalin path-nya.
- **Simulasi 8 Alur Bisnis**: Penjelasan langkah demi langkah dari input materi di CMS, proses daftar dan login, checkout Xendit, belajar di LMS, penilaian mentor di CMS, sertifikat QR, sampai Redis Session Bridge.
- **Diagram Relasi Database (ERD) dan Simulasi SQL**: Menampilkan tabel per domain, penanda Primary Key dan Foreign Key yang bisa diklik untuk melompat ke tabel tujuan, serta simulasi alur query SQL pada skenario nyata.
- **API Explorer dan Playground**: Daftar endpoint dari port `3002` dan `3003` yang bisa difilter dan langsung dicoba. Saat dibuka online (`https://`), Playground otomatis memakai Mode Simulasi (Mock) termasuk simulasi login JWT dan token sekali pakai Redis Bridge (`/bridge/save` dan `/bridge/retrieve`). Saat dibuka di lokal, tersedia Mode Live Server untuk menembak server langsung.
- **Runbook dan Checklist Testing**: Urutan menyalakan semua project di laptop, solusi troubleshooting yang pernah ditemui, dan checklist testing manual yang progresnya tersimpan di browser.

## Menjalankan di Laptop (Lokal)

Pastikan Node.js dan npm sudah terpasang, lalu jalankan perintah berikut di folder `karisma-docs`:

```bash
npm install
npm run dev
```

Setelah berjalan, buka `http://127.0.0.1:4000` di browser.

Perintah lainnya:

```bash
npm run build    # Build file statis ke folder dist/
npm run preview  # Preview hasil build di port 4000
npm test         # Menjalankan automated tests
```

## Catatan Keamanan

Password admin CMS lokal sengaja tidak ditulis di dokumentasi ini dan diganti dengan placeholder `<PASSWORD_ADMIN_CMS>`. Minta kredensial lokal langsung ke tim internal sebelum mencoba login ke CMS di laptop masing-masing.
