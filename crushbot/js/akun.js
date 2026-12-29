// Akun pemain (username + PIN 4 angka) dengan simpanan di cloud (Supabase).
// Semua akses lewat fungsi RPC (cb_*) di database; tabel tidak bisa dibaca langsung dari browser.
// Progres selalu disimpan lebih dulu di perangkat (localStorage), lalu dikirim ke akun secara berkala.
import * as St from './state.js';

const CFG = Object.assign({ url: '', key: '' }, (typeof window !== 'undefined' && window.CB_CONFIG) || {});
export const AKUN_AKTIF = !!(CFG.url && CFG.key);

const SES = 'crushbot_sesi';
const metaKey = (u) => 'crushbot_meta_u_' + u;
const cadKey = (u) => 'crushbot_cadangan_u_' + u;
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const lsDel = (k) => { try { localStorage.removeItem(k); } catch (e) {} };
const ssGet = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
const ssSet = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} };
const ssDel = (k) => { try { sessionStorage.removeItem(k); } catch (e) {} };

export const USER_RE = /^[a-z0-9_.]{3,20}$/;
export const PIN_RE = /^[0-9]{4,6}$/;          // masuk: PIN kartu akun sekolah 6 angka, akun buatan sendiri 4 angka
export const PIN4_RE = /^[0-9]{4}$/;           // daftar dan ganti PIN di game
export const normUser = (s) => String(s || '').trim().toLowerCase();

const NET_ERR = 'Tidak bisa terhubung ke internet. Progres tetap tersimpan di perangkat ini.';

/** Panggil fungsi database. `args` boleh objek atau teks JSON yang sudah jadi. */
export async function rpc(fn, args, opt = {}) {
  if (!AKUN_AKTIF) return { ok: false, net: true, pesan: 'Akun belum diaktifkan pada game ini.' };
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const to = ctl && !opt.keepalive ? setTimeout(() => ctl.abort(), 15000) : 0;
  try {
    const h = { apikey: CFG.key, 'Content-Type': 'application/json' };
    if (/^eyJ/.test(CFG.key)) h.Authorization = 'Bearer ' + CFG.key; // kunci lama (JWT); kunci sb_publishable_ cukup di header apikey
    const r = await fetch(CFG.url.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers: h, body: typeof args === 'string' ? args : JSON.stringify(args),
      keepalive: !!opt.keepalive, signal: ctl ? ctl.signal : undefined,
    });
    if (r.status === 404) return { ok: false, net: true, pesan: 'Fitur akun belum disiapkan di database (jalankan akun-setup.sql di Supabase).' };
    if (!r.ok) { const g = /^DATA_SEKOLAH: (.+)/.exec(((await r.json().catch(() => null)) || {}).message || ''); return g ? { ok: false, pesan: g[1] } : { ok: false, net: true, pesan: 'Server menolak permintaan (' + r.status + ').' }; }
    return await r.json();
  } catch (e) { return { ok: false, net: true, pesan: NET_ERR }; } finally { if (to) clearTimeout(to); }
}

/** Dua keadaan dianggap sama bila kemajuan utamanya sama (hindari konflik palsu). */
const sama = (a, b) => a.maxLevel === b.maxLevel && a.koin === b.koin && a.stars === b.stars && a.stat.laga === b.stat.laga && a.duel.menang === b.duel.menang && a.punya.bodi.length === b.punya.bodi.length;

export class Akun {
  constructor(g) {
    this.g = g; this.u = null; this.base = null; this.dirty = false; this.status = 'tamu'; this.busy = false;
    this.lastSent = ''; this.t = 0; this.conflict = null; this.papan = null; this.rekap = null; this.syncing = null; this.err = '';
    this.restore();
  }

  /* ---------- sesi di perangkat ---------- */
  restore() {
    if (!AKUN_AKTIF) return;
    let raw = lsGet(SES) || ssGet(SES), o = null;
    try { o = raw && JSON.parse(raw); } catch (e) { o = null; }
    if (!o || !USER_RE.test(o.u || '') || !PIN_RE.test(o.p || '')) return;
    this.u = { username: o.u, nama: o.n || o.u, pin: o.p };
    St.setSaveKey(St.userKey(o.u));
    const m = this.readMeta(o.u); this.base = m.base; this.dirty = !!m.dirty; this.status = 'menyinkronkan';
  }
  persistSession(ingat) {
    const v = JSON.stringify({ u: this.u.username, n: this.u.nama, p: this.u.pin });
    if (ingat) { lsSet(SES, v); ssDel(SES); } else { ssSet(SES, v); lsDel(SES); }
  }
  clearSession() { lsDel(SES); ssDel(SES); }
  readMeta(u) { try { return Object.assign({ base: null, dirty: false }, JSON.parse(lsGet(metaKey(u)) || '{}')); } catch (e) { return { base: null, dirty: false }; } }
  writeMeta() { if (this.u) lsSet(metaKey(this.u.username), JSON.stringify({ base: this.base, dirty: this.dirty })); }

