global.window=global;const J=''+__dirname+'/../js/';['data','hex','kampanye'].forEach(f=>require(J+f+'.js'));
const tk=process.argv[2]||'normal',N=+process.argv[3]||6;
for(const fk of D.lima){let R={menang:0,kalah:0,macet:0},bl=[],bt=[],lvA=[],ser=0,serM=0,tah=0,tahM=0;
for(let s=1;s<=N;s++){KP._acak(H.acak(s*977+fk.length*31));const G=KP.baru(fk,tk);let tempur=0;
while(!G.tamat&&G.bulan<=60){
 // organisasi oleh pemain-robot
 const K=KP.ksatria(G,fk);K.forEach(k=>{const n=KP.siapNaik(G,k);if(n)KP.naikKelas(G,k,n[0])});Object.values(G.mon).filter(m=>m.fk===fk&&KP.siapRupa(m)).forEach(m=>KP.naikRupa(G,m,0));
 for(const k of K){while(k.pas.length<3){const c=KP.cadangan(G,fk).find(m=>KP.pasang(G,k,m.id));if(c)continue;const J=KP.jenisTersedia(G,fk).filter(j=>D.monster[j].beban<=KP.kapasitas(k)-KP.beban(G,k)&&KP.biaya(G,fk,j)<=G.kj[fk].mana);if(!J.length)break;const m=KP.panggil(G,fk,J[J.length-1]);if(!KP.pasang(G,k,m.id))break}}
 // pusaka
 K.forEach(k=>{if(!k.pusaka&&G.gudang.length)KP.pakaiPusaka(G,k,G.gudang[0])});
 const kw=G.tawaran.findIndex(t=>['ksatria','pusaka'].includes(D.ekspedisi.find(e=>e.id===t.id).jenis));if(kw>=0&&K.length>2){const k=K.filter(k=>!KP.pemimpin(k)&&KP.sehat(k)&&!k.aksi).sort((a,b)=>b.lv-a.lv)[0];if(k)KP.kirim(G,k,kw)}
 // pindah ksatria yang tidak di tepi
 K.filter(k=>KP.sehat(k)&&!k.aksi&&!D.tetangga[k.wil].some(n=>G.wil[n].milik!==fk)).forEach(k=>{const T=KP.tujuan(G,k).filter(w=>D.tetangga[w].some(n=>G.wil[n].milik!==fk));if(T.length)KP.pindah(G,k,T[Math.random()*T.length|0])});
 // serang
 if(KP.palungTerbuka(G)){const a=K.filter(k=>KP.sehat(k)).sort((x,y)=>KP.kekuatan(G,y)-KP.kekuatan(G,x))[0];if(a){const X={a,d:KP.SANG_KALA(G),palung:1};const B=KP.susun(G,X);const ai=B.ai;H.otomatis(B);tempur++;KP.terapkan(G,X,B)}}
 let coba=0;while(coba++<4&&!G.tamat){const O=[];for(const w of KP.sasaran(G,fk)){const d=KP.penjaga(G,w)[0];for(const a of KP.penyerang(G,w,fk)){if(a.pas.filter(m=>!G.mon[m].cedera).length<2)continue;const dk=d.semu?KP.kekuatan({mon:Object.fromEntries(d.monster.map(x=>[x.id,x]))},{...d,pas:d.monster.map(x=>x.id)}):KP.kekuatan(G,d);O.push({a,d,w,s:KP.kekuatan(G,a)/dk})}}
  const p=O.sort((x,y)=>y.s-x.s)[0];if(!p||p.s<1.0)break;const B=KP.susun(G,p);H.otomatis(B);tempur++;ser++;const L=KP.terapkan(G,p,B);if(L.menangA)serM++;}
 if(G.tamat)break;
 const g=KP.giliranLawan(G);let v=g.next();while(!v.done){let kirim;if(v.value.t==='bertahan'){const X={a:v.value.a,d:v.value.d,w:v.value.w};const B=KP.susun(G,X);H.otomatis(B);tempur++;tah++;const h=KP.terapkan(G,X,B);if(!h.menangA)tahM++;B.hasil=h;kirim=B}v=g.next(kirim)}
 if(!G.tamat)KP.bulanBaru(G)}
 if(!G.tamat)R.macet++;else R[G.tamat]++;bl.push(G.bulan);bt.push(tempur);lvA.push(KP.ksatria(G,fk).map(k=>k.lv).join('/'))}
console.log(fk,R,'bulan',bl.join(),'tempur',bt.join(),'serang',serM+'/'+ser,'tahan',tahM+'/'+tah,lvA[0])}
