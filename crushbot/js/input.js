// Kendali: keyboard + layar sentuh (joystick kiri, tombol kanan).
// Hasil: { ix, iz } arah layar (-1..1; iz + = ke bawah layar), th/st untuk mode tank, turbo (tahan),
// serangN / jurusN = penghitung tekanan (supaya tekanan singkat tidak hilang).

export class Kendali {
  constructor() {
    this.tombol = new Set();
    this.joy = { aktif: false, id: null, x: 0, y: 0 };
    this.serangN = 0; this.jurusN = 0; this.turboSentuh = false; this.jedaN = 0;
    this.aktif = false;
    this._kb = (e) => this.kunci(e, true); this._ku = (e) => this.kunci(e, false);
    window.addEventListener('keydown', this._kb); window.addEventListener('keyup', this._ku);
    window.addEventListener('blur', () => { this.tombol.clear(); this.turboSentuh = false; this.lepasJoy(); });
  }
  kunci(e, turun) {
    if (!this.aktif) return;
    const k = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'NumpadEnter'].includes(k)) e.preventDefault();   // jangan sampai menekan tombol yang sedang fokus
    if (turun) {
      if (e.repeat) return;
      if (k === 'KeyJ' || k === 'Space' || k === 'Enter') this.serangN++;
      if (k === 'KeyL' || k === 'KeyE') this.jurusN++;
      if (k === 'KeyP' || k === 'Escape') this.jedaN++;
      this.tombol.add(k);
    } else this.tombol.delete(k);
  }
  pasangSentuh(zona, tSerang, tTurbo, tJurus, knop, dasar) {
    this.knop = knop; this.dasar = dasar; this.zona = zona;
    zona.addEventListener('pointerdown', (e) => {
      if (this.joy.aktif) return;
      e.preventDefault();
      const r = zona.getBoundingClientRect();
      this.joy = { aktif: true, id: e.pointerId, cx: e.clientX, cy: e.clientY, x: 0, y: 0 };
      dasar.style.left = (e.clientX - r.left) + 'px'; dasar.style.top = (e.clientY - r.top) + 'px'; dasar.classList.add('aktif');
      knop.style.transform = 'translate(-50%,-50%)';
      try { zona.setPointerCapture(e.pointerId); } catch (er) {}
    });
    zona.addEventListener('pointermove', (e) => {
      if (!this.joy.aktif || e.pointerId !== this.joy.id) return;
      const R = 52; let dx = e.clientX - this.joy.cx, dy = e.clientY - this.joy.cy;
      const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
      this.joy.x = dx / R; this.joy.y = dy / R;
      knop.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    });
    const lepas = (e) => { if (this.joy.aktif && e.pointerId === this.joy.id) this.lepasJoy(); };
    zona.addEventListener('pointerup', lepas); zona.addEventListener('pointercancel', lepas); zona.addEventListener('lostpointercapture', lepas);
    const tekan = (el, fn, lepasFn) => {
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); el.classList.add('ditekan'); try { el.setPointerCapture(e.pointerId); } catch (er) {} fn(); });
      const up = (e) => { el.classList.remove('ditekan'); if (lepasFn) lepasFn(); };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    };
    tekan(tSerang, () => { this.serangN++; });
    tekan(tJurus, () => { this.jurusN++; });
    tekan(tTurbo, () => { this.turboSentuh = true; }, () => { this.turboSentuh = false; });
  }
  lepasJoy() {
    this.joy.aktif = false; this.joy.x = 0; this.joy.y = 0;
    if (this.knop) { this.knop.style.transform = 'translate(-50%,-50%)'; this.dasar.classList.remove('aktif'); }
  }
  baca() {
    const t = this.tombol;
    let kx = (t.has('KeyD') || t.has('ArrowRight') ? 1 : 0) - (t.has('KeyA') || t.has('ArrowLeft') ? 1 : 0);
    let ky = (t.has('KeyS') || t.has('ArrowDown') ? 1 : 0) - (t.has('KeyW') || t.has('ArrowUp') ? 1 : 0);
    let ix = kx, iz = ky;
    if (kx && ky) { ix *= Math.SQRT1_2; iz *= Math.SQRT1_2; }
    if (this.joy.aktif && (Math.abs(this.joy.x) + Math.abs(this.joy.y) > .05)) { ix = this.joy.x; iz = this.joy.y; }
    return {
      ix, iz, th: -iz, st: -ix,
      turbo: t.has('KeyK') || t.has('ShiftLeft') || t.has('ShiftRight') || this.turboSentuh,
      serangN: this.serangN, jurusN: this.jurusN,
    };
  }
  reset() { this.tombol.clear(); this.lepasJoy(); this.turboSentuh = false; }
}
