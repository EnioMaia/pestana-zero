/* Palco Cifras — Acompanhamento (banda virtual que segue a cifra)
   Bateria e percussão: VCSL (Versilian Community Sample Library, CC0).
   Baixo, piano, piano elétrico, cordas, sanfona e órgão: FluidR3 GM (Frank Wen, CC BY 3.0).
   Padrões em 16 passos por compasso (12 em 3/4 e em ritmos ternários).
   Letras das trilhas: '.' pausa · 'x' normal · 'X' forte · 'o' leve · 'g' fantasma · '-' segura a nota.
   Baixo: R tônica · 3 terça · 5 quinta · 6 sexta · 7 sétima · 8 oitava · a aproximação ao próximo acorde.
   Teclado: x/X ataque · 1-4 arpejo (nota da voz). */
(function (root) {
'use strict';
const BASE = 'snd/';
const DR = {
  kick: ['kick1', 'kick2'], surdo: ['surdo1', 'surdo2'], snare: ['snare1', 'snare2'], snareS: ['snare_soft'], rim: ['rim'],
  hh: ['hh1', 'hh2'], hhS: ['hh_soft'], hho: ['hh_open'], hhp: ['hh_pedal'], crash: ['crash'], ride: ['ride'], bell: ['ride_bell'],
  tomH: ['tom_hi'], tomL: ['tom_lo'], shk: ['shaker_d', 'shaker_u'], tamb: ['tamb1', 'tamb2'], clap: ['clap1', 'clap2'],
  conga: ['conga_open'], congaM: ['conga_mute'], cajB: ['cajon_bass'], cajS: ['cajon_slap'], tri: ['tri_open'], triM: ['tri_mute'],
  agoH: ['agogo_hi'], agoL: ['agogo_lo'], clv: ['claves'], cow: ['cowbell']
};
// volume e panorâmica de cada peça
const MIX = {
  kick: [1.0, 0], surdo: [0.9, 0], snare: [0.72, 0.02], snareS: [0.6, 0.02], rim: [0.5, 0.02], hh: [0.32, 0.22], hhS: [0.26, 0.22], hho: [0.3, 0.22],
  hhp: [0.25, 0.22], crash: [0.42, -0.3], ride: [0.3, 0.32], bell: [0.28, 0.32], tomH: [0.62, -0.18], tomL: [0.7, 0.18], shk: [0.32, -0.38],
  tamb: [0.36, 0.34], clap: [0.5, 0.05], conga: [0.52, -0.26], congaM: [0.48, -0.26], cajB: [0.9, 0], cajS: [0.55, 0.05], tri: [0.3, 0.4],
  triM: [0.3, 0.4], agoH: [0.34, -0.3], agoL: [0.34, -0.3], clv: [0.4, 0.15], cow: [0.36, -0.2]
};
const NOTES = ['C', 'Eb', 'Gb', 'A'], PCS = [0, 3, 6, 9];
const INST = {
  bass: { dir: 'bass', oct: [1, 2, 3], vol: 0.95 }, abass: { dir: 'abass', oct: [1, 2, 3], vol: 1.0 },
  piano: { dir: 'piano', oct: [2, 3, 4, 5], vol: 0.5 }, ep: { dir: 'ep', oct: [3, 4, 5], vol: 0.55 },
  str: { dir: 'str', oct: [3, 4, 5], vol: 0.34, loop: true }, acc: { dir: 'acc', oct: [3, 4, 5], vol: 0.4, loop: true },
  org: { dir: 'org', oct: [3, 4, 5], vol: 0.3, loop: true }
};
const IV = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9], aug: [0, 4, 8],
  sus4: [0, 5, 7], sus2: [0, 2, 7], '7sus4': [0, 5, 7, 10], '6': [0, 4, 7, 9], m6: [0, 3, 7, 9], '9': [0, 4, 7, 10, 14], add9: [0, 4, 7, 14], m9: [0, 3, 7, 10, 14] };
const ivs = key => IV[key] || (/^m/.test(key || '') ? IV.m : IV['']);

