// Panel antarmuka: toko, pasar, bengkel, museum, misi, hewan, skill, pos gerbang, tas, menu.
import {
  GEAR, TIER_NAMES, gearName, gearMaxDur, enchantCost, repairCost, CONS, LAMP, bagCap, bagCost, cartCap, cartCost, ITEMS, RARITY_COLOR,
  itemName, itemValue, keyId, keyGrade, fmt, PETS, SKILLS, xpNeed, ACHIEVEMENTS, THEMES, THEME_SET_REWARD, insurancePrice, liftPrice,
  levelInfo, VERSION, VERSION_DATE, ORE_NAMES, ORE_COLORS, MOB_STATS, oreTier,
} from './data.js';
import * as St from './state.js';
import { panelAkun, aksiAkun, newForm } from './akunui.js';
import { AKUN_AKTIF } from './akun.js';

const hexc = (c) => (c === -1 ? 'linear-gradient(90deg,#f66,#fd6,#6f6,#6df,#d6f)' : '#' + (c >>> 0).toString(16).padStart(6, '0'));
const coin = (n) => '🪙' + fmt(n);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g_akun = (ui) => ui.g.akun;
const durCol = (f) => (f > 0.5 ? '#58c860' : f > 0.2 ? '#e8b84a' : '#e0483c');

