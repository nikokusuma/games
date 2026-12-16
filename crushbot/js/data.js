// Data Crush Bot: part robot, lawan turnamen, arena, warna.
// "buka" = jumlah piala yang harus dimenangkan dulu supaya part bisa dibeli di toko.

export const VERSI = '1.1.0';

export const SERI = ['Klasik', 'Mobil', 'Mesin Berat', 'Elemen Alam', 'Pesawat & Kapal'];

export const KATEGORI = [
  { id: 'bodi', nama: 'Bodi', ikon: '🛡️' },
  { id: 'senjata', nama: 'Senjata', ikon: '⚔️' },
  { id: 'motor', nama: 'Motor', ikon: '⚙️' },
  { id: 'ban', nama: 'Ban', ikon: '🛞' },
  { id: 'baterai', nama: 'Baterai', ikon: '🔋' },
];

export const PART = {
  bodi: {
    kumbang: { seri: 'Klasik', nama: 'Kumbang', harga: 0, buka: 0, hp: 100, berat: 10, pertahanan: 10, belok: 1.0, kec: 1.0, desk: 'Seimbang: tidak terlalu berat, tidak terlalu ringan. Cocok untuk pemula.' },
    sriti: { seri: 'Klasik', nama: 'Sriti', harga: 300, buka: 0, hp: 80, berat: 7, pertahanan: 6, belok: 1.25, kec: 1.05, desk: 'Baji rendah yang ringan. Paling lincah berbelok, tetapi mudah terdorong.' },
    petir: { seri: 'Klasik', nama: 'Petir', harga: 700, buka: 1, hp: 88, berat: 8.5, pertahanan: 8, belok: 1.1, kec: 1.12, desk: 'Bodi balap dengan sayap belakang. Paling cepat di lintasan lurus.' },
    banteng: { seri: 'Klasik', nama: 'Banteng', harga: 1200, buka: 2, hp: 130, berat: 14, pertahanan: 13, belok: .85, kec: .93, desk: 'Kotak tebal dan berat. Sulit didorong keluar arena.' },
    kura: { seri: 'Klasik', nama: 'Kura', harga: 1800, buka: 3, hp: 125, berat: 13, pertahanan: 19, belok: .9, kec: .9, desk: 'Tempurung kubah paling kuat. Serangan lawan terasa kecil.' },
    // seri Mobil
    jip: { seri: 'Mobil', nama: 'Jip', harga: 500, buka: 0, hp: 105, berat: 11, pertahanan: 11, belok: 1.0, kec: 1.0, desk: 'Mobil off-road dengan palang guling. Kokoh dan serba bisa. Cocok dengan Gada Rantai.' },
    pikap: { seri: 'Mobil', nama: 'Pikap', harga: 900, buka: 1, hp: 115, berat: 12.5, pertahanan: 12, belok: .92, kec: .97, desk: 'Truk kecil berbak terbuka. Berat dan tahan banting. Cocok dengan Meriam.' },
    sedan: { seri: 'Mobil', nama: 'Sedan Sport', harga: 1100, buka: 2, hp: 95, berat: 9.5, pertahanan: 10, belok: 1.05, kec: 1.07, desk: 'Sedan cepat dengan garis balap. Lincah di tikungan. Cocok dengan Pisau Samping.' },
    formula: { seri: 'Mobil', nama: 'Formula', harga: 1500, buka: 3, hp: 82, berat: 7.5, pertahanan: 7, belok: 1.15, kec: 1.18, desk: 'Mobil balap roda terbuka. Sangat cepat tetapi ringan. Cocok dengan Tombak.' },
    // seri Mesin Berat
    buldoser: { seri: 'Mesin Berat', nama: 'Buldoser', harga: 2000, buka: 3, hp: 140, berat: 16, pertahanan: 15, belok: .78, kec: .86, desk: 'Tapak rantai dan kabin berpalang. Hampir mustahil didorong.' },
    ekskavator: { seri: 'Mesin Berat', nama: 'Ekskavator', harga: 2300, buka: 4, hp: 135, berat: 15, pertahanan: 14, belok: .82, kec: .87, desk: 'Kabinnya bisa berputar dan lengan sekopnya terangkat saat menang.' },
    lokomotif: { seri: 'Mesin Berat', nama: 'Lokomotif', harga: 2600, buka: 4, hp: 125, berat: 15.5, pertahanan: 13, belok: .76, kec: 1.02, desk: 'Kereta uap berat yang tetap melaju kencang. Cerobongnya berasap.' },
    truktambang: { seri: 'Mesin Berat', nama: 'Truk Tambang', harga: 3200, buka: 5, hp: 150, berat: 17, pertahanan: 16, belok: .72, kec: .83, desk: 'Bodi paling berat dan paling tahan. Baknya terjungkit saat menang.' },
    // seri Elemen Alam
    api: { seri: 'Elemen Alam', nama: 'Api', harga: 1300, buka: 2, hp: 90, berat: 9, pertahanan: 9, belok: 1.1, kec: 1.12, desk: 'Tempurung berjambul api yang meliuk-liuk. Cepat dan galak.' },
    es: { seri: 'Elemen Alam', nama: 'Es', harga: 1600, buka: 3, hp: 100, berat: 10, pertahanan: 15, belok: 1.0, kec: 1.0, desk: 'Tempurung beku berpaku es. Pertahanan tinggi untuk bodi sedang.' },
    angin: { seri: 'Elemen Alam', nama: 'Angin', harga: 2400, buka: 4, hp: 78, berat: 7, pertahanan: 6, belok: 1.38, kec: 1.15, desk: 'Turbin di punggungnya berputar. Bodi paling lincah di game.' },
    batu: { seri: 'Elemen Alam', nama: 'Batu', harga: 2800, buka: 4, hp: 145, berat: 16.5, pertahanan: 20, belok: .75, kec: .8, desk: 'Gumpalan batu raksasa. Pertahanan tertinggi, tetapi lambat.' },
    // seri Pesawat & Kapal
    hovercraft: { seri: 'Pesawat & Kapal', nama: 'Hovercraft', harga: 1800, buka: 3, hp: 92, berat: 8, pertahanan: 8, belok: 1.4, kec: 1.08, desk: 'Rok udara tebal dan kipas besar di belakang. Berbelok sangat tajam.' },
    kapalselam: { seri: 'Pesawat & Kapal', nama: 'Kapal Selam', harga: 2100, buka: 3, hp: 120, berat: 13, pertahanan: 15, belok: .9, kec: .93, desk: 'Lambung tebal, periskop berputar, dan baling-baling di belakang.' },
    jet: { seri: 'Pesawat & Kapal', nama: 'Jet', harga: 2600, buka: 4, hp: 85, berat: 8, pertahanan: 8, belok: 1.15, kec: 1.2, desk: 'Bersayap dan bersirip ekor. Melesat sangat cepat.' },
    roket: { seri: 'Pesawat & Kapal', nama: 'Roket', harga: 3400, buka: 5, hp: 88, berat: 8.5, pertahanan: 8, belok: 1.05, kec: 1.27, desk: 'Bodi tercepat. Nosel belakangnya menyala.' },
  },
  senjata: {
    pendorong: { nama: 'Pendorong', harga: 0, buka: 0, serangan: 8, dorong: 1.6, berat: 2, jangkau: .36, jeda: 1.3, aksi: 'Pukulan Piston', jurus: 'Dorongan Badai', desk: 'Pelat piston. Serang = dorongan kuat yang melempar lawan ke belakang.' },
    baji: { nama: 'Baji', harga: 400, buka: 0, serangan: 6, dorong: 1.15, berat: 1.5, jangkau: .4, jeda: 1.7, aksi: 'Lempar Baji', jurus: 'Baji Langit', desk: 'Pelat miring sampai ke lantai. Serang = mencungkil lawan sampai terlempar dan tidak bisa bergerak sebentar.' },
    capit: { nama: 'Capit', harga: 800, buka: 1, serangan: 7, dorong: 1.0, berat: 1.5, jangkau: .34, jeda: 2.2, aksi: 'Cengkeram', jurus: 'Capit Raksasa', desk: 'Dua lengan capit. Serang = mencengkeram lawan lalu menyeretnya.' },
    gergaji: { nama: 'Gergaji', harga: 1100, buka: 2, serangan: 12, dorong: .8, berat: 2, jangkau: .34, jeda: 2.0, aksi: 'Putaran Kilat', jurus: 'Badai Gergaji', desk: 'Cakram bergerigi yang terus berputar. Menyentuh lawan saja sudah mengurangi ketahanan lawan.' },
    palu: { nama: 'Palu', harga: 1500, buka: 3, serangan: 16, dorong: .9, berat: 2.5, jangkau: .45, jeda: 2.4, aksi: 'Hantaman', jurus: 'Palu Gempa', desk: 'Palu besar. Serang = hantaman paling sakit, lawan pusing sebentar.' },
    bor: { nama: 'Bor', harga: 2000, buka: 4, serangan: 11, dorong: 1.0, berat: 2, jangkau: .42, jeda: 1.8, aksi: 'Tusukan Bor', jurus: 'Bor Kilat', desk: 'Bor tajam. Serang = tusukan yang menembus pertahanan lawan.' },
    tombak: { nama: 'Tombak', harga: 900, buka: 1, serangan: 10, dorong: 1.1, berat: 1.8, jangkau: .66, jeda: 1.5, aksi: 'Tusukan Tombak', jurus: 'Tombak Kilat', desk: 'Batang panjang. Serang = tusukan cepat yang mencapai lawan dari jarak paling jauh.' },
    rantai: { nama: 'Gada Rantai', harga: 1400, buka: 2, serangan: 13, dorong: 1.25, berat: 2.6, jangkau: .5, jeda: 2.2, aksi: 'Ayunan Gada', jurus: 'Badai Gada', desk: 'Bola berduri pada rantai. Serang = ayunan lebar yang mengenai lawan di depan, kiri, atau kanan.' },
    pisau: { nama: 'Pisau Samping', harga: 1700, buka: 3, serangan: 9, dorong: 1.0, berat: 1.6, jangkau: .42, jeda: 2.3, aksi: 'Putaran Pisau', jurus: 'Topan Pisau', desk: 'Dua bilah terbentang ke samping. Menggores lawan yang lewat di sisimu. Serang = robot berputar seperti gasing.' },
    meriam: { nama: 'Meriam', harga: 2400, buka: 4, serangan: 10, dorong: 1.0, berat: 2.2, jangkau: 6, jeda: 2.0, aksi: 'Tembakan Meriam', jurus: 'Hujan Peluru', desk: 'Menembakkan bola baja dari jauh. Bidik dulu, lalu tembak! Jurus = tiga peluru sekaligus.' },
  },
  motor: {
    standar: { nama: 'Motor Standar', harga: 0, buka: 0, kec: 3.2, tenaga: 1.0, lampu: '#7ff6ff', desk: 'Motor bawaan.' },
    lincah: { nama: 'Motor Lincah', harga: 350, buka: 0, kec: 3.6, tenaga: 1.05, lampu: '#8dff7a', desk: 'Sedikit lebih cepat.' },
    torsi: { nama: 'Motor Torsi', harga: 650, buka: 1, kec: 3.15, tenaga: 1.45, lampu: '#ffd36a', desk: 'Tenaga dorong besar, kecepatan biasa.' },
    turbo: { nama: 'Motor Turbo', harga: 1300, buka: 2, kec: 4.0, tenaga: 1.25, lampu: '#ff8f5a', desk: 'Cepat dan bertenaga.' },
    badai: { nama: 'Motor Badai', harga: 2200, buka: 4, kec: 4.4, tenaga: 1.45, lampu: '#ff5ad8', desk: 'Sangat cepat dan kuat.' },
    halilintar: { nama: 'Motor Halilintar', harga: 3500, buka: 5, kec: 4.8, tenaga: 1.6, lampu: '#ffffff', desk: 'Motor terbaik untuk juara.' },
  },
  ban: {
    standar: { nama: 'Ban Standar', harga: 0, buka: 0, grip: 1.0, kec: 1.0, stabil: 1.0, velg: '#e8ecf0', desk: 'Ban bawaan.' },
    slick: { nama: 'Ban Slick', harga: 300, buka: 0, grip: .85, kec: 1.08, stabil: 1.0, velg: '#ffd23a', desk: 'Licin tetapi cepat.' },
    lengket: { nama: 'Ban Lengket', harga: 500, buka: 1, grip: 1.3, kec: .97, stabil: .95, velg: '#ff5a4e', desk: 'Mencengkeram lantai, belok tajam.' },
    offroad: { nama: 'Ban Off-road', harga: 800, buka: 2, grip: 1.15, kec: 1.0, stabil: .82, velg: '#5ad06a', desk: 'Tahan dorongan dan lantai licin.' },
    paku: { nama: 'Ban Paku', harga: 1600, buka: 4, grip: 1.5, kec: .95, stabil: .75, velg: '#4ea5ff', desk: 'Paling sulit didorong.' },
  },
  baterai: {
    standar: { nama: 'Baterai Standar', harga: 0, buka: 0, turbo: 2.5, isi: .25, jurus: 1.0, desk: 'Turbo 2,5 detik.' },
    besar: { nama: 'Baterai Besar', harga: 400, buka: 0, turbo: 3.5, isi: .3, jurus: 1.0, desk: 'Turbo lebih lama.' },
    litium: { nama: 'Baterai Litium', harga: 900, buka: 2, turbo: 3.0, isi: .45, jurus: 1.15, desk: 'Cepat terisi, jurus lebih cepat penuh.' },
    fusi: { nama: 'Baterai Fusi', harga: 2000, buka: 4, turbo: 4.5, isi: .5, jurus: 1.3, desk: 'Turbo paling lama, jurus paling cepat penuh.' },
  },
};

