// Arena "Kubah Gear": lantai bulat, dinding dengan celah (jalan keluar = Ring Out), oli, lantai putar, paku, tribun penonton.
// Sudut celah (derajat) diukur dengan phi = atan2(z, x): 0 = kanan layar, 90 = bawah layar, 180 = kiri, 270 = atas.
import * as THREE from 'three';

export const RAD = Math.PI / 180;
export const bungkus = (a) => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };

/** Data fisika arena dari konfigurasi ARENA. */
export function infoArena(cfg) {
  return {
    r: cfg.r, celah: cfg.celah.map((c) => c * RAD), lebar: cfg.lebar * RAD,
    minyak: cfg.minyak.map(([x, z, r]) => ({ x, z, r })), putar: cfg.putar, wPutar: .9,
    paku: cfg.paku.map(([a, b]) => [a * RAD, b * RAD]),
    tiang: cfg.celah.flatMap((c) => [-1, 1].map((s) => { const a = (c + s * cfg.lebar / 2) * RAD; return { x: Math.cos(a) * (cfg.r + .12), z: Math.sin(a) * (cfg.r + .12), r: .2 }; })),
  };
}
export function diCelah(A, phi, tambah = 0) { return A.celah.some((c) => Math.abs(bungkus(phi - c)) < A.lebar / 2 + tambah); }
export function diPaku(A, phi) {
  return A.paku.some(([a, b]) => { const p = ((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return p >= a && p <= b; });
}

function teksturLantai(cfg) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), h = S / 2;
  const grad = g.createRadialGradient(h, h, 40, h, h, h);
  const base = new THREE.Color(cfg.lantai);
  grad.addColorStop(0, '#' + base.clone().offsetHSL(0, 0, .08).getHexString());
  grad.addColorStop(1, '#' + base.clone().offsetHSL(0, 0, -.1).getHexString());
  g.fillStyle = grad; g.fillRect(0, 0, S, S);
  // pelat lantai (kisi) dan baut
  g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 3;
  const n = 12;
  for (let i = 1; i < n; i++) { const p = i * S / n; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, S); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(S, p); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.18)';
  for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) { g.beginPath(); g.arc(i * S / n, j * S / n, 4, 0, 7); g.fill(); }
  // lingkaran garis
  g.strokeStyle = cfg.garis; g.globalAlpha = .75;
  [[.93, 10], [.55, 6], [.2, 6]].forEach(([r, w]) => { g.lineWidth = w; g.beginPath(); g.arc(h, h, h * r, 0, 7); g.stroke(); });
  g.globalAlpha = 1;
  // garis tanda bahaya di dekat celah
  cfg.celah.forEach((cd) => {
    const a = cd * RAD, half = cfg.lebar / 2 * RAD;
    g.save(); g.translate(h, h);
    for (let k = -6; k <= 6; k++) {
      const aa = a + half * k / 6.5;
      g.save(); g.rotate(aa); g.translate(h * .9, 0); g.rotate(Math.PI / 4);
      g.fillStyle = k % 2 ? '#1c1c1c' : '#ffcc00'; g.fillRect(-14, -14, 28, 28); g.restore();
    }
    g.restore();
  });
  // logo tengah
  g.save(); g.translate(h, h);
  g.font = 'bold 74px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.45)'; g.strokeText('CRUSH BOT', 0, 0);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText('CRUSH BOT', 0, 0);
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function sektor(r0, r1, a0, a1, tinggi) {
  const s = new THREE.Shape();
  const N = Math.max(4, Math.ceil((a1 - a0) / (6 * RAD)));
  for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; const p = [Math.cos(a) * r1, Math.sin(a) * r1]; i ? s.lineTo(...p) : s.moveTo(...p); }
  for (let i = N; i >= 0; i--) { const a = a0 + (a1 - a0) * i / N; s.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); }
  const g = new THREE.ExtrudeGeometry(s, { depth: tinggi, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2, curveSegments: 4 });
  g.rotateX(Math.PI / 2); g.translate(0, tinggi, 0);
  return g;
}

