# Katalog Indikator Terpadu (`shared/podesCatalog.json`)

Dokumen ini menggantikan pola registry per kategori pada versi lama (`INFRASTRUCTURE_REGISTRY.md` dan `ENVIRONMENT_REGISTRY.md`). Seluruh 5 kategori dan 36 indikator sekarang dikelola melalui satu berkas JSON, `shared/podesCatalog.json`, yang dipakai bersama oleh frontend, Express server, dan handler serverless Vercel.

## Komponen Terkait

- `shared/podesCatalog.json`: konfigurasi wilayah, identitas kantor BPS Kota Batu, peta dasar Esri, nama field kunci, kategori, dan daftar indikator.
- `shared/podesEngine.js`: membaca katalog untuk membangun endpoint `/api/villages`, `/api/villages/compare`, dan `/api/villages/metadata`.
- `client/src/config/catalog.js`: adaptor ESM (`@shared/podesCatalog.json`) untuk lookup kategori, filter scope indikator, label tampilan, dan definisi kolom tabel.
- `client/src/theme/chartPalette.js`: palet warna BPS dan pewarnaan semantik yang membaca `polarity` (`positive` vs `negative`).
- `client/src/components/charts/UnifiedIndicatorView.jsx`: komponen visualisasi tunggal untuk seluruh indikator kuantitatif dan kualitatif.

## Skema Entri Indikator

Setiap objek dalam `categories[].indicators[]` memakai struktur berikut:

```json
{
  "key": "ikg_total",
  "dataKey": "ikg_total",
  "label": "IKG Total",
  "description": "Indeks Kesulitan Geografis Total yang mengukur tingkat kesulitan akses dan pembangunan wilayah desa.",
  "type": "quantitative",
  "aggregation": "average",
  "decimals": 2,
  "unit": "indeks",
  "polarity": "negative",
  "inAnalysis": true,
  "inComparison": true,
  "inTable": true,
  "inMap": true
}
```

Arti masing-masing properti:

| Properti | Wajib | Keterangan |
| :--- | :--- | :--- |
| `key` | Ya | Identifier pendek untuk URL query dan state React. |
| `dataKey` | Ya | Nama field persis di `data_podes_2024.json`. |
| `label` | Ya | Nama tampilan pada dropdown, kartu KPI, grafik, tabel, dan legenda peta. |
| `description` | Opsional | Penjelasan ringkas indikator yang muncul di tampilan detail. |
| `type` | Ya | `quantitative` (numerik) atau `qualitative` (kategori/status). |
| `aggregation` | Opsional | Khusus kuantitatif: `sum` (default, misalnya jumlah sekolah) atau `average` (untuk indeks seperti IKG). |
| `decimals` | Opsional | Jumlah angka desimal saat memformat nilai (misalnya `2` untuk IKG). |
| `unit` | Opsional | Satuan tampilan (`unit`, `menara`, `keluarga`, `indeks`). |
| `polarity` | Ya | `positive` (nilai tinggi / "Ada" berarti lebih baik) atau `negative` (nilai tinggi / "Ya" berarti risiko atau kesulitan lebih tinggi). |
| `displayLabels` | Opsional | Peta label pendek untuk sumbu grafik yang teks kategorinya panjang (contohnya pada `penerangan_jalan_utama`). |
| `inAnalysis` | Ya | Menampilkan indikator di filter sidebar dan accordion halaman Analisis. |
| `inComparison` | Ya | Menyertakan indikator di fitur Perbandingan Antar Desa dan `/api/villages/compare`. |
| `inTable` | Ya | Menampilkan kolom indikator di `FullDataTable`. |
| `inMap` | Ya | Menampilkan indikator di dropdown Peta Geospasial. |

## Cakupan Katalog Saat Ini

| Kategori (`id`) | Total Indikator | Analisis | Perbandingan | Tabel | Peta |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Pendidikan (`pendidikan`) | 5 | 4 | 4 | 5 | 5 |
| Kesehatan (`kesehatan`) | 3 | 2 | 2 | 3 | 3 |
| Infrastruktur & Konektivitas (`infrastruktur`) | 5 | 5 | 5 | 5 | 5 |
| Lingkungan & Kebencanaan (`lingkungan`) | 19 | 10 | 13 | 6 | 19 |
| Indeks Kesulitan Geografis (`ikg`) | 4 | 4 | 4 | 4 | 4 |
| **Total** | **36** | **25** | **28** | **23** | **36** |

Empat field mentah di `data_podes_2024.json` (`cara_perolehan_kayu_bakar`, `sumber_pencemaran_air_dari_rumah`, `sumber_pencemaran_air_dari_lainnya`, `lokasi_sumber_pencemaran_air`) belum dimasukkan ke katalog UI.

## Perilaku Polaritas & Null-Safety

- Pada indikator kuantitatif dengan `polarity: "positive"`, skala warna berurutan menggunakan gradasi biru BPS (`SEQUENTIAL_POSITIVE`). Pada `polarity: "negative"` (seperti IKG dan keluarga pengguna kayu bakar), skala memakai gradasi kuning hingga merah (`SEQUENTIAL_NEGATIVE`).
- Pada indikator kualitatif, `getSemanticCategoryColor` membalik makna "Ya"/"Ada" menjadi merah dan "Tidak"/"Tidak Ada" menjadi hijau ketika `polarity: "negative"`.
- Nilai `null`, `undefined`, atau string kosong pada indikator kuantitatif (seperti IKG pada 5 kelurahan) diabaikan dari perhitungan rata-rata, nilai minimum/maksimum, dan peringkat oleh `shared/podesEngine.js` maupun `client/src/utils/indicatorAnalytics.js`. Pada perbandingan antar desa (`useComparisonData.js`), kolom `Total` otomatis disembunyikan apabila ada indikator bertipe kualitatif atau indikator indeks (`aggregation: "average"`).

## Menambah Indikator Baru

1. Pastikan field tersedia di kedua salinan dataset (`server/data/data_podes_2024.json` dan `api/data/data_podes_2024.json`).
2. Tambahkan objek indikator ke kategori yang sesuai di `shared/podesCatalog.json` dengan flag scope (`inAnalysis`, `inComparison`, `inTable`, `inMap`) dan `polarity` yang tepat.
3. Jika menambahkan kategori baru dengan ikon MUI baru, daftarkan nama ikonnya di `client/src/components/CategoryIcon.jsx`.
4. Jalankan `npm run lint` dan `npm run build` untuk memastikan validasi dan bundle produksi lolos.
