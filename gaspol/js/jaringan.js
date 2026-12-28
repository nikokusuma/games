// Ruang main bersama lewat WebRTC (PeerJS). Tuan rumah menjadi pusat; pemain lain dan HP-stik tersambung kepadanya.
// Uji lokal: ?peerhost=localhost&peerport=9000&peerice=0
import { Peer } from 'peerjs';
const AWALAN = 'gaspol-nusantara-v1-', HURUF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const RESMI = 'https://nikokusuma.github.io/games/gaspol/';
const DIAM = 9000;   // tanpa kabar selama ini berarti sambungan mati (HP terkunci, laptop ditutup)
addEventListener('pagehide', () => peer?.destroy());
let peer = null; export const hubungan = new Map(); // id -> koneksi (di tuan rumah)
function opsi() { const q = new URLSearchParams(location.search), o = { debug: 0 }; if (q.get('peerhost')) Object.assign(o, { host: q.get('peerhost'), port: +q.get('peerport') || 9000, path: '/', secure: false }); if (q.get('peerice') === '0') o.config = { iceServers: [] }; return o; }
const buatKode = () => Array.from({ length: 4 }, () => HURUF[Math.floor(Math.random() * HURUF.length)]).join('');
export const rapikan = (k) => (k || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
export function buka({ masuk, pesan, putus }) {
  return new Promise((ok, gagal) => {
    let coba = 0, jadi = false;
    const mulai = () => {
      const kode = buatKode(), p = new Peer(AWALAN + kode.toLowerCase(), opsi()), batas = setTimeout(() => { if (!jadi) { p.destroy(); gagal(new Error('Server ruang tidak menjawab. Periksa internet, lalu coba lagi.')); } }, 15000);
      p.on('open', () => { if (jadi) return; jadi = true; clearTimeout(batas); peer = p; ok(kode); });
      p.on('connection', (c) => { const id = c.peer; c.on('open', () => { hubungan.set(id, c); masuk?.(id, c.metadata || {}); akhir = Date.now(); jam = setInterval(() => { if (hubungan.get(id) !== c) return clearInterval(jam); if (Date.now() - akhir > DIAM) { h(); c.close(); } else kirimKe(id, { t: 'p' }); }, 1500); }); let akhir = Date.now(), jam; c.on('data', (d) => { akhir = Date.now(); if (d && typeof d === 'object' && d.t !== 'p' && hubungan.has(id)) pesan(id, d); }); const h = () => { if (hubungan.get(id) === c) { hubungan.delete(id); putus?.(id); } }; c.on('close', h); c.on('error', h); c.on('iceStateChanged', (s) => { if (s === 'failed' || s === 'closed') h(); }); });
      p.on('error', (e) => { if (!jadi && e.type === 'unavailable-id' && coba++ < 6) { clearTimeout(batas); p.destroy(); mulai(); } else if (!jadi) { clearTimeout(batas); p.destroy(); gagal(new Error('Ruang belum bisa dibuat. Periksa internet, lalu coba lagi.')); } });
      p.on('disconnected', () => { if (!p.destroyed) setTimeout(() => { try { p.reconnect(); } catch { /* server sinyal belum siap */ } }, 1500); });
    };
    mulai();
  });
}
export function gabung(kode, metadata, { pesan, putus }) {
  return new Promise((ok, gagal) => {
    let jadi = false; kode = rapikan(kode); if (kode.length !== 4) { gagal(new Error('Kode ruang terdiri dari 4 huruf atau angka.')); return; }
    const p = new Peer(opsi()), salah = (m) => { if (jadi) return; jadi = true; clearTimeout(batas); p.destroy(); gagal(new Error(m)); }, batas = setTimeout(() => salah('Tidak tersambung. Pastikan kodenya benar dan kedua perangkat memakai internet.'), 20000);
    p.on('open', () => { const c = p.connect(AWALAN + kode.toLowerCase(), { reliable: true, serialization: 'json', metadata }); let akhir = Date.now(), jam; c.on('open', () => { if (jadi) return; jadi = true; clearTimeout(batas); peer = p; akhir = Date.now(); jam = setInterval(() => { if (sudah || p.destroyed) return clearInterval(jam); if (Date.now() - akhir > DIAM) h(); else if (c.open) c.send({ t: 'p' }); }, 1500); ok({ id: p.id, kirim: (d) => { if (c.open) c.send(d); } }); }); c.on('data', (d) => { akhir = Date.now(); if (d && typeof d === 'object' && d.t !== 'p') pesan(d); }); let sudah = false; const h = () => { if (jadi && !sudah) { sudah = true; clearInterval(jam); if (peer === p) putus?.(); } }; c.on('close', h); c.on('iceStateChanged', (s) => { if (s === 'failed') h(); }); });
    p.on('error', (e) => salah(e.type === 'peer-unavailable' ? `Ruang ${kode} tidak ditemukan. Periksa kodenya.` : 'Tidak bisa tersambung. Periksa internet, lalu coba lagi.'));
  });
}
export const kirimKe = (id, d) => { const c = hubungan.get(id); if (c?.open) try { c.send(d); } catch { /* sambungan baru saja putus */ } };
export const siarkan = (d, kecuali, saring) => { for (const id of hubungan.keys()) if (id !== kecuali && (!saring || saring(id))) kirimKe(id, d); };
export function tutup() { const p = peer; peer = null; hubungan.clear(); if (p) setTimeout(() => p.destroy(), 150); }
