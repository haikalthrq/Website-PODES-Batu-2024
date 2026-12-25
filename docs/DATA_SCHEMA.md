# Data Schema — PODES Kota Batu 2024

Dokumentasi struktur dataset yang disatukan dari Survei Potensi Desa (PODES) 2024 dan Indeks Kesulitan Geografis (IKG) 2024 oleh **BPS Kota Batu**.

---

## Sumber Dataset

- **Express Backend:** `server/data/data_podes_2024.json`
- **Serverless API:** `api/data/data_podes_2024.json`
- **Katalog Indikator (Single Source of Truth):** `shared/podesCatalog.json`
- **Batas Wilayah GeoJSON:** `client/public/kelurahan.geojson` & `server/data/kelurahan.geojson`

Total cakupan: **24 desa/kelurahan** di **3 kecamatan** (Batu: 8, Bumiaji: 9, Junrejo: 7) dengan **43 field** pada record desa (39 field pada 5 kelurahan yang tidak memiliki skor IKG).

---

## Ringkasan Field per Kategori

### 1. Identitas Wilayah

| Field | Tipe | Contoh | Keterangan |
| --- | --- | --- | --- |
| `id_desa` | `number` | `3579010001` | Kode BPS 10 digit unik per desa/kelurahan |
| `nama_desa` | `string` | `"ORO-ORO OMBO"` | Nama desa/kelurahan |
| `nama_kecamatan` | `string` | `"BATU"` | Nama kecamatan (`BATU`, `BUMIAJI`, `JUNREJO`) |

### 2. Pendidikan (Numerik — Akumulasi)

| Field | Label Katalog | Total Kota Batu (24 wilayah) | Keterangan |
| --- | --- | ---: | --- |
| `jumlah_tk` | Jumlah TK | 97 | Jumlah Taman Kanak-Kanak (negeri & swasta) |
| `jumlah_sd` | Jumlah SD/Sederajat | 95 | Jumlah SD/MI sederajat |
| `jumlah_smp` | Jumlah SMP/Sederajat | 37 | Jumlah SMP/MTs sederajat |
| `jumlah_sma` | Jumlah SMA/Sederajat | 32 | Jumlah SMA/SMK/MA sederajat |
| `total_fasilitas_pendidikan` | Total Fasilitas Pendidikan | 261 | Akumulasi TK + SD + SMP + SMA/Sederajat |

### 3. Kesehatan (Numerik — Akumulasi)

| Field | Label Katalog | Keterangan |
| --- | --- | --- |
| `jumlah_rs` | Jumlah Rumah Sakit | Jumlah Rumah Sakit |
| `jumlah_puskesmas` | Jumlah Puskesmas | Jumlah Puskesmas |
| `jumlah_puskesmas_inap` | Puskesmas Rawat Inap | Jumlah Puskesmas dengan layanan rawat inap |

### 4. Infrastruktur & Konektivitas

| Field | Tipe | Label Katalog |
| --- | --- | --- |
| `jumlah_bts` | `number` | Jumlah Menara BTS |
| `kekuatan_sinyal` | `string` | Kualitas Sinyal Seluler |
| `jenis_sinyal_internet` | `string` | Jenis Sinyal Internet |
| `status_penerangan_jalan_surya` | `string` | Penerangan Jalan Tenaga Surya |
| `status_penerangan_jalan_utama` | `string` | Penerangan Jalan Utama |

### 5. Lingkungan & Kebencanaan

| Field | Tipe | Polaritas | Label Katalog |
| --- | --- | --- | --- |
| `status_peringatan_dini` | `string` | `positive` | Sistem Peringatan Dini |
| `status_alat_keselamatan` | `string` | `positive` | Alat Keselamatan |
| `status_rambu_evakuasi` | `string` | `positive` | Rambu Evakuasi |
| `status_tps` | `string` | `positive` | Tempat Penampungan Sampah (TPS) |
| `status_tps3r` | `string` | `positive` | TPS 3R (Reduce, Reuse, Recycle) |
| `status_dilakukan_pemilahan_sampah` | `string` | `positive` | Status Pemilahan Sampah |
| `kebiasaan_pemilahan_sampah` | `string` | `positive` | Kebiasaan Pemilahan Sampah |
| `warga_terlibat_olah_sampah` | `string` | `positive` | Partisipasi Warga Pengolahan Sampah |
| `kebiasaan_bakar_lahan` | `string` | `negative` | Kebiasaan Bakar Lahan |
| `sumber_pencemaran_air_dari_pabrik` | `string` | `negative` | Pencemaran Air dari Pabrik |
| `kejadian_banjir` | `string` | `negative` | Kejadian Banjir |
| `kejadian_tanah_longsor` | `string` | `negative` | Kejadian Tanah Longsor |
| `kejadian_gempa` | `string` | `negative` | Kejadian Gempa |
| `partisipasi_simulasi_bencana` | `string` | `positive` | Partisipasi Simulasi Bencana |
| `partisipasi_gladi_siaga_bencana` | `string` | `positive` | Partisipasi Gladi Siaga Bencana |
| `status_buang_sampah_dibakar` | `string` | `negative` | Sampah Dibakar |
| `komunitas_lingkungan` | `string` | `positive` | Komunitas Lingkungan |
| `permukiman_bantaran_sungai` | `string` | `negative` | Permukiman Bantaran Sungai |
| `jumlah_keluarga_pengguna_kayu_bakar` | `number` | `negative` | Keluarga Pengguna Kayu Bakar |

### 6. Indeks Kesulitan Geografis — IKG (Numerik Desimal — Rata-rata)

| Field | Tipe | Rentang (19 Desa) | Label Katalog | Keterangan |
| --- | --- | --- | --- | --- |
| `ikg_total` | `number` | `13.47 – 31.57` | IKG Total | Skor IKG komposit (skala 0–100) |
| `ikg_pelayanan_dasar` | `number` | `12.91 – 34.86` | IKG Pelayanan Dasar | Dimensi layanan dasar (pendidikan & kesehatan) |
| `ikg_infrastruktur` | `number` | `15.85 – 55.08` | IKG Infrastruktur | Dimensi infrastruktur desa |
| `ikg_aksesibilitas` | `number` | `4.23 – 10.78` | IKG Aksesibilitas | Dimensi aksesibilitas geografis & transportasi |

> **Catatan Cakupan IKG:** Skor IKG hanya dihitung BPS untuk wilayah berstatus **Desa** (19 desa di Kota Batu). Lima wilayah berstatus **Kelurahan** (`TEMAS`, `SISIR`, `NGAGLIK`, `SONGGOKERTO`, dan `DADAPREJO`) tidak memiliki field IKG. Engine bersama (`shared/podesEngine.js`) dan analitik klien (`client/src/utils/indicatorAnalytics.js`) secara eksplisit mengecualikan nilai `null`/`undefined` dari perhitungan rata-rata, minimum, maksimum, dan peringkat, serta menampilkannya sebagai **Tidak tersedia (N/A)** pada peta dan tabel.
>
> **Polaritas IKG:** `negative` — semakin tinggi skor IKG, semakin tinggi tingkat kesulitan geografis desa tersebut.

---

## Menambah Indikator atau Wilayah Baru

Seluruh konfigurasi berada di satu berkas: `shared/podesCatalog.json`. Menambah indikator di sana otomatis memperbarui:
- Endpoint API `/api/villages`, `/api/villages/metadata`, dan `/api/villages/compare`
- Filter sidebar, accordion analisis, perbandingan antar desa, tabel lengkap, dan peta choropleth
