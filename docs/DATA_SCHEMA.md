# Data Schema PODES Kota Batu 2024

Dokumentasi struktur dataset gabungan Pendataan Potensi Desa (PODES) 2024 dan Indeks Kesulitan Geografis (IKG) 2024 dari BPS Kota Batu.

## Sumber Dataset

- Express backend: `server/data/data_podes_2024.json`
- Serverless API: `api/data/data_podes_2024.json` (harus identik dengan salinan di `server/data/`)
- Data mentah agregasi awal: `server/data/raw/podes_aggregated_per_desa.csv`
- Katalog indikator: `shared/podesCatalog.json`
- Batas wilayah GeoJSON: `client/public/kelurahan.geojson` dan `server/data/kelurahan.geojson`

Cakupan data terdiri dari 24 desa/kelurahan di 3 kecamatan (Batu: 8, Bumiaji: 9, Junrejo: 7). Setiap record desa memiliki 43 field, sedangkan 5 record kelurahan memiliki 39 field karena tidak memiliki 4 field skor IKG.

Komposisi 43 field tersebut: 3 field identitas wilayah + 36 field indikator terpetakan di `shared/podesCatalog.json` + 4 field mentah tambahan yang belum ditampilkan di UI.

## Ringkasan Field per Kategori

### 1. Identitas Wilayah (3 field)

| Field | Tipe | Contoh | Keterangan |
| :--- | :--- | :--- | :--- |
| `id_desa` | `number` | `3579010001` | Kode BPS 10 digit unik per desa/kelurahan |
| `nama_desa` | `string` | `"ORO-ORO OMBO"` | Nama desa/kelurahan |
| `nama_kecamatan` | `string` | `"BATU"` | Nama kecamatan (`BATU`, `BUMIAJI`, `JUNREJO`) |

### 2. Pendidikan (5 field, numerik akumulasi)

| Field | Label Katalog | Total Kota Batu | Keterangan |
| :--- | :--- | ---: | :--- |
| `jumlah_tk` | Jumlah TK | 97 | Jumlah Taman Kanak-Kanak (negeri & swasta) |
| `jumlah_sd` | Jumlah SD/Sederajat | 95 | Jumlah SD/MI sederajat |
| `jumlah_smp` | Jumlah SMP/Sederajat | 37 | Jumlah SMP/MTs sederajat |
| `jumlah_sma` | Jumlah SMA/Sederajat | 32 | Jumlah SMA/SMK/MA sederajat |
| `total_fasilitas_pendidikan` | Total Fasilitas Pendidikan | 261 | Akumulasi TK + SD + SMP + SMA/Sederajat |

### 3. Kesehatan (3 field, numerik akumulasi)

| Field | Label Katalog | Total Kota Batu | Keterangan |
| :--- | :--- | ---: | :--- |
| `jumlah_rs` | Jumlah Rumah Sakit | 6 | Jumlah Rumah Sakit |
| `jumlah_puskesmas` | Jumlah Puskesmas | 5 | Jumlah Puskesmas |
| `jumlah_puskesmas_inap` | Puskesmas Rawat Inap | 0 | Jumlah Puskesmas dengan layanan rawat inap |

### 4. Infrastruktur & Konektivitas (5 field)

| Field | Tipe | Label Katalog | Keterangan |
| :--- | :--- | :--- | :--- |
| `jumlah_bts` | `number` | Jumlah Menara BTS | Total Kota Batu: 55 menara |
| `kekuatan_sinyal` | `string` | Kualitas Sinyal Seluler | Kategori kekuatan sinyal telepon seluler |
| `jenis_sinyal_internet` | `string` | Jenis Sinyal Internet | Jenis jaringan internet seluler dominan |
| `status_penerangan_jalan_surya` | `string` | Penerangan Jalan Tenaga Surya | Keberadaan lampu jalan tenaga surya |
| `status_penerangan_jalan_utama` | `string` | Penerangan Jalan Utama | Cakupan penerangan jalan utama desa |

### 5. Lingkungan & Kebencanaan (19 field)

| Field | Tipe | Polaritas | Label Katalog |
| :--- | :--- | :--- | :--- |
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

### 6. Indeks Kesulitan Geografis / IKG (4 field, numerik desimal rata-rata)

| Field | Tipe | Rentang (19 Desa) | Rata-rata | Label Katalog | Keterangan |
| :--- | :--- | :--- | ---: | :--- | :--- |
| `ikg_total` | `number` | `13.47 - 31.57` | 21.55 | IKG Total | Skor IKG komposit (skala 0-100) |
| `ikg_pelayanan_dasar` | `number` | `12.91 - 34.86` | 24.25 | IKG Pelayanan Dasar | Dimensi layanan dasar pendidikan & kesehatan |
| `ikg_infrastruktur` | `number` | `15.85 - 55.08` | 36.62 | IKG Infrastruktur | Dimensi kondisi infrastruktur desa |
| `ikg_aksesibilitas` | `number` | `4.23 - 10.78` | 6.37 | IKG Aksesibilitas | Dimensi aksesibilitas geografis & transportasi |

Catatan cakupan IKG:

- BPS hanya menghitung skor IKG untuk wilayah berstatus Desa (19 desa di Kota Batu). Lima wilayah berstatus Kelurahan (`TEMAS`, `SISIR`, `NGAGLIK`, `SONGGOKERTO`, `DADAPREJO`) tidak memiliki field IKG.
- `shared/podesEngine.js` dan `client/src/utils/indicatorAnalytics.js` mengecualikan nilai `null`/`undefined` dari perhitungan rata-rata, minimum, maksimum, dan peringkat, lalu menampilkannya sebagai `Tidak tersedia (N/A)` pada peta dan tabel.
- Polaritas keempat indikator IKG adalah `negative`: skor lebih tinggi berarti tingkat kesulitan geografis lebih besar.

### 7. Field Mentah Tambahan di Dataset (4 field, belum dipetakan di UI)

Keempat field berikut tersedia di respons `GET /api/villages`, tetapi belum memiliki entri pada `shared/podesCatalog.json`:

| Field | Tipe | Nilai di Dataset |
| :--- | :--- | :--- |
| `cara_perolehan_kayu_bakar` | `string` | `"Membeli"`, `"Dari luar hutan"`, `"Dari hutan"` |
| `sumber_pencemaran_air_dari_rumah` | `string` | `"Tidak Terdefinisi"`, `"Tidak"` |
| `sumber_pencemaran_air_dari_lainnya` | `string` | `"Tidak Terdefinisi"`, `"Tidak"` |
| `lokasi_sumber_pencemaran_air` | `string` | `"Tidak Terdefinisi"`, `"Dalam desa/kelurahan ini"` |

## Menambah Indikator ke UI

Untuk menampilkan salah satu field mentah di atas atau menambah indikator baru ke seluruh tampilan (API, filter, accordion, perbandingan, tabel, dan peta), tambahkan definisinya di `shared/podesCatalog.json`. Lihat [Katalog Indikator](CATALOG_REGISTRY.md) untuk format entri dan flag scope.
