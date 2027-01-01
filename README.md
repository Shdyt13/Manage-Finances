![Manage Finances Banner](./docs/banner-16x10.jpg)

# Manage Finances (v1.0.0)

Aplikasi pencatatan dan pemantauan keuangan pribadi (**IDR**) berbasis **Local-First & Offline-First PWA**. Seluruh data transaksi disimpan secara privat di perangkat pengguna melalui **IndexedDB** tanpa ketergantungan backend atau cloud database.

**Live Demo:** [https://manage-finances.gendigital-id.workers.dev](https://manage-finances.gendigital-id.workers.dev)  
**Dokumen PRD:** [docs/PRD-v1.0.0.md](./docs/PRD-v1.0.0.md)

---

## Fitur Utama
- **Dashboard & Ringkasan Otomatis:** Saldo berjalan, pemasukan, pengeluaran, selisih bersih, grafik arus kas (Recharts), mode privasi saldo (*Text Scramble*), dan transaksi terbaru.
- **CRUD Transaksi:** Input nominal integer Rupiah (IDR), tanggal kalender lokal, keterangan opsional, filter jenis & rentang tanggal, serta pencarian cepat.
- **6 Horizon Laporan Keuangan:** Harian, Mingguan (ISO Week Senin–Minggu), Bulanan, Tahunan, Lima Tahunan, dan Rentang Khusus dengan *drill-down* daftar transaksi.
- **Keamanan PIN (Web Crypto API):** Verifikasi lokal menggunakan PBKDF2 + salt unik, jeda/backoff percobaan gagal, auto-lock sesi, ganti PIN, dan prosedur reset.
- **Backup & Restore:** Snapshot otomatis internal (maks. 7), ekspor JSON manual + opsi enkripsi **AES-256-GCM**, serta restore transaksional mode `Merge` dan `Replace` (dengan snapshot pra-replace).
- **PWA & Offline-First:** Manifest lengkap, ikon shortcut 48/180/192/512/maskable, tombol instalasi 1-klik, service worker native (`public/sw.js`), indikator offline, dan notifikasi pembaruan versi tanpa paksa reload.
- **Desain Glassmorphism Adaptif:** Mendukung tema *Adaptif*, *Terang*, dan *Gelap* selaras dengan identitas warna `#0F172A`, `#3B82F6`, `#10B981`, dan `#EF4444`.

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite 7, Tailwind CSS v4, Framer Motion, Lucide React, Recharts
- **State & Storage:** Zustand, IndexedDB (Dexie.js), React Hook Form, Zod
- **Security & PWA:** Web Crypto API (PBKDF2 & AES-GCM), Native Service Worker (`public/sw.js`)
- **Testing & Hosting:** Vitest, `fake-indexeddb`, Cloudflare Workers Static Assets (`cf` CLI)

## Struktur Direktori
```text
Manage-Finances/
├── docs/                  # PRD v1.0.0 dan banner proyek
├── public/                # Manifest PWA, ikon shortcut, sw.js, offline.html
├── src/
│   ├── app/               # Root App, Router, dan Providers
│   ├── components/        # UI primitives, motion effects, forms, charts, layout
│   ├── database/          # Dexie IndexedDB schema, migrations, repositories
│   ├── features/          # Dashboard, Transactions, Reports, Security, Backup, Settings
│   ├── hooks/             # Theme sync, auto-lock, online status, PWA install
│   ├── services/          # Financial, transaction, report, security, backup, storage
│   ├── stores/            # Zustand stores (finance, preferences, security, PWA)
│   ├── styles/            # Tailwind v4 design tokens & glassmorphism styles
│   ├── types/             # TypeScript domain models
│   └── utils/             # Currency/date formatters & Zod validation schemas
├── tests/                 # Unit, integration, dan E2E user-journey tests
├── cloudflare.config.ts   # Konfigurasi Cloudflare Workers Static Assets
└── vite.config.ts         # Konfigurasi Vite + @cloudflare/vite-plugin
```

## Perintah Pengembangan & Pengujian
```bash
npm install
npm run dev        # Jalankan server lokal
npm test           # Jalankan unit, integration, & E2E test (Vitest)
npm run typecheck  # Validasi TypeScript strict
npm run build      # Build produksi
npm run preview    # Pratinjau build produksi
```

## Catatan Privasi & Data Lokal
- Seluruh data transaksi disimpan lokal di IndexedDB perangkat (`manage_finances_db`) dan tidak dikirim ke server pada versi 1.0.0.
- PIN aplikasi membatasi akses antarmuka di perangkat ini dan tidak mengenkripsi database IndexedDB secara otomatis. Untuk cadangan jangka panjang atau pemindahan perangkat, gunakan fitur **Ekspor Backup JSON (Terenkripsi AES-256-GCM)** secara berkala.
