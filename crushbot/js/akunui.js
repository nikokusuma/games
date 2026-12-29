// Layar "Akun": masuk, daftar, peringkat, panel guru, dan pilihan saat data berbeda antar perangkat.
import * as St from './state.js';
import { AKUN_AKTIF, USER_RE, PIN_RE, PIN4_RE, normUser } from './akun.js';
import { JUMLAH_LAGA } from './data.js';

export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (x) => Math.max(0, Math.floor(+x || 0)).toLocaleString('id-ID');
const tgl = (x) => { try { const d = new Date(x); return isNaN(d) ? '-' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return '-'; } };

export function formBaru() { return { u: '', p: '', n: '', ingat: false, unggah: true, pinb: '', kode: '', ru: '', rp: '' }; }
const inp = (f, F, label, o = {}) => `<label>${label}<input data-f="${f}" type="${o.type || 'text'}" value="${esc(F[f])}" maxlength="${o.max || 30}" ${o.pin ? 'inputmode="numeric" pattern="[0-9]*" autocomplete="off"' : 'autocomplete="off" autocapitalize="none" spellcheck="false"'}></label>`;
const cek = (f, F, label) => `<label class="cek"><input data-f="${f}" type="checkbox" ${F[f] ? 'checked' : ''}> <span>${label}</span></label>`;
const ringkas = (S) => ({ laga: S.maxLevel, koin: S.koin, bintang: S.stars, duel: S.duel.menang });
const kartu = (judul, s) => `<div class="item"><div class="inf"><b>${judul}</b><span>Laga dimenangkan ${num(s.laga)}/${JUMLAH_LAGA} · 🪙 ${num(s.koin)} · ⭐ ${num(s.bintang)} · Duel menang ${num(s.duel)}</span></div></div>`;
export const hasProgress = (S) => S.maxLevel > 0 || S.stat.laga > 0 || S.duel.menang + S.duel.kalah > 0 || S.punya.bodi.length > 1;

export function tabsAkun(akun) { return akun.masuk ? ['Akun', 'Peringkat', 'Guru'] : ['Masuk', 'Daftar', 'Peringkat', 'Guru']; }

