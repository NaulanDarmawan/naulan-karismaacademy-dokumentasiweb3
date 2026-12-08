<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import gsap from 'gsap';
import {
  confirmResetChecklist,
  copyWithToast,
  showCompletionCelebration,
  toastSuccess,
} from '../utils/alerts.js';

const STORAGE_KEY = 'karisma_docs_manual_tests_v2';

const startupSteps = [
  {
    step: 'Langkah 1',
    title: 'Nyalakan Layanan Dasar (Laragon + Docker)',
    gradient: 'from-sky-500 to-blue-600',
    expect: 'MySQL port 3306, Redis port 6379, dan MinIO port 9000/9001 aktif.',
    commands: [
      '# 1. Buka Laragon -> klik Start All (pastikan MySQL & Redis hijau)',
      '# 2. Buka Docker Desktop -> pastikan container minio menyala:',
      'docker start minio',
      'docker ps',
    ],
  },
  {
    step: 'Langkah 2',
    title: 'Jalankan CMS Laravel (cms-karisma :8000)',
    gradient: 'from-rose-500 to-orange-500',
    expect: 'Server Laravel aktif di http://127.0.0.1:8000 (pakai php artisan serve, jangan composer dev di Windows).',
    commands: [
      'cd d:\\Coding\\Project_Riil\\Magang\\Karisma_Academy\\cms-karisma',
      'php artisan serve --host=127.0.0.1 --port=8000',
    ],
  },
  {
    step: 'Langkah 3',
    title: 'Jalankan Bootcamp API (karisma-bootcamp-api :3002)',
    gradient: 'from-amber-500 to-yellow-500',
    expect: 'Muncul tulisan "Started development server: http://localhost:3002" & "Redis Connected".',
    commands: [
      'cd d:\\Coding\\Project_Riil\\Magang\\Karisma_Academy\\karisma-bootcamp-api',
      'bun run dev',
    ],
  },
  {
    step: 'Langkah 4',
    title: 'Jalankan Hybrid API v3 (backend-v3 :3003)',
    gradient: 'from-violet-500 to-fuchsia-500',
    expect: 'Muncul "Started development server: http://localhost:3003" & "SMTP Server is ready".',
    commands: [
      'cd d:\\Coding\\Project_Riil\\Magang\\Karisma_Academy\\new-karisma-hybrid-api\\backend-v3',
      'bun run dev',
    ],
  },
  {
    step: 'Langkah 5',
    title: 'Jalankan Kedua Frontend (Next.js :3000 & Vite :5173)',
    gradient: 'from-indigo-500 to-cyan-500',
    expect: 'Web utama di http://localhost:3000 dan Web Hybrid di http://127.0.0.1:5173.',
    commands: [
      '# Terminal 4 (Web Utama Next.js):',
      'cd d:\\Coding\\Project_Riil\\Magang\\Karisma_Academy\\karisma && npm run dev',
      '',
      '# Terminal 5 (Web Hybrid Vite):',
      'cd d:\\Coding\\Project_Riil\\Magang\\Karisma_Academy\\new-karisma-hybrid-api\\frontend-v2 && npm run dev',
    ],
  },
];

const troubleshootingList = [
  {
    issue: 'Login CMS ditolak ("These credentials do not match our records")',
    cause: 'Method User::canAccessPanel() mewajibkan kolom email_verified_at terisi.',
    fix: 'Pastikan user punya email_verified_at tidak NULL (di SQL dump akun dev@karismaacademy.com sudah terverifikasi, gunakan password admin lokal dari tim).',
  },
  {
    issue: 'Error "The [pcntl] extension is required to run Pail" saat composer dev',
    cause: 'Ekstensi pcntl hanya ada di Linux/macOS, tidak tersedia di PHP Windows.',
    fix: 'Jalankan php artisan serve (dan npm run dev jika edit CSS/JS CMS) secara terpisah.',
  },
  {
    issue: 'Error CORS saat mengakses Hybrid Frontend (:5173) atau API',
    cause: 'Mengakses Vite lewat http://localhost:5173 padahal konfigurasi CORS awal memakai 127.0.0.1.',
    fix: 'Gunakan http://127.0.0.1:5173 (sudah juga kita tambahkan localhost:5173 & 127.0.0.1:4000 ke ALLOWED_ORIGINS).',
  },
  {
    issue: 'Gambar kursus lama tampil pecah (404) di frontend lokal',
    cause: 'Database berisi SQL dump asli sedangkan file gambar lama tidak tersimpan di storage/app/public lokal.',
    fix: 'Ubah sementara NEXT_PUBLIC_STORAGE_URL & VITE_STORAGE_URL ke "https://karismaacademy.com/storage/", atau upload gambar baru via CMS lokal.',
  },
  {
    issue: 'Jangan sampai menghapus data SQL dump',
    cause: 'Menjalankan php artisan migrate:fresh akan men-drop seluruh tabel & 2.246 user.',
    fix: 'Jangan pernah jalankan migrate:fresh di database karisma_bootcamp lokal.',
  },
  {
    issue: 'Switch kembali ke Env Production asli dari atasan',
    cause: 'Semua kredensial asli disimpan di file .env.production pada masing-masing repo.',
    fix: 'Saat build production, Next.js/Vite otomatis membaca .env.production. Untuk Bun gunakan NODE_ENV=production bun run start.',
  },
];