  get masuk() { return !!this.u; }
  get siap() { return !!this.u && !this.u.invalid && !this.conflict; }
  setStatus(s) { this.status = s; if (this.g && this.g.onAkunStatus) this.g.onAkunStatus(); }
  statusText() {
    if (!this.u) return 'Tanpa akun';
    if (this.u.invalid) return '⚠ Sesi akun tidak berlaku: ' + (this.err || 'PIN berubah').replace(/\.$/, '') + '. Keluar lalu masuk lagi.';
    return ({
      menyinkronkan: '☁ Menyinkronkan…', menyimpan: '☁ Menyimpan…', sinkron: '☁ Tersimpan di akun',
      offline: '⚠ Offline — progres aman di perangkat ini dan dikirim nanti', konflik: '⚠ Pilih data mana yang dipakai',
    })[this.status] || '☁ Akun';
  }

  /* ---------- masuk / daftar / keluar ---------- */
  /** Cocokkan data akun (server) dengan salinan di perangkat. Mengganti kunci simpanan ke milik pengguna. */
  adopt(res) {
    const user = this.u.username, key = St.userKey(user);
    St.setSaveKey(key);
    const m = this.readMeta(user), local = St.readRaw(key);
    const server = res.data ? St.normalize(res.data) : null, ts = res.diperbarui || null;
    let act;
    if (!server) act = local ? 'lokal' : 'baru';
    else if (!local) act = 'server';
    else if (m.base === ts) act = 'lokal';
    else if (!m.dirty || sama(server, local)) act = 'server';
    else act = 'konflik';
    this.err = '';
    if (act === 'server') { this.base = ts; this.dirty = false; this.lastSent = ''; this.setStatus('sinkron'); this.writeMeta(); return { act, S: server }; }
    if (act === 'baru') { this.base = null; this.dirty = false; this.lastSent = ''; this.setStatus('sinkron'); this.writeMeta(); return { act, S: St.newState() }; }
    if (act === 'lokal') {
      this.lastSent = '';
      if (!server) { this.base = null; this.dirty = true; } // akun belum punya data: kirim salinan perangkat
      else { this.base = ts; this.dirty = !!m.dirty; }
      this.setStatus(this.dirty ? 'menyimpan' : 'sinkron'); this.writeMeta(); return { act, S: local };
    }
    this.conflict = { server, ts, local, origin: 'masuk' }; this.base = ts; this.setStatus('konflik');
    return { act: 'konflik', server, local };
  }
  async login(username, pin, ingat) {
    const res = await rpc('cb_masuk', { p_username: username, p_pin: pin });
    if (!res || !res.ok) return res || { ok: false, pesan: NET_ERR };
    this.u = { username: res.username, nama: res.nama, pin };
    this.persistSession(ingat);
    return Object.assign({ ok: true, nama: res.nama }, this.adopt(res));
  }
  /** Sinkronisasi saat halaman dibuka dan sesi lama masih tersimpan. */
  startSync() {
    if (!this.u) return Promise.resolve(null);
    this.syncing = (async () => {
      const res = await rpc('cb_masuk', { p_username: this.u.username, p_pin: this.u.pin });
      if (!res || !res.ok) {
        if (res && res.net) this.setStatus('offline');
        else { this.u.invalid = true; this.err = (res && res.pesan) || ''; this.setStatus('galat'); }
        return { act: 'offline' };
      }
      this.u.nama = res.nama;
      return this.adopt(res);
    })();
    const p = this.syncing; p.then(() => { this.syncing = null; }, () => { this.syncing = null; });
    return p;
  }
  async register(username, pin, nama, ingat, S) {
    const res = await rpc('cb_daftar', { p_username: username, p_pin: pin, p_nama: nama, p_data: S || null });
    if (!res || !res.ok) return res || { ok: false, pesan: NET_ERR };
    this.u = { username: res.username, nama: res.nama, pin };
    this.persistSession(ingat);
    St.setSaveKey(St.userKey(res.username));
    this.base = res.diperbarui || null; this.dirty = false; this.conflict = null; this.err = '';
    this.lastSent = S ? JSON.stringify(S) : '';
    this.writeMeta(); this.setStatus('sinkron');
    return res;
  }
  async logout() {
    let terkirim = true;
    if (this.u && this.dirty && this.siap) { const r = await this.push(); terkirim = !!(r && r.ok); }
    this.clearSession(); this.u = null; this.base = null; this.dirty = false; this.conflict = null; this.lastSent = ''; this.err = '';
    this.rekap = null; St.setSaveKey(St.GUEST_KEY); this.setStatus('tamu');
    return { terkirim };
  }

