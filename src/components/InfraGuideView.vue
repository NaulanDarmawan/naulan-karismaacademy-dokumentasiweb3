<script setup>
import { copyWithToast } from '../utils/alerts.js';

const infraCards = [
  {
    name: 'MySQL 8 / MariaDB (Laragon)',
    port: '3306',
    icon: 'fa-solid fa-database',
    gradient: 'from-sky-500 to-blue-600',
    what: 'Rumah penyimpanan data permanen (relational database) yang dipakai bersama oleh CMS Laravel, Bootcamp API (:3002), dan Hybrid API (:3003).',
    why: 'Karena memakai satu database utama (karisma_bootcamp), perubahan yang dilakukan Admin di CMS langsung terbaca oleh kedua website frontend.',
    details: [
      'Database aktif: karisma_bootcamp (2.246 users, 274 courses, 630 batches, 1.863 transactions dari SQL dump)',
      'Database pendamping: hybrid (disiapkan agar pool2 di karisma-bootcamp-api tidak error)',
      'Koneksi lokal: host 127.0.0.1, user root, password kosong',
    ],
    commands: ['php -r "(new PDO(\'mysql:host=127.0.0.1;port=3306\', \'root\', \'\'))->query(\'SHOW DATABASES\');"'],
  },
  {
    name: 'Redis (Laragon)',
    port: '6379',
    icon: 'fa-solid fa-memory',
    gradient: 'from-red-500 to-rose-600',
    what: 'Database super cepat di memori (RAM) untuk menyimpan data sementara yang punya batas waktu hidup (TTL).',
    why: 'Dipakai oleh BridgeService di karisma-bootcamp-api saat siswa berpindah dari Web Utama (karisma :3000) ke Web Hybrid (frontend-v2 :5173) agar keranjang belanja aman tanpa menaruh data sensitif di URL.',
    details: [
      'Format key: session_transfer:{uuid}',
      'Masa berlaku (TTL): 60 detik (EX 60)',
      'Sekali dibaca lewat /bridge/retrieve, key langsung dihapus (GET + DEL atomik)',
    ],
    commands: ['redis-cli ping', 'redis-cli keys "session_transfer:*"'],
  },
  {
    name: 'MinIO / Silo (Docker Desktop)',
    port: '9000 (API) • 9001 (UI)',
    icon: 'fa-solid fa-cubes',
    gradient: 'from-emerald-500 to-teal-600',
    what: 'Object Storage lokal pengganti Amazon S3 yang berjalan dalam container Docker bernama minio (image pgsty/silo:latest).',
    why: 'Supaya fitur upload file (tugas siswa, CV, avatar, portfolio) dan presigned URL bisa dipelajari dan dites di laptop tanpa perlu menyewa AWS S3 berbayar.',
    details: [
      'Bucket storage: dipakai oleh cms-karisma (disk minio) & karisma-bootcamp-api',
      'Bucket assignments: dipakai oleh backend-v3 (upload tugas praktik Hybrid)',
      'Web Console UI: http://127.0.0.1:9001 (Login: ROOTUSER / PASSWORD)',
    ],
    commands: ['docker ps', 'docker start minio', 'docker stop minio'],
  },
  {
    name: 'SMTP Sandbox (Mailtrap / Ethereal)',
    port: '2525 / 587',
    icon: 'fa-solid fa-envelope-open-text',
    gradient: 'from-amber-500 to-orange-500',
    what: 'Server email tiruan untuk menampung email OTP, aktivasi akun, reset password, dan Magic Link saat testing lokal.',
    why: 'Agar pengujian registrasi tidak mengirim email betulan ke alamat user asli yang ada di database SQL dump.',
    details: [
      'backend-v3 (:3003) memakai Mailtrap sandbox (sandbox.smtp.mailtrap.io:2525) — sudah terverifikasi siap kirim',
      'karisma-bootcamp-api (:3002) bawaan .env-nya memakai Ethereal (jika auth 535, bisa salin Mailtrap dari backend-v3/.env)',
    ],
    commands: [],
  },
];
</script>

<template>
  <div class="space-y-6 max-w-6xl">
    <!-- Header -->
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <h2 class="text-xl font-bold text-slate-900 flex items-center gap-2.5">
        <span class="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm">
          <i class="fa-solid fa-server"></i>
        </span>
        Infrastruktur Pendukung: MySQL, Redis, MinIO &amp; SMTP
      </h2>
      <p class="text-sm text-slate-600 mt-1">
        Keempat aplikasi Karisma bergantung pada 4 layanan pendukung ini agar data, transfer sesi, upload file, dan email OTP berjalan lancar di laptopmu.
      </p>
    </div>

    <!-- Cards Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div
        v-for="item in infraCards"
        :key="item.name"
        class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
      >
        <div class="p-4 bg-gradient-to-r text-white flex items-center justify-between gap-3" :class="item.gradient">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-lg">
              <i :class="item.icon"></i>
            </div>
            <div>
              <h3 class="font-extrabold text-base">{{ item.name }}</h3>
              <span class="text-xs font-mono bg-black/20 px-2 py-0.5 rounded-full">Port {{ item.port }}</span>
            </div>
          </div>
        </div>

        <div class="p-5 space-y-3.5 text-sm flex-1 flex flex-col justify-between">
          <div class="space-y-3">
            <div>
              <div class="text-[11px] font-bold uppercase text-slate-400">Apa Fungsinya?</div>
              <p class="text-slate-700 mt-0.5 leading-relaxed text-xs sm:text-sm">{{ item.what }}</p>
            </div>

            <div>
              <div class="text-[11px] font-bold uppercase text-slate-400">Kenapa Dipakai di Karisma?</div>
              <p class="text-slate-700 mt-0.5 leading-relaxed text-xs sm:text-sm">{{ item.why }}</p>
            </div>

            <ul class="space-y-1.5 pt-1">
              <li
                v-for="det in item.details"
                :key="det"
                class="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200/70"
              >
                <i class="fa-solid fa-circle-check text-emerald-500 mt-0.5 shrink-0"></i>
                <span>{{ det }}</span>
              </li>
            </ul>
          </div>

          <div v-if="item.commands.length" class="pt-2">
            <div class="flex items-center justify-between mb-1">
              <span class="text-[11px] font-bold uppercase text-slate-400">Perintah Cek / Kontrol</span>
              <button
                @click="copyWithToast(item.commands.join('\n'), 'Perintah ' + item.name)"
                class="text-xs font-semibold text-indigo-600 cursor-pointer"
              >
                <i class="fa-regular fa-copy mr-1"></i>Salin
              </button>
            </div>
            <pre class="bg-slate-900 text-emerald-300 rounded-xl p-3 text-xs font-mono overflow-x-auto">{{ item.commands.join('\n') }}</pre>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
