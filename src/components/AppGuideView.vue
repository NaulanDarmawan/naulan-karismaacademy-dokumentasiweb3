<script setup>
import { computed } from 'vue';
import { APP_GUIDES } from '../data/navigationAndGuides.js';
import { copyWithToast } from '../utils/alerts.js';

const props = defineProps({
  guideId: {
    type: String,
    required: true,
  },
});

const guide = computed(() => APP_GUIDES[props.guideId] || APP_GUIDES['app-cms']);

const groupedFiles = computed(() => {
  const groups = {};
  for (const file of guide.value.keyFiles || []) {
    const g = file.group || 'Umum';
    if (!groups[g]) groups[g] = [];
    groups[g].push(file);
  }
  return groups;
});
</script>

<template>
  <div class="space-y-6 max-w-5xl">
    <!-- App Hero Banner -->
    <div class="rounded-2xl bg-gradient-to-r text-white p-6 shadow-sm" :class="guide.gradient">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-start gap-4">
          <div class="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-2xl shrink-0">
            <i :class="guide.icon"></i>
          </div>
          <div>
            <div class="text-xs font-mono bg-black/20 inline-block px-2.5 py-0.5 rounded-full">
              {{ guide.stack }}
            </div>
            <h2 class="text-2xl font-extrabold mt-1.5">{{ guide.title }}</h2>
            <p class="text-sm text-white/90 mt-1">{{ guide.subtitle }}</p>
          </div>
        </div>

        <button
          @click="copyWithToast(guide.localUrl, 'URL ' + guide.id)"
          class="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-mono font-bold backdrop-blur cursor-pointer transition shrink-0 self-start sm:self-center"
        >
          <i class="fa-regular fa-copy mr-1.5"></i>{{ guide.localUrl }}
        </button>
      </div>
    </div>

    <!-- Apa itu & Kenapa diperlukan -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
        <h3 class="font-bold text-slate-900 flex items-center gap-2 text-base">
          <i class="fa-solid fa-circle-question text-indigo-500"></i>
          Apa Fungsi Aplikasi Ini?
        </h3>
        <p class="text-sm text-slate-700 leading-relaxed">{{ guide.whatIsIt }}</p>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
        <h3 class="font-bold text-slate-900 flex items-center gap-2 text-base">
          <i class="fa-solid fa-lightbulb text-amber-500"></i>
          Kenapa Dibutuhkan di Ekosistem?
        </h3>
        <p class="text-sm text-slate-700 leading-relaxed">{{ guide.whyNeeded }}</p>
      </div>
    </div>

    <!-- Cara Terhubung -->
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
      <h3 class="font-bold text-slate-900 flex items-center gap-2 text-base">
        <i class="fa-solid fa-link text-emerald-500"></i>
        Bagaimana Aplikasi Ini Terhubung dengan Bagian Lain?
      </h3>
      <ul class="space-y-2">
        <li
          v-for="(conn, idx) in guide.howItConnects"
          :key="idx"
          class="flex items-start gap-2.5 text-sm text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-200/70"
        >
          <span class="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
            {{ idx + 1 }}
          </span>
          <span class="leading-relaxed">{{ conn }}</span>
        </li>
      </ul>
    </div>

    <!-- Peta Struktur Folder -->
    <div v-if="guide.folderMap?.length" class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
      <h3 class="font-bold text-slate-900 flex items-center gap-2 text-base">
        <i class="fa-solid fa-folder-tree text-amber-500"></i>
        Struktur Folder Utama
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          v-for="item in guide.folderMap"
          :key="item.folder"
          class="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
        >
          <code class="font-mono text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
            {{ item.folder }}
          </code>
          <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">{{ item.desc }}</p>
        </div>
      </div>
    </div>

    <!-- Modul Utama -->
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
      <h3 class="font-bold text-slate-900 flex items-center gap-2 text-base">
        <i class="fa-solid fa-layer-group text-violet-500"></i>
        Fitur &amp; Modul Utama di Dalamnya
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          v-for="mod in guide.modules"
          :key="mod.name"
          class="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
        >
          <div class="font-bold text-sm text-slate-900">{{ mod.name }}</div>
          <p class="text-xs text-slate-600 mt-1 leading-relaxed">{{ mod.desc }}</p>
        </div>
      </div>
    </div>

    <!-- Key Files (Grouped) -->
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="font-bold text-slate-900 flex items-center gap-2 text-base">
          <i class="fa-solid fa-folder-open text-sky-500"></i>
          Lokasi File Penting untuk Dipelajari
        </h3>
        <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
          {{ guide.keyFiles.length }} File Kunci
        </span>
      </div>

      <div v-for="(files, groupName) in groupedFiles" :key="groupName" class="space-y-2">
        <div class="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
          {{ groupName }}
        </div>
        <div class="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
          <div
            v-for="file in files"
            :key="file.path"
            class="p-3 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <div>
              <code class="font-mono text-xs font-bold text-indigo-700">{{ file.path }}</code>
              <p class="text-xs text-slate-600 mt-0.5">{{ file.desc }}</p>
            </div>
            <button
              @click="copyWithToast(file.path, 'Path File')"
              class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-xs font-semibold text-slate-600 hover:text-indigo-700 cursor-pointer shrink-0 self-start sm:self-center"
            >
              <i class="fa-regular fa-copy mr-1"></i>Salin Path
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Tips & Catatan Lokal -->
    <div class="rounded-2xl bg-amber-50 border border-amber-200 p-5 space-y-2.5">
      <h3 class="font-bold text-amber-900 flex items-center gap-2 text-sm">
        <i class="fa-solid fa-triangle-exclamation"></i>
        Hal Penting yang Perlu Diingat di Laptopmu
      </h3>
      <ul class="space-y-1.5 text-xs text-amber-900 leading-relaxed">
        <li v-for="(tip, i) in guide.tips" :key="i" class="flex items-start gap-2">
          <i class="fa-solid fa-check text-amber-600 mt-0.5"></i>
          <span>{{ tip }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>
