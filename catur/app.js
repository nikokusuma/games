// Latih Catur AI — aplikasi latihan catur melawan Stockfish dengan analisis & pelatih AI.
import { Chessground } from './lib/chessground.js';
import { Chess } from './lib/chess.js';

const VERSION = '1.1.0';
const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const LEVELS = [
  { id: 1, name: 'Sulit', elo: 1500, ms: 900, desc: 'Pemain klub kuat. Kadang masih lengah.' },
  { id: 2, name: 'Sangat sulit', elo: 1800, ms: 1000, desc: 'Jarang melewatkan taktik sederhana.' },
  { id: 3, name: 'Ahli', elo: 2100, ms: 1100, desc: 'Setara pemain turnamen berpengalaman.' },
  { id: 4, name: 'Master', elo: 2400, ms: 1200, desc: 'Tingkat master internasional.' },
  { id: 5, name: 'Grandmaster', elo: 2700, ms: 1400, desc: 'Tingkat grandmaster papan atas.' },
  { id: 6, name: 'Super GM', elo: 3000, ms: 1700, desc: 'Hampir tidak pernah salah langkah.' },
  { id: 7, name: 'Mustahil', elo: 3500, ms: 3000, full: true, desc: 'Stockfish 19 kekuatan penuh, tanpa batas.' },
];
const PIECE = { p: 'pion', n: 'kuda', b: 'gajah', r: 'benteng', q: 'menteri', k: 'raja' };
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const CLS = {
  best: { t: 'Terbaik', s: '', c: 'var(--c-best)' },
  good: { t: 'Bagus', s: '', c: 'var(--c-good)' },
  ok: { t: 'Cukup', s: '', c: 'var(--c-ok)' },
  inacc: { t: 'Kurang tepat', s: '?!', c: 'var(--c-inacc)' },
  mistake: { t: 'Kesalahan', s: '?', c: 'var(--c-mistake)' },
  blunder: { t: 'Blunder', s: '??', c: 'var(--c-blunder)' },
};
const THEMES = {
  'mat-terlewat': 'Skakmat terlewat',
  'kena-mat': 'Membiarkan skakmat',
  'buah-gantung': 'Buah tak terlindungi',
  'taktik-lawan': 'Ancaman lawan tak terlihat',
  'taktik-terlewat': 'Peluang taktik terlewat',
  'pembukaan': 'Prinsip pembukaan',
  'posisional': 'Rencana/posisi kurang tepat',
};
const PHASES = { pembukaan: 'Pembukaan', tengah: 'Tengah permainan', akhir: 'Akhir permainan' };
const MATE = 30000;

/* ---------- penyimpanan lokal ---------- */
const LS = { games: 'latihcatur.games.v1', cur: 'latihcatur.current.v1', set: 'latihcatur.settings.v1', plan: 'latihcatur.plan.v1' };
function lsGet(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } }
const SET = Object.assign({ lv: 3, color: 'w', depth: 14 }, lsGet(LS.set, {}));
const saveSet = () => lsSet(LS.set, SET);

/* ---------- ui kecil ---------- */
let toastT;
function toast(msg, ms = 3200) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms); }
function modal(title, text, buttons) {
  $('mTitle').textContent = title; $('mText').textContent = text || '';
  const row = $('mRow'); row.replaceChildren();
  for (const b of buttons) { const x = el('button', 'btn' + (b.pri ? ' pri' : ''), b.t); x.onclick = () => { $('modal').hidden = true; b.fn && b.fn(); }; row.append(x); }
  $('modal').hidden = false; row.firstChild?.focus();
}
function inline(node, s) {
  for (const p of s.split(/(\*\*[^*]+\*\*)/g)) {
    if (/^\*\*[^*]+\*\*$/.test(p)) node.append(el('strong', null, p.slice(2, -2)));
    else if (p) node.append(p.replace(/\*/g, ''));
  }
}
function renderMd(box, text) {
  box.replaceChildren(); let list = null;
  for (const raw of (text || '').split('\n')) {
    const line = raw.trimEnd(); let m;
    if (!line.trim()) { list = null; continue; }
    if ((m = line.match(/^#{1,4}\s+(.*)/))) { list = null; const h = el('h4'); inline(h, m[1]); box.append(h); }
    else if ((m = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)/))) {
      if (!list) { list = el(/^\s*\d/.test(line) ? 'ol' : 'ul'); box.append(list); }
      const li = el('li'); inline(li, m[1]); list.append(li);
    } else { list = null; const p = el('p'); inline(p, line); box.append(p); }
  }
}

/* ---------- mesin Stockfish ---------- */
class Engine {
  constructor() { this.w = null; this.ready = null; this.queue = Promise.resolve(); this.onLine = null; }
  start() {
    if (this.ready) return this.ready;
    this.ready = new Promise((res, rej) => {
      let w;
      try { w = new Worker('engine/sf19.js'); } catch (e) { rej(e); return; }
      this.w = w; let ok = false;
      const to = setTimeout(() => { if (!ok) rej(new Error('Mesin tidak merespons')); }, 60000);
      w.onmessage = e => {
        if (typeof e.data !== 'string') return;
        const line = e.data;
        if (line === 'uciok') { w.postMessage('setoption name Hash value 32'); w.postMessage('isready'); }
        else if (line === 'readyok' && !ok) { ok = true; clearTimeout(to); res(); }
        else if (this.onLine) this.onLine(line);
      };
      w.onerror = e => { clearTimeout(to); rej(e); };
      w.postMessage('uci');
    });
    return this.ready;
  }
  search(fen, { depth, movetime, elo, full } = {}) {
    const run = async () => {
      await this.start();
      return new Promise(res => {
        let info = {};
        this.onLine = line => {
          if (line.startsWith('info ') && line.includes(' pv ')) {
            const mpv = line.match(/ multipv (\d+)/);
            if (mpv && mpv[1] !== '1') return;
            const sc = line.match(/ score (cp|mate) (-?\d+)/);
            if (sc) info = { type: sc[1], v: +sc[2], pv: line.split(' pv ')[1].trim().split(/\s+/), depth: +(line.match(/ depth (\d+)/) || [0, 0])[1] };
          } else if (line.startsWith('bestmove')) {
            this.onLine = null;
            const bm = line.split(/\s+/)[1];
            res({ ...info, best: bm && bm !== '(none)' ? bm : null });
          }
        };
        const w = this.w;
        if (elo && !full) { w.postMessage('setoption name UCI_LimitStrength value true'); w.postMessage('setoption name UCI_Elo value ' + clamp(elo, 1320, 3190)); }
        else w.postMessage('setoption name UCI_LimitStrength value false');
        w.postMessage('position fen ' + fen);
        w.postMessage('go' + (depth ? ' depth ' + depth : '') + (movetime ? ' movetime ' + movetime : ''));
      });
    };
    const p = this.queue.then(run, run);
    this.queue = p.catch(() => { });
    return p;
  }
  stop() { if (this.w) this.w.postMessage('stop'); }
}
const eng = new Engine();   // lawan + petunjuk
const ana = new Engine();   // analisis + latihan

/* ---------- bantuan catur ---------- */
const uciMove = u => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
const turnOf = fen => fen.split(' ')[1];
const other = c => c === 'w' ? 'b' : 'w';
function scoreNum(r, fen) {
  if (!r || !r.type) return 0;
  const v = r.type === 'mate' ? (r.v > 0 ? MATE - r.v : -(MATE + r.v)) : r.v;
  return turnOf(fen) === 'w' ? v : -v;
}
function win(v) { if (v >= 20000) return 100; if (v <= -20000) return 0; const cp = clamp(v, -1000, 1000); return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1); }
const winFor = (v, c) => c === 'w' ? win(v) : 100 - win(v);
const isMateFor = (v, c) => (c === 'w' ? v : -v) >= 20000;
const mateN = v => MATE - Math.abs(v);
function fmtEval(v) {
  if (Math.abs(v) >= 20000) { const n = mateN(v); return n === 0 ? 'Skakmat' : (v > 0 ? '' : '-') + 'M' + n; }
  return (v > 0 ? '+' : '') + (v / 100).toFixed(1);
}
function classify(loss, isBest) {
  if (isBest) return 'best';
  if (loss < 3) return 'good'; if (loss < 10) return 'ok'; if (loss < 20) return 'inacc'; if (loss < 30) return 'mistake'; return 'blunder';
}
const moveAcc = loss => clamp(103.1668 * Math.exp(-0.04354 * loss) - 3.1669, 0, 100);
function sanOf(fen, uci) { try { return new Chess(fen).move(uciMove(uci)).san; } catch { return uci; } }
function lineSan(fen, ucis, max = 6) {
  const c = new Chess(fen); const out = []; let n = c.moveNumber(), first = true;
  for (const u of (ucis || []).slice(0, max)) {
    const t = c.turn(); let m;
    try { m = c.move(uciMove(u)); } catch { break; }
    out.push(t === 'w' ? n + '. ' + m.san : (first ? n + '… ' : '') + m.san);
    if (t === 'b') n++; first = false;
  }
  return out.join(' ');
}
function material(c) { let s = 0; for (const row of c.board()) for (const p of row) if (p) s += (p.color === 'w' ? 1 : -1) * VAL[p.type]; return s; }
function matSwing(fen, ucis, me) {
  const c = new Chess(fen); const m0 = material(c);
  for (const u of ucis) { try { c.move(uciMove(u)); } catch { break; } }
  const d = material(c) - m0; return me === 'w' ? d : -d;
}
function nonPawnMat(c) { let s = 0; for (const row of c.board()) for (const p of row) if (p && p.type !== 'p' && p.type !== 'k') s += VAL[p.type]; return s; }
function phaseOf(fen, ply) { const c = new Chess(fen); if (nonPawnMat(c) <= 26) return 'akhir'; return ply < 20 ? 'pembukaan' : 'tengah'; }
function dests(c) {
  const d = new Map();
  for (const m of c.moves({ verbose: true })) { if (!d.has(m.from)) d.set(m.from, []); d.get(m.from).push(m.to); }
  return d;
}
function capturedPieces(c) {
  const start = { p: 8, n: 2, b: 2, r: 2, q: 1 }; const have = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
  for (const row of c.board()) for (const p of row) if (p && p.type !== 'k') have[p.color][p.type]++;
  return { w: have.w, b: have.b, start };
}

