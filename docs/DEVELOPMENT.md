# Panduan Development Lokal

Panduan menjalankan, memodifikasi, dan memverifikasi proyek `Website-PODES-Batu-2024` secara lokal.

## Prasyarat

- Node.js `20.19+` atau `22.12+` (mengikuti syarat `engines.node` dari Vite 7).
- npm dan Git.

## Instalasi

```bash
git clone https://github.com/haikalthrq/Website-PODES-Batu-2024.git
cd Website-PODES-Batu-2024
npm run install:all
```

Perintah `npm run install:all` menginstal dependensi di `server/` dan `client/`. Folder `api/` dan `shared/` memakai modul bawaan Node.js dan tidak memerlukan instalasi terpisah.

## Konfigurasi Environment (Opsional)

Untuk development standar, aplikasi berjalan tanpa membuat file `.env`. Jika perlu mengubah port, origin CORS, atau target API, salin template berikut:

- `server/.env.example` ke `server/.env`:
  - `NODE_ENV` (default `development`)
  - `PORT` (default `5001`)
  - `HOST` (opsional, misalnya `127.0.0.1`)
  - `CORS_ORIGIN` (opsional, daftar origin dipisah koma)
  - `PODES_DATA_PATH` (opsional, path alternatif untuk `data_podes_2024.json`)
- `client/.env.example` ke `client/.env`:
  - `VITE_API_BASE_URL` (opsional, default `/api`)
  - `VITE_PROXY_TARGET` (opsional, default `http://localhost:5001`)

Catatan: `server/server.js` tidak memuat `dotenv` secara otomatis, jadi variabel lingkungan perlu diekspor lewat shell, process manager (PM2/systemd), atau platform hosting.

## Menjalankan Server Development

Buka dua terminal di root repository:

```bash
# Terminal 1: Express API di http://localhost:5001 (hot reload via nodemon)
npm run dev:server

# Terminal 2: Vite dev server di http://localhost:5173 (proxy /api -> :5001)
npm run dev:client
```

Buka `http://localhost:5173` di browser. Request ke `/api/*` otomatis diteruskan Vite ke Express pada port `5001`.

## Script NPM yang Tersedia

Di root `package.json`:

| Perintah | Aksi |
| :--- | :--- |
| `npm run install:all` | Instal dependensi `server/` dan `client/` |
| `npm run dev:server` | Jalankan `nodemon server.js` di `server/` |
| `npm run dev:client` | Jalankan Vite dev server (`localhost:5173`) di `client/` |
| `npm run lint` | Jalankan ESLint (`client/eslint.config.js`) pada kode frontend |
| `npm run build` | Bangun bundle produksi ke `client/dist/` |
| `npm start` | Jalankan `node server.js` di `server/` |

Di `client/package.json` juga tersedia `npm --prefix client run preview` untuk meninjau hasil `client/dist/` lewat Vite preview server.

## Menguji Mode Produksi Secara Lokal

Untuk menguji penyajian SPA + API + header cache produksi dari satu proses Express:

```bash
npm run build
NODE_ENV=production npm start
```

Di Windows PowerShell:

```powershell
npm run build
$env:NODE_ENV = 'production'
npm start
```

Setelah aktif, buka `http://localhost:5001`.

## Alur Perubahan Data dan Katalog

- Dataset JSON berada di dua lokasi yang harus tetap sinkron: `server/data/data_podes_2024.json` (untuk Express) dan `api/data/data_podes_2024.json` (untuk Vercel serverless).
- GeoJSON batas desa berada di `client/public/kelurahan.geojson` (disajikan ke browser) dan `server/data/kelurahan.geojson` (dipakai `notebooks/geospatial.ipynb`).
- Katalog indikator, label, polaritas, dan basemap hanya diubah di `shared/podesCatalog.json`. Lihat [Katalog Indikator](CATALOG_REGISTRY.md) untuk daftar propertinya.
- Sebelum commit, jalankan `npm run lint` dan `npm run build` untuk memastikan tidak ada error ESLint maupun kegagalan bundling.

## Masalah Umum

- Port `5001` sudah terpakai: jalankan server di port lain dengan `PORT=5002 npm run dev:server` dan arahkan proxy Vite lewat `VITE_PROXY_TARGET=http://localhost:5002 npm run dev:client`.
- `npm run dev:client` gagal membaca `@shared/podesCatalog.json`: pastikan menjalankan perintah dari root atau folder `client/` dengan struktur folder `shared/` tetap sejajar di parent directory (`client/vite.config.js` mengizinkan `server.fs.allow` ke parent directory).
- Perubahan data di `data_podes_2024.json` belum muncul di UI: restart `server` (dataset dimuat sekali ke memori saat startup) lalu klik tombol `Segarkan` di halaman Analisis atau muat ulang browser untuk mengosongkan cache 5 menit di `client/src/services/api.js`.