/* ---------- Estilos ---------- */
const F4 = { snare: '........X.x.xx..', tomH: '............x.x.', tomL: '..............xx', kick: 'x.......x.......' };
const FL = { tamb: 'xxxxxxxxXxXxXxXx', snare: '........x.x.xxXX', surdo: 'x.......x.....X.' };
const F3 = { snare: '......x.x.xx', tomH: '..........x.', tomL: '...........x', kick: 'x...........' };
const S = [
  { id: 'pop', name: 'Pop', g: ['Pop', 'Internacional'], bpm: 100,
    A: { kick: 'x.......x.x.....', snare: '....x.......x...', hh: 'X.x.X.x.X.x.X.x.' },
    B: { kick: 'x.....x.x.x...x.', snare: '....X.......X...', hh: 'x...x...x...x...', hho: '..x...x...x...x.', shk: 'xoxoxoxoxoxoxoxo' },
    fill: F4, bass: { i: 'bass', A: 'R...R.R.R...R.R.', B: 'R.R.R.R.R.R.R.Ra' },
    keys: [{ i: 'piano', t: 'block', A: 'x.......x.......', B: 'x.x.x.x.x.x.x.x.' }, { i: 'str', t: 'pad', B: 1 }] },
  { id: 'rock', name: 'Rock', g: ['Rock'], bpm: 118,
    A: { kick: 'x.....x.x.x.....', snare: '....X.......X...', hh: 'X.x.X.x.X.x.X.x.' },
    B: { kick: 'x.x...x.x.x...x.', snare: '....X.......X...', ride: 'X.x.X.x.X.x.X.x.', crash: 'x...............' },
    fill: F4, bass: { i: 'bass', A: 'R.R.R.R.R.R.R.R.', B: 'R.R.R.R.R.R.8.Ra' },
    keys: [{ i: 'org', t: 'pad', A: 1, B: 1 }, { i: 'piano', t: 'block', B: 'x.......x.......' }] },
  { id: 'balada', name: 'Balada', g: ['Romântico'], bpm: 70,
    A: { kick: 'x.........x.....', rim: '....x.......x...', hhS: 'o.o.o.o.o.o.o.o.' },
    B: { kick: 'x.....x...x.....', snare: '....X.......X...', hh: 'x.x.x.x.x.x.x.x.' },
    fill: F4, bass: { i: 'bass', A: 'R-------5-------', B: 'R-----R-5---3-a-' },
    keys: [{ i: 'piano', t: 'arp', A: '1.2.3.4.3.2.3.4.', B: '1.2.3.4.1.2.3.4.' }, { i: 'str', t: 'pad', B: 1 }] },
  { id: 'sertanejo', name: 'Sertanejo', g: ['Sertanejo'], bpm: 92,
    A: { kick: 'x.......x.......', snare: '....x.......x...', hh: 'x.x.x.x.x.x.x.x.', shk: 'xoxoxoxoxoxoxoxo' },
    B: { kick: 'x.....x.x.....x.', snare: '....X..g....X..g', hh: 'x.x.x.x.x.x.x.x.', tamb: '....x.......x...' },
    fill: F4, bass: { i: 'bass', A: 'R.....R.5.....5.', B: 'R..R..R.5..5..5a' },
    keys: [{ i: 'acc', t: 'stab', A: '..x...x...x...x.', B: '..x...x...x.x.x.' }, { i: 'piano', t: 'block', A: 'x.......x.......' }] },
  { id: 'vaneira', name: 'Vaneira', g: [], bpm: 128,
    A: { kick: 'x...x...x...x...', snare: '..x...x...x...x.', hh: 'xxxxxxxxxxxxxxxx' },
    B: { kick: 'x...x...x...x...', snare: '..X...X...X...X.', tamb: 'xoxoxoxoxoxoxoxo' },
    fill: F4, bass: { i: 'bass', A: 'R...5...R...5...', B: 'R...5...R...5..a' },
    keys: [{ i: 'acc', t: 'stab', A: '..x...x...x...x.', B: '..x...x...x.x.x.' }] },
  { id: 'mpb', name: 'MPB', g: ['MPB', 'Folclore'], bpm: 96,
    A: { kick: 'x.....x...x.....', rim: '....x.......x...', shk: 'xoxoxoxoxoxoxoxo' },
    B: { kick: 'x.....x...x...x.', snare: '....x.......x..g', hh: 'x.x.x.x.x.x.x.x.', conga: '......x.......x.', congaM: '..x.......x.....' },
    fill: F4, bass: { i: 'abass', A: 'R..R..5.R...5.a.', B: 'R..R..5.R..R5.a.' },
    keys: [{ i: 'ep', t: 'stab', A: '..x..x....x..x..', B: 'x..x..x...x..x..' }, { i: 'str', t: 'pad', B: 1 }] },
  { id: 'bossa', name: 'Bossa Nova', g: ['Bossa Nova', 'Instrumental'], bpm: 128,
    A: { kick: 'x..x....x..x....', rim: 'x..x..x...x..x..', shk: 'x.x.x.x.x.x.x.x.' },
    B: { kick: 'x..x....x..x....', rim: 'x..x..x...x..x..', ride: 'x.x.x.x.x.x.x.x.', conga: '......x.......x.' },
    fill: { rim: '........x.x.x.xx', kick: 'x..x....x.......' }, bass: { i: 'abass', A: 'R.....5.R.....5.', B: 'R.....5.R...5.a.' },
    keys: [{ i: 'ep', t: 'stab', A: 'x..x..x...x..x..', B: '.x..x..x..x..x..' }, { i: 'str', t: 'pad', B: 1 }] },
  { id: 'samba', name: 'Samba', g: ['Samba'], bpm: 96,
    A: { surdo: 'o...X...o...X...', tamb: 'xooxxooxxooxxoox', shk: 'xoxoxoxoxoxoxoxo' },
    B: { surdo: 'o..oX...o..oX...', tamb: 'xooxxooxxooxxoox', agoH: 'x.x..x.x.x..x.x.', clv: '..x..x....x..x..' },
    fill: FL, bass: { i: 'abass', A: 'R..R5...R..R5...', B: 'R..R5..aR..R5..a' },
    keys: [{ i: 'ep', t: 'stab', A: '.x.x..x..x.x..x.', B: 'x..x..x..x.x..x.' }] },
  { id: 'pagode', name: 'Pagode', g: ['Pagode'], bpm: 90,
    A: { surdo: 'o...X...o...X...', tamb: 'x.oxx.oxx.oxx.ox', cajS: '..x.......x.....' },
    B: { surdo: 'o..oX...o..oX...', tamb: 'xooxxooxxooxxoox', cajS: '..x...x...x...x.', clap: '....x.......x...' },
    fill: FL, bass: { i: 'abass', A: 'R..R5..aR..R5..a', B: 'R..R5.5aR..R5.5a' },
    keys: [{ i: 'ep', t: 'stab', A: '.x.x..x..x.x..x.', B: '.x.x..x..x.x..x.' }, { i: 'str', t: 'pad', B: 1 }] },
  { id: 'forro', name: 'Forró (baião)', g: ['Forró'], bpm: 112,
    A: { surdo: 'X..x....X..x....', rim: '......x.......x.', triM: 'xx.xxx.xxx.xxx.x', tri: '..x...x...x...x.' },
    B: { surdo: 'X..x..x.X..x..x.', rim: '......x.......x.', triM: 'xx.xxx.xxx.xxx.x', tri: '..X...x...X...x.', agoL: '....x.......x...' },
    fill: { surdo: 'X..x..x.x.x.X.X.', tri: 'x.x.x.x.x.x.x.x.' }, bass: { i: 'bass', A: 'R..5....R..5....', B: 'R..5..5.R..5..5a' },
    keys: [{ i: 'acc', t: 'stab', A: 'x..x....x..x....', B: 'x..x..x.x..x..x.' }] },
  { id: 'xote', name: 'Xote', g: [], bpm: 84,
    A: { surdo: 'X.....x.X.......', rim: '....x.......x...', triM: 'x.x.x.x.x.x.x.x.', tri: '..x...x...x...x.' },
    B: { surdo: 'X.....x.X.....x.', rim: '....x.......x...', triM: 'xxxxxxxxxxxxxxxx', tri: '..X...x...X...x.' },
    fill: { surdo: 'X.....x.x.x.X.X.', tri: 'x.x.x.x.x.x.x.x.' }, bass: { i: 'bass', A: 'R.....5.R.....5.', B: 'R.....5.R...5.a.' },
    keys: [{ i: 'acc', t: 'stab', A: 'x...x...x...x...', B: 'x..xx...x..xx...' }] },
  { id: 'reggae', name: 'Reggae', g: ['Reggae'], bpm: 76, swing: 0.12,
    A: { kick: '........X.......', rim: '........x.......', hh: 'x.x.x.x.x.x.x.x.' },
    B: { kick: 'x...x...x...x...', snare: '........X.......', hh: 'x.xxx.xxx.xxx.xx' },
    fill: { snare: '........x.x.x.xx', tomL: '..............x.' }, bass: { i: 'bass', A: 'R......R5.......', B: 'R.....R.5...3.a.' },
    keys: [{ i: 'org', t: 'stab', A: '..x...x...x...x.', B: '..x...x...x...x.' }, { i: 'piano', t: 'stab', B: '..x...x...x...x.' }] },
  { id: 'gospel', name: 'Gospel / Louvor', g: ['Gospel'], bpm: 74,
    A: { kick: 'x.......x.x.....', rim: '....x.......x...', hhS: 'o.o.o.o.o.o.o.o.' },
    B: { kick: 'x...x...x...x...', snare: '....X.......X...', ride: 'x.x.x.x.x.x.x.x.', tamb: '....x.......x...' },
    fill: F4, bass: { i: 'bass', A: 'R-------R---5---', B: 'R---R---R---5-a-' },
    keys: [{ i: 'piano', t: 'block', A: 'x.x.x.x.x.x.x.x.', B: 'x.x.x.x.x.x.x.x.' }, { i: 'str', t: 'pad', A: 1, B: 1 }] },
  { id: 'axe', name: 'Axé', g: ['Axé'], bpm: 104,
    A: { surdo: 'x...X...x...X...', snare: 'x.xX..x.x.xX..x.', tamb: 'xoxoxoxoxoxoxoxo' },
    B: { surdo: 'x..xX...x..xX...', snare: 'x.xX..x.x.xX..x.', tamb: 'xoxoxoxoxoxoxoxo', agoH: 'x..x..x...x..x..' },
    fill: FL, bass: { i: 'bass', A: 'R..R..R.R..R..5.', B: 'R..R..R.R..R..5a' },
    keys: [{ i: 'piano', t: 'stab', A: '..x...x...x...x.', B: 'x..x..x...x...x.' }] },
  { id: 'funk', name: 'Funk', g: ['Funk'], bpm: 130,
    A: { kick: 'X..X..x.x..X..x.', clap: '....X.......X...', conga: '..x.....x.x.....' },
    B: { kick: 'X..X..x.x..X..x.', clap: '....X.......X...', conga: '..x..x..x.x..x..', hh: 'x.x.x.x.x.x.x.x.' },
    fill: { clap: '........x.x.xxxx', kick: 'X..X..x.X.X.X.X.' }, bass: { i: 'bass', A: 'R.....R.R.....R.', B: 'R..R..R.R..R..R.' },
    keys: [{ i: 'ep', t: 'stab', B: 'x.......x.......' }] },
  { id: 'rap', name: 'Rap / Hip-hop', g: ['Rap'], bpm: 88, swing: 0.14,
    A: { kick: 'x.....x...x.x...', snare: '....X.......X...', hh: 'x.x.x.x.x.x.x.x.' },
    B: { kick: 'x.....x...x.x.x.', snare: '....X.......X...', hh: 'x.xxx.x.x.xxx.x.', clap: '....x.......x...' },
    fill: { snare: '........x...x.xx', kick: 'x.....x...x.....' }, bass: { i: 'bass', A: 'R-----R---R-R---', B: 'R-----R---R-R-a-' },
    keys: [{ i: 'ep', t: 'block', A: 'x-------x-------', B: 'x-------x-------' }] },
  { id: 'infantil', name: 'Infantil (marcha)', g: ['Infantil'], bpm: 108,
    A: { kick: 'x.......x.......', snare: '....x.......x...', hh: 'x.x.x.x.x.x.x.x.' },
    B: { kick: 'x...x...x...x...', snare: '....x.......x...', tamb: 'x.x.x.x.x.x.x.x.', clap: '....x.......x...' },
    fill: F4, bass: { i: 'bass', A: 'R...5...R...5...', B: 'R...5...R.3.5.a.' },
    keys: [{ i: 'piano', t: 'stab', A: '....x.......x...', B: '..x.x...x.x.x...' }] },
  { id: 'valsa', name: 'Valsa (3/4)', g: [], bpm: 96, beats: 3, steps: 12,
    A: { kick: 'x...........', rim: '....x...x...', hhS: 'o...o...o...' },
    B: { kick: 'x...........', snare: '....x...x...', ride: 'x...x...x...' },
    fill: F3, bass: { i: 'abass', A: 'R...........5...........', B: 'R.......5...8.......5...' },
    keys: [{ i: 'piano', t: 'block', A: '....x...x...', B: '....x...x...' }, { i: 'str', t: 'pad', B: 1 }] },
  { id: 'country', name: 'Toada / Modão', g: [], bpm: 100, beats: 4, steps: 12,
    A: { kick: 'x.....x.....', rim: '...x.....x..', shk: 'x.xx.xx.xx.x' },
    B: { kick: 'x.....x.....', snare: '...x.....x..', hh: 'x.xx.xx.xx.x' },
    fill: F3, bass: { i: 'abass', A: 'R.....5.....', B: 'R..3..5..a..' },
    keys: [{ i: 'acc', t: 'stab', A: '...x.....x..', B: '...x..x..x..' }, { i: 'piano', t: 'block', A: 'x...........' }] },
  { id: 'blues', name: 'Blues (shuffle)', g: [], bpm: 76, beats: 4, steps: 12,
    A: { kick: 'x.....x.....', snare: '...x.....x..', hh: 'x.xx.xx.xx.x' },
    B: { kick: 'x..x..x..x..', snare: '...X.....X..', ride: 'x.xx.xx.xx.x' },
    fill: F3, bass: { i: 'bass', A: 'R.R3.35.56.6', B: 'R.R3.35.57.a' },
    keys: [{ i: 'org', t: 'pad', A: 1, B: 1 }, { i: 'piano', t: 'stab', B: '..x..x..x..x' }] },
  { id: 'jazz', name: 'Jazz suave', g: ['Instrumental'], bpm: 104, beats: 4, steps: 12,
    A: { ride: 'x..x.xx..x.x', hhp: '...x.....x..', kick: 'o...........' },
    B: { ride: 'x..x.xx..x.x', hhp: '...x.....x..', kick: 'o.....o.....', rim: '..........g.' },
    fill: { snare: '......x.x.xx', ride: 'x..x........' }, bass: { i: 'abass', A: 'R..3..5..a..', B: 'R..5..6..a..' },
    keys: [{ i: 'ep', t: 'stab', A: '...x.....x..', B: '..x..x..x...' }] }
];
const BY = Object.fromEntries(S.map(s => [s.id, s]));
function styleForGenre(g) { const s = S.find(x => x.g.includes(g)); return s ? s.id : 'pop'; }