export const WARNA = ['#d8342c', '#ff7a1a', '#f2c230', '#5cc93f', '#1fae8c', '#2e9be6', '#3b5bdb', '#8a4fd8', '#e0459b', '#f2f2ee', '#6c757d', '#24262c'];

/** Statistik akhir robot dari spesifikasi part (+ bonus pit stop). */
export function hitungStat(spek, bonus = {}) {
  const b = PART.bodi[spek.bodi] || PART.bodi.kumbang, s = PART.senjata[spek.senjata] || PART.senjata.pendorong;
  const m = PART.motor[spek.motor] || PART.motor.standar, n = PART.ban[spek.ban] || PART.ban.standar, t = PART.baterai[spek.baterai] || PART.baterai.standar;
  const kuat = spek.kuat || 1; // khusus bos
  return {
    hp: Math.round(b.hp * kuat), berat: b.berat + s.berat, pertahanan: b.pertahanan * (1 + (bonus.pertahanan || 0)) * (kuat > 1 ? 1.25 : 1),
    serangan: s.serangan * (1 + (bonus.serangan || 0)) * (kuat > 1 ? 1.1 : 1), dorong: s.dorong, jangkau: s.jangkau, jeda: s.jeda,
    kec: m.kec * n.kec * b.kec, tenaga: m.tenaga, grip: n.grip, stabil: n.stabil, belok: b.belok,
    turbo: t.turbo, isi: t.isi, jurusLaju: t.jurus, senjata: spek.senjata, bodi: spek.bodi,
  };
}