/** HTML isi layar akun. ui = { tab, f, pesan, busy, confirm, papanMuat } */
export function htmlAkun(g, ui) {
  const A = g.akun, F = ui.f, S = g.S;
  const pesan = ui.pesan ? `<div class="pesan ${ui.pesan.k}" role="status">${esc(ui.pesan.t)}</div>` : '';
  const off = ui.busy ? ' mati' : '';
  if (!AKUN_AKTIF) return '<div class="redup tengah" style="padding:14px">Fitur akun belum diaktifkan. Kamu tetap bisa bermain; progres tersimpan di perangkat ini.</div>';
  if (A.conflict) {
    const c = A.conflict;
    return `<div class="tengah" style="line-height:1.6">Akun <b>${esc(A.u.nama)}</b> punya data yang berbeda dengan data di perangkat ini. Pilih salah satu.</div>
      <div class="daftar" style="margin:10px 0">${kartu('☁ Data di akun', ringkas(c.server))}${kartu('📱 Data perangkat ini', ringkas(c.local))}</div>
      <div class="baris" style="justify-content:center"><button class="tombol biru${off}" data-a="a_pakaiakun">Pakai data akun</button><button class="tombol merah${off}" data-a="a_pakailokal">Pakai data perangkat ini</button></div>
      <div class="redup tengah kecil" style="margin-top:8px">Data yang tidak dipilih akan tertimpa. Jika memilih data akun, salinan perangkat ini dicadangkan lebih dulu.</div>${pesan}`;
  }
  const tabs = tabsAkun(A); if (ui.tab >= tabs.length) ui.tab = 0;
  const v = tabs[ui.tab];
  let h = `<div class="tab" style="margin-bottom:10px">${tabs.map((t, i) => `<button class="${i === ui.tab ? 'on' : ''}" data-a="a_tab" data-i="${i}">${t}</button>`).join('')}</div><div class="form">`;
  if (v === 'Masuk') {
    h += `<div class="redup kecil" style="margin-bottom:10px;line-height:1.5">Masuk agar robot dan progresmu tersimpan di akun dan bisa dilanjutkan di HP, tablet, atau komputer lain.</div>
      ${inp('u', F, 'Username', { max: 20 })}${inp('p', F, 'PIN', { type: 'password', max: 6, pin: 1 })}
      ${cek('ingat', F, 'Ingat saya di perangkat ini <small class="redup">(jangan dicentang di komputer bersama)</small>')}
      <button class="tombol hijau${off}" data-a="a_masuk">Masuk</button>${pesan}`;
  } else if (v === 'Daftar') {
    h += `<div class="redup kecil" style="margin-bottom:10px;line-height:1.5">Buat akun gratis. Ingat username dan PIN-mu. Jika lupa PIN, minta guru untuk mereset.</div>
      ${inp('u', F, 'Username <small class="redup">(huruf kecil, angka, titik, garis bawah; 3–20)</small>', { max: 20 })}
      ${inp('n', F, 'Nama panggilan <small class="redup">(tampil di peringkat)</small>', { max: 30 })}${inp('p', F, 'PIN (4 angka)', { type: 'password', max: 4, pin: 1 })}
      ${hasProgress(S) ? cek('unggah', F, 'Bawa progres bermainku sekarang ke akun ini') : ''}
      ${cek('ingat', F, 'Ingat saya di perangkat ini <small class="redup">(jangan dicentang di komputer bersama)</small>')}
      <button class="tombol hijau${off}" data-a="a_daftar">Buat akun</button>${pesan}`;
  } else if (v === 'Akun') {
    h += `<div class="item"><div class="ic">👤</div><div class="inf"><b>${esc(A.u.nama)}</b><span>@${esc(A.u.username)} · ${esc(A.statusText())}</span></div></div>
      <div style="margin:8px 0">${kartu('Progres saat ini', ringkas(S))}</div>
      <div class="baris"><button class="tombol biru${off}" data-a="a_simpan">☁ Simpan ke akun sekarang</button>
      ${ui.confirm === 'keluar' ? `<button class="tombol merah${off}" data-a="a_keluar">YA, KELUAR</button><button class="tombol" data-a="a_batal">Batal</button>` : '<button class="tombol" data-a="a_askkeluar">Keluar dari akun</button>'}</div>
      <h3 style="margin:14px 0 8px">Ganti PIN</h3>${inp('pinb', F, 'PIN baru (4 angka)', { type: 'password', max: 4, pin: 1 })}<button class="tombol${off}" data-a="a_pin">Ganti PIN</button>${pesan}`;
  } else if (v === 'Peringkat') {
    if (A.papan === null && !ui.papanMuat) { ui.papanMuat = true; A.muatPapan().then(() => { ui.papanMuat = false; g.render(); }); }
    h += '<div class="redup kecil" style="margin-bottom:8px">20 perakit terbaik (laga turnamen dimenangkan, lalu bintang). Hanya nama panggilan yang ditampilkan.</div><div class="daftar tabel-papan">';
    if (A.papan === null) h += `<div class="redup tengah" style="padding:14px">${ui.papanMuat ? 'Memuat…' : 'Peringkat tidak bisa dimuat.'}</div>`;
    else if (!A.papan.length) h += '<div class="redup tengah" style="padding:14px">Belum ada pemain di peringkat.</div>';
    else A.papan.forEach((r, i) => { h += `<div class="item"><div class="ic">${i < 3 ? ['🥇', '🥈', '🥉'][i] : (i + 1)}</div><div class="inf"><b>${esc(r.nama)}</b><span>Laga ${num(r.tingkat)}/${JUMLAH_LAGA} · ⭐ ${num(r.bintang)} · Duel menang ${num(r.duel)}</span></div></div>`; });
    h += `</div><div class="baris" style="justify-content:center;margin-top:8px"><button class="tombol kecil${off}" data-a="a_papan">↻ Muat ulang</button></div>`;
  } else {
    h += `<div class="redup kecil" style="margin-bottom:10px;line-height:1.5">Khusus guru: lihat rekap pemain dan reset PIN. Kode guru sama dengan game koding.</div>
      ${inp('kode', F, 'Kode guru', { type: 'password', max: 40 })}<button class="tombol biru${off}" data-a="a_rekap">Tampilkan rekap</button>`;
    if (A.rekap) {
      h += '<div class="daftar" style="margin-top:10px">' + (A.rekap.length ? '' : '<div class="redup tengah" style="padding:10px">Belum ada pemain.</div>');
      A.rekap.forEach((r) => { h += `<div class="item"><div class="inf"><b>${esc(r.nama)}${r.terkunci ? ' 🔒' : ''}</b><span>@${esc(r.username)} · kelas ${num(r.kelas) || '-'} · laga ${num(r.tingkat)} · ⭐ ${num(r.bintang)} · duel ${num(r.duel)} · ${tgl(r.terakhir)}</span></div><button class="tombol kecil${off}" data-a="a_pilih" data-u="${esc(r.username)}">Pilih</button></div>`; });
      h += `</div><h3 style="margin:14px 0 8px">Reset PIN pemain</h3>${inp('ru', F, 'Username pemain', { max: 20 })}${inp('rp', F, 'PIN baru (4 angka)', { type: 'password', max: 4, pin: 1 })}<button class="tombol merah${off}" data-a="a_resetpin">Reset PIN</button>`;
    }
    h += pesan;
  }
  return h + '</div>';
}

