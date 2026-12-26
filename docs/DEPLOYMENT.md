# Panduan Deployment Produksi

Repository ini mendukung dua pola deployment produksi: single-service Express di VPS (atau PaaS Node.js) dan deployment serverless di Vercel. Kedua pola memakai engine dan katalog bersama di `shared/`.

## Opsi 1: Single-Service Express di VPS (Direkomendasikan)

Ketika `NODE_ENV=production` aktif dan `client/dist/index.html` tersedia, `server/server.js` melayani API (`/api/*`) sekaligus hasil build frontend (`client/dist/`).

### 1. Instalasi dan Build

```bash
git clone https://github.com/haikalthrq/Website-PODES-Batu-2024.git
cd Website-PODES-Batu-2024
npm run install:all
npm run build
```

Pastikan Node.js versi `20.19+` atau `22.12+` terpasang di server.

### 2. Menjalankan Service Backend

Jalankan Express terikat ke loopback (`127.0.0.1`) bila berada di belakang Nginx, Caddy, atau Cloudflare Tunnel:

```bash
NODE_ENV=production HOST=127.0.0.1 PORT=5001 node server/server.js
```

Contoh konfigurasi systemd (`/etc/systemd/system/podes-batu.service`):

```ini
[Unit]
Description=Dashboard PODES Kota Batu 2024
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/Website-PODES-Batu-2024
Environment=NODE_ENV=production
Environment=HOST=127.0.0.1
Environment=PORT=5001
ExecStart=/usr/bin/node server/server.js
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Jika memakai PM2, pastikan `cwd` mengarah ke root repo atau `server/` dengan folder `shared/` dan `client/dist/` tetap berada pada posisi relatif aslinya (`../shared` dan `../client/dist`).

### 3. Reverse Proxy & Aturan Cache (Nginx / Cloudflare)

Express sudah menetapkan header cache dan keamanan yang aman untuk deployment berulang:

- `/assets/*` (file JS, CSS, dan `bps-logo-*.svg` ber-hash Vite): `Cache-Control: public, max-age=31536000, immutable`.
- `/` dan semua rute SPA (`index.html`): `Cache-Control: public, max-age=0, must-revalidate` + `ETag`.
- File statis non-hash di root (seperti `/kelurahan.geojson`): `Cache-Control: public, max-age=300, must-revalidate` + `ETag`.
- `/api/villages*`: `Cache-Control: public, max-age=0, must-revalidate` + `ETag`.
- `Referrer-Policy: strict-origin-when-cross-origin` (diperlukan agar tile peta Esri ArcGIS tidak ditolak).

Saat memasang Nginx atau Cloudflare di depan Express:

- Jangan menambahkan `Cache-Control: max-age=31536000` pada `location /`. Cache 1 tahun hanya boleh berlaku untuk `/assets/`.
- Jangan menimpa header `Cache-Control` atau `Referrer-Policy` yang dikirim origin Express.
- Pada Cloudflare, biarkan opsi *Browser Cache TTL* menggunakan *Respect Existing Headers* agar update deploy langsung terlihat tanpa perlu purge manual.

Contoh blok `server` Nginx minimal:

```nginx
server {
    listen 80;
    server_name podesbatu.example.com;

    location / {
        proxy_pass http://127.0.0.1:5001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 4. Prosedur Update di VPS

Setiap kali ada commit baru di `main`:

```bash
git pull origin main
npm run install:all
npm run build
sudo systemctl restart podes-batu
```

Dataset dimuat ke memori saat proses Node dimulai, sehingga restart service wajib dilakukan agar perubahan di `data_podes_2024.json` atau `server/` aktif. Karena `bps-logo.svg` dan bundle JS/CSS memakai content hash Vite di `/assets/*`, browser dan Cloudflare otomatis mengambil aset baru setelah `index.html` direvalidasi.

## Opsi 2: Vercel (Static Frontend + Serverless API)

Struktur repo sudah menyediakan handler serverless di `api/` yang memakai `shared/podesEngine.js` dan `api/data/data_podes_2024.json`:

- `api/health.js` -> `/api/health`
- `api/villages/index.js` -> `/api/villages`
- `api/villages/compare.js` -> `/api/villages/compare`
- `api/villages/metadata.js` -> `/api/villages/metadata`

Pengaturan build di proyek Vercel (root directory = root repo):

- Build Command: `npm run build`
- Output Directory: `client/dist`
- Install Command: `npm run install:all`
- Environment Variable opsional: `CORS_ORIGIN` (jika API diakses dari domain lain).

Pastikan `api/data/data_podes_2024.json` selalu sinkron dengan `server/data/data_podes_2024.json` sebelum deploy.

## Variabel Lingkungan Produksi

| Variabel | Scope | Default | Fungsi |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | Server | `development` | Set `production` agar Express menyajikan `client/dist/` dan menyembunyikan detail stack trace `500`. |
| `PORT` | Server | `5001` | Port HTTP Express. |
| `HOST` | Server | semua interface | Batasi bind ke `127.0.0.1` bila berada di belakang reverse proxy. |
| `CORS_ORIGIN` | Server / API | semua origin | Daftar origin yang diizinkan, dipisah koma. |
| `PODES_DATA_PATH` | Server / API | `server/data/data_podes_2024.json` | Path kustom ke file JSON dataset jika disimpan di luar repo. |
| `VITE_API_BASE_URL` | Build Client | `/api` | Diisi hanya jika frontend di-host terpisah dari domain API. |

## Verifikasi Setelah Deploy

Jalankan pemeriksaan berikut ke domain produksi setelah restart:

```bash
# 1. Cek health API dan jumlah wilayah (harus 24)
curl -s https://domain-anda/api/health

# 2. Pastikan HTML dan API tidak di-cache permanen dan Referrer-Policy benar
curl -sI https://domain-anda/ | grep -iE "cache-control|referrer-policy|etag"
curl -sI https://domain-anda/api/villages | grep -iE "cache-control|etag"

# 3. Pastikan index.html mengarah ke aset logo BPS ber-hash (/assets/bps-logo-*.svg)
curl -s https://domain-anda/ | grep -oE "/assets/bps-logo-[^\"]+\.svg"
```

Buka halaman Beranda dan Peta Geospasial di browser untuk memastikan logo resmi BPS tampil di header dan footer, total `Satuan Pendidikan` menampilkan `261`, kategori `IKG` aktif, dan tile peta Esri termuat tanpa error jaringan.