/** Angka 0..100 untuk batang statistik di garasi. */
export function nilaiBatang(st) {
  const f = (v, a, b) => Math.max(4, Math.min(100, Math.round((v - a) / (b - a) * 100)));
  return [
    ['Ketahanan', f(st.hp, 60, 140)], ['Serangan', f(st.serangan, 4, 18)], ['Pertahanan', f(st.pertahanan, 4, 20)],
    ['Kecepatan', f(st.kec, 2.6, 5.2)], ['Tenaga', f(st.tenaga * 60 / st.berat, 3, 8)], ['Berat', f(st.berat, 7, 17)],
    ['Cengkeram', f(st.grip / st.stabil, .7, 2.0)], ['Turbo', f(st.turbo * (1 + st.isi), 2.5, 7.5)],
  ];
}

// ---------------------------------------------------------------- arena
// celah: sudut tengah (derajat, 0 = kanan layar, berlawanan jarum jam) - robot yang terdorong lewat celah jatuh (Ring Out)
export const ARENA = [
  { nama: 'Kubah Pemula', r: 6, celah: [0, 180], lebar: 34, minyak: [], putar: 0, paku: [], lantai: '#3b6fb6', garis: '#9fd0ff' },
  { nama: 'Kubah Perunggu', r: 6, celah: [0, 180], lebar: 34, minyak: [[-2.6, 2.4, 1.0], [2.6, -2.4, 1.0]], putar: 0, paku: [], lantai: '#8a5a32', garis: '#ffcf9a' },
  { nama: 'Kubah Perak', r: 6, celah: [30, 150, 270], lebar: 32, minyak: [], putar: 1.7, paku: [], lantai: '#5d6977', garis: '#e3edf7' },
  { nama: 'Kubah Emas', r: 6, celah: [0, 180], lebar: 32, minyak: [[0, 3.2, 1.0], [0, -3.2, 1.0]], putar: 0, paku: [[60, 120], [240, 300]], lantai: '#9a7a1e', garis: '#fff0a8' },
  { nama: 'Kubah Platinum', r: 6, celah: [45, 135, 225, 315], lebar: 28, minyak: [], putar: 1.8, paku: [[80, 100], [260, 280]], lantai: '#4b5a6b', garis: '#b9fff4' },
  { nama: 'Kubah Juara', r: 6.4, celah: [0, 90, 180, 270], lebar: 28, minyak: [[-3, -3, .9], [3, 3, .9]], putar: 1.6, paku: [[30, 60], [120, 150], [210, 240], [300, 330]], lantai: '#5a2a6e', garis: '#ffd0ff' },
];