/** Aksi tombol layar akun (berawalan a_). */
export async function aksiAkun(g, ui, a, d) {
  const A = g.akun, F = ui.f;
  if (ui.busy && a !== 'a_tab') return;
  const ulang = () => g.render();
  const mulai = () => { ui.busy = true; ui.pesan = { t: 'Memproses…', k: 'info' }; ulang(); };
  const selesai = (t, k) => { ui.busy = false; ui.pesan = t ? { t, k: k || 'buruk' } : null; ulang(); };
  const gagal = (t) => selesai(t, 'buruk');
  switch (a) {
    case 'a_tab': ui.tab = +d.i || 0; ui.pesan = null; ui.confirm = null; ulang(); return;
    case 'a_masuk': {
      const u = normUser(F.u);
      if (!USER_RE.test(u)) return gagal('Username 3–20 karakter: huruf kecil, angka, titik, atau garis bawah.');
      if (!PIN_RE.test(F.p)) return gagal('PIN harus 4 sampai 6 angka.');
      mulai(); g.simpan();
      const r = await A.login(u, F.p, F.ingat);
      if (!r || !r.ok) return gagal((r && r.pesan) || 'Gagal masuk.');
      F.p = ''; ui.tab = 0; g.terapkanAkun(r);
      if (r.act === 'konflik') return selesai('');
      return selesai('Selamat datang, ' + r.nama + '!', 'baik');
    }
    case 'a_daftar': {
      const u = normUser(F.u), n = String(F.n || '').trim();
      if (!USER_RE.test(u)) return gagal('Username 3–20 karakter: huruf kecil, angka, titik, atau garis bawah.');
      if (n.length < 1 || n.length > 30) return gagal('Nama panggilan 1–30 karakter.');
      if (!PIN4_RE.test(F.p)) return gagal('PIN harus 4 angka.');
      mulai(); g.simpan();
      const unggah = hasProgress(g.S) && F.unggah;
      const r = await A.register(u, F.p, n, F.ingat, unggah ? g.S : null);
      if (!r || !r.ok) return gagal((r && r.pesan) || 'Gagal membuat akun.');
      F.p = ''; ui.tab = 0; g.akunBaru(unggah);
      return selesai('Akun dibuat. Selamat datang, ' + r.nama + '!', 'baik');
    }
    case 'a_simpan': {
      mulai(); g.simpan(); const r = await A.pushNow();
      if (r && r.ok) return selesai('Tersimpan di akun.', 'baik');
      if (A.conflict) return selesai('');
      return gagal((r && r.pesan) || 'Belum bisa menyimpan. Coba lagi nanti.');
    }
    case 'a_askkeluar': ui.confirm = 'keluar'; ulang(); return;
    case 'a_batal': ui.confirm = null; ulang(); return;
    case 'a_keluar': {
      mulai(); g.simpan(); const r = await A.logout(); ui.confirm = null; ui.tab = 0; ui.papanMuat = false;
      g.terapkanKeluar();
      return selesai(r.terkirim ? 'Kamu keluar dari akun.' : 'Kamu keluar. Perubahan terakhir belum terkirim; masuk lagi untuk mengirimnya.', r.terkirim ? 'baik' : 'buruk');
    }
    case 'a_pin': {
      if (!PIN4_RE.test(F.pinb)) return gagal('PIN baru harus 4 angka.');
      mulai(); const r = await A.changePin(F.pinb);
      if (r && r.ok) { F.pinb = ''; return selesai('PIN diganti.', 'baik'); }
      return gagal((r && r.pesan) || 'Gagal mengganti PIN.');
    }
    case 'a_papan': A.papan = null; ui.papanMuat = false; ulang(); return;
    case 'a_rekap': {
      if (!F.kode) return gagal('Isi kode guru.');
      mulai(); const r = await A.muatRekap(F.kode);
      if (r && r.ok) return selesai('');
      return gagal((r && r.pesan) || 'Gagal memuat rekap.');
    }
    case 'a_pilih': F.ru = d.u || ''; ulang(); return;
    case 'a_resetpin': {
      const u = normUser(F.ru);
      if (!USER_RE.test(u)) return gagal('Isi username pemain.');
      if (!PIN4_RE.test(F.rp)) return gagal('PIN baru harus 4 angka.');
      mulai(); const r = await A.resetPinSiswa(F.kode, u, F.rp);
      if (r && r.ok) { F.rp = ''; A.rekap = null; return selesai('PIN @' + u + ' direset. Muat rekap lagi untuk melihat daftar.', 'baik'); }
      return gagal((r && r.pesan) || 'Gagal mereset PIN.');
    }
    case 'a_pakaiakun': {
      const S = A.resolveServer(); if (!S) return;
      g.gantiState(S, true); g.toast('Memakai data akun. Salinan perangkat dicadangkan.', 'baik'); return selesai('');
    }
    case 'a_pakailokal': {
      if (!A.conflict) return;
      mulai(); const S = A.resolveLocal(); if (S) g.gantiState(S, false);
      const r = await A.push({ paksa: true });
      if (r && r.ok) { g.toast('Data perangkat ini disimpan ke akun.', 'baik'); return selesai(''); }
      return gagal((r && r.pesan) || 'Belum bisa menyimpan. Coba lagi nanti; progres aman di perangkat ini.');
    }
  }
}