/* ---------- Áudio ---------- */
let ctx = null, out = null, post = null, bus = {}, rev = null;
const OUTG = 0.5;
const buf = new Map(), offs = new Map();
function ensureCtx(c) {
  if (ctx && ctx === c) return;
  ctx = c;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.2; comp.knee.value = 8;
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -2; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.08; lim.knee.value = 0;
  out = ctx.createGain(); out.gain.value = OUTG; post = ctx.createGain(); post.gain.value = 1; out.connect(comp); comp.connect(lim); const sc = ctx.createWaveShaper(); const n = 2048, cv = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; cv[i] = Math.tanh(1.6 * x) / Math.tanh(1.6) * 0.96; } sc.curve = cv; sc.oversample = '2x'; lim.connect(sc); sc.connect(post); post.connect(ctx.destination);
  rev = ctx.createConvolver(); rev.buffer = makeIR(1.8); const rg = ctx.createGain(); rg.gain.value = 0.55; rev.connect(rg); rg.connect(out);
  ['drums', 'bass', 'keys'].forEach(k => { bus[k] = ctx.createGain(); bus[k].connect(out); });
  bus.sendD = ctx.createGain(); bus.sendD.gain.value = 0.12; bus.sendD.connect(rev);
  bus.sendK = ctx.createGain(); bus.sendK.gain.value = 0.3; bus.sendK.connect(rev);
  bus.drums.connect(bus.sendD); bus.keys.connect(bus.sendK);
  setMix(st.mix);
}
function makeIR(sec) {
  const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2) * (i < 200 ? i / 200 : 1); }
  return b;
}
async function load(path) {
  if (buf.has(path)) return buf.get(path);
  const p = fetch(BASE + path).then(r => { if (!r.ok) throw new Error(path); return r.arrayBuffer(); }).then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no))).then(b => {
    const d = b.getChannelData(0); let pk = 0; for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > pk) pk = Math.abs(d[i]);
    let s = 0; while (s < d.length && Math.abs(d[s]) < pk * 0.02) s++;
    offs.set(path, Math.max(0, (s - 40) / b.sampleRate)); return b;
  });
  buf.set(path, p); return p;
}
function samplesFor(style) {
  const need = new Set(['clv', 'crash', 'kick', 'tomH', 'tomL', 'snare']);
  ['A', 'B', 'fill'].forEach(v => Object.keys(style[v] || {}).forEach(k => need.add(k)));
  const files = []; need.forEach(k => (DR[k] || []).forEach(f => files.push('d/' + f + '.mp3')));
  const insts = new Set([style.bass.i].concat(style.keys.map(k => k.i)));
  insts.forEach(i => INST[i].oct.forEach(o => NOTES.forEach(n => files.push(INST[i].dir + '/' + n + o + '.mp3'))));
  return files;
}
async function prepare(styleId, c, onProg) {
  ensureCtx(c);
  const files = samplesFor(BY[styleId] || S[0]); let done = 0;
  await Promise.all(files.map(f => load(f).catch(() => null).then(() => { done++; onProg && onProg(done / files.length); })));
}
const rr = {};
function hit(lane, time, vel, dest) {
  const names = DR[lane]; if (!names) return;
  rr[lane] = ((rr[lane] || 0) + 1) % names.length;
  const path = 'd/' + names[rr[lane]] + '.mp3', p = buf.get(path); if (!p) return;
  p.then(b => {
    if (!b) return;
    const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = 1 + (Math.random() - 0.5) * 0.012;
    const g = ctx.createGain(), [v, pan] = MIX[lane] || [0.5, 0]; g.gain.value = v * Math.pow(vel, 1.4) * (0.94 + Math.random() * 0.12);
    let node = g;
    if (pan && ctx.createStereoPanner) { const pn = ctx.createStereoPanner(); pn.pan.value = pan; g.connect(pn); node = pn; }
    s.connect(g); node.connect(dest || bus.drums);
    if (lane === 'hh' || lane === 'hhS' || lane === 'hhp') { if (st.openHat) { try { st.openHat.g.gain.setTargetAtTime(0, time, 0.01); } catch (e) {} st.openHat = null; } }
    if (lane === 'hho') st.openHat = { g };
    s.start(Math.max(time, ctx.currentTime), offs.get(path) || 0);
  });
}
function nearest(inst, midi) {
  const I = INST[inst]; let best = null, bd = 1e9;
  I.oct.forEach(o => NOTES.forEach((n, i) => { const m = 12 * (o + 1) + PCS[i], d = Math.abs(m - midi); if (d < bd) { bd = d; best = { path: I.dir + '/' + n + o + '.mp3', m }; } }));
  return best;
}
function note(inst, midi, time, dur, vel, slow) {
  const I = INST[inst], nr = nearest(inst, midi), p = buf.get(nr.path); if (!p) return;
  p.then(b => {
    if (!b) return;
    const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = Math.pow(2, (midi - nr.m) / 12);
    const off = offs.get(nr.path) || 0;
    if (I.loop && dur > b.duration * 0.7) { s.loop = true; s.loopStart = off + 0.9; s.loopEnd = Math.min(b.duration - 0.12, off + 2.6); }
    const g = ctx.createGain(), peak = I.vol * Math.pow(vel, 1.3), t0 = Math.max(time, ctx.currentTime), atk = slow ? 0.22 : 0.004, rel = slow ? 0.5 : (inst === 'bass' || inst === 'abass' ? 0.06 : 0.18);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(peak, t0 + atk);
    g.gain.setValueAtTime(peak, t0 + Math.max(atk, dur)); g.gain.linearRampToValueAtTime(0, t0 + Math.max(atk, dur) + rel);
    s.connect(g); g.connect(inst === 'bass' || inst === 'abass' ? bus.bass : bus.keys);
    s.start(t0, off); s.stop(t0 + Math.max(atk, dur) + rel + 0.05);
  });
}

