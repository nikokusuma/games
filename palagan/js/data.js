// Palagan Nusantara: isi dunia (elemen, medan, monster, kelas, kerajaan, ksatria, wilayah, pusaka, ekspedisi).
// Semua angka keseimbangan ada di berkas ini.
(() => {
const D = window.D = {};
D.VERSI = '1.0.0';

/* ---------- Elemen ---------- */
D.elemen = {
  api:   { nama: 'Api',   warna: '#d2492a', kuat: 'angin', sebab: 'Api melahap Angin' },
  angin: { nama: 'Angin', warna: '#7a9a3c', kuat: 'bumi',  sebab: 'Angin mengikis Bumi' },
  bumi:  { nama: 'Bumi',  warna: '#9a6a35', kuat: 'air',   sebab: 'Bumi membendung Air' },
  air:   { nama: 'Air',   warna: '#2f86a8', kuat: 'api',   sebab: 'Air memadamkan Api' },
  surya: { nama: 'Surya', warna: '#d9a21f', kuat: 'kala',  sebab: 'Surya menerangi Kala' },
  kala:  { nama: 'Kala',  warna: '#7d3565', kuat: 'surya', sebab: 'Kala menelan Surya' },
};
D.kaliElemen = (a, b) => D.elemen[a].kuat === b ? 1.3 : (D.elemen[b].kuat === a ? 0.8 : 1);

/* ---------- Medan ---------- */
// biaya = poin gerak; luka = pengali luka yang diterima
D.medan = {
  dataran: { nama: 'Dataran', biaya: 1, luka: 1,    ket: 'Tanpa pengaruh.' },
  hutan:   { nama: 'Hutan',   biaya: 2, luka: 0.8,  ket: 'Luka berkurang 20%. Gerak 2 poin.' },
  gunung:  { nama: 'Gunung',  biaya: 3, luka: 0.7,  ket: 'Luka berkurang 30%. Gerak 3 poin.' },
  rawa:    { nama: 'Rawa',    biaya: 3, luka: 1.15, ket: 'Luka bertambah 15%. Gerak 3 poin. Makhluk air bebas bergerak dan terlindung 20%.' },
  candi:   { nama: 'Candi',   biaya: 1, luka: 0.7,  ket: 'Luka berkurang 30%. Pulih 10% HP tiap awal giliran.' },
};

/* ---------- Aji (jurus) ----------
 jenis: serang | area (sasaran + petak sekitarnya) | keliling (semua musuh di samping) | sembuh | sembuhKel | semangat | perisai | gentar
 r = jangkauan, k = kekuatan, jeda = giliran tunggu                                                                    */
D.aji = {
  semburan: { nama: 'Semburan Naga', jenis: 'area', r: 2, k: 1.05, jeda: 3, ket: 'Menyembur satu petak dan musuh di sekitarnya.' },
  bolaapi:  { nama: 'Bola Api', jenis: 'serang', r: 3, k: 1.5, jeda: 3, ket: 'Lemparan api jarak jauh.' },
  nyanyian: { nama: 'Nyanyian Laut', jenis: 'sembuh', r: 2, k: 0.38, jeda: 3, ket: 'Memulihkan satu kawan.' },
  cengkeram:{ nama: 'Cengkeraman', jenis: 'serang', r: 1, k: 1.3, jeda: 3, kunci: 1, ket: 'Menggigit dan mengunci gerak musuh 1 giliran.' },
  sambaran: { nama: 'Sambaran Langit', jenis: 'serang', r: 1, k: 1.65, jeda: 3, ket: 'Menukik tajam dari angkasa.' },
  auman:    { nama: 'Auman Rimba', jenis: 'gentar', r: 0, k: 0.3, jeda: 4, ket: 'Semua musuh di samping kehilangan 30% serangan selama 2 giliran.' },
  tameng:   { nama: 'Tameng Batu', jenis: 'perisai', r: 0, k: 0.35, jeda: 4, ket: 'Diri dan kawan di samping menerima luka 35% lebih sedikit selama 2 giliran.' },
  bisa:     { nama: 'Liur Bisa', jenis: 'serang', r: 1, k: 1.05, jeda: 3, racun: 3, ket: 'Meracuni musuh 3 giliran.' },
  ambara:   { nama: 'Cahaya Ambara', jenis: 'area', r: 2, k: 0.95, jeda: 3, ket: 'Kilau surya menyambar satu petak dan sekitarnya.' },
  tari:     { nama: 'Tari Cahaya', jenis: 'semangat', r: 1, k: 0.25, jeda: 4, ket: 'Diri dan kawan di samping mendapat serangan +25% selama 2 giliran.' },
  copet:    { nama: 'Copet Tenaga', jenis: 'serang', r: 1, k: 0.95, jeda: 3, curi: 0.3, ket: 'Mencuri 30% serangan musuh selama 2 giliran.' },
  hantam:   { nama: 'Hantam Bumi', jenis: 'keliling', r: 0, k: 1.1, jeda: 3, ket: 'Memukul semua musuh di samping.' },
  // ksatria
  tebasan:  { nama: 'Tebasan Wesi', jenis: 'serang', r: 1, k: 1.6, jeda: 3, ket: 'Tebasan berat ke satu musuh.' },
  seribu:   { nama: 'Tebas Seribu', jenis: 'keliling', r: 0, k: 1.35, jeda: 3, ket: 'Menebas semua musuh di samping.' },
  benteng:  { nama: 'Benteng Hidup', jenis: 'perisai', r: 0, k: 0.45, jeda: 4, ket: 'Diri dan kawan di samping menerima luka 45% lebih sedikit selama 2 giliran.' },
  hujan:    { nama: 'Hujan Panah', jenis: 'area', r: 3, k: 0.9, jeda: 3, ket: 'Panah menghujani satu petak dan sekitarnya.' },
  tembus:   { nama: 'Panah Tembus', jenis: 'serang', r: 4, k: 1.5, jeda: 3, ket: 'Satu bidikan jauh yang menembus zirah.' },
  panahbisa:{ nama: 'Panah Bisa', jenis: 'serang', r: 3, k: 1.25, jeda: 3, racun: 3, ket: 'Bidikan beracun 3 giliran.' },
  mantra:   { nama: 'Mantra Purba', jenis: 'serang', r: 3, k: 1.55, jeda: 3, ket: 'Ledakan mantra ke satu musuh.' },
  badai:    { nama: 'Badai Mantra', jenis: 'area', r: 3, k: 1.15, jeda: 3, ket: 'Badai mantra di satu petak dan sekitarnya.' },
  airsuci:  { nama: 'Air Suci', jenis: 'sembuh', r: 3, k: 0.45, jeda: 3, bersih: 1, ket: 'Memulihkan kawan dan menghapus pengaruh buruk.' },
  terjang:  { nama: 'Terjangan', jenis: 'serang', r: 1, k: 1.65, jeda: 3, ket: 'Menerjang satu musuh dengan kuda.' },
  kilat:    { nama: 'Serbuan Kilat', jenis: 'serang', r: 1, k: 2, jeda: 3, ket: 'Serbuan secepat kilat.' },
  gajah:    { nama: 'Derap Gajah', jenis: 'keliling', r: 0, k: 1.15, jeda: 3, kunci: 1, ket: 'Menggetarkan semua musuh di samping dan mengunci geraknya.' },
  // Aji pemimpin
  payung:   { nama: 'Payung Agung', jenis: 'semangat', r: 2, k: 0.3, jeda: 4, ket: 'Semua kawan dalam 2 petak mendapat serangan +30% selama 2 giliran.' },
  gelombang:{ nama: 'Gelombang Musi', jenis: 'area', r: 3, k: 1.28, jeda: 3, ket: 'Ombak menghantam satu petak dan sekitarnya.' },
  akar:     { nama: 'Akar Purba', jenis: 'area', r: 3, k: 0.95, jeda: 3, kunci: 1, ket: 'Akar melilit satu petak dan sekitarnya, mengunci gerak.' },
  tombak:   { nama: 'Tombak Badai', jenis: 'serang', r: 2, k: 1.8, jeda: 3, ket: 'Tombak angin yang meluncur dua petak.' },
  matubu:   { nama: 'Cahaya Matubu', jenis: 'sembuhKel', r: 2, k: 0.3, jeda: 4, ket: 'Memulihkan semua kawan dalam 2 petak.' },
  gerhana:  { nama: 'Gerhana Palung', jenis: 'area', r: 3, k: 1.25, jeda: 3, ket: 'Gelap menelan satu petak dan sekitarnya.' },
};

/* ---------- Monster: 12 jenis, tiap jenis punya 2 pilihan Naik Rupa di Lv 5 ---------- */
const M = (o) => o;
D.LV_RUPA = 5;
D.monster = {
  naga: M({ nama: 'Naga Muda', el: 'api', hp: 138, atk: 38, def: 21, gerak: 3, jarak: 2, beban: 70, aji: 'semburan', cerita: 'Penjaga gua kawah yang tidurnya terusik retakan Palung.',
    rupa: [{ nama: 'Naga Geni', el: 'api', atk: 1.24, hp: 1.12, def: 1.05 }, { nama: 'Naga Samudra', el: 'air', atk: 1.1, hp: 1.24, def: 1.15, renang: 1 }] }),
  banaspati: M({ nama: 'Banaspati', el: 'api', hp: 72, atk: 30, def: 10, gerak: 3, jarak: 2, beban: 30, terbang: 1, aji: 'bolaapi', cerita: 'Bola api penunggu malam. Kecil, melayang, dan sulit dipadamkan.',
    rupa: [{ nama: 'Banaspati Raja', el: 'api', atk: 1.26, hp: 1.12, def: 1.05 }, { nama: 'Banaspati Biru', el: 'kala', atk: 1.14, hp: 1.22, def: 1.2 }] }),
  duyung: M({ nama: 'Duyung', el: 'air', hp: 88, atk: 30, def: 14, gerak: 3, jarak: 2, beban: 35, renang: 1, aji: 'nyanyian', cerita: 'Suaranya menenangkan ombak dan menutup luka.',
    rupa: [{ nama: 'Ratu Duyung', el: 'air', atk: 1.1, hp: 1.28, def: 1.18 }, { nama: 'Duyung Badai', el: 'angin', atk: 1.3, hp: 1.1, def: 1.05 }] }),
  buaya: M({ nama: 'Buaya Muara', el: 'air', hp: 126, atk: 35, def: 23, gerak: 3, jarak: 1, beban: 45, renang: 1, aji: 'cengkeram', cerita: 'Diam seperti kayu hanyut, lalu mengatup sekejap.',
    rupa: [{ nama: 'Buaya Putih', el: 'surya', atk: 1.22, hp: 1.12, def: 1.1 }, { nama: 'Buaya Purba', el: 'bumi', atk: 1.08, hp: 1.25, def: 1.22 }] }),
  elang: M({ nama: 'Elang Angkasa', el: 'angin', hp: 90, atk: 34, def: 13, gerak: 5, jarak: 1, beban: 45, terbang: 1, aji: 'sambaran', cerita: 'Bayangannya saja cukup membuat barisan pecah.',
    rupa: [{ nama: 'Jatayu', el: 'angin', atk: 1.24, hp: 1.15, def: 1.08 }, { nama: 'Elang Surya', el: 'surya', atk: 1.14, hp: 1.22, def: 1.18 }] }),
  harimau: M({ nama: 'Harimau Loreng', el: 'angin', hp: 102, atk: 36, def: 14, gerak: 4, jarak: 1, beban: 40, aji: 'auman', cerita: 'Datuk rimba Sumatra. Ia memilih tuannya sendiri.',
    rupa: [{ nama: 'Harimau Putih', el: 'surya', atk: 1.2, hp: 1.18, def: 1.12 }, { nama: 'Macan Kumbang', el: 'kala', atk: 1.3, hp: 1.05, def: 1.02, gerak: 1 }] }),
  arca: M({ nama: 'Arca Batu', el: 'bumi', hp: 156, atk: 32, def: 34, gerak: 3, jarak: 1, beban: 50, aji: 'tameng', cerita: 'Arca penjaga candi yang bangun ketika gerbangnya terancam.',
    rupa: [{ nama: 'Dwarapala', el: 'bumi', atk: 1.28, hp: 1.15, def: 1.08, gerak: 1 }, { nama: 'Arca Agung', el: 'surya', atk: 1.08, hp: 1.25, def: 1.22 }] }),
  komodo: M({ nama: 'Komodo', el: 'bumi', hp: 118, atk: 35, def: 21, gerak: 3, jarak: 1, beban: 40, aji: 'bisa', cerita: 'Sabar mengikuti mangsanya sampai bisanya bekerja.',
    rupa: [{ nama: 'Komodo Purba', el: 'bumi', atk: 1.15, hp: 1.24, def: 1.16 }, { nama: 'Komodo Bara', el: 'api', atk: 1.26, hp: 1.12, def: 1.06 }] }),
  singa: M({ nama: 'Singa Ambara', el: 'surya', hp: 108, atk: 35, def: 17, gerak: 4, jarak: 1, beban: 55, terbang: 1, aji: 'ambara', cerita: 'Singa bersayap dari kahyangan utara Bali.',
    rupa: [{ nama: 'Singa Kahyangan', el: 'surya', atk: 1.22, hp: 1.15, def: 1.1 }, { nama: 'Singa Halilintar', el: 'angin', atk: 1.26, hp: 1.1, def: 1.06 }] }),
  cendrawasih: M({ nama: 'Cendrawasih', el: 'surya', hp: 76, atk: 28, def: 13, gerak: 5, jarak: 2, beban: 30, terbang: 1, aji: 'tari', cerita: 'Tariannya membuat barisan yang lelah kembali tegak.',
    rupa: [{ nama: 'Cendrawasih Emas', el: 'surya', atk: 1.15, hp: 1.28, def: 1.2 }, { nama: 'Cendrawasih Senja', el: 'api', atk: 1.34, hp: 1.1, def: 1.06 }] }),
  tuyul: M({ nama: 'Tuyul', el: 'kala', hp: 68, atk: 28, def: 11, gerak: 5, jarak: 1, beban: 20, aji: 'copet', cerita: 'Kecil, cepat, dan jahil. Yang dicuri bukan uang, melainkan tenaga.',
    rupa: [{ nama: 'Tuyul Raja', el: 'kala', atk: 1.26, hp: 1.2, def: 1.12 }, { nama: 'Tuyul Kilat', el: 'angin', atk: 1.2, hp: 1.15, def: 1.05, gerak: 1 }] }),
  buto: M({ nama: 'Buto', el: 'kala', hp: 142, atk: 40, def: 19, gerak: 3, jarak: 1, beban: 55, aji: 'hantam', cerita: 'Raksasa hutan yang lapar akan apa saja, termasuk benteng.',
    rupa: [{ nama: 'Buto Geni', el: 'api', atk: 1.26, hp: 1.12, def: 1.05 }, { nama: 'Buto Ijo', el: 'bumi', atk: 1.1, hp: 1.26, def: 1.18 }] }),
};
Object.entries(D.monster).forEach(([id, m]) => { m.id = id; m.panggil = Math.round(m.beban * 1.4 / 5) * 5; });

/* ---------- Kelas ksatria: Lv 5 memilih cabang, Lv 10 puncak ---------- */
D.kelas = {
  prajurit:   { nama: 'Prajurit', t: 1, hp: 158, atk: 34, def: 22, gerak: 4, jarak: 1, aji: 'tebasan', naik: ['senapati', 'tameng'], senjata: 'keris' },
  senapati:   { nama: 'Senapati', t: 2, dari: 'prajurit', m: [1.14, 1.22, 1.08], aji: 'seribu', naik: ['mahapatih'], ket: 'Penyerang jarak dekat yang membabat kepungan.' },
  tameng:     { nama: 'Tameng Raja', t: 2, dari: 'prajurit', m: [1.24, 1.06, 1.28], aji: 'benteng', naik: ['bentengn'], ket: 'Pelindung barisan yang sulit ditumbangkan.' },
  mahapatih:  { nama: 'Mahapatih', t: 3, dari: 'senapati', m: [1.3, 1.45, 1.2], gerak: 1, aji: 'seribu' },
  bentengn:   { nama: 'Benteng Nusantara', t: 3, dari: 'tameng', m: [1.5, 1.18, 1.55], aji: 'benteng' },
  pemanah:    { nama: 'Pemanah', t: 1, hp: 128, atk: 28, def: 15, gerak: 4, jarak: 3, aji: 'hujan', naik: ['jemparing', 'pemburu'], senjata: 'busur' },
  jemparing:  { nama: 'Jemparing Agung', t: 2, dari: 'pemanah', m: [1.1, 1.26, 1.06], aji: 'tembus', naik: ['dewata'], ket: 'Pembidik tunggal dengan jarak terjauh.' },
  pemburu:    { nama: 'Pemburu Rimba', t: 2, dari: 'pemanah', m: [1.18, 1.14, 1.16], gerak: 1, aji: 'panahbisa', naik: ['rimba'], ket: 'Lincah di segala medan, panahnya beracun.' },
  dewata:     { nama: 'Panah Dewata', t: 3, dari: 'jemparing', m: [1.25, 1.52, 1.16], aji: 'tembus' },
  rimba:      { nama: 'Penguasa Rimba', t: 3, dari: 'pemburu', m: [1.38, 1.34, 1.32], gerak: 1, aji: 'panahbisa' },
  resi:       { nama: 'Resi', t: 1, hp: 122, atk: 32, def: 14, gerak: 3, jarak: 2, aji: 'mantra', naik: ['empu', 'tabib'], senjata: 'tongkat' },
  empu:       { nama: 'Empu Aji', t: 2, dari: 'resi', m: [1.1, 1.26, 1.06], aji: 'badai', naik: ['mahaguru'], ket: 'Ahli mantra penghancur barisan.' },
  tabib:      { nama: 'Tabib Istana', t: 2, dari: 'resi', m: [1.24, 1.08, 1.2], gerak: 1, aji: 'airsuci', naik: ['begawan'], ket: 'Penyembuh yang menjaga pasukan tetap berdiri.' },
  mahaguru:   { nama: 'Mahaguru', t: 3, dari: 'empu', m: [1.25, 1.52, 1.18], aji: 'badai' },
  begawan:    { nama: 'Begawan Husada', t: 3, dari: 'tabib', m: [1.5, 1.22, 1.42], gerak: 1, aji: 'airsuci' },
  penunggang: { nama: 'Penunggang', t: 1, hp: 146, atk: 34, def: 17, gerak: 5, jarak: 1, aji: 'terjang', naik: ['kuda', 'gajah'], senjata: 'tombak' },
  kuda:       { nama: 'Ksatria Kuda', t: 2, dari: 'penunggang', m: [1.12, 1.24, 1.06], gerak: 1, aji: 'kilat', naik: ['panglima'], ket: 'Penyerbu tercepat di medan laga.' },
  gajah:      { nama: 'Penunggang Gajah', t: 2, dari: 'penunggang', m: [1.32, 1.12, 1.24], gerak: -1, aji: 'gajah', naik: ['sgajah'], ket: 'Dinding berjalan yang mengguncang barisan.' },
  panglima:   { nama: 'Panglima Berkuda', t: 3, dari: 'kuda', m: [1.28, 1.48, 1.18], gerak: 1, aji: 'kilat' },
  sgajah:     { nama: 'Senapati Gajah', t: 3, dari: 'gajah', m: [1.62, 1.26, 1.48], gerak: -1, aji: 'gajah' },
};
D.LV_KELAS = { 2: 5, 3: 10 };
D.LV_MAKS = 15;
D.dasarKelas = (id) => { let k = D.kelas[id]; while (k.dari) k = D.kelas[k.dari]; return k; };
D.dasarIdKelas = (id) => { while (D.kelas[id].dari) id = D.kelas[id].dari; return id; };
Object.entries(D.kelas).forEach(([id, k]) => { k.id = id; });

/* ---------- Lima kerajaan ---------- */
D.kerajaan = {
  majapahit: { nama: 'Majapahit', wilayah: 'Jawa', warna: '#b23a2a', tua: '#6f1d16', el: 'api', pemimpin: 'sekar', ibukota: 'trowulan', awal: ['trowulan', 'mataram'],
    semboyan: 'Satu payung untuk semua', ideologi: 'Persatuan. Negeri yang tercerai hanya bisa selamat di bawah satu payung hukum dan satu janji setia.',
    bonus: 'Upeti Mandala', ketBonus: 'Pemasukan mana dari semua wilayah +20%.', pusaka: 'Pecahan Merah',
    sejarah: 'Majapahit berdiri tahun 1293 di Jawa Timur dan mencapai puncak kejayaan pada masa Hayam Wuruk dan Mahapatih Gajah Mada. Bekas ibu kotanya ada di Trowulan, Mojokerto.' },
  sriwijaya: { nama: 'Sriwijaya', wilayah: 'Sumatra', warna: '#2a7f97', tua: '#124a5b', el: 'air', pemimpin: 'dapunta', ibukota: 'palembang', awal: ['palembang', 'pagaruyung'],
    semboyan: 'Siapa menjaga selat, menjaga dunia', ideologi: 'Kemakmuran. Laut mempertemukan bangsa; perdagangan dan ilmu lebih kuat daripada pedang.',
    bonus: 'Bandar Samudra', ketBonus: 'Biaya memanggil monster -20%.', pusaka: 'Pecahan Biru',
    sejarah: 'Sriwijaya adalah kerajaan bahari yang berpusat di sekitar Palembang sejak abad ke-7. Prasasti Kedukan Bukit (682 M) mencatat perjalanan Dapunta Hyang.' },
  kutai: { nama: 'Kutai', wilayah: 'Kalimantan', warna: '#55833a', tua: '#2c4a1e', el: 'bumi', pemimpin: 'rimbawarni', ibukota: 'muarakaman', awal: ['muarakaman', 'bulungan'],
    semboyan: 'Rimba memberi, rimba mengingat', ideologi: 'Keseimbangan. Kabut Kala lahir dari alam yang dilukai, jadi alamlah yang harus dipulihkan lebih dulu.',
    bonus: 'Restu Rimba', ketBonus: 'Di hutan, luka pasukan berkurang 35% dan pulih 6% HP tiap giliran.', pusaka: 'Pecahan Hijau',
    sejarah: 'Kutai di Muara Kaman, Kalimantan Timur, adalah kerajaan Hindu tertua yang diketahui di Nusantara. Prasasti Yupa menyebut Raja Mulawarman yang dermawan.' },
  gowa: { nama: 'Gowa', wilayah: 'Sulawesi', warna: '#d5842a', tua: '#7c4711', el: 'angin', pemimpin: 'manggala', ibukota: 'sombaopu', awal: ['sombaopu', 'luwu'],
    semboyan: 'Layar terkembang pantang surut', ideologi: 'Keberanian. Laut dan angin milik semua orang; tidak ada takhta yang boleh menutupnya.',
    bonus: "Siri' na Pacce", ketBonus: 'Serangan pasukan +20% saat HP-nya di bawah setengah.', pusaka: 'Pecahan Jingga',
    sejarah: "Gowa di Sulawesi Selatan terkenal dengan pelaut dan Benteng Somba Opu. Sultan Hasanuddin dijuluki Ayam Jantan dari Timur. Siri' na pacce berarti harga diri dan setia kawan." },
  tidore: { nama: 'Tidore', wilayah: 'Maluku dan Papua', warna: '#8b4a86', tua: '#4b2149', el: 'surya', pemimpin: 'purnama', ibukota: 'kietidore', awal: ['kietidore', 'waigeo'],
    semboyan: 'Harum cengkih menembus gelap', ideologi: 'Cahaya. Kabut Kala bisa disembuhkan, bukan hanya dilawan, asal pulau-pulau mau saling menjaga.',
    bonus: 'Angin Rempah', ketBonus: 'Jeda Aji semua pasukan 1 giliran lebih cepat.', pusaka: 'Pecahan Ungu',
    sejarah: 'Tidore di Maluku Utara adalah kesultanan rempah penghasil cengkih. Sultan Nuku memimpin perlawanan terhadap VOC pada akhir abad ke-18.' },
  liar: { nama: 'Wilayah Kabut', wilayah: '', warna: '#54484f', tua: '#2c2429', el: 'kala', semboyan: '', bonus: '', ketBonus: '' },
};
Object.entries(D.kerajaan).forEach(([id, k]) => { k.id = id; });
D.lima = ['majapahit', 'sriwijaya', 'kutai', 'gowa', 'tidore'];

/* ---------- Ksatria (semua tokoh rekaan) ----------
 rupa: parameter potret, lihat js/gambar.js                                              */
const K = (id, nama, gelar, fk, kelas, el, lv, rupa, kata, lain = {}) => ({ id, nama, gelar, fk, kelas, el, lv, rupa, kata, ...lain });
D.ksatria = {};
[
  // pemimpin
  K('sekar', 'Dyah Sekar Kencana', 'Ratu Majapahit', 'majapahit', 'prajurit', 'api', 4, { jk: 'p', kulit: 2, rambut: 'sanggul', warnaR: '#241612', mata: '#8a3a1e', kepala: 'mahkotaJawa', busana: 'kemben', w1: '#b23a2a', w2: '#e3b04b' }, 'Satu payung untuk semua, atau tidak sama sekali.', { pemimpin: 1, aji: 'payung', sifat: 'Tegas, tenang, dan hafal nama tiap prajuritnya.', umur: 24 }),
  K('dapunta', 'Dapunta Wira Samudra', 'Raja Sriwijaya', 'sriwijaya', 'resi', 'air', 4, { jk: 'l', kulit: 2, rambut: 'gelombang', warnaR: '#1d2530', mata: '#1f6d86', kepala: 'mahkotaSumatra', busana: 'jubah', w1: '#2a7f97', w2: '#e6c76a', janggut: 'tipis' }, 'Ombak tidak memilih kapal. Nakhodalah yang memilih arah.', { pemimpin: 1, aji: 'gelombang', sifat: 'Cendekia yang lebih suka menang di meja runding.', umur: 38 }),
  K('rimbawarni', 'Aji Rimbawarni', 'Ratu Kutai', 'kutai', 'pemanah', 'bumi', 4, { jk: 'p', kulit: 1, rambut: 'kepang', warnaR: '#2a1c14', mata: '#4d7a2c', kepala: 'buluEnggang', busana: 'rompi', w1: '#3f6b2d', w2: '#e8d9b0' }, 'Dengar? Hutan menahan napas.', { pemimpin: 1, aji: 'akar', sifat: 'Pendiam, sabar, dan tidak pernah menebang tanpa menanam.', umur: 22 }),
  K('manggala', 'Karaeng Manggala Bayu', 'Raja Gowa', 'gowa', 'penunggang', 'angin', 4, { jk: 'l', kulit: 3, rambut: 'ikat', warnaR: '#20140f', mata: '#a8641c', kepala: 'passapu', busana: 'jasTutup', w1: '#8a2f1c', w2: '#d5842a', janggut: 'rapi' }, 'Kalau takut ombak, jangan bangun rumah di tepi laut.', { pemimpin: 1, aji: 'tombak', sifat: 'Berani, blak-blakan, dan selalu di barisan depan.', umur: 33 }),
  K('purnama', 'Boki Cengkih Purnama', 'Ratu Tidore', 'tidore', 'resi', 'surya', 4, { jk: 'p', kulit: 3, rambut: 'ikalPanjang', warnaR: '#2a1a24', mata: '#a87a1c', kepala: 'mahkotaMaluku', busana: 'kebaya', w1: '#8b4a86', w2: '#f0d37a' }, 'Gelap hanya tempat yang belum kita terangi.', { pemimpin: 1, aji: 'matubu', sifat: 'Hangat, jenaka, dan paling keras kepala soal menolong.', umur: 27 }),
  // ksatria Majapahit
  K('jaladara', 'Arya Jaladara', 'Pengawal gerbang', 'majapahit', 'prajurit', 'bumi', 3, { jk: 'l', kulit: 2, rambut: 'gelung', warnaR: '#1f1512', mata: '#5b3a22', kepala: 'udengJawa', busana: 'zirah', w1: '#7a2a20', w2: '#c79a45' }, 'Gerbang ini tidak akan saya tinggalkan.'),
  K('wulan', 'Nyi Rara Wulan', 'Pemanah istana', 'majapahit', 'pemanah', 'api', 2, { jk: 'p', kulit: 1, rambut: 'poni', warnaR: '#3a2018', mata: '#99501f', kepala: 'cunduk', busana: 'kemben', w1: '#c2562f', w2: '#f1d08a' }, 'Satu tarikan napas, satu anak panah.'),
  // Sriwijaya
  K('sagara', 'Datuk Sagara', 'Laksamana selat', 'sriwijaya', 'prajurit', 'air', 3, { jk: 'l', kulit: 3, rambut: 'pendek', warnaR: '#8c8f93', mata: '#2f5d70', kepala: 'tanjak', busana: 'zirah', w1: '#1d5a6e', w2: '#cfa24a', janggut: 'lebat', tua: 1 }, 'Saya sudah tenggelam tiga kali. Kalian belum.'),
  K('melur', 'Dang Melur', 'Juru mantra', 'sriwijaya', 'resi', 'angin', 2, { jk: 'p', kulit: 1, rambut: 'panjang', warnaR: '#26201f', mata: '#3b7a62', kepala: 'siger', busana: 'kebaya', w1: '#b3354a', w2: '#e6c76a' }, 'Kitab ini berat, tetapi pukulannya mantap.'),
  // Kutai
  K('lanjung', 'Panglima Lanjung', 'Penjaga hulu', 'kutai', 'prajurit', 'bumi', 3, { jk: 'l', kulit: 2, rambut: 'gondrong', warnaR: '#171210', mata: '#3e5b26', kepala: 'buluEnggang', busana: 'rompi', w1: '#5b3a22', w2: '#d9c79a', coret: 1 }, 'Sungai mengajari saya: pelan, tetapi jangan berhenti.'),
  K('seluang', 'Dara Seluang', 'Resi muda', 'kutai', 'resi', 'air', 2, { jk: 'p', kulit: 1, rambut: 'bob', warnaR: '#2b1d18', mata: '#2d7f78', kepala: 'manik', busana: 'rompi', w1: '#2f6b66', w2: '#e9c25a' }, 'Ikan kecil pun tahu jalan pulang.'),
  // Gowa
  K('tanru', 'Daeng Tanru', 'Pemburu rusa', 'gowa', 'pemanah', 'angin', 2, { jk: 'l', kulit: 3, rambut: 'pendek', warnaR: '#1d1512', mata: '#6d4a1e', kepala: 'passapu', busana: 'rompi', w1: '#3f5168', w2: '#d5842a' }, 'Kudanya lari ke kiri. Panah saya sudah di sana.'),
  K('tenri', 'Andi Tenri Bulan', 'Pendekar badik', 'gowa', 'prajurit', 'kala', 3, { jk: 'p', kulit: 2, rambut: 'kuda', warnaR: '#120e14', mata: '#7d3565', kepala: 'bandana', busana: 'zirah', w1: '#4a2a48', w2: '#dcae5a' }, 'Janji itu tajamnya melebihi badik.'),
  // Tidore
  K('salawaku', 'Kapita Salawaku', 'Kapten kora-kora', 'tidore', 'prajurit', 'surya', 3, { jk: 'l', kulit: 4, rambut: 'ikalPendek', warnaR: '#17110f', mata: '#7b4b1b', kepala: 'ikatMerah', busana: 'zirah', w1: '#a5342b', w2: '#e8dcc0' }, 'Perisai ini bukan untuk saya. Untuk yang di belakang.'),
  K('rua', 'Kaicil Rua', 'Pangeran kedua', 'tidore', 'penunggang', 'air', 2, { jk: 'l', kulit: 3, rambut: 'poniL', warnaR: '#33211a', mata: '#37728c', kepala: 'destar', busana: 'jasTutup', w1: '#5a3a78', w2: '#f0d37a' }, 'Kakak yang memimpin. Aku yang sampai lebih dulu.'),
  // pengembara (didapat lewat ekspedisi)
  K('candrawati', 'Ni Luh Candrawati', 'Penari candi', null, 'resi', 'surya', 3, { jk: 'p', kulit: 1, rambut: 'sanggul', warnaR: '#1f1513', mata: '#8a5a1e', kepala: 'gelungBali', busana: 'kemben', w1: '#d2a02c', w2: '#b23a4a' }, 'Setiap gerak tangan adalah doa.'),
  K('landu', 'Umbu Landu', 'Penunggang sabana', null, 'penunggang', 'angin', 3, { jk: 'l', kulit: 4, rambut: 'pendek', warnaR: '#1a120f', mata: '#7a5a26', kepala: 'ikatMerah', busana: 'tenun', w1: '#7a2f2a', w2: '#e2cfa0' }, 'Kuda sumba tidak kenal kata mundur.'),
  K('mambri', 'Mambri Waigeo', 'Pelaut Raja Ampat', null, 'pemanah', 'air', 3, { jk: 'l', kulit: 5, rambut: 'kribo', warnaR: '#17100e', mata: '#5a3a1e', kepala: 'buluKasuari', busana: 'tenun', w1: '#2f6f7a', w2: '#e8b04a' }, 'Bintang selalu tahu di mana rumah.'),
  K('bunian', 'Siti Bunian', 'Gadis kabut Marapi', null, 'pemanah', 'kala', 3, { jk: 'p', kulit: 1, rambut: 'panjang', warnaR: '#c9c4d2', mata: '#8d5aa0', kepala: 'tengkuluk', busana: 'kebaya', w1: '#5b3a6b', w2: '#e3c06a' }, 'Kalian melihatku? Biasanya tidak ada yang bisa.'),
  K('rimueng', 'Teuku Rimueng', 'Harimau Pasai', null, 'prajurit', 'api', 4, { jk: 'l', kulit: 2, rambut: 'gelombang', warnaR: '#3a1c14', mata: '#c06a1c', kepala: 'meukeutop', busana: 'jasTutup', w1: '#1f1a1c', w2: '#d9a53a', janggut: 'rapi', luka: 1 }, 'Rencong sudah terhunus. Jangan membuatnya menunggu.'),
  K('lokon', 'Waraney Lokon', 'Pendekar gunung api', null, 'prajurit', 'api', 3, { jk: 'l', kulit: 2, rambut: 'gondrong', warnaR: '#5a2418', mata: '#b0431c', kepala: 'buluKasuari', busana: 'rompi', w1: '#9a2a22', w2: '#efe0bd', coret: 1 }, 'Gunung sudah batuk. Sekarang giliran saya.'),
].forEach((k) => { D.ksatria[k.id] = k; });
D.pengembara = ['candrawati', 'landu', 'mambri', 'bunian', 'rimueng', 'lokon'];
D.bayang = ['Bayang Kelana', 'Bayang Sagara', 'Bayang Wana', 'Bayang Giri', 'Bayang Senja', 'Bayang Lebur'];

/* ---------- 21 wilayah ---------- */
const W = (id, nama, lon, lat, corak, mana, mon, jaga, kilas, lbl) => ({ id, nama, lon, lat, corak, mana, mon, jaga, kilas, lbl });
D.wilayah = {};
[
  W('pasai', 'Samudra Pasai', 97.1, 4.8, 'pantai', 30, ['harimau', 'banaspati', 'duyung'], 5, 'Kesultanan Islam awal di Nusantara, berdiri pada abad ke-13.', [10, -20]),
  W('pagaruyung', 'Pagaruyung', 100.7, -0.6, 'gunung', 25, ['harimau', 'arca', 'elang'], 3, 'Kerajaan Minangkabau di dataran tinggi Sumatra Barat.', [-6, 34]),
  W('palembang', 'Palembang', 104.5, -3.1, 'rawa', 40, ['duyung', 'buaya', 'naga'], 5, 'Pusat Sriwijaya di tepi Sungai Musi.', [8, -22]),
  W('pajajaran', 'Pakuan Pajajaran', 107.0, -6.75, 'hutan', 30, ['harimau', 'banaspati', 'tuyul'], 3, 'Ibu kota Kerajaan Sunda, kini wilayah Bogor.', [-14, 34]),
  W('mataram', 'Mataram', 110.3, -7.45, 'gunung', 25, ['arca', 'banaspati', 'tuyul'], 3, 'Kerajaan Mataram Kuno meninggalkan Borobudur dan Prambanan.', [-10, -24]),
  W('trowulan', 'Trowulan', 112.6, -7.7, 'kota', 40, ['naga', 'arca', 'buto'], 5, 'Bekas ibu kota Majapahit di Mojokerto.', [4, 34]),
  W('bali', 'Bali', 115.35, -8.4, 'kota', 30, ['singa', 'banaspati', 'arca'], 5, 'Kerajaan Gelgel di Bali berjaya pada abad ke-16.', [2, -22]),
  W('sumbawa', 'Sumbawa', 118.0, -8.65, 'gunung', 20, ['komodo', 'elang', 'harimau'], 4, 'Tanah Gunung Tambora yang meletus dahsyat tahun 1815.', [4, 34]),
  W('timor', 'Wehali', 124.4, -9.6, 'dataran', 20, ['komodo', 'tuyul', 'elang'], 5, 'Pusat adat orang Tetun di Timor, tanah kayu cendana.', [0, 34]),
  W('tanjungpura', 'Tanjungpura', 110.5, -1.5, 'rawa', 25, ['buaya', 'tuyul', 'elang'], 3, 'Kerajaan tua di Kalimantan Barat.', [-6, -22]),
  W('banjar', 'Banjar', 114.9, -3.0, 'rawa', 30, ['buaya', 'duyung', 'buto'], 4, 'Kesultanan Banjar terkenal dengan pasar terapung dan intannya.', [-26, 34]),
  W('muarakaman', 'Muara Kaman', 116.3, 0.0, 'hutan', 40, ['elang', 'naga', 'buto'], 5, 'Tempat ditemukannya prasasti Yupa Kerajaan Kutai.', [-34, -24]),
  W('bulungan', 'Bulungan', 116.8, 2.9, 'hutan', 25, ['elang', 'buaya', 'harimau'], 3, 'Kesultanan di Kalimantan Utara.', [-28, -22]),
  W('sombaopu', 'Somba Opu', 119.75, -5.1, 'pantai', 40, ['naga', 'singa', 'komodo'], 5, 'Benteng utama Kerajaan Gowa di Makassar.', [-30, 34]),
  W('luwu', 'Luwu', 120.4, -2.5, 'gunung', 25, ['elang', 'arca', 'tuyul'], 3, 'Kerajaan Bugis tua, latar kisah La Galigo.', [-26, -22]),
  W('buton', 'Buton', 122.75, -4.9, 'pantai', 25, ['duyung', 'arca', 'singa'], 3, 'Benteng Keraton Buton termasuk benteng terluas di dunia.', [16, 34]),
  W('minahasa', 'Minahasa', 124.5, 0.95, 'gunung', 25, ['banaspati', 'harimau', 'buto'], 4, 'Tanah waruga, makam batu kuno Sulawesi Utara.', [-22, -22]),
  W('kietidore', 'Tidore', 127.75, 0.75, 'gunung', 40, ['cendrawasih', 'naga', 'duyung'], 5, 'Pulau cengkih di kaki Gunung Kie Matubu.', [4, -24]),
  W('hitu', 'Hitu', 128.9, -3.1, 'pantai', 25, ['cendrawasih', 'duyung', 'tuyul'], 3, 'Persekutuan dagang rempah di Pulau Ambon.', [-4, -20]),
  W('waigeo', 'Waigeo', 131.6, -1.0, 'pantai', 25, ['cendrawasih', 'buaya', 'duyung'], 3, 'Pulau terbesar di Raja Ampat, Papua Barat Daya.', [10, -24]),
  W('sentani', 'Sentani', 139.6, -3.2, 'hutan', 35, ['cendrawasih', 'buto', 'singa'], 7, 'Danau Sentani di Papua, terkenal dengan lukisan kulit kayu.', [-4, -24]),
].forEach((w) => { D.wilayah[w.id] = w; });
D.jalur = [['pasai', 'pagaruyung'], ['pagaruyung', 'palembang'], ['palembang', 'pajajaran'], ['palembang', 'tanjungpura'], ['pajajaran', 'mataram'], ['mataram', 'trowulan'], ['trowulan', 'bali'], ['trowulan', 'banjar'], ['tanjungpura', 'banjar'], ['tanjungpura', 'muarakaman'], ['banjar', 'muarakaman'], ['muarakaman', 'bulungan'], ['bulungan', 'minahasa'], ['banjar', 'sombaopu'], ['bali', 'sumbawa'], ['sumbawa', 'sombaopu'], ['sumbawa', 'timor'], ['sombaopu', 'luwu'], ['luwu', 'minahasa'], ['sombaopu', 'buton'], ['luwu', 'buton'], ['buton', 'hitu'], ['minahasa', 'kietidore'], ['kietidore', 'hitu'], ['kietidore', 'waigeo'], ['hitu', 'timor'], ['waigeo', 'sentani'], ['hitu', 'sentani'], ['hitu', 'waigeo']];
D.tetangga = {};
Object.keys(D.wilayah).forEach((w) => { D.tetangga[w] = []; });
D.jalur.forEach(([a, b]) => { D.tetangga[a].push(b); D.tetangga[b].push(a); });
D.palung = { lon: 130.6, lat: -6.4, nama: 'Palung Kala' };

/* ---------- Pusaka (1 per ksatria) ---------- */
D.pusaka = {
  keris:    { nama: 'Keris Luk Tiga Belas', ket: 'Serangan +15%', atk: 1.15 },
  tambur:   { nama: 'Tameng Talawang', ket: 'Pertahanan +20%', def: 1.2 },
  gringsing:{ nama: 'Kain Gringsing', ket: 'HP +18%', hp: 1.18 },
  selendang:{ nama: 'Selendang Bidadari', ket: 'Gerak +1', gerak: 1 },
  gong:     { nama: 'Gong Mandala', ket: 'Kapasitas mana +40', kap: 40 },
  jimat:    { nama: 'Jimat Cengkih', ket: 'Pulih 6% HP tiap giliran', pulih: 0.06 },
  topeng:   { nama: 'Topeng Panji', ket: 'Jeda Aji -1', jeda: 1 },
  mutiara:  { nama: 'Mutiara Banda', ket: 'HP dan serangan +8%', hp: 1.08, atk: 1.08 },
  tifa:     { nama: 'Tifa Perang', ket: 'Serangan monster pasukan +10%', pasukan: 1.1 },
  busur:    { nama: 'Busur Angkasa', ket: 'Jarak serang +1', jarak: 1 },
};

/* ---------- Ekspedisi ---------- */
D.ekspedisi = [
  { id: 'gua', nama: 'Gua Garba', jenis: 'pusaka', lv: 2, teks: 'Pertapa tua menitipkan pusaka di dasar gua. Penjaganya belum mau pergi.' },
  { id: 'candi', nama: 'Candi Tenggelam', jenis: 'pusaka', lv: 4, teks: 'Saat surut, puncak candi muncul di tengah laguna.' },
  { id: 'mata', nama: 'Mata Air Kahyangan', jenis: 'mana', lv: 1, teks: 'Sumber mana purba memancar lagi. Rakyat butuh pengawal.' },
  { id: 'gardu', nama: 'Gardu Tua', jenis: 'mana', lv: 3, teks: 'Batu mana dari zaman satu benua, terkubur di bawah gardu jaga.' },
  { id: 'kabar', nama: 'Kabar Pengembara', jenis: 'ksatria', lv: 2, teks: 'Pedagang bercerita tentang ksatria tak bertuan di jalan sunyi.' },
  { id: 'padepokan', nama: 'Padepokan Awan', jenis: 'latih', lv: 1, teks: 'Mahaguru membuka gerbang sebulan sekali. Latihannya berat.' },
  { id: 'rimba', nama: 'Rimba Berbisik', jenis: 'monster', lv: 2, teks: 'Ada makhluk terluka yang tersesat dari kabut. Mungkin ia mau ikut.' },
];

/* ---------- Kejadian awal bulan ---------- */
D.kejadian = [
  { teks: 'Panen raya. Rakyat mengantar upeti lebih.', mana: 30 },
  { teks: 'Bulan purnama penuh. Mata air mana meluap.', mana: 40 },
  { teks: 'Gerhana singkat. Sebagian mana menguap.', mana: -20 },
  { teks: 'Empu desa melatih para monster semalam suntuk.', exp: 25 },
  { teks: 'Pasar rempah ramai. Para saudagar menyumbang mana.', mana: 25 },
  { teks: 'Hujan bintang di atas Laut Banda. Palung Kala bergolak.', mana: 0 },
];

/* ---------- Tingkat kesulitan ---------- */
D.tingkat = {
  mudah:  { nama: 'Ringan', ket: 'Lawan lebih lemah dan sederhana. Monster yang tumbang hanya terluka.', musuh: 0.86, ai: 0, damai: 4, reda: 3, tumbuh: 10 },
  normal: { nama: 'Sedang', ket: 'Lawan berpikir. Monster yang tumbang hanya terluka.', musuh: 0.95, ai: 1, damai: 3, reda: 2, tumbuh: 16 },
  sulit:  { nama: 'Berat', ket: 'Lawan cermat dan kuat. Monster yang tumbang hilang selamanya.', musuh: 1.02, ai: 2, damai: 3, hilang: 1, reda: 1, tumbuh: 20 },
};

/* ---------- Naskah ---------- */
D.pembuka = [
  { j: 'Dahulu satu benua', t: 'Seribu tahun lalu, Dwipantara adalah satu daratan. Jantungnya sebuah batu bernama Mustika Kala, sumber segala mana.' },
  { j: 'Lalu batu itu pecah', t: 'Para raja berebut. Mustika retak menjadi lima pecahan, laut naik menelan lembah, dan daratan tercerai menjadi ribuan pulau.' },
  { j: 'Palung Kala terbuka', t: 'Di dasar Laut Banda menganga palung tanpa ujung. Kabutnya membangunkan makhluk purba dan menelan wilayah satu demi satu.' },
  { j: 'Lima takhta, lima pecahan', t: 'Kini lima kerajaan menyimpan satu pecahan masing-masing. Hanya yang menyatukan kelimanya bisa menutup Palung Kala.' },
];
D.penutup = {
  majapahit: 'Payung agung terbuka di atas ribuan pulau. Dyah Sekar tidak meminta upeti pertama; ia meminta setiap pulau mengirim satu cerita untuk dibacakan di Trowulan.',
  sriwijaya: 'Selat kembali ramai. Dapunta Wira membangun perguruan di tepi Musi, dan kapal pertama yang berlabuh membawa bekas lawan-lawannya sebagai murid.',
  kutai: 'Kabut terakhir turun menjadi embun. Aji Rimbawarni menanam pohon di tiap ibu kota, dan akarnya, kata orang, bertemu di bawah laut.',
  gowa: 'Layar pinisi terkembang dari ujung barat sampai timur. Karaeng Manggala menolak mahkota kedua; cukup baginya laut yang terbuka untuk semua.',
  tidore: 'Lentera menyala dari pulau ke pulau sampai Palung pun terang. Boki Cengkih tertawa melihatnya: ternyata gelap itu hanya kurang teman.',
};

/* ---------- Rumus angka satuan ---------- */
D.tumbuh = { hp: 0.066, atk: 0.062, def: 0.058 }; // per level, bagian dari nilai dasar
D.expNaik = (lv) => 50 + lv * 22;
D.kapasitas = (k, pem, pus) => 90 + k.lv * 8 + (D.kelas[k.kelas].t - 1) * 15 + (pem ? 30 : 0) + ((D.pusaka[pus] || {}).kap || 0);
D.nilaiMonster = (m) => {
  const d = D.monster[m.jenis], r = m.rupa != null ? d.rupa[m.rupa] : null, t = m.lv - 1;
  const n = (k) => Math.round(d[k] * (r ? r[k] : 1) * (1 + D.tumbuh[k] * t));
  return { nama: r ? r.nama : d.nama, el: r ? r.el : d.el, hp: n('hp'), atk: n('atk'), def: n('def'), gerak: d.gerak + ((r && r.gerak) || 0), jarak: d.jarak, terbang: !!d.terbang, renang: !!(d.renang || (r && r.renang)), aji: d.aji, beban: d.beban + (r ? 10 : 0) };
};
D.nilaiKsatria = (k) => {
  const c = D.kelas[k.kelas], b = D.dasarKelas(k.kelas), m = c.m || [1, 1, 1], t = k.lv - 1, dk = D.ksatria[k.id] || k, p = D.pusaka[k.pusaka] || {}, L = dk.pemimpin ? 1.08 : 1;
  const n = (key, i) => Math.round(b[key] * m[i] * L * (1 + D.tumbuh[key] * t) * (p[key] || 1));
  return { nama: dk.nama, el: dk.el, hp: n('hp', 0), atk: n('atk', 1), def: n('def', 2), gerak: b.gerak + (c.dari ? c.gerak || 0 : 0) + (p.gerak || 0), jarak: b.jarak + (p.jarak || 0), terbang: false, renang: false, aji: dk.aji || c.aji, pulih: p.pulih || 0, jedaKurang: p.jeda || 0, pasukan: p.pasukan || 1 };
};
})();
