// Panel "Akun": masuk, daftar, peringkat, panel guru, dan pilihan saat data berbeda antar perangkat.
import { fmt } from './data.js';
import * as St from './state.js';
import { AKUN_AKTIF, USER_RE, PIN_RE, PIN4_RE, normUser } from './akun.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (x) => fmt(Math.max(0, Math.floor(+x || 0)));
const tgl = (x) => { try { const d = new Date(x); return isNaN(d) ? '-' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return '-'; } };

export function newForm() { return { u: '', p: '', n: '', ingat: false, unggah: true, pinb: '', kode: '', ru: '', rp: '' }; }

const inp = (f, F, label, o = {}) => `<label>${label}<input data-f="${f}" type="${o.type || 'text'}" value="${esc(F[f])}" maxlength="${o.max || 30}" ${o.pin ? 'inputmode="numeric" pattern="[0-9]*" autocomplete="off"' : 'autocomplete="off" autocapitalize="none" spellcheck="false"'}></label>`;
const chk = (f, F, label) => `<label class="chk"><input data-f="${f}" type="checkbox" ${F[f] ? 'checked' : ''}><span>${label}</span></label>`;
const kartu = (judul, s) => `<div class="kartu"><b>${judul}</b><span>Tingkat terdalam <em>${num(s.tingkat)}</em></span><span>Uang <em>🪙${num(s.uang)}</em></span><span>Bintang <em>⭐${num(s.bintang)}</em></span><span>Level <em>${num(s.level)}</em></span></div>`;

export function tabsAkun(g) { return g.akun.masuk ? ['Akun', 'Peringkat', 'Guru'] : ['Masuk', 'Daftar', 'Peringkat', 'Guru']; }

