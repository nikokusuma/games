// Cerita, bab, karakter, dan bos Defense Earth

export const INTRO = [
  { ikon: '🌏', teks: 'Tahun 2045. Bumi hidup damai. Anak-anak belajar di sekolah, petani menanam padi, dan kota-kota bersinar terang.' },
  { ikon: '🛸', teks: 'Tiba-tiba langit berubah ungu. Ribuan piring terbang muncul dari balik Bulan. Mereka adalah Armada Zorg dari planet Zorgon yang kering kerontang.' },
  { ikon: '👾', teks: 'Kaisar Zorgath ingin mengambil air, hutan, dan energi Bumi untuk planetnya. "Bumi akan menjadi milik Zorg!" serunya.' },
  { ikon: '🗼', teks: 'Profesor Ayu dari Markas Pertahanan Bumi menyalakan Menara Perisai. Selama menara berdiri, perisai pelindung Bumi tetap menyala. Jangan biarkan menara hancur!' },
  { ikon: '🤖', teks: 'Tiga pahlawan dipanggil: PRAHARA si Raksasa Baja Seribu Laser, REXANTARA si T-rex robot merah-emas, dan BOTIKA si robot kecil berpedang kilat.' },
  { ikon: '💎', teks: 'Di medan perang muncul Kristal Kekuatan. Kristal itu terkunci oleh ilmu pengetahuan. Jawab pertanyaannya dengan benar supaya kekuatannya penuh!' },
  { ikon: '🦸', teks: 'Bertahanlah selama 50 level dan kalahkan 10 komandan Zorg. Nasib Bumi ada di tanganmu!' },
];

export const ENDING = [
  { ikon: '👑', teks: 'Kaisar Zorgath jatuh berlutut. "Kenapa kalian begitu kuat?" tanyanya heran.' },
  { ikon: '📚', teks: '"Karena kami terus belajar," jawab para pahlawan. "Ilmu pengetahuan membuat kami kuat, dan kerja sama membuat kami tidak terkalahkan."' },
  { ikon: '🌱', teks: 'Zorgath akhirnya mengerti. Ia berjanji pulang dan memperbaiki planetnya dengan cara yang baik: menanam pohon dan menghemat air. Profesor Ayu bahkan mengirim bibit tanaman untuk Zorgon.' },
  { ikon: '🌏', teks: 'Armada Zorg pergi. Langit Bumi kembali biru. Terima kasih, Pahlawan Bumi!' },
];

export const KARAKTER = {
  prahara: {
    nama: 'Prahara', julukan: 'Raksasa Baja Seribu Laser', warna: '#2ec4b6',
    plus: ['Senjata laser jarak jauh', 'Pertahanan sangat besar', 'HP paling tinggi'],
    minus: ['Gerak lambat', 'Hanya bisa menyerang ke 1 arah (depan)'],
    jurus: { J: 'Laser Lengan', K: 'Laser Seribu' },
  },
  rexantara: {
    nama: 'Rexantara', julukan: 'T-rex Robot Merah-Emas', warna: '#e63946',
    plus: ['Mode T-rex: gigitan & semburan api', 'Mode robot: pukulan & tendangan', 'Serangan kuat jarak dekat'],
    minus: ['Ubah mode agak lama', 'Mudah diserang saat berubah'],
    jurus: { J: 'Gigit / Pukul', K: 'Sembur Api / Tendang', L: 'Ubah Mode' },
  },
  botika: {
    nama: 'Botika', julukan: 'Robot Kilat Berpedang', warna: '#f77f00',
    plus: ['Sangat lincah', 'Pedang energi', 'Serangan sangat cepat'],
    minus: ['Damage kecil', 'HP sedikit'],
    jurus: { J: 'Tebasan Pedang', K: 'Lesatan Kilat' },
  },
};