/* ---------- Harmonia ---------- */
function bassMidi(ch, deg, next) {
  const r = ch.bass != null && deg === 'R' ? ch.bass : ch.root, iv = ivs(ch.key);
  const third = iv[1] != null ? iv[1] : 4, fifth = iv.includes(6) && !iv.includes(7) ? 6 : 7;
  let base = 28 + ((r - 4 + 120) % 12); // entre E1 e Eb2
  const m = { R: 0, 3: third, 5: fifth, 6: 9, 7: iv.includes(11) ? 11 : 10, 8: 12 }[deg];
  if (deg === 'a') { const nr = next ? (next.bass != null ? next.bass : next.root) : r; let t = 28 + ((nr - 4 + 120) % 12); return t - 1 >= 28 ? t - 1 : t + 1; }
  if (deg !== 'R' && ch.bass != null) base = 28 + ((ch.root - 4 + 120) % 12);
  return base + (m || 0);
}
function voicing(ch, center) {
  const iv = ivs(ch.key).map(x => x % 12), pcs = [...new Set(iv.map(x => (ch.root + x) % 12))];
  let best = null, bs = 1e9;
  for (let lo = center - 9; lo <= center + 3; lo++) {
    const v = pcs.map(pc => { let m = lo; while ((m % 12 + 12) % 12 !== pc) m++; return m; }).sort((a, b) => a - b);
    const sc = Math.abs(v[0] - center + 5) + Math.abs(v[v.length - 1] - center - 5) + (v[v.length - 1] - v[0] > 14 ? 20 : 0);
    if (sc < bs) { bs = sc; best = v; }
  }
  return best;
}

