# Frontend Client (`client/`)

Aplikasi frontend React 19 + Vite 7 untuk Dashboard PODES Kota Batu 2024. Paket ini membaca katalog indikator bersama dari `../shared/podesCatalog.json` melalui alias `@shared`.

## Perintah Utama

Jalankan dari folder `client/` (atau dari root repo dengan prefix `npm --prefix client`):

```bash
npm install      # Instal dependensi frontend
npm run dev      # Jalankan Vite dev server di http://localhost:5173 (proxy /api -> :5001)
npm run lint     # Jalankan ESLint (eslint.config.js)
npm run build    # Bangun bundle produksi ke client/dist/
npm run preview  # Tinjau hasil build client/dist/ secara lokal
```

## Ringkasan Direktori `src/`

- `assets/bps-logo.svg`: logo resmi BPS yang di-hash Vite ke `dist/assets/bps-logo-*.svg`.
- `config/catalog.js`: adaptor katalog dari `@shared/podesCatalog.json`.
- `services/api.js`: klien Axios (`/api`) dengan cache in-memory 5 menit dan deduplikasi request.
- `theme/`: tema MUI v7 BPS Kota Batu (`theme.js`) dan palet warna sadar polaritas (`chartPalette.js`).
- `pages/`: `Dashboard.jsx` (beranda) dan `AnalysisPage.jsx` (analisis, perbandingan, tabel, peta).
- `components/`: komponen UI, grafik Recharts (`charts/`), tabel (`table/FullDataTable/`), accordion, dan peta Leaflet (`GeospatialMap.jsx`).
- `utils/`: analitik indikator null-safe (`indicatorAnalytics.js`), pengurutan tabel (`tableUtils.js`), dan ekspor CSV UTF-8 BOM (`exporters.js`).

Untuk dokumentasi lengkap proyek, lihat [README utama](../README.md) dan folder [docs/](../docs/ARCHITECTURE.md).
