import Swal from 'sweetalert2';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2000,
  timerProgressBar: true,
  customClass: {
    popup: 'rounded-xl shadow-lg border border-slate-200 text-sm font-medium',
  },
});

export function toastSuccess(message) {
  Toast.fire({
    icon: 'success',
    title: message,
  });
}

export function toastWarning(message) {
  Toast.fire({
    icon: 'warning',
    title: message,
  });
}

export async function copyWithToast(text, label = 'Teks') {
  try {
    await navigator.clipboard.writeText(text);
    toastSuccess(`${label} disalin ke clipboard!`);
  } catch {
    Swal.fire({
      icon: 'info',
      title: `Salin ${label}`,
      input: 'text',
      inputValue: text,
      confirmButtonText: 'Tutup',
    });
  }
}

export function showJsonModal(title, codeText) {
  Swal.fire({
    title,
    html: `<pre class="text-left bg-slate-900 text-emerald-300 p-4 rounded-xl text-xs overflow-x-auto font-mono leading-relaxed max-h-96">${escapeHtml(codeText)}</pre>`,
    width: '650px',
    confirmButtonText: 'Tutup',
    confirmButtonColor: '#6366f1',
    customClass: {
      popup: 'rounded-2xl',
    },
  });
}

export function showServerOfflineAlert(url, port) {
  Swal.fire({
    icon: 'error',
    title: 'Server Lokal Belum Menyala',
    html: `<p class="text-sm text-slate-600 leading-relaxed">Gagal menghubungi <code class="px-1.5 py-0.5 rounded bg-slate-100 text-rose-600 font-mono">${escapeHtml(url)}</code>.</p>
           <p class="text-xs text-slate-500 mt-2">Pastikan service port <strong>${escapeHtml(port)}</strong> sudah dijalankan lewat <code>bun run dev</code> (lihat menu <strong>Runbook & Checklist Testing</strong>).</p>`,
    confirmButtonColor: '#6366f1',
    confirmButtonText: 'Mengerti',
    customClass: {
      popup: 'rounded-2xl',
    },
  });
}

export async function askSaveTokenPrompt(token) {
  const res = await Swal.fire({
    icon: 'success',
    title: 'Login Berhasil & JWT Diterima!',
    text: 'Simpan token JWT ini ke Playground agar kamu bisa langsung mencoba endpoint yang butuh autentikasi?',
    showCancelButton: true,
    confirmButtonColor: '#10b981',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'Simpan Token JWT',
    cancelButtonText: 'Nanti Saja',
    customClass: {
      popup: 'rounded-2xl',
    },
  });
  return res.isConfirmed ? token : null;
}

export async function confirmResetChecklist() {
  const result = await Swal.fire({
    title: 'Reset Checklist Testing?',
    text: 'Semua centang progress testing manual akan dikosongkan kembali.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#f43f5e',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'Ya, Reset',
    cancelButtonText: 'Batal',
    customClass: {
      popup: 'rounded-2xl',
    },
  });
  return result.isConfirmed;
}

export function showCompletionCelebration() {
  Swal.fire({
    icon: 'success',
    title: 'Semua Business Process Teruji!',
    text: 'Keempat project Karisma sudah berjalan dan teruji end-to-end di laptopmu.',
    confirmButtonColor: '#10b981',
    confirmButtonText: 'Mantap!',
    customClass: {
      popup: 'rounded-2xl',
    },
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
