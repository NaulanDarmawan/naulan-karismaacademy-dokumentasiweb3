<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import gsap from 'gsap';
import { ERD_DOMAINS, ERD_SCENARIOS } from '../data/databaseErd.js';
import { copyWithToast, showJsonModal, toastSuccess } from '../utils/alerts.js';

const activeDomainId = ref(ERD_DOMAINS[0].id);
const selectedTableName = ref(ERD_DOMAINS[0].tables[0].name);
const tableSearch = ref('');

// Interactive Scenario Simulator state
const activeScenarioId = ref(ERD_SCENARIOS[0].id);
const activeSimStepIdx = ref(-1); // -1 means scenario simulator inactive
const isAutoPlaying = ref(false);
let simTimer = null;

// SVG Dynamic Lines state
const canvasWrapperRef = ref(null);
const tableRefs = ref({});
const svgSize = ref({ w: 800, h: 480 });
const computedLines = ref([]);

const activeDomain = computed(
  () => ERD_DOMAINS.find((d) => d.id === activeDomainId.value) || ERD_DOMAINS[0]
);

const selectedTable = computed(
  () =>
    activeDomain.value.tables.find((t) => t.name === selectedTableName.value) ||
    activeDomain.value.tables[0]
);

const activeScenario = computed(
  () => ERD_SCENARIOS.find((s) => s.id === activeScenarioId.value) || ERD_SCENARIOS[0]
);

const activeSimStep = computed(() =>
  activeSimStepIdx.value >= 0 ? activeScenario.value.steps[activeSimStepIdx.value] : null
);

// Connected tables for selectedTable highlighting
const connectedTableNames = computed(() => {
  const set = new Set([selectedTable.value.name]);
  for (const edge of activeDomain.value.edges) {
    if (edge.from === selectedTable.value.name) set.add(edge.to);
    if (edge.to === selectedTable.value.name) set.add(edge.from);
  }
  return set;
});

// Global table search across all 4 domains
const searchMatches = computed(() => {
  const q = tableSearch.value.trim().toLowerCase();
  if (!q) return [];
  const res = [];
  for (const dom of ERD_DOMAINS) {
    for (const tbl of dom.tables) {
      if (
        tbl.name.toLowerCase().includes(q) ||
        tbl.role.toLowerCase().includes(q) ||
        tbl.columns.some((c) => c.name.toLowerCase().includes(q))
      ) {
        res.push({ domainId: dom.id, domainName: dom.name, table: tbl });
      }
    }
  }
  return res;
});

function setTableRef(name, el) {
  if (el) tableRefs.value[name] = el;
}

function getTable(name) {
  return activeDomain.value.tables.find((t) => t.name === name);
}

function selectDomain(id) {
  stopSimulation();
  activeDomainId.value = id;
  const dom = ERD_DOMAINS.find((d) => d.id === id);
  if (dom?.tables?.length) {
    selectedTableName.value = dom.tables[0].name;
  }
}

function selectTable(name) {
  selectedTableName.value = name;
}

function jumpToTable(domainId, tableName) {
  if (activeDomainId.value !== domainId) {
    activeDomainId.value = domainId;
  }
  nextTick(() => {
    selectedTableName.value = tableName;
    recalcEdges();
    toastSuccess(`Fokus ke tabel ${tableName}`);
  });
}

// Scenario Simulation Controls
function startScenario(scenarioId) {
  stopAutoPlay();
  activeScenarioId.value = scenarioId;
  const sc = ERD_SCENARIOS.find((s) => s.id === scenarioId);
  if (!sc) return;
  activeDomainId.value = sc.domainId;
  activeSimStepIdx.value = 0;
  nextTick(() => {
    selectedTableName.value = sc.steps[0].table;
    recalcEdges();
    pulseTableCard(sc.steps[0].table);
  });
}

function nextSimStep() {
  if (activeSimStepIdx.value < 0) {
    startScenario(activeScenarioId.value);
    return;
  }
  if (activeSimStepIdx.value < activeScenario.value.steps.length - 1) {
    activeSimStepIdx.value += 1;
  } else {
    activeSimStepIdx.value = 0;
  }
}

function prevSimStep() {
  if (activeSimStepIdx.value > 0) {
    activeSimStepIdx.value -= 1;
  }
}

