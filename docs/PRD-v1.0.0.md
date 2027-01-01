# Product Requirements Document (PRD)
# Manage Finances

**Versi Dokumen:** 1.0.0  
**Versi Produk:** 1.0.0  
**Status:** Draft — Baseline Pengembangan  
**Platform:** Web Application / Progressive Web App (PWA)  
**Bahasa:** Bahasa Indonesia  
**Mata Uang:** Rupiah Indonesia (IDR)  
**Arsitektur:** Local-First, Offline-First  
**Hosting:** Cloudflare Pages  
**Tanggal:** 31 Desember 2026

---

## 1. Ringkasan Produk

### 1.1 Nama Produk
**Manage Finances**

### 1.2 Deskripsi
Manage Finances adalah aplikasi pencatatan dan pemantauan keuangan pribadi berbasis web yang dirancang agar pengguna dapat mencatat pemasukan dan pengeluaran harian secara cepat, sederhana, dan konsisten.

Aplikasi menggunakan pendekatan **Local-First PWA**. Seluruh data transaksi disimpan secara lokal pada perangkat pengguna melalui IndexedDB. Aplikasi dapat digunakan tanpa koneksi internet setelah aset aplikasi berhasil dimuat dan tersedia di perangkat.

### 1.3 Latar Belakang Masalah
Pengguna dengan sumber pendapatan yang tidak tetap sering mengalami kesulitan dalam:
- Mengingat seluruh transaksi kecil yang terjadi setiap hari.
- Mengetahui total pemasukan dan pengeluaran secara akurat.
- Melihat selisih pemasukan dan pengeluaran dalam periode tertentu.
- Meninjau riwayat keuangan harian hingga tahunan.
- Menjaga catatan keuangan tetap tersedia ketika tidak ada koneksi internet.

Manage Finances ditujukan untuk mengurangi hambatan tersebut melalui pencatatan transaksi yang minimal dan laporan otomatis.

### 1.4 Visi Produk
Menjadi aplikasi pencatatan keuangan pribadi yang sederhana, cepat, privat, dan dapat diandalkan untuk membantu pengguna memahami arus keuangan mereka.

---

## 2. Tujuan dan Indikator Keberhasilan

### 2.1 Tujuan Produk
1. Mempermudah pencatatan pemasukan dan pengeluaran harian.
2. Mengurangi ketergantungan pengguna pada ingatan.
3. Menghitung pemasukan, pengeluaran, dan selisih secara otomatis.
4. Menyediakan laporan dalam beberapa rentang waktu.
5. Menyimpan data transaksi secara lokal pada perangkat.
6. Mendukung penggunaan offline dan instalasi sebagai PWA.
7. Menyediakan mekanisme backup dan restore.
8. Membatasi akses aplikasi menggunakan PIN.

### 2.2 Indikator Keberhasilan
- Pengguna dapat menyimpan transaksi baru dalam beberapa langkah.
- Transaksi tersimpan tetap tersedia setelah aplikasi ditutup dan dibuka kembali.
- Dashboard dan laporan diperbarui setelah transaksi dibuat, diubah, atau dihapus.
- Fitur inti pencatatan dapat digunakan tanpa internet.
- Backup dapat diekspor dan dipulihkan melalui proses validasi.
- Aplikasi dapat diinstal pada browser/perangkat yang mendukung PWA.
- Aplikasi berjalan baik pada layar ponsel, tablet, dan desktop.

---

## 3. Target Pengguna dan Kebutuhan

### 3.1 Target Pengguna
Individu yang ingin mencatat keuangan pribadi, termasuk pengguna dengan:
- Pendapatan tetap maupun tidak tetap.
- Penghasilan dari pekerjaan, freelance, proyek, atau sumber lainnya.
- Kebutuhan mencatat pengeluaran harian dalam nominal kecil maupun besar.
- Preferensi menyimpan data keuangan di perangkat sendiri.

### 3.2 Kebutuhan Utama
- Form transaksi yang ringkas.
- Nominal transaksi mudah dimasukkan.
- Keterangan transaksi bersifat opsional.
- Riwayat transaksi yang mudah dicari dan ditinjau.
- Laporan keuangan yang mudah dipahami.
- Data tetap tersedia secara offline.
- Backup eksternal agar data tidak hanya bergantung pada satu perangkat.