// Tema arena untuk tiap bab (5 level per bab)
export const BAB = [
  { nama: 'Kota Nusantara', ket: 'Pasukan pendarat Zorg menyerbu kota. Lindungi Menara Perisai!', langit: ['#6fb7ff', '#d8ecff'], tanah: '#5d7a63', garis: '#7c9c82', kabut: '#bcd8f0', dekor: 'gedung', terang: 1.0 },
  { nama: 'Hutan Tropis', ket: 'Drone Zorg bersarang di hutan untuk mencuri pohon dan air sungai.', langit: ['#79c7a0', '#e4f6d9'], tanah: '#3f7a3a', garis: '#5b9a50', kabut: '#a9d8a3', dekor: 'pohon', terang: 0.95 },
  { nama: 'Kota Malam', ket: 'Listrik kota padam! Alien menyedot energi pembangkit listrik.', langit: ['#0b1340', '#3a3f8f'], tanah: '#2b3350', garis: '#4a5a8a', kabut: '#1d2550', dekor: 'gedung_malam', terang: 0.55 },
  { nama: 'Danau Beku', ket: 'Danau dan sungai berubah menjadi kristal es. Air Bumi dalam bahaya!', langit: ['#a7d3ff', '#f1f8ff'], tanah: '#dfeaf5', garis: '#b9cde0', kabut: '#e2eefa', dekor: 'salju', terang: 1.05 },
  { nama: 'Stasiun Satelit Gurun', ket: 'Bayangan misterius mencuri data satelit di tengah gurun.', langit: ['#ffb36b', '#ffe6bd'], tanah: '#d9b26f', garis: '#c79c58', kabut: '#f2d6a2', dekor: 'gurun', terang: 1.0 },
  { nama: 'Gunung Berapi', ket: 'Zorg memanaskan gunung berapi agar meletus bersamaan!', langit: ['#3a0f0f', '#a2401c'], tanah: '#3b2a26', garis: '#6b3a24', kabut: '#5a2416', dekor: 'vulkan', terang: 0.7 },
  { nama: 'Pelabuhan Biru', ket: 'Dua kapal Zorg mendarat di pantai untuk mencuri air laut.', langit: ['#4fb0ff', '#dff4ff'], tanah: '#e8d39a', garis: '#d4bb7c', kabut: '#bfe6ff', dekor: 'pantai', terang: 1.05 },
  { nama: 'Permukaan Bulan', ket: 'Saatnya menyerang balik! Pangkalan Zorg ada di Bulan.', langit: ['#02030a', '#121633'], tanah: '#8d8f99', garis: '#a3a5ae', kabut: '#0d0f20', dekor: 'bulan', terang: 0.9 },
  { nama: 'Pangkalan Mars', ket: 'Jenderal Vorax mengatur serangan dari planet merah.', langit: ['#5a1d12', '#d9774a'], tanah: '#a5482b', garis: '#bf6040', kabut: '#9e4a2c', dekor: 'mars', terang: 0.95 },
  { nama: 'Kapal Induk Zorg', ket: 'Pertempuran terakhir di atas awan Bumi!', langit: ['#14002b', '#5b1a8f'], tanah: '#2a2340', garis: '#7a3cff', kabut: '#2a0f4a', dekor: 'kapal', terang: 0.75 },
];

