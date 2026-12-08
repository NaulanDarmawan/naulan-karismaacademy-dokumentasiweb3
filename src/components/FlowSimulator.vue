<script setup>
import { computed, nextTick, onUnmounted, ref, watch } from 'vue';
import gsap from 'gsap';
import { BUSINESS_FLOWS } from '../data/flows.js';
import { copyWithToast, showJsonModal } from '../utils/alerts.js';

const props = defineProps({
  flowId: {
    type: String,
    required: true,
  },
});

const activeStepIdx = ref(0);
const isPlaying = ref(false);
const stepCardRef = ref(null);
const packetRef = ref(null);
let playTimer = null;

const activeFlow = computed(
  () => BUSINESS_FLOWS.find((f) => f.id === props.flowId) || BUSINESS_FLOWS[0]
);

const currentStep = computed(
  () => activeFlow.value.steps[activeStepIdx.value] || activeFlow.value.steps[0]
);

function goToStep(idx) {
  activeStepIdx.value = idx;
}

function nextStep() {
  if (activeStepIdx.value < activeFlow.value.steps.length - 1) {
    activeStepIdx.value += 1;
  } else {
    activeStepIdx.value = 0;
  }
}

function prevStep() {
  if (activeStepIdx.value > 0) {
    activeStepIdx.value -= 1;
  }
}

function toggleAutoPlay() {
  if (isPlaying.value) {
    stopAutoPlay();
  } else {
    isPlaying.value = true;
    playTimer = setInterval(() => {
      if (activeStepIdx.value < activeFlow.value.steps.length - 1) {
        activeStepIdx.value += 1;
      } else {
        stopAutoPlay();
      }
    }, 2600);
  }
}

function stopAutoPlay() {
  isPlaying.value = false;
  if (playTimer) {
    clearInterval(playTimer);
    playTimer = null;
  }
}

watch(
  () => props.flowId,
  () => {
    stopAutoPlay();
    activeStepIdx.value = 0;
  }
);

watch(activeStepIdx, async () => {
  await nextTick();
  if (stepCardRef.value) {
    gsap.fromTo(
      stepCardRef.value,
      { x: 14, opacity: 0.5 },
      { x: 0, opacity: 1, duration: 0.28, ease: 'power2.out' }
    );
  }
  if (packetRef.value) {
    gsap.fromTo(
      packetRef.value,
      { scale: 0.85 },
      { scale: 1.15, duration: 0.3, yoyo: true, repeat: 1, ease: 'power1.inOut' }
    );
  }
});

onUnmounted(() => stopAutoPlay());
</script>

