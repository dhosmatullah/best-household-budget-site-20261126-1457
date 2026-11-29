[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/dhosmatullah/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/dhosmatullah/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# KasRumah — Anggaran Rumah Tangga

KasRumah adalah situs anggaran rumah tangga berbahasa Indonesia yang berjalan
sepenuhnya offline di peramban, di desktop maupun HP. Tidak ada akun, tidak ada
peladen, tidak ada permintaan jaringan: semua berkasnya statis di folder `app/`
dan data pengguna tersimpan di `localStorage` perangkat sendiri.

## Fitur

- **Dashboard** — ringkasan bulan terpilih: total pemasukan, total pengeluaran,
  sisa saldo, dan persentase pengeluaran terpakai, lengkap dengan grafik donat
  pengeluaran per kategori dan cuplikan anggaran yang paling mendesak.
- **Transaksi** — formulir tambah pemasukan/pengeluaran (jenis, jumlah,
  kategori, tanggal, catatan), daftar transaksi dengan filter kategori dan
  bulan, ringkasan masuk/keluar, dan tombol hapus per transaksi.
- **Anggaran** — batas bulanan untuk 8 kategori pengeluaran dengan bilah
  kemajuan; peringatan "Hampir habis" di atas 80% dan "Melebihi batas" di atas
  100%. Batas bisa diubah langsung dari kartunya.
- **Laporan** — grafik batang pemasukan vs pengeluaran 6 bulan terakhir,
  rincian pengeluaran per kategori, rata-rata pengeluaran harian, kategori
  terbesar, rasio menabung, dan tips hemat.
- **Kategori berwarna** — pengeluaran: Belanja Dapur, Transportasi,
  Listrik & Air, Pulsa & Internet, Kesehatan, Pendidikan, Hiburan, Lainnya;
  pemasukan: Gaji, Usaha, Lainnya. Semua nominal dalam Rupiah (format id-ID).
- Data contoh satu bulan penuh sudah terisi agar situs langsung terlihat hidup;
  data tambahan dari formulir tersimpan otomatis di peramban.

## Cara menjalankan

Situs ini statis tanpa langkah build. Untuk mencobanya secara lokal:

```
node serve.ts
```

lalu buka <http://localhost:8080>. Rute memakai hash: `#/` (dashboard),
`#/transaksi`, `#/anggaran`, `#/laporan`.

## Serah terima (make.fun)

`main.ts` (Node 22, pustaka standar saja) menyalin `app/` dan `screenshots/`
ke direktori keluaran dan menulis `dossier.json` dengan pustaka vendored
`vendor/makefun-frontend.ts`:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Struktur

- `app/index.html` — rangka halaman, bilah navigasi
- `app/main.js` — status aplikasi, penyimpanan localStorage, perutean hash
- `app/views.js` — tampilan tiap halaman dan grafik SVG (donat & batang)
- `app/data.js` — kategori, data contoh, batas anggaran awal
- `app/style.css` — seluruh gaya, termasuk tata letak HP
- `screenshots/` — tangkapan layar situs yang sedang berjalan
- `shots.json` — daftar halaman dan ukuran viewport tiap tangkapan layar

## Lisensi

MIT — lihat `LICENSE`.