/* ---------- data permainan + rating ---------- */
let GAMES = lsGet(LS.games, []);
const cloud = { db: null, path: null, chain: {} };
function plain(o) { return JSON.parse(JSON.stringify(o)); }
function saveGames() { lsSet(LS.games, GAMES); }
function saveGame(g) {
  g.u = Date.now();
  const i = GAMES.findIndex(x => x.id === g.id); if (i < 0) GAMES.push(g); else GAMES[i] = g;
  saveGames();
  if (cloud.db) {
    const data = plain(g);
    cloud.chain[g.id] = (cloud.chain[g.id] || Promise.resolve()).then(() => cloud.db.doc(cloud.path + '/' + g.id).set(data)).catch(() => setSync(false));
  }
}
function ratingTimeline() {
  let r = 1200; const pts = [];
  for (const g of [...GAMES].sort((a, b) => a.t - b.t)) {
    if (!g.rated || g.src !== 'play') continue;
    const s = g.res === '1/2-1/2' ? 0.5 : ((g.res === '1-0') === (g.uc === 'w') ? 1 : 0);
    const E = 1 / (1 + Math.pow(10, (g.elo - r) / 400));
    const before = r; r = r + 32 * (s - E);
    pts.push({ id: g.id, t: g.t, before, after: r });
  }
  return { rating: Math.round(r), pts };
}
function setSync(onCloud) { $('syncState').textContent = onCloud ? 'Data tersimpan di akun Claude-mu' : 'Data tersimpan di perangkat ini'; }
async function initCloud() {
  if (!window.claude?.use) return;
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const uid = await user.id(); if (!uid) return;
    const path = 'data/users/' + uid + '/lists/games';
    const snap = await Promise.race([db.collection(path).get(), sleep(10000).then(() => { throw new Error('timeout'); })]);
    cloud.db = db; cloud.path = path;
    const remote = new Map(snap.docs.map(d => { const v = plain(d.data()); return [v.id || d.id, v]; }));
    const local = new Map(GAMES.map(g => [g.id, g]));
    const merged = [];
    for (const [id, r] of remote) { const l = local.get(id); merged.push(l && (l.u || 0) > (r.u || 0) ? l : r); }
    for (const [id, l] of local) if (!remote.has(id)) merged.push(l);
    GAMES = merged; saveGames();
    if (!snap.metadata?.fromCache) for (const g of GAMES) { const r = remote.get(g.id); if (!r || (g.u || 0) > (r.u || 0)) saveGame(g); }
    setSync(true); refreshAll();
  } catch { setSync(false); }
}

/* ---------- AI pelatih (Claude) ---------- */
let samplePromise = null;
function getSample() { if (!samplePromise) samplePromise = (window.claude?.use ? window.claude.use('sample') : Promise.resolve(null)).catch(() => null); return samplePromise; }
async function askAI(prompt, out, btn) {
  const sample = await getSample();
  if (!sample) { copyFallback(out, prompt); return null; }
  btn.disabled = true; renderMd(out, 'Pelatih sedang membaca analisis…');
  let raf = 0, latest = '';
  try {
    const r = await sample(prompt, {
      modelTier: 'default', cache: false,
      onText: ({ text }) => { latest = text; if (!raf) raf = requestAnimationFrame(() => { raf = 0; renderMd(out, latest); }); }
    });
    cancelAnimationFrame(raf); renderMd(out, r.text); return r.text;
  } catch (e) {
    const msg = e?.code === 'not_granted' ? 'Izin untuk pelatih AI belum diberikan.' : e?.code === 'rate_limited' ? 'Pelatih AI sedang sibuk. Coba lagi sebentar lagi.' : 'Pelatih AI gagal menjawab. Coba lagi.';
    renderMd(out, (e?.text ? e.text + '\n\n' : '') + msg); return null;
  } finally { btn.disabled = false; }
}
// Di luar Claude (mis. GitHub Pages) pelatih AI tidak bisa dipanggil langsung: permintaannya disalin untuk ditempel ke Claude.
function copyFallback(out, prompt) {
  out.replaceChildren();
  out.append(el('p', null, 'Pelatih AI langsung hanya aktif saat aplikasi ini dibuka di Claude. Di sini, salin permintaan analisisnya lalu tempel ke Claude (atau AI lain) untuk mendapat penjelasan.'));
  const row = el('div', 'airow'), b = el('button', 'btn ai', 'Salin permintaan'), a = el('a', 'btn', 'Buka Claude');
  a.href = 'https://claude.ai/new'; a.target = '_blank'; a.rel = 'noopener';
  const ta = el('textarea'); ta.value = prompt; ta.readOnly = true; ta.hidden = true; ta.setAttribute('aria-label', 'Permintaan untuk pelatih AI');
  b.onclick = async () => {
    try { await navigator.clipboard.writeText(prompt); b.textContent = 'Tersalin ✓'; }
    catch { ta.hidden = false; ta.focus(); ta.select(); b.textContent = 'Salin dari kotak di bawah'; }
  };
  row.append(b, a); out.append(row, ta);
}
const AI_RULES = 'Kamu pelatih catur yang ramah, jelas, dan jujur untuk pemain yang ingin naik level. Jawab dalam bahasa Indonesia yang natural. Gunakan HANYA fakta, evaluasi, dan variasi dari mesin Stockfish yang diberikan; jangan mengarang langkah atau variasi lain. Notasi langkah memakai SAN (N=kuda, B=gajah, R=benteng, Q=menteri, K=raja, tanpa huruf=pion). Tulis judul bagian dengan "## " dan poin dengan "- ". Jangan pakai tabel.';

/* =========================================================
   MAIN: bermain melawan komputer
   ========================================================= */
let G = null; // permainan berjalan
const cg = Chessground($('board'), {
  orientation: 'white', coordinates: true, animation: { duration: 180 },
  movable: { free: false, color: undefined, showDests: true, events: { after: onUserMove } },
  premovable: { enabled: false }, draggable: { showGhost: true }, highlight: { lastMove: true, check: true },
  drawable: { enabled: true, visible: true },
});

function renderLevels() {
  const box = $('lvls'); box.replaceChildren();
  for (const L of LEVELS) {
    const b = el('button', 'lv' + (L.full ? ' imp' : ''));
    b.setAttribute('aria-pressed', String(SET.lv === L.id));
    b.append(el('span', 'e', L.full ? '3500+' : String(L.elo)), el('span', 'n', L.name), el('span', 'd', L.desc));
    b.onclick = () => { SET.lv = L.id; saveSet(); renderLevels(); showOpp(L); };
    box.append(b);
  }
}
function showOpp(L) {
  $('oppAv').textContent = L.id; $('oppName').textContent = L.name + ' · ' + (L.full ? '3500+' : L.elo);
  $('oppAv').style.background = L.full ? '#14183a' : '';
}
for (const b of $('colorSeg').querySelectorAll('button')) {
  b.setAttribute('aria-pressed', String(b.dataset.c === SET.color));
  b.onclick = () => { SET.color = b.dataset.c; saveSet(); for (const x of $('colorSeg').querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b)); };
}

function rebuildChess(g) { const c = new Chess(g.f0 || undefined); for (const u of g.mv) c.move(uciMove(u)); return c; }
function saveCurrent() { if (G && !G.over) lsSet(LS.cur, { id: G.id, lv: G.lv, uc: G.uc, mv: G.mv, hints: G.hints, tb: G.tb, t: G.t, orient: G.orient }); else lsSet(LS.cur, null); }