---

## 4. Ruang Lingkup Produk

### 4.1 Fitur dalam Versi 1.0.0
| ID | Modul | Deskripsi |
|---|---|---|
| MF-001 | Dashboard | Ringkasan saldo, pemasukan, pengeluaran, dan transaksi terbaru |
| MF-002 | Input Transaksi | Pencatatan pemasukan dan pengeluaran |
| MF-003 | Riwayat Transaksi | Daftar transaksi dengan filter dan pencarian |
| MF-004 | Manajemen Transaksi | Melihat detail, mengubah, dan menghapus transaksi |
| MF-005 | Laporan Keuangan | Laporan harian, mingguan, bulanan, tahunan, lima tahunan, dan rentang khusus |
| MF-006 | Database Lokal | Penyimpanan data menggunakan IndexedDB |
| MF-007 | Backup & Restore | Snapshot otomatis, ekspor, dan pemulihan data |
| MF-008 | Keamanan Aplikasi | PIN untuk membatasi akses aplikasi |
| MF-009 | PWA | Instalasi aplikasi pada perangkat yang mendukung |
| MF-010 | Offline Support | Penggunaan fitur inti tanpa koneksi internet |
| MF-011 | Pengaturan | Tema, saldo awal, dan preferensi aplikasi |

### 4.2 Di Luar Ruang Lingkup Versi 1.0.0
Fitur berikut tidak termasuk dalam rilis awal:
- Sinkronisasi data antarperangkat atau cloud.
- Integrasi langsung dengan rekening bank.
- Integrasi e-wallet atau pengambilan transaksi otomatis.
- Payment gateway.
- Multi-user atau pengelolaan banyak akun.
- Manajemen investasi.
- Akuntansi bisnis.
- Rekomendasi atau penasihat keuangan berbasis AI.

---

## 5. Persyaratan Fungsional

### 5.1 MF-001 — Dashboard

Dashboard menampilkan ringkasan kondisi keuangan pengguna.

**Informasi yang ditampilkan:**
- Saldo berjalan.
- Total pemasukan pada periode terpilih.
- Total pengeluaran pada periode terpilih.
- Selisih pemasukan dan pengeluaran.
- Grafik arus keuangan.
- Daftar transaksi terbaru.
- Akses cepat untuk menambahkan pemasukan atau pengeluaran.

**Ketentuan:**
- Nilai dashboard dihitung dari data transaksi lokal dan saldo awal.
- Pengguna dapat memilih periode ringkasan yang tersedia.
- Dashboard diperbarui setelah transaksi berhasil ditambahkan, diubah, atau dihapus.
- Jika belum ada transaksi, tampilkan keadaan kosong yang informatif.

### 5.2 MF-002 — Input Transaksi

Pengguna dapat membuat transaksi pemasukan atau pengeluaran.

**Field wajib:**
| Field | Tipe | Ketentuan |
|---|---|---|
| Jenis transaksi | Enum | `income` atau `expense` |
| Nominal | Integer | Harus lebih besar dari 0 |
| Tanggal | Date | Default tanggal lokal hari ini |

**Field opsional:**
| Field | Tipe | Ketentuan |
|---|---|---|
| Keterangan | String | Boleh kosong |

**Perilaku sistem:**
1. Pengguna memilih jenis transaksi.
2. Pengguna memasukkan nominal.
3. Pengguna dapat mengisi keterangan dan mengubah tanggal.
4. Sistem memvalidasi input.
5. Sistem menyimpan transaksi ke IndexedDB.
6. Sistem memperbarui ringkasan dan laporan setelah penyimpanan berhasil.

**Validasi:**
- Nominal wajib diisi.
- Nominal harus berupa bilangan bulat positif.
- Nominal nol atau negatif ditolak.
- Nilai uang disimpan sebagai integer Rupiah, bukan floating point.
- Keterangan kosong tetap diperbolehkan dan ditampilkan sebagai “Tanpa keterangan”.

### 5.3 MF-003 — Riwayat Transaksi

Sistem menampilkan daftar transaksi yang tersimpan.

**Informasi minimal:**
- Tanggal.
- Jenis transaksi.
- Keterangan.
- Nominal.