// ---------------------------------------------------------------- turnamen
// gaya AI: 'serbu' (langsung menyerang), 'dorong' (mendorong ke celah), 'licin' (memutar ke samping), 'bertahan'
const L = (nama, bot, spek, warna, kemampuan, gaya, sapa, kalah, menang) => ({ nama, bot, spek, warna, kemampuan, gaya, sapa, kalah, menang });
const sp = (bodi, senjata, motor = 'standar', ban = 'standar', baterai = 'standar', kuat) => ({ bodi, senjata, motor, ban, baterai, ...(kuat ? { kuat } : {}) });

export const PIALA = [
  {
    nama: 'Piala Pemula', ikon: '🥉', arena: 0, hadiah: 200,
    cerita: 'Liga Crush Bot dimulai! Di sekolahmu ada arena kecil tempat para perakit robot pemula berlatih. Kalahkan tiga teman, lalu tantang Kak Tegar.',
    lawan: [
      L('Dimas', 'Si Kotak', sp('kumbang', 'pendorong'), ['#6c757d', '#f2c230'], .12, 'serbu', 'Halo! Robotku baru selesai dirakit tadi pagi. Ayo coba!', 'Wah, robotmu hebat! Aku harus belajar lagi.', 'Hore, aku menang! Ayo coba lagi.'),
      L('Rara', 'Kilat Mungil', sp('sriti', 'baji'), ['#e0459b', '#f2f2ee'], .2, 'licin', 'Sriti-ku kecil tapi lincah. Hati-hati dengan bajiku!', 'Kamu bisa menghindari bajiku. Keren!', 'Terbang ke luar arena deh!'),
      L('Bayu', 'Banteng Kecil', sp('kumbang', 'pendorong', 'torsi'), ['#ff7a1a', '#24262c'], .28, 'dorong', 'Motorku bertenaga. Aku akan mendorongmu ke luar!', 'Dorongan balikmu kuat juga!', 'Dorong, dorong, keluar!'),
      L('Kak Tegar', 'Tegar Perkasa', sp('banteng', 'pendorong', 'lincah', 'standar', 'besar'), ['#3b5bdb', '#f2f2ee'], .38, 'dorong', 'Aku juara kelas pemula. Tunjukkan robot terbaikmu!', 'Kamu pantas mendapat Piala Pemula. Selamat!', 'Masih perlu latihan. Rakit lagi robotmu!'),
    ],
  },
  {
    nama: 'Piala Perunggu', ikon: '🏅', arena: 1, hadiah: 350,
    cerita: 'Arena Perunggu punya genangan oli yang licin. Robot yang masuk oli sulit berbelok, jadi pandai-pandailah memancing lawan ke sana.',
    lawan: [
      L('Sinta', 'Capit Merah', sp('petir', 'capit'), ['#d8342c', '#24262c'], .36, 'serbu', 'Capitku akan menjepitmu!', 'Kamu lolos dari capitku!', 'Tertangkap!'),
      L('Joko', 'Badak Baja', sp('pikap', 'baji'), ['#6c757d', '#5cc93f'], .42, 'dorong', 'Badak Baja tidak bisa digeser!', 'Ternyata badakku bisa terbalik juga.', 'Badak menang!'),
      L('Lala', 'Peri Hover', sp('hovercraft', 'pendorong', 'lincah', 'slick'), ['#8a4fd8', '#f2c230'], .46, 'licin', 'Kecepatan adalah segalanya!', 'Kamu lebih cepat dariku!', 'Zap! Terlalu cepat untukmu.'),
      L('Kak Wulan', 'Ratu Capit', sp('kura', 'capit', 'torsi', 'lengket'), ['#1fae8c', '#f2f2ee'], .52, 'bertahan', 'Tempurung Kura-ku sangat kuat. Coba tembus kalau bisa!', 'Selamat, Piala Perunggu jadi milikmu!', 'Pertahanan terbaik adalah tempurung!'),
    ],
  },
  {
    nama: 'Piala Perak', ikon: '🥈', arena: 2, hadiah: 500,
    cerita: 'Di tengah Kubah Perak ada lantai putar. Robot yang berdiri di atasnya ikut berputar. Gunakan untuk berputar ke belakang lawan!',
    lawan: [
      L('Andra', 'Gergaji Hijau', sp('sriti', 'gergaji', 'lincah'), ['#5cc93f', '#24262c'], .52, 'licin', 'Dengar suara gergajiku? Ngiiing!', 'Gergajiku tumpul hari ini.', 'Terpotong!'),
      L('Putu', 'Tameng Jip', sp('jip', 'rantai', 'torsi'), ['#6c757d', '#ff7a1a'], .55, 'bertahan', 'Aku sabar menunggu kamu salah langkah.', 'Kesabaranmu lebih besar!', 'Sabar membawa kemenangan.'),
      L('Fajar', 'Sedan Badai', sp('sedan', 'tombak', 'turbo'), ['#2e9be6', '#f2f2ee'], .6, 'serbu', 'Tombakku menjangkau dari jauh!', 'Tombakku meleset terus. Kamu hebat!', 'Tusukan jitu!'),
      L('Kak Bima', 'Raja Gergaji', sp('banteng', 'gergaji', 'turbo', 'offroad'), ['#24262c', '#ff7a1a'], .64, 'dorong', 'Gergaji di bodi berat. Kombinasi terkuat!', 'Piala Perak untukmu. Hebat sekali!', 'Raja tetap raja!'),
    ],
  },
  {
    nama: 'Piala Emas', ikon: '🥇', arena: 3, hadiah: 700,
    cerita: 'Dinding Kubah Emas dipasangi paku di beberapa bagian. Robot yang menabrak paku akan kehilangan ketahanan.',
    lawan: [
      L('Mei', 'Api Kencana', sp('api', 'palu', 'turbo', 'lengket'), ['#f2c230', '#d8342c'], .64, 'serbu', 'Palu ini berat, tapi aku kuat!', 'Palumu… eh, robotmu lebih kuat!', 'Dong! Kena palu!'),
      L('Rangga', 'Formula Kilat', sp('formula', 'tombak', 'turbo', 'slick', 'litium'), ['#2e9be6', '#e0459b'], .68, 'licin', 'Kamu tidak akan bisa mengejarku!', 'Akhirnya ada yang bisa menangkapku.', 'Kejar aku kalau bisa!'),
      L('Nadia', 'Selam Dalam', sp('kapalselam', 'capit', 'turbo', 'offroad'), ['#8a4fd8', '#5cc93f'], .7, 'bertahan', 'Masuk ke capitku, lalu ke paku!', 'Strategimu lebih cerdas!', 'Paku menunggumu!'),
      L('Kak Satria', 'Buldoser Halilintar', sp('buldoser', 'palu', 'badai', 'offroad', 'litium'), ['#d8342c', '#f2c230'], .74, 'dorong', 'Juara Emas tidak takut siapa pun!', 'Piala Emas! Kamu calon juara besar.', 'Halilintar menyambar!'),
    ],
  },
  {
    nama: 'Piala Platinum', ikon: '💎', arena: 4, hadiah: 900,
    cerita: 'Kubah Platinum punya empat celah. Satu dorongan salah dan robotmu jatuh. Hanya perakit terbaik yang sampai sejauh ini.',
    lawan: [
      L('Yosef', 'Jet Perak', sp('jet', 'meriam', 'badai', 'lengket'), ['#f2f2ee', '#3b5bdb'], .74, 'serbu', 'Meriamku bisa menembak dari ujung arena!', 'Tembakanku meleset semua!', 'Tepat sasaran!'),
      L('Ayu', 'Pisau Beku', sp('es', 'pisau', 'badai', 'offroad', 'litium'), ['#1fae8c', '#e0459b'], .77, 'bertahan', 'Dingin di luar, tajam di samping.', 'Kamu menemukan celah pertahananku!', 'Es dan pisau, tak terkalahkan!'),
      L('Kevin', 'Sekop Baja', sp('ekskavator', 'rantai', 'badai', 'paku', 'litium'), ['#24262c', '#5cc93f'], .8, 'dorong', 'Ban pakuku tidak bisa digeser!', 'Ban paku pun kalah. Hebat!', 'Tidak bergeser sedikit pun!'),
      L('Kak Laras', 'Bayangan Angin', sp('angin', 'bor', 'halilintar', 'lengket', 'fusi'), ['#24262c', '#8a4fd8'], .83, 'licin', 'Kamu bahkan tidak akan melihatku datang.', 'Piala Platinum milikmu. Luar biasa!', 'Terlalu cepat, kan?'),
    ],
  },
  {
    nama: 'Piala Juara Nusantara', ikon: '🏆', arena: 5, hadiah: 1500,
    cerita: 'Final! Para juara dari seluruh Nusantara berkumpul. Di akhir menunggu Profesor Gear dengan robot raksasanya, Raja Baja.',
    lawan: [
      L('Bintang', 'Roket Biru', sp('roket', 'meriam', 'halilintar', 'lengket', 'fusi'), ['#2e9be6', '#f2c230'], .85, 'licin', 'Roketku melesat ke angkasa!', 'Roketku mendarat darurat. Kamu hebat!', 'Meluncur ke kemenangan!'),
      L('Naga', 'Naga Besi', sp('lokomotif', 'gergaji', 'halilintar', 'paku', 'fusi'), ['#5cc93f', '#d8342c'], .87, 'dorong', 'Naga Besi siap mengamuk!', 'Naga Besi kalah… kamu hebat!', 'Raaawr!'),
      L('Komodo', 'Komodo Batu', sp('batu', 'bor', 'halilintar', 'offroad', 'fusi'), ['#6c757d', '#5cc93f'], .9, 'bertahan', 'Komodo sabar menunggu mangsanya.', 'Komodo mengaku kalah.', 'Mangsa tertangkap!'),
      L('Profesor Gear', 'Raja Baja', sp('truktambang', 'palu', 'halilintar', 'paku', 'fusi', 1.5), ['#f2c230', '#24262c'], .95, 'dorong', 'Aku yang merancang Liga Crush Bot. Raja Baja adalah robot terkuat yang pernah kubuat. Siap?', 'Luar biasa! Kamu Juara Nusantara Crush Bot! Robotmu dan kecerdasanmu tak tertandingi.', 'Raja Baja tetap tak terkalahkan… untuk sekarang.'),
    ],
  },
];

export const JUMLAH_LAGA = PIALA.reduce((a, p) => a + p.lawan.length, 0);

/** Laga ke-i (0..23) -> {piala, idx, lawan} */
export function laga(i) {
  let n = i;
  for (let p = 0; p < PIALA.length; p++) {
    if (n < PIALA[p].lawan.length) return { piala: p, idx: n, lawan: PIALA[p].lawan[n], bos: n === PIALA[p].lawan.length - 1 };
    n -= PIALA[p].lawan.length;
  }
  return null;
}
export const lagaAwal = (p) => PIALA.slice(0, p).reduce((a, x) => a + x.lawan.length, 0);
/** Tingkat soal 1..50 untuk laga ke-i. */
export const levelSoal = (i) => Math.min(50, 1 + Math.round(i * 49 / (JUMLAH_LAGA - 1)));
export const hadiahMenang = (p) => 60 + 40 * p;
export const hadiahKalah = (p) => 15 + 5 * p;