function startGame(saved) {
  const L = LEVELS.find(x => x.id === (saved?.lv || SET.lv)) || LEVELS[2];
  const uc = saved?.uc || (SET.color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : SET.color);
  G = { id: saved?.id || 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), lv: L.id, uc, mv: saved?.mv ? [...saved.mv] : [], hints: saved?.hints || 0, tb: saved?.tb || 0, t: saved?.t || Date.now(), over: false, thinking: false };
  G.chess = rebuildChess(G);
  G.orient = saved?.orient || (uc === 'w' ? 'white' : 'black');
  showOpp(L);
  cg.set({ orientation: G.orient }); cg.setAutoShapes([]);
  $('setup').hidden = true; $('playing').hidden = false; $('ctrl').hidden = false;
  syncBoard(); saveCurrent();
  if (G.chess.turn() !== G.uc) engineMove();
}
function syncBoard() {
  const c = G.chess, turn = c.turn() === 'w' ? 'white' : 'black';
  const mine = !G.over && !G.thinking && c.turn() === G.uc;
  const last = G.mv.length ? [G.mv[G.mv.length - 1].slice(0, 2), G.mv[G.mv.length - 1].slice(2, 4)] : undefined;
  cg.set({ fen: c.fen(), turnColor: turn, lastMove: last, check: c.inCheck() ? turn : false, movable: { color: mine ? (G.uc === 'w' ? 'white' : 'black') : undefined, dests: mine ? dests(c) : new Map() } });
  renderMoveList(); renderMat(); renderStatus();
  $('bHint').disabled = !mine; $('bUndo').disabled = !mine || G.mv.length < 2 || (G.mv.length < 3 && G.uc === 'b'); $('bResign').disabled = G.over;
}
function renderMoveList() {
  const box = $('moveList'); box.replaceChildren();
  const c = new Chess(G.f0 || undefined); let n = 1;
  G.mv.forEach((u, i) => {
    const t = c.turn(); const m = c.move(uciMove(u));
    if (t === 'w') box.append(el('span', 'no', n + '.'));
    const s = el('span', 'm' + (i === G.mv.length - 1 ? ' cur' : ''), m.san); box.append(s);
    if (t === 'b') n++;
  });
  if (!G.mv.length) box.append(el('span', 'mut', 'Belum ada langkah.'));
  box.scrollTop = box.scrollHeight;
}
function renderMat() {
  const m = material(G.chess); const me = G.uc === 'w' ? m : -m;
  $('meMat').textContent = me > 0 ? '+' + me : ''; $('oppMat').textContent = me < 0 ? '+' + (-me) : '';
}
function renderStatus() {
  const s = $('status'); s.classList.remove('err');
  if (G.over) { s.textContent = 'Permainan selesai: ' + G.reason + '.'; }
  else if (G.thinking) { s.replaceChildren('Komputer sedang berpikir', Object.assign(el('span', 'think'), { innerHTML: '<i></i><i></i><i></i>' })); }
  else s.textContent = (G.chess.inCheck() ? 'Raja kamu diskak! ' : '') + 'Giliranmu (' + (G.uc === 'w' ? 'Putih' : 'Hitam') + ').';
  const rated = G.hints === 0 && G.tb === 0;
  $('ratedNote').textContent = rated ? 'Permainan ini dihitung untuk rating latihanmu.' : 'Karena memakai petunjuk/ambil langkah lagi, permainan ini tidak dihitung rating.';
  $('oppSub').replaceChildren(G.thinking ? 'Berpikir' : 'Stockfish 19'); if (G.thinking) $('oppSub').append(Object.assign(el('span', 'think'), { innerHTML: '<i></i><i></i><i></i>' }));
}

let promoResolve = null;
for (const b of $('promo').querySelectorAll('button')) b.onclick = () => { $('promo').hidden = true; promoResolve && promoResolve(b.dataset.p); };
$('promo').addEventListener('click', e => { if (e.target === $('promo')) { $('promo').hidden = true; promoResolve && promoResolve(null); } });
function askPromo() { return new Promise(r => { promoResolve = r; $('promo').hidden = false; }); }

async function onUserMove(orig, dest) {
  if (!G || G.over) return;
  const p = G.chess.get(orig);
  let promo;
  if (p && p.type === 'p' && (dest[1] === '8' || dest[1] === '1')) { promo = await askPromo(); if (!promo) { syncBoard(); return; } }
  let m;
  try { m = G.chess.move({ from: orig, to: dest, promotion: promo }); } catch { syncBoard(); return; }
  G.mv.push(m.from + m.to + (m.promotion || ''));
  cg.setAutoShapes([]);
  syncBoard(); saveCurrent();
  if (checkEnd()) return;
  engineMove();
}
async function engineMove() {
  const token = G.id, L = LEVELS.find(x => x.id === G.lv);
  G.thinking = true; syncBoard();
  const t0 = performance.now();
  let r;
  try { r = await eng.search(G.chess.fen(), { movetime: L.ms + Math.round(Math.random() * 300), elo: L.elo, full: L.full }); }
  catch { engineFail(); return; }
  await sleep(Math.max(0, 450 - (performance.now() - t0)));
  if (!G || G.id !== token || G.over) return;
  G.thinking = false;
  if (!r.best) { syncBoard(); checkEnd(); return; }
  const m = G.chess.move(uciMove(r.best));
  G.mv.push(m.from + m.to + (m.promotion || ''));
  syncBoard(); saveCurrent();
  checkEnd();
}
function engineFail() {
  if (G) { G.thinking = false; syncBoard(); }
  const s = $('status'); s.classList.add('err'); s.textContent = 'Mesin AI tidak bisa dimuat di perangkat ini. Coba muat ulang halaman, atau buka di Chrome/Safari terbaru.';
  $('engState').textContent = 'Mesin AI gagal dimuat.';
}
function checkEnd() {
  const c = G.chess; if (!c.isGameOver()) return false;
  let res, reason;
  if (c.isCheckmate()) { res = c.turn() === 'w' ? '0-1' : '1-0'; reason = 'skakmat'; }
  else { res = '1/2-1/2'; reason = c.isStalemate() ? 'pat (stalemate)' : c.isThreefoldRepetition() ? 'pengulangan tiga kali' : c.isInsufficientMaterial() ? 'bahan tidak cukup untuk skakmat' : 'aturan 50 langkah'; }
  finishGame(res, reason); return true;
}
function finishGame(res, reason) {
  G.over = true; G.thinking = false; G.reason = reason; eng.stop();
  const L = LEVELS.find(x => x.id === G.lv);
  const before = ratingTimeline().rating;
  const g = { id: G.id, t: G.t, src: 'play', lv: L.id, elo: L.elo, uc: G.uc, res, why: reason, mv: G.mv.join(' '), rated: G.hints === 0 && G.tb === 0, hints: G.hints, tb: G.tb, ana: null, sum: null, dr: [] };
  saveGame(g); saveCurrent();
  const after = ratingTimeline().rating;
  syncBoard(); refreshRating();
  const won = res !== '1/2-1/2' && ((res === '1-0') === (G.uc === 'w'));
  const title = res === '1/2-1/2' ? 'Remis' : won ? 'Kamu menang!' : 'Kamu kalah';
  const rc = g.rated ? ` Rating: ${before} → ${after} (${after - before >= 0 ? '+' : ''}${after - before}).` : ' Permainan ini tidak dihitung rating.';
  modal(title, `Melawan ${L.name} · ${reason}.${rc} Analisis otomatis sedang berjalan.`, [
    { t: 'Lihat analisis', pri: true, fn: () => { openAnalysis(g.id); } },
    { t: 'Main lagi', fn: () => startGame() },
    { t: 'Tutup' },
  ]);
  queueAnalysis(g.id);
}
$('bStart').onclick = () => startGame();
$('bNew').onclick = () => {
  if (G && !G.over && G.mv.length > 1) modal('Mulai permainan baru?', 'Permainan yang sedang berjalan akan dihitung kalah (menyerah).', [{ t: 'Ya, mulai baru', pri: true, fn: () => { resign(); backToSetup(); } }, { t: 'Batal' }]);
  else backToSetup();
};
function backToSetup() { if (G && !G.over) { G.over = true; eng.stop(); } G = null; saveCurrent(); $('setup').hidden = false; $('playing').hidden = true; $('ctrl').hidden = true; cg.set({ fen: 'start', lastMove: undefined, check: false, movable: { color: undefined, dests: new Map() }, orientation: SET.color === 'b' ? 'black' : 'white' }); cg.setAutoShapes([]); showOpp(LEVELS.find(x => x.id === SET.lv)); }
function resign() { if (!G || G.over) return; finishGame(G.uc === 'w' ? '0-1' : '1-0', 'kamu menyerah'); }
$('bResign').onclick = () => modal('Menyerah?', 'Permainan akan berakhir dan langsung dianalisis.', [{ t: 'Ya, menyerah', pri: true, fn: resign }, { t: 'Lanjut main' }]);
$('bFlip').onclick = () => { cg.toggleOrientation(); if (G) { G.orient = cg.state.orientation; saveCurrent(); } };
$('bUndo').onclick = () => {
  if (!G || G.over || G.thinking) return;
  const n = G.chess.turn() === G.uc ? 2 : 1;
  for (let i = 0; i < n && G.mv.length; i++) { G.chess.undo(); G.mv.pop(); }
  G.tb++; cg.setAutoShapes([]); syncBoard(); saveCurrent();
};
$('bHint').onclick = async () => {
  if (!G || G.over || G.thinking) return;
  $('bHint').disabled = true; const token = G.id, ply = G.mv.length;
  const r = await eng.search(G.chess.fen(), { depth: 18, movetime: 1500 }).catch(() => null);
  if (!G || G.id !== token || G.mv.length !== ply || !r?.best) { $('bHint').disabled = false; return; }
  G.hints++; saveCurrent();
  cg.setAutoShapes([{ orig: r.best.slice(0, 2), dest: r.best.slice(2, 4), brush: 'green' }]);
  toast('Petunjuk: ' + sanOf(G.chess.fen(), r.best) + ' (evaluasi ' + fmtEval(scoreNum(r, G.chess.fen())) + ').');
  renderStatus(); $('bHint').disabled = false;
};

/* =========================================================
   ANALISIS
   ========================================================= */
