# Gaspol Nusantara

**Versi 2.0.1** · 29 Desember 2026

Game balap gokart 3D untuk 1–8 pemain. Nama, pembalap, gokart, lintasan, item, dan musiknya rancangan asli, seluruhnya dibuat dari kode.

Main: https://nikokusuma.github.io/games/gaspol/ atau klik dua kali `index.html` (satu layar bisa tanpa internet; online dan HP sebagai stik perlu internet).

## Cara bermain bersama

- **Satu layar**: 1–4 pemain dengan papan ketik (sampai 3 orang), stik gim, atau HP sebagai stik (pindai QR di lobi).
- **Online**: sampai 8 perangkat. Tuan rumah membuat ruang, teman memasukkan kode 4 huruf atau memindai QR.
- Kursi kosong diisi lawan komputer (bisa dimatikan). Pemain yang terputus digantikan komputer.

| | Setir dan gas | Drift | Item |
|---|---|---|---|
| Pemain 1 | W A S D | Spasi | Q |
| Pemain 2 | Panah | Enter | / |
| Pemain 3 | I J K L | B | N |
| Stik gim | Stik kiri, gas A | RB | X |
| Sentuh / HP | Kemudi geser, gas otomatis | Drift | Item |

## Petualangan: Lentera yang Padam

Baron Jelaga memecah cahaya Lentera Agung menjadi lima belas. Jemput satu per satu di 15 lintasan (5 bab, 5 rival). Tiap lintasan punya 3 bintang: lulus, juara 1, dan target koin. Bisa dimainkan 1–4 orang di satu layar.

- **Koin kepeng** didapat di jalan (semua mode), dari posisi akhir, dan dari bintang baru. Dipakai membuka 11 lintasan (total 1.130 koin) dan 12 pembalap (total 2.280 koin).
- Rival baru bisa dibuka setelah dikalahkan. Setiap kali gagal, lawan sedikit melambat.
- Kemajuan tersimpan di perangkat itu saja (localStorage). Hapus lewat Pengaturan.

## Isi

- 15 lintasan, makin lama makin menantang: Pantai Nyiur, Hutan Bakau, Sawah Undak, Lembah Air Terjun, Candi Rimba, Tebing Karst, Kaldera Membara, Kawah Api Biru, Savana Angin, Kota Lampion, Pelabuhan Senja, Gua Kristal, Puncak Salju, Negeri Awan, Menara Jelaga.
- 20 pembalap satwa Indonesia dan 4 gokart.
- Jalan pintas (papan kuning), lompatan, jurang tanpa pagar (patok merah), lumpur, es dan oli, angin, serta jebakan jatuh (lingkaran merah).
- 8 item: Jamu Ngebut, Tiga Jamu, Durian, Bola Takraw, Payung, Asap Sate, Angklung, Layang-layang.
- 3 kecepatan, bantuan setir dan gas untuk pemain kecil, bot dengan jarak yang dijaga tetap seru.

## Privasi

Tanpa akun, iklan, obrolan, atau pelacakan. Nama pemain online dipilih acak dari daftar, bukan diketik. Setelan disimpan hanya di perangkat. Sambungan online memakai WebRTC (PeerJS) langsung antarperangkat.

## Berkas

- `game.js` hasil gabungan `js/`. Setelah mengubah `js/`, jalankan `sh bangun.sh` (perlu Node.js).
- `js/lintasan.js` mesin lintasan · `js/stage.js` 11 lintasan tambahan · `js/tema.js` warna suasana · `js/hias.js` pemandangan · `js/cerita.js` naskah dan harga · `js/simpanan.js` koin dan kemajuan · `js/sim.js` fisika, item, aturan · `js/bot.js` lawan komputer · `js/dunia.js` pemandangan · `js/model.js` pembalap dan gokart · `js/efek.js` item dan efek · `js/sesi.js` layar terbagi dan HUD · `js/main.js` menu dan ruang · `js/jaringan.js` online · `js/input.js` kendali · `js/suara.js` suara dan musik.
- Pustaka: Three.js, PeerJS, qrcode-generator (MIT). Huruf: Shrikhand, Barlow Semi Condensed (OFL).
