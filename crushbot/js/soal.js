// Bank soal (sama dengan Defense Earth) — kelas 1 sampai 6, semua mata pelajaran SD.
// Format setiap soal: [kode mapel, pertanyaan, jawaban benar, pengecoh 1, pengecoh 2, pengecoh 3]
// Soal Matematika juga dibuat otomatis (lihat GENERATOR) supaya tidak cepat habis.

export const MAPEL = {
  MTK: 'Matematika',
  BIN: 'Bahasa Indonesia',
  IPAS: 'IPAS',
  PP: 'Pendidikan Pancasila',
  BING: 'Bahasa Inggris',
  SENI: 'Seni Budaya',
  PJOK: 'PJOK',
};

const BANK = {
  1: [
    ['BIN', 'Huruf pertama dari kata BOLA adalah ...', 'B', 'D', 'P', 'L'],
    ['BIN', 'Pagi hari kita mengucapkan salam ...', 'Selamat pagi', 'Selamat malam', 'Selamat tidur', 'Selamat sore'],
    ['BIN', 'Yang termasuk huruf vokal adalah ...', 'a, i, u, e, o', 'b, c, d, f, g', 'k, l, m, n, p', 'r, s, t, w, y'],
    ['BIN', 'Kata "ibu" terdiri dari berapa huruf?', '3', '2', '4', '5'],
    ['BIN', 'Penulisan kata yang benar adalah ...', 'sepatu', 'sepato', 'sipatu', 'sepati'],
    ['BIN', 'Ayah membaca ... di ruang tamu.', 'koran', 'sendok', 'bantal', 'sapu'],
    ['BIN', 'Lawan kata "besar" adalah ...', 'kecil', 'tinggi', 'panjang', 'gemuk'],
    ['BIN', 'Lawan kata "panas" adalah ...', 'dingin', 'hangat', 'terang', 'basah'],
    ['BIN', 'Hewan 🐈 namanya ...', 'kucing', 'kambing', 'kelinci', 'kuda'],
    ['MTK', 'Benda yang bentuknya bulat seperti bola adalah ...', 'jeruk', 'buku', 'penghapus', 'pintu'],
    ['MTK', 'Bangun datar yang memiliki 3 sisi adalah ...', 'segitiga', 'persegi', 'lingkaran', 'persegi panjang'],
    ['MTK', 'Jarum pendek di angka 7 dan jarum panjang di angka 12. Pukul berapa?', 'pukul 7', 'pukul 12', 'pukul 6', 'pukul 8'],
    ['IPAS', 'Kita mendengar dengan ...', 'telinga', 'mata', 'hidung', 'lidah'],
    ['IPAS', 'Kita mencium bau dengan ...', 'hidung', 'telinga', 'tangan', 'kaki'],
    ['IPAS', 'Anggota tubuh untuk melihat adalah ...', 'mata', 'telinga', 'hidung', 'mulut'],
    ['IPAS', 'Sebelum makan kita harus ...', 'mencuci tangan', 'tidur', 'berlari', 'bermain lumpur'],
    ['IPAS', 'Kita menggosok gigi sedikitnya ... kali sehari.', '2', '1', '5', '10'],
    ['IPAS', 'Hewan yang bisa terbang adalah ...', 'burung', 'kucing', 'ikan', 'sapi'],
    ['IPAS', 'Hewan yang hidup di air adalah ...', 'ikan', 'ayam', 'kambing', 'kucing'],
    ['IPAS', 'Matahari terbit di sebelah ...', 'timur', 'barat', 'utara', 'selatan'],
    ['IPAS', 'Hari sesudah Senin adalah ...', 'Selasa', 'Minggu', 'Rabu', 'Kamis'],
    ['IPAS', 'Satu minggu ada ... hari.', '7', '5', '6', '10'],
    ['PP', 'Pancasila memiliki ... sila.', '5', '3', '4', '7'],
    ['PP', 'Bendera Indonesia berwarna ...', 'merah dan putih', 'merah dan biru', 'putih dan hijau', 'kuning dan merah'],
    ['PP', 'Lagu kebangsaan Indonesia adalah ...', 'Indonesia Raya', 'Balonku', 'Pelangi-Pelangi', 'Bintang Kecil'],
    ['PP', 'Jika berbuat salah kepada teman, kita harus ...', 'meminta maaf', 'diam saja', 'marah', 'pergi'],
    ['PP', 'Lambang negara Indonesia adalah ...', 'Garuda Pancasila', 'Harimau', 'Banteng', 'Merak'],
    ['BING', '"Cat" artinya ...', 'kucing', 'anjing', 'tikus', 'ayam'],
    ['BING', '"Red" artinya warna ...', 'merah', 'biru', 'hijau', 'kuning'],
    ['BING', '"One, two, three" artinya ...', 'satu, dua, tiga', 'tiga, dua, satu', 'empat, lima, enam', 'dua, tiga, empat'],
    ['BING', '"Good morning" artinya ...', 'Selamat pagi', 'Selamat malam', 'Selamat tidur', 'Terima kasih'],
    ['BING', 'Bahasa Inggris dari "buku" adalah ...', 'book', 'pen', 'bag', 'ball'],
    ['SENI', 'Warna merah dicampur kuning menjadi ...', 'oranye', 'hijau', 'ungu', 'biru'],
    ['SENI', 'Alat untuk mewarnai gambar adalah ...', 'pensil warna', 'sendok', 'gunting kuku', 'sapu'],
    ['PJOK', 'Agar badan sehat, kita harus rajin ...', 'berolahraga', 'begadang', 'makan permen', 'main gawai terus'],
    ['PJOK', 'Sebelum berolahraga kita melakukan ...', 'pemanasan', 'tidur', 'makan banyak', 'mandi'],
  ],
  2: [
    ['BIN', 'Kalimat yang diakhiri tanda tanya (?) disebut kalimat ...', 'tanya', 'perintah', 'berita', 'seru'],
    ['BIN', 'Huruf kapital dipakai pada huruf pertama di ...', 'awal kalimat', 'akhir kalimat', 'tengah kata', 'setiap huruf'],
    ['BIN', 'Persamaan kata "pandai" adalah ...', 'pintar', 'bodoh', 'malas', 'lambat'],
    ['BIN', 'Lawan kata "rajin" adalah ...', 'malas', 'pintar', 'cepat', 'baik'],
    ['BIN', 'Kata ulang dari "anak" adalah ...', 'anak-anak', 'anakan', 'beranak', 'anaknya'],
    ['BIN', 'Puisi terdiri atas beberapa ...', 'bait', 'bab', 'tabel', 'peta'],
    ['MTK', 'Nilai tempat angka 5 pada bilangan 352 adalah ...', 'puluhan', 'satuan', 'ratusan', 'ribuan'],
    ['MTK', '1 meter = ... cm', '100', '10', '1.000', '50'],
    ['MTK', 'Bangun datar yang keempat sisinya sama panjang adalah ...', 'persegi', 'segitiga', 'lingkaran', 'persegi panjang'],
    ['MTK', '1 jam = ... menit', '60', '30', '100', '24'],
    ['MTK', 'Uang Rp5.000 ditambah Rp2.000 menjadi ...', 'Rp7.000', 'Rp6.000', 'Rp8.000', 'Rp3.000'],
    ['IPAS', 'Benda langit yang memancarkan cahaya sendiri adalah ...', 'matahari', 'bulan', 'cermin', 'kaca'],
    ['IPAS', 'Air yang dipanaskan sampai mendidih berubah menjadi ...', 'uap', 'es', 'batu', 'pasir'],
    ['IPAS', 'Es batu yang dibiarkan di tempat panas akan ...', 'mencair', 'membeku', 'mengeras', 'bertambah besar'],
    ['IPAS', 'Hewan yang berkembang biak dengan bertelur adalah ...', 'ayam', 'kucing', 'sapi', 'kambing'],
    ['IPAS', 'Bagian tumbuhan yang menyerap air dari tanah adalah ...', 'akar', 'daun', 'bunga', 'buah'],
    ['IPAS', 'Orang yang mengajar di sekolah disebut ...', 'guru', 'dokter', 'polisi', 'petani'],
    ['IPAS', 'Orang yang menangkap ikan di laut disebut ...', 'nelayan', 'petani', 'pilot', 'tukang kayu'],
    ['IPAS', 'Kulit buah pisang yang sudah matang biasanya berwarna ...', 'kuning', 'ungu', 'biru', 'hitam pekat'],
    ['PP', 'Sila pertama Pancasila berlambang ...', 'bintang', 'rantai', 'pohon beringin', 'kepala banteng'],
    ['PP', 'Sila ketiga Pancasila berlambang ...', 'pohon beringin', 'bintang', 'rantai', 'padi dan kapas'],
    ['PP', 'Semboyan bangsa Indonesia adalah ...', 'Bhinneka Tunggal Ika', 'Tut Wuri Handayani', 'Gotong Royong', 'Merdeka Belajar'],
    ['PP', 'Membersihkan kelas bersama-sama disebut ...', 'gotong royong', 'bermusuhan', 'bermalas-malasan', 'berebut'],
    ['PP', 'Contoh sikap baik di rumah adalah ...', 'membantu orang tua', 'membantah orang tua', 'tidur seharian', 'membuang sampah sembarangan'],
    ['BING', '"Apple" artinya ...', 'apel', 'jeruk', 'pisang', 'anggur'],
    ['BING', '"Mother" artinya ...', 'ibu', 'ayah', 'kakak', 'nenek'],
    ['BING', '"Seven" adalah angka ...', '7', '6', '8', '9'],
    ['BING', 'Bahasa Inggris dari "kaki" adalah ...', 'foot', 'hand', 'head', 'eye'],
    ['BING', '"Thank you" artinya ...', 'terima kasih', 'sama-sama', 'maaf', 'permisi'],
    ['SENI', 'Warna biru dicampur kuning menjadi ...', 'hijau', 'ungu', 'oranye', 'cokelat'],
    ['SENI', 'Alat musik yang dimainkan dengan cara dipukul adalah ...', 'gendang', 'seruling', 'gitar', 'biola'],
    ['SENI', 'Seruling dimainkan dengan cara ...', 'ditiup', 'dipukul', 'dipetik', 'digesek'],
    ['PJOK', 'Permainan bola yang ditendang dengan kaki adalah ...', 'sepak bola', 'bola basket', 'bola voli', 'bulu tangkis'],
    ['PJOK', 'Makanan yang baik untuk kesehatan adalah ...', 'sayur dan buah', 'permen', 'minuman bersoda', 'gorengan setiap hari'],
    ['PJOK', 'Setelah berolahraga kita sebaiknya ...', 'beristirahat dan minum air', 'langsung tidur', 'makan es krim banyak', 'berlari lagi tanpa henti'],
  ],
  3: [
    ['BIN', 'Kalimat perintah biasanya diakhiri tanda ...', 'seru (!)', 'tanya (?)', 'koma (,)', 'titik dua (:)'],
    ['BIN', 'Dongeng tentang hewan yang berperilaku seperti manusia disebut ...', 'fabel', 'legenda', 'mite', 'puisi'],
    ['BIN', 'Lawan kata "tinggi" adalah ...', 'rendah', 'besar', 'panjang', 'jauh'],
    ['BIN', 'Kata "membaca" berasal dari kata dasar ...', 'baca', 'membaca', 'bacaan', 'pembaca'],
    ['BIN', 'Contoh kata sifat adalah ...', 'cantik', 'berlari', 'meja', 'makan'],
    ['BIN', 'Contoh kata kerja adalah ...', 'berenang', 'rumah', 'merah', 'indah'],
    ['MTK', 'Keliling persegi dengan sisi 5 cm adalah ...', '20 cm', '25 cm', '10 cm', '15 cm'],
    ['MTK', 'Pecahan yang menunjukkan setengah adalah ...', '1/2', '1/3', '1/4', '2/3'],
    ['MTK', 'Besar sudut siku-siku adalah ...', '90°', '45°', '180°', '60°'],
    ['MTK', '1 kg = ... gram', '1.000', '100', '10', '10.000'],
    ['MTK', '1 hari = ... jam', '24', '12', '60', '7'],
    ['IPAS', 'Saat bernapas, manusia menghirup ...', 'oksigen', 'karbon dioksida', 'asap', 'uap air'],
    ['IPAS', 'Tumbuhan membuat makanannya sendiri dengan bantuan ...', 'sinar matahari', 'cahaya bulan', 'angin', 'batu'],
    ['IPAS', 'Hewan pemakan daging disebut ...', 'karnivora', 'herbivora', 'omnivora', 'produsen'],
    ['IPAS', 'Ciri-ciri makhluk hidup adalah ...', 'bernapas, tumbuh, dan berkembang biak', 'tidak pernah berubah', 'tidak butuh makan', 'terbuat dari plastik'],
    ['IPAS', 'Kupu-kupu berasal dari ...', 'ulat', 'cacing', 'semut', 'capung'],
    ['IPAS', 'Wujud benda ada tiga, yaitu padat, cair, dan ...', 'gas', 'batu', 'air', 'keras'],
    ['IPAS', 'Contoh benda cair adalah ...', 'minyak goreng', 'kayu', 'batu', 'kelereng'],
    ['IPAS', 'Planet tempat kita tinggal adalah ...', 'Bumi', 'Mars', 'Venus', 'Jupiter'],
    ['IPAS', 'Gambar permukaan bumi pada bidang datar dengan skala disebut ...', 'peta', 'globe', 'foto', 'lukisan'],
    ['IPAS', 'Arah mata angin yang berlawanan dengan utara adalah ...', 'selatan', 'timur', 'barat', 'tenggara'],
    ['IPAS', 'Daratan tinggi yang menjulang dan memiliki puncak disebut ...', 'gunung', 'lembah', 'pantai', 'dataran rendah'],
    ['PP', 'Sila kedua Pancasila berlambang ...', 'rantai', 'bintang', 'pohon beringin', 'kepala banteng'],
    ['PP', 'Sila keempat Pancasila berlambang ...', 'kepala banteng', 'rantai', 'bintang', 'padi dan kapas'],
    ['PP', 'Sila kelima Pancasila berlambang ...', 'padi dan kapas', 'pohon beringin', 'rantai', 'kepala banteng'],
    ['PP', 'Hari Kemerdekaan Indonesia diperingati setiap tanggal ...', '17 Agustus', '1 Juni', '28 Oktober', '10 November'],
    ['PP', 'Teks Proklamasi Kemerdekaan dibacakan oleh ...', 'Ir. Soekarno', 'Ki Hajar Dewantara', 'R.A. Kartini', 'Jenderal Sudirman'],
    ['PP', 'Salah satu hak anak adalah ...', 'mendapat pendidikan', 'bekerja mencari uang', 'tidak boleh bermain', 'dihukum tanpa alasan'],
    ['BING', '"Classroom" artinya ...', 'ruang kelas', 'kamar mandi', 'perpustakaan', 'kantin'],
    ['BING', '"What is your name?" artinya ...', 'Siapa namamu?', 'Berapa umurmu?', 'Di mana rumahmu?', 'Apa kabar?'],
    ['BING', 'Bahasa Inggris dari hari Jumat adalah ...', 'Friday', 'Monday', 'Sunday', 'Thursday'],
    ['BING', '"Twelve" adalah angka ...', '12', '20', '11', '2'],
    ['BING', '"Elephant" artinya ...', 'gajah', 'jerapah', 'harimau', 'monyet'],
    ['SENI', 'Tari Kecak berasal dari ...', 'Bali', 'Aceh', 'Papua', 'Jawa Barat'],
    ['SENI', 'Angklung terbuat dari ...', 'bambu', 'besi', 'plastik', 'kulit'],
    ['SENI', 'Angklung dimainkan dengan cara ...', 'digoyangkan', 'dipetik', 'ditiup', 'digesek'],
    ['PJOK', 'Lari cepat jarak pendek disebut ...', 'sprint', 'maraton', 'lari lintas alam', 'jalan cepat'],
    ['PJOK', 'Bulu tangkis dimainkan dengan ...', 'raket dan kok', 'bola dan keranjang', 'tongkat dan bola', 'sarung tinju'],
  ],
  4: [
    ['BIN', 'Gagasan utama dalam sebuah paragraf disebut ...', 'ide pokok', 'kalimat penjelas', 'judul', 'kesimpulan'],
    ['BIN', 'Paragraf yang ide pokoknya terletak di awal disebut paragraf ...', 'deduktif', 'induktif', 'campuran', 'naratif'],
    ['BIN', 'Kalimat ajakan biasanya memakai kata ...', 'ayo', 'tidak', 'mengapa', 'sudah'],
    ['BIN', 'Teks yang berisi langkah-langkah membuat sesuatu disebut teks ...', 'prosedur', 'narasi', 'deskripsi', 'puisi'],
    ['BIN', 'Penulisan kata baku yang benar adalah ...', 'apotek', 'apotik', 'apotiek', 'apoteq'],
    ['BIN', 'Cerita rakyat tentang asal-usul suatu tempat disebut ...', 'legenda', 'fabel', 'biografi', 'berita'],
    ['MTK', 'KPK dari 4 dan 6 adalah ...', '12', '24', '2', '10'],
    ['MTK', 'FPB dari 12 dan 18 adalah ...', '6', '3', '36', '12'],
    ['MTK', 'Pecahan 2/4 senilai dengan ...', '1/2', '2/8', '1/4', '4/2'],
    ['MTK', 'Bangun datar yang memiliki 6 sisi disebut ...', 'segi enam', 'segi lima', 'segi delapan', 'trapesium'],
    ['MTK', 'Luas persegi panjang dengan panjang 8 cm dan lebar 5 cm adalah ...', '40 cm²', '26 cm²', '13 cm²', '45 cm²'],
    ['MTK', 'Angka Romawi untuk 9 adalah ...', 'IX', 'XI', 'VIIII', 'IIX'],
    ['IPAS', 'Proses tumbuhan membuat makanan sendiri disebut ...', 'fotosintesis', 'respirasi', 'evaporasi', 'metamorfosis'],
    ['IPAS', 'Fotosintesis terutama terjadi di bagian ...', 'daun', 'akar', 'batang', 'bunga'],
    ['IPAS', 'Gaya yang membuat benda jatuh ke bawah adalah gaya ...', 'gravitasi', 'magnet', 'gesek', 'pegas'],
    ['IPAS', 'Magnet dapat menarik benda yang terbuat dari ...', 'besi', 'kayu', 'plastik', 'kertas'],
    ['IPAS', 'Bunyi merambat paling cepat melalui ...', 'benda padat', 'benda cair', 'udara', 'ruang hampa'],
    ['IPAS', 'Sumber energi panas terbesar bagi Bumi adalah ...', 'matahari', 'bulan', 'api unggun', 'kompor'],
    ['IPAS', 'Gunung tertinggi di Indonesia adalah ...', 'Puncak Jaya', 'Semeru', 'Rinjani', 'Kerinci'],
    ['IPAS', 'Danau terbesar di Indonesia adalah Danau ...', 'Toba', 'Singkarak', 'Poso', 'Maninjau'],
    ['IPAS', 'Contoh kenampakan alam buatan adalah ...', 'waduk', 'gunung', 'laut', 'selat'],
    ['IPAS', 'Rumah adat Minangkabau dari Sumatera Barat adalah ...', 'Rumah Gadang', 'Joglo', 'Honai', 'Tongkonan'],
    ['IPAS', 'Rumah adat Honai berasal dari ...', 'Papua', 'Bali', 'Aceh', 'Kalimantan Barat'],
    ['PP', 'Pancasila ditetapkan sebagai dasar negara pada tanggal ...', '18 Agustus 1945', '17 Agustus 1945', '1 Juni 1945', '28 Oktober 1928'],
    ['PP', 'Hari Lahir Pancasila diperingati setiap tanggal ...', '1 Juni', '17 Agustus', '1 Oktober', '18 Agustus'],
    ['PP', 'Menghormati teman yang berbeda agama sesuai dengan sila ke ...', 'satu', 'dua', 'tiga', 'lima'],
    ['PP', 'Bhinneka Tunggal Ika artinya ...', 'berbeda-beda tetapi tetap satu', 'bersatu kita teguh', 'maju terus pantang mundur', 'bekerja sama'],
    ['PP', 'Hari Sumpah Pemuda diperingati setiap tanggal ...', '28 Oktober', '20 Mei', '10 November', '2 Mei'],
    ['BING', '"I go to school by bicycle." Aku ke sekolah naik ...', 'sepeda', 'mobil', 'bus', 'motor'],
    ['BING', '"Kitchen" artinya ...', 'dapur', 'kamar tidur', 'ruang tamu', 'kamar mandi'],
    ['BING', '"How many legs does a cat have?" Jawabannya ...', 'four', 'two', 'six', 'eight'],
    ['BING', 'Bahasa Inggris dari "pukul tujuh" adalah ...', "seven o'clock", "eleven o'clock", 'seven minutes', "eight o'clock"],
    ['BING', '"She is happy." Artinya dia sedang ...', 'senang', 'sedih', 'marah', 'lapar'],
    ['SENI', 'Tari Saman berasal dari ...', 'Aceh', 'Bali', 'Papua', 'Jawa Tengah'],
    ['SENI', 'Alat musik sasando berasal dari ...', 'Nusa Tenggara Timur', 'Jawa Barat', 'Sumatera Utara', 'Kalimantan Timur'],
    ['SENI', 'Tiga warna primer adalah ...', 'merah, kuning, biru', 'hijau, ungu, oranye', 'hitam, putih, abu-abu', 'merah, hijau, cokelat'],
    ['PJOK', 'Jumlah pemain sepak bola satu tim di lapangan adalah ...', '11', '5', '6', '9'],
    ['PJOK', 'Dalam bola basket, bola dimasukkan ke dalam ...', 'ring (keranjang)', 'gawang', 'lubang tanah', 'kotak kayu'],
  ],
  5: [
    ['BIN', 'Penulisan kata baku yang benar adalah ...', 'praktik', 'praktek', 'pratik', 'praktiek'],
    ['BIN', 'Penulisan kata baku yang benar adalah ...', 'jadwal', 'jadual', 'jatwal', 'jadwall'],
    ['BIN', 'Paragraf yang kalimat utamanya di akhir paragraf disebut paragraf ...', 'induktif', 'deduktif', 'campuran', 'persuasif'],
    ['BIN', 'Teks yang mengajak pembaca melakukan sesuatu disebut teks ...', 'persuasi', 'narasi', 'deskripsi', 'eksplanasi'],
    ['BIN', 'Pantun terdiri atas sampiran dan ...', 'isi', 'bait', 'rima', 'judul'],
    ['BIN', 'Rima pantun yang benar adalah ...', 'a-b-a-b', 'a-a-b-b', 'a-b-b-a', 'a-a-a-b'],
    ['BIN', 'Persamaan kata "senantiasa" adalah ...', 'selalu', 'jarang', 'kadang-kadang', 'tidak pernah'],
    ['MTK', 'Volume kubus dengan panjang rusuk 4 cm adalah ...', '64 cm³', '16 cm³', '48 cm³', '12 cm³'],
    ['MTK', 'Kecepatan = jarak : ...', 'waktu', 'debit', 'volume', 'luas'],
    ['MTK', '50% sama dengan pecahan ...', '1/2', '1/5', '1/4', '5/100'],
    ['MTK', '0,25 jika diubah ke persen menjadi ...', '25%', '2,5%', '0,25%', '250%'],
    ['MTK', 'Skala 1 : 100.000 artinya 1 cm di peta sama dengan ... jarak sebenarnya.', '1 km', '100 m', '10 km', '1 m'],
    ['MTK', 'Jumlah besar sudut dalam segitiga adalah ...', '180°', '90°', '360°', '270°'],
    ['IPAS', 'Organ pernapasan utama manusia adalah ...', 'paru-paru', 'jantung', 'lambung', 'ginjal'],
    ['IPAS', 'Organ yang memompa darah ke seluruh tubuh adalah ...', 'jantung', 'paru-paru', 'hati', 'usus'],
    ['IPAS', 'Pencernaan makanan pertama kali terjadi di ...', 'mulut', 'lambung', 'usus besar', 'kerongkongan'],
    ['IPAS', 'Perubahan air menjadi uap karena panas matahari disebut ...', 'evaporasi', 'kondensasi', 'presipitasi', 'infiltrasi'],
    ['IPAS', 'Perubahan uap air menjadi titik-titik air (awan) disebut ...', 'kondensasi', 'evaporasi', 'presipitasi', 'transpirasi'],
    ['IPAS', 'Panas matahari sampai ke Bumi tanpa zat perantara. Perpindahan panas ini disebut ...', 'radiasi', 'konduksi', 'konveksi', 'isolasi'],
    ['IPAS', 'Benda yang mudah menghantarkan panas disebut ...', 'konduktor', 'isolator', 'reflektor', 'transistor'],
    ['IPAS', 'Hewan yang bernapas dengan insang adalah ...', 'ikan', 'paus', 'lumba-lumba', 'katak dewasa'],
    ['IPAS', 'Indonesia terletak di antara dua benua, yaitu ...', 'Asia dan Australia', 'Asia dan Afrika', 'Eropa dan Asia', 'Amerika dan Australia'],
    ['IPAS', 'Indonesia terletak di antara dua samudra, yaitu ...', 'Hindia dan Pasifik', 'Atlantik dan Pasifik', 'Hindia dan Atlantik', 'Arktik dan Pasifik'],
    ['IPAS', 'Kerajaan Hindu tertua di Indonesia adalah ...', 'Kutai', 'Majapahit', 'Sriwijaya', 'Mataram'],
    ['IPAS', 'Kerajaan maritim bercorak Buddha yang berpusat di Sumatera adalah ...', 'Sriwijaya', 'Majapahit', 'Kutai', 'Demak'],
    ['IPAS', 'Candi Borobudur terletak di provinsi ...', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur', 'Bali'],
    ['PP', 'Dasar negara Indonesia adalah ...', 'Pancasila', 'Bhinneka Tunggal Ika', 'Sumpah Pemuda', 'Garuda'],
    ['PP', 'Musyawarah untuk mencapai mufakat sesuai dengan sila ke ...', 'empat', 'dua', 'tiga', 'lima'],
    ['PP', 'Lembaga yang membentuk undang-undang bersama presiden adalah ...', 'DPR', 'MA', 'BPK', 'KPU'],
    ['PP', 'Organisasi Budi Utomo berdiri pada tanggal ...', '20 Mei 1908', '28 Oktober 1928', '17 Agustus 1945', '10 November 1945'],
    ['BING', '"My father is a doctor." Ayahku adalah seorang ...', 'dokter', 'guru', 'polisi', 'petani'],
    ['BING', '"Library" artinya ...', 'perpustakaan', 'laboratorium', 'lapangan', 'kantin'],
    ['BING', 'Bentuk lampau dari kata kerja "go" adalah ...', 'went', 'goes', 'going', 'goed'],
    ['BING', '"It is raining. Bring your ...!"', 'umbrella', 'sunglasses', 'kite', 'fan'],
    ['BING', '"Turn left" artinya ...', 'belok kiri', 'belok kanan', 'jalan lurus', 'berhenti'],
    ['SENI', 'Lagu daerah "Ampar-Ampar Pisang" berasal dari ...', 'Kalimantan Selatan', 'Papua', 'Maluku', 'Jawa Barat'],
    ['SENI', 'Lagu daerah "Yamko Rambe Yamko" berasal dari ...', 'Papua', 'Maluku', 'Bali', 'Sumatera Barat'],
    ['SENI', 'Tangga nada do-re-mi-fa-sol-la-si-do disebut tangga nada ...', 'diatonis mayor', 'pentatonis', 'kromatis', 'slendro'],
    ['PJOK', 'Satu tim bola voli terdiri atas ... pemain di lapangan.', '6', '5', '11', '7'],
    ['PJOK', 'Tolak peluru termasuk cabang olahraga ...', 'atletik', 'senam', 'renang', 'permainan bola besar'],
  ],
  6: [
    ['BIN', 'Majas yang membuat benda mati seolah-olah hidup seperti manusia disebut ...', 'personifikasi', 'hiperbola', 'metafora', 'litotes'],
    ['BIN', '"Suaranya menggelegar membelah angkasa" adalah contoh majas ...', 'hiperbola', 'personifikasi', 'litotes', 'ironi'],
    ['BIN', 'Teks yang menjelaskan proses terjadinya peristiwa alam disebut teks ...', 'eksplanasi', 'prosedur', 'narasi', 'puisi'],
    ['BIN', 'Kalimat yang berisi pendapat seseorang disebut kalimat ...', 'opini', 'fakta', 'tanya', 'perintah'],
    ['BIN', 'Dalam unsur berita 5W+1H, kata "mengapa" menanyakan ...', 'alasan atau sebab', 'tempat', 'waktu', 'pelaku'],
    ['BIN', 'Tulisan tentang riwayat hidup seseorang yang ditulis orang lain disebut ...', 'biografi', 'autobiografi', 'dongeng', 'iklan'],
    ['MTK', 'Volume tabung dengan jari-jari 7 cm dan tinggi 10 cm adalah ... (π = 22/7)', '1.540 cm³', '440 cm³', '154 cm³', '3.080 cm³'],
    ['MTK', 'Luas lingkaran dengan jari-jari 14 cm adalah ... (π = 22/7)', '616 cm²', '88 cm²', '308 cm²', '1.232 cm²'],
    ['MTK', 'Modus dari data 3, 5, 5, 6, 7, 5, 8 adalah ...', '5', '6', '7', '3'],
    ['MTK', 'Median dari data 2, 4, 5, 7, 9 adalah ...', '5', '4', '7', '5,4'],
    ['MTK', 'Koordinat titik asal (pusat) pada bidang koordinat adalah ...', '(0, 0)', '(1, 1)', '(0, 1)', '(1, 0)'],
    ['MTK', 'Bangun ruang yang tidak memiliki titik sudut adalah ...', 'bola', 'kubus', 'balok', 'limas segi empat'],
    ['IPAS', 'Alat perkembangbiakan generatif pada tumbuhan adalah ...', 'bunga', 'akar', 'batang', 'daun'],
    ['IPAS', 'Kentang berkembang biak secara vegetatif alami dengan ...', 'umbi batang', 'geragih', 'tunas adventif', 'spora'],
    ['IPAS', 'Tanaman yang biasa diperbanyak dengan stek batang adalah ...', 'singkong', 'padi', 'jagung', 'kelapa'],
    ['IPAS', 'Rangkaian listrik yang lampunya tetap menyala walau satu lampu padam adalah rangkaian ...', 'paralel', 'seri', 'tunggal', 'terbuka'],
    ['IPAS', 'Planet terbesar dalam tata surya adalah ...', 'Jupiter', 'Saturnus', 'Bumi', 'Neptunus'],
    ['IPAS', 'Planet yang paling dekat dengan matahari adalah ...', 'Merkurius', 'Venus', 'Mars', 'Bumi'],
    ['IPAS', 'Gerhana bulan terjadi saat ... berada di antara matahari dan bulan.', 'Bumi', 'Mars', 'Venus', 'bintang'],
    ['IPAS', 'Rotasi Bumi menyebabkan terjadinya ...', 'siang dan malam', 'pergantian musim', 'gerhana matahari', 'pergantian tahun'],
    ['IPAS', 'Negara ASEAN yang tidak pernah dijajah bangsa Barat adalah ...', 'Thailand', 'Malaysia', 'Filipina', 'Vietnam'],
    ['IPAS', 'ASEAN didirikan pada 8 Agustus 1967 di kota ...', 'Bangkok', 'Jakarta', 'Manila', 'Singapura'],
    ['IPAS', 'Ibu kota negara Malaysia adalah ...', 'Kuala Lumpur', 'Bangkok', 'Manila', 'Hanoi'],
    ['IPAS', 'Benua terluas di dunia adalah ...', 'Asia', 'Afrika', 'Eropa', 'Australia'],
    ['PP', 'Kekuasaan kehakiman di Indonesia dijalankan oleh Mahkamah Agung dan ...', 'Mahkamah Konstitusi', 'DPR', 'MPR', 'BPK'],
    ['PP', 'Pemilihan umum di Indonesia diadakan setiap ... tahun sekali.', '5', '4', '6', '10'],
    ['PP', 'Lembaga yang menyelenggarakan pemilu di Indonesia adalah ...', 'KPU', 'KPK', 'BPK', 'MA'],
    ['PP', 'Contoh sikap cinta tanah air adalah ...', 'bangga memakai produk dalam negeri', 'merusak fasilitas umum', 'membuang sampah ke sungai', 'mengejek budaya daerah lain'],
    ['PP', 'Konferensi Asia Afrika tahun 1955 diadakan di kota ...', 'Bandung', 'Jakarta', 'Surabaya', 'Denpasar'],
    ['BING', '"The cat is under the table." Kucing itu berada ... meja.', 'di bawah', 'di atas', 'di samping', 'di dalam'],
    ['BING', '"Yesterday I ... a cake."', 'made', 'make', 'makes', 'making'],
    ['BING', 'Lawan kata "expensive" adalah ...', 'cheap', 'big', 'new', 'beautiful'],
    ['BING', '"Where is the post office?" Kalimat ini menanyakan ...', 'tempat', 'waktu', 'harga', 'jumlah'],
    ['BING', '"Be careful! The floor is wet." Artinya ...', 'Hati-hati! Lantainya basah.', 'Ayo! Lantainya bersih.', 'Tunggu! Lantainya kering.', 'Duduk! Lantainya dingin.'],
    ['SENI', 'Orang yang memainkan wayang kulit disebut ...', 'dalang', 'penari', 'pelukis', 'pemahat'],
    ['SENI', 'Tanda tempo "allegro" artinya ...', 'cepat', 'lambat', 'sedang', 'sangat lambat'],
    ['SENI', 'Batik ditetapkan UNESCO sebagai Warisan Budaya Takbenda pada tahun ...', '2009', '2005', '2012', '1999'],
    ['PJOK', 'Pukulan keras menukik ke bawah dalam bulu tangkis disebut ...', 'smash', 'servis', 'lob', 'dropshot'],
    ['PJOK', 'Renang gaya dada disebut juga gaya ...', 'katak', 'bebas', 'punggung', 'kupu-kupu'],
    ['PJOK', 'Satu tim bola basket terdiri atas ... pemain di lapangan.', '5', '6', '7', '11'],
  ],
};

// ---------- Pembantu ----------
const acak = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pilih = (arr) => arr[Math.floor(Math.random() * arr.length)];
const acakUrut = (arr) => [...arr].sort(() => Math.random() - 0.5);
const fmt = (n) => (Number.isInteger(n) ? n.toLocaleString('id-ID') : n.toLocaleString('id-ID', { maximumFractionDigits: 2 }));
const fpb = (a, b) => (b ? fpb(b, a % b) : Math.abs(a));
const kpk = (a, b) => (a * b) / fpb(a, b);
// t = tingkat kesulitan 0 (level 1) sampai 1 (level 50)
const skala = (t, a, b) => Math.round(a + (b - a) * t);

// Soal angka: pengecoh dekat dengan jawaban, tanpa duplikat
function soalAngka(tanya, jawab, sebaran = 5, satuan = '', neg = false, kode = 'MTK') {
  const set = new Set();
  const cand = acakUrut([jawab + 1, jawab - 1, jawab + 2, jawab - 2, jawab + sebaran, jawab - sebaran, jawab + 10, jawab - 10, jawab * 2]);
  for (const c of cand) { if (c !== jawab && (neg || c >= 0) && Number.isFinite(c)) set.add(c); if (set.size === 3) break; }
  let k = 3; while (set.size < 3) { set.add(jawab + k); k++; }
  return [kode, tanya, fmt(jawab) + satuan, ...[...set].map((v) => fmt(v) + satuan)];
}
// Soal angka dengan pengecoh pilihan sendiri
function unik(kode, tanya, jawab, kandidat, satuan = '') {
  const set = new Set();
  for (const c of kandidat) { if (c !== jawab && c >= 0 && Number.isFinite(c) && set.size < 3) set.add(c); }
  let k = 2; while (set.size < 3) { if (!set.has(jawab + k)) set.add(jawab + k); k++; }
  return [kode, tanya, fmt(jawab) + satuan, ...[...set].map((v) => fmt(v) + satuan)];
}
// Soal teks: benar + pengecoh dari daftar (tanpa duplikat)
function soalTeks(kode, tanya, benar, daftar) {
  const salah = acakUrut([...new Set(daftar.filter((x) => x !== benar))]).slice(0, 3);
  return [kode, tanya, benar, ...salah];
}
function pecahanStr(p, q) { const g = fpb(p, q); p /= g; q /= g; return q === 1 ? String(p) : `${p}/${q}`; }
function romawi(n) {
  const t = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = ''; for (const [v, r] of t) while (n >= v) { s += r; n -= v; } return s;
}

// ---------- Data untuk soal buatan ----------
const KOSAKATA = [ // [inggris, indonesia, kelas minimal]
  ['cat', 'kucing', 1], ['dog', 'anjing', 1], ['bird', 'burung', 1], ['fish', 'ikan', 1], ['red', 'merah', 1], ['blue', 'biru', 1], ['green', 'hijau', 1], ['yellow', 'kuning', 1],
  ['book', 'buku', 1], ['bag', 'tas', 1], ['ball', 'bola', 1], ['eye', 'mata', 1], ['hand', 'tangan', 1], ['nose', 'hidung', 1], ['mother', 'ibu', 1], ['father', 'ayah', 1],
  ['apple', 'apel', 2], ['banana', 'pisang', 2], ['orange', 'jeruk', 2], ['chair', 'kursi', 2], ['table', 'meja', 2], ['door', 'pintu', 2], ['window', 'jendela', 2], ['sister', 'kakak/adik perempuan', 2],
  ['brother', 'kakak/adik laki-laki', 2], ['white', 'putih', 2], ['black', 'hitam', 2], ['big', 'besar', 2], ['small', 'kecil', 2], ['happy', 'senang', 2], ['sad', 'sedih', 2], ['rabbit', 'kelinci', 2],
  ['teacher', 'guru', 3], ['student', 'siswa', 3], ['library', 'perpustakaan', 3], ['kitchen', 'dapur', 3], ['bedroom', 'kamar tidur', 3], ['garden', 'kebun', 3], ['elephant', 'gajah', 3], ['monkey', 'monyet', 3],
  ['tiger', 'harimau', 3], ['Monday', 'Senin', 3], ['Tuesday', 'Selasa', 3], ['Wednesday', 'Rabu', 3], ['Thursday', 'Kamis', 3], ['Saturday', 'Sabtu', 3], ['Sunday', 'Minggu', 3], ['hungry', 'lapar', 3],
  ['doctor', 'dokter', 4], ['farmer', 'petani', 4], ['police officer', 'polisi', 4], ['market', 'pasar', 4], ['hospital', 'rumah sakit', 4], ['river', 'sungai', 4], ['mountain', 'gunung', 4], ['beach', 'pantai', 4],
  ['January', 'Januari', 4], ['August', 'Agustus', 4], ['rainy', 'hujan', 4], ['sunny', 'cerah', 4], ['cloudy', 'berawan', 4], ['thirsty', 'haus', 4], ['tired', 'lelah', 4], ['sick', 'sakit', 4],
  ['delicious', 'lezat', 5], ['expensive', 'mahal', 5], ['cheap', 'murah', 5], ['beautiful', 'indah', 5], ['dangerous', 'berbahaya', 5], ['careful', 'hati-hati', 5], ['honest', 'jujur', 5], ['brave', 'berani', 5],
  ['healthy', 'sehat', 5], ['vegetable', 'sayur', 5], ['breakfast', 'sarapan', 5], ['village', 'desa', 5], ['bridge', 'jembatan', 5], ['airport', 'bandara', 5], ['shoulder', 'bahu', 5], ['knee', 'lutut', 5],
  ['environment', 'lingkungan', 6], ['neighbour', 'tetangga', 6], ['holiday', 'liburan', 6], ['museum', 'museum', 0], ['achievement', 'prestasi', 6], ['knowledge', 'pengetahuan', 6], ['invitation', 'undangan', 6], ['recipe', 'resep', 6],
  ['weather', 'cuaca', 6], ['journey', 'perjalanan', 6], ['planet', 'planet', 0], ['continent', 'benua', 6], ['ocean', 'samudra', 6], ['island', 'pulau', 6], ['harvest', 'panen', 6], ['pollution', 'polusi', 6],
].filter((k) => k[2] > 0);
const LAMPAU = [['go', 'went'], ['eat', 'ate'], ['drink', 'drank'], ['see', 'saw'], ['make', 'made'], ['buy', 'bought'], ['swim', 'swam'], ['write', 'wrote'], ['read', 'read'], ['run', 'ran'], ['sing', 'sang'], ['take', 'took'], ['give', 'gave'], ['come', 'came'], ['sleep', 'slept'], ['play', 'played'], ['visit', 'visited'], ['cook', 'cooked'], ['study', 'studied'], ['watch', 'watched']];
const SALAH_LAMPAU = { go: ['goed', 'goes', 'going'], eat: ['eated', 'eats', 'eating'], drink: ['drinked', 'drinks', 'drunk'], see: ['seed', 'sees', 'seeing'], make: ['maked', 'makes', 'making'], buy: ['buyed', 'buys', 'buying'], swim: ['swimmed', 'swims', 'swimming'], write: ['writed', 'writes', 'writing'], read: ['readed', 'reads', 'reading'], run: ['runned', 'runs', 'running'], sing: ['singed', 'sings', 'singing'], take: ['taked', 'takes', 'taking'], give: ['gived', 'gives', 'giving'], come: ['comed', 'comes', 'coming'], sleep: ['sleeped', 'sleeps', 'sleeping'], play: ['plaied', 'plays', 'playing'], visit: ['visitted', 'visits', 'visiting'], cook: ['cookt', 'cooks', 'cooking'], study: ['studyed', 'studies', 'studying'], watch: ['watchs', 'watches', 'watching'] };
const ANTONIM = [ // [kata, lawan, kelas minimal]
  ['besar', 'kecil', 1], ['panjang', 'pendek', 1], ['pagi', 'sore', 1], ['panas', 'dingin', 1], ['siang', 'malam', 1], ['naik', 'turun', 1], ['buka', 'tutup', 1], ['atas', 'bawah', 1],
  ['rajin', 'malas', 2], ['bersih', 'kotor', 2], ['berat', 'ringan', 2], ['terang', 'gelap', 2], ['cepat', 'lambat', 2], ['tua', 'muda', 2], ['basah', 'kering', 2], ['gemuk', 'kurus', 2],
  ['jauh', 'dekat', 3], ['luas', 'sempit', 3], ['kasar', 'halus', 3], ['mahal', 'murah', 3], ['tajam', 'tumpul', 3], ['ramai', 'sepi', 3], ['kaya', 'miskin', 3], ['lebar', 'sempit', 3],
  ['jujur', 'bohong', 4], ['berani', 'takut', 4], ['maju', 'mundur', 4], ['lapar', 'kenyang', 4], ['sulit', 'mudah', 4], ['awal', 'akhir', 4], ['benci', 'cinta', 4], ['pasang', 'surut', 4],
  ['hemat', 'boros', 5], ['pemurah', 'kikir', 5], ['modern', 'tradisional', 5], ['impor', 'ekspor', 5], ['optimis', 'pesimis', 5], ['sukses', 'gagal', 5], ['khusus', 'umum', 5], ['statis', 'dinamis', 5],
  ['abstrak', 'konkret', 6], ['mayoritas', 'minoritas', 6], ['produktif', 'konsumtif', 6], ['positif', 'negatif', 6], ['subjektif', 'objektif', 6], ['maksimal', 'minimal', 6], ['permanen', 'sementara', 6], ['vertikal', 'horizontal', 6],
];
const SINONIM = [ // [kata, persamaan, kelas minimal]
  ['pandai', 'pintar', 2], ['gembira', 'senang', 2], ['indah', 'cantik', 2], ['cepat', 'lekas', 3], ['ayah', 'bapak', 2], ['ibu', 'bunda', 2], ['murid', 'siswa', 3],
  ['hening', 'sunyi', 4], ['lezat', 'enak', 3], ['hadiah', 'kado', 3], ['bohong', 'dusta', 4], ['wafat', 'meninggal', 4], ['sahabat', 'teman', 3], ['badan', 'tubuh', 3],
  ['senantiasa', 'selalu', 5], ['kendala', 'hambatan', 5], ['kontribusi', 'sumbangan', 6], ['akurat', 'tepat', 6], ['bencana', 'musibah', 5], ['upaya', 'usaha', 5], ['jenaka', 'lucu', 5],
  ['fakta', 'kenyataan', 6], ['mufakat', 'sepakat', 6], ['nirmala', 'bersih', 6], ['lantas', 'kemudian', 6], ['dampak', 'akibat', 6],
];
const PROVINSI = [ // provinsi dan ibu kotanya (kelas 4 ke atas)
  ['Aceh', 'Banda Aceh'], ['Sumatera Utara', 'Medan'], ['Sumatera Barat', 'Padang'], ['Riau', 'Pekanbaru'], ['Kepulauan Riau', 'Tanjungpinang'], ['Sumatera Selatan', 'Palembang'],
  ['Kepulauan Bangka Belitung', 'Pangkalpinang'], ['Lampung', 'Bandar Lampung'], ['Jawa Barat', 'Bandung'], ['Banten', 'Serang'], ['Jawa Tengah', 'Semarang'], ['Jawa Timur', 'Surabaya'],
  ['Bali', 'Denpasar'], ['Nusa Tenggara Barat', 'Mataram'], ['Nusa Tenggara Timur', 'Kupang'], ['Kalimantan Barat', 'Pontianak'], ['Kalimantan Tengah', 'Palangka Raya'], ['Kalimantan Timur', 'Samarinda'],
  ['Kalimantan Utara', 'Tanjung Selor'], ['Sulawesi Utara', 'Manado'], ['Sulawesi Tengah', 'Palu'], ['Sulawesi Barat', 'Mamuju'], ['Sulawesi Selatan', 'Makassar'], ['Sulawesi Tenggara', 'Kendari'],
  ['Maluku', 'Ambon'], ['Maluku Utara', 'Sofifi'], ['Papua', 'Jayapura'], ['Papua Barat', 'Manokwari'],
];
const HEWAN_MAKAN = [['sapi', 'herbivora'], ['kambing', 'herbivora'], ['kuda', 'herbivora'], ['kelinci', 'herbivora'], ['jerapah', 'herbivora'], ['rusa', 'herbivora'], ['harimau', 'karnivora'], ['singa', 'karnivora'], ['buaya', 'karnivora'], ['elang', 'karnivora'], ['serigala', 'karnivora'], ['hiu', 'karnivora'], ['ayam', 'omnivora'], ['tikus', 'omnivora'], ['beruang', 'omnivora'], ['monyet', 'omnivora'], ['bebek', 'omnivora']];
const PLANET = ['Merkurius', 'Venus', 'Bumi', 'Mars', 'Jupiter', 'Saturnus', 'Uranus', 'Neptunus'];
const URUTAN = ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima', 'keenam', 'ketujuh', 'kedelapan'];
const LAMBANG_SILA = ['bintang', 'rantai', 'pohon beringin', 'kepala banteng', 'padi dan kapas'];
const BUNYI_SILA = ['Ketuhanan Yang Maha Esa', 'Kemanusiaan yang adil dan beradab', 'Persatuan Indonesia', 'Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan', 'Keadilan sosial bagi seluruh rakyat Indonesia'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

// ---------- Generator umum (bukan matematika) ----------
const kosakata = (k) => KOSAKATA.filter((x) => x[2] <= k);
const GEN_UMUM = [
  { min: 1, f: (k) => { const d = kosakata(k); const w = pilih(d); return soalTeks('BING', `"${w[0]}" artinya ...`, w[1], d.map((x) => x[1])); } },
  { min: 2, f: (k) => { const d = kosakata(k); const w = pilih(d); return soalTeks('BING', `Bahasa Inggris dari "${w[1]}" adalah ...`, w[0], d.map((x) => x[0])); } },
  { min: 5, f: () => { const [v, p] = pilih(LAMPAU); return ['BING', `Bentuk lampau (past tense) dari kata kerja "${v}" adalah ...`, p, ...SALAH_LAMPAU[v]]; } },
  { min: 1, f: (k) => { const d = ANTONIM.filter((x) => x[2] <= k); const [a, b] = pilih(d); return soalTeks('BIN', `Lawan kata "${a}" adalah ...`, b, d.flatMap((x) => [x[0], x[1]]).filter((x) => x !== a)); } },
  { min: 2, f: (k) => { const d = SINONIM.filter((x) => x[2] <= k); const [a, b] = pilih(d); return soalTeks('BIN', `Persamaan kata (sinonim) "${a}" adalah ...`, b, SINONIM.map((x) => x[1]).filter((x) => x !== a)); } },
  { min: 1, f: () => { const i = acak(0, 6), n = acak(1, 3); return soalTeks('IPAS', `${n} hari sesudah hari ${HARI[i]} adalah hari ...`, HARI[(i + n) % 7], HARI); } },
  { min: 2, f: () => { const i = acak(0, 11); return soalTeks('IPAS', `Bulan sesudah ${BULAN[i]} adalah ...`, BULAN[(i + 1) % 12], BULAN); } },
  { min: 3, f: () => { const i = acak(0, 11); return soalTeks('IPAS', `${BULAN[i]} adalah bulan ke- ...`, String(i + 1), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']); } },
  { min: 2, f: () => { const i = acak(0, 4); return soalTeks('PP', `Lambang sila ${URUTAN[i]} Pancasila adalah ...`, LAMBANG_SILA[i], LAMBANG_SILA); } },
  { min: 3, f: () => { const i = acak(0, 4); return soalTeks('PP', `Gambar ${LAMBANG_SILA[i]} pada Garuda Pancasila melambangkan sila ke- ...`, String(i + 1), ['1', '2', '3', '4', '5']); } },
  { min: 4, f: () => { const i = acak(0, 4); return soalTeks('PP', `Bunyi sila ${URUTAN[i]} Pancasila adalah ...`, BUNYI_SILA[i], BUNYI_SILA); } },
  { min: 3, f: () => { const [h, j] = pilih(HEWAN_MAKAN); return ['IPAS', `Berdasarkan jenis makanannya, ${h} termasuk hewan ...`, j, ...['herbivora', 'karnivora', 'omnivora', 'insektivora'].filter((x) => x !== j)]; } },
  { min: 4, f: () => { const [p, ib] = pilih(PROVINSI); return soalTeks('IPAS', `Ibu kota provinsi ${p} adalah ...`, ib, PROVINSI.map((x) => x[1])); } },
  { min: 4, f: () => { const [p, ib] = pilih(PROVINSI); return soalTeks('IPAS', `${ib} adalah ibu kota provinsi ...`, p, PROVINSI.map((x) => x[0])); } },
  { min: 6, f: () => { const i = acak(0, 7); return soalTeks('IPAS', `Planet urutan ${URUTAN[i]} dari Matahari adalah ...`, PLANET[i], PLANET); } },
  { min: 6, f: () => { const i = acak(0, 7); return soalTeks('IPAS', `${PLANET[i]} adalah planet urutan ke- ... dari Matahari.`, String(i + 1), ['1', '2', '3', '4', '5', '6', '7', '8']); } },
];

// ---------- Generator Matematika (makin sulit sesuai t) ----------
const GENERATOR = {
  1: [
    (t) => { const m = skala(t, 10, 20); const a = acak(1, m - 1), b = acak(1, m - a); return soalAngka(`${a} + ${b} = ...`, a + b, 3); },
    (t) => { const m = skala(t, 10, 20); const a = acak(3, m), b = acak(1, a); return soalAngka(`${a} − ${b} = ...`, a - b, 3); },
    (t) => { const n = acak(3, skala(t, 8, 15)); const e = pilih(['⭐', '🍎', '🐟', '🚀', '🎈', '🌸', '🐞']); return soalAngka(`Ada berapa ${e} di sini?\n${e.repeat(n)}`, n, 2); },
    (t) => { const a = acak(1, skala(t, 20, 99)); return soalAngka(`Bilangan sesudah ${a} adalah ...`, a + 1, 2); },
    (t) => { const a = acak(2, skala(t, 20, 100)); return soalAngka(`Bilangan sebelum ${a} adalah ...`, a - 1, 2); },
    (t) => { const a = acak(1, 9), c = acak(a + 1, skala(t, 10, 20)); return soalAngka(`${a} + ... = ${c}`, c - a, 2); },
    (t) => { const m = skala(t, 20, 99); const s = new Set(); while (s.size < 4) s.add(acak(1, m)); const d = [...s]; return unik('MTK', `Bilangan paling besar di antara ${d.join(', ')} adalah ...`, Math.max(...d), d); },
    (t) => { if (t < 0.4) return null; const a = acak(1, 9), b = acak(1, 9), c = acak(1, 20 - a - b > 0 ? Math.min(9, 20 - a - b) : 1); return soalAngka(`${a} + ${b} + ${c} = ...`, a + b + c, 2); },
  ],
  2: [
    (t) => { const a = acak(10, skala(t, 50, 499)), b = acak(5, skala(t, 39, 399)); return soalAngka(`${fmt(a)} + ${fmt(b)} = ...`, a + b, 10); },
    (t) => { const a = acak(30, skala(t, 99, 999)), b = acak(5, a - 5); return soalAngka(`${fmt(a)} − ${fmt(b)} = ...`, a - b, 10); },
    (t) => { const a = acak(2, skala(t, 5, 10)), b = acak(2, 10); return soalAngka(`${a} × ${b} = ...`, a * b, a); },
    (t) => { const b = acak(2, skala(t, 3, 5)), h = acak(2, 10); return soalAngka(`${b * h} : ${b} = ...`, h, 2); },
    (t) => { const n = acak(2, skala(t, 5, 9)), k = acak(2, 6); return soalAngka(`Ada ${n} kotak. Setiap kotak berisi ${k} kue. Jumlah kue ada ...`, n * k, k); },
    (t) => { const a = acak(100, 998); const r = Math.floor(a / 100), p = Math.floor(a / 10) % 10, s1 = a % 10; const tempat = pilih([['ratusan', r], ['puluhan', p], ['satuan', s1]]); return soalAngka(`Pada bilangan ${a}, angka pada tempat ${tempat[0]} adalah ...`, tempat[1], 1); },
    (t) => { const x = acak(1, skala(t, 5, 9)) * 1000, y = acak(1, 9) * (t > 0.5 ? 500 : 1000); return soalAngka(`Rp${fmt(x)} + Rp${fmt(y)} = Rp...`, x + y, 1000); },
    (t) => { const j = acak(1, skala(t, 2, 5)); return soalAngka(`${j} jam = ... menit`, j * 60, 30); },
  ],
  3: [
    (t) => { const a = acak(2, 10), b = acak(2, 10); return soalAngka(`${a} × ${b} = ...`, a * b, a); },
    (t) => { if (t < 0.4) return null; const a = acak(11, skala(t, 20, 99)), b = acak(2, 9); return soalAngka(`${a} × ${b} = ...`, a * b, 10); },
    (t) => { const b = acak(2, 10), h = acak(2, skala(t, 10, 20)); return soalAngka(`${b * h} : ${b} = ...`, h, 2); },
    (t) => { const a = acak(100, skala(t, 600, 6000)), b = acak(100, skala(t, 399, 3999)); return soalAngka(`${fmt(a)} + ${fmt(b)} = ...`, a + b, 100); },
    (t) => { const a = acak(400, skala(t, 999, 9999)), b = acak(100, a - 50); return soalAngka(`${fmt(a)} − ${fmt(b)} = ...`, a - b, 100); },
    (t) => { const p = acak(3, skala(t, 9, 20)), l = acak(2, p); return soalAngka(`Keliling persegi panjang dengan panjang ${p} cm dan lebar ${l} cm adalah ...`, 2 * (p + l), p, ' cm'); },
    (t) => { if (t < 0.3) return null; const s = acak(2, skala(t, 6, 12)); return soalAngka(`Luas persegi dengan sisi ${s} cm adalah ...`, s * s, s, ' cm²'); },
    (t) => { const a = acak(2, 6), b = acak(a + 1, skala(t, 8, 12)); return ['MTK', `Pecahan yang lebih besar adalah ...`, `1/${a}`, `1/${b}`, `1/${b + 1}`, `1/${b + 2}`]; },
    (t) => { const m = acak(1, skala(t, 3, 9)); return soalAngka(`${m} menit = ... detik`, m * 60, 30); },
  ],
  4: [
    (t) => { const a = acak(12, skala(t, 99, 999)), b = acak(3, 9); return soalAngka(`${fmt(a)} × ${b} = ...`, a * b, 10); },
    (t) => { if (t < 0.5) return null; const a = acak(12, 99), b = acak(11, 49); return soalAngka(`${a} × ${b} = ...`, a * b, 10); },
    (t) => { const b = acak(3, 9), h = acak(12, skala(t, 99, 999)); return soalAngka(`${fmt(b * h)} : ${b} = ...`, h, 10); },
    (t) => { const q = pilih([5, 6, 7, 8, 9, 10, 12]); const a = acak(1, q - 2), b = acak(1, q - 1 - a); const benar = pecahanStr(a + b, q);
      const salah = [...new Set([`${a + b}/${q + q}`, pecahanStr(a + b + 1, q), pecahanStr(Math.max(1, a + b - 1), q), `${a * b}/${q}`, `${a + b + 2}/${q}`])].filter((x) => x !== benar);
      return ['MTK', `${a}/${q} + ${b}/${q} = ...`, benar, ...salah.slice(0, 3)]; },
    (t) => { const a = acak(2, skala(t, 6, 15)), b = acak(a + 1, skala(t, 10, 24)); return soalAngka(`KPK dari ${a} dan ${b} adalah ...`, kpk(a, b), a); },
    (t) => { const g = acak(2, skala(t, 6, 12)), a = g * acak(2, 6), b = g * acak(2, 7); if (a === b) return null; return soalAngka(`FPB dari ${a} dan ${b} adalah ...`, fpb(a, b), 2); },
    (t) => { const keRatus = t > 0.5 && Math.random() < 0.5; const n = acak(11, skala(t, 989, 9989)); const u = keRatus ? 100 : 10; const r = Math.round(n / u) * u;
      return unik('MTK', `${fmt(n)} dibulatkan ke ${keRatus ? 'ratusan' : 'puluhan'} terdekat menjadi ...`, r, [r + u, r - u, Math.floor(n / u) * u === r ? r + u : Math.floor(n / u) * u, n]); },
    (t) => { const n = acak(4, skala(t, 20, 99)); const benar = romawi(n); return soalTeks('MTK', `Angka Romawi untuk ${n} adalah ...`, benar, [romawi(n + 1), romawi(Math.max(1, n - 1)), romawi(n + 10), romawi(n + 5), romawi(Math.max(1, n - 10))]); },
    (t) => { const n = acak(4, skala(t, 20, 99)); return soalAngka(`Lambang bilangan Romawi ${romawi(n)} bernilai ...`, n, 10); },
    (t) => { const p = acak(4, skala(t, 12, 30)), l = acak(2, p - 1); return soalAngka(`Luas persegi panjang dengan panjang ${p} cm dan lebar ${l} cm adalah ...`, p * l, p, ' cm²'); },
  ],
  5: [
    (t) => { const pasang = t < 0.5 ? [[2, 4], [2, 3], [3, 6], [4, 8], [2, 6]] : [[3, 4], [4, 6], [5, 10], [3, 5], [6, 8], [4, 5], [2, 7]];
      const [b, d] = pilih(pasang); const a = acak(1, b - 1), c = acak(1, d - 1); const benar = pecahanStr(a * d + c * b, b * d);
      const salah = [...new Set([pecahanStr(a + c, b + d), `${a + c}/${b * d}`, pecahanStr(a * d + c * b + 1, b * d), pecahanStr(a * c, b * d), `${a + c}/${Math.max(b, d)}`])].filter((s) => s !== benar);
      return ['MTK', `${a}/${b} + ${c}/${d} = ...`, benar, ...salah.slice(0, 3)]; },
    (t) => { const p = pilih(t < 0.5 ? [10, 20, 25, 50] : [5, 15, 30, 40, 60, 75, 80]); const n = pilih([20, 40, 60, 80, 100, 120, 200, 400, 500, 600, 800]); const j = (p * n) / 100; if (!Number.isInteger(j)) return null; return soalAngka(`${p}% dari ${n} adalah ...`, j, 5); },
    (t) => { const s = acak(2, skala(t, 6, 15)); return soalAngka(`Volume kubus dengan rusuk ${s} cm adalah ...`, s * s * s, s * s, ' cm³'); },
    (t) => { const p = acak(3, skala(t, 10, 25)), l = acak(2, skala(t, 6, 15)), tg = acak(2, skala(t, 5, 12)); return soalAngka(`Volume balok dengan panjang ${p} cm, lebar ${l} cm, dan tinggi ${tg} cm adalah ...`, p * l * tg, p * l, ' cm³'); },
    (t) => { const v = pilih([40, 50, 60, 70, 80]), w = acak(2, skala(t, 3, 6)); return t > 0.5 && Math.random() < 0.5
      ? soalAngka(`Jarak ${v * w} km ditempuh dengan kecepatan ${v} km/jam. Waktu yang diperlukan adalah ...`, w, 1, ' jam')
      : soalAngka(`Mobil melaju ${v} km/jam selama ${w} jam. Jarak yang ditempuh adalah ...`, v * w, v, ' km'); },
    (t) => { const a = acak(11, skala(t, 49, 499)) / 10, b = acak(11, skala(t, 49, 499)) / 10; const j = Math.round((a + b) * 10) / 10;
      return ['MTK', `${fmt(a)} + ${fmt(b)} = ...`, fmt(j), fmt(Math.round((j + 1) * 10) / 10), fmt(Math.round((j - 0.1) * 10) / 10), fmt(Math.round((j + 0.2) * 10) / 10)]; },
    (t) => { if (t < 0.4) return null; const sk = pilih([100000, 200000, 250000, 500000]), cm = acak(2, 12); return soalAngka(`Jarak dua kota pada peta berskala 1 : ${fmt(sk)} adalah ${cm} cm. Jarak sebenarnya adalah ...`, (sk * cm) / 100000, 1, ' km'); },
    (t) => { if (t < 0.5) return null; const d = pilih([2, 3, 4, 5, 6]), w = acak(2, 10); return soalAngka(`Air mengalir dengan debit ${d} liter/detik selama ${w} detik. Volume air yang mengalir adalah ...`, d * w, d, ' liter'); },
  ],
  6: [
    (t) => { const m = skala(t, 15, 60); const a = acak(-m, m), b = acak(-m, m); const bs = b < 0 ? `(${b})` : `${b}`; return soalAngka(`${a} + ${bs} = ...`, a + b, 2, '', true); },
    (t) => { const a = acak(-10, skala(t, 20, 60)), b = acak(5, skala(t, 25, 60)); return soalAngka(`${a} − ${b} = ...`, a - b, 2, '', true); },
    (t) => { if (t < 0.4) return null; const a = acak(-12, 12), b = acak(-9, 9); if (!a || !b) return null; return soalAngka(`${a < 0 ? `(${a})` : a} × ${b < 0 ? `(${b})` : b} = ...`, a * b, 2, '', true); },
    (t) => { const a = acak(2, 20), b = acak(2, 9), c = acak(2, 9); return unik('MTK', `${a} + ${b} × ${c} = ...`, a + b * c, [(a + b) * c, a + b + c, a + b * c + 1, a + b * c - 1]); },
    (t) => { if (t < 0.5) return null; const a = acak(2, 12), b = acak(2, 12), c = acak(2, 6), d = acak(1, 20); return unik('MTK', `(${a} + ${b}) × ${c} − ${d} = ...`, (a + b) * c - d, [a + b * c - d, (a + b) * (c - d) > 0 ? (a + b) * (c - d) : 7, (a + b) * c + d]); },
    (t) => { const n = acak(4, skala(t, 15, 30)); return soalAngka(`√${n * n} = ...`, n, 2); },
    (t) => { const n = acak(2, skala(t, 6, 12)); return t > 0.6 && Math.random() < 0.5 ? soalAngka(`∛${fmt(n * n * n)} = ...`, n, 2) : soalAngka(`${n}³ = ...`, n * n * n, n * n); },
    (t) => { const jml = skala(t, 4, 6); const base = acak(60, 90); const nilai = Array.from({ length: jml - 1 }, () => base + acak(-6, 6)); nilai.push(jml * base - nilai.reduce((a, b) => a + b, 0));
      return soalAngka(`Rata-rata dari ${nilai.join(', ')} adalah ...`, base, 3); },
    (t) => { const r = pilih(t < 0.5 ? [7, 14] : [7, 14, 21, 28, 35]); return Math.random() < 0.5
      ? soalAngka(`Keliling lingkaran dengan jari-jari ${r} cm adalah ... (π = 22/7)`, (2 * 22 * r) / 7, 11, ' cm')
      : soalAngka(`Luas lingkaran dengan jari-jari ${r} cm adalah ... (π = 22/7)`, (22 * r * r) / 7, 22, ' cm²'); },
    (t) => { if (t < 0.5) return null; const r = pilih([7, 14]), tg = acak(2, 20); return soalAngka(`Volume tabung dengan jari-jari ${r} cm dan tinggi ${tg} cm adalah ... (π = 22/7)`, (22 * r * r * tg) / 7, 154, ' cm³'); },
    (t) => { const n = skala(t, 5, 9); const data = Array.from({ length: n }, () => acak(5, 10)); const hit = {}; data.forEach((x) => { hit[x] = (hit[x] || 0) + 1; });
      const maks = Math.max(...Object.values(hit)); const modus = Object.keys(hit).filter((k) => hit[k] === maks); if (modus.length !== 1) return null;
      return soalAngka(`Modus dari data ${data.join(', ')} adalah ...`, Number(modus[0]), 1); },
    (t) => { if (t < 0.6) return null; const a = pilih([2, 3, 4, 5, 6]), b = pilih([4, 6, 8, 9, 10]), c = pilih([3, 5, 12, 15]); return soalAngka(`KPK dari ${a}, ${b}, dan ${c} adalah ...`, kpk(kpk(a, b), c), a); },
  ],
};

// ---------- Pengambil soal ----------
// level 1–50 menentukan kesulitan:
//  • angka pada soal Matematika makin besar dan langkahnya makin banyak
//  • level 1–15 boleh memakai soal pengulangan dari kelas sebelumnya (lebih mudah)
//  • level 36–50 memakai juga "Soal Tantangan" dari kelas di atasnya
// "sudah" berisi kunci soal yang pernah keluar; soal yang sama tidak pernah diberikan lagi.
export const kunciSoal = (tanya, benar) => {
  let h = 5381; const s = tanya + '|' + benar;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};
export function tingkatLevel(level) { return level <= 15 ? 1 : level <= 35 ? 2 : 3; }

export function ambilSoal(kelas, level = 1, sudah = new Set()) {
  kelas = Math.min(6, Math.max(1, kelas | 0));
  level = Math.min(50, Math.max(1, level | 0));
  const t = (level - 1) / 49;
  const tingkat = tingkatLevel(level);
  // kolam soal bank sesuai tingkat
  const kolam = [];
  const tambah = (k, label) => { if (BANK[k]) BANK[k].forEach((q) => kolam.push({ q, label, k })); };
  tambah(kelas, '');
  if (tingkat === 1 && kelas > 1) tambah(kelas - 1, 'Pengulangan');
  if (tingkat === 3 && kelas < 6) tambah(kelas + 1, 'Soal Tantangan');
  const bankSisa = kolam.filter((x) => !sudah.has(kunciSoal(x.q[1], x.q[2])));
  const genKelas = (tingkat === 3 && kelas < 6 && Math.random() < 0.3) ? kelas + 1 : kelas;
  const umum = GEN_UMUM.filter((g) => g.min <= kelas);
  let mentah = null, label = '';
  const coba = (fn) => { for (let i = 0; i < 25; i++) { const q = fn(); if (q && !sudah.has(kunciSoal(q[1], q[2]))) return q; } return null; };
  const r = Math.random();
  if (bankSisa.length && r < 0.45) { const x = pilih(bankSisa); mentah = x.q; label = x.label; }
  else if (r < 0.75) { mentah = coba(() => pilih(GENERATOR[genKelas])(t)); if (mentah && genKelas !== kelas) label = 'Soal Tantangan'; }
  else mentah = coba(() => pilih(umum).f(kelas));
  // cadangan bila jenis yang dipilih sudah habis
  if (!mentah && bankSisa.length) { const x = pilih(bankSisa); mentah = x.q; label = x.label; }
  if (!mentah) mentah = coba(() => pilih(GENERATOR[kelas])(t));
  if (!mentah) mentah = coba(() => pilih(umum).f(kelas));
  if (!mentah) mentah = coba(() => pilih(GENERATOR[Math.min(6, kelas + 1)])(Math.min(1, t + 0.3)));
  if (!mentah) mentah = pilih(GENERATOR[kelas])(1) || BANK[kelas][0]; // sangat jarang: semua soal sudah keluar
  const [kode, tanya, benar, ...salah] = mentah;
  const pilihan = [benar, ...salah.slice(0, 3)].sort(() => Math.random() - 0.5);
  return { mapel: MAPEL[kode], tanya, pilihan, benar: pilihan.indexOf(benar), jawaban: benar, kunci: kunciSoal(tanya, benar), label, tingkat };
}

// Untuk pengujian
export const _uji = { BANK, GENERATOR, GEN_UMUM };