const credentials = [
  { label: 'CMS Filament Admin', url: 'http://127.0.0.1:8000', user: 'dev@karismaacademy.com', pass: '<PASSWORD_ADMIN_CMS>' },
  { label: 'MinIO Console UI', url: 'http://127.0.0.1:9001', user: 'ROOTUSER', pass: 'PASSWORD' },
  { label: 'MySQL Laragon', url: '127.0.0.1:3306 (karisma_bootcamp)', user: 'root', pass: '(kosong)' },
];

const initialTasks = [
  { id: 't1', group: 'CMS & Katalog', text: 'Login CMS Filament (:8000) dan cek daftar 274 Courses & 630 Batches' },
  { id: 't2', group: 'CMS & Katalog', text: 'Buka http://localhost:3000 dan pastikan katalog kursus tampil dari API :3002' },
  { id: 't3', group: 'Auth & OTP', text: 'Uji POST /auth/login di API Playground dan simpan JWT token-nya' },
  { id: 't4', group: 'Checkout', text: 'Uji cek voucher & buat transaksi sandbox Xendit (xnd_development_...)' },
  { id: 't5', group: 'LMS & Penilaian', text: 'Upload tugas ke MinIO lalu beri nilai dari menu Penilaian Tugas di CMS' },
  { id: 't6', group: 'Bridge & Hybrid', text: 'Uji /bridge/save -> /bridge/retrieve di Playground atau buka http://127.0.0.1:5173' },
  { id: 't7', group: 'MinIO Console', text: 'Buka http://127.0.0.1:9001 dan cek isi bucket storage & assignments' },
];

const checkedIds = ref([]);
const progressFillRef = ref(null);

onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) checkedIds.value = saved;
  } catch {
    checkedIds.value = [];
  }
});

const progressPercent = computed(() =>
  Math.round((checkedIds.value.length / initialTasks.length) * 100)
);

watch(
  checkedIds,
  (val) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
    if (progressFillRef.value) {
      gsap.to(progressFillRef.value, {
        width: `${progressPercent.value}%`,
        duration: 0.35,
        ease: 'power2.out',
      });
    }
  },
  { deep: true }
);

function toggleTask(id) {
  if (checkedIds.value.includes(id)) {
    checkedIds.value = checkedIds.value.filter((x) => x !== id);
  } else {
    checkedIds.value = [...checkedIds.value, id];
    if (checkedIds.value.length === initialTasks.length) {
      showCompletionCelebration();
    } else {
      toastSuccess('Langkah testing ditandai selesai!');
    }
  }
}

async function resetChecklist() {
  const ok = await confirmResetChecklist();
  if (ok) {
    checkedIds.value = [];
    toastSuccess('Checklist berhasil di-reset');
  }
}
</script>