export function panelAkun(ui) {
  const g = ui.g, A = g.akun, F = ui.f, S = g.S;
  const pesan = ui.pesan ? `<div class="${ui.pesan.k === 'grn' ? 'grn' : ui.pesan.k === 'mut' ? 'mut' : 'red'}" role="status" style="margin-top:8px">${esc(ui.pesan.t)}</div>` : '';
  const off = ui.busy ? ' off' : '';
  if (!AKUN_AKTIF) return { title: '👤 Akun', html: '<div class="center mut" style="padding:14px">Fitur akun belum diaktifkan pada game ini. Kamu tetap bisa bermain; progres tersimpan di perangkat ini.</div>' };

  if (A.conflict) {
    const c = A.conflict;
    return { title: '⚠ Data berbeda', html: `<div class="center" style="line-height:1.6">Akun <b>${esc(A.u.nama)}</b> punya data yang berbeda dengan data di perangkat ini. Pilih salah satu.</div>
      <div class="kartuwrap">${kartu('☁ Data di akun', St.summary(c.server))}${kartu('📱 Data perangkat ini', St.summary(c.local))}</div>
      <div class="btns" style="justify-content:center;margin-top:10px">
        <button class="btn b${off}" data-a="a_pakaiakun" data-enter>Pakai data akun</button>
        <button class="btn r${off}" data-a="a_pakailokal">Pakai data perangkat ini</button></div>
      <div class="mut center" style="margin-top:8px">Data yang tidak dipilih akan tertimpa. Jika memilih data akun, salinan perangkat ini dicadangkan lebih dulu.</div>${pesan}` };
  }

  const tabs = tabsAkun(g); if (ui.tab >= tabs.length) ui.tab = 0;
  const v = tabs[ui.tab]; let h = '';
  if (v === 'Masuk') {
    h = `<div class="mut" style="line-height:1.6">Masuk agar progres tersimpan di akun dan bisa dilanjutkan di HP, tablet, atau komputer. Progres tanpa akun di perangkat ini tidak diubah.</div>
      <div class="frm">${inp('u', F, 'Username', { max: 20 })}${inp('p', F, 'PIN', { type: 'password', max: 6, pin: 1 })}
      ${chk('ingat', F, 'Ingat saya di perangkat ini <small>(jangan dicentang di komputer bersama)</small>')}
      <button class="btn g${off}" data-a="a_masuk" data-enter>Masuk</button></div>${pesan}`;
  } else if (v === 'Daftar') {
    const ada = St.hasProgress(S);
    h = `<div class="mut" style="line-height:1.6">Buat akun gratis. Ingat username dan PIN-mu; jika lupa PIN, minta guru untuk mereset.</div>
      <div class="frm">${inp('u', F, 'Username <small>(huruf kecil, angka, titik, garis bawah; 3–20)</small>', { max: 20 })}
      ${inp('n', F, 'Nama panggilan <small>(tampil di peringkat)</small>', { max: 30 })}${inp('p', F, 'PIN (4 angka)', { type: 'password', max: 4, pin: 1 })}
      ${ada ? chk('unggah', F, 'Bawa progres bermainku sekarang ke akun ini') : ''}
      ${chk('ingat', F, 'Ingat saya di perangkat ini <small>(jangan dicentang di komputer bersama)</small>')}
      <button class="btn g${off}" data-a="a_daftar" data-enter>Buat akun</button></div>${pesan}`;
  } else if (v === 'Akun') {
    const kini = St.summary(S);
    h = `<div class="row"><div class="ic">👤</div><div class="inf"><b>${esc(A.u.nama)}</b><span>@${esc(A.u.username)}</span></div></div>
      <div class="mut" style="margin:4px 0 8px">${esc(A.statusText())}</div>${kartu('Progres saat ini', kini)}
      <div class="btns" style="justify-content:center;margin-top:10px">
        <button class="btn b${off}" data-a="a_simpan">☁ Simpan ke akun sekarang</button>
        ${ui.confirm === 'keluar' ? `<button class="btn r${off}" data-a="a_keluar">YA, KELUAR</button><button class="btn" data-a="a_batal">Batal</button>` : '<button class="btn" data-a="a_askkeluar">Keluar dari akun</button>'}</div>
      <h4>Ganti PIN</h4><div class="frm">${inp('pinb', F, 'PIN baru (4 angka)', { type: 'password', max: 4, pin: 1 })}<button class="btn${off}" data-a="a_pin" data-enter>Ganti PIN</button></div>${pesan}`;
  } else if (v === 'Peringkat') {
    if (A.papan === null && !ui.papanMuat) { ui.papanMuat = true; A.muatPapan().then(() => { ui.papanMuat = false; ui.papanGagal = A.papan === null; if (ui.cur === 'akun') ui.render(); }); }
    h = `<div class="mut">20 pemain dengan tingkat terdalam. Hanya nama panggilan yang ditampilkan.</div>`;
    if (A.papan === null) h += `<div class="center mut" style="padding:14px">${ui.papanMuat ? 'Memuat…' : 'Peringkat tidak bisa dimuat.'}</div>`;
    else if (!A.papan.length) h += '<div class="center mut" style="padding:14px">Belum ada pemain di peringkat.</div>';
    else A.papan.forEach((r, i) => { h += `<div class="row"><div class="ic">${i < 3 ? ['🥇', '🥈', '🥉'][i] : (i + 1)}</div><div class="inf"><b>${esc(r.nama)}</b><span>Tingkat ${num(r.tingkat)}${r.bintang ? ' · ⭐' + num(r.bintang) : ''}</span></div></div>`; });
    h += `<div class="btns" style="justify-content:center;margin-top:8px"><button class="btn${off}" data-a="a_papan">↻ Muat ulang</button></div>`;
  } else { // Guru
    h = `<div class="mut" style="line-height:1.6">Khusus guru: lihat rekap pemain dan reset PIN. Kode guru sama dengan game koding.</div>
      <div class="frm">${inp('kode', F, 'Kode guru', { type: 'password', max: 40 })}<button class="btn b${off}" data-a="a_rekap"${A.rekap ? '' : ' data-enter'}>Tampilkan rekap</button></div>`;
    if (A.rekap) {
      h += A.rekap.length ? '' : '<div class="center mut" style="padding:10px">Belum ada pemain.</div>';
      A.rekap.forEach((r) => { h += `<div class="row"><div class="inf"><b>${esc(r.nama)}${r.terkunci ? ' 🔒' : ''}</b><span>@${esc(r.username)} · tingkat ${num(r.tingkat)}${r.bintang ? ' · ⭐' + num(r.bintang) : ''} · ${tgl(r.terakhir)}</span></div><button class="btn${off}" data-a="a_pilih" data-u="${esc(r.username)}">Pilih</button></div>`; });
      h += `<h4>Reset PIN pemain</h4><div class="frm">${inp('ru', F, 'Username pemain', { max: 20 })}${inp('rp', F, 'PIN baru (4 angka)', { type: 'password', max: 4, pin: 1 })}<button class="btn r${off}" data-a="a_resetpin" data-enter>Reset PIN</button></div>`;
    }
    h += pesan;
  }
  return { title: '👤 Akun', tabs, html: h };
}

