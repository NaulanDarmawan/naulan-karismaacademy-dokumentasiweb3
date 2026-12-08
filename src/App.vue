<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import gsap from 'gsap';
import OverviewIntro from './components/OverviewIntro.vue';
import ArchitectureMap from './components/ArchitectureMap.vue';
import AppGuideView from './components/AppGuideView.vue';
import FlowSimulator from './components/FlowSimulator.vue';
import EndpointExplorer from './components/EndpointExplorer.vue';
import DatabaseErdView from './components/DatabaseErdView.vue';
import InfraGuideView from './components/InfraGuideView.vue';
import RunbookView from './components/RunbookView.vue';
import { MENU_GROUPS } from './data/navigationAndGuides.js';

const validPageIds = new Set(MENU_GROUPS.flatMap((g) => g.items.map((i) => i.id)));

function getPageFromHash() {
  if (typeof window === 'undefined') return 'overview-intro';
  const raw = window.location.hash.replace(/^#/, '').trim();
  return validPageIds.has(raw) ? raw : 'overview-intro';
}

const activePage = ref(getPageFromHash());
const openGroups = ref(['overview', 'apps', 'flows', 'reference']);
const mobileMenuOpen = ref(false);
const viewRef = ref(null);

const isStaticHosted = computed(() => {
  if (typeof window === 'undefined') return false;
  return (
    window.location.protocol === 'https:' &&
    !['localhost', '127.0.0.1'].includes(window.location.hostname)
  );
});

const currentMenuInfo = computed(() => {
  for (const g of MENU_GROUPS) {
    const found = g.items.find((i) => i.id === activePage.value);
    if (found) return { group: g, item: found };
  }
  return { group: MENU_GROUPS[0], item: MENU_GROUPS[0].items[0] };
});

function toggleGroup(groupId) {
  if (openGroups.value.includes(groupId)) {
    openGroups.value = openGroups.value.filter((id) => id !== groupId);
  } else {
    openGroups.value = [...openGroups.value, groupId];
  }
}

function navigateTo(pageId) {
  const target = validPageIds.has(pageId) ? pageId : 'overview-intro';
  activePage.value = target;
  mobileMenuOpen.value = false;
  if (typeof window !== 'undefined' && window.location.hash !== `#${target}`) {
    window.location.hash = `#${target}`;
  }
  const parentGroup = MENU_GROUPS.find((g) => g.items.some((i) => i.id === target));
  if (parentGroup && !openGroups.value.includes(parentGroup.id)) {
    openGroups.value = [...openGroups.value, parentGroup.id];
  }
}

function onHashChange() {
  const nextPage = getPageFromHash();
  if (nextPage !== activePage.value) {
    navigateTo(nextPage);
  }
}

onMounted(() => {
  window.addEventListener('hashchange', onHashChange);
});

onUnmounted(() => {
  window.removeEventListener('hashchange', onHashChange);
});

const activeFlowId = computed(() => {
  if (!activePage.value.startsWith('flow-')) return 'catalog';
  return activePage.value.replace('flow-', '');
});

watch(activePage, async () => {
  await nextTick();
  if (viewRef.value) {
    gsap.fromTo(
      viewRef.value,
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.24, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
  }
});
</script>

<template>
  <div class="min-h-screen flex bg-slate-50 text-slate-800">
    <!-- Mobile Backdrop -->
    <div
      v-if="mobileMenuOpen"
      @click="mobileMenuOpen = false"
      class="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
    ></div>

    <!-- Left Sidebar -->
    <aside
      class="fixed lg:sticky top-0 left-0 z-50 h-screen w-76 shrink-0 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200"
      :class="mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'"
    >
      <!-- Sidebar Brand -->
      <div class="p-4 border-b border-slate-100 flex items-center justify-between">
        <button @click="navigateTo('overview-intro')" class="flex items-center gap-3 text-left cursor-pointer">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-rose-500 text-white flex items-center justify-center shadow-sm shrink-0">
            <i class="fa-solid fa-compass-drafting text-lg"></i>
          </div>
          <div>
            <div class="font-extrabold text-sm text-slate-900 leading-tight">Karisma Docs</div>
            <div class="text-[11px] text-slate-500">Panduan Sistem Terintegrasi</div>
          </div>
        </button>

        <button
          @click="mobileMenuOpen = false"
          class="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
        >
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <!-- Sidebar Menu + Submenus -->
      <nav class="flex-1 overflow-y-auto p-3 space-y-2">
        <div v-for="group in MENU_GROUPS" :key="group.id" class="space-y-1">
          <!-- Group Header (Parent Menu) -->
          <button
            @click="toggleGroup(group.id)"
            class="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider text-slate-600 hover:bg-slate-100/80 transition cursor-pointer"
          >
            <span class="flex items-center gap-2">
              <i :class="[group.icon, group.accent]"></i>
              <span>{{ group.label }}</span>
            </span>
            <i
              class="fa-solid fa-chevron-down text-[10px] text-slate-400 transition-transform duration-200"
              :class="openGroups.includes(group.id) ? 'rotate-180' : ''"
            ></i>
          </button>

          <!-- Submenus -->
          <div v-show="openGroups.includes(group.id)" class="pl-2 space-y-0.5">
            <button
              v-for="item in group.items"
              :key="item.id"
              @click="navigateTo(item.id)"
              class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] transition cursor-pointer text-left"
              :class="
                activePage === item.id
                  ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-200/80 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
              "
            >
              <span class="flex items-center gap-2.5 truncate">
                <i
                  :class="item.icon"
                  class="w-4 text-center text-xs shrink-0"
                ></i>
                <span class="truncate">{{ item.label }}</span>
              </span>
              <span
                v-if="item.port"
                class="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0"
              >
                {{ item.port }}
              </span>
              <span
                v-else-if="item.badge"
                class="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 shrink-0"
              >
                {{ item.badge }}
              </span>
            </button>
          </div>
        </div>
      </nav>

      <!-- Sidebar Footer -->
      <div class="p-3.5 border-t border-slate-100 bg-slate-50/70 text-[11px] text-slate-500 space-y-1">
        <div class="flex items-center gap-1.5 font-semibold text-emerald-700">
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>5 Aplikasi + 3 Infra Aktif</span>
        </div>
        <div>
          {{ isStaticHosted ? 'GitHub Pages • Mode Simulasi Aktif' : 'Lokal Dev: MySQL • Redis • MinIO' }}
        </div>
      </div>
    </aside>

    <!-- Main Area -->
    <div class="flex-1 min-w-0 flex flex-col">
      <!-- Slim Top Header (Breadcrumb & Mobile Toggle) -->
      <header class="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <button
            @click="mobileMenuOpen = true"
            class="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <i class="fa-solid fa-bars"></i>
          </button>

          <div class="flex items-center gap-2 text-xs sm:text-sm truncate">
            <span class="text-slate-400 font-medium hidden sm:inline">{{ currentMenuInfo.group.label }}</span>
            <i class="fa-solid fa-chevron-right text-[10px] text-slate-300 hidden sm:inline"></i>
            <span class="font-bold text-slate-900 truncate flex items-center gap-2">
              <i :class="[currentMenuInfo.item.icon, currentMenuInfo.group.accent]"></i>
              {{ currentMenuInfo.item.label }}
            </span>
          </div>
        </div>

        <div class="hidden md:flex items-center gap-1.5 text-[11px] font-mono">
          <span class="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">CMS :8000</span>
          <span class="px-2 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200">API :3002</span>
          <span class="px-2 py-1 rounded-lg bg-violet-50 text-violet-700 border border-violet-200">Hybrid :3003</span>
          <span class="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200">Web :3000</span>
          <span class="px-2 py-1 rounded-lg bg-pink-50 text-pink-700 border border-pink-200">Vite :5173</span>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 px-4 sm:px-8 py-6 bg-gradient-to-br from-slate-50 via-indigo-50/20 to-rose-50/20">
        <div ref="viewRef">
          <OverviewIntro v-if="activePage === 'overview-intro'" @navigate="navigateTo" />
          <ArchitectureMap v-else-if="activePage === 'overview-map'" />
          <AppGuideView v-else-if="activePage.startsWith('app-')" :guide-id="activePage" />
          <FlowSimulator v-else-if="activePage.startsWith('flow-')" :flow-id="activeFlowId" />
          <EndpointExplorer v-else-if="activePage === 'ref-endpoints'" />
          <DatabaseErdView v-else-if="activePage === 'ref-database'" />
          <InfraGuideView v-else-if="activePage === 'ref-infra'" />
          <RunbookView v-else-if="activePage === 'ref-runbook'" />
        </div>
      </main>
    </div>
  </div>
</template>