<template>
  <div class="space-y-6 max-w-6xl">
    <!-- Startup Runbook -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div class="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div>
          <h2 class="text-xl font-bold text-slate-900 flex items-center gap-2">
            <i class="fa-solid fa-terminal text-indigo-600"></i>
            Runbook Menjalankan Semua Project di Laptop
          </h2>
          <p class="text-xs text-slate-600 mt-1">
            Ikuti urutan dari Langkah 1 sampai 5 di terminal terpisah agar tidak ada service yang gagal koneksi.
          </p>
        </div>

        <div class="space-y-3.5">
          <div
            v-for="st in startupSteps"
            :key="st.step"
            class="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="px-2.5 py-0.5 rounded-lg bg-gradient-to-r text-white text-xs font-bold" :class="st.gradient">
                  {{ st.step }}
                </span>
                <span class="font-bold text-sm text-slate-900">{{ st.title }}</span>
              </div>
              <button
                @click="copyWithToast(st.commands.join('\n'), 'Perintah ' + st.step)"
                class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 text-xs font-semibold text-indigo-600 cursor-pointer"
              >
                <i class="fa-regular fa-copy mr-1"></i>Salin
              </button>
            </div>
            <p class="text-xs text-emerald-700 font-medium">
              <i class="fa-solid fa-circle-check mr-1"></i>Tanda berhasil: {{ st.expect }}
            </p>
            <pre class="bg-slate-900 text-amber-300 rounded-lg p-3 text-xs font-mono overflow-x-auto leading-relaxed">{{ st.commands.join('\n') }}</pre>
          </div>
        </div>
      </div>

      <!-- Credentials + Env Backup Info -->
      <div class="lg:col-span-4 space-y-5">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
            <i class="fa-solid fa-key text-amber-500"></i>
            Akun &amp; Akses Lokal
          </h3>
          <div class="space-y-2.5">
            <div
              v-for="cred in credentials"
              :key="cred.label"
              class="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1"
            >
              <div class="font-bold text-slate-900">{{ cred.label }}</div>
              <div class="font-mono text-indigo-600">{{ cred.url }}</div>
              <div class="flex items-center justify-between pt-1">
                <span>User: <code class="font-semibold">{{ cred.user }}</code></span>
                <button
                  @click="copyWithToast(cred.pass, 'Password ' + cred.label)"
                  class="text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                >
                  Salin Pass
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="rounded-2xl bg-indigo-50 border border-indigo-200 p-5 space-y-2 text-xs text-indigo-950">
          <div class="font-bold flex items-center gap-1.5 text-sm">
            <i class="fa-solid fa-shield text-indigo-600"></i> Pemisahan Env Dev vs Prod
          </div>
          <p class="leading-relaxed">
            Seluruh konfigurasi production asli dari atasan tersimpan aman di file <code class="font-mono font-bold">.env.production</code>
            (sudah di-ignore dari Git). File <code class="font-mono font-bold">.env</code> aktif memakai kredensial lokal + Xendit Sandbox.
          </p>
        </div>
      </div>
    </div>

    <!-- Troubleshooting Table -->
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
      <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2">
        <i class="fa-solid fa-screwdriver-wrench text-rose-500"></i>
        Panduan Troubleshooting Masalah Nyata
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div
          v-for="tr in troubleshootingList"
          :key="tr.issue"
          class="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-1.5"
        >
          <div class="font-bold text-xs text-amber-950">{{ tr.issue }}</div>
          <div class="text-xs text-slate-700"><strong>Penyebab:</strong> {{ tr.cause }}</div>
          <div class="text-xs text-emerald-900"><strong>Solusi:</strong> {{ tr.fix }}</div>
        </div>
      </div>
    </div>

    <!-- Interactive Manual Testing Checklist -->
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2">
            <i class="fa-solid fa-clipboard-check text-emerald-500"></i>
            Checklist Testing Manual End-to-End
          </h3>
          <p class="text-xs text-slate-600 mt-0.5">
            Centang langkah yang sudah kamu verifikasi langsung di browser/playground.
          </p>
        </div>

        <div class="flex items-center gap-3">
          <span class="text-sm font-extrabold text-emerald-600">{{ progressPercent }}% Selesai</span>
          <button
            @click="resetChecklist"
            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-xs font-semibold cursor-pointer transition"
          >
            <i class="fa-solid fa-trash-can mr-1"></i>Reset
          </button>
        </div>
      </div>

      <div class="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
        <div
          ref="progressFillRef"
          class="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 transition-all"
          :style="{ width: progressPercent + '%' }"
        ></div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <label
          v-for="task in initialTasks"
          :key="task.id"
          @click.prevent="toggleTask(task.id)"
          class="flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition select-none"
          :class="
            checkedIds.includes(task.id)
              ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
              : 'bg-slate-50/60 border-slate-200 hover:bg-white'
          "
        >
          <input
            type="checkbox"
            :checked="checkedIds.includes(task.id)"
            class="mt-0.5 w-4 h-4 accent-emerald-600 rounded cursor-pointer"
          />
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
              {{ task.group }}
            </span>
            <p
              class="text-xs mt-1 leading-relaxed"
              :class="checkedIds.includes(task.id) ? 'line-through opacity-75' : 'text-slate-800 font-medium'"
            >
              {{ task.text }}
            </p>
          </div>
        </label>
      </div>
    </div>
  </div>
</template>
