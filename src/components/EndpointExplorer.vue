<script setup>
import { computed, ref } from 'vue';
import { ENDPOINTS } from '../data/endpoints.js';
import {
  askSaveTokenPrompt,
  copyWithToast,
  showJsonModal,
  showServerOfflineAlert,
  toastSuccess,
  toastWarning,
} from '../utils/alerts.js';

const isRemoteHttps =
  typeof window !== 'undefined' &&
  window.location.protocol === 'https:' &&
  !['localhost', '127.0.0.1'].includes(window.location.hostname);

const search = ref('');
const apiFilter = ref('all');
const methodFilter = ref('ALL');
const moduleFilter = ref('ALL');
const authFilter = ref('ALL');

// Playground state (Dual Mode: 'mock' or 'live')
const playgroundMode = ref(isRemoteHttps ? 'mock' : 'live');
const bootcampBaseUrl = ref('http://localhost:3002');
const hybridBaseUrl = ref('http://localhost:3003');
const selectedEndpoint = ref(ENDPOINTS[0]);
const jwtToken = ref(localStorage.getItem('karisma_docs_jwt') || '');
const customPath = ref(ENDPOINTS[0].path);
const customQuery = ref('');
const requestBody = ref(ENDPOINTS[0].sampleInput || '');
const isSending = ref(false);
const actualResponse = ref(null);
const lastMockBridgeToken = ref('');

const modules = computed(() => ['ALL', ...new Set(ENDPOINTS.map((e) => e.module))]);

const filteredEndpoints = computed(() => {
  const q = search.value.trim().toLowerCase();
  return ENDPOINTS.filter((ep) => {
    if (apiFilter.value !== 'all' && ep.api !== apiFilter.value) return false;
    if (methodFilter.value !== 'ALL' && ep.method !== methodFilter.value) return false;
    if (moduleFilter.value !== 'ALL' && ep.module !== moduleFilter.value) return false;
    if (authFilter.value === 'PUBLIC' && ep.auth) return false;
    if (authFilter.value === 'JWT' && !ep.auth) return false;
    if (q && !ep.path.toLowerCase().includes(q) && !ep.desc.toLowerCase().includes(q)) return false;
    return true;
  });
});

function getBaseUrl(api) {
  const raw = api === 'bootcamp' ? bootcampBaseUrl.value : hybridBaseUrl.value;
  return raw.trim().replace(/\/+$/, '');
}

function getPort(api) {
  return api === 'bootcamp' ? '3002' : '3003';
}

function selectForPlayground(ep) {
  selectedEndpoint.value = ep;
  customPath.value = ep.path;
  if (ep.path === '/bridge/retrieve' && lastMockBridgeToken.value) {
    customQuery.value = `token=${lastMockBridgeToken.value}`;
  } else {
    customQuery.value = '';
  }
  requestBody.value = ep.sampleInput || '';
  actualResponse.value = null;
}

function saveJwtManual() {
  localStorage.setItem('karisma_docs_jwt', jwtToken.value.trim());
  toastSuccess('JWT Token disimpan untuk Playground');
}

function clearJwt() {
  jwtToken.value = '';
  localStorage.removeItem('karisma_docs_jwt');
  toastSuccess('JWT Token dikosongkan');
}

function buildCurl(ep) {
  const base = getBaseUrl(ep.api);
  const authHeader = ep.auth ? ` \\\n  -H "Authorization: Bearer ${jwtToken.value || '<JWT_TOKEN>'}"` : '';
  const bodyPart =
    ep.method === 'POST' && ep.sampleInput && !ep.sampleInput.includes('Multipart')
      ? ` \\\n  -d '${ep.sampleInput.replace(/\n/g, ' ')}'`
      : '';
  return `curl -X ${ep.method} "${base}${ep.path}"${authHeader} \\\n  -H "Content-Type: application/json"${bodyPart}`;
}

function generateUuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'mock-' + Math.random().toString(36).slice(2, 10) + '-' + Date.now();
}

