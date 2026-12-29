# 🤖 Crush Bot — Arena Robot Tarung

**Versi 1.2.0** · 29 Desember 2026

Game 3D adu robot mini untuk siswa SD. Rakit robot sendiri dari part (bodi, senjata, motor, ban, baterai), lalu adu di arena kubah. Di arena, tabrak, dorong, dan serang lawan sampai ketahanannya habis (**CRUSH!**) atau sampai lawan terdorong keluar lewat celah dinding (**RING OUT!**). Sebelum setiap laga ada **Pit Stop**: 3 soal sesuai kelas (1–6) yang memberi bonus.

Robot, arena, tokoh, dan nama di game ini semuanya rancangan asli.

Buka `index.html` lewat server web (mis. GitHub Pages). Three.js dan PeerJS sudah ada di `lib/`.

## Cara main

| Aksi | Keyboard | Layar sentuh |
|---|---|---|
| Gerak | W A S D / panah | joystick kiri |
| Serang (aksi senjata) | J / Spasi / Enter | tombol 💥 SERANG |
| Turbo (tahan) | K / Shift | tombol ⚡ TURBO |
| Jurus (saat batang penuh) | L / E | tombol 🌟 JURUS |
| Jeda | P / Esc | tombol ⏸ |
| Jawab kuis | 1–4 | ketuk jawaban |

Ada dua cara mengendalikan robot (Pengaturan): **Arah** (bawaan, mudah: robot berputar lalu melaju ke arah yang ditekan) dan **Tank** (atas/bawah = maju/mundur, kiri/kanan = belok). Kontrol sentuh muncul otomatis di HP dan tablet.

- Menang **2 ronde** lebih dulu untuk memenangkan laga (60 detik per ronde; saat waktu habis, yang ketahanannya lebih banyak menang).
- Serangan dari samping ×1,25 dan dari belakang ×1,5. Menabrak dinding keras juga mengurangi ketahanan.
- Batang **Jurus** terisi saat menyerang dan terkena serangan. Jurus = serangan super sambil melesat.

## Isi game

- **Turnamen**: 6 piala × 4 laga (24 lawan, masing-masing dengan gaya bertarung sendiri), bos di setiap akhir piala, dan Profesor Gear dengan robot raksasa Raja Baja di final. Bintang tiap laga: menang, menang 2-0, dan 3 soal Pit Stop benar. Juara piala mendapat hadiah koin dan membuka part baru di toko.
- **Arena**: 6 kubah dengan celah ring out, genangan oli (licin), lantai putar, dan dinding berpaku.
- **Garasi & Toko**: 21 bodi, 10 senjata, 6 motor, 5 ban, 4 baterai, ditambah 12 warna cat utama dan 12 warna aksen. Toko memperlihatkan robotmu dengan part baru dan perubahan statistiknya sebelum dibeli.
  - Bodi per seri:
    - **Klasik**: Kumbang, Sriti, Petir, Banteng, Kura.
    - **Mobil**: Jip, Pikap, Sedan Sport, Formula.
    - **Mesin Berat**: Buldoser, Ekskavator, Lokomotif, Truk Tambang.
    - **Elemen Alam**: Api, Es, Angin, Batu.
    - **Pesawat & Kapal**: Hovercraft, Kapal Selam, Jet, Roket.
  - Senjata:
    - Pendorong: dorongan piston.
    - Baji: melempar lawan.
    - Capit: mencengkeram dan menyeret.
    - Gergaji: melukai saat menyentuh.
    - Palu: hantaman yang membuat lawan pusing.
    - Bor: menembus pertahanan.
    - Tombak: jangkauan terpanjang.
    - Gada Rantai: ayunan lebar ke depan, kiri, dan kanan.
    - Pisau Samping: menggores lawan di samping; Serang membuat robot berputar seperti gasing.
    - Meriam: menembakkan bola baja dari jauh; Jurus menembakkan 3 peluru.
- **Kuis**: Pit Stop sebelum laga (benar = bonus penuh, salah = setengah: Serangan +20%, Pertahanan +20%, Jurus penuh) dan **Kristal Kuis** 💎 yang muncul di arena saat turnamen atau latihan (perbaikan robot). Soal memakai bank soal Defense Earth (semua mapel SD, kelas 1–6). Soal makin sulit seiring laga, dan soal yang sudah keluar tidak diulang.
- **Latihan**: tanding bebas melawan lawan yang sudah ditemui, di arena yang sudah terbuka.
- **Duel Online**: 1 lawan 1 secara langsung dengan kode ruang 5 huruf (WebRTC/PeerJS, perlu internet). Tuan rumah memilih arena. Masing-masing menjawab 3 soal Pit Stop (20 detik per soal) sesuai kelasnya. Komputer tuan rumah menjalankan fisika. Tamu melihat arena dari sisinya sendiri.
- **Akun (opsional)**: username + PIN 4 angka. Progres tersimpan di perangkat dan di cloud (Supabase), jadi bisa dilanjutkan di perangkat lain. Ada peringkat (laga dimenangkan, bintang, kemenangan duel) dan panel guru (rekap + reset PIN, kode guru sama dengan Penjaga Kode). Tanpa akun tetap bisa bermain.

