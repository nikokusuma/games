# ⛏️ Tambang Gua — Kolektor Bawah Tanah

**Versi 1.1.0** · 13 Desember 2026

Game bergaya Minecraft (dunia blok 3D, orang pertama) dengan tema penambang: turun ke gua tanpa dasar, tambang bijih, lawan tengkorak dan bos, lalu jual hasilnya di desa untuk menjadi **Kolektor Agung**.

Buka `index.html` lewat server web (mis. GitHub Pages) — tidak perlu internet lain karena Three.js sudah ada di `lib/`.

## Cara main

Bisa dimainkan di **HP, tablet, dan komputer**. Game mengenali sendiri apakah Anda memakai layar sentuh atau keyboard/mouse (kontrol sentuh otomatis muncul/hilang), jadi laptop layar sentuh atau tablet dengan keyboard juga nyaman.

| Aksi | Keyboard / mouse | Layar sentuh |
|---|---|---|
| Jalan | W A S D | joystick kiri |
| Melihat | panah ← ↑ → ↓, atau mouse (klik layar dulu) | geser layar kanan |
| Lompat | Spasi | tombol ⬆ |
| Tambang / serang | F atau J (tahan), atau klik kiri (tahan) | tombol ⛏ (tahan, atau mode ketuk di Pengaturan) |
| Bicara / buka / tangga | E atau klik kanan | tombol E |
| Pilih alat | 1–8, Q / R, roda mouse | ketuk kotak alat |
| Pakai perbekalan | tekan angka dua kali, atau pilih lalu F/J | ketuk kotak dua kali |
| Tas / Skill / Menu | I (atau Tab) / K / Esc atau P | tombol kanan atas |
| Suara | M | Menu → Pengaturan |

Di toko dan menu semua tombol bisa dipakai dengan keyboard: **Tab** atau **↑ ↓** pindah tombol, **Enter/Spasi** memilih, **← →** ganti tab, **Esc** menutup. Layar judul dan layar pingsan cukup ditekan **Enter**. Menu jeda punya tombol *Layar penuh* dan *Tersangkut? Pindah ke tempat aman*.

Hotbar: 1 Beliung · 2 Bor · 3 Pedang · 4 Busur · 5 Ramuan · 6 Dinamit · 7 Minyak lampu · 8 Gulungan Pulang.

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
- **1.1.0** (13 Des 2026) — dukungan keyboard penuh (semua tombol HUD, toko, menu, layar judul dan pingsan; panah untuk melihat; F/J untuk menambang), deteksi otomatis sentuh/keyboard/mouse, tata letak HP tegak dan tablet, tombol layar penuh.