async function runMockRequest(ep, fullUrl, parsedBody) {
  await new Promise((resolve) => setTimeout(resolve, 180));
  const elapsed = 180;

  // Protected route check
  if (ep.auth && !jwtToken.value.trim()) {
    const body = JSON.stringify(
      {
        success: false,
        message: 'Unauthorized: Bearer JWT Token belum diisi. Coba jalankan POST /auth/login terlebih dahulu.',
      },
      null,
      2
    );
    actualResponse.value = {
      status: 401,
      ok: false,
      elapsed,
      url: fullUrl,
      mode: 'mock',
      body,
    };
    toastWarning('Simulasi 401 Unauthorized (butuh JWT Token)');
    return;
  }

  // Stateful Redis Bridge Simulation: /bridge/save & /bridge/retrieve
  if (ep.path === '/bridge/save') {
    if (!parsedBody || !parsedBody.data) {
      actualResponse.value = {
        status: 400,
        ok: false,
        elapsed,
        url: fullUrl,
        mode: 'mock',
        body: JSON.stringify({ error: 'Payload "data" is required' }, null, 2),
      };
      toastWarning('Simulasi 400: payload harus punya properti "data"');
      return;
    }

    const token = generateUuid();
    const store = JSON.parse(sessionStorage.getItem('karisma_docs_mock_bridge') || '{}');
    store[token] = { data: parsedBody.data, expiresAt: Date.now() + 60000 };
    sessionStorage.setItem('karisma_docs_mock_bridge', JSON.stringify(store));
    lastMockBridgeToken.value = token;

    actualResponse.value = {
      status: 201,
      ok: true,
      elapsed,
      url: fullUrl,
      mode: 'mock',
      body: JSON.stringify(
        {
          success: true,
          message: 'Ready to transfer (Simulasi Redis TTL 60s)',
          token,
          expires_in: 60,
        },
        null,
        2
      ),
    };
    toastSuccess('Token Bridge Simulasi dibuat (TTL 60s). Coba /bridge/retrieve sekarang!');
    return;
  }

  if (ep.path === '/bridge/retrieve') {
    const queryStr = customQuery.value.trim().replace(/^\?/, '');
    const params = new URLSearchParams(queryStr);
    const token = params.get('token') || '';
    if (!token) {
      actualResponse.value = {
        status: 400,
        ok: false,
        elapsed,
        url: fullUrl,
        mode: 'mock',
        body: JSON.stringify({ error: 'Token query param is required (isi Query Params: token=...)' }, null, 2),
      };
      toastWarning('Simulasi 400: isi Query Params token=...');
      return;
    }

    const store = JSON.parse(sessionStorage.getItem('karisma_docs_mock_bridge') || '{}');
    const entry = store[token];
    if (!entry || entry.expiresAt < Date.now()) {
      delete store[token];
      sessionStorage.setItem('karisma_docs_mock_bridge', JSON.stringify(store));
      actualResponse.value = {
        status: 404,
        ok: false,
        elapsed,
        url: fullUrl,
        mode: 'mock',
        body: JSON.stringify({ error: 'Token invalid or expired' }, null, 2),
      };
      toastWarning('Simulasi 404: Token tidak ada, kadaluarsa, atau sudah hangus terpakai');
      return;
    }

    // Retrieve and burn (sekali pakai)
    delete store[token];
    sessionStorage.setItem('karisma_docs_mock_bridge', JSON.stringify(store));
    if (lastMockBridgeToken.value === token) {
      lastMockBridgeToken.value = '';
    }

    actualResponse.value = {
      status: 200,
      ok: true,
      elapsed,
      url: fullUrl,
      mode: 'mock',
      body: JSON.stringify({ success: true, data: entry.data }, null, 2),
    };
    toastSuccess('Simulasi 200 OK — Token diambil & langsung dihapus dari Redis!');
    return;
  }

  // Login simulation with demo JWT
  if (ep.path === '/auth/login') {
    const demoJwt =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiZGV2QGthcmlzbWFhY2FkZW15LmNvbSIsInJvbGUiOiJzdXBlcl9hZG1pbiIsIm1vZGUiOiJzaW11bGFzaSJ9.karisma_docs_demo_jwt';
    const loginRes = {
      status: true,
      data: {
        token: demoJwt,
        user: {
          id: 1,
          name: 'Demo Developer',
          email: parsedBody?.email || 'dev@karismaacademy.com',
        },
      },
    };
    actualResponse.value = {
      status: 200,
      ok: true,
      elapsed,
      url: fullUrl,
      mode: 'mock',
      body: JSON.stringify(loginRes, null, 2),
    };
    toastSuccess('Simulasi Login Berhasil (HTTP 200)');
    const saved = await askSaveTokenPrompt(demoJwt);
    if (saved) {
      jwtToken.value = saved;
      localStorage.setItem('karisma_docs_jwt', saved);
    }
    return;
  }

  // Generic mock response using expectedOutput
  actualResponse.value = {
    status: 200,
    ok: true,
    elapsed,
    url: fullUrl,
    mode: 'mock',
    body: ep.expectedOutput,
  };
  toastSuccess('Simulasi HTTP 200 OK');
}

