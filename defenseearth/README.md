# Defense Earth — Pertahanan Bumi

Game 3D untuk siswa SD: Bumi diserang Armada Zorg, dan pemain mempertahankan Menara Perisai bersama tiga pahlawan.

**Versi:** 1.0.0 (2 Desember 2026)

## Cara main
- Buka `index.html` dari GitHub Pages (perlu internet atau server web; tidak bisa dibuka langsung dari file).
- Pilih kelas (1–6), pilih pahlawan, lalu pilih level.
- Gerak: `W A S D` / panah · Serang: `J` / `Spasi` / klik kiri · Jurus: `K` / klik kanan · Ubah mode Rexantara: `L` · Jeda: `P`.
- Di layar sentuh: joystick kiri bawah dan tombol J, K, L di kanan bawah.

## Isi game
- **Pahlawan:** Prahara (laser, pertahanan & HP besar, lambat, menyerang 1 arah), Rexantara (mode T-rex: gigit & sembur api; mode robot: pukul & tendang; berubah mode lama dan rentan), Botika (lincah, pedang, cepat; damage kecil, HP sedikit).
- **Power-up:** ambil Kristal Kekuatan, jawab soal sesuai kelas. Benar = kekuatan penuh, salah = setengah kekuatan.
- **Level:** 50 level dalam 10 bab. Setiap 5 level ada bos dengan cerita sendiri (10 bos). Makin tinggi level, makin sulit.
- **Soal:** Matematika (sebagian dibuat otomatis), Bahasa Indonesia, IPAS, Pendidikan Pancasila, Bahasa Inggris, Seni Budaya, PJOK.
- Progres (level terbuka, bintang, skor) tersimpan di browser (localStorage).

## Struktur file
- `index.html` — tampilan dan gaya
- `js/main.js` — mesin game · `js/alien.js` — model alien & bos (dengan tulang dan animasi) · `js/soal.js` — bank soal · `js/cerita.js` — cerita, bab, bos · `js/audio.js` — efek suara
- `model/` — model 3D ber-rig dari Koleksi Model 3D (Prahara, Rexantara, Botika)
- `lib/` — Three.js r160

## Catatan versi
- **1.0.0** — Rilis pertama: 3 pahlawan, 5 jenis alien, 10 bos, 50 level, 7 power-up dengan soal kelas 1–6, tampilan sentuh.
