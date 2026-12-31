# Manage Finances

Aplikasi pencatatan dan pemantauan keuangan pribadi berbasis web (Local-First & Offline-First PWA).

## Tech Stack
- React 19 + TypeScript + Vite
- Tailwind CSS v4 + Lucide React + Framer Motion
- React Router + Zustand
- IndexedDB (Dexie.js — Phase 2)
- PWA (`vite-plugin-pwa`)
- Hosting: Cloudflare Pages

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Build Produksi

```bash
npm run build
npm run preview
```

## Catatan Data Lokal
Seluruh data transaksi disimpan secara lokal di perangkat pengguna (IndexedDB) dan tidak dikirim ke server cloud pada versi 1.0.0.
