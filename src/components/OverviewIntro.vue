<script setup>
import { BUSINESS_FLOWS } from '../data/flows.js';

defineEmits(['navigate']);

const layers = [
  {
    title: 'Lapisan 1 — Tampilan Pengguna (Frontend)',
    color: 'border-indigo-200 bg-indigo-50/50',
    badge: 'bg-indigo-600 text-white',
    items: [
      {
        navId: 'app-karisma-fe',
        name: 'karisma (Next.js)',
        port: ':3000',
        icon: 'fa-solid fa-graduation-cap',
        gradient: 'from-indigo-500 to-cyan-500',
        desc: 'Web utama Karisma Academy untuk katalog program, pendaftaran siswa, dan Learning Center Bootcamp.',
      },
      {
        navId: 'app-hybrid-fe',
        name: 'frontend-v2 (React Vite)',
        port: ':5173',
        icon: 'fa-solid fa-rocket',
        gradient: 'from-pink-500 to-rose-500',
        desc: 'Portal Hybrid, Event, E-Course, checkout cepat, serta penerima keranjang/SSO dari web utama.',
      },
    ],
  },
  {
    title: 'Lapisan 2 — Jembatan API & Backoffice',
    color: 'border-amber-200 bg-amber-50/50',
    badge: 'bg-amber-600 text-white',
    items: [
      {
        navId: 'app-bootcamp-api',
        name: 'karisma-bootcamp-api (Bun)',
        port: ':3002',
        icon: 'fa-solid fa-bolt',
        gradient: 'from-amber-500 to-orange-500',
        desc: 'Menghubungkan website Next.js dengan MySQL, Redis Bridge, dan MinIO (bucket storage).',
      },
      {
        navId: 'app-hybrid-api',
        name: 'backend-v3 (Bun)',
        port: ':3003',
        icon: 'fa-solid fa-layer-group',
        gradient: 'from-violet-500 to-fuchsia-500',
        desc: 'Menangani API Hybrid, Magic Link, Payment Xendit v3, upload tugas (assignments), dan sertifikat PDF.',
      },
      {
        navId: 'app-cms',
        name: 'cms-karisma (Laravel Filament)',
        port: ':8000',
        icon: 'fa-solid fa-crown',
        gradient: 'from-rose-500 to-orange-500',
        desc: 'Panel admin & mentor untuk mengisi data kursus, batch, voucher, mengecek transaksi, dan menilai tugas.',
      },
    ],
  },
  {
    title: 'Lapisan 3 — Data & Penyimpanan Bersama',
    color: 'border-emerald-200 bg-emerald-50/50',
    badge: 'bg-emerald-600 text-white',
    items: [
      {
        navId: 'ref-database',
        name: 'MySQL (karisma_bootcamp)',
        port: ':3306',
        icon: 'fa-solid fa-database',
        gradient: 'from-sky-500 to-blue-600',
        desc: 'Satu database utama yang dipakai bersama oleh CMS Laravel, Bootcamp API, dan Hybrid API.',
      },
      {
        navId: 'ref-infra',
        name: 'Redis (Laragon)',
        port: ':6379',
        icon: 'fa-solid fa-memory',
        gradient: 'from-red-500 to-rose-600',
        desc: 'Menyimpan token transfer sementara (60 detik) saat user berpindah dari karisma ke frontend-v2.',
      },
      {
        navId: 'ref-infra',
        name: 'MinIO Docker (Silo)',
        port: ':9000 / :9001',
        icon: 'fa-solid fa-cubes',
        gradient: 'from-emerald-500 to-teal-600',
        desc: 'Penyimpanan file ala Amazon S3 dengan bucket storage (Bootcamp/CMS) dan assignments (Hybrid).',
      },
    ],
  },
];
</script>