**Fitur:**
- Urutkan transaksi berdasarkan tanggal terbaru.
- Filter jenis transaksi.
- Filter rentang tanggal.
- Pencarian berdasarkan keterangan.
- Akses ke detail transaksi.
- Akses ke tindakan edit dan hapus.

### 5.4 MF-004 — Manajemen Transaksi

Pengguna dapat melihat, mengubah, dan menghapus transaksi.

**Edit:**
- Pengguna dapat mengubah tanggal, jenis, nominal, dan keterangan.
- `updatedAt` diperbarui ketika data berhasil diubah.
- Ringkasan dan laporan dihitung ulang.

**Hapus:**
- Sistem meminta konfirmasi sebelum menghapus.
- Setelah penghapusan berhasil, dashboard dan laporan diperbarui.
- Penghapusan tidak boleh meninggalkan nilai agregat yang tidak konsisten.

### 5.5 MF-005 — Laporan Keuangan

Sistem menyediakan laporan berdasarkan enam jenis rentang waktu.

| Jenis | Definisi Periode |
|---|---|
| Harian | Satu tanggal kalender, `YYYY-MM-DD` |
| Mingguan | Minggu ISO, Senin sampai Minggu |
| Bulanan | Satu bulan kalender, `YYYY-MM` |
| Tahunan | Satu tahun kalender, `YYYY` |
| Lima Tahunan | Blok lima tahun kalender, misalnya 2027–2031 |
| Rentang Khusus | Tanggal mulai dan tanggal akhir yang dipilih pengguna |

**Kolom laporan utama:**
- Periode.
- Total pengeluaran.
- Total pemasukan.
- Selisih bersih.

**Informasi tambahan:**
- Jumlah transaksi.
- Daftar transaksi dalam periode terpilih.
- Detail transaksi ketika baris periode dipilih.

**Aturan perhitungan:**
- `totalIncome` = jumlah transaksi bertipe `income` dalam periode.
- `totalExpense` = jumlah transaksi bertipe `expense` dalam periode.
- `netBalance` = `totalIncome - totalExpense`.
- Periode tanpa transaksi dapat ditampilkan dengan nilai nol.
- Periode di masa depan tidak boleh ditampilkan seolah-olah memiliki data aktual.
- Batas periode mengikuti kalender lokal pengguna.
- Minggu menggunakan standar ISO: Senin sebagai hari pertama.

### 5.6 MF-006 — Database Lokal

Semua data transaksi versi 1.0.0 disimpan di perangkat pengguna melalui IndexedDB.

**Ketentuan:**
- Database utama: `manage_finances_db`.
- Gunakan Dexie.js sebagai pembungkus IndexedDB.
- IndexedDB menjadi sumber data utama aplikasi.
- UI tidak boleh mengakses database secara langsung.
- Akses data dilakukan melalui repository dan service layer.
- Tidak ada pengiriman transaksi ke server atau database cloud pada versi ini.

**Store yang direncanakan:**
| Store | Data |
|---|---|
| `transactions` | Data transaksi |
| `settings` | Tema, mata uang, saldo awal, preferensi backup |
| `security` | Verifier PIN, salt, dan informasi pembatasan percobaan |
| `backup_history` | Riwayat snapshot dan backup |
| `metadata` | Versi database, versi aplikasi, ID instalasi |

**Index utama:**
- `id`
- `date`
- `type`

### 5.7 MF-007 — Backup & Restore

Sistem menyediakan backup otomatis internal dan backup manual eksternal.

#### A. Backup Otomatis
- Sistem membuat snapshot internal secara berkala ketika aplikasi aktif.
- Sistem memeriksa apakah snapshot perlu dibuat ketika aplikasi dibuka atau kembali aktif.
- Sistem menyimpan riwayat snapshot.
- Sistem membatasi jumlah snapshot internal yang dipertahankan.
- Sistem memberi tahu pengguna jika proses backup gagal.

**Batasan platform:** PWA tidak dapat menjamin tugas terjadwal berjalan ketika aplikasi benar-benar tertutup. Snapshot internal di IndexedDB juga bukan backup independen karena dapat hilang bersama data browser atau perangkat.

#### B. Backup Manual
- Pengguna dapat mengekspor data ke file JSON.
- File disimpan ke lokasi eksternal melalui mekanisme browser.
- Pengguna dapat memindahkan file ke media penyimpanan lain.
- Backup manual merupakan mekanisme utama untuk perlindungan data jangka panjang.

