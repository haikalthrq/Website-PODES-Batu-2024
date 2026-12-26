# Dokumentasi API PODES Kota Batu 2024

Referensi endpoint HTTP JSON yang dipakai oleh frontend Dashboard PODES Kota Batu 2024. Semua logika filter, agregasi KPI, peringkat, perbandingan, dan metadata dijalankan oleh `shared/podesEngine.js` dari katalog `shared/podesCatalog.json`.

Backend tersedia dalam dua runtime dengan kontrak respons yang sama:

- Express (`server/server.js`), default pada `http://localhost:5001/api`.
- Serverless Vercel (`api/`), memakai handler di `api/health.js` dan `api/villages/`.

Saat development dengan Vite (`http://localhost:5173`), seluruh request ke `/api/*` diproksi otomatis ke `http://localhost:5001` (dapat diubah lewat `VITE_PROXY_TARGET`).

## Header HTTP & Cache

- Express (`server/controllers/villageController.js`) mengirim `Cache-Control: public, max-age=0, must-revalidate` bersama `ETag`. Client dan CDN memvalidasi ulang setiap request dan menerima `304 Not Modified` jika payload belum berubah.
- Vercel serverless (`api/_lib/dataLoader.js`) mengirim `Cache-Control: public, max-age=0, s-maxage=60, must-revalidate`.
- Express (`server/server.js`) menerapkan `helmet` dengan `Referrer-Policy: strict-origin-when-cross-origin` dan `Cross-Origin-Resource-Policy: cross-origin`, `compression`, serta `cors` (mengizinkan semua origin kecuali `CORS_ORIGIN` disetel sebagai daftar origin dipisah koma).
- Semua endpoint bersifat publik dan hanya menerima method `GET` (dan `OPTIONS` untuk preflight CORS).

## Endpoint

### 1. Health Check

```http
GET /api/health
```

Memastikan server aktif dan dataset berhasil dimuat ke memori.

Contoh respons `200 OK`:

```json
{
  "status": "OK",
  "message": "PODES Kota Batu 2024 API Server is running",
  "timestamp": "2026-01-15T08:00:00.000Z",
  "dataCount": 24
}
```

Pada handler serverless `api/health.js`, pesan berbunyi `"PODES Kota Batu 2024 API is running"` dengan struktur field yang sama.

### 2. Ambil Data Desa / Kelurahan

```http
GET /api/villages
```

Mengembalikan daftar desa/kelurahan (total 24 wilayah di Kota Batu) beserta hasil hitung opsional ketika parameter `indicator` diberikan.

Parameter query (semua opsional):

| Parameter | Contoh | Keterangan |
| :--- | :--- | :--- |
| `kecamatan` | `BATU` | Filter per kecamatan (`BATU`, `BUMIAJI`, `JUNREJO`). Nilai `Semua Kecamatan` mengembalikan seluruh wilayah. |
| `desa` | `ORO-ORO OMBO,SISIR` | Filter satu atau beberapa `nama_desa` dipisah koma. Nilai `Semua Desa/Kelurahan` mengabaikan filter desa. |
| `category` | `Pendidikan` | Disimpan di field `filters` respons sebagai konteks permintaan. |
| `indicator` | `jumlah_sd` atau `sd` | Menerima `dataKey` maupun `key` katalog. Jika diisi selain `Semua`, respons menyertakan `indicatorType`, `kpis`, serta `rankingData` (kuantitatif, maks. 10 teratas) atau `chartData` (kualitatif). |

Contoh respons `200 OK` untuk `GET /api/villages?kecamatan=BATU&indicator=ikg_total`:

```json
{
  "success": true,
  "data": [
    {
      "id_desa": 3579010001,
      "nama_desa": "ORO-ORO OMBO",
      "nama_kecamatan": "BATU",
      "jumlah_tk": 5,
      "jumlah_sd": 4,
      "jumlah_smp": 1,
      "jumlah_sma": 2,
      "total_fasilitas_pendidikan": 12,
      "ikg_total": 24.3
    }
  ],
  "count": 8,
  "filters": {
    "kecamatan": "BATU",
    "indicator": "ikg_total"
  },
  "kpis": {
    "type": "quantitative",
    "aggregation": "average",
    "total": 84.72,
    "average": 21.18,
    "max": 28.96,
    "min": 13.47,
    "count": 8,
    "validCount": 4,
    "missingCount": 4,
    "topVillage": {
      "name": "SUMBEREJO",
      "kecamatan": "BATU",
      "value": 28.96
    },
    "lowestVillage": {
      "name": "PESANGGRAHAN",
      "kecamatan": "BATU",
      "value": 13.47
    }
  },
  "rankingData": [
    {
      "nama_desa": "SUMBEREJO",
      "nama_kecamatan": "BATU",
      "value": 28.96
    }
  ],
  "chartData": null,
  "indicatorType": "quantitative"
}
```

Pada indikator IKG, 5 kelurahan (`TEMAS`, `SISIR`, `NGAGLIK`, `SONGGOKERTO`, `DADAPREJO`) tidak memiliki skor. `calculateKPIs` dan `generateRankingData` mengecualikan nilai kosong dari `average`, `min`, `max`, dan peringkat, lalu melaporkan jumlahnya melalui `validCount` dan `missingCount`.

Untuk rincian lengkap seluruh 43 field dataset, lihat [Data Schema](DATA_SCHEMA.md).

