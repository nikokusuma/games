# Gaspol Nusantara

**Versi 1.0.0** · 28 Desember 2026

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

## Isi

- 4 lintasan: Pantai Nyiur, Sawah Undak, Kaldera Membara, Kota Lampion. Satu lintasan atau Piala (4 balapan dengan poin).
- 8 pembalap satwa Indonesia: Rimba, Gading, Cila, Komo, Tari, Badu, Kanti, Uli. 4 gokart: Bemo, Jukung, Gerobak, Kumbang.
- 8 item: Jamu Ngebut, Tiga Jamu, Durian, Bola Takraw, Payung, Asap Sate, Angklung, Layang-layang.
- 3 kecepatan, bantuan setir dan gas untuk pemain kecil, bot dengan jarak yang dijaga tetap seru.

## Privasi

Tanpa akun, iklan, obrolan, atau pelacakan. Nama pemain online dipilih acak dari daftar, bukan diketik. Setelan disimpan hanya di perangkat. Sambungan online memakai WebRTC (PeerJS) langsung antarperangkat.

## Berkas

- `game.js` hasil gabungan `js/`. Setelah mengubah `js/`, jalankan `sh bangun.sh` (perlu Node.js).
- `js/lintasan.js` bentuk lintasan · `js/sim.js` fisika, item, aturan · `js/bot.js` lawan komputer · `js/dunia.js` pemandangan · `js/model.js` pembalap dan gokart · `js/efek.js` item dan efek · `js/sesi.js` layar terbagi dan HUD · `js/main.js` menu dan ruang · `js/jaringan.js` online · `js/input.js` kendali · `js/suara.js` suara dan musik.
- Pustaka: Three.js, PeerJS, qrcode-generator (MIT). Huruf: Shrikhand, Barlow Semi Condensed (OFL).