#### C. Restore
Sistem menyediakan proses pemulihan dari file backup.

Langkah restore:
1. Pengguna memilih file backup.
2. Sistem memvalidasi format, versi, dan struktur file.
3. Sistem menampilkan ringkasan data yang akan dipulihkan.
4. Pengguna memilih mode `Replace` atau `Merge`.
5. Sistem membuat snapshot sebelum proses `Replace`.
6. Sistem menjalankan pemulihan secara transaksional.
7. Sistem memperbarui dashboard dan laporan.
8. Sistem menampilkan hasil pemulihan.

**Mode Replace:**
- Mengganti data lokal dengan data dari backup.

**Mode Merge:**
- Menggabungkan data backup dengan data lokal.
- Duplikasi diperiksa menggunakan ID transaksi.
- Transaksi dengan ID yang sudah ada tidak boleh digandakan.

**Keamanan backup:**
- Backup terenkripsi dapat disediakan menggunakan AES-GCM.
- Enkripsi backup harus menggunakan passphrase yang kuat.
- PIN aplikasi tidak boleh dianggap sebagai passphrase enkripsi backup.

### 5.8 MF-008 — Keamanan Aplikasi

Aplikasi wajib menggunakan PIN untuk membatasi akses.

**Persyaratan:**
- PIN dibuat saat konfigurasi awal.
- PIN minimal 6 digit; disarankan 8 digit atau lebih.
- PIN tidak disimpan dalam bentuk plaintext.
- Verifikasi PIN menggunakan Web Crypto API, PBKDF2, dan salt unik.
- Percobaan PIN yang salah dibatasi dengan mekanisme jeda atau backoff.
- PIN tidak boleh ditulis ke log.
- Pengguna dapat mengganti PIN setelah berhasil membuka aplikasi.
- Aplikasi menyediakan prosedur reset/recovery yang jelas jika PIN terlupakan.
- Aplikasi dapat mengunci kembali setelah periode tidak aktif atau saat kembali dari background sesuai pengaturan.

**Catatan keamanan penting:** PIN pada versi ini berfungsi sebagai pembatas akses antarmuka. PIN tidak otomatis mengenkripsi database IndexedDB. Pengguna dengan akses ke profil browser atau perangkat dapat memiliki cara untuk mengakses data lokal. Produk tidak boleh mengklaim bahwa PIN memberikan enkripsi penuh terhadap data saat tersimpan.

### 5.9 MF-009 — Progressive Web App

Aplikasi harus dapat diinstal pada perangkat dan browser yang mendukung PWA.

**Persyaratan:**
- Memiliki `manifest.webmanifest`.
- Memiliki ikon aplikasi ukuran 192×192 dan 512×512.
- Menyediakan ikon maskable 512×512.
- Menggunakan `display: standalone`.
- Memiliki nama aplikasi dan short name.
- Memiliki start URL dan scope yang sesuai.
- Menyediakan petunjuk instalasi sesuai platform jika prompt instalasi otomatis tidak tersedia.

### 5.10 MF-010 — Offline Support

Fitur inti harus tetap dapat digunakan tanpa internet setelah aplikasi tersedia di perangkat.

**Strategi cache:**
- HTML: network-first dengan fallback offline.
- JavaScript dan CSS: precache atau cache berbasis versi.
- Ikon dan aset statis: cache-first.
- Data transaksi: disimpan di IndexedDB, bukan Cache Storage.
- Data transaksi sensitif tidak boleh dimasukkan ke cache aset statis.

**Pembaruan aplikasi:**
- Aset aplikasi menggunakan versi yang dapat dikelola.
- Pengguna diberi tahu ketika versi baru tersedia.
- Jangan memaksa reload ketika pengguna sedang melakukan transaksi.
- Pembaruan service worker tidak boleh menghapus IndexedDB.
- Migrasi database harus dilakukan secara terkontrol.

### 5.11 MF-011 — Pengaturan

Pengguna dapat mengatur:
- Tema aplikasi.
- PIN.
- Saldo awal.
- Preferensi backup.
- Informasi versi aplikasi.

**Tema:**
- Adaptive: mengikuti pengaturan sistem operasi.
- Light: tema terang.
- Dark: tema gelap.