const anaQueue = []; let anaRunning = null; let anaCancel = 0;
function queueAnalysis(id, force) {
  const g = GAMES.find(x => x.id === id); if (!g) return;
  if (g.ana && g.ana.d >= SET.depth && !force) return;
  if (!anaQueue.includes(id) && anaRunning !== id) anaQueue.push(id);
  pumpAnalysis();
}
async function pumpAnalysis() {
  if (anaRunning || !anaQueue.length) return;
  const id = anaQueue.shift(); anaRunning = id; const myCancel = anaCancel;
  const g = GAMES.find(x => x.id === id);
  try { await runAnalysis(g, myCancel); } catch (e) { if (R.gid === id) { $('anaRunTxt').textContent = 'Analisis gagal: mesin AI tidak bisa dimuat.'; } }
  anaRunning = null; pumpAnalysis();
}
async function runAnalysis(g, myCancel) {
  const A = buildCtx(g, true);
  const n = A.ucis.length, depth = SET.depth, mt = depth >= 18 ? 4000 : depth >= 14 ? 1500 : 800;
  const ev = new Array(n + 1).fill(0), bm = new Array(n + 1).fill(''), pv = new Array(n + 1).fill('');
  for (let i = 0; i <= n; i++) {
    if (anaCancel !== myCancel) return;
    const fen = A.fens[i];
    if (i === n && A.final.mate) { ev[i] = turnOf(fen) === 'w' ? -MATE : MATE; }
    else if (i === n && A.final.draw) { ev[i] = 0; }
    else {
      const r = await ana.search(fen, { depth, movetime: mt });
      ev[i] = scoreNum(r, fen); bm[i] = r.best || ''; pv[i] = (r.pv || []).slice(0, 8).join(' ');
    }
    if (R.gid === g.id) { $('anaBar').style.width = ((i + 1) / (n + 1) * 100).toFixed(1) + '%'; $('anaRunTxt').textContent = `Menganalisis posisi ${i + 1} dari ${n + 1}…`; }
  }
  g.ana = { d: depth, ev, bm, pv };
  summarize(g);
  saveGame(g);
  ctxCache.delete(g.id);
  if (R.gid === g.id) openAnalysis(g.id, R.ply || undefined);
  refreshAll();
  toast('Analisis selesai: akurasi kamu ' + Math.round(g.sum.acc) + '%.');
}
const ctxCache = new Map();
function buildCtx(g, fresh) {
  const key = g.id + ':' + (g.u || 0);
  if (!fresh && ctxCache.has(g.id) && ctxCache.get(g.id).key === key) return ctxCache.get(g.id);
  const c = new Chess(g.f0 || undefined); const fens = [c.fen()], ucis = g.mv.split(' ').filter(Boolean), sans = [], moves = [];
  for (const u of ucis) { const m = c.move(uciMove(u)); sans.push(m.san); moves.push(m); fens.push(c.fen()); }
  const A = { key, fens, ucis, sans, moves, uc: g.uc, final: { mate: c.isCheckmate(), draw: c.isDraw() || c.isStalemate() }, ev: g.ana?.ev, bm: g.ana?.bm, pv: g.ana?.pv };
  if (A.ev) { A.res = ucis.map((_, i) => judge(A, i)); }
  ctxCache.set(g.id, A); return A;
}
function judge(A, i) {
  const fen = A.fens[i], c = turnOf(fen), played = A.ucis[i], best = A.bm[i];
  const isBest = !!best && played === best;
  const loss = isBest ? 0 : Math.max(0, winFor(A.ev[i], c) - winFor(A.ev[i + 1], c));
  return { i, c, played, best, before: A.ev[i], after: A.ev[i + 1], loss, cls: classify(loss, isBest) };
}
function bigCapture(fen, ucis, by) {
  const c = new Chess(fen); const caps = []; const ms = [];
  for (const u of ucis) { const t = c.turn(); let m; try { m = c.move(uciMove(u)); } catch { break; } ms.push({ t, m }); }
  ms.forEach(({ t, m }, k) => {
    if (t !== by || !m.captured) return;
    const nx = ms[k + 1]; const recaptured = nx && nx.m.to === m.to && nx.m.captured;
    if (recaptured && VAL[nx.m.captured] >= VAL[m.captured]) return;
    caps.push({ san: m.san, piece: m.captured, sq: m.to, by: m.piece, idx: k });
  });
  caps.sort((a, b) => VAL[b.piece] - VAL[a.piece] || a.idx - b.idx);
  return caps[0] || null;
}
function forkTargets(fen, uci) {
  const c = new Chess(fen); let m; try { m = c.move(uciMove(uci)); } catch { return []; }
  const me = m.color, out = [];
  for (const row of c.board()) for (const p of row) if (p && p.color !== me && (p.type === 'k' || VAL[p.type] >= 3) && c.attackers(p.square, me).includes(m.to)) out.push(p);
  return out;
}
function explain(A, J) {
  const s = [], tips = []; let theme = null;
  const fen = A.fens[J.i], me = J.c, opp = other(me), mv = A.moves[J.i], ply = J.i;
  const playedSan = A.sans[J.i];
  const bestSan = J.best ? sanOf(fen, J.best) : null;
  const bestPV = (A.pv[J.i] || '').split(' ').filter(Boolean), replyPV = (A.pv[J.i + 1] || '').split(' ').filter(Boolean);
  const bestLine = lineSan(fen, bestPV, 6), replyLine = lineSan(A.fens[J.i + 1], replyPV, 5);
  const wB = Math.round(winFor(J.before, me)), wA = Math.round(winFor(J.after, me));
  if (J.cls === 'best') { s.push(`${playedSan} adalah langkah terbaik menurut mesin.` + (bestLine ? ` Lanjutan yang diharapkan: ${bestLine}.` : '')); return { s, tips, theme, bestSan, bestLine, replyLine, playedSan, wB, wA }; }
  if (J.cls === 'good') { s.push(`${playedSan} hampir sama kuat dengan langkah terbaik (${bestSan}).`); return { s, tips, theme, bestSan, bestLine, replyLine, playedSan, wB, wA }; }
  if (J.cls === 'ok') { s.push(`${playedSan} masih wajar, tetapi ${bestSan} sedikit lebih baik (${bestLine}).`); return { s, tips, theme, bestSan, bestLine, replyLine, playedSan, wB, wA }; }
  if (isMateFor(J.before, me) && !isMateFor(J.after, me)) {
    s.push(`Kamu melewatkan skakmat! ${bestSan} memulai skakmat dalam ${mateN(J.before)} langkah: ${bestLine}.`); theme = 'mat-terlewat';
  } else if (isMateFor(J.after, opp) && !isMateFor(J.before, opp)) {
    s.push(`Setelah ${playedSan}, lawan punya skakmat dalam ${mateN(J.after)} langkah: ${replyLine}.`); theme = 'kena-mat';
  } else {
    const lostPlayed = matSwing(fen, [J.played, ...replyPV.slice(0, 7)], me);
    const gainBest = matSwing(fen, bestPV.slice(0, 8), me);
    const diff = gainBest - lostPlayed;
    const big = bigCapture(A.fens[J.i + 1], replyPV.slice(0, 7), opp);
    if (big && lostPlayed <= -2) {
      const after = new Chess(A.fens[J.i + 1]);
      if (big.idx === 0) {
        const defenders = after.attackers(big.sq, me).length;
        const moved = big.sq === mv.to;
        const why = defenders === 0 ? 'karena tidak ada yang melindunginya' : VAL[big.by] < VAL[big.piece] ? `oleh ${PIECE[big.by]} yang nilainya lebih kecil` : 'dan pertukarannya merugikanmu';
        s.push(`${playedSan} membuat ${PIECE[big.piece]}${moved ? ' yang baru kamu pindahkan' : ''} di ${big.sq} bisa langsung dimakan ${why}: ${lineSan(A.fens[J.i + 1], replyPV, Math.max(3, Math.min(6, big.idx + 3)))}.`);
        theme = defenders === 0 ? 'buah-gantung' : 'taktik-lawan';
      } else {
        s.push(`Setelah ${playedSan}, lawan punya rangkaian langkah yang merebut ${PIECE[big.piece]} di ${big.sq}: ${lineSan(A.fens[J.i + 1], replyPV, Math.min(8, big.idx + 2))}. Kamu rugi sekitar ${-lostPlayed} poin bahan.`);
        theme = 'taktik-lawan';
      }
    } else if (lostPlayed <= -2) {
      s.push(`Langkah ini memberi lawan jalan untuk merebut bahan sekitar ${-lostPlayed} poin: ${replyLine}.`); theme = 'taktik-lawan';
    }
    if (gainBest >= 2 && diff >= 2) {
      const forks = forkTargets(fen, J.best);
      const bm = new Chess(fen).move(uciMove(J.best));
      const what = bm.captured ? `langsung memakan ${PIECE[bm.captured]} lawan` : forks.length >= 2 ? `menyerang dua buah sekaligus (${forks.map(p => PIECE[p.type]).join(' dan ')}) — teknik garpu` : bm.san.includes('+') ? 'memberi skak yang memenangkan bahan' : 'memenangkan bahan';
      s.push(`Ada peluang yang terlewat: ${bestSan} ${what}, untung sekitar ${gainBest} poin bahan (${bestLine}).`);
      theme = theme || 'taktik-terlewat';
    }
    if (!s.length) {
      if (J.loss >= 20) s.push(`Langkah ini memberi lawan serangan atau rencana yang sangat kuat. Peluang menangmu turun dari ${wB}% ke ${wA}%. Lanjutan terbaik lawan: ${replyLine}.`);
      else s.push(`${playedSan} tidak langsung kehilangan bahan, tetapi posisimu jadi kurang enak. Peluang menangmu turun dari ${wB}% ke ${wA}%.`);
      theme = 'posisional';
    }
  }
  s.push(`Langkah terbaik: ${bestSan}. Lanjutannya: ${bestLine}.`);
  // prinsip pembukaan
  if (ply < 20) {
    const pre = new Chess(fen);
    const home = me === 'w' ? ['b1', 'g1', 'c1', 'f1'] : ['b8', 'g8', 'c8', 'f8'];
    const undeveloped = home.filter(sq => { const p = pre.get(sq); return p && p.color === me && (p.type === 'n' || p.type === 'b'); }).length;
    const rights = pre.getCastlingRights(me);
    if (mv.piece === 'q' && ply < 14 && undeveloped >= 3) { tips.push('Menteri keluar terlalu cepat. Ia mudah diusir oleh buah lawan sehingga kamu kehilangan tempo. Kembangkan kuda dan gajah dulu.'); theme = theme || 'pembukaan'; }
    if (mv.piece === 'k' && !mv.flags.includes('k') && !mv.flags.includes('q') && (rights.k || rights.q)) { tips.push('Raja berpindah tanpa rokade sehingga hak rokade hilang. Di pembukaan, usahakan rokade lebih dulu agar raja aman.'); theme = theme || 'pembukaan'; }
    if (mv.piece === 'p' && 'ah'.includes(mv.from[0]) && ply < 12) { tips.push('Langkah pion pinggir di awal jarang membantu. Fokus ke pusat (e4/d4/e5/d5) dan pengembangan buah.'); theme = theme || 'pembukaan'; }
    if (ply < 16 && !mv.captured && ['n', 'b'].includes(mv.piece) && A.moves.slice(0, J.i).some((m, k) => (k % 2) === (J.i % 2) && m.to === mv.from)) tips.push('Buah yang sama digerakkan dua kali di pembukaan. Sebisa mungkin keluarkan buah lain lebih dulu.');
  }
  return { s, tips, theme, bestSan, bestLine, replyLine, playedSan, wB, wA };
}
function summarize(g) {
  const A = buildCtx(g, true);
  const accs = { w: [], b: [] }, cnt = { best: 0, good: 0, ok: 0, inacc: 0, mistake: 0, blunder: 0 }, th = {}, ph = {};
  const drills = [];
  A.res.forEach(J => {
    accs[J.c].push(moveAcc(J.loss));
    if (J.c !== g.uc) return;
    cnt[J.cls]++;
    if (['inacc', 'mistake', 'blunder'].includes(J.cls)) {
      const x = explain(A, J); if (x.theme) th[x.theme] = (th[x.theme] || 0) + 1;
      const p = phaseOf(A.fens[J.i], J.i); ph[p] = (ph[p] || 0) + 1;
      if (J.loss >= 20 && J.best) drills.push(J);
    }
  });
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  g.sum = { acc: avg(accs[g.uc]), accO: avg(accs[other(g.uc)]), cnt, th, ph };
  const old = new Map((g.dr || []).map(d => [d.i, d]));
  g.dr = drills.sort((a, b) => b.loss - a.loss).slice(0, 8).map(J => old.get(J.i) || { i: J.i, ok: false, n: 0 });
}

