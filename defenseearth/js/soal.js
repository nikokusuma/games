// Bank soal Defense Earth — kelas 1 sampai 6, semua mata pelajaran SD.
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

// ---------- Generator soal Matematika ----------
const acak = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pilih = (arr) => arr[Math.floor(Math.random() * arr.length)];
const fmt = (n) => (Number.isInteger(n) ? n.toLocaleString('id-ID') : n.toLocaleString('id-ID', { maximumFractionDigits: 2 }));
const fpb = (a, b) => (b ? fpb(b, a % b) : Math.abs(a));

// Membuat 3 pengecoh angka yang berbeda dari jawaban
function pengecohAngka(jawab, sebaran, bolehNegatif = false, satuan = '') {
  const set = new Set();
  const cand = [jawab + 1, jawab - 1, jawab + 10, jawab - 10, jawab + 2, jawab - 2, jawab * 2, jawab + sebaran, jawab - sebaran];
  for (const c of cand.sort(() => Math.random() - 0.5)) {
    if (c !== jawab && (bolehNegatif || c >= 0) && !set.has(c)) set.add(c);
    if (set.size === 3) break;
  }
  let k = 3;
  while (set.size < 3) { const c = jawab + k; if (!set.has(c) && c !== jawab) set.add(c); k++; }
  return [...set].map((v) => fmt(v) + satuan);
}
const soalAngka = (tanya, jawab, sebaran = 5, satuan = '', neg = false) =>
  ['MTK', tanya, fmt(jawab) + satuan, ...pengecohAngka(jawab, sebaran, neg, satuan)];


// Soal angka dengan pengecoh pilihan sendiri; duplikat dibuang lalu dilengkapi otomatis
function unik(kode, tanya, jawab, kandidat, satuan = '') {
  const set = new Set();
  for (const c of kandidat) { if (c !== jawab && c >= 0 && set.size < 3) set.add(c); }
  let k = 2; while (set.size < 3) { if (jawab + k !== jawab && !set.has(jawab + k)) set.add(jawab + k); k++; }
  return [kode, tanya, fmt(jawab) + satuan, ...[...set].map((v) => fmt(v) + satuan)];
}

function pecahanStr(p, q) { const g = fpb(p, q); p /= g; q /= g; return q === 1 ? String(p) : `${p}/${q}`; }