/* ---------- Agendador ---------- */
const st = {
  on: false, style: 'pop', bpm: 100, var: 'A', next: null, fillBar: -1, endBar: -1, bar: 0, step: 0, t: 0, timer: 0, seq: [], total: 0,
  count: true, autoFill: 8, mix: { drums: 0.9, bass: 0.85, keys: 0.75 }, keysOn: true, openHat: null, cb: {}, prevV: null, lastCrash: -1, ending: 0
};
function setMix(m) { Object.assign(st.mix, m || {}); if (!ctx) return; ['drums', 'bass', 'keys'].forEach(k => bus[k] && bus[k].gain.setTargetAtTime(st.mix[k], ctx.currentTime, 0.03)); }
function chordAt(beat) {
  if (!st.seq.length) return { i: -1, ch: null, nx: null, start: 0, end: 1e9 };
  const b = ((beat % st.total) + st.total) % st.total; let acc = 0;
  for (let i = 0; i < st.seq.length; i++) { const e = acc + st.seq[i].beats; if (b < e - 1e-6) return { i, ch: st.seq[i].ch, nx: st.seq[(i + 1) % st.seq.length].ch, start: beat - (b - acc), end: beat + (e - b) }; acc = e; }
  return { i: 0, ch: st.seq[0].ch, nx: st.seq[1 % st.seq.length].ch, start: beat, end: beat + st.seq[0].beats };
}
const VEL = { x: 0.8, X: 1, o: 0.5, g: 0.3 };
function laneAt(pat, bar, step, steps) { if (!pat || pat === 1) return null; const nb = Math.max(1, Math.floor(pat.length / steps)); return pat[(bar % nb) * steps + step]; }
function scheduleStep(t) {
  const sty = BY[st.style], steps = sty.steps || 16, beats = sty.beats || 4, sd = 60 / st.bpm * beats / steps;
  const bar = st.bar, step = st.step, beatPos = (bar - st.startBar) * beats + step * beats / steps;
  // contagem
  if (bar < st.startBar) { if (step % (steps / beats) === 0) hit('clv', t, step === 0 ? 1 : 0.6); emit('count', { n: beats - step / (steps / beats), t }); return; }
  const isEnd = st.endBar >= 0 && bar >= st.endBar + 1, isFill = bar === st.fillBar || (st.endBar >= 0 && bar === st.endBar);
  let tt = t; if (sty.swing && step % 2 === 1) tt += sty.swing * sd;
  const human = () => (Math.random() - 0.5) * 0.006;
  const cur = chordAt(beatPos);
  if (isEnd) {
    if (step === 0) {
      const fin = st.seq.length ? st.seq[0].ch : cur.ch;
      hit('crash', tt, 1); hit(sty.A.surdo ? 'surdo' : 'kick', tt, 1);
      if (fin) {
        note(sty.bass.i, bassMidi(fin, 'R'), tt, 60 / st.bpm * 2.5, 0.95);
        const v = voicing(fin, 64); sty.keys.forEach(k => { if (!st.keysOn) return; v.forEach(m => note(k.i, m, tt, 60 / st.bpm * 3, k.t === 'pad' ? 0.7 : 0.75, k.t === 'pad')); });
      }
      emit('chord', { i: 0, t: tt, end: true });
      const beat = 60 / st.bpm; st.ending = 2;
      setTimeout(() => stop(true), Math.max(0, (tt + beat * 2 + 1.4 - ctx.currentTime) * 1000));
    }
    return;
  }
  const v = sty[st.var], fill = isFill ? sty.fill : null;
  const half = steps / 2;
  // bateria
  const lanes = new Set(Object.keys(v).concat(fill ? Object.keys(fill) : []));
  lanes.forEach(l => {
    let c;
    if (fill && step >= half) c = fill[l] ? laneAt(fill[l], 0, step, steps) : (l === 'kick' || l === 'surdo' ? null : null);
    else c = laneAt(v[l], bar, step, steps);
    if (fill && step < half && fill[l] && !v[l]) c = null;
    if (c && VEL[c]) hit(l, tt + human(), VEL[c] * (st.var === 'B' ? 1 : 0.92));
  });
  if (step === 0 && (bar === st.startBar || bar === st.crashBar)) { hit('crash', tt, 0.85); st.crashBar = -1; }
  // baixo
  const bp = sty.bass[st.var] || sty.bass.A, nb = Math.max(1, Math.floor(bp.length / steps)), bi = (bar % nb) * steps + step, bc = bp[bi];
  const chordChanged = cur.ch && Math.abs(beatPos - cur.start) < 1e-6 && beatPos > 0;
  if (cur.ch && (/[R35678a]/.test(bc) || (chordChanged && bc === '-'))) {
    let n = 1; while (step + n < steps && bp[(bar % nb) * steps + step + n] === '-' && (beatPos + n * beats / steps) < cur.end - 1e-6) n++;
    const deg = /[R35678a]/.test(bc) ? bc : 'R';
    note(sty.bass.i, bassMidi(cur.ch, deg, cur.nx), tt + human(), n * sd * 0.92, deg === 'R' ? 0.95 : 0.82);
  }
  // teclados
  if (st.keysOn && cur.ch) sty.keys.forEach(k => {
    const pat = k[st.var]; if (!pat) return;
    const center = k.i === 'piano' ? 62 : k.i === 'str' ? 64 : 63;
    const vc = voicing(cur.ch, center);
    if (k.t === 'pad') {
      const trig = chordChanged || (step === 0 && (Math.abs(beatPos - cur.start) < 1e-6 || (bar - st.startBar) % 2 === 0));
      if (trig) { const lenBeats = Math.min(cur.end, beatPos + beats * 2) - beatPos; vc.forEach(m => note(k.i, m, tt, lenBeats * 60 / st.bpm, 0.62, true)); }
      return;
    }
    const c = laneAt(pat, bar, step, steps); if (!c || c === '.' || c === '-') { if (!(chordChanged && c === '-')) return; }
    if (k.t === 'arp') { const idx = parseInt(c, 10); if (!idx) return; const m = vc[(idx - 1) % vc.length] + (idx > vc.length ? 12 : 0); note(k.i, m, tt + human(), sd * 3.5, 0.62); return; }
    let n = 1; while (step + n < steps && laneAt(pat, bar, step + n, steps) === '-' && (beatPos + n * beats / steps) < cur.end - 1e-6) n++;
    const dur = k.t === 'stab' ? Math.min(sd * 1.6, 0.22) : n * sd * 0.95, vel = (c === 'X' ? 0.85 : 0.68) * (k.t === 'stab' ? 0.9 : 1);
    vc.forEach((m, j) => note(k.i, m, tt + human() + j * 0.004, dur, vel));
  });
  if (cur.i >= 0 && (step === 0 || chordChanged)) emit('chord', { i: cur.i, t: tt, ch: cur.ch, nx: cur.nx });
  if (step % (steps / beats) === 0) emit('beat', { bar: bar - st.startBar, beat: step / (steps / beats), beats, t: tt, var: st.var, fill: isFill });
}
function emit(k, d) { const f = st.cb[k]; if (!f) return; const ms = Math.max(0, ((d.t || 0) - ctx.currentTime) * 1000); setTimeout(() => f(d), ms); }
function tick() {
  if (st.ending === 2) return;
  if (ctx.state !== 'running') { try { ctx.resume(); } catch (e) {} if (!st.stall) st.stall = Date.now(); else if (Date.now() - st.stall > 1500 && !st.warned) { st.warned = 1; if (st.cb.stall) st.cb.stall(); } return; }
  st.stall = 0;
  while (st.t < ctx.currentTime + 0.14) {
    if (st.step === 0 && st.pendingStyle) { st.style = st.pendingStyle; st.pendingStyle = null; }
    const sty = BY[st.style], steps = sty.steps || 16, beats = sty.beats || 4;
    if (st.step === 0) {
      // fim do compasso anterior: decide variações e viradas
      if (st.next && st.bar === st.fillBar + 1) { st.var = st.next; st.next = null; st.crashBar = st.bar; }
      if (st.autoFill && st.bar > st.startBar && st.endBar < 0 && st.fillBar < st.bar && (st.bar - st.startBar + 1) % st.autoFill === 0) st.fillBar = st.bar;
      if (st.fillBar === st.bar - 1 && st.bar - 1 >= st.startBar && !st.next) st.crashBar = st.bar;
    }
    try { scheduleStep(st.t); } catch (e) { if (!st.errLogged) { st.errLogged = 1; console.error('banda', e); } }
    st.t += 60 / st.bpm * beats / steps;
    st.step++; if (st.step >= steps) { st.step = 0; st.bar++; }
    if (st.ending === 2) break;
  }
}
let unlockEl = null;
function unlock(c) {
  try { if (c.state !== 'running') c.resume(); } catch (e) {}
  try { const b = c.createBuffer(1, 1, c.sampleRate), src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); src.start(0); } catch (e) {}
  // no iPhone, um <audio> tocando muda a sessão de áudio para "reprodução": o som sai mesmo com a chave de silencioso ligada
  try {
    if (!unlockEl) { unlockEl = document.createElement('audio'); unlockEl.setAttribute('playsinline', ''); unlockEl.loop = true; unlockEl.volume = 0.01;
      const n = 4410, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 44100, true); v.setUint32(28, 88200, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
      unlockEl.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' })); }
    const p = unlockEl.play(); if (p && p.catch) p.catch(() => {});
  } catch (e) {}
}
async function start(o) {
  const c = o.ctx; ensureCtx(c); unlock(c);
  if (c.state !== 'running') { try { await Promise.race([c.resume(), new Promise(r => setTimeout(r, 1500))]); } catch (e) {} }
  stop(true);
  try { out.gain.cancelScheduledValues(c.currentTime); out.gain.setValueAtTime(OUTG, c.currentTime); } catch (e) {}
  Object.assign(st, { warned: 0, stall: 0, errLogged: 0, style: o.style || st.style, bpm: o.bpm || st.bpm, seq: o.seq || [], cb: o.cb || {}, var: 'A', next: null, fillBar: -1, endBar: -1, crashBar: -1, ending: 0 });
  if (o.count != null) st.count = o.count; if (o.autoFill != null) st.autoFill = o.autoFill; if (o.mix) setMix(o.mix); if (o.keysOn != null) st.keysOn = o.keysOn;
  st.total = st.seq.reduce((a, x) => a + x.beats, 0) || 4;
  await prepare(st.style, c, o.onProg);
  st.startBar = st.count ? 1 : 0; st.bar = 0; st.step = 0; st.t = c.currentTime + 0.12; st.on = true;
  setMix(st.mix);
  st.timer = setInterval(tick, 25); tick();
}
function stop(natural) {
  try { unlockEl && unlockEl.pause(); } catch (e) {}
  if (st.timer) clearInterval(st.timer); st.timer = 0;
  const was = st.on; st.on = false; st.ending = 0;
  if (ctx && out && !natural) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => { if (!st.on && out) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setValueAtTime(OUTG, ctx.currentTime); } }, 450); }
  if (was && st.cb.stop) st.cb.stop({ natural: !!natural });
}
function curBar() { return st.step === 0 ? st.bar : st.bar + 1; }
function fill() { if (!st.on || st.endBar >= 0) return; st.fillBar = Math.max(curBar(), st.startBar); }
function variation(v) { if (!st.on || st.endBar >= 0 || v === st.var) return; st.next = v; st.fillBar = Math.max(curBar(), st.startBar); }
function end() { if (!st.on || st.endBar >= 0) return; st.endBar = Math.max(curBar(), st.startBar); st.fillBar = st.endBar; if (st.cb.ending) st.cb.ending(); }
function setBpm(b) { st.bpm = Math.max(40, Math.min(220, Math.round(b))); }
async function setStyle(id) { if (!BY[id]) return; if (st.on) { await prepare(id, ctx); st.pendingStyle = id; } else st.style = id; }
function setSeq(seq) { st.seq = seq || []; st.total = st.seq.reduce((a, x) => a + x.beats, 0) || 4; }

root.ACC = { unlock, _out: () => post, _pre: () => out, _hit: (l, v) => hit(l, ctx.currentTime + 0.05, v || 1), _note: (i, m) => note(i, m, ctx.currentTime + 0.05, 1, 0.9), _bus: () => bus, STYLES: S, styleForGenre, start, stop, fill, variation, end, setBpm, setStyle, setMix, setSeq, prepare, state: st, ivs };
})(typeof window !== 'undefined' ? window : this);
