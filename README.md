# Manage Finances (v1.0.0)

Aplikasi pencatatan dan pemantauan keuangan pribadi berbasis **Local-First & Offline-First PWA** (Bahasa Indonesia, mata uang IDR).

## Fitur Utama
- **Dashboard & Ringkasan Otomatis:** Saldo berjalan, pemasukan, pengeluaran, selisih bersih, grafik arus keuangan (Recharts), dan transaksi terbaru.
- **CRUD Transaksi:** Input nominal integer Rupiah (IDR), tanggal kalender lokal, keterangan opsional, filter jenis & rentang tanggal, serta pencarian.
- **6 Jenis Laporan Keuangan:** Harian, Mingguan (ISO Week Senin–Minggu), Bulanan, Tahunan, Lima Tahunan, dan Rentang Khusus dengan drill-down transaksi.
- **Keamanan PIN:** Verifikasi lokal berbasis Web Crypto API (PBKDF2 + salt unik), jeda/backoff percobaan gagal, kunci otomatis, dan prosedur reset.
- **Backup & Restore:** Snapshot internal otomatis (maks. 7), ekspor JSON manual + opsi enkripsi AES-GCM, serta restore mode `Merge` dan `Replace` (dengan snapshot pra-replace).
- **PWA & Offline-First:** Manifest lengkap, ikon 192/512/maskable, service worker precache, notifikasi update tanpa paksa reload, dan panduan instalasi lintas platform.

## Perintah Pengembangan & Pengujian

```bash
npm install
npm run dev        # Jalankan server lokal
npm test           # Jalankan unit & integration test (Vitest)
npm run typecheck  # Validasi TypeScript
npm run build      # Build produksi + PWA (output: dist/)
npm run preview    # Pratinjau build produksi
```

## Deployment ke Cloudflare Pages
Konfigurasi build sesuai PRD:
- **Framework preset:** React (Vite)
- **Production branch:** `main`
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **SPA Routing:** `public/_redirects` (`/* /index.html 200`)

## Catatan Penting Data Lokal & Keamanan
- Seluruh data transaksi disimpan secara lokal pada IndexedDB perangkat (`manage_finances_db`) dan tidak dikirim ke server cloud pada v1.0.0.
- PIN aplikasi membatasi akses antarmuka di perangkat ini dan tidak otomatis mengenkripsi database IndexedDB. Untuk perlindungan data jangka panjang atau pemindahan perangkat, gunakan fitur **Ekspor Backup JSON (Terenkripsi AES-GCM)** secara berkala.
