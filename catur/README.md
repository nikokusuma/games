# ♟️ Latih Catur AI

**Versi 1.1.0** · 18 Desember 2026

Aplikasi latihan catur untuk meningkatkan skill: lawan mesin AI **Stockfish 19** dari level sulit sampai mustahil dikalahkan, lalu setiap permainan dianalisis otomatis lengkap dengan saran dan penjelasan.

Buka `index.html` lewat server web (mis. GitHub Pages). Mesin catur berjalan di perangkat sendiri (WebAssembly), jadi tidak perlu akun atau API.

## Fitur

- **7 level lawan:** Sulit 1500 · Sangat sulit 1800 · Ahli 2100 · Master 2400 · Grandmaster 2700 · Super GM 3000 · **Mustahil** (Stockfish kekuatan penuh, ±3500+). Angka Elo adalah perkiraan skala Stockfish.
- **Main** sebagai Putih, Hitam, atau acak. Tombol Petunjuk, Ambil lagi, Balik papan, Menyerah. Permainan yang belum selesai tersimpan dan bisa dilanjutkan.
- **Analisis otomatis** setelah permainan selesai: akurasi kamu & lawan, grafik evaluasi, kategori tiap langkah (Terbaik, Bagus, Cukup, Kurang tepat, Kesalahan, Blunder), langkah terbaik dengan panah dan variasinya, penjelasan otomatis berbahasa Indonesia (buah tak terlindungi, garpu terlewat, skakmat terlewat, prinsip pembukaan).
- **Pelatih AI:** penjelasan mendalam per langkah, ulasan satu permainan, dan rencana latihan 7 hari.
  - Dibuka di Claude: pelatih menjawab langsung di aplikasi.
  - Dibuka di GitHub Pages: tombol *Salin permintaan* menyalin data analisis mesin, lalu tempel ke Claude.
- **Analisis PGN** dari lichess / chess.com / turnamen.
- **Latihan dari kesalahan:** setiap kesalahan & blunder menjadi soal "temukan langkah terbaik".
- **Kemajuan:** rating latihan (mulai 1200; hanya permainan tanpa petunjuk & tanpa ambil lagi), statistik menang/remis/kalah, akurasi rata-rata, pola kesalahan terbanyak, fase tempat kesalahan terjadi.

Di GitHub Pages riwayat tersimpan di peramban perangkat itu (localStorage).

## File

| File | Isi |
|---|---|
| `index.html` | tampilan & gaya |
| `app.js` | logika aplikasi (main, analisis, latihan, kemajuan, pelatih AI) |
| `engine/sf19.js`, `engine/sf19.wasm` | Stockfish 19 lite single-thread dari [stockfish.js](https://github.com/nmrugg/stockfish.js), GPL-3.0 (lihat `engine/COPYING.txt`). Satu perubahan kecil: tipe file mesin dipaksa `application/wasm` agar jalan di semua server. |
| `lib/chessground.js`, `lib/cg.css` | papan [chessground](https://github.com/lichess-org/chessground) 9.2.1 (GPL-3.0) dengan bidak cburnett |
| `lib/chess.js` | aturan catur [chess.js](https://github.com/jhlywa/chess.js) 1.4.0 (BSD-2) |

## Riwayat versi

- **1.1.0** (18 Des 2026) — dipasang di repo games (`games/catur`). Pelatih AI punya jalan cadangan *Salin permintaan* + *Buka Claude* saat dibuka di luar Claude.
- **1.0.0** (18 Des 2026) — versi pertama sebagai aplikasi di Claude.
