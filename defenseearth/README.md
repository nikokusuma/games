# Defense Earth — Pertahanan Bumi

Game 3D untuk siswa SD: Bumi diserang Armada Zorg, dan pemain mempertahankan Menara Perisai bersama tiga pahlawan.

**Versi:** 1.2.0 (3 Desember 2026)

## Cara main
- Buka `index.html` dari GitHub Pages (perlu internet atau server web; tidak bisa dibuka langsung dari file).
- Pilih kelas (1–6), pilih pahlawan, lalu pilih level.
- Gerak: `W A S D` / panah · Serang: `J` / `Spasi` / klik kiri · Jurus: `K` / klik kanan · Ubah mode Rexantara: `L` · Jeda: `P`.
- Di layar sentuh: joystick kiri bawah dan tombol J, K, L di kanan bawah.

## Main bersama (real-time)
- Pilih **👥 Main Bersama** → pilih kelas → tulis nama.
- Satu pemain menekan **Buat Ruang Baru** dan membagikan kode 5 huruf; teman memasukkan kode lalu **Gabung**.
- Maksimal 3 pemain, setiap pemain memakai pahlawan yang berbeda. Host memilih level lalu menekan **Mulai**.
- Kesulitan: 2 pemain ×1,3 · 3 pemain ×1,6 (jumlah, nyawa, dan serangan alien).
- Soal Kristal Kekuatan mengikuti kelas masing-masing pemain; permainan tidak berhenti saat seseorang menjawab (pemain itu dilindungi).
- Pahlawan yang tumbang bangkit lagi setelah 8 detik. Kalah jika menara hancur atau semua pahlawan tumbang bersamaan.
- Komputer host menjalankan alien dan bos, jadi jendela game host harus tetap terbuka. Koneksi memakai WebRTC (PeerJS) dan perlu internet.

## Isi game
- **Pahlawan:** Prahara (laser, pertahanan & HP besar, lambat, menyerang 1 arah), Rexantara (mode T-rex: gigit & sembur api; mode robot: pukul & tendang; berubah mode lama dan rentan), Botika (lincah, pedang, cepat; damage kecil, HP sedikit).
- **Power-up:** ambil Kristal Kekuatan, jawab soal sesuai kelas. Benar = kekuatan penuh, salah = setengah kekuatan.
- **Level:** 50 level dalam 10 bab. Setiap 5 level ada bos dengan cerita sendiri (10 bos). Makin tinggi level, makin sulit.
- **Tingkat soal:** level 1–15 Tingkat ⭐ (boleh berisi pengulangan materi kelas sebelumnya), level 16–35 Tingkat ⭐⭐, level 36–50 Tingkat ⭐⭐⭐ (ada Soal Tantangan dari kelas di atasnya). Angka pada soal Matematika makin besar dan langkahnya makin banyak seiring level.
- **Tidak berulang:** setiap soal yang pernah keluar dicatat per kelas di browser, sehingga soal yang sama tidak muncul lagi.
- **Soal:** Matematika (sebagian dibuat otomatis), Bahasa Indonesia, IPAS, Pendidikan Pancasila, Bahasa Inggris, Seni Budaya, PJOK.
- Progres (level terbuka, bintang, skor) tersimpan di browser (localStorage).

## Struktur file
- `index.html` — tampilan dan gaya
- `js/main.js` — mesin game · `js/jaringan.js` — koneksi main bersama · `js/alien.js` — model alien & bos (dengan tulang dan animasi) · `js/soal.js` — bank soal · `js/cerita.js` — cerita, bab, bos · `js/audio.js` — efek suara
- `model/` — model 3D ber-rig dari Koleksi Model 3D (Prahara, Rexantara, Botika)
- `lib/` — Three.js r160, PeerJS 1.5.4

## Catatan versi
- **1.2.0** — Soal makin sulit sesuai level (3 tingkat) dan soal yang sudah keluar tidak diberikan lagi. Soal buatan otomatis baru: kosakata Bahasa Inggris, past tense, antonim, sinonim, hari & bulan, lambang dan bunyi sila, jenis makanan hewan, ibu kota provinsi, urutan planet.
- **1.1.1** — Perbaikan: gambar 3D bergeser ke kanan bawah pada laptop dengan skala layar Windows 125%/150%; kamera mengikuti pahlawan lebih rapat.
- **1.1.0** — Kamera menempatkan pahlawan di tengah layar. Main bersama real-time 2–3 pemain (kode ruang, pahlawan tidak boleh sama, kesulitan +0,3/+0,6, tumbang lalu bangkit).
- **1.0.0** — Rilis pertama: 3 pahlawan, 5 jenis alien, 10 bos, 50 level, 7 power-up dengan soal kelas 1–6, tampilan sentuh.