/* ---------- tampilan analisis ---------- */
const R = { gid: null, ply: 0 };
const rcg = Chessground($('rboard'), { viewOnly: true, coordinates: true, animation: { duration: 150 }, drawable: { enabled: false, visible: true } });
function openAnalysis(id, ply) {
  const g = GAMES.find(x => x.id === id); if (!g) return;
  R.gid = id; switchTab('ana');
  $('anaEmpty').hidden = true; $('anaBox').hidden = false;
  const L = LEVELS.find(x => x.id === g.lv);
  $('anaTitle').textContent = g.src === 'pgn' ? 'Analisis PGN' : 'Melawan ' + L.name;
  const won = g.res !== '1/2-1/2' && ((g.res === '1-0') === (g.uc === 'w'));
  $('anaMeta').textContent = `${new Date(g.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} · kamu ${g.uc === 'w' ? 'Putih' : 'Hitam'} · ${g.res === '*' ? 'belum selesai' : g.res === '1/2-1/2' ? 'remis' : won ? 'menang' : 'kalah'}${g.why ? ' (' + g.why + ')' : ''}`;
  const A = buildCtx(g);
  rcg.set({ orientation: g.uc === 'w' ? 'white' : 'black' });
  const ready = !!A.res;
  $('anaRun').hidden = ready;
  if (!ready) { $('anaBar').style.width = '0%'; $('anaRunTxt').textContent = anaRunning === id ? 'Menganalisis…' : 'Menunggu giliran analisis…'; queueAnalysis(id); }
  $('accMe').textContent = ready ? Math.round(g.sum.acc) + '%' : '–';
  $('accOpp').textContent = ready ? Math.round(g.sum.accO) + '%' : '–';
  const cb = $('cntBox'); cb.replaceChildren();
  if (ready) for (const k of ['best', 'good', 'ok', 'inacc', 'mistake', 'blunder']) { const s = el('span', null, `${CLS[k].t} ${g.sum.cnt[k]}`); s.style.borderColor = CLS[k].c; cb.append(s); }
  $('reviewOut').replaceChildren(); if (g.aiR) renderMd($('reviewOut'), g.aiR);
  $('bReview').disabled = !ready;
  renderMlist(g, A);
  R.ply = clamp(ply ?? (ready ? firstMistake(g, A) : 0), 0, A.ucis.length);
  showPly();
  requestAnimationFrame(() => { rcg.redrawAll(); drawGraph(); });
}
function firstMistake(g, A) { const J = A.res.find(j => j.c === g.uc && ['mistake', 'blunder'].includes(j.cls)); return J ? J.i + 1 : 0; }
function renderMlist(g, A) {
  const box = $('mlist'); box.replaceChildren();
  for (let i = 0; i < A.ucis.length; i += 2) {
    box.append(el('div', 'n', String(Math.floor(i / 2) + 1) + '.'));
    for (const k of [i, i + 1]) {
      const cell = el('div');
      if (k < A.ucis.length) {
        const b = el('button', null, A.sans[k]); b.dataset.p = k + 1;
        const J = A.res?.[k];
        if (J && CLS[J.cls].s) { const sy = el('span', 'sym', CLS[J.cls].s); sy.style.color = CLS[J.cls].c; b.append(sy); }
        b.onclick = () => { R.ply = k + 1; showPly(); };
        cell.append(b);
      }
      box.append(cell);
    }
  }
}
function showPly() {
  const g = GAMES.find(x => x.id === R.gid); if (!g) return;
  const A = buildCtx(g), p = R.ply;
  const last = p > 0 ? [A.ucis[p - 1].slice(0, 2), A.ucis[p - 1].slice(2, 4)] : undefined;
  const ch = new Chess(A.fens[p]);
  rcg.set({ fen: A.fens[p], lastMove: last, check: ch.inCheck() ? (ch.turn() === 'w' ? 'white' : 'black') : false });
  for (const b of $('mlist').querySelectorAll('button')) b.classList.toggle('cur', +b.dataset.p === p);
  $('mlist').querySelector('button.cur')?.scrollIntoView({ block: 'nearest' });
  const ev = A.ev ? A.ev[p] : 0;
  const wp = win(ev); $('evFill').style.height = (g.uc === 'w' ? wp : 100 - wp) + '%';
  $('evFill').parentElement.style.background = g.uc === 'w' ? '#1b2140' : '#f4f6fb'; $('evFill').style.background = g.uc === 'w' ? '#f4f6fb' : '#1b2140';
  const head = $('mHead'), body = $('mBody'), card = $('mcard'); body.replaceChildren(); $('mAi').replaceChildren();
  const shapes = [];
  if (p === 0) { head.textContent = 'Posisi awal'; card.style.borderLeftColor = 'var(--c-ok)'; body.append(el('p', 'mut', A.res ? 'Tekan ▶ atau pilih langkah di daftar untuk melihat penilaian tiap langkah.' : 'Analisis belum selesai.')); $('bExplain').hidden = true; }
  else {
    const i = p - 1, mover = turnOf(A.fens[i]);
    const num = Math.floor(i / 2) + 1 + (mover === 'w' ? '. ' : '… ');
    head.replaceChildren(num + A.sans[i]);
    if (!A.res) { body.append(el('p', 'mut', 'Penilaian muncul setelah analisis selesai.')); card.style.borderLeftColor = 'var(--c-ok)'; $('bExplain').hidden = true; }
    else {
      const J = A.res[i], X = explain(A, J);
      const bd = el('span', 'badge', CLS[J.cls].t); bd.style.background = CLS[J.cls].c; head.append(bd);
      head.append(el('span', 'small mut', (mover === g.uc ? 'langkahmu' : 'langkah lawan') + ' · evaluasi ' + fmtEval(J.after)));
      card.style.borderLeftColor = CLS[J.cls].c;
      for (const t of X.s) body.append(el('p', null, t));
      if (J.cls !== 'best' && J.cls !== 'good') body.append(el('p', 'small mut', `Peluang menang ${mover === g.uc ? 'kamu' : 'lawan'}: ${X.wB}% → ${X.wA}%.`));
      for (const t of X.tips) body.append(el('div', 'tip', 'Tips: ' + t));
      if (J.best && J.best !== J.played) shapes.push({ orig: J.best.slice(0, 2), dest: J.best.slice(2, 4), brush: 'green' });
      shapes.push({ orig: J.played.slice(0, 2), dest: J.played.slice(2, 4), brush: ['mistake', 'blunder'].includes(J.cls) ? 'red' : J.cls === 'inacc' ? 'yellow' : 'blue' });
      $('bExplain').hidden = false;
      const cached = g.aiM?.[String(i)]; if (cached) renderMd($('mAi'), cached);
    }
  }
  rcg.setAutoShapes(shapes);
  drawGraph();
}
function nav(d) { const g = GAMES.find(x => x.id === R.gid); if (!g) return; const n = buildCtx(g).ucis.length; R.ply = d === 'first' ? 0 : d === 'last' ? n : clamp(R.ply + d, 0, n); showPly(); }
$('nFirst').onclick = () => nav('first'); $('nLast').onclick = () => nav('last'); $('nPrev').onclick = () => nav(-1); $('nNext').onclick = () => nav(1);
document.addEventListener('keydown', e => { if (CUR_TAB !== 'ana' || e.target.closest('textarea,input,select')) return; if (e.key === 'ArrowLeft') nav(-1); if (e.key === 'ArrowRight') nav(1); });

