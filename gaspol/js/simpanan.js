// Kemajuan pemain di perangkat ini: koin, pembalap dan lintasan yang sudah dibuka, bintang.
import { PEMBALAP } from './data.js';
import { PETUALANGAN } from './cerita.js';
const KUNCI = 'gaspol-petualangan', GRATIS_P = PEMBALAP.filter((p) => !p.harga).map((p) => p.id), GRATIS_L = PETUALANGAN.filter((s) => !s.harga).map((s) => s.id);
const kosong = () => ({ koin: 0, tokoh: [], stage: [], bintang: {}, gagal: {}, dibaca: {} });
export const P = kosong();
const angka = (v, a = 0, b = 1e6) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.floor(+v))) : 0);
try { const d = JSON.parse(localStorage.getItem(KUNCI) || 'null'); if (d) { P.koin = angka(d.koin); P.tokoh = (d.tokoh || []).filter((i) => PEMBALAP.some((q) => q.id === i)); P.stage = (d.stage || []).filter((i) => PETUALANGAN.some((q) => q.id === i)); for (const s of PETUALANGAN) { if (d.bintang?.[s.id]) P.bintang[s.id] = angka(d.bintang[s.id], 0, 7); if (d.gagal?.[s.id]) P.gagal[s.id] = angka(d.gagal[s.id], 0, 99); if (d.dibaca?.[s.id]) P.dibaca[s.id] = 1; } } } catch { /* penyimpanan rusak atau dimatikan */ }
export const catat = () => { try { localStorage.setItem(KUNCI, JSON.stringify(P)); } catch { /* penyimpanan dimatikan */ } };
export const tokohTerbuka = (id) => GRATIS_P.includes(id) || P.tokoh.includes(id);
export const stageTerbuka = (id) => GRATIS_L.includes(id) || P.stage.includes(id);
export const lulus = (id) => !!P.bintang[id];
export const jumlahBintang = (b) => (b & 1) + ((b >> 1) & 1) + ((b >> 2) & 1);
export const rivalSiap = (p) => !p.rival || lulus(p.rival);           // rival baru dijual setelah dikalahkan
export const urutanSampai = () => { const i = PETUALANGAN.findIndex((s) => !lulus(s.id)); return i < 0 ? PETUALANGAN.length - 1 : i; };
export function beli(jenis, id) { const d = jenis === 'tokoh' ? PEMBALAP.find((p) => p.id === id) : PETUALANGAN.find((s) => s.id === id); if (!d || P.koin < d.harga || (jenis === 'tokoh' ? tokohTerbuka(id) || !rivalSiap(d) : stageTerbuka(id))) return false; P.koin -= d.harga; P[jenis === 'tokoh' ? 'tokoh' : 'stage'].push(id); catat(); return true; }
export function tambahKoin(n) { P.koin = Math.min(99999, P.koin + Math.max(0, Math.round(n))); catat(); }
export function ulangDariAwal() { Object.assign(P, kosong()); catat(); }