function toggleAutoPlay() {
  if (isAutoPlaying.value) {
    stopAutoPlay();
    return;
  }
  if (activeSimStepIdx.value < 0) {
    startScenario(activeScenarioId.value);
  }
  isAutoPlaying.value = true;
  simTimer = setInterval(() => {
    if (activeSimStepIdx.value < activeScenario.value.steps.length - 1) {
      activeSimStepIdx.value += 1;
    } else {
      stopAutoPlay();
    }
  }, 2800);
}

function stopAutoPlay() {
  isAutoPlaying.value = false;
  if (simTimer) {
    clearInterval(simTimer);
    simTimer = null;
  }
}

function stopSimulation() {
  stopAutoPlay();
  activeSimStepIdx.value = -1;
}

function pulseTableCard(tableName) {
  const el = tableRefs.value[tableName];
  if (el) {
    gsap.fromTo(
      el,
      { scale: 0.97 },
      { scale: 1.03, duration: 0.25, yoyo: true, repeat: 1, ease: 'power1.inOut' }
    );
  }
}

function recalcEdges() {
  const wrap = canvasWrapperRef.value;
  if (!wrap) return;
  const wrapRect = wrap.getBoundingClientRect();
  svgSize.value = {
    w: Math.max(wrap.scrollWidth, wrapRect.width),
    h: Math.max(wrap.scrollHeight, wrapRect.height),
  };

  const lines = [];
  for (const edge of activeDomain.value.edges) {
    const fromEl = tableRefs.value[edge.from];
    const toEl = tableRefs.value[edge.to];
    if (!fromEl || !toEl) continue;

    const r1 = fromEl.getBoundingClientRect();
    const r2 = toEl.getBoundingClientRect();

    const x1c = r1.left - wrapRect.left + r1.width / 2;
    const y1c = r1.top - wrapRect.top + r1.height / 2;
    const x2c = r2.left - wrapRect.left + r2.width / 2;
    const y2c = r2.top - wrapRect.top + r2.height / 2;

    // Connect from closest horizontal or vertical edge
    let x1 = x1c;
    let y1 = y1c;
    let x2 = x2c;
    let y2 = y2c;

    if (Math.abs(x2c - x1c) >= Math.abs(y2c - y1c)) {
      if (x2c >= x1c) {
        x1 = r1.right - wrapRect.left;
        x2 = r2.left - wrapRect.left;
      } else {
        x1 = r1.left - wrapRect.left;
        x2 = r2.right - wrapRect.left;
      }
    } else {
      if (y2c >= y1c) {
        y1 = r1.bottom - wrapRect.top;
        y2 = r2.top - wrapRect.top;
      } else {
        y1 = r1.top - wrapRect.top;
        y2 = r2.bottom - wrapRect.top;
      }
    }

    const dx = (x2 - x1) * 0.45;
    const path = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;

    const isHighlighted =
      edge.from === selectedTable.value.name || edge.to === selectedTable.value.name;

    lines.push({
      key: `${edge.from}-${edge.to}`,
      from: edge.from,
      to: edge.to,
      label: edge.label,
      path,
      mx,
      my,
      isHighlighted,
    });
  }
  computedLines.value = lines;
}

watch([activeDomainId, selectedTableName], async () => {
  await nextTick();
  recalcEdges();
});

watch(activeSimStepIdx, async (idx) => {
  if (idx >= 0) {
    const st = activeScenario.value.steps[idx];
    if (st) {
      if (activeDomainId.value !== activeScenario.value.domainId) {
        activeDomainId.value = activeScenario.value.domainId;
      }
      await nextTick();
      selectedTableName.value = st.table;
      recalcEdges();
      pulseTableCard(st.table);
    }
  }
});

let resizeObserver = null;
onMounted(() => {
  nextTick(() => recalcEdges());
  window.addEventListener('resize', recalcEdges);
  if (window.ResizeObserver && canvasWrapperRef.value) {
    resizeObserver = new ResizeObserver(() => recalcEdges());
    resizeObserver.observe(canvasWrapperRef.value);
  }
});

onUnmounted(() => {
  stopAutoPlay();
  window.removeEventListener('resize', recalcEdges);
  if (resizeObserver) resizeObserver.disconnect();
});
</script>

