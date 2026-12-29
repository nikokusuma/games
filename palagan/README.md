# Palagan Nusantara

**Versi 1.0.0** · 29 Desember 2026

RPG strategi perang giliran bertema kerajaan Nusantara. Pilih satu dari lima kerajaan, atur ksatria dan monster di peta Indonesia, lalu bertempur di papan hex 3D 9 x 7. Nama, tokoh, cerita, model 3D, gambar, dan musiknya rancangan asli.

Main: https://nikokusuma.github.io/games/palagan/ atau klik dua kali `index.html` (bisa tanpa internet).

## Isi

- **Kampanye**: 5 kerajaan, 21 wilayah, 21 ksatria (6 di antaranya rahasia), 3 tingkat kesulitan, panjang singkat (3 ibu kota) atau penuh (5 ibu kota), dan pertempuran terakhir melawan Sang Kala.
- **Pertempuran cepat**: pilih ksatria, 3 monster, medan, dan level kedua pihak.
- **Medan 3D**: ksatria dan monster ber-rig dengan klip siaga, jalan, serang, dan Aji. Kamera bisa diputar. Tersedia papan 2D ringan lewat Setelan; papan 2D juga dipakai otomatis bila perangkat tidak mendukung WebGL.
- **12 jenis monster**, masing-masing dengan 2 Naik Rupa. **4 kelas dasar** dengan 8 cabang dan 8 kelas puncak.
- **Kitab Dunia** di dalam game: cerita, kerajaan, aturan, pohon kelas, dan arah seni. Versi tulisannya ada di `KONSEP.md`.

## Berkas

| Berkas | Isi |
|---|---|
| `js/data.js` | Semua isi dan angka keseimbangan |
| `js/hex.js` | Aturan pertempuran dan AI (tanpa tampilan, bisa dijalankan di Node) |
| `js/kampanye.js` | Aturan kampanye dan giliran kerajaan lain |
| `js/tempur.js` | Kendali pertempuran dan panel |
| `js/papan3d.js`, `js/papan2d.js` | Tampilan medan 3D dan 2D |
| `js/layar.js`, `js/lukisan.js`, `js/kitab.js` | Layar, peta, dan Kitab Dunia |
| `js/potret.js`, `js/satwa.js` | Potret tokoh dan gambar monster (SVG) |
| `js/suara.js` | Musik gamelan dan efek suara (disintesis) |
| `model/` | 43 model 3D, dimuat hanya saat dipakai |
| `kode-model/` | Pembuat model: `bangun_model.py` lalu `kecilkan.mjs` |
| `uji/kampanye.js` | Simulasi keseimbangan: `node uji/kampanye.js normal 10` |

## Privasi

Tanpa akun, iklan, obrolan, atau pelacakan. Kemajuan tersimpan di perangkat itu saja (localStorage).

## Sumber

Three.js 0.185 (MIT). Huruf Texturina, Alegreya Sans, Noto Sans Javanese (OFL). Garis pantai Natural Earth (domain publik).