async function runRequest() {
  const ep = selectedEndpoint.value;
  if (ep.sampleInput.includes('Multipart')) {
    toastWarning('Endpoint ini memakai multipart file upload, gunakan form upload atau Postman/Insomnia.');
    return;
  }

  const base = getBaseUrl(ep.api);
  const queryPrefix = customQuery.value.trim()
    ? (customQuery.value.trim().startsWith('?') ? customQuery.value.trim() : `?${customQuery.value.trim()}`)
    : '';
  const fullUrl = `${base}${customPath.value}${queryPrefix}`;

  let parsedBody = null;
  if (ep.method === 'POST' && requestBody.value.trim()) {
    try {
      parsedBody = JSON.parse(requestBody.value);
    } catch {
      toastWarning('Format JSON Request Body belum valid, periksa tanda kutip atau kurung.');
      return;
    }
  }

  isSending.value = true;
  if (playgroundMode.value === 'mock') {
    try {
      await runMockRequest(ep, fullUrl, parsedBody);
    } finally {
      isSending.value = false;
    }
    return;
  }

  const headers = { 'Content-Type': 'application/json' };
  if (jwtToken.value.trim()) {
    headers.Authorization = `Bearer ${jwtToken.value.trim()}`;
  }

  const options = { method: ep.method, headers };
  if (ep.method === 'POST' && requestBody.value.trim()) {
    options.body = requestBody.value;
  }

  const started = performance.now();
  try {
    const res = await fetch(fullUrl, options);
    const elapsed = Math.round(performance.now() - started);
    const rawText = await res.text();
    let formatted = rawText;
    let parsed = null;
    try {
      parsed = JSON.parse(rawText);
      formatted = JSON.stringify(parsed, null, 2);
    } catch {
      // keep raw text if non-JSON
    }

    actualResponse.value = {
      status: res.status,
      ok: res.ok,
      elapsed,
      url: fullUrl,
      mode: 'live',
      body: formatted,
    };

    if (res.ok) {
      toastSuccess(`HTTP ${res.status} (${elapsed} ms)`);
      const maybeToken = parsed?.data?.token || parsed?.token;
      if (typeof maybeToken === 'string' && maybeToken.length > 20 && ep.path.includes('login')) {
        const saved = await askSaveTokenPrompt(maybeToken);
        if (saved) {
          jwtToken.value = saved;
          localStorage.setItem('karisma_docs_jwt', saved);
        }
      }
    } else {
      toastWarning(`Server merespons HTTP ${res.status}`);
    }
  } catch {
    actualResponse.value = null;
    showServerOfflineAlert(fullUrl, getPort(ep.api));
  } finally {
    isSending.value = false;
  }
}

function resetFilters() {
  search.value = '';
  apiFilter.value = 'all';
  methodFilter.value = 'ALL';
  moduleFilter.value = 'ALL';
  authFilter.value = 'ALL';
  toastSuccess('Filter endpoint di-reset');
}
</script>

