// Jaringan main bersama (real-time) lewat WebRTC memakai PeerJS (lib/peerjs.min.js, global Peer).
// Host membuat ruang dengan kode 5 huruf; pemain lain bergabung memakai kode itu.
// Untuk pengujian dapat memakai server sinyal sendiri: ?peerhost=localhost&peerport=9000&peerice=0

const AWALAN = 'defenseearth-v1-';
const HURUF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let peer = null;

function opsiPeer() {
  const q = new URLSearchParams(location.search);
  const o = { debug: 0 };
  if (q.get('peerhost')) {
    o.host = q.get('peerhost');
    o.port = Number(q.get('peerport')) || 9000;
    o.path = q.get('peerpath') || '/';
    o.secure = q.get('peersecure') === '1';
  }
  if (q.get('peerice') === '0') o.config = { iceServers: [] };
  return o;
}
function buatKode() { let s = ''; for (let i = 0; i < 5; i++) s += HURUF[Math.floor(Math.random() * HURUF.length)]; return s; }
const idDariKode = (kode) => AWALAN + kode.toLowerCase();

export function adaPeer() { return typeof window.Peer === 'function'; }

// Membuat ruang. onKoneksi(conn) dipanggil setiap ada pemain yang tersambung.
export function buatRuang(onKoneksi) {
  return new Promise((ok, gagal) => {
    if (!adaPeer()) { gagal(new Error('Modul jaringan tidak termuat.')); return; }
    let coba = 0, terbuka = false;
    const mulai = () => {
      const kode = buatKode();
      const p = new Peer(idDariKode(kode), opsiPeer());
      const batas = setTimeout(() => { if (!terbuka) { p.destroy(); gagal(new Error('Server ruang tidak menjawab. Periksa internet lalu coba lagi.')); } }, 15000);
      p.on('open', () => { terbuka = true; clearTimeout(batas); peer = p; ok(kode); });
      p.on('connection', (c) => {
        c.on('open', () => onKoneksi(c));
      });
      p.on('error', (e) => {
        if (!terbuka && e.type === 'unavailable-id' && coba++ < 6) { clearTimeout(batas); p.destroy(); mulai(); return; }
        if (!terbuka) { clearTimeout(batas); p.destroy(); gagal(new Error('Gagal membuat ruang: ' + (e.type || e.message))); }
        else console.warn('PeerJS', e.type, e);
      });
      p.on('disconnected', () => { if (!p.destroyed) { try { p.reconnect(); } catch (er) { /* abaikan */ } } });
    };
    mulai();
  });
}

// Bergabung ke ruang dengan kode. Menghasilkan koneksi ke host.
export function gabungRuang(kode) {
  return new Promise((ok, gagal) => {
    if (!adaPeer()) { gagal(new Error('Modul jaringan tidak termuat.')); return; }
    kode = (kode || '').trim().toUpperCase();
    if (kode.length !== 5) { gagal(new Error('Kode ruang harus 5 huruf.')); return; }
    let selesai = false;
    const p = new Peer(opsiPeer());
    const batas = setTimeout(() => { if (!selesai) { selesai = true; p.destroy(); gagal(new Error('Tidak bisa tersambung. Periksa kode ruang dan internet.')); } }, 20000);
    p.on('open', () => {
      const c = p.connect(idDariKode(kode), { reliable: true, serialization: 'json' });
      c.on('open', () => { if (selesai) return; selesai = true; clearTimeout(batas); peer = p; ok(c); });
    });
    p.on('error', (e) => {
      if (selesai) { console.warn('PeerJS', e.type, e); return; }
      selesai = true; clearTimeout(batas); p.destroy();
      gagal(new Error(e.type === 'peer-unavailable' ? `Ruang ${kode} tidak ditemukan. Periksa kodenya.` : 'Tidak bisa tersambung: ' + (e.type || e.message)));
    });
  });
}

export function kirim(conn, pesan) {
  if (conn && conn.open) { try { conn.send(pesan); } catch (e) { /* abaikan */ } }
}

export function tutupJaringan() {
  if (peer) { try { peer.destroy(); } catch (e) { /* abaikan */ } }
  peer = null;
}