<template>
  <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden max-w-6xl">
    <!-- Flow Banner -->
    <div
      class="p-6 bg-gradient-to-r text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      :class="activeFlow.color"
    >
      <div>
        <span class="text-xs font-bold uppercase tracking-wider bg-black/20 px-2.5 py-0.5 rounded-full">
          {{ activeFlow.badge }} • {{ activeFlow.durationEstimate }}
        </span>
        <h2 class="text-2xl font-extrabold mt-2 flex items-center gap-2.5">
          <i :class="activeFlow.icon"></i>
          {{ activeFlow.title }}
        </h2>
        <p class="text-xs sm:text-sm text-white/90 mt-1">{{ activeFlow.subtitle }}</p>
      </div>

      <!-- Simulator Controls -->
      <div class="flex items-center gap-2 shrink-0">
        <button
          @click="prevStep"
          :disabled="activeStepIdx === 0"
          class="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 disabled:opacity-40 text-xs font-semibold backdrop-blur transition cursor-pointer"
        >
          <i class="fa-solid fa-chevron-left mr-1"></i> Sebelumnya
        </button>
        <button
          @click="toggleAutoPlay"
          class="px-3.5 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
        >
          <i :class="isPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play'"></i>
          {{ isPlaying ? 'Jeda' : 'Simulasikan' }}
        </button>
        <button
          @click="nextStep"
          class="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-semibold backdrop-blur transition cursor-pointer"
        >
          Lanjut <i class="fa-solid fa-chevron-right ml-1"></i>
        </button>
      </div>
    </div>

    <!-- Visual Actor Pipeline -->
    <div class="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-2 text-xs">
      <span class="font-bold text-slate-500 mr-1">Urutan Aplikasi yang Terlibat:</span>
      <template v-for="(actor, i) in activeFlow.actors" :key="actor">
        <span class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700 shadow-2xs">
          {{ actor }}
        </span>
        <i v-if="i < activeFlow.actors.length - 1" class="fa-solid fa-arrow-right text-slate-400"></i>
      </template>
    </div>

    <!-- Stepper Timeline + Active Detail -->
    <div class="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Step List -->
      <div class="lg:col-span-5 space-y-2.5">
        <div class="flex items-center justify-between text-xs font-bold text-slate-500 px-1 pb-1">
          <span>Daftar Langkah ({{ activeStepIdx + 1 }} / {{ activeFlow.steps.length }})</span>
          <span class="text-indigo-600">{{ Math.round(((activeStepIdx + 1) / activeFlow.steps.length) * 100) }}%</span>
        </div>
        <button
          v-for="(st, idx) in activeFlow.steps"
          :key="st.step"
          @click="goToStep(idx)"
          class="w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3"
          :class="
            activeStepIdx === idx
              ? 'bg-indigo-50/70 border-indigo-300 shadow-sm'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          "
        >
          <div
            class="w-8 h-8 rounded-full text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs"
            :class="st.actorColor"
          >
            <span v-if="activeStepIdx === idx" ref="packetRef">{{ st.step }}</span>
            <span v-else>{{ st.step }}</span>
          </div>
          <div>
            <div class="text-[11px] font-mono font-semibold text-slate-500">{{ st.actor }}</div>
            <div class="font-bold text-slate-900 text-sm mt-0.5">{{ st.title }}</div>
          </div>
        </button>
      </div>

      <!-- Step Detail Card -->
      <div
        ref="stepCardRef"
        class="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-4"
      >
        <div class="flex items-center justify-between gap-2">
          <span
            class="px-2.5 py-1 rounded-full text-white text-xs font-bold"
            :class="currentStep.actorColor"
          >
            Langkah {{ currentStep.step }} • {{ currentStep.actor }}
          </span>
          <button
            @click="showJsonModal('Detail Payload / Contoh', currentStep.samplePayload)"
            class="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 text-xs font-semibold text-indigo-600 cursor-pointer transition"
          >
            <i class="fa-solid fa-expand mr-1"></i> Perbesar Kode
          </button>
        </div>

        <h3 class="text-lg font-extrabold text-slate-900">{{ currentStep.title }}</h3>

        <div class="space-y-2.5 text-sm">
          <div class="p-3.5 rounded-xl bg-white border border-slate-200">
            <div class="text-xs font-bold text-slate-400 uppercase mb-1">Apa yang Terjadi?</div>
            <p class="text-slate-700 leading-relaxed">{{ currentStep.action }}</p>
          </div>

          <div class="p-3.5 rounded-xl bg-white border border-slate-200">
            <div class="text-xs font-bold text-slate-400 uppercase mb-1">Cara Kerjanya di Kode</div>
            <p class="text-slate-700 leading-relaxed">{{ currentStep.technical }}</p>
          </div>
        </div>

        <!-- Sample payload -->
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <span class="text-xs font-bold text-slate-500 uppercase">Contoh Endpoint / Payload</span>
            <button
              @click="copyWithToast(currentStep.samplePayload, 'Contoh Payload')"
              class="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
            >
              <i class="fa-regular fa-copy mr-1"></i>Salin
            </button>
          </div>
          <pre class="bg-slate-900 text-emerald-300 rounded-xl p-3.5 text-xs font-mono overflow-x-auto leading-relaxed">{{ currentStep.samplePayload }}</pre>
        </div>

        <!-- Files & Tables -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <div class="text-[11px] font-bold uppercase text-slate-400 mb-1.5">
              <i class="fa-solid fa-file-code mr-1"></i> File Terkait
            </div>
            <div class="space-y-1">
              <div
                v-for="f in currentStep.files"
                :key="f"
                class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-mono text-[11px] text-slate-700 truncate"
                :title="f"
              >
                {{ f }}
              </div>
            </div>
          </div>

          <div v-if="currentStep.tables.length">
            <div class="text-[11px] font-bold uppercase text-slate-400 mb-1.5">
              <i class="fa-solid fa-table mr-1"></i> Tabel / Key Terkait
            </div>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="t in currentStep.tables"
                :key="t"
                class="px-2 py-1 rounded-lg bg-sky-100 text-sky-800 border border-sky-200 font-mono text-[11px] font-semibold"
              >
                {{ t }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
