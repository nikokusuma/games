// Pembalap, gokart, item, dan kelas kecepatan. Semua nama dan rancangan asli.
export const VERSI = '1.0.0';
export const PEMBALAP = [
  { id: 'rimba', nama: 'Rimba', jenis: 'Harimau Sumatra', warna: '#e8761b', aksen: '#1d2b53', ket: 'Berani dan lengkap', laju: 0, tarik: 0, belok: 0, bobot: 1.0 },
  { id: 'gading', nama: 'Gading', jenis: 'Gajah Sumatra', warna: '#7c8fa6', aksen: '#d8232a', ket: 'Berat, susah digeser', laju: 0.02, tarik: -0.08, belok: -0.04, bobot: 1.45 },
  { id: 'cila', nama: 'Cila', jenis: 'Kancil', warna: '#b8733a', aksen: '#0f8b6d', ket: 'Lincah di tikungan', laju: -0.012, tarik: 0.1, belok: 0.07, bobot: 0.75 },
  { id: 'komo', nama: 'Komo', jenis: 'Komodo', warna: '#6f8f3c', aksen: '#ffb703', ket: 'Cepat di jalan lurus', laju: 0.016, tarik: -0.04, belok: -0.02, bobot: 1.2 },
  { id: 'tari', nama: 'Tari', jenis: 'Cendrawasih', warna: '#8a3b1e', aksen: '#ffd02e', ket: 'Ringan, cepat melesat', laju: -0.008, tarik: 0.09, belok: 0.04, bobot: 0.7 },
  { id: 'badu', nama: 'Badu', jenis: 'Badak Jawa', warna: '#5f6b78', aksen: '#2ec4b6', ket: 'Tubrukannya mantap', laju: 0.018, tarik: -0.06, belok: -0.03, bobot: 1.5 },
  { id: 'kanti', nama: 'Kanti', jenis: 'Bekantan', warna: '#c9692c', aksen: '#6d3fb0', ket: 'Santai dan seimbang', laju: 0.004, tarik: 0.02, belok: 0.01, bobot: 1.0 },
  { id: 'uli', nama: 'Uli', jenis: 'Tarsius', warna: '#a88a63', aksen: '#ef476f', ket: 'Kecil, paling lincah', laju: -0.016, tarik: 0.12, belok: 0.08, bobot: 0.65 },
];
export const GOKART = [
  { id: 'bemo', nama: 'Bemo', ket: 'Seimbang', laju: 0, tarik: 0, belok: 0 },
  { id: 'jukung', nama: 'Jukung', ket: 'Laju tertinggi', laju: 0.018, tarik: -0.05, belok: -0.02 },
  { id: 'gerobak', nama: 'Gerobak', ket: 'Cepat melesat', laju: -0.012, tarik: 0.1, belok: 0.0 },
  { id: 'kumbang', nama: 'Kumbang', ket: 'Menikung tajam', laju: -0.006, tarik: 0.02, belok: 0.07 },
];
export const ITEM = {
  jamu: { nama: 'Jamu Ngebut', ket: 'Melesat sebentar.', ikon: 'jamu' },
  jamu3: { nama: 'Tiga Jamu', ket: 'Tiga kali melesat.', ikon: 'jamu3', isi: 3 },
  durian: { nama: 'Durian', ket: 'Jatuhkan di belakang. Yang menabrak akan terpeleset.', ikon: 'durian' },
  takraw: { nama: 'Bola Takraw', ket: 'Menggelinding mengejar pembalap di depan.', ikon: 'takraw' },
  payung: { nama: 'Payung', ket: 'Menahan satu serangan.', ikon: 'payung' },
  sate: { nama: 'Asap Sate', ket: 'Kepulan asap menutupi jalan di belakangmu.', ikon: 'sate' },
  angklung: { nama: 'Angklung', ket: 'Getarannya mendorong semua yang dekat.', ikon: 'angklung' },
  layang: { nama: 'Layang-layang', ket: 'Ditarik angin kencang dan kebal 5 detik.', ikon: 'layang' },
};
export const KELAS = [
  { id: 'santai', nama: 'Santai', v: 21, bot: 0.90, ket: 'Untuk pemula' },
  { id: 'seru', nama: 'Seru', v: 25.5, bot: 0.955, ket: 'Pas untuk semua' },
  { id: 'gaspol', nama: 'Gaspol', v: 30, bot: 0.99, ket: 'Kencang sekali' },
];
export const NILAI = [10, 8, 6, 5, 4, 3, 2, 1];
export const WARNA_PEMAIN = ['#ff5a4f', '#2f9bff', '#ffc629', '#27c281'];
export const NAMA_ACAK = ['Kilat', 'Topan', 'Bintang', 'Guntur', 'Pelangi', 'Elang', 'Merapi', 'Samudra', 'Komet', 'Melati', 'Garuda', 'Rinjani', 'Petir', 'Mentari', 'Rajawali', 'Cakrawala', 'Meteor', 'Angin', 'Fajar', 'Ombak'];
