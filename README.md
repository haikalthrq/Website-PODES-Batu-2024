# Dashboard PODES Kota Batu 2024

Portal web interaktif untuk analisis, perbandingan antar wilayah, dan pemetaan geospasial data **Potensi Desa (PODES) 2024** milik **Badan Pusat Statistik (BPS) Kota Batu**.

## Fitur Utama

- **Beranda Analitik Langsung**: Ringkasan data real-time Kota Batu (24 desa/kelurahan di 3 kecamatan), grafik sebaran fasilitas per kecamatan, dan pintasan langsung per kategori maupun kecamatan.
- **Analisis Indikator Terpadu**: Satu mesin visualisasi generik berbasis katalog tunggal (`shared/podesCatalog.json`) yang menangani indikator **kuantitatif** maupun **kualitatif** secara seragam (peringkat desa, distribusi per kecamatan, proporsi kategori, statistik kunci, rincian desa, serta unduh grafik PNG/JPG).
- **Perbandingan Antar Desa**: Bandingkan hingga 5 desa dan 2–5 indikator secara berdampingan (grafik batang berkelompok untuk indikator kuantitatif + matriks perbandingan lengkap dengan ekspor CSV).
- **Tabel Data Lengkap**: Pencarian instan desa/kecamatan, pengurutan 3-tahap per kolom, header & kolom desa sticky, aksesibilitas keyboard, dan ekspor CSV siap buka di Microsoft Excel (UTF-8 BOM).
- **Peta Geospasial Choropleth**: Visualisasi interaktif 31 indikator pada poligon 24 desa/kelurahan dengan batas wilayah otomatis, skala warna dinamis sadar-polaritas, legenda otomatis, tooltip hover, dan panel detail desa saat diklik.

## Arsitektur & Struktur Project

```text
Website-PODES-Batu-2024/
├── shared/
│   ├── podesCatalog.json         # Single source of truth: wilayah, kategori, 31 indikator, polaritas
│   └── podesEngine.js            # Engine filter, KPI, ranking, perbandingan & metadata bersama
├── server/                       # Backend Express.js (port 5001)
│   ├── controllers/villageController.js
│   ├── routes/villages.js
│   ├── data/                     # Dataset PODES 2024 JSON, GeoJSON, dan CSV mentah
│   └── server.js                 # Express API + optional static serving client/dist di produksi
├── api/                          # Handler serverless Vercel (memakai shared/podesEngine.js)
│   ├── _lib/dataLoader.js
│   ├── data/data_podes_2024.json
│   ├── health.js
│   └── villages/                 # index.js, compare.js, metadata.js
├── client/                       # Frontend React 19 + Vite 7 + MUI v7 + Recharts + Leaflet
│   ├── public/                   # bps-logo.svg, kelurahan.geojson
│   └── src/
│       ├── config/catalog.js     # Adaptor katalog klien dari @shared/podesCatalog.json
│       ├── theme/                # Tema civic MUI v7 & palet warna semantik sadar-polaritas
│       ├── services/api.js       # Klien Axios dengan cache in-memory & deduplikasi request
│       ├── utils/                # Analitik indikator, utilitas sort tabel, ekspor CSV
│       ├── hooks/                # useComparisonData
│       ├── components/           # AppHeader, FilterSidebar, charts/, accordion/, table/, GeospatialMap
│       └── pages/                # Dashboard.jsx & AnalysisPage.jsx (lazy-loaded)
├── docs/                         # Dokumentasi arsitektur, API, dan deployment
└── notebooks/                    # Eksplorasi geospasial awal (Python/Folium)
```

## Tech Stack

- **Frontend**: React 19, Vite 7, Material-UI (MUI) v7, Recharts, React Leaflet 5 + Leaflet, Axios, `html2canvas` (lazy-loaded saat unduh grafik).
- **Backend**: Node.js, Express 4, Helmet, CORS, Compression, Morgan.
- **Konfigurasi**: Single source of truth di `shared/podesCatalog.json` untuk frontend, Express server, dan serverless Vercel API.

## Quick Start

### Prasyarat
- Node.js v18+ & npm

### 1. Instalasi Dependensi
```bash
npm run install:all
```

### 2. Menjalankan Mode Development
Jalankan backend dan frontend di dua terminal terpisah:

```bash
# Terminal 1 — Backend API (http://localhost:5001)
npm run dev:server

# Terminal 2 — Frontend Vite (http://localhost:5173, otomatis proxy /api -> :5001)
npm run dev:client
```

### 3. Build & Lint Produksi
```bash
npm run lint
npm run build
```

## Endpoint API

| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Status kesehatan server & jumlah data desa |
| `GET` | `/api/villages` | Data desa dengan query opsional `kecamatan`, `desa`, `category`, `indicator` |
| `GET` | `/api/villages/compare?ids=id1,id2` | Perbandingan minimal 2 desa berdasarkan `id_desa` |
| `GET` | `/api/villages/metadata` | Daftar kecamatan, desa, katalog indikator, dan struktur field |

## Variabel Lingkungan

- **Client** (`client/.env`, lihat `client/.env.example`):
  - `VITE_API_BASE_URL` (opsional, default `/api` — diproksi otomatis oleh Vite saat development).
- **Server** (`server/.env`):
  - `PORT` (default `5001`)
  - `CORS_ORIGIN` (opsional, daftar origin dipisahkan koma)
  - `NODE_ENV=production` (mengaktifkan penyajian otomatis static build `client/dist` bila tersedia).