<template>
  <div class="space-y-6">
    <!-- Top Header + Global Table Search -->
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold text-slate-900 flex items-center gap-2.5">
          <span class="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
            <i class="fa-solid fa-diagram-project"></i>
          </span>
          Diagram Relasi Database (ERD) &amp; Simulasi Jejak Data
        </h2>
        <p class="text-sm text-slate-600 mt-1">
          Setiap kotak mewakili <strong>1 tabel nyata</strong> di MySQL <code class="px-1.5 py-0.5 rounded bg-slate-100 text-xs">karisma_bootcamp</code>.
          Klik tabel untuk menyorot relasinya, klik <strong>FK</strong> untuk melompat ke tabel induk, atau jalankan simulasi SQL di bawah.
        </p>
      </div>

      <div class="relative w-full lg:w-72 shrink-0">
        <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
        <input
          v-model="tableSearch"
          type="text"
          placeholder="Cari nama tabel / kolom..."
          class="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-400 focus:outline-none text-xs"
        />
        <div
          v-if="searchMatches.length"
          class="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-30 max-h-60 overflow-y-auto divide-y divide-slate-100"
        >
          <button
            v-for="m in searchMatches"
            :key="m.domainId + m.table.name"
            @click="jumpToTable(m.domainId, m.table.name); tableSearch = ''"
            class="w-full text-left px-3 py-2 hover:bg-indigo-50 cursor-pointer"
          >
            <div class="font-mono text-xs font-bold text-slate-900">{{ m.table.name }}</div>
            <div class="text-[10px] text-slate-500">{{ m.domainName }} • {{ m.table.role }}</div>
          </button>
        </div>
      </div>
    </div>

    <!-- Interactive SQL / Data-Flow Simulator Bar -->
    <div class="bg-white rounded-2xl border border-indigo-200 shadow-sm overflow-hidden">
      <div class="px-5 py-3.5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div class="text-[11px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
            <i class="fa-solid fa-play-circle"></i>
            Simulasi Interaktif: Bagaimana Data Mengalir Antar Tabel?
          </div>
          <div class="text-xs text-slate-300 mt-0.5">
            Pilih skenario nyata untuk melihat urutan tabel mana saja yang terisi dan query SQL-nya.
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="sc in ERD_SCENARIOS"
            :key="sc.id"
            @click="startScenario(sc.id)"
            class="px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer border"
            :class="
              activeSimStep && activeScenarioId === sc.id
                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-sm'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
            "
          >
            {{ sc.badge }}
          </button>
        </div>
      </div>

      <!-- Active Simulation Step Panel -->
      <div v-if="activeSimStep" class="p-4 bg-indigo-50/50 border-b border-indigo-100 space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="text-xs font-extrabold text-indigo-700">
              {{ activeScenario.title }} — Langkah {{ activeSimStepIdx + 1 }} / {{ activeScenario.steps.length }}
            </span>
            <p class="text-sm font-semibold text-slate-900 mt-0.5">{{ activeSimStep.action }}</p>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <button
              @click="prevSimStep"
              :disabled="activeSimStepIdx <= 0"
              class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 text-xs font-semibold cursor-pointer"
            >
              <i class="fa-solid fa-chevron-left"></i>
            </button>
            <button
              @click="toggleAutoPlay"
              class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
            >
              <i :class="isAutoPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play'"></i>
              {{ isAutoPlaying ? 'Jeda' : 'Auto Play' }}
            </button>
            <button
              @click="nextSimStep"
              class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold cursor-pointer"
            >
              <i class="fa-solid fa-chevron-right"></i>
            </button>
            <button
              @click="stopSimulation"
              class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold cursor-pointer"
              title="Tutup simulasi"
            >
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <div class="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-1">
              <span>Query SQL di Belakang Layar (Tabel: <code class="text-indigo-700">{{ activeSimStep.table }}</code>)</span>
              <button @click="copyWithToast(activeSimStep.sql, 'Query SQL')" class="text-indigo-600 cursor-pointer">
                Salin SQL
              </button>
            </div>
            <pre class="bg-slate-900 text-amber-300 rounded-xl p-3 text-xs font-mono overflow-x-auto leading-relaxed">{{ activeSimStep.sql }}</pre>
          </div>

          <div>
            <div class="text-[11px] font-bold text-slate-500 mb-1">Contoh Data Row yang Terbentuk / Terbaca</div>
            <pre class="bg-slate-800 text-emerald-300 rounded-xl p-3 text-xs font-mono overflow-x-auto leading-relaxed">{{ activeSimStep.sampleRow }}</pre>
          </div>
        </div>
      </div>
    </div>

    <!-- Domain Tabs -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <button
        v-for="dom in ERD_DOMAINS"
        :key="dom.id"
        @click="selectDomain(dom.id)"
        class="text-left p-4 rounded-2xl border transition cursor-pointer"
        :class="
          activeDomainId === dom.id
            ? 'bg-white border-transparent ring-2 ring-sky-500 shadow-md'
            : 'bg-white/80 border-slate-200 hover:bg-white'
        "
      >
        <div class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border mb-2" :class="dom.badge">
          {{ dom.tables.length }} Tabel
        </div>
        <div class="font-bold text-sm text-slate-900">{{ dom.name }}</div>
        <p class="text-xs text-slate-500 mt-1 line-clamp-2">{{ dom.summary }}</p>
      </button>
    </div>

    <!-- Visual ERD Diagram (Dynamic SVG + Structured Columns) + Table Inspector -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <!-- Structured Multi-Column ERD Diagram -->
      <div class="xl:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="px-5 py-3 bg-gradient-to-r text-white flex flex-wrap items-center justify-between gap-2" :class="activeDomain.color">
          <span class="font-bold text-sm">{{ activeDomain.name }}</span>
          <div class="flex items-center gap-2 text-[11px]">
            <span class="bg-black/20 px-2.5 py-0.5 rounded-full">PK = Primary Key</span>
            <span class="bg-black/20 px-2.5 py-0.5 rounded-full">FK = Foreign Key</span>
          </div>
        </div>

        <div class="p-4 sm:p-6 bg-slate-50/70 overflow-x-auto">
          <div ref="canvasWrapperRef" class="relative min-w-[640px]">
            <!-- Dynamic SVG Edges Layer -->
            <svg
              class="absolute inset-0 pointer-events-none z-0"
              :width="svgSize.w"
              :height="svgSize.h"
            >
              <defs>
                <marker id="arrow-muted" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                  <polygon points="0 0, 7 3.5, 0 7" fill="#94a3b8" />
                </marker>
                <marker id="arrow-active" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <polygon points="0 0, 8 4, 0 8" fill="#4f46e5" />
                </marker>
              </defs>
              <path
                v-for="line in computedLines"
                :key="line.key"
                :d="line.path"
                fill="none"
                :stroke="line.isHighlighted ? '#4f46e5' : '#cbd5e1'"
                :stroke-width="line.isHighlighted ? 2.4 : 1.4"
                :stroke-dasharray="line.isHighlighted ? '' : '5,4'"
                :marker-end="line.isHighlighted ? 'url(#arrow-active)' : 'url(#arrow-muted)'"
              />
            </svg>

            <!-- Edge Labels for Highlighted Lines -->
            <template v-for="line in computedLines" :key="'lbl-' + line.key">
              <span
                v-if="line.isHighlighted"
                class="absolute -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-mono font-bold shadow-sm pointer-events-none z-20 whitespace-nowrap"
                :style="{ left: line.mx + 'px', top: line.my + 'px' }"
              >
                {{ line.label }}
              </span>
            </template>

            <!-- Structured Grid of Table Cards -->
            <div
              class="relative z-10 grid gap-8 items-center"
              :style="{ gridTemplateColumns: `repeat(${activeDomain.columnsLayout.length}, minmax(185px, 1fr))` }"
            >
              <div
                v-for="(colGroup, colIdx) in activeDomain.columnsLayout"
                :key="colIdx"
                class="space-y-5"
              >
                <template v-for="tName in colGroup" :key="tName">
                  <div
                    v-if="getTable(tName)"
                    :ref="(el) => setTableRef(tName, el)"
                    @click="selectTable(tName)"
                    class="rounded-xl bg-white border transition-all cursor-pointer overflow-hidden shadow-xs"
                    :class="[
                      selectedTableName === tName
                        ? 'ring-2 ring-indigo-600 border-indigo-500 shadow-lg'
                        : connectedTableNames.has(tName)
                          ? 'border-indigo-300 shadow-sm'
                          : 'border-slate-200 opacity-65 hover:opacity-100',
                    ]"
                  >
                    <!-- Table Title Bar -->
                    <div
                      class="px-3 py-2 flex items-center justify-between gap-2 border-b"
                      :class="
                        selectedTableName === tName
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : activeSimStep?.table === tName
                            ? 'bg-amber-400 text-slate-950 border-amber-400'
                            : 'bg-slate-800 text-white border-slate-800'
                      "
                    >
                      <span class="font-mono text-xs font-extrabold truncate">
                        <i class="fa-solid fa-table mr-1.5 text-[10px] opacity-80"></i>{{ tName }}
                      </span>
                      <span
                        v-if="activeSimStep?.table === tName"
                        class="text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-slate-900 text-amber-300 shrink-0"
                      >
                        Aktif
                      </span>
                    </div>

                    <!-- Columns Preview -->
                    <div class="divide-y divide-slate-100 text-[11px]">
                      <div
                        v-for="col in getTable(tName).columns.slice(0, 6)"
                        :key="col.name"
                        class="px-3 py-1 flex items-center justify-between gap-2"
                      >
                        <span class="font-mono text-slate-800 truncate flex items-center gap-1.5">
                          <span
                            v-if="col.key === 'PK'"
                            class="px-1 py-0.2 rounded bg-amber-100 text-amber-800 font-bold text-[9px]"
                          >
                            PK
                          </span>
                          <span
                            v-else-if="col.key === 'FK'"
                            class="px-1 py-0.2 rounded bg-indigo-100 text-indigo-700 font-bold text-[9px]"
                          >
                            FK
                          </span>
                          <span v-else class="w-4 inline-block text-center text-slate-300">•</span>
                          <span :class="col.key ? 'font-bold' : ''">{{ col.name }}</span>
                        </span>
                        <span class="text-[10px] text-slate-400 font-mono shrink-0">{{ col.type.split(' ')[0] }}</span>
                      </div>
                      <div
                        v-if="getTable(tName).columns.length > 6"
                        class="px-3 py-1 text-[10px] text-indigo-600 font-semibold bg-slate-50"
                      >
                        +{{ getTable(tName).columns.length - 6 }} kolom lainnya...
                      </div>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Detailed Selected Table Inspector -->
      <div class="xl:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 sticky top-20">
        <div class="flex items-start justify-between gap-2">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              {{ selectedTable.role }}
            </span>
            <h3 class="text-xl font-extrabold font-mono text-slate-900 mt-0.5">
              {{ selectedTable.name }}
            </h3>
          </div>
          <button
            @click="
              showJsonModal(
                'Detail Tabel ' + selectedTable.name,
                selectedTable.columns.map((c) => `${c.key ? '[' + c.key + '] ' : ''}${c.name} : ${c.type}${c.ref ? ' -> ' + c.ref : ''}`).join('\n')
              )
            "
            class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-xs font-semibold text-indigo-700 cursor-pointer shrink-0"
          >
            <i class="fa-solid fa-expand mr-1"></i>Popup
          </button>
        </div>

        <p class="text-xs text-slate-600 leading-relaxed">{{ selectedTable.desc }}</p>

        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <span class="font-bold text-slate-500 block mb-0.5">Dipakai Oleh:</span>
          <span class="font-semibold text-slate-800">{{ selectedTable.usedBy }}</span>
        </div>

        <!-- Complete Column List with Clickable FK Jumps -->
        <div>
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Semua Kolom ({{ selectedTable.columns.length }})
          </h4>
          <div class="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-64 overflow-y-auto">
            <div
              v-for="col in selectedTable.columns"
              :key="col.name"
              class="px-3 py-2 flex items-center justify-between gap-2 text-xs"
            >
              <div class="flex items-center gap-2 min-w-0">
                <span
                  v-if="col.key === 'PK'"
                  class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px] shrink-0"
                >
                  PK
                </span>
                <span
                  v-else-if="col.key === 'FK'"
                  class="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 font-bold text-[10px] shrink-0"
                >
                  FK
                </span>
                <span class="font-mono font-semibold text-slate-900 truncate">{{ col.name }}</span>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                <span class="font-mono text-[11px] text-slate-500">{{ col.type }}</span>
                <button
                  v-if="col.ref"
                  @click="selectTable(col.ref)"
                  class="px-1.5 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-mono text-[10px] font-bold cursor-pointer"
                  :title="'Lompat ke tabel ' + col.ref"
                >
                  → {{ col.ref }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Connected Edges Summary -->
        <div>
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Relasi Langsung di Diagram Ini
          </h4>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="edge in activeDomain.edges.filter((e) => e.from === selectedTable.name || e.to === selectedTable.name)"
              :key="edge.from + edge.to"
              @click="selectTable(edge.from === selectedTable.name ? edge.to : edge.from)"
              class="px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-mono text-sky-900 cursor-pointer transition"
            >
              {{ edge.from === selectedTable.name ? '→ ' + edge.to : '← ' + edge.from }}
              <span class="text-[10px] text-sky-700">({{ edge.label }})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
