// Mengecilkan GLB (buang morph dan klip yang tidak dipakai, sederhanakan, kuantisasi) lalu membungkusnya sebagai berkas .js
// supaya game bisa dibuka tanpa server. Pakai: node kecilkan.mjs MENTAH ../model   (perlu @gltf-transform dan meshoptimizer)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { prune, dedup, weld, simplify, quantize, resample } from '@gltf-transform/functions'; import { MeshoptSimplifier } from 'meshoptimizer'; import fs from 'fs'; import path from 'path';
const [asal, tujuan, ...hanya] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS); fs.mkdirSync(tujuan, { recursive: true }); await MeshoptSimplifier.ready;
const SUARA = { harimau: 'Mengaum', singa: 'Mengaum', buaya: 'Mengancam', komodo: 'Mendesis', elang: 'Memekik', cendrawasih: 'Berkicau' }; let total = 0;
for (const f of fs.readdirSync(asal).filter((x) => x.endsWith('.glb'))) {
  const n = f.slice(0, -4); if (hanya.length && !hanya.includes(n)) continue; const d = await io.read(path.join(asal, f)), R = d.getRoot(), K = R.listAnimations().map((a) => a.getName());
  if (SUARA[n]) for (const a of R.listAnimations()) if (a.getName() === SUARA[n]) a.setName('Serang');
  const simpan = K.includes('Siaga') ? ['Siaga', 'Jalan', 'Serang', 'Aji'] : ['Diam', 'Jalan', 'Lari', 'Terbang', 'Serang', 'Aji'];
  for (const a of R.listAnimations()) if (!simpan.includes(a.getName())) { a.listChannels().forEach((c) => c.dispose()); a.listSamplers().forEach((c) => c.dispose()); a.dispose(); } else for (const c of a.listChannels()) if (c.getTargetPath() === 'weights' || c.getTargetPath() === 'scale') c.dispose();
  for (const m of R.listMeshes()) { m.setWeights([]); for (const p of m.listPrimitives()) for (const t of p.listTargets()) { p.removeTarget(t); t.dispose(); } }
  for (const x of R.listNodes()) x.setWeights([]);
  const h = (() => { let s = 0; for (const m of R.listMeshes()) for (const p of m.listPrimitives()) s += p.getIndices().getCount() / 3; return s; })();
  await d.transform(dedup(), resample({ tolerance: 0.0015 }), prune({ keepLeaves: false }), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, 9500 / h), error: 0.004, lockBorder: true }), quantize({ quantizationVolume: 'scene', quantizePosition: 13, quantizeNormal: 8, quantizeWeight: 8 }), prune());
  const b = await io.writeBinary(d); let s = 0; for (const m of R.listMeshes()) for (const p of m.listPrimitives()) s += p.getIndices().getCount() / 3;
  fs.writeFileSync(path.join(tujuan, n + '.js'), `(window.MODEL3D=window.MODEL3D||{})[${JSON.stringify(n)}]="${Buffer.from(b).toString('base64')}";\n`); total += b.length; console.log(n, h, '->', Math.round(s), Math.round(b.length / 1024) + 'KB', R.listAnimations().map((a) => a.getName()).join(','));
}
console.log('total', (total / 1e6).toFixed(1), 'MB');
