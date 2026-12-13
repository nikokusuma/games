# ⛏️ Tambang Gua — Kolektor Bawah Tanah

**Versi 1.0.2** · 13 Desember 2026

Game bergaya Minecraft (dunia blok 3D, orang pertama) dengan tema penambang: turun ke gua tanpa dasar, tambang bijih, lawan tengkorak dan bos, lalu jual hasilnya di desa untuk menjadi **Kolektor Agung**.

Buka `index.html` lewat server web (mis. GitHub Pages) — tidak perlu internet lain karena Three.js sudah ada di `lib/`.

## Cara main

| Kontrol | Komputer | Layar sentuh |
|---|---|---|
| Jalan | W A S D | joystick kiri |
| Lihat | mouse | geser layar kanan |
| Lompat | Spasi | tombol ⬆ |
| Tambang / serang | klik kiri (tahan) | tombol ⛏ |
| Bicara / buka / pakai tangga | E atau klik kanan | tombol E |
| Pilih alat | 1–8 atau roda mouse | ketuk hotbar |
| Tas / Skill / Menu | I / K / Esc | tombol di kanan atas |

Hotbar: 1 Beliung · 2 Bor · 3 Pedang · 4 Busur · 5 Ramuan · 6 Dinamit · 7 Minyak lampu · 8 Gulungan Pulang. Untuk barang habis-pakai, pilih slot lalu tekan lagi (atau klik).

## Isi game

- **Gua tak terbatas** — tiap tingkat dibuat acak (terowongan, ruang besar, urat bijih, peti harta). Tema berganti tiap 10 tingkat: Gua Batu, Gua Es, Gua Lava, Gua Kristal, Dunia Bawah. Makin dalam, barang makin bagus dan mahal.
- **Bos tiap 10 tingkat** — menjaga tangga ke bawah. Mengalahkannya membuka **lift checkpoint** (beli tiket di Pos Gerbang).
- **Musuh** — tengkorak, pemanah, kelelawar, laba-laba, slime, golem; kekuatannya naik per tingkat.
- **Bahaya** — lava, gas beracun, batu rapuh yang runtuh, jatuh dari tempat tinggi, lampu padam (minyak terbatas).
- **Alat & senjata** — 8 tingkat bahan (Kayu → Kosmik): beliung, bor 3-blok, pedang, busur, zirah. Semua punya **daya tahan** dan bisa **dienchant** tanpa batas. Bijih butuh beliung sesuai tingkat.
- **Mati** — semua barang bawaan hilang; alat dan senjata selamat tetapi daya tahannya **setengah**. Asuransi (Pos Gerbang) menyelamatkan separuh tiap tumpukan.
- **Desa** — Toko Peralatan, Pasar Kolektor (harga harian berubah, barang permintaan ×2), Bengkel (perbaiki, lebur bijih, racik), Museum (hadiah set koleksi), Balai Misi (misi harian, pencapaian, prestise ⭐), Kandang (hewan peliharaan), Pelatih (skill), Pos Gerbang (lift, asuransi).
- **Tas & Kereta Barang** — tas dan kereta bisa di-upgrade dengan uang untuk menambah kapasitas.
- **Progres** — XP dan 7 skill, bintang prestise, hewan peliharaan (Keledai, Tikus, Serigala).
- Data tersimpan otomatis di perangkat (localStorage); ekspor/impor tersedia di menu.

## Struktur berkas

```
tambanggua/
├── index.html        # tampilan, gaya, HUD
├── lib/three.module.min.js
└── js/
    ├── main.js       # loop game, kontrol, aksi pemain
    ├── data.js       # data barang, alat, tema, level
    ├── state.js      # status simpan, ekonomi, misi, prestise
    ├── ui.js         # semua panel (toko, pasar, bengkel, …)
    ├── world.js      # mesin voxel (chunk, raycast, fisika)
    ├── gen.js        # pembuat gua dan desa
    ├── blocks.js     # definisi blok
    ├── textures.js   # atlas tekstur prosedural
    ├── models.js     # model karakter/musuh berpersendian (rig)
    ├── mobs.js       # AI musuh dan bos
    ├── fx.js         # partikel
    └── audio.js      # efek suara sintetis
```

## Catatan versi

- **1.0.0** (13 Des 2026) — rilis pertama: gua tak terbatas, bos tiap 10 tingkat, desa dengan 8 bangunan, ekonomi, skill, prestise, hewan peliharaan, dukungan layar sentuh.
- **1.0.1** (13 Des 2026) — perbaikan karakter menembus dunia: posisi saat kepala membentur langit-langit salah dihitung sehingga karakter terdorong masuk ke dalam blok dan bisa lolos ke luar peta. Ditambah pengaman anti-macet (otomatis memindahkan ke tempat aman) dan tombol "Tersangkut? Pindah ke tempat aman" di menu jeda.
- **1.0.2** (13 Des 2026) — layar sentuh: tombol aksi (⛏) kini kebal terhadap tekan-lama/gestur browser (mis. Vivaldi) yang bisa membatalkan tahanan, dan ada opsi baru di Menu → Pengaturan: *ketuk = mulai/berhenti* sehingga menambang tidak harus ditahan.
