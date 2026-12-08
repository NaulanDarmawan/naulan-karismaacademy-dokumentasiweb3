<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import gsap from 'gsap';
import { ARCHITECTURE_CONNECTIONS, SERVICES } from '../data/services.js';
import { copyWithToast } from '../utils/alerts.js';

const selectedId = ref('bootcamp-api');
const filterCategory = ref('All');
const cardsContainer = ref(null);
const inspectorRef = ref(null);

const categories = ['All', 'Frontend', 'API Gateway', 'Backend & Admin', 'Infrastructure'];

const filteredServices = computed(() => {
  if (filterCategory.value === 'All') return SERVICES;
  return SERVICES.filter((s) => s.category === filterCategory.value);
});

const selectedService = computed(
  () => SERVICES.find((s) => s.id === selectedId.value) || SERVICES[0]
);

const relatedConnections = computed(() =>
  ARCHITECTURE_CONNECTIONS.filter(
    (c) => c.from === selectedId.value || c.to === selectedId.value
  )
);

const relatedIds = computed(() => {
  const ids = new Set([selectedId.value]);
  relatedConnections.value.forEach((c) => {
    ids.add(c.from);
    ids.add(c.to);
  });
  return ids;
});

function getServiceName(id) {
  return SERVICES.find((s) => s.id === id)?.shortName || id;
}

function selectService(id) {
  selectedId.value = id;
}

onMounted(() => {
  if (cardsContainer.value) {
    gsap.from(cardsContainer.value.querySelectorAll('.service-card'), {
      y: 16,
      opacity: 0,
      duration: 0.35,
      stagger: 0.045,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    });
  }
});