<template>
  <div class="space-y-5">
    <!-- Top Filter & Mode Selector -->
    <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 class="text-xl font-bold text-slate-900 flex items-center gap-2.5">
            <span class="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-rose-500 text-white flex items-center justify-center shadow-sm">
              <i class="fa-solid fa-flask"></i>
            </span>
            API Explorer &amp; Playground
          </h2>
          <p class="text-sm text-slate-600 mt-1">
            Pilih endpoint di kiri untuk melihat input, expected output, lalu uji dengan
            <strong>Mode Simulasi (Mock)</strong> di GitHub Pages atau <strong>Mode Live Server</strong> di lokal.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <!-- Mode Toggle -->
          <div class="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              @click="playgroundMode = 'mock'"
              class="px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
              :class="
                playgroundMode === 'mock'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              "
            >
              <i class="fa-solid fa-wand-magic-sparkles mr-1"></i>Simulasi (Mock)
            </button>
            <button
              @click="playgroundMode = 'live'"
              class="px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
              :class="
                playgroundMode === 'live'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              "
            >
              <i class="fa-solid fa-server mr-1"></i>Live Server
            </button>
          </div>

          <span class="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
            {{ filteredEndpoints.length }} / {{ ENDPOINTS.length }}
          </span>
          <button
            @click="resetFilters"
            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer transition"
          >
            <i class="fa-solid fa-rotate-left mr-1"></i>Reset
          </button>
        </div>
      </div>

      <!-- Mode Banner / Editable Base URLs -->
      <div
        v-if="playgroundMode === 'mock'"
        class="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
      >
        <div>
          <strong>Mode Simulasi Aktif:</strong> Semua endpoint berjalan di browser tanpa server backend.
          Coba alur lengkapnya: <code class="font-mono font-bold">POST /auth/login</code> (dapat JWT demo) atau
          <code class="font-mono font-bold">POST /bridge/save</code> lalu <code class="font-mono font-bold">GET /bridge/retrieve</code> (sekali pakai).
        </div>
      </div>

      <div
        v-else
        class="rounded-xl bg-indigo-50/70 border border-indigo-200 p-3 grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div>
          <label class="text-[11px] font-bold text-indigo-900 block mb-1">Base URL Bootcamp API</label>
          <input
            v-model="bootcampBaseUrl"
            type="text"
            class="w-full px-3 py-1.5 rounded-lg border border-indigo-200 bg-white font-mono text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label class="text-[11px] font-bold text-indigo-900 block mb-1">Base URL Hybrid API (v3)</label>
          <input
            v-model="hybridBaseUrl"
            type="text"
            class="w-full px-3 py-1.5 rounded-lg border border-indigo-200 bg-white font-mono text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <!-- JWT Token Helper -->
      <div class="rounded-xl bg-slate-50 border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div class="text-xs font-bold text-slate-700 flex items-center gap-1.5 shrink-0">
          <i class="fa-solid fa-key text-amber-500"></i>
          Bearer JWT Token (Opsional):
        </div>
        <input
          v-model="jwtToken"
          type="text"
          placeholder="Tempel token JWT atau coba POST /auth/login dulu untuk auto-simpan..."
          class="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-mono text-xs focus:outline-none focus:border-indigo-400"
        />
        <div class="flex gap-1.5 shrink-0">
          <button
            @click="saveJwtManual"
            class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            Simpan
          </button>
          <button
            v-if="jwtToken"
            @click="clearJwt"
            class="px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-rose-100 text-slate-700 hover:text-rose-700 text-xs font-semibold cursor-pointer"
          >
            Hapus
          </button>
        </div>
      </div>

      <!-- Filters -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div class="md:col-span-5 relative">
          <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
          <input
            v-model="search"
            type="text"
            placeholder="Cari path atau deskripsi (mis. voucher, quiz, bridge, login)..."
            class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-400 focus:outline-none text-sm"
          />
        </div>

        <div class="md:col-span-3 flex gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            v-for="opt in [
              { id: 'all', label: 'Semua' },
              { id: 'bootcamp', label: ':3002' },
              { id: 'hybrid', label: ':3003' },
            ]"
            :key="opt.id"
            @click="apiFilter = opt.id"
            class="flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition cursor-pointer"
            :class="apiFilter === opt.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'"
          >
            {{ opt.label }}
          </button>
        </div>

        <div class="md:col-span-2">
          <select
            v-model="methodFilter"
            class="w-full py-2 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <option value="ALL">Method: Semua</option>
            <option value="GET">GET saja</option>
            <option value="POST">POST saja</option>
          </select>
        </div>

        <div class="md:col-span-2">
          <select
            v-model="authFilter"
            class="w-full py-2 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <option value="ALL">Auth: Semua</option>
            <option value="PUBLIC">Public</option>
            <option value="JWT">Butuh JWT</option>
          </select>
        </div>
      </div>

      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="mod in modules"
          :key="mod"
          @click="moduleFilter = mod"
          class="px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer"
          :class="
            moduleFilter === mod
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          "
        >
          {{ mod }}
        </button>
      </div>
    </div>

    <!-- Split View: Endpoint List + Interactive Playground -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <!-- Left: Endpoint List -->
      <div class="xl:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden max-h-[720px] overflow-y-auto">
        <div v-if="filteredEndpoints.length === 0" class="p-10 text-center text-slate-500 text-sm">
          Tidak ada endpoint yang cocok dengan filter tersebut.
        </div>

        <div v-else class="divide-y divide-slate-100">
          <button
            v-for="(ep, idx) in filteredEndpoints"
            :key="ep.api + ep.method + ep.path + idx"
            @click="selectForPlayground(ep)"
            class="w-full text-left p-3.5 transition cursor-pointer block"
            :class="
              selectedEndpoint.path === ep.path && selectedEndpoint.api === ep.api && selectedEndpoint.method === ep.method
                ? 'bg-indigo-50/80 border-l-4 border-l-indigo-600'
                : 'hover:bg-slate-50'
            "
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-wrap">
                <span
                  class="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold w-12 text-center"
                  :class="
                    ep.method === 'GET'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-800'
                  "
                >
                  {{ ep.method }}
                </span>
                <span
                  class="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                  :class="ep.api === 'bootcamp' ? 'bg-amber-50 text-amber-700' : 'bg-violet-50 text-violet-700'"
                >
                  :{{ getPort(ep.api) }}
                </span>
                <code class="font-mono text-xs font-bold text-slate-900">{{ ep.path }}</code>
              </div>

              <span
                v-if="ep.auth"
                class="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold shrink-0"
              >
                <i class="fa-solid fa-lock text-[9px] mr-0.5"></i>JWT
              </span>
            </div>
            <p class="text-xs text-slate-600 mt-1.5 line-clamp-2">{{ ep.desc }}</p>
          </button>
        </div>
      </div>

      <!-- Right: Interactive Playground Panel -->
      <div class="xl:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-20">
        <div class="p-4 bg-slate-900 text-white flex items-center justify-between gap-3">
          <div class="flex items-center gap-2 min-w-0">
            <span
              class="px-2.5 py-1 rounded-lg font-mono text-xs font-bold shrink-0"
              :class="selectedEndpoint.method === 'GET' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-slate-950'"
            >
              {{ selectedEndpoint.method }}
            </span>
            <code class="font-mono text-xs sm:text-sm truncate text-sky-300">
              {{ getBaseUrl(selectedEndpoint.api) }}{{ customPath }}
            </code>
          </div>
          <div class="flex gap-1.5 shrink-0">
            <button
              @click="copyWithToast(buildCurl(selectedEndpoint), 'cURL')"
              class="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
            >
              <i class="fa-solid fa-terminal mr-1"></i>cURL
            </button>
          </div>
        </div>

        <div class="p-5 space-y-4">
          <p class="text-sm text-slate-700 leading-relaxed">{{ selectedEndpoint.desc }}</p>

          <!-- Editable Path & Query -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="text-[11px] font-bold uppercase text-slate-500 block mb-1">
                Path Endpoint (ganti :slug / :id jika perlu)
              </label>
              <input
                v-model="customPath"
                type="text"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono text-xs focus:bg-white focus:border-indigo-400 focus:outline-none"
              />
            </div>
            <div>
              <label class="text-[11px] font-bold uppercase text-slate-500 block mb-1">
                Query Params (opsional)
              </label>
              <input
                v-model="customQuery"
                type="text"
                placeholder="mis. token=... atau page=1&per_page=5"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono text-xs focus:bg-white focus:border-indigo-400 focus:outline-none"
              />
            </div>
          </div>

          <!-- Input Request Body -->
          <div v-if="selectedEndpoint.method === 'POST'">
            <div class="flex items-center justify-between mb-1">
              <label class="text-[11px] font-bold uppercase text-slate-500">
                Input JSON yang Diharapkan (Bisa Diedit)
              </label>
              <button
                @click="requestBody = selectedEndpoint.sampleInput"
                class="text-[11px] font-semibold text-indigo-600 cursor-pointer"
              >
                Reset Contoh
              </button>
            </div>
            <textarea
              v-model="requestBody"
              rows="5"
              class="w-full p-3 rounded-xl bg-slate-900 text-amber-300 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
            ></textarea>
          </div>

          <!-- Action Button -->
          <div class="flex flex-wrap items-center justify-between gap-3">
            <button
              @click="runRequest"
              :disabled="isSending"
              class="px-4 py-2.5 rounded-xl text-white text-xs font-bold cursor-pointer shadow-sm transition flex items-center gap-2 disabled:opacity-60"
              :class="
                playgroundMode === 'mock'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700'
                  : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700'
              "
            >
              <i :class="isSending ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-paper-plane'"></i>
              {{
                isSending
                  ? 'Mengirim...'
                  : playgroundMode === 'mock'
                    ? 'Simulasikan Request (Mock)'
                    : 'Coba Hit API Live'
              }}
            </button>

            <span v-if="selectedEndpoint.auth && !jwtToken" class="text-[11px] text-rose-600 font-semibold">
              <i class="fa-solid fa-triangle-exclamation mr-1"></i>Butuh JWT Token di atas
            </span>
          </div>

          <!-- Actual / Simulated Response -->
          <div v-if="actualResponse" class="space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-700 flex items-center gap-2">
                <span>{{ actualResponse.mode === 'mock' ? 'Hasil Simulasi' : 'Response Live' }}</span>
                <span
                  class="px-2 py-0.5 rounded-md font-mono text-[11px]"
                  :class="actualResponse.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'"
                >
                  HTTP {{ actualResponse.status }}
                </span>
                <span class="text-[11px] text-slate-400">{{ actualResponse.elapsed }} ms</span>
              </span>
              <button
                @click="showJsonModal('Response Lengkap', actualResponse.body)"
                class="text-xs text-indigo-600 font-semibold cursor-pointer"
              >
                Perbesar
              </button>
            </div>
            <pre class="bg-slate-900 text-cyan-300 rounded-xl p-3.5 text-xs font-mono overflow-x-auto max-h-56">{{ actualResponse.body }}</pre>
          </div>

          <!-- Expected Output -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold uppercase text-slate-500">
                <i class="fa-solid fa-circle-check text-emerald-500 mr-1"></i>Expected Output (Contoh Struktur Response)
              </span>
              <button
                @click="copyWithToast(selectedEndpoint.expectedOutput, 'Expected Output')"
                class="text-[11px] font-semibold text-indigo-600 cursor-pointer"
              >
                Salin
              </button>
            </div>
            <pre class="bg-slate-800 text-emerald-300 rounded-xl p-3.5 text-xs font-mono overflow-x-auto max-h-48">{{ selectedEndpoint.expectedOutput }}</pre>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