export class UI {
  constructor(g) {
    this.g = g; this.cur = null; this.tab = 0; this.arg = null; this.confirm = null;
    this.f = newForm(); this.pesan = null; this.busy = false; this.papanMuat = false;
    this.el = document.getElementById('modal'); this.titleEl = document.getElementById('m-title');
    this.tabsEl = document.getElementById('m-tabs'); this.body = document.getElementById('m-body');
    this.closeBtn = document.getElementById('m-close');
    this.closeBtn.addEventListener('click', () => this.close());
    window.addEventListener('keydown', (e) => this.onKey(e));
    const catat = (e) => { const t = e.target, k = t && t.dataset && t.dataset.f; if (k) this.f[k] = t.type === 'checkbox' ? t.checked : t.value; };
    this.el.addEventListener('input', catat); this.el.addEventListener('change', catat);
    this.el.addEventListener('click', (e) => {
      const t = e.target.closest('[data-tab]');
      if (t) { this.tab = +t.dataset.tab; this.g.sfx('ui'); this.confirm = null; this.render(); return; }
      const a = e.target.closest('[data-a]');
      if (a && !a.classList.contains('off')) { this.act(a.dataset.a, a.dataset); }
      else if (e.target === this.el) this.close();
    });
  }
  get open_() { return !this.el.classList.contains('hide'); }
  open(name, tab = 0, arg = null) {
    this.cur = name; this.tab = tab; this.arg = arg; this.confirm = null; this.pesan = null;
    this.el.classList.toggle('over', !this.g.started); // dari layar judul: tampil di atasnya
    this.el.classList.remove('hide'); this.g.onModal(true); this.render(true);
    this.initialFocus();
  }
  close() {
    if (!this.open_) return;
    this.el.classList.add('hide'); this.el.classList.remove('over'); this.cur = null; this.g.save();
    const ae = document.activeElement; if (ae && ae !== document.body) ae.blur();
    this.g.onModal(false);
  }
  /* ---------- keyboard ---------- */
  focusList(zone) {
    if (zone === 'tabs') return [...this.tabsEl.querySelectorAll('button')];
    return [...this.body.querySelectorAll('button:not(.off), input')];
  }
  focusEl(el) { if (!el || this.g.touchUI) return; try { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' }); } catch (_) {} }
  initialFocus() {
    const t = this.tabsEl.querySelector('.mtab.on');
    this.focusEl(this.tabsEl.classList.contains('hide') ? this.closeBtn : t || this.closeBtn);
  }
  onKey(e) {
    if (!this.open_ || e.ctrlKey || e.metaKey || e.altKey) return;
    const c = e.code, tag = e.target && e.target.tagName, typing = tag === 'TEXTAREA' || tag === 'INPUT';
    if (c === 'Escape' || (!typing && ((c === 'KeyI' && this.cur === 'bag') || (c === 'KeyK' && this.cur === 'skill') || (c === 'KeyP' && this.cur === 'menu')))) { e.preventDefault(); this.close(); return; }
    if (c === 'Tab') {
      const list = [this.closeBtn, ...this.focusList('tabs'), ...this.body.querySelectorAll('button:not(.off), textarea, input')];
      const i = list.indexOf(document.activeElement);
      const n = e.shiftKey ? (i <= 0 ? list.length - 1 : i - 1) : (i >= list.length - 1 ? 0 : i + 1);
      e.preventDefault(); this.focusEl(list[n]); return;
    }
    if (typing && tag === 'INPUT' && c === 'Enter') {
      const b = this.body.querySelector('[data-enter]:not(.off)'); if (b) { e.preventDefault(); b.click(); } return;
    }
    if (typing && !(tag === 'INPUT' && (c === 'ArrowDown' || c === 'ArrowUp'))) return;
    if (c === 'ArrowLeft' || c === 'ArrowRight') {
      const n = this.focusList('tabs').length; if (!n || this.tabsEl.classList.contains('hide')) return;
      e.preventDefault(); this.tab = (this.tab + (c === 'ArrowRight' ? 1 : n - 1)) % n; this.confirm = null; this.g.sfx('ui'); this.render(true, 'tabs'); return;
    }
    if (c === 'ArrowDown' || c === 'ArrowUp') {
      e.preventDefault();
      const list = this.focusList('body'), i = list.indexOf(document.activeElement);
      if (c === 'ArrowDown') { this.focusEl(i < 0 ? list[0] : list[Math.min(list.length - 1, i + 1)]); }
      else if (i > 0) this.focusEl(list[i - 1]);
      else if (i === 0) this.initialFocus();
      return;
    }
    if ((c === 'Enter' || c === 'Space') && (document.activeElement === document.body || !this.el.contains(document.activeElement))) { e.preventDefault(); this.focusEl(this.focusList('body')[0] || this.closeBtn); }
  }
  render(top, zoneForce) {
    const S = this.g.S, y = this.body.scrollTop;
    // ingat posisi fokus keyboard agar tidak hilang saat panel digambar ulang
    const ae = document.activeElement; let zone = zoneForce || null, idx = -1;
    if (!zone && ae) {
      if (this.body.contains(ae)) { zone = 'body'; idx = this.focusList('body').indexOf(ae); }
      else if (this.tabsEl.contains(ae)) zone = 'tabs';
      else if (ae === this.closeBtn) zone = 'x';
    }
    const p = this['p_' + this.cur]();
    this.titleEl.textContent = p.title;
    this.tabsEl.innerHTML = p.tabs ? p.tabs.map((t, i) => `<button class="mtab ${i === this.tab ? 'on' : ''}" data-tab="${i}">${t}</button>`).join('') : '';
    this.tabsEl.classList.toggle('hide', !p.tabs);
    this.body.innerHTML = p.html;
    this.body.scrollTop = top ? 0 : y;
    this.body.querySelectorAll('.btn.off').forEach((b) => { b.tabIndex = -1; b.setAttribute('aria-disabled', 'true'); });
    if (zone === 'tabs') this.focusEl(this.tabsEl.querySelector('.mtab.on') || this.tabsEl.querySelector('button'));
    else if (zone === 'body') { const l = this.focusList('body'); this.focusEl(l[Math.max(0, Math.min(idx, l.length - 1))] || this.closeBtn); }
    else if (zone === 'x') this.closeBtn.focus({ preventScroll: true });
    this.g.refreshHud(true);
  }
  say(t, kind) { this.g.toast(t, kind); }
  buyFail(msg) { this.g.sfx('no'); this.say(msg || 'Uang tidak cukup!', 'bad'); }

  /* ---------- aksi ---------- */
  act(a, d) {
    if (a.startsWith('a_')) { aksiAkun(this, a, d); return; }
    const g = this.g, S = g.S;
    switch (a) {
      case 'akun': this.open('akun'); return;
      case 'buygear': {
        const kind = d.k, t = +d.t, price = GEAR[kind].price[t - 1];
        if (S.money < price) return this.buyFail();
        S.money -= price; S.gear[kind] = { t, dur: gearMaxDur(kind, t, 0), enc: 0 }; g.sfx('buy');
        this.say(gearName(kind, t) + ' dibeli!', 'good'); g.onGearChanged(); break;
      }
      case 'buycons': {
        const id = d.k, n = +d.n, price = (id === 'arrow' ? CONS.arrow.price : CONS[id].price) * n;
        const room = CONS[id].max - S.cons[id];
        if (room <= 0) return this.buyFail(CONS[id].name + ' sudah penuh!');
        const cnt = Math.min(n, room), cost = Math.ceil(price * cnt / n);
        if (S.money < cost) return this.buyFail();
        S.money -= cost; S.cons[id] += cnt; g.sfx('buy'); g.onGearChanged(); break;
      }
      case 'upbag': { const c = bagCost(S.bagLv); if (S.money < c) return this.buyFail(); S.money -= c; S.bagLv++; g.sfx('buy'); this.say('Tas ditingkatkan! Kapasitas ' + St.capacity(S), 'good'); break; }
      case 'upcart': { const c = cartCost(S.cartLv); if (S.money < c) return this.buyFail(); S.money -= c; S.cartLv++; g.sfx('buy'); this.say('Kereta ditingkatkan!', 'good'); g.onGearChanged(); break; }
      case 'uplamp': { if (S.lampLv >= 5) return; const c = LAMP.cost[S.lampLv]; if (S.money < c) return this.buyFail(); S.money -= c; S.lampLv++; S.lamp = LAMP.tank[S.lampLv]; g.sfx('buy'); this.say('Lampu ditingkatkan!', 'good'); break; }
      case 'sell1': case 'sellall': {
        const key = d.k, n = a === 'sell1' ? 1 : (S.inv[key] || 0);
        const got = St.sell(S, key, n); if (got) { g.sfx('coin'); g.feed('+' + fmt(got) + ' 🪙', '#ffe070'); } break;
      }
      case 'sellev': { const got = St.sellAll(S); if (got) { g.sfx('coin'); this.say('Semua barang terjual: ' + coin(got), 'good'); } else this.buyFail('Tas kosong'); break; }
      case 'repair': {
        const kind = d.k, gr = S.gear[kind]; if (!gr) return;
        const c = repairCost(kind, gr); if (c <= 0) return; if (S.money < c) return this.buyFail();
        S.money -= c; gr.dur = gearMaxDur(kind, gr.t, gr.enc); g.sfx('buy'); g.onGearChanged(); break;
      }
      case 'repairall': {
        let tot = 0; for (const k in S.gear) if (S.gear[k]) tot += repairCost(k, S.gear[k]);
        if (!tot) return; if (S.money < tot) return this.buyFail();
        S.money -= tot; for (const k in S.gear) if (S.gear[k]) S.gear[k].dur = gearMaxDur(k, S.gear[k].t, S.gear[k].enc);
        g.sfx('buy'); g.onGearChanged(); break;
      }
      case 'enchant': {
        const kind = d.k, gr = S.gear[kind]; if (!gr) return;
        const c = enchantCost(kind, gr.t, gr.enc); if (S.money < c) return this.buyFail();
        S.money -= c; gr.enc++; gr.dur = Math.max(gr.dur, Math.round(gr.dur * 1.04)); g.sfx('levelup'); this.say(gearName(kind, gr.t) + ' +' + gr.enc, 'good'); g.onGearChanged(); break;
      }
      case 'smelt': case 'smeltall': {
        const key = d.k, id = keyId(key), gd = keyGrade(key), cnt = a === 'smelt' ? 1 : Math.min(S.inv[key] || 0, 9999);
        const unit = Math.ceil(itemValue(id, gd) * 0.15), tot = unit * cnt;
        if (!cnt) return; if (S.money < tot) return this.buyFail('Biaya lebur kurang');
        const nid = 'i' + id.slice(1); S.money -= tot; S.inv[key] -= cnt; if (S.inv[key] <= 0) delete S.inv[key];
        S.inv[nid + '@' + gd] = (S.inv[nid + '@' + gd] || 0) + cnt; g.sfx('buy'); break;
      }
      case 'craft': this.doCraft(+d.i); break;
      case 'claimq': { if (St.claimQuest(S, +d.i)) { g.sfx('win'); this.say('Hadiah misi diterima!', 'good'); } else this.buyFail('Syarat belum terpenuhi'); break; }
      case 'claimach': { if (St.claimAch(S, d.k)) { g.sfx('win'); this.say('Hadiah pencapaian diterima!', 'good'); } break; }
      case 'claimset': { if (St.claimSet(S, +d.t)) { g.sfx('win'); this.say('Koleksi lengkap! Hadiah diterima.', 'good'); } break; }
      case 'buypet': { const p = PETS[d.k]; if (S.money < p.price) return this.buyFail(); S.money -= p.price; S.pets.owned[d.k] = true; S.pets.active = d.k; g.sfx('buy'); g.onGearChanged(); break; }
      case 'setpet': { S.pets.active = d.k === 'none' ? null : d.k; g.sfx('ui'); g.onGearChanged(); break; }
      case 'skill': { const id = d.k, def = SKILLS.find((s) => s.id === id); if (S.skillPts > 0 && St.sk(S, id) < def.max) { S.skillPts--; S.skills[id] = St.sk(S, id) + 1; g.sfx('levelup'); g.onGearChanged(); } break; }
      case 'lift': {
        const L = +d.l, price = +d.p; if (S.money < price) return this.buyFail();
        S.money -= price; this.close(); g.enterCave(L, L === 1 ? 'surface' : 'lift'); return;
      }
      case 'insure': { const c = insurancePrice(Math.max(1, S.maxLevel)); if (S.insured) return; if (S.money < c) return this.buyFail(); S.money -= c; S.insured = true; g.sfx('buy'); this.say('Asuransi aktif untuk satu perjalanan.', 'good'); break; }
      case 'drop': { const key = d.k; delete S.inv[key]; g.sfx('ui'); break; }
      case 'toggle': { S.settings[d.k] = !S.settings[d.k]; g.applySettings(); break; }
      case 'sens': { S.settings.sens = Math.max(0.4, Math.min(2.5, +(S.settings.sens + +d.d).toFixed(1))); break; }
      case 'savenow': { g.save(); if (g.akun.masuk) g.akun.pushNow(); this.say(g.akun.masuk ? 'Tersimpan (perangkat + akun)!' : 'Tersimpan!', 'good'); break; }
      case 'export': { this.arg = St.exportSave(S); break; }
      case 'import': { const v = document.getElementById('imp'); const o = St.importSave(v ? v.value : ''); if (!o) { this.buyFail('Kode tidak valid'); return; } g.importState(o); return; }
      case 'resume': this.close(); return;
      case 'askreset': this.confirm = d.k; break;
      case 'noreset': this.confirm = null; break;
      case 'reset': g.resetGame(); return;
      case 'prestige': g.doPrestige(); return;
      case 'toscroll': { this.close(); g.useScroll(); return; }
      case 'unstick': { this.close(); g.unstick(true); return; }
      case 'fullscreen': {
        const el = document.documentElement;
        try { if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); else this.say('Perangkat ini tidak mendukung layar penuh (tambahkan ke layar utama).', ''); } catch (_) {}
        return;
      }
    }
    this.render();
  }
  doCraft(i) {
    const g = this.g, S = g.S, r = RECIPES[i];
    const keys = Object.keys(S.inv).filter((k) => { const it = ITEMS[keyId(k)]; return it.kind === r.kind && it.idx === r.idx && S.inv[k] > 0; }).sort((a, b) => keyGrade(a) - keyGrade(b));
    let have = 0; keys.forEach((k) => (have += S.inv[k]));
    if (have < r.n) return this.buyFail('Bahan kurang');
    if (S.money < r.fee) return this.buyFail();
    if (S.cons[r.out] >= CONS[r.out].max) return this.buyFail(CONS[r.out].name + ' penuh');
    let need = r.n;
    for (const k of keys) { const t = Math.min(need, S.inv[k]); S.inv[k] -= t; need -= t; if (S.inv[k] <= 0) delete S.inv[k]; if (!need) break; }
    S.money -= r.fee; S.cons[r.out] = Math.min(CONS[r.out].max, S.cons[r.out] + r.qty); g.sfx('buy'); g.onGearChanged();
  }

  /* ---------- tampilan bersama ---------- */
  gearRows(kinds) {
    const S = this.g.S; let h = '';
    for (const kind of kinds) {
      h += `<h4>${GEAR[kind].icon} ${GEAR[kind].name}</h4>`;
      const cur = S.gear[kind] ? S.gear[kind].t : 0;
      for (let t = 1; t <= 8; t++) {
        const d = GEAR[kind], price = d.price[t - 1];
        let info = '';
        if (kind === 'pick') info = `Kecepatan ×${d.speed[t - 1]} · awet ${d.dur[t - 1]} · bijih tingkat ≤${t}`;
        else if (kind === 'bor') info = `Menggali 3 blok sekaligus · ×${d.speed[t - 1]} · awet ${d.dur[t - 1]} · bijih tingkat ≤${t}`;
        else if (kind === 'sword') info = `Serangan ${d.dmg[t - 1]} · awet ${d.dur[t - 1]}`;
        else if (kind === 'bow') info = `Serangan ${d.dmg[t - 1]} · awet ${d.dur[t - 1]} · butuh panah`;
        else info = `Kurangi damage ${Math.round(d.red[t - 1] * 100)}% · awet ${d.dur[t - 1]}`;
        const own = cur === t, lower = cur > t;
        const can = S.money >= price;
        h += `<div class="row ${own ? 'eq' : ''} ${lower ? 'lock' : ''}"><div class="ic">${d.icon}</div><div class="inf"><b>${gearName(kind, t)}</b><span>${info}</span></div>` +
          (own ? '<span class="grn">Dipakai</span>' : lower ? '<span class="mut">—</span>' : `<button class="btn ${can ? '' : 'off'}" data-a="buygear" data-k="${kind}" data-t="${t}">${price ? coin(price) : 'Gratis'}</button>`) + '</div>';
      }
    }
    return h;
  }

  /* ---------- panel: toko ---------- */
  p_toko() {
    const S = this.g.S, t = this.tab; let h = `<div class="mut">Uangmu: <span class="gold">${coin(S.money)}</span> · Membeli tingkat lebih tinggi mengganti alat lama (tempaan hilang).</div>`;
    if (t === 0) h += this.gearRows(['pick', 'bor']);
    else if (t === 1) h += this.gearRows(['sword', 'bow']);
    else if (t === 2) h += this.gearRows(['armor']);
    else if (t === 3) {
      h += '<h4>Perbekalan (hilang jika pingsan)</h4>';
      for (const id of Object.keys(CONS)) {
        const c = CONS[id], n1 = id === 'arrow' ? 10 : 1, n2 = id === 'arrow' ? 50 : 5;
        h += `<div class="row"><div class="ic">${c.icon}</div><div class="inf"><b>${c.name}</b><span>${c.desc} · punya ${S.cons[id]}/${c.max}</span></div>` +
          `<div class="btns"><button class="btn ${S.money >= c.price * n1 ? '' : 'off'}" data-a="buycons" data-k="${id}" data-n="${n1}">+${n1} ${coin(c.price * n1)}</button>` +
          `<button class="btn ${S.money >= c.price * n2 ? '' : 'off'}" data-a="buycons" data-k="${id}" data-n="${n2}">+${n2} ${coin(c.price * n2)}</button></div></div>`;
      }
    } else {
      const cap = St.capacity(S);
      h += `<h4>🎒 Tas</h4><div class="row"><div class="ic">🎒</div><div class="inf"><b>Tas tingkat ${S.bagLv + 1}</b><span>Kapasitas tas ${bagCap(S.bagLv)} → ${bagCap(S.bagLv + 1)}</span></div><button class="btn ${S.money >= bagCost(S.bagLv) ? '' : 'off'}" data-a="upbag">${coin(bagCost(S.bagLv))}</button></div>`;
      h += `<h4>🛒 Kereta barang</h4><div class="row"><div class="ic">🛒</div><div class="inf"><b>${S.cartLv ? 'Kereta tingkat ' + S.cartLv : 'Belum punya kereta'}</b><span>Tambahan kapasitas ${cartCap(S.cartLv)} → ${cartCap(S.cartLv + 1)}</span></div><button class="btn ${S.money >= cartCost(S.cartLv) ? '' : 'off'}" data-a="upcart">${S.cartLv ? 'Tingkatkan' : 'Beli'} ${coin(cartCost(S.cartLv))}</button></div>`;
      h += `<h4>🔦 Lampu</h4>` + (S.lampLv >= 5
        ? `<div class="row"><div class="ic">🔦</div><div class="inf"><b>Lampu tingkat maksimum</b><span>Minyak ${LAMP.tank[5]} dtk · sinar ${LAMP.radius[5]} blok</span></div></div>`
        : `<div class="row"><div class="ic">🔦</div><div class="inf"><b>Lampu tingkat ${S.lampLv + 1}</b><span>Minyak ${LAMP.tank[S.lampLv]}→${LAMP.tank[S.lampLv + 1]} dtk · sinar ${LAMP.radius[S.lampLv]}→${LAMP.radius[S.lampLv + 1]} blok</span></div><button class="btn ${S.money >= LAMP.cost[S.lampLv] ? '' : 'off'}" data-a="uplamp">${coin(LAMP.cost[S.lampLv])}</button></div>`);
      h += `<div class="mut" style="margin-top:8px">Total kapasitas sekarang: <b class="gold">${cap}</b> barang.</div>`;
    }
    return { title: '🔨 Toko Peralatan — Pak Gunawan', tabs: ['Alat', 'Senjata', 'Zirah', 'Perbekalan', 'Upgrade'], html: h };
  }

  /* ---------- panel: pasar ---------- */
  p_pasar() {
    const S = this.g.S, list = St.invList(S), dem = St.demandIds(S);
    let h = `<div class="row" style="border-color:#e8b84a"><div class="ic">⭐</div><div class="inf"><b>Dicari hari ini (harga ×2)</b><span>${dem.map((i) => ITEMS[i].name).join(' · ')}</span></div></div>`;
    h += `<div class="mut">Nilai semua barangmu: <span class="gold">${coin(St.invValue(S))}</span> · Bonus harga +${Math.round((St.sellMult(S) - 1) * 100)}%</div>`;
    if (!list.length) h += '<div class="center mut" style="padding:24px">Tas kosong. Pergilah menambang!</div>';
    for (const k of list) {
      const id = keyId(k), it = ITEMS[id], f = St.marketFactor(id), isD = dem.includes(id), n = S.inv[k];
      const arrow = f > 1.07 ? '<span class="grn">▲</span>' : f < 0.93 ? '<span class="red">▼</span>' : '';
      h += `<div class="row"><div class="ic"><span class="sw" style="background:${hexc(it.color)}"></span></div><div class="inf"><b style="color:${RARITY_COLOR[it.rar]}">${itemName(k)} ×${n} ${isD ? '<span class="tag gold">DICARI</span>' : ''}</b><span>${coin(St.unitPrice(S, k))} /buah ${arrow}</span></div>` +
        `<div class="btns"><button class="btn" data-a="sell1" data-k="${k}">Jual 1</button><button class="btn g" data-a="sellall" data-k="${k}">Jual ${n}</button></div></div>`;
    }
    if (list.length) h += `<div class="center" style="margin-top:8px"><button class="btn g" style="font-size:14px;padding:9px 18px" data-a="sellev">JUAL SEMUA ${coin(St.invValue(S))}</button></div>`;
    return { title: '💰 Pasar Kolektor — Bu Sari', tabs: null, html: h };
  }

  /* ---------- panel: bengkel ---------- */
  p_bengkel() {
    const S = this.g.S, t = this.tab; let h = `<div class="mut">Uangmu: <span class="gold">${coin(S.money)}</span></div>`;
    if (t === 0) {
      let tot = 0, any = false;
      for (const k of ['pick', 'bor', 'sword', 'bow', 'armor']) {
        const gr = S.gear[k]; if (!gr) continue; any = true;
        const max = gearMaxDur(k, gr.t, gr.enc), f = gr.dur / max, c = repairCost(k, gr); tot += c;
        h += `<div class="row"><div class="ic">${GEAR[k].icon}</div><div class="inf"><b>${gearName(k, gr.t)}${gr.enc ? ' +' + gr.enc : ''}</b><span>Durabilitas ${gr.dur}/${max}${gr.dur <= 0 ? ' <span class="red">RUSAK</span>' : ''}</span><div class="dbar"><i style="width:${f * 100}%;background:${durCol(f)}"></i></div></div><button class="btn ${c > 0 && S.money >= c ? '' : 'off'}" data-a="repair" data-k="${k}">${c > 0 ? 'Perbaiki ' + coin(c) : 'Bagus'}</button></div>`;
      }
      if (!any) h += '<div class="center mut" style="padding:20px">Belum ada alat.</div>';
      h += `<div class="center" style="margin-top:8px"><button class="btn g ${tot > 0 && S.money >= tot ? '' : 'off'}" data-a="repairall">PERBAIKI SEMUA ${coin(tot)}</button></div>`;
    } else if (t === 1) {
      h += '<div class="mut">Lebur bijih jadi batang: nilai jual ×1,6. Biaya 15% dari nilai bijih. (Batu bara tidak bisa dilebur.)</div>';
      const keys = Object.keys(S.inv).filter((k) => ITEMS[keyId(k)].kind === 'ore' && ITEMS[keyId(k)].idx >= 1);
      if (!keys.length) h += '<div class="center mut" style="padding:20px">Tidak ada bijih yang bisa dilebur.</div>';
      keys.sort((a, b) => itemValue(keyId(b), keyGrade(b)) - itemValue(keyId(a), keyGrade(a)));
      for (const k of keys) {
        const id = keyId(k), it = ITEMS[id], n = S.inv[k], unit = Math.ceil(itemValue(id, keyGrade(k)) * 0.15);
        h += `<div class="row"><div class="ic"><span class="sw" style="background:${hexc(it.color)}"></span></div><div class="inf"><b>${itemName(k)} ×${n}</b><span>Biaya ${coin(unit)} per buah</span></div><div class="btns"><button class="btn ${S.money >= unit ? '' : 'off'}" data-a="smelt" data-k="${k}">Lebur 1</button><button class="btn g ${S.money >= unit * n ? '' : 'off'}" data-a="smeltall" data-k="${k}">Semua ${coin(unit * n)}</button></div></div>`;
      }
    } else if (t === 2) {
      h += '<div class="mut">Buat perbekalan dari barang hasil kalahkan musuh (kualitas apa pun).</div>';
      RECIPES.forEach((r, i) => {
        const have = Object.keys(S.inv).reduce((a, k) => { const it = ITEMS[keyId(k)]; return a + (it.kind === r.kind && it.idx === r.idx ? S.inv[k] : 0); }, 0);
        const ok = have >= r.n && S.money >= r.fee;
        h += `<div class="row"><div class="ic">${CONS[r.out].icon}</div><div class="inf"><b>${CONS[r.out].name} ×${r.qty}</b><span>${r.n}× ${r.needName} (punya ${have}) + ${coin(r.fee)}</span></div><button class="btn ${ok ? 'g' : 'off'}" data-a="craft" data-i="${i}">Buat</button></div>`;
      });
    } else {
      h += '<div class="mut">Tempa menambah +8% kekuatan per tingkat (zirah: kurangi lebih banyak damage). Tanpa batas, biaya naik terus.</div>';
      for (const k of ['pick', 'bor', 'sword', 'bow', 'armor']) {
        const gr = S.gear[k]; if (!gr) continue;
        const c = enchantCost(k, gr.t, gr.enc);
        h += `<div class="row"><div class="ic">${GEAR[k].icon}</div><div class="inf"><b>${gearName(k, gr.t)} +${gr.enc}</b><span>Tempa ke +${gr.enc + 1}</span></div><button class="btn ${S.money >= c ? '' : 'off'}" data-a="enchant" data-k="${k}">${coin(c)}</button></div>`;
      }
    }
    return { title: '⚒️ Bengkel & Peleburan — Pak Tarno', tabs: ['Perbaiki', 'Peleburan', 'Buat', 'Tempa'], html: h };
  }

  /* ---------- panel: museum ---------- */
  p_museum() {
    const S = this.g.S; let h = `<div class="mut">Temukan semua barang dari setiap tema gua untuk hadiah besar. Kolektor menemukan <b class="gold">${S.stats.found}</b> jenis barang.</div>`;
    for (let t = 0; t < 5; t++) {
      const p = St.setProgress(S, t), done = p.have === p.total;
      h += `<h4>${THEMES[t].name} — ${p.have}/${p.total}</h4><div class="grid">`;
      for (const id of St.setIds(t)) {
        const it = ITEMS[id], got = S.collection[id] !== undefined;
        h += `<div class="cell ${got ? '' : 'no'}"><span class="sw" style="background:${got ? hexc(it.color) : '#444'}"></span><div style="color:${RARITY_COLOR[it.rar]}">${got ? it.name : '???'}</div><div class="mut">${got ? '★' + S.collection[id] : ''}</div></div>`;
      }
      h += '</div>';
      h += `<div class="row" style="margin-top:6px"><div class="ic">🏆</div><div class="inf"><b>Hadiah koleksi ${THEMES[t].name}</b><span>${coin(THEME_SET_REWARD[t])} + 2 poin skill</span></div>` +
        (S.setClaimed[t] ? '<span class="grn">Diambil</span>' : `<button class="btn g ${done ? '' : 'off'}" data-a="claimset" data-t="${t}">Ambil</button>`) + '</div>';
    }
    return { title: '🏛️ Museum Koleksi — Prof. Lestari', tabs: null, html: h };
  }

  /* ---------- panel: balai misi ---------- */
  p_balai() {
    const S = this.g.S; St.ensureQuests(S); let h = '';
    if (this.tab === 0) {
      h += '<div class="mut">Misi harian — berganti setiap hari.</div>';
      S.quests.list.forEach((q, i) => {
        const pg = St.questProgress(S, q), ok = pg >= q.target;
        h += `<div class="row ${q.claimed ? 'lock' : ''}"><div class="ic">${q.type === 'fetch' ? '📦' : q.type === 'kill' ? '⚔️' : '⬇️'}</div><div class="inf"><b>${St.questText(q)}</b><span>Hadiah ${coin(q.reward)} · ${pg}/${q.target}</span><div class="dbar"><i style="width:${pg / q.target * 100}%;background:#58b0ff"></i></div></div>` +
          (q.claimed ? '<span class="grn">Selesai</span>' : `<button class="btn ${ok ? 'g' : 'off'}" data-a="claimq" data-i="${i}">${q.type === 'fetch' ? 'Antar' : 'Ambil'}</button>`) + '</div>';
      });
    } else {
      for (const a of ACHIEVEMENTS) {
        const pg = St.achProgress(S, a), ok = pg >= a.goal, got = S.ach[a.id];
        h += `<div class="row ${got ? 'lock' : ''}"><div class="ic">🏅</div><div class="inf"><b>${a.name}</b><span>${a.desc} · ${fmt(pg)}/${fmt(a.goal)}</span><div class="dbar"><i style="width:${pg / a.goal * 100}%;background:#e8b84a"></i></div></div>` +
          (got ? '<span class="grn">Diambil</span>' : `<button class="btn ${ok ? 'g' : 'off'}" data-a="claimach" data-k="${a.id}">${coin(a.reward)}</button>`) + '</div>';
      }
    }
    return { title: '📜 Balai Misi — Pak Kades', tabs: ['Misi Harian', 'Pencapaian'], html: h };
  }

  /* ---------- panel: kandang ---------- */
  p_kandang() {
    const S = this.g.S; let h = '<div class="mut">Satu hewan dapat menemanimu ke dalam gua. Hewan tidak pernah mati dan tidak hilang saat pingsan.</div>';
    for (const k in PETS) {
      const p = PETS[k], own = S.pets.owned[k], act = S.pets.active === k;
      h += `<div class="row ${act ? 'eq' : ''}"><div class="ic">${p.icon}</div><div class="inf"><b>${p.name}</b><span>${p.desc}</span></div>` +
        (!own ? `<button class="btn ${S.money >= p.price ? '' : 'off'}" data-a="buypet" data-k="${k}">${coin(p.price)}</button>` : act ? '<button class="btn r" data-a="setpet" data-k="none">Simpan</button>' : `<button class="btn g" data-a="setpet" data-k="${k}">Bawa</button>`) + '</div>';
    }
    return { title: '🐾 Kandang Hewan — Mbak Tika', tabs: null, html: h };
  }

  /* ---------- panel: skill / pelatih ---------- */
  skillHtml() {
    const S = this.g.S;
    let h = `<div class="row" style="border-color:#58b0ff"><div class="ic">⭐</div><div class="inf"><b>Level ${S.lvl}</b><span>XP ${fmt(S.xp)}/${fmt(xpNeed(S.lvl))} · Poin skill: <b class="gold">${S.skillPts}</b></span><div class="dbar"><i style="width:${S.xp / xpNeed(S.lvl) * 100}%;background:#58b0ff"></i></div></div></div>`;
    for (const s of SKILLS) {
      const lv = St.sk(S, s.id);
      h += `<div class="row"><div class="ic">✦</div><div class="inf"><b>${s.name} ${lv}/${s.max}</b><span>${s.desc}</span></div><button class="btn ${S.skillPts > 0 && lv < s.max ? 'g' : 'off'}" data-a="skill" data-k="${s.id}">+1</button></div>`;
    }
    return h;
  }
  p_skill() { return { title: '⭐ Pohon Skill', tabs: null, html: this.skillHtml() }; }
  p_pelatih() {
    const S = this.g.S;
    if (this.tab === 0) return { title: '🥋 Aula Pelatih — Pak Bayu', tabs: ['Skill', 'Prestise'], html: this.skillHtml() };
    const need = St.prestigeNeed(S), ok = St.canPrestige(S);
    const h = `<div class="row" style="border-color:#c070ff"><div class="ic">🌟</div><div class="inf"><b>Bintang Kolektor: ${S.stars}</b><span>Setiap bintang: harga jual +12%, peluang barang ganda +4%, modal awal +150.</span></div></div>` +
      `<div class="mut" style="margin:8px 0;line-height:1.6">Prestise mengulang permainan dari awal: uang, alat, tas, skill, dan kemajuan tingkat direset. Yang <b class="gold">dipertahankan</b>: buku koleksi, pencapaian, dan bintang.<br>Syarat: capai tingkat <b class="gold">${need}</b> (rekormu: ${S.maxLevel}).</div>` +
      (this.confirm === 'prestige' ? `<div class="center"><div class="red" style="margin-bottom:6px">Yakin mulai ulang dan ambil 1 bintang?</div><button class="btn r" data-a="prestige">YA, PRESTISE</button> <button class="btn" data-a="noreset">Batal</button></div>`
        : `<div class="center"><button class="btn ${ok ? 'b' : 'off'}" data-a="askreset" data-k="prestige">🌟 PRESTISE</button></div>`);
    return { title: '🥋 Aula Pelatih — Pak Bayu', tabs: ['Skill', 'Prestise'], html: h };
  }

  /* ---------- panel: pos gerbang ---------- */
  p_pos() {
    const S = this.g.S; let h = '';
    if (this.tab === 0) {
      h += '<div class="mut">Lift membawamu langsung ke awal tingkat yang sudah dibuka. Buka lift baru dengan mengalahkan bos tiap 10 tingkat.</div>';
      h += `<div class="row"><div class="ic">⬇️</div><div class="inf"><b>Tingkat 1 — ${levelInfo(1).name}</b><span>Pintu gua biasa</span></div><button class="btn g" data-a="lift" data-l="1" data-p="0">Gratis</button></div>`;
      for (let k = 1; k <= S.checkpoints; k++) {
        const L = k * 10 + 1, p = liftPrice(k);
        h += `<div class="row"><div class="ic">🛗</div><div class="inf"><b>Tingkat ${L} — ${levelInfo(L).name}</b><span>Setelah bos tingkat ${k * 10}</span></div><button class="btn ${S.money >= p ? '' : 'off'}" data-a="lift" data-l="${L}" data-p="${p}">${coin(p)}</button></div>`;
      }
      if (!S.checkpoints) h += '<div class="center mut" style="padding:14px">Belum ada lift terbuka. Kalahkan bos di tingkat 10!</div>';
    } else if (this.tab === 1) {
      const c = insurancePrice(Math.max(1, S.maxLevel));
      h += `<div class="mut" style="line-height:1.6">Asuransi berlaku <b>satu perjalanan</b>: jika pingsan, kamu tetap membawa <b class="gold">separuh</b> dari setiap tumpukan barang tambang. Hilang bila kembali ke permukaan.</div>`;
      h += `<div class="row ${S.insured ? 'eq' : ''}"><div class="ic">🛡️</div><div class="inf"><b>Asuransi Penyelamat</b><span>${S.insured ? 'Sudah aktif!' : 'Harga naik mengikuti rekor kedalamanmu'}</span></div>` + (S.insured ? '<span class="grn">Aktif</span>' : `<button class="btn ${S.money >= c ? '' : 'off'}" data-a="insure">${coin(c)}</button>`) + '</div>';
    } else {
      const st = S.stats;
      h += `<div class="row"><div class="inf"><b>Catatan Penjelajah</b><span>Rekor kedalaman: tingkat ${S.maxLevel} · Blok ditambang: ${fmt(st.blocks)} · Musuh dikalahkan: ${fmt(st.kills)} · Bos: ${st.bosses} · Pingsan: ${st.deaths} · Barang terjual: ${coin(st.sold)}</span></div></div>`;
      h += '<div class="mut" style="line-height:1.7;margin-top:8px">Tips: bawa Gulungan Pulang untuk keluar cepat. Batu retak (kuning) akan runtuh bila diinjak. Kantong gas hijau meracuni. Lava membakar!</div>';
    }
    return { title: '🚪 Pos Gerbang Tambang', tabs: ['Lift', 'Asuransi', 'Catatan'], html: h };
  }

  /* ---------- panel: tas ---------- */
  p_bag() {
    const S = this.g.S;
    if (this.tab === 1) {
      let h = '';
      for (const k of ['pick', 'bor', 'sword', 'bow', 'armor']) {
        const gr = S.gear[k];
        if (!gr) { h += `<div class="row lock"><div class="ic">${GEAR[k].icon}</div><div class="inf"><b>${GEAR[k].name}</b><span>Belum punya</span></div></div>`; continue; }
        const max = gearMaxDur(k, gr.t, gr.enc), f = gr.dur / max;
        h += `<div class="row"><div class="ic">${GEAR[k].icon}</div><div class="inf"><b>${gearName(k, gr.t)}${gr.enc ? ' +' + gr.enc : ''}</b><span>${gr.dur}/${max}${gr.dur <= 0 ? ' RUSAK' : ''}</span><div class="dbar"><i style="width:${f * 100}%;background:${durCol(f)}"></i></div></div></div>`;
      }
      h += '<h4>Perbekalan</h4>';
      for (const id in CONS) h += `<div class="row"><div class="ic">${CONS[id].icon}</div><div class="inf"><b>${CONS[id].name}</b><span>${CONS[id].desc}</span></div><b>×${S.cons[id]}</b></div>`;
      h += `<div class="row"><div class="ic">🔦</div><div class="inf"><b>Minyak lampu</b><span>${Math.ceil(S.lamp)} / ${LAMP.tank[S.lampLv]} detik · sinar ${LAMP.radius[S.lampLv]} blok</span></div></div>`;
      if (S.cons.scroll > 0 && this.g.inCave) h += `<div class="center"><button class="btn g" data-a="toscroll">📜 Pakai Gulungan Pulang</button></div>`;
      return { title: '🎒 Perlengkapan', tabs: ['Barang', 'Perlengkapan'], html: h };
    }
    const list = St.invList(S), cap = St.capacity(S);
    let h = `<div class="mut">Kapasitas: <b class="gold">${St.invCount(S)}/${cap}</b> (tas ${bagCap(S.bagLv)} + kereta ${cartCap(S.cartLv)}${S.pets.active === 'keledai' ? ' + keledai 25' : ''}) · Nilai ≈ ${coin(St.invValue(S))}</div>`;
    if (!list.length) h += '<div class="center mut" style="padding:24px">Tas kosong.</div>';
    for (const k of list) {
      const it = ITEMS[keyId(k)];
      h += `<div class="row"><div class="ic"><span class="sw" style="background:${hexc(it.color)}"></span></div><div class="inf"><b style="color:${RARITY_COLOR[it.rar]}">${itemName(k)} ×${S.inv[k]}</b><span>${coin(St.unitPrice(S, k))} /buah</span></div><button class="btn r" data-a="drop" data-k="${k}">Buang</button></div>`;
    }
    return { title: '🎒 Tas', tabs: ['Barang', 'Perlengkapan'], html: h };
  }

  /* ---------- panel: menu ---------- */
  p_akun() { return panelAkun(this); }
  p_menu() {
    const S = this.g.S;
    if (this.tab === 0) {
      return { title: '☰ Menu', tabs: ['Jeda', 'Pengaturan', 'Tentang'], html: `<div class="center" style="display:flex;flex-direction:column;gap:8px;align-items:center;padding:10px">
        <button class="btn g" style="font-size:15px;padding:10px 24px" data-a="resume">▶ Lanjutkan</button>
        <button class="btn" data-a="savenow">💾 Simpan sekarang</button>
        ${AKUN_AKTIF ? `<button class="btn ${g_akun(this).conflict ? 'r' : 'b'}" data-a="akun">${g_akun(this).conflict ? '⚠ Pilih data akun' : g_akun(this).masuk ? '👤 Akun: ' + esc(g_akun(this).u.nama) : '👤 Masuk / Daftar akun'}</button>` : ''}
        <button class="btn b" data-a="toscroll">📜 Pulang dengan gulungan (${S.cons.scroll})</button>
        <button class="btn" data-a="unstick">🆘 Tersangkut? Pindah ke tempat aman</button>
        <button class="btn" data-a="fullscreen">⛶ Layar penuh</button>
        <div class="mut" style="max-width:420px;line-height:1.6">Permainan tersimpan otomatis di perangkat ini${g_akun(this).masuk ? ' dan di akunmu' : ''}. Rekor: tingkat ${S.maxLevel}.${g_akun(this).masuk ? '<br>' + esc(g_akun(this).statusText()) : ''}</div></div>` };
    }
    if (this.tab === 1) {
      const t = (k, label) => `<div class="row"><div class="inf"><b>${label}</b></div><button class="btn ${S.settings[k] ? 'g' : 'r'}" data-a="toggle" data-k="${k}">${S.settings[k] ? 'AKTIF' : 'MATI'}</button></div>`;
      let h = t('sound', '🔊 Suara') + t('arrow', '🧭 Penunjuk arah tangga') + t('tapMine', '⛏ Tombol aksi layar sentuh: ketuk = mulai/berhenti (tanpa menahan)');
      h += `<div class="row"><div class="inf"><b>🖱️ Kepekaan melihat: ${S.settings.sens.toFixed(1)}</b></div><div class="btns"><button class="btn" data-a="sens" data-d="-0.2">−</button><button class="btn" data-a="sens" data-d="0.2">+</button></div></div>`;
      h += `<h4>Cadangan data</h4><div class="btns" style="justify-content:flex-start"><button class="btn b" data-a="export">Buat kode simpan</button></div>`;
      if (this.arg) h += `<textarea readonly style="width:100%;height:70px;margin-top:6px;background:#120c06;color:#fff;border:2px solid var(--line);font-size:10px;user-select:text;-webkit-user-select:text">${this.arg}</textarea>`;
      h += `<div style="margin-top:6px"><textarea id="imp" placeholder="Tempel kode simpan di sini" style="width:100%;height:50px;background:#120c06;color:#fff;border:2px solid var(--line);font-size:10px;user-select:text;-webkit-user-select:text"></textarea><button class="btn" data-a="import">Muat dari kode</button></div>`;
      h += `<h4>Zona bahaya</h4>` + (this.confirm === 'reset' ? `<div class="red">Hapus SEMUA kemajuan? Tidak bisa dibatalkan.</div><button class="btn r" data-a="reset">YA, HAPUS</button> <button class="btn" data-a="noreset">Batal</button>` : `<button class="btn r" data-a="askreset" data-k="reset">Hapus semua data</button>`);
      return { title: '☰ Menu', tabs: ['Jeda', 'Pengaturan', 'Tentang'], html: h };
    }
    return { title: '☰ Menu', tabs: ['Jeda', 'Pengaturan', 'Tentang'], html: `<div class="center" style="line-height:1.8"><div class="big gold">TAMBANG GUA</div><div>Versi ${VERSION} · ${VERSION_DATE}</div><div class="mut" style="margin-top:8px;text-align:left;max-width:560px;margin-inline:auto">
      • Gua tak terbatas: tiap 10 tingkat berganti tema dan ada bos.<br>• Deeper = barang lebih bagus dan lebih mahal, musuh lebih kuat.<br>• Pingsan: semua barang bawaan hilang; alat dan senjata tinggal separuh durabilitasnya.<br>• Lift, asuransi, hewan, tempaan, prestise: jelajahi desa!</div></div>` };
  }
}

const RECIPES = [
  { kind: 'mob', idx: 0, needName: 'Tulang', n: 2, out: 'arrow', qty: 10, fee: 8 },
  { kind: 'ore', idx: 0, needName: 'Batu Bara', n: 4, out: 'dynamite', qty: 2, fee: 15 },
  { kind: 'mob', idx: 4, needName: 'Lendir', n: 2, out: 'potion', qty: 1, fee: 10 },
  { kind: 'mob', idx: 2, needName: 'Sayap Kelelawar', n: 2, out: 'oil', qty: 1, fee: 10 },
];
