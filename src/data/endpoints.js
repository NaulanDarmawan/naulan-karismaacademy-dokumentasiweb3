const DEFAULT_RES = {
  get: `{
  "success": true,
  "message": "Success",
  "data": {}
}`,
  post: `{
  "success": true,
  "message": "Berhasil diproses",
  "data": {}
}`,
};

const RAW_ENDPOINTS = [
  // === karisma-bootcamp-api (:3002) ===
  {
    api: 'bootcamp', method: 'GET', path: '/health', module: 'System', auth: false,
    desc: 'Healthcheck server & versi API (v3.0)',
    expectedOutput: `{
  "message": "Your server is healthy.",
  "data": { "version": "3.0" }
}`,
  },
  {
    api: 'bootcamp', method: 'POST', path: '/auth/register', module: 'Auth', auth: false,
    desc: 'Registrasi akun siswa baru & kirim email aktivasi/OTP',
    sampleInput: `{
  "email": "siswa.baru@example.com",
  "name": "Siswa Baru",
  "phone_number": "6281234567890",
  "password": "Password123!"
}`,
    expectedOutput: `{
  "status": true,
  "message": "Registrasi berhasil, silakan cek email untuk verifikasi OTP."
}`,
  },
  {
    api: 'bootcamp', method: 'POST', path: '/auth/login', module: 'Auth', auth: false,
    desc: 'Login email & password menghasilkan JWT token',
    sampleInput: `{
  "email": "dev@karismaacademy.com",
  "password": "<PASSWORD_ADMIN_CMS>"
}`,
    expectedOutput: `{
  "status": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": 1, "name": "Developer", "email": "dev@karismaacademy.com" }
  }
}`,
  },
  {
    api: 'bootcamp', method: 'POST', path: '/auth/google', module: 'Auth', auth: false,
    desc: 'Login/Register via Google OAuth',
    sampleInput: `{
  "access_token": "<GOOGLE_OAUTH_ACCESS_TOKEN>"
}`,
  },
  {
    api: 'bootcamp', method: 'POST', path: '/auth/verify', module: 'Auth', auth: false,
    desc: 'Verifikasi kode OTP akun',
    sampleInput: `{
  "email": "siswa.baru@example.com",
  "otp": "123456"
}`,
  },
  { api: 'bootcamp', method: 'GET', path: '/auth/activation', module: 'Auth', auth: false, desc: 'Aktivasi email via link token (?token=...)' },
  {
    api: 'bootcamp', method: 'POST', path: '/auth/forgot', module: 'Auth', auth: false,
    desc: 'Kirim email lupa password',
    sampleInput: `{ "email": "siswa@example.com" }`,
  },
  {
    api: 'bootcamp', method: 'POST', path: '/auth/reset-password', module: 'Auth', auth: false,
    desc: 'Reset password baru dengan token',
    sampleInput: `{ "token": "<RESET_TOKEN>", "password": "NewPassword123!" }`,
  },
  { api: 'bootcamp', method: 'GET', path: '/auth/valid', module: 'Auth', auth: true, desc: 'Cek validitas JWT token aktif' },

  {
    api: 'bootcamp', method: 'GET', path: '/course', module: 'Catalog', auth: false,
    desc: 'Daftar semua program/kursus published beserta harga & mentor (query: ?page=1&per_page=10&search=...)',
    expectedOutput: `{
  "status": true,
  "data": {
    "items": [{ "id": 1, "title": "...", "slug": "...", "thumbnail": "..." }],
    "pagination": { "page": 1, "per_page": 10, "total": 274 }
  }
}`,
  },
  { api: 'bootcamp', method: 'GET', path: '/course/:slug', module: 'Catalog', auth: false, desc: 'Detail kursus, silabus kurikulum, fasilitas & batch' },
  { api: 'bootcamp', method: 'GET', path: '/course/trial', module: 'Catalog', auth: false, desc: 'Daftar kelas trial gratis' },
  {
    api: 'bootcamp', method: 'POST', path: '/course/register-trial', module: 'Catalog', auth: false,
    desc: 'Daftar ke kelas trial gratis',
    sampleInput: `{
  "name": "Budi",
  "email": "budi@example.com",
  "phone_number": "628123456789",
  "batch_id": 1,
  "course_id": 1
}`,
  },
  { api: 'bootcamp', method: 'GET', path: '/course/cart/:slug', module: 'Checkout', auth: false, desc: 'Detail item harga untuk keranjang pembelian' },
  {
    api: 'bootcamp', method: 'POST', path: '/course/redeem', module: 'Checkout', auth: true,
    desc: 'Redeem enroll voucher untuk akses kelas gratis',
    sampleInput: `{ "voucher": "ENROLL2026" }`,
  },
  { api: 'bootcamp', method: 'GET', path: '/batch/:slug', module: 'Catalog', auth: false, desc: 'Daftar batch tersedia per kursus' },
  { api: 'bootcamp', method: 'GET', path: '/type', module: 'Catalog', auth: false, desc: 'Master tipe program (Bootcamp, Reguler, BNSP, dll.)' },
  { api: 'bootcamp', method: 'GET', path: '/event', module: 'Catalog', auth: false, desc: 'Daftar program event / free class (?type=free-class&page=1&per_page=10)' },
  { api: 'bootcamp', method: 'GET', path: '/pkk', module: 'Catalog', auth: false, desc: 'Daftar program PKK' },
  { api: 'bootcamp', method: 'GET', path: '/mentor', module: 'Catalog', auth: false, desc: 'Daftar mentor aktif (?page=1&per_page=10)' },
  { api: 'bootcamp', method: 'GET', path: '/blog', module: 'Content', auth: false, desc: 'Daftar artikel blog (?page=1&per_page=10)' },
  { api: 'bootcamp', method: 'GET', path: '/career', module: 'Content', auth: false, desc: 'Daftar peluang karir' },
  { api: 'bootcamp', method: 'GET', path: '/alumni-story', module: 'Content', auth: false, desc: 'Cerita sukses alumni' },
  { api: 'bootcamp', method: 'GET', path: '/rating', module: 'Content', auth: false, desc: 'Daftar ulasan & rating kursus' },

  {
    api: 'bootcamp', method: 'POST', path: '/bill', module: 'Checkout', auth: true,
    desc: 'Buat tagihan transaksi pembayaran (Xendit/Flip)',
    sampleInput: `{
  "items": [
    { "course_id": 1, "price_id": 1, "batch_id": 1 }
  ],
  "voucher": "PROMO50"
}`,
    expectedOutput: `{
  "status": true,
  "data": {
    "invoice": "INV-...",
    "payment_url": "https://checkout-staging.xendit.co/..."
  }
}`,
  },
  {
    api: 'bootcamp', method: 'POST', path: '/check-voucher', module: 'Checkout', auth: false,
    desc: 'Validasi kode voucher diskon sebelum checkout',
    sampleInput: `{ "voucher": "PROMO50" }`,
  },
  {
    api: 'bootcamp', method: 'POST', path: '/bill-callback', module: 'Checkout', auth: false,
    desc: 'Webhook callback status pembayaran dari payment gateway',
    sampleInput: `{
  "id": "pay_123",
  "amount": 500000,
  "status": "PAID",
  "external_id": "INV-...",
  "currency": "IDR",
  "description": "Pembayaran Bootcamp"
}`,
  },
  { api: 'bootcamp', method: 'GET', path: '/my/transaction', module: 'Checkout', auth: true, desc: 'Riwayat transaksi milik siswa (?page=1&per_page=10&search=)' },
  { api: 'bootcamp', method: 'GET', path: '/my/:invoice/transaction', module: 'Checkout', auth: true, desc: 'Detail invoice transaksi siswa' },

  { api: 'bootcamp', method: 'GET', path: '/my/dashboard', module: 'LMS', auth: true, desc: 'Ringkasan dashboard belajar siswa' },
  { api: 'bootcamp', method: 'GET', path: '/my/course', module: 'LMS', auth: true, desc: 'Daftar kursus yang sudah diikuti siswa' },
  { api: 'bootcamp', method: 'GET', path: '/my/course/:slug', module: 'LMS', auth: true, desc: 'Detail materi & progres kursus siswa' },
  { api: 'bootcamp', method: 'GET', path: '/my/:slug/journey', module: 'LMS', auth: true, desc: 'Peta perjalanan belajar / roadmap materi' },
  {
    api: 'bootcamp', method: 'POST', path: '/my/:slug/session', module: 'LMS', auth: true,
    desc: 'Catat progres sesi video / materi selesai',
    sampleInput: `{ "material_id": 10 }`,
  },
  {
    api: 'bootcamp', method: 'POST', path: '/my/:slug/session/reading', module: 'LMS', auth: true,
    desc: 'Catat log bacaan materi PDF/teks',
    sampleInput: `{ "reading_id": 5 }`,
  },
  { api: 'bootcamp', method: 'GET', path: '/my/:slug/quiz', module: 'LMS', auth: true, desc: 'Ambil soal kuis terjadwal' },
  {
    api: 'bootcamp', method: 'POST', path: '/my/question', module: 'LMS', auth: true,
    desc: 'Mulai/ambil pertanyaan kuis',
    sampleInput: `{ "quiz_id": 1 }`,
  },
  {
    api: 'bootcamp', method: 'POST', path: '/my/answer', module: 'LMS', auth: true,
    desc: 'Kirim jawaban kuis siswa',
    sampleInput: `{ "question_id": 1, "answer_id": 3 }`,
  },
  { api: 'bootcamp', method: 'GET', path: '/my/:slug/task', module: 'LMS', auth: true, desc: 'Daftar tugas siswa per kursus' },
  {
    api: 'bootcamp', method: 'POST', path: '/my/assignment', module: 'LMS', auth: true,
    desc: 'Upload file tugas ke MinIO (multipart/form-data: file, task_id)',
    sampleInput: `// Multipart FormData: task_id=1, file=<PDF/ZIP>`,
  },
  {
    api: 'bootcamp', method: 'POST', path: '/my/assignment/link', module: 'LMS', auth: true,
    desc: 'Kumpul tugas berupa URL link',
    sampleInput: `{ "task_id": 1, "attachment": "https://github.com/user/project" }`,
  },
  {
    api: 'bootcamp', method: 'POST', path: '/my/absence', module: 'LMS', auth: true,
    desc: 'Check-in / absensi sesi webinar siswa',
    sampleInput: `{ "topic_schedule_id": 1 }`,
  },
  {
    api: 'bootcamp', method: 'POST', path: '/my/:slug/consultation', module: 'LMS', auth: true,
    desc: 'Ajukan jadwal konsultasi dengan mentor',
    sampleInput: `{ "mentor_id": 2, "date": "2026-12-01", "notes": "Review tugas akhir" }`,
  },
  { api: 'bootcamp', method: 'GET', path: '/my/profile', module: 'Profile', auth: true, desc: 'Ambil data profil lengkap siswa' },
  {
    api: 'bootcamp', method: 'POST', path: '/my/profile', module: 'Profile', auth: true,
    desc: 'Perbarui data profil siswa',
    sampleInput: `{ "name": "Budi Santoso", "bio": "Fullstack Learner" }`,
  },
  { api: 'bootcamp', method: 'POST', path: '/my/profile/avatar', module: 'Profile', auth: true, desc: 'Upload foto avatar profil ke MinIO (multipart)' },
  { api: 'bootcamp', method: 'POST', path: '/my/profile/cv', module: 'Profile', auth: true, desc: 'Upload dokumen CV siswa ke MinIO (multipart)' },
  { api: 'bootcamp', method: 'GET', path: '/my/certificate', module: 'Certificate', auth: true, desc: 'Daftar sertifikat milik siswa' },
  { api: 'bootcamp', method: 'GET', path: '/certificate/:id', module: 'Certificate', auth: false, desc: 'Verifikasi keaslian sertifikat publik' },

  {
    api: 'bootcamp', method: 'POST', path: '/bridge/save', module: 'Bridge & Storage', auth: false,
    desc: 'Simpan payload transfer sesi/cart ke Redis (TTL 60 detik)',
    sampleInput: `{
  "data": {
    "courseSlug": "fullstack-web-developer",
    "priceId": 5,
    "from": "karisma-docs-playground"
  }
}`,
    expectedOutput: `{
  "success": true,
  "message": "Ready to transfer",
  "token": "550e8400-e29b-41d4-a716-446655440000",
  "expires_in": 60
}`,
  },
  {
    api: 'bootcamp', method: 'GET', path: '/bridge/retrieve', module: 'Bridge & Storage', auth: false,
    desc: 'Ambil & langsung hapus token transfer dari Redis (?token=UUID)',
    expectedOutput: `{
  "success": true,
  "data": { "courseSlug": "fullstack-web-developer", "priceId": 5 }
}`,
  },
  { api: 'bootcamp', method: 'GET', path: '/minio', module: 'Bridge & Storage', auth: false, desc: 'Tes koneksi & daftar objek di bucket MinIO' },
  { api: 'bootcamp', method: 'GET', path: '/minio/presigned-url', module: 'Bridge & Storage', auth: false, desc: 'Generate presigned GET URL sementara dari MinIO (?object=test.txt)' },

  // === new-karisma-hybrid-api / backend-v3 (:3003) ===
  {
    api: 'hybrid', method: 'POST', path: '/auth/login', module: 'Auth', auth: false,
    desc: 'Login Hybrid user menghasilkan JWT token',
    sampleInput: `{
  "email": "dev@karismaacademy.com",
  "password": "<PASSWORD_ADMIN_CMS>"
}`,
    expectedOutput: `{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": 1, "email": "dev@karismaacademy.com" }
  }
}`,
  },
  {
    api: 'hybrid', method: 'POST', path: '/auth/register', module: 'Auth', auth: false,
    desc: 'Registrasi user baru di Hybrid',
    sampleInput: `{
  "email": "hybrid.user@example.com",
  "password": "Password123!",
  "name": "Peserta Hybrid",
  "phone": "081234567890"
}`,
  },
  {
    api: 'hybrid', method: 'POST', path: '/auth/sso-verify', module: 'Bridge & Storage', auth: false,
    desc: 'Verifikasi token SSO dari portal utama & terbitkan sesi baru',
    sampleInput: `{ "token": "<SSO_TOKEN>" }`,
  },
  {
    api: 'hybrid', method: 'POST', path: '/auth/otp/request', module: 'Auth', auth: false,
    desc: 'Kirim kode OTP login ke email via Mailtrap/SMTP',
    sampleInput: `{ "email": "peserta@example.com" }`,
  },
  {
    api: 'hybrid', method: 'POST', path: '/auth/otp/verify', module: 'Auth', auth: false,
    desc: 'Verifikasi kode OTP menjadi sesi login',
    sampleInput: `{ "email": "peserta@example.com", "otp": "123456" }`,
  },
  {
    api: 'hybrid', method: 'POST', path: '/magic-link/request', module: 'Auth', auth: false,
    desc: 'Kirim link login instan tanpa password ke email',
    sampleInput: `{ "email": "dev@karismaacademy.com" }`,
  },
  { api: 'hybrid', method: 'GET', path: '/magic-link/:token', module: 'Auth', auth: false, desc: 'Verifikasi Magic Link & kembalikan JWT token' },

  {
    api: 'hybrid', method: 'GET', path: '/categories', module: 'Catalog', auth: false,
    desc: 'Daftar kategori kursus Hybrid',
    expectedOutput: `{
  "success": true,
  "data": [{ "id": 1, "name": "Web Development", "slug": "web-development" }]
}`,
  },
  {
    api: 'hybrid', method: 'GET', path: '/courses', module: 'Catalog', auth: false,
    desc: 'Daftar program/event/e-course Hybrid',
    expectedOutput: `{
  "success": true,
  "data": [{ "id": 1, "title": "...", "slug": "..." }]
}`,
  },
  { api: 'hybrid', method: 'GET', path: '/courses/:slug', module: 'Catalog', auth: false, desc: 'Detail kursus Hybrid beserta modul & harga' },
  { api: 'hybrid', method: 'GET', path: '/courses/:slug/reviews', module: 'Catalog', auth: false, desc: 'Daftar ulasan peserta per kursus' },
  {
    api: 'hybrid', method: 'POST', path: '/courses/redeem', module: 'Checkout', auth: true,
    desc: 'Redeem kode voucher kursus/event',
    sampleInput: `{ "voucher_code": "GRATIS2026" }`,
  },

  {
    api: 'hybrid', method: 'POST', path: '/payment', module: 'Checkout', auth: false,
    desc: 'Buat transaksi pembayaran Xendit (mendukung auto-register email)',
    sampleInput: `{
  "email": "pembeli@example.com",
  "name": "Pembeli Test",
  "phone": "081234567890",
  "price_id": 1,
  "payment_channel": "QRIS"
}`,
  },
  {
    api: 'hybrid', method: 'POST', path: '/payment/check-voucher', module: 'Checkout', auth: false,
    desc: 'Cek validitas voucher (4 huruf awal = code, sisanya = uniquePart)',
    sampleInput: `{ "voucher": "KARS1234" }`,
  },
  {
    api: 'hybrid', method: 'POST', path: '/payment/check-email', module: 'Checkout', auth: false,
    desc: 'Cek apakah email pembeli sudah terdaftar sebelum checkout',
    sampleInput: `{ "email": "dev@karismaacademy.com" }`,
  },
  { api: 'hybrid', method: 'GET', path: '/payment/status/:id', module: 'Checkout', auth: false, desc: 'Cek status pembayaran transaksi' },
  { api: 'hybrid', method: 'POST', path: '/payment/webhook', module: 'Checkout', auth: false, desc: 'Webhook Xendit untuk aktivasi transaksi lunas' },
  { api: 'hybrid', method: 'POST', path: '/payment/simulate/:id', module: 'Checkout', auth: true, desc: 'Simulasi pelunasan transaksi saat testing sandbox lokal' },
  { api: 'hybrid', method: 'GET', path: '/payment/history', module: 'Checkout', auth: true, desc: 'Riwayat transaksi user Hybrid' },

  { api: 'hybrid', method: 'GET', path: '/course', module: 'LMS', auth: true, desc: 'Daftar kelas/event aktif milik user (/programmu)' },
  {
    api: 'hybrid', method: 'POST', path: '/course/claim', module: 'LMS', auth: true,
    desc: 'Klaim kelas gratis / event',
    sampleInput: `{ "voucher_code": "EVENT123" }`,
  },
  {
    api: 'hybrid', method: 'POST', path: '/course/absence', module: 'LMS', auth: true,
    desc: 'Catat absensi kehadiran event/kelas',
    sampleInput: `{ "course_id": 1, "topic_id": 1 }`,
  },
  {
    api: 'hybrid', method: 'POST', path: '/course/items/:itemId/complete', module: 'LMS', auth: true,
    desc: 'Tandai item materi selesai',
    sampleInput: `{ "course_id": 1 }`,
  },
  { api: 'hybrid', method: 'POST', path: '/course/quizzes/:quizId/start', module: 'LMS', auth: true, desc: 'Mulai attempt kuis baru' },
  {
    api: 'hybrid', method: 'POST', path: '/course/quizzes/:quizId/answer', module: 'LMS', auth: true,
    desc: 'Simpan jawaban per soal kuis',
    sampleInput: `{ "question_id": 1, "answer_id": 2 }`,
  },
  { api: 'hybrid', method: 'POST', path: '/course/quizzes/:quizId/submit', module: 'LMS', auth: true, desc: 'Submit & hitung skor akhir kuis' },
  { api: 'hybrid', method: 'POST', path: '/course/tasks/:taskId/submit', module: 'LMS', auth: true, desc: 'Upload file tugas praktik ke MinIO (bucket: assignments)' },
  { api: 'hybrid', method: 'GET', path: '/course/courses/:courseId/next-item', module: 'LMS', auth: true, desc: 'Navigasi otomatis ke materi berikutnya' },

  { api: 'hybrid', method: 'GET', path: '/certificate/:slug', module: 'Certificate', auth: true, desc: 'Unduh / ambil data sertifikat siswa' },
  { api: 'hybrid', method: 'GET', path: '/certificate/:slug/:userId/verify', module: 'Certificate', auth: false, desc: 'Verifikasi publik keaslian sertifikat via QR' },
  { api: 'hybrid', method: 'GET', path: '/certificate/:slug/:userId/competency', module: 'Certificate', auth: false, desc: 'Generate PDF sertifikat kompetensi' },
  { api: 'hybrid', method: 'GET', path: '/certificate/:slug/:userId/completion', module: 'Certificate', auth: false, desc: 'Generate PDF sertifikat kelulusan (completion)' },
];

export const ENDPOINTS = RAW_ENDPOINTS.map((ep) => ({
  ...ep,
  sampleInput: ep.sampleInput || (ep.method === 'POST' ? '{\n  \n}' : ''),
  expectedOutput:
    ep.expectedOutput || (ep.method === 'GET' ? DEFAULT_RES.get : DEFAULT_RES.post),
}));