export function buatArena(cfg, kualitas = 1) {
  const A = infoArena(cfg);
  const grup = new THREE.Group();
  const R = cfg.r;
  // lantai
  const lantai = new THREE.Mesh(new THREE.CircleGeometry(R, 96), new THREE.MeshStandardMaterial({ map: teksturLantai(cfg), roughness: .55, metalness: .25 }));
  lantai.rotation.x = -Math.PI / 2; lantai.receiveShadow = true; grup.add(lantai);
  const alas = new THREE.Mesh(new THREE.CylinderGeometry(R, R * .92, 1.2, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: .8, side: THREE.DoubleSide }));
  alas.position.y = -.6; grup.add(alas);
  // dinding di antara celah (dengan paku di bagian tertentu)
  const matDinding = new THREE.MeshStandardMaterial({ color: new THREE.Color(cfg.lantai).offsetHSL(0, .05, -.12), roughness: .45, metalness: .4 });
  const matLis = new THREE.MeshStandardMaterial({ color: cfg.garis, roughness: .4, emissive: new THREE.Color(cfg.garis).multiplyScalar(.25) });
  const urut = [...A.celah].sort((a, b) => a - b);
  for (let i = 0; i < urut.length; i++) {
    const a0 = urut[i] + A.lebar / 2;
    const a1 = (i + 1 < urut.length ? urut[i + 1] : urut[0] + 2 * Math.PI) - A.lebar / 2;
    const d = new THREE.Mesh(sektor(R, R + .3, a0, a1, .38), matDinding); d.castShadow = true; d.receiveShadow = true; grup.add(d);
    const lis = new THREE.Mesh(sektor(R + .02, R + .12, a0, a1, .03), matLis); lis.position.y = .4; grup.add(lis);
  }
  if (!urut.length) {
    const d = new THREE.Mesh(sektor(R, R + .3, 0, 2 * Math.PI, .38), matDinding); grup.add(d);
  }
  // paku di dinding
  if (A.paku.length) {
    const kerucut = new THREE.ConeGeometry(.07, .22, 8); kerucut.rotateZ(Math.PI / 2);
    const pos = [];
    A.paku.forEach(([a, b]) => { for (let a2 = a + 2 * RAD; a2 < b; a2 += 5 * RAD) pos.push(a2); });
    const im = new THREE.InstancedMesh(kerucut, new THREE.MeshStandardMaterial({ color: 0xd9dde3, metalness: .9, roughness: .25 }), pos.length * 2);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1);
    pos.forEach((a, i) => {
      for (let k = 0; k < 2; k++) {
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a);   // ujung paku menghadap ke tengah
        m.compose(new THREE.Vector3(Math.cos(a) * (R - .08), .12 + k * .16, Math.sin(a) * (R - .08)), q, s);
        im.setMatrixAt(i * 2 + k, m);
      }
    });
    grup.add(im);
    // pita merah penanda bagian berpaku
    A.paku.forEach(([a, b]) => { const p = new THREE.Mesh(sektor(R + .02, R + .14, a, b, .035), new THREE.MeshStandardMaterial({ color: 0xff3030, emissive: 0x801010 })); p.position.y = .405; grup.add(p); });
  }
  // tiang di ujung celah dengan lampu
  const matTiang = new THREE.MeshStandardMaterial({ color: 0x30343c, metalness: .6, roughness: .35 });
  const matLampu = new THREE.MeshStandardMaterial({ color: 0xffd23a, emissive: 0xffa200, emissiveIntensity: 1 });
  A.tiang.forEach((t) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r, .6, 16), matTiang); c.position.set(t.x, .3, t.z); c.castShadow = true; grup.add(c);
    const l = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), matLampu); l.position.set(t.x, .66, t.z); grup.add(l);
  });
  // oli
  A.minyak.forEach((o) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(o.r, 40), new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: .05, metalness: .8, transparent: true, opacity: .9 }));
    m.rotation.x = -Math.PI / 2; m.position.set(o.x, .006, o.z); grup.add(m);
  });
  // lantai putar
  let putar = null;
  if (A.putar > 0) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#d9e2ec' : '#8b98a8'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 128, i * Math.PI / 4, (i + 1) * Math.PI / 4); g.fill(); }
    g.strokeStyle = '#ffcc00'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    putar = new THREE.Mesh(new THREE.CircleGeometry(A.putar, 48), new THREE.MeshStandardMaterial({ map: t, roughness: .5, metalness: .3, transparent: true, opacity: .85 }));
    putar.rotation.x = -Math.PI / 2; putar.position.y = .008; putar.receiveShadow = true; grup.add(putar);
  }
  // jurang di bawah
  const jurang = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshBasicMaterial({ color: 0x07080c }));
  jurang.rotation.x = -Math.PI / 2; jurang.position.y = -6; grup.add(jurang);
  // tribun penonton
  const tribun = new THREE.Mesh(new THREE.CylinderGeometry(R + 9, R + 3.2, 3.2, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x232838, roughness: .9, side: THREE.BackSide }));
  tribun.position.y = 0; grup.add(tribun);
  const jumlah = kualitas > 0 ? 360 : 140;
  const orang = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.17, .3, 3, 8), new THREE.MeshStandardMaterial({ roughness: .8 }), jumlah);
  const m = new THREE.Matrix4(), col = new THREE.Color();
  const palet = [0xff5a4e, 0xffd23a, 0x4ea5ff, 0x5ad06a, 0xe0459b, 0xf2f2ee, 0xff8f2a, 0x8a4fd8];
  for (let i = 0; i < jumlah; i++) {
    const a = Math.random() * Math.PI * 2, baris = Math.floor(Math.random() * 4);
    const rr = R + 3.6 + baris * 1.3, y = -1.1 + baris * .82;
    m.makeTranslation(Math.cos(a) * rr, y, Math.sin(a) * rr); orang.setMatrixAt(i, m);
    orang.setColorAt(i, col.setHex(palet[i % palet.length]));
  }
  orang.userData.dasar = Array.from({ length: jumlah }, (_, i) => { orang.getMatrixAt(i, m); return m.elements[13]; });
  grup.add(orang);
  const cincin = new THREE.Mesh(new THREE.RingGeometry(R + .35, R + 3.3, 64), new THREE.MeshStandardMaterial({ color: 0x1a1d26, roughness: .9 }));
  cincin.rotation.x = -Math.PI / 2; cincin.position.y = -1.35; grup.add(cincin);
  let waktu = 0;
  const animasi = (dt, sorak = 0) => {
    waktu += dt;
    if (putar) putar.rotation.z -= A.wPutar * dt;   // searah putaran fisika (phi bertambah)
    // penonton melompat
    const e = orang.userData.dasar;
    for (let i = 0; i < jumlah; i += 1) {
      orang.getMatrixAt(i, m);
      m.elements[13] = e[i] + Math.max(0, Math.sin(waktu * (6 + (i % 5)) + i)) * (.06 + sorak * .25);
      orang.setMatrixAt(i, m);
    }
    orang.instanceMatrix.needsUpdate = true;
  };
  return { grup, A, animasi };
}

export function buatCahaya(scene, kualitas = 1) {
  scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x2a2633, 1.25));
  const sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(4, 12, 6);
  if (kualitas > 0) {
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    const c = sun.shadow.camera; c.left = -8; c.right = 8; c.top = 8; c.bottom = -8; c.near = 1; c.far = 30;
    sun.shadow.bias = -.0015; sun.shadow.normalBias = .02;
  }
  scene.add(sun);
  const isi = new THREE.DirectionalLight(0x9fc3ff, .55); isi.position.set(-6, 5, -4); scene.add(isi);
  return sun;
}