  /* ---------- sinkronisasi ---------- */
  markClean() { this.lastSent = St.lastSaved(); this.dirty = false; this.writeMeta(); }
  /** Dipanggil setiap kali permainan disimpan di perangkat. */
  touch(urgent) {
    if (!this.u || this.u.invalid || this.conflict) return;
    const j = St.lastSaved(); if (!j || j === this.lastSent) return;
    if (!this.dirty) { this.dirty = true; this.writeMeta(); if (this.status === 'sinkron') this.setStatus('menyimpan'); }
    if (urgent) this.t = Math.max(this.t, 28.5); // kirim dalam ±1,5 detik
  }
  tick(dt) {
    if (!this.u || !this.dirty || this.busy || this.u.invalid || this.conflict) return;
    this.t += dt; if (this.t >= 30) { this.t = 0; this.push(); }
  }
  pushNow() { if (this.u && this.siap) { this.t = 30; return this.push(); } return Promise.resolve({ ok: false }); }
  flush() { if (this.u && this.dirty && this.siap) this.push({ keepalive: true }); }
  async push(opt = {}) {
    if (!this.u || this.u.invalid || (this.conflict && !opt.paksa)) return { ok: false };
    if (this.busy && !opt.keepalive) return { ok: false };
    const sent = St.lastSaved(); if (!sent) return { ok: false };
    this.busy = true; this.setStatus('menyimpan');
    const body = '{"p_username":' + JSON.stringify(this.u.username) + ',"p_pin":' + JSON.stringify(this.u.pin) +
      ',"p_data":' + sent + ',"p_dasar":' + JSON.stringify(this.base) + ',"p_paksa":' + (opt.paksa ? 'true' : 'false') + '}';
    const res = await rpc('cb_simpan', body, { keepalive: !!opt.keepalive && body.length < 60000 });
    this.busy = false;
    if (!this.u) return { ok: false };
    if (res && res.ok) {
      this.base = res.diperbarui; this.lastSent = sent; this.dirty = St.lastSaved() !== sent; this.writeMeta();
      this.setStatus(this.dirty ? 'menyimpan' : 'sinkron'); return res;
    }
    if (res && res.konflik) {
      this.conflict = { server: St.normalize(res.data), ts: res.diperbarui, local: St.normalize(JSON.parse(sent)), origin: 'simpan' };
      this.setStatus('konflik'); if (this.g.onKonflik) this.g.onKonflik(); return res;
    }
    if (res && res.net) { this.setStatus('offline'); return res; }
    this.u.invalid = true; this.err = (res && res.pesan) || ''; this.setStatus('galat');
    if (this.g.toast) this.g.toast('Sesi akun tidak berlaku. Buka Menu → Akun untuk masuk lagi.', 'bad');
    return res || { ok: false };
  }
  /** Selesaikan konflik: pakai data akun (salinan perangkat dicadangkan) atau data perangkat ini. */
  resolveServer() {
    const c = this.conflict; if (!c) return null;
    lsSet(cadKey(this.u.username), c.origin === 'simpan' && St.lastSaved() ? St.lastSaved() : JSON.stringify(c.local));
    this.base = c.ts; this.conflict = null; this.dirty = false; this.lastSent = ''; this.writeMeta(); this.setStatus('sinkron');
    return c.server;
  }
  /** Pakai data perangkat. Mengembalikan keadaan yang harus dimuat (null = keadaan yang sedang dimainkan sudah benar). */
  resolveLocal() {
    const c = this.conflict; if (!c) return null;
    this.base = c.ts; this.conflict = null; this.dirty = true; this.writeMeta();
    return c.origin === 'masuk' ? c.local : null;
  }
  async forcePush() { this.base = null; this.dirty = true; return this.push({ paksa: true }); }

  /* ---------- lain-lain ---------- */
  async changePin(pinBaru) {
    const r = await rpc('cb_ganti_pin', { p_username: this.u.username, p_pin: this.u.pin, p_pin_baru: pinBaru });
    if (r && r.ok) {
      this.u.pin = pinBaru; this.u.invalid = false;
      const ingat = !!lsGet(SES); this.persistSession(ingat);
    }
    return r;
  }
  async muatPapan() { const r = await rpc('cb_papan', {}); this.papan = Array.isArray(r) ? r : null; return this.papan; }
  async muatRekap(kode) { const r = await rpc('cb_guru_rekap', { p_kode: kode }); this.rekap = r && r.ok ? r.siswa : null; return r; }
  resetPinSiswa(kode, user, pin) { return rpc('cb_guru_reset_pin', { p_kode: kode, p_username: user, p_pin: pin }); }
}