Pengaturan tema disimpan secara lokal.

---

## 6. Aturan Bisnis dan Perhitungan

### 6.1 Model Transaksi

```typescript
type TransactionType = "income" | "expense";

interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD, tanggal kalender lokal
  type: TransactionType;
  amount: number; // integer Rupiah
  note?: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}
```

Contoh data:

```json
{
  "id": "txn_001",
  "date": "2027-01-01",
  "type": "expense",
  "amount": 25000,
  "note": "Makan siang",
  "createdAt": "2027-01-01T05:00:00.000Z",
  "updatedAt": "2027-01-01T05:00:00.000Z"
}
```

### 6.2 Ringkasan Keuangan

```typescript
interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  closingBalance: number;
}
```

Rumus:
```text
netBalance = totalIncome - totalExpense
closingBalance = openingBalance + netBalance
```

- `openingBalance` harus dikonfigurasi pada penggunaan pertama.
- Perhitungan dilakukan di financial service.
- UI tidak boleh membuat rumus agregasi keuangan yang berbeda-beda.
- Sistem harus menangani batas nilai integer dengan aman.

### 6.3 Identitas dan Waktu
- Setiap transaksi memiliki ID unik.
- Tanggal transaksi disimpan sebagai tanggal kalender lokal `YYYY-MM-DD`.
- Timestamp pembuatan dan perubahan disimpan dalam ISO 8601.
- Zona waktu tidak boleh menyebabkan tanggal transaksi bergeser ketika data dibaca kembali.

---

## 7. Persyaratan Non-Fungsional

### 7.1 Performa
- Form transaksi harus ringan dan responsif.
- Penyimpanan transaksi dilakukan segera setelah validasi berhasil.
- Dashboard dan laporan harus diperbarui tanpa reload halaman penuh.
- Query data harus memanfaatkan index IndexedDB yang relevan.

### 7.2 Reliabilitas
- Data harus tetap ada setelah aplikasi direfresh atau dibuka kembali.
- Operasi perubahan data harus menjaga konsistensi.
- Restore harus memiliki validasi dan penanganan kegagalan.
- Aplikasi harus memberi pesan yang jelas ketika storage tidak tersedia atau hampir penuh.

### 7.3 Privasi
- Data transaksi tidak dikirim ke server pada versi 1.0.0.
- Tidak ada cloud database atau sinkronisasi.
- Data tetap berada pada penyimpanan lokal browser/perangkat.
- Pengguna bertanggung jawab menyimpan backup eksternal secara berkala.

### 7.4 Kompatibilitas dan Responsivitas
- Mobile-first.
- Mendukung ponsel, tablet, dan desktop.
- Navigasi ponsel menggunakan bottom navigation.
- Tablet menggunakan navigasi adaptif.
- Desktop menggunakan sidebar atau navigasi yang sesuai.
- Mendukung browser modern yang memiliki IndexedDB dan service worker.

### 7.5 Aksesibilitas dan Kemudahan Penggunaan
- Kontrol input memiliki label yang jelas.
- Tombol utama mudah dijangkau pada layar ponsel.
- Status sukses dan gagal mudah dipahami.
- Warna bukan satu-satunya pembeda pemasukan dan pengeluaran.
- Ukuran teks dan kontras harus nyaman dibaca.

---

## 8. UI/UX dan Struktur Halaman

### 8.1 Struktur Navigasi
Halaman utama:
1. Dashboard
2. Transaksi
3. Laporan
4. Pengaturan

### 8.2 Dashboard
Urutan prioritas informasi:
1. Saldo berjalan.
2. Total pemasukan dan pengeluaran.
3. Tombol tambah pemasukan/pengeluaran.
4. Ringkasan periode.
5. Grafik arus keuangan.
6. Transaksi terbaru.

### 8.3 Form Transaksi
- Jenis transaksi mudah dipilih.
- Nominal menjadi input utama.
- Keterangan tidak wajib.
- Tanggal otomatis menggunakan hari ini.
- Tampilkan validasi secara langsung dan jelas.

### 8.4 Identitas Visual
- Tema adaptif dengan pilihan manual Light dan Dark.
- Pemasukan menggunakan warna hijau.
- Pengeluaran menggunakan warna merah.
- Tetap gunakan teks atau ikon sebagai pembeda selain warna.
- Tampilan bersih, sederhana, dan tidak membebani pengguna dengan informasi berlebihan.

