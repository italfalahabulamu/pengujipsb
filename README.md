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
4. Tab **Rekap**: edit, hapus, dan unduh Excel.

## Struktur
| Berkas | Isi |
|---|---|
| `index.html` | Kerangka halaman |
| `css/style.css` | Tampilan |
| `js/app.js` | Logika; pertanyaan, bobot, dan jangkar skor ada di `const Q` |
| `img/psb-logo.webp` | Logo PSB di kepala halaman |
| `vendor/exceljs.min.js` | ExcelJS 4.4.0 (lisensi MIT) untuk ekspor Excel |

## Privasi
Jangan memasukkan data santri, berkas rekap, atau kata sandi ke repositori ini.