<template>
  <div class="space-y-6">
    <!-- Hero Explanation -->
    <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">
        <i class="fa-solid fa-sparkles"></i> Gambaran Sederhana
      </div>
      <h2 class="text-2xl font-extrabold text-slate-900">
        Kenapa Project Karisma Dibagi Menjadi Beberapa Aplikasi?
      </h2>
      <p class="text-sm text-slate-600 leading-relaxed max-w-4xl">
        Singkatnya, <strong class="text-slate-800">cms-karisma</strong> berperan sebagai dapur tempat admin dan mentor
        mengatur seluruh data (kursus, harga, jadwal, nilai, transaksi) langsung ke database
        <strong class="text-slate-800">MySQL</strong>. Karena kedua frontend (<strong class="text-slate-800">karisma</strong>
        dan <strong class="text-slate-800">frontend-v2</strong>) tidak terhubung langsung ke MySQL, dibuatlah dua API cepat
        menggunakan Bun (<strong class="text-slate-800">karisma-bootcamp-api</strong> di port 3002 dan
        <strong class="text-slate-800">backend-v3</strong> di port 3003) sebagai penghubungnya.
      </p>
      <p class="text-xs text-slate-500">
        *Dokumentasi ini hanya mencakup komponen yang terbukti aktif dan saling terhubung pada setup lokalmu kemarin (folder lama seperti backend-v2 / frontend-v1 tidak ikut dicantumkan agar tidak membingungkan).
      </p>
    </div>

    <!-- 3 Layers Visual Cards -->
    <div class="space-y-4">
      <div
        v-for="layer in layers"
        :key="layer.title"
        class="rounded-2xl border p-5 space-y-4"
        :class="layer.color"
      >
        <div class="flex items-center justify-between">
          <span class="px-3 py-1 rounded-full text-xs font-bold shadow-2xs" :class="layer.badge">
            {{ layer.title }}
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            v-for="item in layer.items"
            :key="item.name"
            @click="$emit('navigate', item.navId)"
            class="text-left bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-indigo-300 transition cursor-pointer group"
          >
            <div class="flex items-center justify-between gap-2 mb-2.5">
              <div class="flex items-center gap-2.5">
                <div
                  class="w-9 h-9 rounded-xl bg-gradient-to-br text-white flex items-center justify-center text-sm shadow-xs group-hover:scale-105 transition-transform"
                  :class="item.gradient"
                >
                  <i :class="item.icon"></i>
                </div>
                <span class="font-bold text-sm text-slate-900">{{ item.name }}</span>
              </div>
              <span class="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                {{ item.port }}
              </span>
            </div>
            <p class="text-xs text-slate-600 leading-relaxed">{{ item.desc }}</p>
            <div class="mt-3 text-[11px] font-semibold text-indigo-600 flex items-center gap-1">
              <span>Baca detailnya</span>
              <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-0.5 transition-transform"></i>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Capabilities Overview (8 Business Flows) -->
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 class="font-bold text-slate-900 text-base flex items-center gap-2">
            <i class="fa-solid fa-route text-amber-500"></i>
            Ringkasan Semua yang Bisa Dilakukan Sistem (8 Alur Bisnis)
          </h3>
          <p class="text-xs text-slate-600 mt-0.5">
            Klik salah satu alur di bawah ini untuk melihat penjelasan lengkap langkah demi langkahnya.
          </p>
        </div>
        <button
          @click="$emit('navigate', 'overview-map')"
          class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer transition shadow-sm shrink-0 self-start sm:self-center"
        >
          <i class="fa-solid fa-sitemap mr-1.5"></i>Buka Peta Interaktif
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          v-for="flow in BUSINESS_FLOWS"
          :key="flow.id"
          @click="$emit('navigate', 'flow-' + flow.id)"
          class="text-left p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-indigo-300 hover:shadow-sm transition cursor-pointer group"
        >
          <div class="flex items-center justify-between gap-2 mb-2">
            <div
              class="w-8 h-8 rounded-lg bg-gradient-to-br text-white flex items-center justify-center text-xs shadow-2xs"
              :class="flow.color"
            >
              <i :class="flow.icon"></i>
            </div>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
              {{ flow.steps.length }} Langkah
            </span>
          </div>
          <div class="font-bold text-xs text-slate-900 leading-snug group-hover:text-indigo-700">
            {{ flow.title }}
          </div>
          <p class="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {{ flow.subtitle }}
          </p>
        </button>
      </div>
    </div>
  </div>
</template>
