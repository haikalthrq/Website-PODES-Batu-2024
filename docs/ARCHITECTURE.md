# Arsitektur Aplikasi Dashboard PODES Kota Batu 2024

Aplikasi ini berbentuk monorepo JavaScript dengan satu katalog data bersama (`shared/`) yang dibaca langsung oleh backend Express (`server/`), handler serverless Vercel (`api/`), dan frontend React (`client/`).

## Gambaran Lapisan Sistem

```text
shared/
  podesCatalog.json     -> Metadata wilayah, 5 kategori, 36 indikator, peta dasar Esri
  podesEngine.js        -> Loader dataset, filter, KPI null-safe, ranking, compare, metadata
        |
        +-----------------------+-----------------------+
        v                       v                       v
  server/ (Express 4)     api/ (Vercel)         client/ (React 19 + Vite 7)
  - port 5001             - _lib/dataLoader.js  - @shared alias ke ../shared
  - REST /api/*           - health.js           - MUI v7 + Recharts 3 + Leaflet 5
  - static client/dist    - villages/*.js       - URL query-param state (App.jsx)
```

Semua definisi kategori, label, satuan, polaritas, dan jenis agregasi hanya ditulis sekali di `shared/podesCatalog.json`. Tidak ada lagi registry terpisah per kategori seperti pada versi awal.

## Struktur Direktori Aktual

```text
Website-PODES-Batu-2024/
├── shared/
│   ├── podesCatalog.json
│   └── podesEngine.js
├── server/
│   ├── controllers/villageController.js
│   ├── routes/villages.js
│   ├── data/
│   │   ├── data_podes_2024.json
│   │   ├── kelurahan.geojson
│   │   └── raw/podes_aggregated_per_desa.csv
│   └── server.js
├── api/
│   ├── _lib/dataLoader.js
│   ├── data/data_podes_2024.json
│   ├── health.js
│   └── villages/
│       ├── compare.js
│       ├── index.js
│       └── metadata.js
├── client/
│   ├── index.html
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── public/
│   │   └── kelurahan.geojson
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── assets/bps-logo.svg
│       ├── config/catalog.js
│       ├── constants/index.js
│       ├── services/api.js
│       ├── hooks/useComparisonData.js
│       ├── theme/
│       │   ├── theme.js
│       │   └── chartPalette.js
│       ├── utils/
│       │   ├── indicatorAnalytics.js
│       │   ├── tableUtils.js
│       │   └── exporters.js
│       ├── styles/leaflet-custom.css
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   └── AnalysisPage.jsx
│       └── components/
│           ├── AppHeader.jsx
│           ├── Footer.jsx
│           ├── ErrorBoundary.jsx
│           ├── FilterSidebar.jsx
│           ├── KPICards.jsx
│           ├── LoadingSkeletons.jsx
│           ├── CategoryIcon.jsx
│           ├── ComparisonView.jsx
│           ├── ComparisonTables.jsx
│           ├── VillageIndicatorSelectors.jsx
│           ├── GeospatialMap.jsx
│           ├── accordion/
│           ├── charts/
│           └── table/FullDataTable/
├── docs/
└── notebooks/geospatial.ipynb
```

## Routing dan State di Frontend

Aplikasi tidak memakai `react-router-dom`. `client/src/App.jsx` menyimpan state halaman dan filter langsung di query string URL melalui `window.history.pushState` dan event `popstate`:

- `?page=dashboard` (atau tanpa query): menampilkan `Dashboard.jsx` (beranda ringkasan langsung Kota Batu).
- `?page=analysis&mode=analisis&category=...&indicator=...&kecamatan=...&desa=...`: menampilkan `AnalysisPage.jsx` dalam mode analisis grafik, perbandingan, dan tabel.
- `?page=analysis&mode=peta`: menampilkan `GeospatialMap.jsx` yang dimuat secara lazy (`React.lazy`).

Filter geografis (`kecamatan` dan `desa`) diterapkan seragam pada `filteredData` di `AnalysisPage.jsx`, lalu diteruskan ke seluruh komponen anak (`KPICards`, accordion indikator, tampilan indikator tunggal, `ComparisonView`, dan `FullDataTable`).

