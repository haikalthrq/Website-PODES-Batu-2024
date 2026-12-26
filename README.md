# Dashboard PODES Kota Batu 2024

[![Live Demo](https://img.shields.io/badge/Live_Demo-podesbatu.haikalathaya.cv-238636?style=for-the-badge)](https://podesbatu.haikalathaya.cv)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

> **English Summary:** Interactive village-statistics and geospatial analytics portal covering **24 villages/urban wards**, **3 districts**, **5 categories**, and **36 indicators** from the 2024 Village Potential Statistics (PODES) & Geographic Difficulty Index (IKG) dataset for Kota Batu, Indonesia. Built with **React, Express, Leaflet, and Recharts** sharing a single indicator catalog (`shared/podesCatalog.json`) and calculation engine (`shared/podesEngine.js`) across frontend, Express server, and serverless handlers.
>
> **Context & Affiliation Notice:** Initially developed during my Data Science Internship at **Badan Pusat Statistik (BPS) Kota Batu** (Jul–Sep 2025). This live deployment (`podesbatu.haikalathaya.cv`) is a **personal portfolio demonstration** built on publicly released 2024 PODES/IKG data and is **not** an official public portal of BPS Kota Batu.

## Live Preview

<p align="center">
  <img src="docs/assets/podes-home.png" alt="PODES Batu 2024 landing dashboard with live village KPI cards and kecamatan chart" width="100%">
</p>
<p align="center"><sub><strong>Home Summary Dashboard</strong> — Live aggregation across 24 villages/kelurahan (261 education facilities, 11 health facilities, 55 BTS towers).</sub></p>

| Geospatial Choropleth Map | Indicator Analytics & Rankings |
| :---: | :---: |
| ![PODES Batu 2024 Choropleth Map](docs/assets/podes-map.png) | ![PODES Batu 2024 Analytics View](docs/assets/podes-analytics.png) |

## Key Engineering Decisions & Individual Contribution

- **Separating True Zeros (`0`) from Missing Data (`N/A`):** Statistical indicators distinguish real zero counts (e.g., *Kelurahan Temas* having `0` hospitals) from structurally unavailable indices (5 urban *kelurahan* with `N/A` IKG scores). `shared/podesEngine.js` and `QuantitativeIndicatorView.jsx` guard aggregations and rankings so missing values never distort averages or counts.
- **Single Shared Catalog & Processing Engine:** Both the React client and backend/serverless endpoints import the exact same `shared/podesCatalog.json` and `shared/podesEngine.js`, preventing definition drift between UI filters, summary KPIs, and CSV exports.
- **Verified Cross-Repository Contributions:** Built the frontend analytics UI, CSV-to-JSON data cleaning pipeline, and API contract alignment during the BPS Kota Batu internship, including IKG and education indicator integration PRs ([`QAmatAS/Backend-PODES#1`](https://github.com/QAmatAS/Backend-PODES/pull/1) and [`QAmatAS/Frontend-PODES#1`](https://github.com/QAmatAS/Frontend-PODES/pull/1), author-merged during internship collaboration).

---

## Dokumentasi Lengkap (Bahasa Indonesia)

Portal web untuk analisis data, perbandingan antar wilayah, dan pemetaan geospasial hasil Pendataan Potensi Desa (PODES) 2024 dan Indeks Kesulitan Geografis (IKG) 2024 milik Badan Pusat Statistik (BPS) Kota Batu.

## Fitur Utama

- **Beranda Ringkasan Kota Batu**: Menampilkan ringkasan langsung dari 24 desa/kelurahan di 3 kecamatan (`261` satuan pendidikan, `11` fasilitas kesehatan, `55` menara BTS, persentase sinyal sangat kuat), grafik batang per kecamatan, dan navigasi ke 5 kategori indikator.
- **Analisis Indikator Terpadu**: Seluruh 5 kategori (Pendidikan, Kesehatan, Infrastruktur & Konektivitas, Lingkungan & Kebencanaan, dan IKG) memakai satu katalog (`shared/podesCatalog.json`) dan satu tampilan generik (`UnifiedIndicatorView`) untuk indikator kuantitatif (akumulasi maupun rata-rata indeks dengan null-safety bagi 5 kelurahan) serta indikator kualitatif, lengkap dengan unduh grafik PNG/JPG.
- **Perbandingan Antar Desa**: Membandingkan hingga 5 desa dan 2-5 indikator dalam satu kategori (grafik batang berkelompok untuk indikator kuantitatif dan matriks perbandingan dengan ekspor CSV).
- **Tabel Data Lengkap**: Pencarian desa/kecamatan, pengurutan 3 tahap per kolom, header dan kolom desa sticky, serta ekspor CSV UTF-8 BOM untuk Microsoft Excel.
- **Peta Geospasial Choropleth**: Memetakan 36 indikator pada 24 poligon wilayah (`kelurahan.geojson`) dengan 4 peta dasar Esri (Topografi, Jalan, Kanvas Minimalis, Satelit), batas kelas warna dinamis sadar polaritas, legenda otomatis yang membedakan nilai `0` dan `N/A`, tooltip hover, serta panel detail desa saat diklik.

## Struktur Project

```text
Website-PODES-Batu-2024/
├── shared/
│   ├── podesCatalog.json         # Katalog wilayah, 5 kategori, 36 indikator, basemap Esri
│   └── podesEngine.js            # Filter, KPI null-safe, ranking, perbandingan, dan metadata
├── server/                       # Backend Express 4 (default port 5001)
│   ├── controllers/villageController.js
│   ├── routes/villages.js
│   ├── data/                     # data_podes_2024.json, kelurahan.geojson, CSV mentah
│   ├── .env.example
│   └── server.js                 # API + static serving client/dist saat NODE_ENV=production
├── api/                          # Handler serverless Vercel (memakai shared/podesEngine.js)
│   ├── _lib/dataLoader.js
│   ├── data/data_podes_2024.json
│   ├── health.js
│   └── villages/                 # index.js, compare.js, metadata.js
├── client/                       # Frontend React 19 + Vite 7 + MUI v7 + Recharts 3 + Leaflet 5
│   ├── .env.example
│   ├── public/kelurahan.geojson
│   └── src/
│       ├── assets/bps-logo.svg   # Logo resmi BPS (content-hashed oleh Vite saat build)
│       ├── config/catalog.js     # Adaptor katalog klien dari @shared/podesCatalog.json
│       ├── theme/                # Tema BPS Kota Batu (MUI v7) & palet sadar polaritas
│       ├── services/api.js       # Klien Axios dengan cache in-memory 5 menit & deduplikasi
│       ├── utils/                # Analitik indikator, utilitas sort tabel, ekspor CSV
│       ├── hooks/                # useComparisonData
│       ├── components/           # Header, Footer, FilterSidebar, charts/, accordion/, table/, GeospatialMap
│       └── pages/                # Dashboard.jsx & AnalysisPage.jsx (lazy-loaded)
├── docs/                         # Dokumentasi teknis dan deployment
└── notebooks/geospatial.ipynb    # Eksplorasi geospasial awal (Python/Folium)
```

## Tech Stack

- **Frontend**: React 19, Vite 7, Material-UI (MUI) v7, Recharts 3, React Leaflet 5 + Leaflet, Axios, `html2canvas` (dimuat saat tombol unduh grafik diklik).
- **Backend**: Node.js, Express 4, Helmet, CORS, Compression, Morgan.
- **Konfigurasi Bersama**: `shared/podesCatalog.json` dan `shared/podesEngine.js` dipakai oleh Express server, handler serverless Vercel, dan frontend Vite (`@shared`).

## Quick Start

### Prasyarat

- Node.js `20.19+` atau `22.12+` (syarat Vite 7) dan npm.

### 1. Instalasi Dependensi

```bash
npm run install:all
```

### 2. Menjalankan Mode Development

Jalankan backend dan frontend di dua terminal terpisah:

```bash
# Terminal 1: Backend Express API (http://localhost:5001)
npm run dev:server

# Terminal 2: Frontend Vite (http://localhost:5173, otomatis proxy /api -> :5001)
npm run dev:client
```

### 3. Lint, Build, dan Uji Produksi

```bash
npm run lint
npm run build
NODE_ENV=production npm start
```

## Endpoint API

| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Status server dan jumlah record desa (`24`) |
| `GET` | `/api/villages` | Data desa dengan query opsional `kecamatan`, `desa`, `category`, `indicator` |
| `GET` | `/api/villages/compare?ids=id1,id2` | Perbandingan minimal 2 desa berdasarkan `id_desa` |
| `GET` | `/api/villages/metadata` | Daftar kecamatan, desa, katalog indikator, dan 43 field dataset |

## Variabel Lingkungan

- **Client** (`client/.env.example`): `VITE_API_BASE_URL` (default `/api`), `VITE_PROXY_TARGET` (default `http://localhost:5001`).
- **Server** (`server/.env.example`): `PORT` (default `5001`), `HOST` (opsional, misalnya `127.0.0.1`), `CORS_ORIGIN` (opsional, dipisah koma), `NODE_ENV=production` (menyajikan `client/dist/` otomatis), `PODES_DATA_PATH` (opsional).

## Dokumentasi

- [Data Schema (`docs/DATA_SCHEMA.md`)](docs/DATA_SCHEMA.md): struktur 43 field dataset PODES 2024 dan cakupan IKG 19 desa.
- [Katalog Indikator (`docs/CATALOG_REGISTRY.md`)](docs/CATALOG_REGISTRY.md): skema `shared/podesCatalog.json`, polaritas, dan cara menambah indikator.
- [Dokumentasi API (`docs/API.md`)](docs/API.md): kontrak endpoint, query, header cache, dan contoh `curl`.
- [Arsitektur Aplikasi (`docs/ARCHITECTURE.md`)](docs/ARCHITECTURE.md): struktur modul, routing URL, visualisasi, dan batas cache produksi.
- [Peta Geospasial (`docs/GEOSPATIAL_MAP.md`)](docs/GEOSPATIAL_MAP.md): 36 indikator peta, 4 basemap Esri, legenda dinamis, dan panel detail desa.
- [Panduan Development (`docs/DEVELOPMENT.md`)](docs/DEVELOPMENT.md): setup lokal, script npm, dan pemecahan masalah umum.
- [Panduan Deployment (`docs/DEPLOYMENT.md`)](docs/DEPLOYMENT.md): deploy single-service VPS (Nginx/Cloudflare), Vercel serverless, dan verifikasi pasca-deploy.
- [Glossary (`docs/GLOSSARY.md`)](docs/GLOSSARY.md): daftar istilah statistik dan teknis PODES/IKG.
- [Logbook PKL September 2025 (`docs/LOGBOOK_SEPTEMBER_FULLSTACK_2025.md`)](docs/LOGBOOK_SEPTEMBER_FULLSTACK_2025.md): arsip catatan pengembangan fase awal.

## Lisensi & Atribusi Data

- Kode sumber aplikasi berlisensi [MIT](LICENSE) (`Copyright (c) 2025-2026 Tim PKL BPS Kota Batu`).
- Dataset statistik PODES/IKG 2024 dan logo institusi adalah milik Badan Pusat Statistik (BPS) Kota Batu dan tidak termasuk dalam lisensi MIT. Penggunaan ulang data wajib mencantumkan sumber resmi BPS Kota Batu.
