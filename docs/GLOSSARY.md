# Glossary — Dashboard PODES Kota Batu 2024

Daftar istilah statistik dan teknis yang digunakan dalam portal analisis PODES Kota Batu 2024.

---

## Istilah Statistik & Domain

- **BPS (Badan Pusat Statistik):** Lembaga pemerintah nonkementerian yang menyelenggarakan survei statistik resmi Indonesia, termasuk PODES Kota Batu 2024.
- **PODES (Potensi Desa):** Pendataan lengkap seluruh desa/kelurahan di Indonesia oleh BPS mengenai infrastruktur, pendidikan, kesehatan, konektivitas, kebencanaan, dan potensi wilayah.
- **IKG (Indeks Kesulitan Geografis):** Indeks komposit skala 0–100 yang mengukur tingkat kesulitan geografis suatu **desa** berdasarkan 3 dimensi utama:
  - **IKG Pelayanan Dasar:** Kesulitan akses fasilitas pendidikan dan kesehatan dasar.
  - **IKG Infrastruktur:** Kondisi infrastruktur ekonomi, jalan, jembatan, energi, dan utilitas desa.
  - **IKG Aksesibilitas:** Kondisi aksesibilitas transportasi dan jarak/waktu tempuh menuju pusat layanan.
  - Wilayah berstatus **Kelurahan** (5 wilayah di Kota Batu: Temas, Sisir, Ngaglik, Songgokerto, Dadaprejo) tidak dihitung IKG sehingga tampil sebagai `N/A`.
- **SD/SMP/SMA Sederajat:** Cakupan satuan pendidikan yang menyertakan sekolah umum maupun madrasah/kejuruan setara (SD/MI, SMP/MTs, SMA/SMK/MA).
- **Desa / Kelurahan:** Unit administrasi tingkat terbawah. Kota Batu terdiri dari 24 wilayah (19 desa dan 5 kelurahan) yang tersebar di 3 kecamatan: **Batu**, **Bumiaji**, dan **Junrejo**.
- **Polaritas Indikator (`positive` / `negative`):** Penanda arah interpretasi nilai indikator pada pewarnaan grafik dan peta:
  - `positive`: nilai lebih tinggi atau status "Ada" bermakna lebih baik (mis. jumlah sekolah, kualitas sinyal, peringatan dini).
  - `negative`: nilai lebih tinggi atau status "Ada/Ya" menandakan risiko atau tingkat kesulitan lebih besar (mis. skor IKG, kejadian banjir/longsor, kebiasaan bakar lahan).

## Istilah Teknis

- **Single Source of Truth (`shared/podesCatalog.json`):** Berkas konfigurasi tunggal yang mendefinisikan metadata wilayah, 5 kategori, 36 indikator, tipe agregasi (`sum` vs `average`), polaritas, dan jumlah desimal untuk backend maupun frontend.
- **Choropleth Map:** Peta tematik berbasis GeoJSON (`kelurahan.geojson`) yang mewarnai poligon desa sesuai kelas nilai indikator secara dinamis, dengan warna pembeda untuk nilai `0` dan `Tidak tersedia (N/A)`.
- **Null-safe Aggregation:** Perhitungan statistik (rata-rata, min, maks, peringkat) yang mengabaikan nilai kosong/`undefined` alih-alih mengubahnya menjadi `0`, sehingga rata-rata IKG dihitung akurat dari 19 desa terdata.
- **REST API:** Layanan HTTP JSON Express.js (`/api/health`, `/api/villages`, `/api/villages/compare`, `/api/villages/metadata`) yang juga dapat berjalan sebagai handler serverless (`api/`).
- **UTF-8 BOM CSV:** Format file CSV berawalan Byte Order Mark (`\uFEFF`) agar karakter Bahasa Indonesia terbuka rapi langsung di Microsoft Excel.