/** Aksi tombol panel akun (semuanya berawalan a_). */
export async function aksiAkun(ui, a, d) {
  const g = ui.g, A = g.akun, F = ui.f;
  if (ui.busy) return;
  const ulang = () => { if (ui.cur === 'akun') ui.render(); };
  const mulai = () => { ui.busy = true; ui.pesan = { t: 'Memproses…', k: 'mut' }; ulang(); };
  const selesai = (t, k) => { ui.busy = false; ui.pesan = t ? { t, k: k || 'bad' } : null; ulang(); };
  const gagal = (t) => { g.sfx('no'); selesai(t, 'bad'); };
  switch (a) {
    case 'a_masuk': {
      const u = normUser(F.u);
      if (!USER_RE.test(u)) return gagal('Username 3–20 karakter: huruf kecil, angka, titik, atau garis bawah.');
      if (!PIN_RE.test(F.p)) return gagal('PIN harus 4 sampai 6 angka.');
      mulai(); g.save();
      const r = await A.login(u, F.p, F.ingat);
      if (!r || !r.ok) return gagal((r && r.pesan) || 'Gagal masuk.');
      F.p = ''; ui.tab = 0; g.terapkanAkun(r);
      if (r.act === 'konflik') return selesai('');
      return selesai('Selamat datang, ' + r.nama + '!', 'grn');
    }
    case 'a_daftar': {
      const u = normUser(F.u), n = String(F.n || '').trim();
      if (!USER_RE.test(u)) return gagal('Username 3–20 karakter: huruf kecil, angka, titik, atau garis bawah.');
      if (n.length < 1 || n.length > 30) return gagal('Nama panggilan 1–30 karakter.');
      if (!PIN4_RE.test(F.p)) return gagal('PIN harus 4 angka.');
      mulai(); g.save();
      const unggah = St.hasProgress(g.S) && F.unggah;
      const r = await A.register(u, F.p, n, F.ingat, unggah ? g.S : null);
      if (!r || !r.ok) return gagal((r && r.pesan) || 'Gagal membuat akun.');
      F.p = ''; ui.tab = 0; g.akunBaru(unggah);
      return selesai('Akun dibuat. Selamat datang, ' + r.nama + '!', 'grn');
    }
    case 'a_simpan': {
      mulai(); g.save(); const r = await A.pushNow();
      if (r && r.ok) return selesai('Tersimpan di akun.', 'grn');
      if (A.conflict) return selesai('');
      return gagal((r && r.pesan) || 'Belum bisa menyimpan. Coba lagi nanti.');
    }
    case 'a_askkeluar': ui.confirm = 'keluar'; ulang(); return;
    case 'a_batal': ui.confirm = null; ulang(); return;
    case 'a_keluar': {
      mulai(); g.save(); const r = await A.logout(); ui.confirm = null; ui.tab = 0; ui.papanMuat = false;
      g.terapkanKeluar();
      return selesai(r.terkirim ? 'Kamu keluar dari akun.' : 'Kamu keluar. Perubahan terakhir belum terkirim; masuk lagi untuk mengirimnya.', r.terkirim ? 'grn' : 'bad');
    }
    case 'a_pin': {
      if (!PIN4_RE.test(F.pinb)) return gagal('PIN baru harus 4 angka.');
      mulai(); const r = await A.changePin(F.pinb);
      if (r && r.ok) { F.pinb = ''; return selesai('PIN diganti.', 'grn'); }
      return gagal((r && r.pesan) || 'Gagal mengganti PIN.');
    }
    case 'a_papan': { A.papan = null; ui.papanMuat = false; ulang(); return; }
    case 'a_rekap': {
      if (!F.kode) return gagal('Isi kode guru.');
      mulai(); const r = await A.muatRekap(F.kode);
      if (r && r.ok) return selesai('');
      return gagal((r && r.pesan) || 'Gagal memuat rekap.');
    }
    case 'a_pilih': { F.ru = d.u || ''; ulang(); return; }
    case 'a_resetpin': {
      const u = normUser(F.ru);
      if (!USER_RE.test(u)) return gagal('Isi username pemain.');
      if (!PIN4_RE.test(F.rp)) return gagal('PIN baru harus 4 angka.');
      mulai(); const r = await A.resetPinSiswa(F.kode, u, F.rp);
      if (r && r.ok) { F.rp = ''; A.rekap = null; return selesai('PIN @' + u + ' direset. Muat rekap lagi untuk melihat daftar.', 'grn'); }
      return gagal((r && r.pesan) || 'Gagal mereset PIN.');
    }
    case 'a_pakaiakun': {
      const S = A.resolveServer(); if (!S) return;
      g.sfx('ui'); g.gantiState(S, true); ui.close(); g.toast('Memakai data akun. Salinan perangkat dicadangkan.', 'good'); return selesai('');
    }
    case 'a_pakailokal': {
      if (!A.conflict) return;
      mulai(); const S = A.resolveLocal(); if (S) g.gantiState(S, false);
      const r = await A.push({ paksa: true });
      if (r && r.ok) { g.sfx('ui'); ui.close(); g.toast('Data perangkat ini disimpan ke akun.', 'good'); return selesai(''); }
      return gagal((r && r.pesan) || 'Belum bisa menyimpan. Coba lagi nanti; progres aman di perangkat ini.');
    }
  }
}