---

## 9. Arsitektur dan Teknologi

### 9.1 Arsitektur
Gunakan pendekatan:
- Local-First.
- Client-Side Application.
- Offline-First PWA.
- Modular Architecture.
- Repository Pattern.
- Service Layer.

### 9.2 Rekomendasi Tech Stack

| Area | Teknologi |
|---|---|
| UI | React.js |
| Bahasa | TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Icons | Lucide React |
| Routing | React Router |
| State Management | Zustand |
| Local Database | IndexedDB |
| Database Wrapper | Dexie.js |
| Form | React Hook Form |
| Validation | Zod |
| Charts | Recharts |
| PWA | vite-plugin-pwa |
| Cryptography | Web Crypto API |
| Hosting | Cloudflare Pages |
| Unit Test | Vitest |
| E2E Test | Playwright |

### 9.3 Layer Arsitektur
1. **UI Layer** — halaman, komponen, form, dan visualisasi.
2. **Application/Business Layer** — use case dan aturan bisnis.
3. **Data Access Layer** — repository untuk operasi data.
4. **Storage Layer** — IndexedDB melalui Dexie.js.

### 9.4 Service Utama
- `transaction.service.ts`
- `financial.service.ts`
- `report.service.ts`
- `backup.service.ts`
- `security.service.ts`
- `storage.service.ts`

UI berkomunikasi melalui service dan repository. Komponen UI tidak boleh mengakses IndexedDB secara langsung.

### 9.5 Struktur Direktori yang Disarankan

