# Glossary Dashboard PODES Kota Batu 2024

Daftar istilah statistik dan teknis yang digunakan dalam portal analisis PODES Kota Batu 2024.

## Istilah Statistik & Domain

- **BPS (Badan Pusat Statistik)**: Lembaga pemerintah nonkementerian yang menyelenggarakan survei statistik resmi Indonesia, termasuk pendataan PODES Kota Batu 2024.
- **PODES (Potensi Desa)**: Pendataan lengkap seluruh desa dan kelurahan di Indonesia oleh BPS mengenai pendidikan, kesehatan, infrastruktur, konektivitas, kebencanaan, dan potensi wilayah.
- **IKG (Indeks Kesulitan Geografis)**: Indeks komposit berskala 0 sampai 100 yang mengukur tingkat kesulitan geografis suatu desa melalui tiga dimensi:
  - IKG Pelayanan Dasar: kesulitan akses fasilitas pendidikan dan kesehatan dasar.
  - IKG Infrastruktur: kondisi jalan, jembatan, energi, dan utilitas ekonomi desa.
  - IKG Aksesibilitas: jarak dan waktu tempuh transportasi menuju pusat layanan.
  - Lima wilayah berstatus Kelurahan di Kota Batu (`Temas`, `Sisir`, `Ngaglik`, `Songgokerto`, `Dadaprejo`) tidak dihitung IKG sehingga tampil sebagai `N/A`.
- **SD/SMP/SMA Sederajat**: Cakupan satuan pendidikan yang menyertakan sekolah umum maupun madrasah dan kejuruan setara (SD/MI, SMP/MTs, SMA/SMK/MA).
- **Desa / Kelurahan**: Unit administrasi tingkat terbawah. Kota Batu terdiri dari 24 wilayah (19 desa dan 5 kelurahan) di 3 kecamatan: Batu, Bumiaji, dan Junrejo.
- **Polaritas Indikator (`positive` / `negative`)**: Arah interpretasi nilai pada pewarnaan grafik dan peta. `positive` berarti nilai lebih tinggi atau status "Ada" lebih baik (misalnya jumlah sekolah, kualitas sinyal, sistem peringatan dini); `negative` berarti nilai lebih tinggi atau status "Ada/Ya" menunjukkan risiko atau kesulitan lebih besar (misalnya skor IKG, kejadian banjir/longsor, kebiasaan bakar lahan).

## Istilah Teknis

- **Katalog Tunggal (`shared/podesCatalog.json`)**: Berkas konfigurasi yang mendefinisikan metadata wilayah, profil kantor BPS Kota Batu, basemap Esri, 5 kategori, 36 indikator, tipe agregasi (`sum` vs `average`), polaritas, dan jumlah desimal untuk backend maupun frontend.
- **Choropleth Map**: Peta tematik berbasis GeoJSON (`kelurahan.geojson`) yang mewarnai poligon wilayah berdasarkan kelas nilai indikator secara dinamis, sambil membedakan warna nilai `0` dan `Tidak tersedia (N/A)`.
- **Null-safe Aggregation**: Perhitungan rata-rata, minimum, maksimum, dan peringkat yang mengabaikan nilai kosong/`undefined` alih-alih mengubahnya menjadi `0`, sehingga statistik IKG dihitung dari 19 desa yang memiliki data.
- **REST API**: Layanan HTTP JSON Express (`/api/health`, `/api/villages`, `/api/villages/compare`, `/api/villages/metadata`) yang juga berjalan sebagai handler serverless di `api/`.
- **UTF-8 BOM CSV**: File CSV berawalan Byte Order Mark (`\uFEFF`) agar karakter Bahasa Indonesia terbuka rapi saat dibuka langsung di Microsoft Excel.