function drawGraph() {
  const svg = $('graph'); const g = GAMES.find(x => x.id === R.gid); if (!g || svg.closest('[hidden]')) return;
  const A = buildCtx(g); const W = svg.clientWidth || 300, H = svg.clientHeight || 120;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  if (!A.ev) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="currentColor" opacity=".5" font-size="13">Grafik muncul setelah analisis</text>`; return; }
  const n = A.ev.length - 1 || 1, x = i => i / n * W, y = v => H - (g.uc === 'w' ? win(v) : 100 - win(v)) / 100 * H;
  let d = `M0 ${H} `; A.ev.forEach((v, i) => d += `L${x(i).toFixed(1)} ${y(v).toFixed(1)} `); d += `L${W} ${H} Z`;
  let dots = '';
  A.res.forEach(J => { if (J.c === g.uc && ['inacc', 'mistake', 'blunder'].includes(J.cls)) dots += `<circle cx="${x(J.i + 1).toFixed(1)}" cy="${y(A.ev[J.i + 1]).toFixed(1)}" r="4.5" fill="${CLS[J.cls].c}" stroke="#fff" stroke-width="1.5"/>`; });
  svg.innerHTML = `<line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" stroke="currentColor" opacity=".2" stroke-dasharray="3 4"/><path d="${d}" fill="var(--blue)" opacity=".85"/><line x1="${x(R.ply)}" x2="${x(R.ply)}" y1="0" y2="${H}" stroke="var(--yel)" stroke-width="2.5"/>${dots}`;
}
const graphRO = new ResizeObserver(() => drawGraph()); graphRO.observe($('graph'));
$('graph').addEventListener('pointerdown', e => {
  const g = GAMES.find(x => x.id === R.gid); if (!g) return;
  const r = $('graph').getBoundingClientRect(); const n = buildCtx(g).ucis.length;
  R.ply = clamp(Math.round((e.clientX - r.left) / r.width * n), 0, n); showPly();
});

function boardText(fen) { return new Chess(fen).ascii(); }
function movePrompt(g, A, J) {
  const X = explain(A, J), me = J.c === g.uc;
  const num = Math.floor(J.i / 2) + 1 + (J.c === 'w' ? '. ' : '… ');
  return `${AI_RULES}

Posisi sebelum langkah (FEN): ${A.fens[J.i]}
Papan (huruf besar = Putih, huruf kecil = Hitam):
${boardText(A.fens[J.i])}
Pemain (muridmu) bermain sebagai ${g.uc === 'w' ? 'Putih' : 'Hitam'}. Langkah ini dimainkan oleh ${me ? 'muridmu' : 'komputer (lawan)'}.
Langkah yang dimainkan: ${num}${A.sans[J.i]} — kategori: ${CLS[J.cls].t}. Peluang menang pihak yang melangkah: ${X.wB}% → ${X.wA}% (evaluasi dari sudut Putih ${fmtEval(J.before)} → ${fmtEval(J.after)}).
Langkah terbaik mesin: ${X.bestSan || '-'}. Variasi utama: ${X.bestLine || '-'}.
Balasan terbaik setelah langkah yang dimainkan: ${X.replyLine || '-'}.
Catatan otomatis: ${X.s.join(' ')} ${X.tips.join(' ')}

${me ? `Tulis tepat 3 bagian:
## Apa yang terjadi
## Kenapa ${X.bestSan && J.best !== J.played ? X.bestSan + ' lebih kuat' : 'langkah ini bagus'}
## Pelajaran
Bagian Pelajaran berisi 1–2 kalimat prinsip umum yang bisa dipakai di permainan lain.` : `Tulis tepat 2 bagian:
## Ide langkah komputer
## Yang perlu diwaspadai
Jelaskan ancaman atau rencana di balik langkah ini dan bagaimana muridmu sebaiknya menanggapinya.`} Maksimal 170 kata.`;
}
$('bExplain').onclick = async () => {
  const g = GAMES.find(x => x.id === R.gid); if (!g || R.ply === 0) return;
  const A = buildCtx(g); if (!A.res) return; const i = R.ply - 1;
  const txt = await askAI(movePrompt(g, A, A.res[i]), $('mAi'), $('bExplain'));
  if (txt) { g.aiM = g.aiM || {}; g.aiM[String(i)] = txt; saveGame(g); }
};
function reviewPrompt(g, A) {
  const L = LEVELS.find(x => x.id === g.lv);
  const moments = A.res.filter(J => J.c === g.uc && J.loss >= 8).sort((a, b) => b.loss - a.loss).slice(0, 5).sort((a, b) => a.i - b.i).map(J => {
    const X = explain(A, J); const num = Math.floor(J.i / 2) + 1 + (J.c === 'w' ? '. ' : '… ');
    return `- ${num}${A.sans[J.i]} (${CLS[J.cls].t}, peluang menang ${X.wB}%→${X.wA}%, fase ${PHASES[phaseOf(A.fens[J.i], J.i)]}). Terbaik: ${X.bestSan}; variasi ${X.bestLine}. Balasan lawan: ${X.replyLine}. Catatan: ${X.s.join(' ')} ${X.tips.join(' ')}`;
  }).join('\n');
  const good = A.res.filter(J => J.c === g.uc && J.cls === 'best').length;
  const won = g.res !== '1/2-1/2' && ((g.res === '1-0') === (g.uc === 'w'));
  return `${AI_RULES}

Ulas satu permainan muridmu.
Lawan: ${g.src === 'pgn' ? 'permainan dari luar (PGN)' : 'Stockfish level ' + L.name + ' (Elo ' + L.elo + ')'}. Murid bermain ${g.uc === 'w' ? 'Putih' : 'Hitam'}. Hasil: ${g.res === '1/2-1/2' ? 'remis' : won ? 'murid menang' : 'murid kalah'}${g.why ? ' (' + g.why + ')' : ''}.
Langkah-langkah (SAN): ${lineSan(A.fens[0], A.ucis, 400)}
Akurasi murid ${Math.round(g.sum.acc)}%, akurasi lawan ${Math.round(g.sum.accO)}%.
Jumlah langkah murid per kategori: terbaik ${g.sum.cnt.best}, bagus ${g.sum.cnt.good}, cukup ${g.sum.cnt.ok}, kurang tepat ${g.sum.cnt.inacc}, kesalahan ${g.sum.cnt.mistake}, blunder ${g.sum.cnt.blunder}. Langkah terbaik yang ditemukan: ${good}.
Pola kesalahan: ${Object.entries(g.sum.th).map(([k, v]) => THEMES[k] + ' ' + v + 'x').join(', ') || 'tidak ada'}.
Fase kesalahan: ${Object.entries(g.sum.ph).map(([k, v]) => PHASES[k] + ' ' + v + 'x').join(', ') || 'tidak ada'}.
Momen penting dari mesin:
${moments || '- Tidak ada kesalahan besar.'}

Tulis dengan bagian:
## Ringkasan
## Momen penting
(bahas tiap momen di atas dalam 2–3 kalimat: apa yang salah dan apa ide langkah terbaik)
## Yang sudah bagus
## Yang perlu diperbaiki
## Latihan berikutnya
(3 latihan konkret yang bisa dikerjakan minggu ini)
Maksimal 380 kata.`;
}
$('bReview').onclick = async () => {
  const g = GAMES.find(x => x.id === R.gid); if (!g || !g.sum) return;
  const txt = await askAI(reviewPrompt(g, buildCtx(g)), $('reviewOut'), $('bReview'));
  if (txt) { g.aiR = txt; saveGame(g); }
};
$('depthSel').value = String(SET.depth);
$('depthSel').onchange = () => { SET.depth = +$('depthSel').value; saveSet(); if (R.gid) { toast('Kedalaman diubah. Permainan ini dianalisis ulang.'); queueAnalysis(R.gid, true); openAnalysis(R.gid, R.ply); } };
$('bPgn').onclick = () => {
  const txt = $('pgnIn').value.trim(); const msg = $('pgnMsg');
  if (!txt) { msg.textContent = 'Tempel PGN dulu.'; return; }
  const c = new Chess();
  try { c.loadPgn(txt); } catch (e) { msg.textContent = 'PGN tidak terbaca. Periksa lagi teksnya.'; return; }
  const hist = c.history({ verbose: true }); if (!hist.length) { msg.textContent = 'Tidak ada langkah di PGN ini.'; return; }
  const h = c.getHeaders(); const f0 = h.FEN || undefined;
  const g = { id: 'p' + Date.now().toString(36), t: Date.now(), src: 'pgn', lv: 0, elo: 0, uc: $('pgnColor').value, res: h.Result || '*', why: [h.White, h.Black].filter(Boolean).join(' vs '), mv: hist.map(m => m.from + m.to + (m.promotion || '')).join(' '), rated: false, ana: null, sum: null, dr: [] };
  if (f0) g.f0 = f0;
  saveGame(g); msg.textContent = 'PGN dimuat. Analisis dimulai.'; $('pgnIn').value = '';
  openAnalysis(g.id, 0); queueAnalysis(g.id); refreshAll();
};