## Alur Data dan Visualisasi

1. `podesService` (`client/src/services/api.js`) mengambil `/api/villages` dan `/kelurahan.geojson`, menyimpannya di cache in-memory selama 5 menit, dan menggabungkan request paralel yang identik agar React StrictMode atau perpindahan halaman tidak memicu fetch ganda.
2. `client/src/config/catalog.js` membungkus `shared/podesCatalog.json` dengan helper lookup (`getCategoryByKey`, `getIndicatorsForCategory`, `findIndicator`, `getTableColumnsForCategory`).
3. Setiap indikator dirender melalui satu pintu masuk, `UnifiedIndicatorView.jsx`:
   - Indikator `quantitative` masuk ke `QuantitativeIndicatorView.jsx` (menangani agregasi `sum` seperti jumlah sekolah/BTS maupun `average` seperti skor IKG dengan null-safety untuk 5 kelurahan).
   - Indikator `qualitative` masuk ke `QualitativeIndicatorView.jsx` (distribusi kategori, stacked bar per kecamatan, dan tabel rincian desa).
4. Semua grafik memakai Recharts 3 yang dibungkus `ResponsiveChartBox.jsx`. Komponen wrapper ini mengukur lebar kontainer secara presisi lewat `ResizeObserver` untuk menghindari lebar SVG basi pada Recharts v3 di dalam CSS Grid/Flex.
5. `ChartDownloadButton.jsx` mengimpor `html2canvas` secara dinamis saat tombol unduh diklik, sehingga chunk `html2canvas` tidak membebani muatan awal halaman.
6. Ekspor tabel dan matriks perbandingan memakai `exportRowsToCSV` (`client/src/utils/exporters.js`) dengan prefix UTF-8 BOM agar karakter Bahasa Indonesia terbuka rapi di Microsoft Excel tanpa library `xlsx`.

## Identitas Visual dan Pemetaan

- Tema MUI v7 (`client/src/theme/theme.js`) dan palet semantik sadar polaritas (`client/src/theme/chartPalette.js`) mengikuti warna institusional BPS Kota Batu (`#002b6a`, `#005aa9`, `#0093dd`, `#68b92e`, `#eb891b`).
- Logo resmi BPS (`client/src/assets/bps-logo.svg`) diimpor melalui pipeline Vite sehingga menghasilkan nama file ber-hash di `client/dist/assets/bps-logo-*.svg`.
- `GeospatialMap.jsx` memakai React Leaflet 5 dengan 4 peta dasar Esri ArcGIS (Topografi, Jalan, Kanvas Minimalis, Satelit) yang dikonfigurasi di `shared/podesCatalog.json`, bukan OpenStreetMap. Detail pemetaan ada di [Dokumentasi Peta Geospasial](GEOSPATIAL_MAP.md).

## Optimasi Bundle dan Cache Produksi

- `client/vite.config.js` memisahkan vendor chunk (`vendor-react`, `vendor-mui`, `vendor-charts`, `vendor-map`), sementara `AnalysisPage`, `GeospatialMap`, dan `html2canvas` di-split sebagai lazy chunk.
- Bagian bawah halaman (`Dashboard` profil kecamatan, `ComparisonView`, `FullDataTable`) menggunakan class `.deferred-section` (`content-visibility: auto`) agar render awal tetap cepat.
- Saat `NODE_ENV=production` dan `client/dist/index.html` tersedia, `server/server.js` menyajikan frontend sekaligus API dengan batas cache terpisah:
  - `/assets/*`: `public, max-age=31536000, immutable` (khusus aset ber-hash Vite; path tidak ditemukan mengembalikan `404`, bukan `index.html`).
  - `*.html` dan fallback SPA: `public, max-age=0, must-revalidate` dengan `ETag`.
  - File statis non-hash di root (misalnya `/kelurahan.geojson`): `public, max-age=300, must-revalidate` dengan `ETag`.
  - Endpoint `/api/villages*`: `public, max-age=0, must-revalidate` dengan `ETag`.