### 3. Bandingkan Antar Desa

```http
GET /api/villages/compare?ids=3579010001,3579010002
```

Membandingkan minimal 2 wilayah berdasarkan `id_desa` numerik (10 digit kode BPS).

Parameter query:

| Parameter | Wajib | Keterangan |
| :--- | :--- | :--- |
| `ids` | Ya | Minimal 2 `id_desa` numerik dipisahkan koma, misalnya `3579010001,3579030009`. |

Contoh respons `200 OK`:

```json
{
  "success": true,
  "data": [
    { "id_desa": 3579010001, "nama_desa": "ORO-ORO OMBO", "nama_kecamatan": "BATU" },
    { "id_desa": 3579010002, "nama_desa": "TEMAS", "nama_kecamatan": "BATU" }
  ],
  "count": 2,
  "requestedIds": [3579010001, 3579010002],
  "analysis": {
    "Pendidikan": {
      "jumlah_tk": {
        "label": "Jumlah TK",
        "type": "quantitative",
        "values": [
          { "desa": "ORO-ORO OMBO", "kecamatan": "BATU", "value": 5 },
          { "desa": "TEMAS", "kecamatan": "BATU", "value": 5 }
        ],
        "summary": {
          "type": "quantitative",
          "aggregation": "sum",
          "total": 10,
          "average": 5,
          "max": 5,
          "min": 5,
          "count": 2,
          "validCount": 2,
          "missingCount": 0
        }
      }
    }
  }
}
```

Indikator yang masuk ke objek `analysis` adalah indikator dengan `inComparison: true` di `shared/podesCatalog.json` (saat ini 28 indikator dari 5 kategori).

Kode status:

- `200`: data perbandingan tersedia.
- `400`: parameter `ids` kosong atau berisi kurang dari 2 angka valid.
- `404`: tidak ada `id_desa` yang cocok dengan dataset.

### 4. Metadata & Katalog Indikator

```http
GET /api/villages/metadata
```

Mengembalikan daftar kecamatan, daftar desa, peta indikator analisis per kategori (`inAnalysis: true`, 25 indikator), seluruh isi `shared/podesCatalog.json`, array lengkap `villages`, dan daftar unik seluruh 43 `dataFields`.

Ringkasan bentuk respons `200 OK`:

```json
{
  "success": true,
  "data": {
    "totalVillages": 24,
    "totalKecamatan": 3,
    "kecamatans": ["Semua Kecamatan", "BATU", "BUMIAJI", "JUNREJO"],
    "desas": ["BEJI", "BULUKERTO", "..."],
    "categoryIndicators": {
      "Pendidikan": {
        "jumlah_tk": "Jumlah TK",
        "jumlah_sd": "Jumlah SD/Sederajat",
        "jumlah_smp": "Jumlah SMP/Sederajat",
        "jumlah_sma": "Jumlah SMA/Sederajat"
      }
    },
    "categories": [
      "Pendidikan",
      "Kesehatan",
      "Infrastruktur & Konektivitas",
      "Lingkungan & Kebencanaan",
      "Indeks Kesulitan Geografis (IKG)"
    ],
    "catalog": { "...": "isi lengkap shared/podesCatalog.json" },
    "villages": [],
    "dataFields": ["id_desa", "nama_desa", "..."]
  }
}
```

## Format Error

Error dari Express dan serverless mengembalikan JSON datar:

```json
{
  "success": false,
  "error": "Not Found",
  "message": "Route /api/unknown not found"
}
```

Pada `NODE_ENV=production`, error tak tertangani (`500`) menyembunyikan detail internal dan mengirim `"Something went wrong"`.

## Aset Statis GeoJSON

```http
GET /kelurahan.geojson
```

Disajikan dari `client/public/kelurahan.geojson` (salinan identik juga tersimpan di `server/data/kelurahan.geojson` untuk eksplorasi notebook).

- Ukuran: `1,711,269` bytes (`1.63 MB`), `66,171` baris, 24 fitur `MultiPolygon` dalam sistem koordinat WGS84 (`EPSG:4326`).
- Properti pencocokan nama: `properties.nm_kelurahan` dicocokkan terhadap `nama_desa` setelah normalisasi huruf besar dan penghapusan spasi lewat `normalizeName()`.
- Cache produksi Express: `Cache-Control: public, max-age=300, must-revalidate` dengan `ETag`.

## Pemakaian di Frontend

Frontend mengakses API melalui `client/src/services/api.js` (`podesService`) yang memakai Axios dengan base URL `import.meta.env.VITE_API_BASE_URL || '/api'`, timeout 12 detik, cache in-memory 5 menit, dan deduplikasi request yang sedang berjalan (`inflightStore`):

- `podesService.getAllVillages(params, { force })`
- `podesService.getVillagesComparison(ids, { force })`
- `podesService.getMetadata({ force })`
- `podesService.getGeoJson({ force })`
- `podesService.healthCheck({ signal })`
- `podesService.clearCache()`

## Uji Cepat dengan curl

```bash
curl http://localhost:5001/api/health
curl "http://localhost:5001/api/villages?kecamatan=BUMIAJI&indicator=ikg_total"
curl "http://localhost:5001/api/villages/compare?ids=3579010001,3579030009"
curl http://localhost:5001/api/villages/metadata
curl -I http://localhost:5173/kelurahan.geojson
```