const GENERATOR = {
  1: [
    () => { const a = acak(1, 10), b = acak(1, 10); return soalAngka(`${a} + ${b} = ...`, a + b, 3); },
    () => { const a = acak(5, 20), b = acak(1, a); return soalAngka(`${a} − ${b} = ...`, a - b, 3); },
    () => { const n = acak(3, 10); const e = pilih(['⭐', '🍎', '🐟', '🚀', '🎈']); return soalAngka(`Ada berapa ${e} di sini?\n${e.repeat(n)}`, n, 2); },
    () => { const a = acak(1, 18); return soalAngka(`Bilangan sesudah ${a} adalah ...`, a + 1, 2); },
    () => { const a = acak(2, 19); return soalAngka(`Bilangan sebelum ${a} adalah ...`, a - 1, 2); },
  ],
  2: [
    () => { const a = acak(10, 60), b = acak(5, 39); return soalAngka(`${a} + ${b} = ...`, a + b, 10); },
    () => { const a = acak(30, 99), b = acak(5, a - 5); return soalAngka(`${a} − ${b} = ...`, a - b, 10); },
    () => { const a = acak(2, 5), b = acak(2, 10); return soalAngka(`${a} × ${b} = ...`, a * b, a); },
    () => { const n = acak(2, 5), k = acak(2, 6); return soalAngka(`Ada ${n} kotak. Setiap kotak berisi ${k} kue. Jumlah kue ada ...`, n * k, k); },
    () => { const a = acak(100, 899); return soalAngka(`Bilangan sesudah ${a} adalah ...`, a + 1, 10); },
  ],
  3: [
    () => { const a = acak(2, 10), b = acak(2, 10); return soalAngka(`${a} × ${b} = ...`, a * b, a); },
    () => { const b = acak(2, 10), h = acak(2, 10); return soalAngka(`${b * h} : ${b} = ...`, h, 2); },
    () => { const a = acak(100, 600), b = acak(100, 399); return soalAngka(`${fmt(a)} + ${fmt(b)} = ...`, a + b, 100); },
    () => { const a = acak(400, 999), b = acak(100, a - 50); return soalAngka(`${fmt(a)} − ${fmt(b)} = ...`, a - b, 100); },
    () => { const p = acak(3, 9), l = acak(2, p); return soalAngka(`Keliling persegi panjang dengan panjang ${p} cm dan lebar ${l} cm adalah ...`, 2 * (p + l), p, ' cm'); },
  ],
  4: [
    () => { const a = acak(12, 99), b = acak(3, 9); return soalAngka(`${a} × ${b} = ...`, a * b, 10); },
    () => { const b = acak(3, 9), h = acak(12, 99); return soalAngka(`${fmt(b * h)} : ${b} = ...`, h, 10); },
    () => { const q = pilih([5, 6, 7, 8, 9, 10, 12]); const a = acak(1, q - 2), b = acak(1, q - 1 - a);
      const benar = pecahanStr(a + b, q);
      const salah = new Set([`${a + b}/${q + q}`, pecahanStr(a + b + 1, q), pecahanStr(Math.max(1, a + b - 1), q), `${a * b}/${q}`]);
      salah.delete(benar); return ['MTK', `${a}/${q} + ${b}/${q} = ...`, benar, ...[...salah].slice(0, 3)]; },
    () => { const pasangan = [[2, 3], [3, 4], [4, 6], [2, 5], [3, 5], [6, 8], [4, 10], [6, 9], [5, 10]]; const [a, b] = pilih(pasangan);
      const k = (a * b) / fpb(a, b); return soalAngka(`KPK dari ${a} dan ${b} adalah ...`, k, a); },
    () => { const pasangan = [[12, 16], [8, 12], [15, 20], [18, 24], [10, 25], [14, 21], [16, 24], [20, 30]]; const [a, b] = pilih(pasangan);
      return soalAngka(`FPB dari ${a} dan ${b} adalah ...`, fpb(a, b), 2); },
    () => { const n = acak(11, 989); const r = Math.round(n / 10) * 10; return unik('MTK', `${fmt(n)} dibulatkan ke puluhan terdekat menjadi ...`, r, [r + 10, r - 10, Math.floor(n / 100) * 100, n, r + 20]); },
  ],
  5: [
    () => { const [a, b, c, d] = pilih([[1, 2, 1, 4], [1, 3, 1, 6], [1, 2, 1, 3], [1, 4, 1, 3], [2, 3, 1, 6], [1, 2, 3, 8], [1, 5, 1, 10], [3, 4, 1, 8]]);
      const benar = pecahanStr(a * d + c * b, b * d);
      const salah = [...new Set([pecahanStr(a + c, b + d), `${a + c}/${b * d}`, pecahanStr(a * d + c * b + 1, b * d), pecahanStr(a * c, b * d)])].filter((s) => s !== benar);
      return ['MTK', `${a}/${b} + ${c}/${d} = ...`, benar, ...salah.slice(0, 3)]; },
    () => { const p = pilih([10, 20, 25, 50, 75]); const n = pilih([20, 40, 60, 80, 100, 120, 200, 400]); return soalAngka(`${p}% dari ${n} adalah ...`, (p * n) / 100, 5); },
    () => { const s = acak(2, 9); return soalAngka(`Volume kubus dengan rusuk ${s} cm adalah ...`, s * s * s, s * s, ' cm³'); },
    () => { const p = acak(3, 10), l = acak(2, 6), t = acak(2, 5); return soalAngka(`Volume balok dengan panjang ${p} cm, lebar ${l} cm, dan tinggi ${t} cm adalah ...`, p * l * t, p * l, ' cm³'); },
    () => { const v = pilih([40, 50, 60, 70, 80]), t = acak(2, 4); return soalAngka(`Mobil melaju ${v} km/jam selama ${t} jam. Jarak yang ditempuh adalah ...`, v * t, v, ' km'); },
    () => { const a = acak(11, 49) / 10, b = acak(11, 49) / 10; const j = Math.round((a + b) * 10) / 10;
      return ['MTK', `${fmt(a)} + ${fmt(b)} = ...`, fmt(j), fmt(Math.round((j + 1) * 10) / 10), fmt(Math.round((j - 0.1) * 10) / 10), fmt(Math.round((j + 0.2) * 10) / 10)]; },
  ],
  6: [
    () => { const a = acak(-15, 15), b = acak(-15, 15); const bs = b < 0 ? `(${b})` : `${b}`; return soalAngka(`${a} + ${bs} = ...`, a + b, 2, '', true); },
    () => { const a = acak(-10, 20), b = acak(5, 25); return soalAngka(`${a} − ${b} = ...`, a - b, 2, '', true); },
    () => { const a = acak(2, 20), b = acak(2, 9), c = acak(2, 9); return unik('MTK', `${a} + ${b} × ${c} = ...`, a + b * c, [(a + b) * c, a + b + c, a + b * c + 1, a + b * c - 1]); },
    () => { const n = acak(4, 20); return soalAngka(`√${n * n} = ...`, n, 2); },
    () => { const n = acak(2, 10); return soalAngka(`${n}³ = ...`, n * n * n, n * n); },
    () => { const base = acak(60, 90); const d = [acak(-5, 5), acak(-5, 5), acak(-5, 5)]; const nilai = [base + d[0], base + d[1], base + d[2]]; nilai.push(4 * base - nilai[0] - nilai[1] - nilai[2]);
      return soalAngka(`Rata-rata dari ${nilai.join(', ')} adalah ...`, base, 3); },
    () => { const r = pilih([7, 14, 21]); return soalAngka(`Keliling lingkaran dengan jari-jari ${r} cm adalah ... (π = 22/7)`, (2 * 22 * r) / 7, 11, ' cm'); },
  ],
};

// Mengambil satu soal acak untuk kelas tertentu. Soal bank tidak diulang sampai semua sudah keluar.
const sudahKeluar = {};
export function ambilSoal(kelas) {
  kelas = Math.min(6, Math.max(1, kelas | 0));
  let mentah;
  if (Math.random() < 0.35) {
    mentah = pilih(GENERATOR[kelas])();
  } else {
    const bank = BANK[kelas];
    if (!sudahKeluar[kelas] || sudahKeluar[kelas].size >= bank.length) sudahKeluar[kelas] = new Set();
    let i; do { i = Math.floor(Math.random() * bank.length); } while (sudahKeluar[kelas].has(i));
    sudahKeluar[kelas].add(i);
    mentah = bank[i];
  }
  const [kode, tanya, benar, ...salah] = mentah;
  const pilihan = [benar, ...salah.slice(0, 3)].sort(() => Math.random() - 0.5);
  return { mapel: MAPEL[kode], tanya, pilihan, benar: pilihan.indexOf(benar), jawaban: benar };
}

// Untuk pengujian: jumlah soal bank per kelas dan semua generator
export const _uji = { BANK, GENERATOR };
