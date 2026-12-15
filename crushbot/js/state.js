// Simpanan pemain Crush Bot (localStorage + akun cloud lewat akun.js).
import { PART, PIALA, JUMLAH_LAGA, laga } from './data.js';

export const GUEST_KEY = 'crushbot_save_v1';
let KEY = GUEST_KEY, lastJson = '';
export const userKey = (u) => 'crushbot_save_u_' + u;
export function setSaveKey(k) { KEY = k || GUEST_KEY; }
export function getSaveKey() { return KEY; }

export function newState() {
  return {
    v: 1, nama: '', namaBot: '', kelas: 0, koin: 150,
    punya: { bodi: ['kumbang'], senjata: ['pendorong'], motor: ['standar'], ban: ['standar'], baterai: ['standar'] },
    pakai: { bodi: 'kumbang', senjata: 'pendorong', motor: 'standar', ban: 'standar', baterai: 'standar', cat: '#d8342c', cat2: '#f2c230' },
    maxLevel: 0,            // jumlah laga turnamen yang sudah dimenangkan (0..24)
    stars: 0,               // total bintang (jumlah bintang terbaik tiap laga)
    bintangLaga: {},        // { indeksLaga: 1..3 }
    duel: { menang: 0, kalah: 0, seri: 0 },
    stat: { laga: 0, menang: 0, ko: 0, ringout: 0, benar: 0, salah: 0, kristal: 0 },
    soalSudah: {},          // { kelas: [kunci soal] } supaya soal tidak berulang
    atur: { suara: true, kontrol: 'arah', bayangan: true, getar: true },
    dibuat: Date.now(),
  };
}
const ARR = (a) => Array.isArray(a) ? a.filter((x) => typeof x === 'string') : [];
/** Rapikan objek simpanan (lokal, impor, atau akun) agar semua kolom ada dan valid. */
export function normalize(o) {
  const n = newState();
  if (!o || typeof o !== 'object') return n;
  for (const k of Object.keys(n)) if (o[k] !== undefined && o[k] !== null && typeof o[k] === typeof n[k]) n[k] = o[k];
  n.punya = Object.assign(newState().punya, o.punya || {});
  for (const k of Object.keys(PART)) {
    n.punya[k] = [...new Set(ARR(n.punya[k]).filter((id) => PART[k][id]))];
    const awal = Object.keys(PART[k]).find((id) => PART[k][id].harga === 0);
    if (!n.punya[k].includes(awal)) n.punya[k].unshift(awal);
  }
  n.pakai = Object.assign(newState().pakai, o.pakai || {});
  for (const k of Object.keys(PART)) if (!n.punya[k].includes(n.pakai[k])) n.pakai[k] = n.punya[k][0];
  if (!/^#[0-9a-f]{6}$/i.test(n.pakai.cat)) n.pakai.cat = '#d8342c';
  if (!/^#[0-9a-f]{6}$/i.test(n.pakai.cat2)) n.pakai.cat2 = '#f2c230';
  n.duel = Object.assign(newState().duel, o.duel || {});
  n.stat = Object.assign(newState().stat, o.stat || {});
  n.atur = Object.assign(newState().atur, o.atur || {});
  n.maxLevel = Math.max(0, Math.min(JUMLAH_LAGA, n.maxLevel | 0));
  n.kelas = Math.max(0, Math.min(6, n.kelas | 0));
  n.koin = Math.max(0, Math.floor(n.koin));
  n.nama = String(n.nama).slice(0, 20); n.namaBot = String(n.namaBot).slice(0, 18);
  n.stars = Object.values(n.bintangLaga || {}).reduce((a, b) => a + (b | 0), 0);
  return n;
}
export function readRaw(key) {
  try { const raw = localStorage.getItem(key); return raw ? normalize(JSON.parse(raw)) : null; } catch (e) { return null; }
}
export function loadState() { return readRaw(KEY) || newState(); }
export function saveState(S) {
  lastJson = JSON.stringify(S);
  try { localStorage.setItem(KEY, lastJson); return true; } catch (e) { return false; }
}
export const lastSaved = () => lastJson;
export function resetAll() { try { localStorage.removeItem(KEY); } catch (e) {} lastJson = ''; }
export function exportSave(S) { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
export function importSave(txt) { try { const o = JSON.parse(decodeURIComponent(escape(atob(txt.trim())))); if (o && o.v) return normalize(o); } catch (e) {} return null; }

/* ---------- ekonomi & kemajuan ---------- */
export const pialaDimenangkan = (S) => {
  let n = 0, i = 0;
  for (const p of PIALA) { i += p.lawan.length; if (S.maxLevel >= i) n++; }
  return n;
};
export const terbuka = (S, kat, id) => pialaDimenangkan(S) >= (PART[kat][id].buka || 0);
export function beli(S, kat, id) {
  const p = PART[kat][id];
  if (!p || S.punya[kat].includes(id)) return { ok: false, pesan: 'Sudah punya.' };
  if (!terbuka(S, kat, id)) return { ok: false, pesan: 'Menangkan ' + PIALA[p.buka - 1].nama + ' dulu.' };
  if (S.koin < p.harga) return { ok: false, pesan: 'Koin belum cukup.' };
  S.koin -= p.harga; S.punya[kat].push(id); S.pakai[kat] = id;
  return { ok: true };
}
/** Catat hasil laga turnamen. Mengembalikan info hadiah. */
export function catatLaga(S, i, menang, bintang, koin) {
  S.stat.laga++; if (menang) S.stat.menang++;
  S.koin += koin;
  const info = { koin, pialaBaru: null, bintangBaru: 0 };
  if (menang) {
    const lama = S.bintangLaga[i] | 0;
    if (bintang > lama) { S.bintangLaga[i] = bintang; info.bintangBaru = bintang - lama; }
    if (i === S.maxLevel) {
      S.maxLevel = i + 1;
      const L = laga(i);
      if (L && L.bos) { const p = PIALA[L.piala]; S.koin += p.hadiah; info.pialaBaru = L.piala; info.koin += p.hadiah; }
    }
  }
  S.stars = Object.values(S.bintangLaga).reduce((a, b) => a + (b | 0), 0);
  return info;
}
export function soalSudah(S, kelas) {
  const a = S.soalSudah[kelas] || (S.soalSudah[kelas] = []);
  return new Set(a);
}
export function catatSoal(S, kelas, kunci) {
  const a = S.soalSudah[kelas] || (S.soalSudah[kelas] = []);
  a.push(kunci); if (a.length > 1500) a.splice(0, a.length - 1500);
}