## Struktur berkas

```
crushbot/
├── index.html          # tampilan, gaya, HUD, kontrol sentuh
├── config.js           # alamat + kunci publik Supabase (kosongkan = akun mati)
├── akun-setup.sql      # fungsi & tabel akun (cb_*), sudah dipasang di Supabase
├── lib/                # Three.js r160 (+ GLTFLoader, SkeletonUtils), PeerJS 1.5.4
├── model/              # model 3D ber-rig: bodi_*.glb (21) dan senjata_*.glb (10)
├── kode-model/         # kode Python pembuat model (halus.py v2.0) + alat cek
└── js/
    ├── main.js         # alur layar: judul, garasi, toko, turnamen, pit stop, latihan, duel, hasil
    ├── battle.js       # pertarungan: fisika, senjata, jurus, ring out, kristal, AI, sinkronisasi duel
    ├── robot.js        # memuat GLB, merakit bodi + senjata, mewarnai, menggerakkan tulang
    ├── arena.js        # arena kubah, celah, oli, lantai putar, paku, penonton
    ├── fx.js           # percikan, asap, serpihan, gelombang kejut, angka kerusakan
    ├── data.js         # part, lawan, piala, arena
    ├── state.js        # simpanan pemain
    ├── soal.js         # bank soal (dari Defense Earth)
    ├── input.js        # keyboard + joystick sentuh
    ├── audio.js        # efek suara sintetis
    ├── jaringan.js     # ruang duel PeerJS
    ├── akun.js         # akun & sinkronisasi cloud
    └── akunui.js       # layar akun
```

## Model 3D

Semua model dibuat dengan kode (`kode-model/crushbot_model.py`, toolkit `halus.py` v2.0) dan lengkap dengan rangka tulang serta animasi:

- **Bodi** (21). Tulang dasar: `akar`, `badan`, `soket_senjata`, `roda_depan_kanan/kiri`, dan `roda_belakang_kanan/kiri`. Ada juga tulang tambahan yang ikut beranimasi:
  - `antena` (Kumbang, Kura, Jip)
  - `kabin`, `lengan_atas`, `lengan_bawah` (Ekskavator)
  - `bak` (Truk Tambang)
  - `api_*` (Api)
  - `turbin` (Angin)
  - `periskop`, `baling` (Kapal Selam)
  - `kipas` (Hovercraft)
  - `cerobong`, titik asap (Lokomotif, Buldoser)

  Klip: Diam, Maju, Mundur, Belok_Kiri, Belok_Kanan, Kena, Menang.
- **Senjata** (10) menempel di tulang `soket_senjata`. Klip: Diam, Serang.
- Warna cat, aksen, pelek (sesuai ban), dan lampu (sesuai motor) diganti langsung di game.
- Membuat ulang: `cd kode-model && python3 crushbot_model.py ../model` (butuh trimesh, numpy, scipy, scikit-image, fast-simplification). Cek: `node v.js ../model/bodi_kumbang.glb`.

## Catatan versi

- **1.2.0** (29 Des 2026): akun siswa bisa berasal dari Data Sekolah, dengan username dan PIN 6 angka yang sama seperti di Ujian THB dan Kelas Juara. Akun buatan sendiri tetap memakai PIN 4 angka. PIN lama yang sudah diganti ditolak dengan pesan yang jelas; pada akun sekolah, salah PIN berulang mengunci makin lama (5, 15, 60 menit).
- **1.1.0** (16 Des 2026): 16 bodi baru dalam 4 seri baru (Mobil, Mesin Berat, Elemen Alam, Pesawat & Kapal) dan 4 senjata baru (Tombak, Gada Rantai, Pisau Samping, Meriam dengan peluru). Garasi dan toko kini dikelompokkan per seri. Lawan turnamen memakai part baru. Semua desain asli.
- **1.0.0** (16 Des 2026): rilis pertama. Ada turnamen 24 laga, 6 arena, 26 part, Pit Stop dan Kristal Kuis, latihan, duel online, akun cloud, kontrol keyboard dan sentuh, serta tampilan HP tegak dan mendatar.
