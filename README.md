# Dashboard Sensus Penduduk Indonesia 2010–2020

**Aplikasi:** https://sensus-penduduk-indonesia.vercel.app/

## Tujuan

Dashboard web interaktif ini menyajikan data Sensus Penduduk Badan Pusat Statistik (BPS) agar mudah dibaca dan dibandingkan. Pengguna dapat:

- membandingkan jumlah penduduk tiap provinsi pada 2010 dan 2020;
- melihat sebaran penduduk menurut wilayah kepulauan dan provinsi;
- mengamati tren total penduduk Indonesia dari 1961 sampai 2020.

## Sumber dan Deskripsi Dataset

Sumber data adalah BPS:

- [Berita Resmi Statistik: Hasil Sensus Penduduk 2020](https://www.bps.go.id/pressrelease/2021/01/21/1854/hasil-sensus-penduduk-2020.html)
- [Jumlah Penduduk Hasil SP dan SUPAS menurut Provinsi, 1971–2015](https://www.bps.go.id/statictable/2009/02/20/1267/penduduk-indonesia-menurut-provinsi-1971-1980-1990-1995-2000-dan-2010.html)

### `data-provinsi.csv` (34 provinsi)

| Kolom | Keterangan |
|---|---|
| `provinsi` | Nama provinsi |
| `wilayah` | Sumatera, Jawa, Bali & Nusa Tenggara, Kalimantan, Sulawesi, atau Maluku & Papua |
| `sensus_2010` | Jumlah penduduk 2010 (jiwa) |
| `sensus_2020` | Jumlah penduduk 2020 (jiwa) |

### `data-nasional.csv` (7 sensus, 1961–2020)

| Kolom | Keterangan |
|---|---|
| `tahun_sensus` | Tahun pelaksanaan sensus |
| `total_penduduk` | Total penduduk Indonesia (jiwa) |
| `pertumbuhan_persen` | Pertumbuhan dibanding sensus sebelumnya (%), kosong untuk 1961 |

**Catatan data:**

- Kalimantan Utara berdiri pada 2012, sehingga data 2010-nya kosong dan penduduknya masih tercatat di Kalimantan Timur. Pertumbuhan kedua provinsi ini tidak dibandingkan per provinsi.
- Dashboard tidak membaca file CSV secara langsung. Data yang sama ditulis di `script.js` (konstanta `PROVINCES` dan `CENSUS`), jadi perubahan data perlu dilakukan di file tersebut.

## Penjelasan Visualisasi

### Kartu KPI dan Sorotan

Empat kartu menampilkan penduduk 2020, penduduk 2010, pertambahan, dan persentase pertumbuhan 10 tahun. Kalimat sorotan menyebut provinsi dengan penduduk terbanyak dan pertumbuhan tercepat. Keduanya mengikuti filter wilayah.

### 1. Bar Chart: Penduduk per Provinsi, 2010 vs 2020

Diagram batang horizontal yang membandingkan dua sensus. Tampilan awal memuat 10 provinsi dengan penduduk 2020 terbanyak. Jika wilayah dipilih, seluruh provinsi di wilayah itu ditampilkan dari yang terbesar. Klik batang untuk melihat angka lengkap, porsi nasional, dan peringkat provinsi.

### 2. Pie Chart: Porsi Penduduk 2020

Menunjukkan proporsi penduduk tiap wilayah. Saat wilayah difilter, grafik menampilkan proporsi tiap provinsi di dalamnya. Klik irisan untuk melihat detail. Pada tampilan seluruh Indonesia, panel detail juga menyediakan tombol untuk melihat provinsi di wilayah tersebut.

### 3. Line Chart: Total Penduduk, 1961–2020

Satu garis menunjukkan total penduduk (sumbu kiri) dan garis lain menunjukkan pertumbuhan dibanding sensus sebelumnya (sumbu kanan). Klik titik untuk melihat detail. Grafik ini memakai data nasional sehingga tidak terpengaruh filter. Jarak antarsensus tidak selalu sama (1971–1980 hanya 9 tahun), jadi persentasenya bukan laju tahunan.

## Fitur Interaktif

- Filter wilayah dan tombol **Atur ulang**
- Tooltip saat kursor diarahkan ke grafik
- Panel detail saat grafik diklik atau diketuk
- Tampilan responsif untuk desktop, tablet, dan ponsel

Link deployment aplikasi : https://sensus-penduduk-indonesia.vercel.app/