// Pola serangan bos: tembak, cincin, spiral, serbu, panggil, meteor, teleport, perisai, sapuan, gempa
export const BOS = [
  { level: 5, nama: 'Gorlak', julukan: 'Si Penghancur Besi', bentuk: 'kumbang', warna: 0x6b8e23, warna2: 0xc0d93a, ukuran: 2.2, hp: 1.0, cepat: 2.4,
    pola: ['serbu', 'gempa', 'panggil:prajurit', 'tembak'],
    cerita: ['Gorlak adalah pemimpin pasukan pendarat pertama. Cangkangnya sekeras baja dan ia suka mengunyah besi jembatan kota.', 'Hati-hati! Gorlak suka menyeruduk dan menghentak tanah sampai bergetar.'],
    kalah: 'Gorlak tumbang! Dari cangkangnya jatuh sebuah peta: pasukan Zorg membangun sarang di hutan tropis...' },
  { level: 10, nama: 'Ratu Zyra', julukan: 'Ratu Sarang Drone', bentuk: 'ratu', warna: 0x7b2cbf, warna2: 0xf72585, ukuran: 2.2, hp: 1.0, cepat: 2.0,
    pola: ['panggil:drone', 'tembak', 'cincin', 'panggil:drone'],
    cerita: ['Di tengah hutan, Ratu Zyra bertelur ribuan drone kecil. Setiap drone mencari pohon dan air sungai untuk dikirim ke Zorgon.', 'Ia bisa memanggil pasukan drone dan menembakkan duri beracun ke segala arah.'],
    kalah: 'Sarang Zyra runtuh dan hutan kembali tenang. Tapi malam ini... seluruh lampu kota padam!' },
  { level: 15, nama: 'Volton', julukan: 'Badai Listrik', bentuk: 'bola', warna: 0x1d4ed8, warna2: 0x7df9ff, ukuran: 2.0, hp: 1.0, cepat: 3.0,
    pola: ['spiral', 'teleport', 'cincin', 'tembak'],
    cerita: ['Volton adalah bola petir raksasa yang menyedot listrik dari pembangkit. Tanpa listrik, rumah sakit dan sekolah menjadi gelap gulita.', 'Ia bisa menghilang lalu muncul tiba-tiba sambil menembakkan pusaran petir.'],
    kalah: 'Volton meledak menjadi kembang api biru. Lampu kota menyala lagi! Tapi di utara, danau-danau mulai membeku...' },
  { level: 20, nama: 'Krakos', julukan: 'Raksasa Kristal', bentuk: 'kristal', warna: 0x5bc0eb, warna2: 0xe0fbfc, ukuran: 2.5, hp: 1.15, cepat: 1.8,
    pola: ['perisai', 'meteor', 'gempa', 'tembak', 'panggil:raksasa'],
    cerita: ['Krakos membekukan danau dan sungai menjadi kristal supaya airnya mudah diangkut ke Zorgon.', 'Tubuhnya dilindungi perisai kristal dan ia bisa menjatuhkan hujan kristal dari langit.'],
    kalah: 'Krakos hancur berkeping-keping dan es pun mencair. Lalu satelit-satelit Bumi tiba-tiba kehilangan sinyal...' },
  { level: 25, nama: 'Nyxa', julukan: 'Bayangan Senyap', bentuk: 'bayangan', warna: 0x22223b, warna2: 0xb5179e, ukuran: 2.1, hp: 1.0, cepat: 3.4,
    pola: ['teleport', 'tembak', 'panggil:bom', 'spiral', 'teleport'],
    cerita: ['Nyxa bersembunyi di antara bayangan stasiun satelit. Ia mencuri peta Bumi agar armada Zorg tahu titik lemah kita.', 'Nyxa bisa berteleportasi dan mengirim alien peledak. Jangan lengah!'],
    kalah: 'Data Bumi berhasil diselamatkan! Data itu menunjukkan Zorg sedang memanaskan gunung berapi...' },
  { level: 30, nama: 'Magmor', julukan: 'Inti Lava', bentuk: 'lava', warna: 0x3d2b24, warna2: 0xff6d00, ukuran: 2.6, hp: 1.2, cepat: 2.0,
    pola: ['meteor', 'cincin', 'gempa', 'serbu', 'meteor'],
    cerita: ['Magmor adalah golem batu panas yang menyelam ke dalam gunung berapi. Ia ingin membuat gunung-gunung meletus bersamaan.', 'Awas hujan meteor api dan gelombang panasnya!'],
    kalah: 'Magmor mendingin menjadi batu biasa. Gunung kembali tidur. Tapi di pantai, dua kapal Zorg mendarat bersamaan...' },
  { level: 35, nama: 'Zeta & Zora', julukan: 'Si Kembar Gemini', bentuk: 'kembar', warna: 0x2a9d8f, warna2: 0xe9c46a, ukuran: 1.8, hp: 0.65, cepat: 3.2, kembar: true,
    pola: ['serbu', 'tembak', 'spiral', 'gempa'],
    cerita: ['Zeta si kuat dan Zora si cepat adalah saudara kembar yang selalu bertarung bersama. Mereka ingin menguasai pelabuhan untuk mencuri air laut.', 'Kalahkan keduanya! Selama satu masih berdiri, pertarungan belum selesai.'],
    kalah: 'Si Kembar mundur sambil bergandengan tangan. Kini saatnya membawa pertempuran ke Bulan, tempat pangkalan Zorg bersembunyi!' },
  { level: 40, nama: 'Leviathor', julukan: 'Naga Angkasa', bentuk: 'naga', warna: 0x264653, warna2: 0x80ffdb, ukuran: 2.0, hp: 1.3, cepat: 3.6,
    pola: ['sapuan', 'serbu', 'cincin', 'tembak', 'sapuan'],
    cerita: ['Di permukaan Bulan, Leviathor menjaga jalan menuju pangkalan Zorg. Tubuhnya panjang seperti naga dan matanya menembakkan laser.', 'Hindari sapuan laser dan terjangannya!'],
    kalah: 'Leviathor tertidur pulas. Jalan menuju Mars terbuka. Di sana Jenderal Vorax sudah menunggu...' },
  { level: 45, nama: 'Jenderal Vorax', julukan: 'Panglima Perang Zorg', bentuk: 'jenderal', warna: 0x5f0f40, warna2: 0xffd60a, ukuran: 2.4, hp: 1.4, cepat: 2.8,
    pola: ['tembak', 'panggil:raksasa', 'meteor', 'perisai', 'serbu', 'spiral'],
    cerita: ['Jenderal Vorax adalah ahli strategi Zorg. Dari pangkalan di Mars, ia mengatur semua serangan ke Bumi.', 'Ia memakai perisai energi, memanggil raksasa Zorg, dan menurunkan hujan meteor.'],
    kalah: 'Vorax menyerah dan membocorkan letak kapal induk: tepat di atas awan Bumi! Ini pertempuran terakhir!' },
  { level: 50, nama: 'Kaisar Zorgath', julukan: 'Penguasa Armada Zorg', bentuk: 'kaisar', warna: 0x3c096c, warna2: 0xff9e00, ukuran: 2.8, hp: 1.8, cepat: 2.6,
    pola: ['tembak', 'cincin', 'panggil:prajurit', 'sapuan', 'meteor', 'teleport', 'spiral', 'gempa', 'serbu', 'perisai'],
    cerita: ['Kaisar Zorgath duduk di singgasana terbang di kapal induk. Ia menguasai semua jurus para komandannya.', 'Kalahkan Zorgath untuk menyelamatkan Bumi selamanya!'],
    kalah: 'Kaisar Zorgath kalah!' },
];

export const bosUntukLevel = (L) => BOS.find((b) => b.level === L) || null;
export const babUntukLevel = (L) => BAB[Math.min(9, Math.floor((L - 1) / 5))];
