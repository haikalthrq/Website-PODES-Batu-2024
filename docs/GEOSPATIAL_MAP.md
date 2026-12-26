# Dokumentasi Peta Geospasial

Fitur peta choropleth berada di `client/src/components/GeospatialMap.jsx` dan dimuat secara lazy dari `AnalysisPage.jsx` ketika pengguna memilih mode Peta Geospasial (`?page=analysis&mode=peta`).

## Cakupan Data dan Indikator

Peta menggabungkan dua sumber data melalui `podesService`:

1. Batas poligon wilayah dari `/kelurahan.geojson` (`client/public/kelurahan.geojson`, ukuran `1.63 MB`, `66,171` baris, 24 fitur `MultiPolygon` WGS84).
2. Data statistik 24 desa/kelurahan dari `GET /api/villages` (atau langsung dari prop `podesData` yang sudah dimuat `AnalysisPage`).

Seluruh 36 indikator dalam `shared/podesCatalog.json` memiliki `inMap: true` dan dikelompokkan dalam 5 kategori:

- Pendidikan (5): `jumlah_tk`, `jumlah_sd`, `jumlah_smp`, `jumlah_sma`, `total_fasilitas_pendidikan`.
- Kesehatan (3): `jumlah_rs`, `jumlah_puskesmas`, `jumlah_puskesmas_inap`.
- Infrastruktur & Konektivitas (5): `jumlah_bts`, `kekuatan_sinyal`, `jenis_sinyal_internet`, `status_penerangan_jalan_surya`, `status_penerangan_jalan_utama`.
- Lingkungan & Kebencanaan (19): mitigasi bencana (peringatan dini, alat keselamatan, rambu evakuasi, simulasi, gladi), kejadian bencana (banjir, tanah longsor, gempa), pengelolaan sampah (TPS, TPS 3R, pemilahan, kebiasaan pemilahan, partisipasi warga, sampah dibakar), serta indikator lingkungan lain (komunitas lingkungan, bakar lahan, bantaran sungai, pencemaran air pabrik, pengguna kayu bakar).
- Indeks Kesulitan Geografis / IKG (4): `ikg_total`, `ikg_pelayanan_dasar`, `ikg_infrastruktur`, `ikg_aksesibilitas`.

Tersedia juga opsi `Tampilkan Batas Wilayah Saja` untuk melihat batas administratif tanpa pewarnaan choropleth.

## Peta Dasar (Basemap) dan Referrer Policy

Tile peta dasar didefinisikan di `shared/podesCatalog.json` (`region.map.basemaps`) menggunakan 4 layanan Esri ArcGIS tanpa watermark:

| ID | Label | Layanan Esri |
| :--- | :--- | :--- |
| `topo` (default) | Peta Topografi (Esri) | `World_Topo_Map` |
| `street` | Peta Jalan (Esri) | `World_Street_Map` |
| `gray` | Kanvas Minimalis (Esri) | `Canvas/World_Light_Gray_Base` + overlay `World_Light_Gray_Reference` |
| `satellite` | Citra Satelit (Esri) | `World_Imagery` |

Tile OpenStreetMap tidak dipakai lagi karena memblokir request produksi dengan `403` saat header referrer dibatasi. Express (`server/server.js`) dan `client/index.html` tetap mengatur `Referrer-Policy: strict-origin-when-cross-origin` agar permintaan tile berjalan normal.

Konfigurasi batas pandang peta di `shared/podesCatalog.json`:

- Pusat awal: `[-7.8671, 112.5239]` (Kota Batu), zoom `12`, `minZoom: 10`, `maxZoom: 18`.
- `maxBounds`: `[[-8.5, 111.5], [-7.2, 113.5]]` dengan `maxBoundsViscosity: 1.0`.
- Komponen `FitBounds` menyesuaikan zoom otomatis ke poligon GeoJSON (`padding: [20, 20]`, `maxZoom: 14`).

## Pencocokan Nama Wilayah

Nama desa pada GeoJSON (`properties.nm_kelurahan`) dan dataset PODES (`nama_desa`) terkadang berbeda spasi atau kapitalisasi, misalnya `"Sumberbrantas"` vs `"SUMBER BRANTAS"`. `GeospatialMap.jsx` membuat indeks `Map` satu kali lewat `normalizeName()` (huruf besar, trim, hapus seluruh spasi) sehingga lookup tiap poligon berjalan dalam waktu `O(1)`.

## Skema Pewarnaan dan Legenda

Legenda dibentuk dinamis dari dataset aktif:

- Indikator kuantitatif: `computeDynamicNumericBreaks()` menghitung batas kelas langsung dari sebaran nilai valid, lalu `getSequentialColorsForBreaks()` memilih warna berjarak kontras dari `SEQUENTIAL_POSITIVE` (gradasi biru BPS) atau `SEQUENTIAL_NEGATIVE` (gradasi kuning hingga merah untuk indikator risiko dan IKG).
- Pembedaan nilai nol dan data kosong:
  - Nilai `0` ditampilkan dengan abu-abu terang (`#e2e8f0`, `SEMANTIC_COLORS.empty`).
  - Nilai kosong / `null` (seperti skor IKG pada 5 kelurahan: `TEMAS`, `SISIR`, `NGAGLIK`, `SONGGOKERTO`, `DADAPREJO`) ditampilkan dengan abu-abu netral (`#94a3b8`, `SEMANTIC_COLORS.neutral`) dan label legenda `Tidak tersedia (Kelurahan)`.
- Indikator kualitatif: `getSemanticCategoryColor()` memberi warna sesuai status dan `polarity`, disertai jumlah desa pada setiap kategori di legenda.

## Interaksi Pengguna

- Hover poligon: menampilkan tooltip nama desa, kecamatan, dan nilai indikator aktif (`Tidak tersedia (N/A)` untuk nilai kuantitatif kosong) sambil menebalkan batas poligon.
- Klik poligon: membuka panel detail desa di samping peta yang menampilkan kode BPS (`id_desa`), nilai indikator terpilih, dan daftar nilai seluruh indikator pada kategori yang sedang dibuka.
- Dropdown peta dasar: mengganti tile layer secara langsung dan menyesuaikan warna garis batas poligon (garis putih pada mode citra satelit agar tetap kontras).

## Pemeriksaan Masalah Umum

- Tile peta kosong di produksi: periksa header `Referrer-Policy` respons HTML (harus `strict-origin-when-cross-origin`, bukan `no-referrer`) serta konektivitas ke `server.arcgisonline.com`.
- Poligon muncul abu-abu semua: pastikan `/kelurahan.geojson` mengembalikan `200` dan `nama_desa` cocok dengan `nm_kelurahan` setelah `normalizeName()`.
- Nilai IKG tampil `N/A` pada beberapa wilayah: ini normal untuk 5 wilayah berstatus kelurahan karena BPS hanya menghitung IKG untuk 19 desa.