/* =========================================================
   LATIHAN dari kesalahan
   ========================================================= */
const D = { list: [], idx: -1, cur: null, done: false, hint: 0 };
const dcg = Chessground($('dboard'), { coordinates: true, animation: { duration: 160 }, movable: { free: false, showDests: true, events: { after: onDrillMove } }, premovable: { enabled: false }, drawable: { enabled: true, visible: true } });
function allDrills() {
  const out = [];
  for (const g of [...GAMES].sort((a, b) => b.t - a.t)) {
    if (!g.ana || !g.dr) continue;
    for (const d of g.dr) out.push({ g, d });
  }
  return out;
}
function renderDrillStats() {
  const all = allDrills(); $('dTotal').textContent = all.length; $('dSolved').textContent = all.filter(x => x.d.ok).length;
  $('drillEmpty').hidden = all.length > 0; $('drillBox').hidden = all.length === 0;
}
function nextDrill() {
  const all = allDrills(); renderDrillStats(); if (!all.length) return;
  const pool = $('dOnlyNew').checked ? all.filter(x => !x.d.ok) : all;
  if (!pool.length) { $('dPrompt').textContent = 'Semua soal sudah kamu jawab dengan benar!'; $('dCtx').textContent = 'Matikan pilihan "hanya soal yang belum benar" untuk mengulang, atau mainkan permainan baru.'; $('dFb').hidden = true; dcg.set({ movable: { color: undefined, dests: new Map() } }); $('dIdx').textContent = '–'; return; }
  const curKey = D.cur ? D.cur.g.id + ':' + D.cur.d.i : '';
  let k = pool.findIndex(x => x.g.id + ':' + x.d.i === curKey); k = (k + 1) % pool.length;
  loadDrill(pool[k], all.indexOf(pool[k]) + 1);
}
function loadDrill(item, num) {
  D.cur = item; D.done = false; D.hint = 0;
  const A = buildCtx(item.g), i = item.d.i, fen = A.fens[i], c = new Chess(fen), me = c.turn();
  $('dIdx').textContent = num;
  $('dPrompt').textContent = (me === 'w' ? 'Putih' : 'Hitam') + ' melangkah. Temukan langkah terbaik.';
  const L = LEVELS.find(x => x.id === item.g.lv);
  $('dCtx').textContent = `Dari permainanmu ${item.g.src === 'pgn' ? '(PGN)' : 'melawan ' + L.name} tanggal ${new Date(item.g.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}. Waktu itu kamu memainkan ${A.sans[i]}.${item.d.n ? ' Percobaan sebelumnya: ' + item.d.n + '.' : ''}`;
  $('dFb').hidden = true;
  const prev = i > 0 ? [A.ucis[i - 1].slice(0, 2), A.ucis[i - 1].slice(2, 4)] : undefined;
  dcg.set({ fen, orientation: me === 'w' ? 'white' : 'black', turnColor: me === 'w' ? 'white' : 'black', lastMove: prev, check: c.inCheck() ? (me === 'w' ? 'white' : 'black') : false, movable: { color: me === 'w' ? 'white' : 'black', dests: dests(c) } });
  dcg.setAutoShapes([]);
  requestAnimationFrame(() => dcg.redrawAll());
}
function drillFb(ok, text) { const f = $('dFb'); f.hidden = false; f.className = 'dfb ' + (ok ? 'ok' : 'no'); f.textContent = text; }
async function onDrillMove(orig, dest) {
  const it = D.cur; if (!it) return;
  const A = buildCtx(it.g), i = it.d.i, fen = A.fens[i], c = new Chess(fen), me = c.turn();
  let promo; const p = c.get(orig); if (p && p.type === 'p' && (dest[1] === '8' || dest[1] === '1')) promo = 'q';
  let m; try { m = c.move({ from: orig, to: dest, promotion: promo }); } catch { loadDrill(it, $('dIdx').textContent); return; }
  const uci = m.from + m.to + (m.promotion || ''), best = A.bm[i];
  dcg.set({ fen: c.fen(), movable: { color: undefined, dests: new Map() } });
  it.d.n = (it.d.n || 0) + 1;
  const J = A.res[i]; const X = explain(A, J);
  let ok = uci === best, close = false;
  if (!ok) {
    drillFb(true, 'Memeriksa langkahmu…'); $('dFb').className = 'dfb';
    const r = await eng.search(c.fen(), { depth: 14, movetime: 1200 }).catch(() => null);
    if (D.cur !== it) return;
    if (r) { const v = scoreNum(r, c.fen()); close = winFor(A.ev[i], me) - winFor(v, me) < 4; }
  }
  if (ok || close) {
    it.d.ok = true;
    drillFb(true, ok ? `Benar! ${m.san} adalah langkah terbaik. ${X.bestLine ? 'Lanjutannya: ' + X.bestLine + '.' : ''}` : `Bagus! ${m.san} hampir sama kuat dengan langkah terbaik (${X.bestSan}).`);
    dcg.setAutoShapes([{ orig: m.from, dest: m.to, brush: 'green' }]);
  } else {
    drillFb(false, `${m.san} belum tepat. Coba lagi, atau tekan Petunjuk.`);
    setTimeout(() => { if (D.cur === it) { const back = new Chess(fen); dcg.set({ fen, turnColor: me === 'w' ? 'white' : 'black', movable: { color: me === 'w' ? 'white' : 'black', dests: dests(back) } }); } }, 900);
  }
  saveGame(it.g); renderDrillStats();
}
$('dHint').onclick = () => {
  const it = D.cur; if (!it) return; const A = buildCtx(it.g), i = it.d.i, best = A.bm[i]; if (!best) return;
  D.hint++;
  const pc = new Chess(A.fens[i]).get(best.slice(0, 2));
  if (D.hint === 1) { dcg.setAutoShapes([{ orig: best.slice(0, 2), brush: 'yellow' }]); drillFb(false, `Petunjuk: gerakkan ${PIECE[pc.type]} yang ditandai.`); $('dFb').className = 'dfb'; }
  else { const X = explain(A, A.res[i]); drillFb(false, 'Petunjuk: ' + X.s[0]); $('dFb').className = 'dfb'; }
};
$('dShow').onclick = () => {
  const it = D.cur; if (!it) return; const A = buildCtx(it.g), i = it.d.i, best = A.bm[i]; if (!best) return;
  const X = explain(A, A.res[i]);
  dcg.setAutoShapes([{ orig: best.slice(0, 2), dest: best.slice(2, 4), brush: 'green' }]);
  drillFb(true, `Jawaban: ${X.bestSan}. ${X.s.join(' ')}`);
  it.d.n = (it.d.n || 0) + 1; saveGame(it.g);
};
$('dNext').onclick = nextDrill;
$('dOnlyNew').onchange = () => { D.cur = null; nextDrill(); };

/* =========================================================
   PERKEMBANGAN
   ========================================================= */
