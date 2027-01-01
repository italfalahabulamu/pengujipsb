# Penilaian Wawancara PSB 2027/2028

Aplikasi penilaian Al-Qur'an, wawancara calon santri, dan wawancara wali untuk
Pesantren Modern Al-Falah Abu Lam U.

## Menjalankan
Buka `index.html` di browser, atau unggah seluruh folder ke hosting statis (misalnya GitHub Pages).
Tidak perlu proses build.

## Penyimpanan data
Di luar artifact Claude, data **hanya tersimpan di browser tiap perangkat** (localStorage) dan
**tidak sinkron antarperangkat**. Sinkronisasi realtime hanya berjalan bila halaman dipakai sebagai
artifact Claude dengan kemampuan `db`. Untuk hosting sendiri, ganti lapisan `db` di `js/app.js`
dengan backend yang memiliki login dan aturan akses.

## Pemakaian
1. Tab **Setting**: isi nama penguji dan daftar calon santri (bisa ditempel dari Excel).
2. Tab **Data**: pilih calon.
3. Isi tab **Al-Qur'an**, **Santri**, **Wali**, **Hasil**, lalu **Simpan**.
4. Tab **Rekap**: cari, saring (jenjang, status), urutkan, edit, hapus, cetak satu lembar A4, dan unduh Excel.

## Struktur
| Berkas | Isi |
|---|---|
| `index.html` | Kerangka halaman |
| `css/style.css` | Tampilan |
| `js/app.js` | Logika; pertanyaan, bobot, dan jangkar skor ada di `const Q` |
| `img/psb-logo.webp` | Logo PSB di kepala halaman |
| `sw.js`, `manifest.webmanifest` | Service worker (cache offline) dan manifes PWA |
| `tests/` | Tes otomatis Playwright (`npm test`), memakai data contoh |
| `docs/` | Rencana dan catatan pengembangan |
| `vendor/exceljs.min.js` | ExcelJS 4.4.0 (lisensi MIT) untuk ekspor Excel |

## Privasi
Jangan memasukkan data santri, berkas rekap, atau kata sandi ke repositori ini.

## Dipasang sebagai aplikasi (PWA) dan dijalankan lewat GitHub Pages

Aplikasi ini PWA: bisa dipasang di layar utama ponsel dan dibuka tanpa sinyal setelah sekali dibuka.
Perekam suara hanya jalan lewat alamat HTTPS, jadi gunakan GitHub Pages.

1. Di GitHub buka repositori, Settings, Pages.
2. Source: Deploy from a branch. Branch: `main`, folder `/ (root)`. Simpan.
3. Tunggu satu sampai dua menit. Alamatnya `https://italfalahabulamu.github.io/pengujipsb/`.
4. Penguji membuka alamat itu di Chrome (Android) atau Safari (iPhone), lalu buka tab Setting dan ikuti kartu "Pasang aplikasi".
5. Buka sekali dengan sinyal supaya semua file tersimpan. Setelah itu bisa dipakai offline.

Setiap kali file aplikasi diubah, naikkan angka `VERSI` di `sw.js` (misalnya `psb-wawancara-v2`) agar perangkat penguji mengambil versi baru.

Data nilai dan rekaman tetap hanya di perangkat masing-masing penguji. Jangan unggah rekaman ke repositori.

## Unduh semua data

Tombol "Unduh semua data (ZIP)" di tab Rekap dan Setting membuat satu berkas ZIP bernama `Nama Penguji - tanggal jam.zip`. Isinya `Cadangan-data.json` (bisa dipulihkan di Setting), `Rekap-penilaian.xlsx`, dan folder `Rekaman/` berisi semua file rekaman di perangkat itu. Simpan di tempat aman dan jangan unggah ke repositori umum.

## Gabung data banyak penguji (untuk panitia)

Di tab Setting ada kartu "Gabung data banyak penguji". Kumpulkan berkas ZIP hasil "Unduh semua data" dari tiap penguji (berkas cadangan JSON juga boleh), pilih semuanya sekaligus, lalu unduh hasil gabungan. Hasilnya satu ZIP bernama `Gabungan Penguji - tanggal jam.zip` berisi `Cadangan-gabungan.json`, `Rekap-gabungan.xlsx`, dan folder `Rekaman/<nama penguji>/`. Data di perangkat panitia tidak diubah. Berkas yang dobel dilewati dan berkas yang salah dilaporkan.

## Tes otomatis

Tes memakai data contoh buatan sendiri dan tidak menyentuh data asli.

```
npm install      # memasang Playwright (hanya untuk tes)
npx playwright install chromium
npm test         # menyalakan server lokal di port 8765 lalu menjalankan semua tes
npm test -- rekap   # hanya berkas tes yang namanya memuat "rekap"
```

Bila Chromium sudah ada di mesin, atur `CHROMIUM_PATH` ke berkas peramban itu.

## Tentang aplikasi (Setting)

Kartu "Tentang aplikasi" menampilkan versi cache (`VERSI` di `sw.js`), apakah aplikasi siap dipakai tanpa sinyal,
pemakaian penyimpanan perangkat, dan status penyimpanan permanen. Kepala halaman menampilkan penanda "Offline" bila tidak ada sinyal.