watch(selectedId, async () => {
  await nextTick();
  if (inspectorRef.value) {
    gsap.fromTo(
      inspectorRef.value,
      { y: 8, opacity: 0.65 },
      { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out' }
    );
  }
});
</script>

<template>
  <div class="space-y-6">
    <!-- Top intro & category filter -->
    <div
      class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm"
    >
      <div>
        <h2 class="text-xl font-bold text-slate-900 flex items-center gap-2.5">
          <span
            class="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white flex items-center justify-center shadow-sm"
          >
            <i class="fa-solid fa-sitemap"></i>
          </span>
          Peta Arsitektur Ekosistem Karisma
        </h2>
        <p class="text-sm text-slate-600 mt-1">
          Klik kartu service mana saja untuk melihat relasi koneksi, port lokal, variabel
          <code class="px-1.5 py-0.5 rounded bg-slate-100 text-indigo-700 text-xs">.env</code>, dan catatan pentingnya.
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          v-for="cat in categories"
          :key="cat"
          @click="filterCategory = cat"
          class="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border"
          :class="
            filterCategory === cat
              ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
          "
        >
          {{ cat }}
        </button>
      </div>
    </div>

    <!-- Main 2-column grid: Cards + Inspector -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <!-- Service Cards -->
      <div ref="cardsContainer" class="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          v-for="srv in filteredServices"
          :key="srv.id"
          @click="selectService(srv.id)"
          class="service-card text-left group relative rounded-2xl p-4 bg-white border transition-all duration-200 cursor-pointer"
          :class="[
            selectedId === srv.id
              ? `ring-2 ${srv.ringColor} border-transparent shadow-md`
              : relatedIds.has(srv.id)
                ? 'border-indigo-200 shadow-sm hover:shadow-md'
                : 'border-slate-200/90 opacity-75 hover:opacity-100 hover:shadow-sm',
          ]"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-3">
              <div
                class="w-11 h-11 rounded-xl bg-gradient-to-br text-white flex items-center justify-center shadow-sm shrink-0 group-hover:scale-105 transition-transform"
                :class="srv.gradient"
              >
                <i :class="srv.icon" class="text-lg"></i>
              </div>
              <div>
                <div class="font-bold text-slate-900 leading-tight">{{ srv.shortName }}</div>
                <div class="text-xs text-slate-500 mt-0.5">{{ srv.role }}</div>
              </div>
            </div>
            <span
              class="px-2 py-0.5 text-[11px] font-mono font-semibold rounded-lg border shrink-0"
              :class="srv.badgeBg"
            >
              :{{ srv.port }}
            </span>
          </div>

          <p class="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
            {{ srv.summary }}
          </p>

          <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span class="font-medium text-slate-500">{{ srv.stack }}</span>
            <span
              v-if="selectedId === srv.id"
              class="text-indigo-600 font-semibold flex items-center gap-1"
            >
              <i class="fa-solid fa-circle-dot text-[9px]"></i> Aktif
            </span>
            <span
              v-else-if="relatedIds.has(srv.id)"
              class="text-emerald-600 font-semibold flex items-center gap-1"
            >
              <i class="fa-solid fa-link text-[9px]"></i> Terhubung
            </span>
          </div>
        </button>
      </div>

      <!-- Inspector Panel -->
      <div
        ref="inspectorRef"
        class="xl:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-20"
      >
        <!-- Header gradient -->
        <div class="p-5 bg-gradient-to-r text-white" :class="selectedService.gradient">
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center text-xl">
                <i :class="selectedService.icon"></i>
              </div>
              <div>
                <span class="text-[11px] uppercase tracking-wider font-semibold bg-black/20 px-2 py-0.5 rounded-full">
                  {{ selectedService.category }}
                </span>
                <h3 class="text-xl font-extrabold mt-1">{{ selectedService.name }}</h3>
                <p class="text-xs text-white/90">{{ selectedService.stack }}</p>
              </div>
            </div>
            <button
              @click="copyWithToast(selectedService.localUrl, 'URL ' + selectedService.shortName)"
              class="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-mono font-semibold backdrop-blur transition cursor-pointer flex items-center gap-1.5"
              title="Salin URL lokal"
            >
              <i class="fa-regular fa-copy"></i>
              :{{ selectedService.port }}
            </button>
          </div>
        </div>

        <!-- Body -->
        <div class="p-5 space-y-5 text-sm">
          <p class="text-slate-700 leading-relaxed">{{ selectedService.summary }}</p>

          <!-- Connections -->
          <div>
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              <i class="fa-solid fa-arrows-left-right mr-1"></i> Koneksi Langsung
            </h4>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="(conn, idx) in relatedConnections"
                :key="idx"
                @click="selectService(conn.from === selectedId ? conn.to : conn.from)"
                class="px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <span class="font-semibold text-slate-700">
                  {{ conn.from === selectedId ? '→ ' + getServiceName(conn.to) : '← ' + getServiceName(conn.from) }}
                </span>
                <span class="text-[11px] text-slate-500">({{ conn.label }})</span>
              </button>
            </div>
          </div>

          <!-- Key features -->
          <div>
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              <i class="fa-solid fa-sparkles mr-1"></i> Tanggung Jawab Utama
            </h4>
            <ul class="space-y-1.5">
              <li
                v-for="(feat, i) in selectedService.keyFeatures"
                :key="i"
                class="flex items-start gap-2 text-xs text-slate-700"
              >
                <i class="fa-solid fa-circle-check text-emerald-500 mt-0.5 shrink-0"></i>
                <span>{{ feat }}</span>
              </li>
            </ul>
          </div>

          <!-- Env highlights -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400">
                <i class="fa-solid fa-gear mr-1"></i> Konfigurasi Kunci (.env)
              </h4>
              <button
                @click="copyWithToast(selectedService.envHighlights.join('\n'), 'Env ' + selectedService.shortName)"
                class="text-xs text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
              >
                <i class="fa-regular fa-copy mr-1"></i>Salin
              </button>
            </div>
            <pre class="bg-slate-900 text-sky-300 rounded-xl p-3 text-xs font-mono overflow-x-auto leading-relaxed">{{ selectedService.envHighlights.join('\n') }}</pre>
          </div>

          <!-- Entry points -->
          <div>
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              <i class="fa-solid fa-folder-tree mr-1"></i> File Penting
            </h4>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="ep in selectedService.entryPoints"
                :key="ep"
                class="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono text-[11px]"
              >
                {{ ep }}
              </span>
            </div>
          </div>

          <!-- Gotchas -->
          <div
            v-if="selectedService.gotchas?.length"
            class="rounded-xl bg-amber-50 border border-amber-200 p-3.5"
          >
            <h4 class="text-xs font-bold text-amber-800 flex items-center gap-1.5 mb-1.5">
              <i class="fa-solid fa-triangle-exclamation"></i> Catatan Penting (Gotchas)
            </h4>
            <ul class="space-y-1 text-xs text-amber-900">
              <li v-for="(g, i) in selectedService.gotchas" :key="i" class="flex items-start gap-1.5">
                <span>•</span>
                <span>{{ g }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