function refreshRating() { const { rating } = ratingTimeline(); $('myRating').textContent = rating; $('meSub').textContent = 'Rating ' + rating; $('pRating').textContent = rating; }
function renderProgress() {
  refreshRating();
  const { rating, pts } = ratingTimeline();
  const played = GAMES.filter(g => g.src === 'play');
  const wdl = { w: 0, d: 0, l: 0 };
  for (const g of played) { if (g.res === '1/2-1/2') wdl.d++; else if ((g.res === '1-0') === (g.uc === 'w')) wdl.w++; else wdl.l++; }
  $('pGames').textContent = played.length; $('pWdl').textContent = `${wdl.w} menang · ${wdl.d} remis · ${wdl.l} kalah`;
  const anaG = [...GAMES].filter(g => g.sum).sort((a, b) => a.t - b.t);
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const acc = avg(anaG.map(g => g.sum.acc)), acc5 = avg(anaG.slice(-5).map(g => g.sum.acc));
  $('pAcc').textContent = acc == null ? '–' : Math.round(acc) + '%'; $('pAcc5').textContent = acc5 == null ? '–' : Math.round(acc5) + '%';
  $('pBl').textContent = anaG.length ? (anaG.reduce((s, g) => s + g.sum.cnt.blunder, 0) / anaG.length).toFixed(1) : '–';
  $('pMi').textContent = anaG.length ? (anaG.reduce((s, g) => s + g.sum.cnt.mistake, 0) / anaG.length).toFixed(1) : '–';
  const ch = pts.length ? Math.round(pts[pts.length - 1].after - (pts.length > 1 ? pts[Math.max(0, pts.length - 6)].before : 1200)) : 0;
  $('pRatingCh').textContent = pts.length ? `${ch >= 0 ? '+' : ''}${ch} dalam ${Math.min(pts.length, 6)} permainan terakhir` : 'belum ada permainan rated';
  drawRating(pts);
  const th = {}, ph = {};
  for (const g of anaG) { for (const [k, v] of Object.entries(g.sum.th || {})) th[k] = (th[k] || 0) + v; for (const [k, v] of Object.entries(g.sum.ph || {})) ph[k] = (ph[k] || 0) + v; }
  bars($('themeBars'), Object.entries(th).sort((a, b) => b[1] - a[1]).map(([k, v]) => [THEMES[k] || k, v]));
  bars($('phaseBars'), ['pembukaan', 'tengah', 'akhir'].filter(k => ph[k]).map(k => [PHASES[k], ph[k]]));
  const gl = $('glist'); gl.replaceChildren();
  const sorted = [...GAMES].sort((a, b) => b.t - a.t);
  if (!sorted.length) gl.append(el('p', 'mut', 'Belum ada permainan.'));
  for (const g of sorted.slice(0, 40)) {
    const L = LEVELS.find(x => x.id === g.lv);
    const won = g.res !== '1/2-1/2' && g.res !== '*' && ((g.res === '1-0') === (g.uc === 'w'));
    const b = el('button');
    b.append(el('span', null, g.src === 'pgn' ? 'PGN' + (g.why ? ' · ' + g.why : '') : 'vs ' + L.name + ' (' + (L.full ? '3500+' : L.elo) + ')'));
    b.append(el('span', 'res ' + (g.res === '1/2-1/2' || g.res === '*' ? 'd' : won ? 'w' : 'l'), g.res === '*' ? '–' : g.res === '1/2-1/2' ? 'Remis' : won ? 'Menang' : 'Kalah'));
    b.append(el('span', 'sm', new Date(g.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + (g.uc === 'w' ? 'Putih' : 'Hitam') + (g.rated ? '' : ' · tidak rated')));
    b.append(el('span', 'sm', g.sum ? 'Akurasi ' + Math.round(g.sum.acc) + '%' : 'belum dianalisis'));
    b.onclick = () => openAnalysis(g.id);
    gl.append(b);
  }
  const plan = lsGet(LS.plan, null); if (plan && !$('planOut').childNodes.length) renderMd($('planOut'), plan);
}
function bars(box, rows) {
  box.replaceChildren(); if (!rows.length) { box.append(el('p', 'mut', 'Belum ada data. Selesaikan dan analisis permainan dulu.')); return; }
  const max = Math.max(...rows.map(r => r[1]));
  for (const [label, v] of rows) { const r = el('div', 'r'); r.append(el('span', null, label)); const t = el('div', 't'); const i = el('i'); i.style.width = (v / max * 100) + '%'; t.append(i); r.append(t, el('b', null, String(v))); box.append(r); }
}
function drawRating(pts) {
  const svg = $('rchart'); if (svg.closest('[hidden]')) return;
  const W = svg.clientWidth || 300, H = svg.clientHeight || 180; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  if (!pts.length) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="currentColor" opacity=".5" font-size="13">Grafik rating muncul setelah permainan rated pertama</text>`; return; }
  const vals = [1200, ...pts.map(p => p.after)]; let lo = Math.min(...vals), hi = Math.max(...vals);
  if (hi - lo < 120) { const m = (hi + lo) / 2; lo = m - 60; hi = m + 60; }
  lo = Math.floor(lo / 20) * 20 - 20; hi = Math.ceil(hi / 20) * 20 + 20;
  const pad = 34, x = i => pad + i / Math.max(1, vals.length - 1) * (W - pad - 12), y = v => 12 + (hi - v) / (hi - lo) * (H - 30);
  const d = vals.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
  const last = vals[vals.length - 1];
  svg.innerHTML = `<text x="4" y="${y(hi) + 10}" font-size="11" fill="currentColor" opacity=".6">${hi}</text><text x="4" y="${y(lo)}" font-size="11" fill="currentColor" opacity=".6">${lo}</text><path d="${d}" fill="none" stroke="var(--blue)" stroke-width="3" stroke-linejoin="round"/>${vals.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="var(--blue)"/>`).join('')}<circle cx="${x(vals.length - 1)}" cy="${y(last)}" r="7" fill="var(--yel)" stroke="var(--blue)" stroke-width="2.5"/>`;
}
const rRO = new ResizeObserver(() => drawRating(ratingTimeline().pts)); rRO.observe($('rchart'));
function planPrompt() {
  const anaG = [...GAMES].filter(g => g.sum).sort((a, b) => a.t - b.t).slice(-20);
  const { rating, pts } = ratingTimeline();
  const lines = anaG.map(g => {
    const L = LEVELS.find(x => x.id === g.lv);
    const won = g.res !== '1/2-1/2' && ((g.res === '1-0') === (g.uc === 'w'));
    return `- ${new Date(g.t).toLocaleDateString('id-ID')}: ${g.src === 'pgn' ? 'PGN' : 'vs ' + L.name + ' ' + L.elo}, ${g.uc === 'w' ? 'Putih' : 'Hitam'}, ${g.res === '1/2-1/2' ? 'remis' : won ? 'menang' : 'kalah'}, akurasi ${Math.round(g.sum.acc)}%, blunder ${g.sum.cnt.blunder}, kesalahan ${g.sum.cnt.mistake}, kurang tepat ${g.sum.cnt.inacc}; pola: ${Object.entries(g.sum.th).map(([k, v]) => THEMES[k] + ' ' + v).join(', ') || '-'}; fase: ${Object.entries(g.sum.ph).map(([k, v]) => PHASES[k] + ' ' + v).join(', ') || '-'}`;
  }).join('\n');
  return `${AI_RULES}

Susun diagnosis dan rencana latihan untuk muridmu berdasarkan data permainannya melawan Stockfish.
Rating latihan sekarang: ${rating} (mulai 1200; ${pts.length} permainan rated).
Level komputer yang tersedia: ${LEVELS.map(l => l.name + ' ' + (l.full ? '3500+' : l.elo)).join(', ')}.
Permainan yang sudah dianalisis (lama → baru):
${lines || '- belum ada'}

Tulis dengan bagian:
## Gambaran perkembangan
## Pola kesalahan utama
(2–3 pola, masing-masing dengan penjelasan kenapa terjadi dan cara memperbaikinya)
## Rencana latihan 7 hari
(Hari 1 sampai Hari 7, masing-masing satu kalimat; manfaatkan menu Latihan dari kesalahan, permainan melawan level tertentu, dan analisis)
## Target berikutnya
(level komputer yang cocok dilawan sekarang dan akurasi yang perlu dicapai)
Maksimal 400 kata.`;
}
$('bPlan').onclick = async () => {
  if (!GAMES.some(g => g.sum)) { renderMd($('planOut'), 'Belum ada permainan yang selesai dianalisis. Mainkan satu permainan dulu.'); return; }
  const txt = await askAI(planPrompt(), $('planOut'), $('bPlan'));
  if (txt) lsSet(LS.plan, txt);
};

/* =========================================================
   TAB + BOOT
   ========================================================= */
let CUR_TAB = 'main';
function switchTab(v) {
  CUR_TAB = v;
  for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-selected', String(b.dataset.v === v));
  for (const s of document.querySelectorAll('.view')) s.hidden = s.id !== 'v-' + v;
  if (v === 'main') requestAnimationFrame(() => cg.redrawAll());
  if (v === 'ana') { if (!R.gid) { const last = [...GAMES].sort((a, b) => b.t - a.t)[0]; if (last) { openAnalysis(last.id); return; } } else requestAnimationFrame(() => { rcg.redrawAll(); drawGraph(); }); }
  if (v === 'drill') { renderDrillStats(); if (!D.cur) nextDrill(); else requestAnimationFrame(() => dcg.redrawAll()); }
  if (v === 'prog') renderProgress();
  window.scrollTo({ top: 0 });
}
for (const b of document.querySelectorAll('.tabs button')) b.onclick = () => switchTab(b.dataset.v);
function refreshAll() { refreshRating(); if (CUR_TAB === 'prog') renderProgress(); if (CUR_TAB === 'drill') renderDrillStats(); }
const boardRO = new ResizeObserver(ents => { for (const e of ents) { if (!e.contentRect.width) continue; ({ board: cg, rboard: rcg, dboard: dcg })[e.target.id].redrawAll(); } });
for (const id of ['board', 'rboard', 'dboard']) boardRO.observe($(id));

function start(hot) {
  $('ver').textContent = VERSION;
  renderLevels(); showOpp(LEVELS.find(x => x.id === SET.lv) || LEVELS[2]);
  cg.set({ orientation: SET.color === 'b' ? 'black' : 'white' });
  refreshRating();
  const saved = hot?.cur || lsGet(LS.cur, null);
  if (saved && saved.mv) { try { startGame(saved); } catch { lsSet(LS.cur, null); } }
  eng.start().then(() => { $('engState').textContent = 'Mesin AI siap: Stockfish 19.'; }).catch(() => engineFail());
  // permainan yang belum sempat dianalisis
  for (const g of GAMES) if (!g.ana) queueAnalysis(g.id);
  if (hot?.tab && hot.tab !== 'main') { if (hot.tab === 'ana' && hot.gid) openAnalysis(hot.gid, hot.ply); else switchTab(hot.tab); }
  window.claude?.hot?.snapshot?.(() => ({ tab: CUR_TAB, gid: R.gid, ply: R.ply, cur: G && !G.over ? { id: G.id, lv: G.lv, uc: G.uc, mv: G.mv, hints: G.hints, tb: G.tb, t: G.t, orient: G.orient } : null }));
  initCloud();
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