```text
manage-finances/
├── public/
│   ├── icons/
│   ├── manifest.webmanifest
│   └── offline.html
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── providers.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── forms/
│   │   └── charts/
│   ├── features/
│   │   ├── dashboard/
│   │   ├── transactions/
│   │   ├── reports/
│   │   ├── backup/
│   │   ├── security/
│   │   └── settings/
│   ├── database/
│   │   ├── db.ts
│   │   ├── schema.ts
│   │   ├── migrations.ts
│   │   └── repositories/
│   ├── services/
│   ├── hooks/
│   ├── stores/
│   ├── types/
│   ├── utils/
│   ├── styles/
│   └── main.tsx
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 10. PWA dan Deployment

### 10.1 Konfigurasi PWA
Manifest minimal:
- `id`: `/`
- `name`: `Manage Finances`
- `short_name`: `Finances`
- `start_url`: `/`
- `scope`: `/`
- `display`: `standalone`
- `orientation`: `any`
- Ikon 192×192, 512×512, dan maskable 512×512.

### 10.2 Deployment Cloudflare Pages
Konfigurasi build:
| Pengaturan | Nilai |
|---|---|
| Framework preset | React (Vite) |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Package manager | npm |

Cloudflare Pages digunakan untuk meng-host aset aplikasi statis. Data transaksi tidak disimpan di Cloudflare.

### 10.3 Referensi Teknis
- Cloudflare Pages Build Configuration: https://developers.cloudflare.com/pages/configuration/build-configuration/
- Cloudflare Pages Git Integration: https://developers.cloudflare.com/pages/get-started/git-integration/
- Vite Static Deploy: https://vite.dev/guide/static-deploy.html
- Dexie.js: https://dexie.org/docs/
- vite-plugin-pwa: https://vite-pwa-org.netlify.app/
- Offline Data PWA: https://web.dev/learn/pwa/offline-data
- Web Crypto API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API

---

## 11. Skenario Pengujian dan Acceptance Criteria

### 11.1 Transaksi
- [ ] Pengguna dapat membuat transaksi pemasukan.
- [ ] Pengguna dapat membuat transaksi pengeluaran.
- [ ] Transaksi dengan keterangan kosong tetap dapat disimpan.
- [ ] Nominal nol ditolak.
- [ ] Nominal negatif ditolak.
- [ ] Tanggal transaksi tersimpan sesuai tanggal lokal yang dipilih.
- [ ] Pengguna dapat mengubah transaksi.
- [ ] Pengguna dapat menghapus transaksi setelah konfirmasi.
- [ ] Dashboard dan laporan berubah setelah transaksi dimodifikasi.

### 11.2 Saldo dan Laporan
- [ ] Pemasukan meningkatkan saldo berjalan.
- [ ] Pengeluaran menurunkan saldo berjalan.
- [ ] Selisih dihitung sebagai pemasukan dikurangi pengeluaran.
- [ ] Laporan harian benar.
- [ ] Laporan mingguan mengikuti ISO week.
- [ ] Laporan bulanan benar.
- [ ] Laporan tahunan benar.
- [ ] Pengelompokan lima tahunan benar.
- [ ] Rentang tanggal khusus menghasilkan agregasi yang benar.
- [ ] Pengguna dapat membuka transaksi dari periode laporan.

### 11.3 Penyimpanan dan Offline
- [ ] Data tetap tersedia setelah reload.
- [ ] Transaksi dapat dibuat saat offline.
- [ ] Aplikasi dapat dibuka dari aset cache saat offline.
- [ ] Pembaruan aplikasi tidak menghapus database.
- [ ] Migrasi database berjalan tanpa kehilangan data yang tidak semestinya.

### 11.4 Backup dan Restore
- [ ] Pengguna dapat mengekspor backup JSON.
- [ ] File backup divalidasi sebelum restore.
- [ ] Mode Replace mengganti data sesuai ketentuan.
- [ ] Mode Merge tidak menggandakan ID transaksi.
- [ ] Snapshot dibuat sebelum Replace.
- [ ] Kegagalan restore tidak meninggalkan database dalam kondisi parsial.

### 11.5 Keamanan
- [ ] Pengguna harus membuat PIN pada konfigurasi awal.
- [ ] PIN salah tidak membuka aplikasi.
- [ ] PIN benar membuka aplikasi.
- [ ] PIN tidak disimpan sebagai plaintext.
- [ ] Percobaan gagal menerapkan jeda/backoff.
- [ ] Aplikasi dapat mengunci kembali sesuai konfigurasi.

### 11.6 Kompatibilitas
- [ ] Pengujian Android Chrome.
- [ ] Pengujian iOS Safari dengan alur Add to Home Screen.
- [ ] Pengujian Windows Chrome/Edge.
- [ ] Pengujian browser desktop lain yang didukung.
- [ ] Pengujian tablet.
- [ ] Tampilan dan navigasi tetap layak pada berbagai ukuran layar.

---

## 12. Roadmap Pengembangan

### Phase 1 — Project Foundation
- Membuat repository Git.
- Menyiapkan React, Vite, dan TypeScript.
- Menyiapkan Tailwind CSS dan shadcn/ui.
- Menyiapkan struktur direktori modular.
- Membuat design system tema adaptif.
- Membangun layout responsif untuk mobile, tablet, dan desktop.
- Menyiapkan fondasi PWA.

### Phase 2 — Core Finance
- Membuat schema IndexedDB dan konfigurasi Dexie.
- Membuat repository transaksi.
- Mengimplementasikan CRUD transaksi.
- Membuat konfigurasi saldo awal.
- Membuat financial calculation service.

### Phase 3 — Dashboard & Reports
- Membangun dashboard.
- Membangun riwayat transaksi dan filter.
- Membangun laporan harian, mingguan, bulanan, tahunan, lima tahunan, dan rentang khusus.
- Menambahkan grafik dan detail transaksi.

### Phase 4 — Security & Backup
- Membuat setup dan verifikasi PIN.
- Membuat mekanisme session lock.
- Mengimplementasikan backup JSON.
- Mengimplementasikan snapshot internal.
- Mengimplementasikan restore Replace dan Merge.
- Menambahkan validasi dan penanganan kegagalan.

### Phase 5 — PWA
- Menyelesaikan manifest dan ikon.
- Mengimplementasikan service worker.
- Menguji mode offline.
- Menambahkan panduan instalasi.
- Mengimplementasikan pemberitahuan pembaruan aplikasi.

### Phase 6 — QA & Production
- Menjalankan unit test.
- Menjalankan integration test.
- Menjalankan E2E test.
- Menguji lintas perangkat dan browser.
- Meninjau keamanan dan backup.
- Deploy ke Cloudflare Pages.
- Menandai rilis `v1.0.0`.

---

## 13. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Data browser terhapus | Data transaksi hilang | Dorong backup eksternal berkala |
| Pengguna lupa PIN | Tidak dapat masuk | Sediakan prosedur reset/recovery yang jelas |
| PWA tidak berjalan di background | Snapshot otomatis tertunda | Jalankan pemeriksaan saat aplikasi aktif/dibuka |
| Kapasitas storage browser terbatas | Penyimpanan gagal | Tangani error dan tampilkan instruksi backup |
| Pembaruan service worker | Potensi gangguan versi aplikasi | Versioning dan migrasi database terkontrol |
| Backup rusak atau tidak kompatibel | Restore gagal | Validasi schema dan versi sebelum restore |
| PIN dianggap sebagai enkripsi data | Ekspektasi keamanan keliru | Jelaskan batasan PIN dan tawarkan backup terenkripsi |

---

## 14. Asumsi dan Keputusan Produk

Keputusan yang menjadi baseline versi 1.0.0:

| Area | Keputusan |
|---|---|
| Nama aplikasi | Manage Finances |
| Versi | 1.0.0 |
| Bahasa | Bahasa Indonesia |
| Mata uang | IDR |
| Tema | Adaptive, dengan pilihan Light/Dark |
| Keamanan | PIN wajib |
| Backup | Otomatis internal dan manual eksternal |
| Penyimpanan transaksi | IndexedDB lokal |
| Sinkronisasi | Tidak tersedia |
| Backend | Tidak tersedia |
| Database cloud | Tidak tersedia |
| Hosting | Cloudflare Pages |
| Platform | Web/PWA |
| Pendekatan | Local-First dan Offline-First |

### Catatan
- Setiap perangkat memiliki penyimpanan lokal masing-masing.
- Data tidak otomatis berpindah antarperangkat.
- Backup manual diperlukan untuk pemindahan atau pemulihan data.
- Snapshot internal tidak menggantikan backup eksternal.
- Dukungan instalasi PWA bergantung pada browser dan sistem operasi.

---

## 15. Definition of Done

Versi 1.0.0 dinyatakan siap dirilis apabila:
- [ ] Pengguna dapat melakukan setup PIN.
- [ ] Pengguna dapat mengatur saldo awal.
- [ ] Pengguna dapat mencatat pemasukan.
- [ ] Pengguna dapat mencatat pengeluaran.
- [ ] Keterangan transaksi bersifat opsional.
- [ ] Pengguna dapat mengedit dan menghapus transaksi.
- [ ] Dashboard menampilkan saldo dan ringkasan yang benar.
- [ ] Enam jenis laporan tersedia.
- [ ] Tabel laporan menampilkan pengeluaran, pemasukan, dan selisih.
- [ ] Data tersimpan secara lokal.
- [ ] Fitur inti berjalan offline.
- [ ] Aplikasi dapat diinstal sebagai PWA pada platform yang mendukung.
- [ ] Tema adaptif dan pilihan manual tersedia.
- [ ] Backup manual dapat diekspor.
- [ ] Snapshot internal berjalan ketika aplikasi aktif sesuai mekanisme.
- [ ] Restore Replace dan Merge berfungsi.
- [ ] Pembaruan aplikasi tidak menghapus database.
- [ ] Pengujian Android dan desktop selesai.
- [ ] Dokumentasi penggunaan dan batasan data lokal tersedia.

---

## 16. Glosarium

| Istilah | Definisi |
|---|---|
| Local-First | Data utama disimpan dan dikelola di perangkat pengguna |
| Offline-First | Fitur inti dirancang agar tetap dapat digunakan tanpa internet |
| PWA | Progressive Web App, aplikasi web yang dapat menyediakan pengalaman seperti aplikasi terpasang |
| IndexedDB | Database browser untuk menyimpan data terstruktur secara lokal |
| Snapshot | Salinan internal data pada waktu tertentu |
| Backup Eksternal | Salinan data yang diekspor ke lokasi di luar penyimpanan aplikasi |
| Restore | Proses memulihkan data dari backup |
| Replace | Mengganti data lokal dengan data dari backup |
| Merge | Menggabungkan data backup dengan data lokal |
| ISO Week | Standar penomoran minggu dengan Senin sebagai hari pertama |

---

**Akhir Dokumen — PRD Manage Finances v1.0.0**
