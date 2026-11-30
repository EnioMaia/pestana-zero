/* Palco Cifras — interface, modo palco, controles e ferramentas */
{
'use strict';
const P = window.PZ;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = P.esc;
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const main = $('#main');

/* ================= Dados ================= */
const KEY = 'pestanazero.v1';
const DEF_KEYS = {
  toggle: ['Space', 'Enter', 'MediaPlayPause'], next: ['PageDown', 'ArrowDown', 'ArrowRight', 'MediaTrackNext', 'AudioVolumeUp'],
  prev: ['PageUp', 'ArrowUp', 'ArrowLeft', 'MediaTrackPrevious', 'AudioVolumeDown'], nextSong: ['BracketRight', 'KeyN'], prevSong: ['BracketLeft', 'KeyP'],
  faster: ['Equal', 'NumpadAdd'], slower: ['Minus', 'NumpadSubtract']
};
const ACTIONS = { toggle: 'Iniciar / parar rolagem', next: 'Avançar meia tela', prev: 'Voltar meia tela', nextSong: 'Próxima música',
  prevSong: 'Música anterior', faster: 'Rolagem mais rápida', slower: 'Rolagem mais lenta' };
const DEF_SET = { font: 18, theme: 'auto', keys: DEF_KEYS, media: true, mediaMap: { play: 'toggle', next: 'next', prev: 'prev' },
  head: 'off', headInvert: false, gaze: false, gazeCal: null, camPreview: true, level: 2, pretty: true };

const DEMOS = [
  { title: 'Estrada de Barro (exemplo)', artist: 'Música de teste do app', key: 'Bb', bpm: 76, text:
`> Exemplo criado para testar o botão Facilitar: está cheio de pestanas.
[Intro] Bb7M  Gm7  Cm7  F7(9)

[Primeira parte]
Bb7M                 Gm7
Saí cedo pela estrada de barro
Cm7                 F7(9)
O sol ainda nem tinha acordado
Bb7M            D7          Gm7
Levei no bolso um bilhete dobrado
Eb       Ebm6        Bb/D    G7
Com teu nome escrito ao lado

[Refrão]
Cm7      F7      Bb7M    Gm7
Volta, que a tarde é longa
Cm7     Am7(b5)  D7     Gm7
Volta, que a noite cai
Eb7M     F/A     Bb     G#°
Tudo que eu tenho é pouco
Cm7      F7(9)     Bb
Mas é teu se quiser vir` },
  { title: 'Peixe Vivo', artist: 'Folclore (domínio público)', key: 'F', bpm: 84, text:
`[Intro] F  C7  F

F               C7
Como pode o peixe vivo
                   F
Viver fora da água fria?
F               C7
Como pode o peixe vivo
                   F
Viver fora da água fria?

[Refrão]
F7          Bb
Como poderei viver,
C7          F
Como poderei viver,
Gm7         C7
Sem a tua, sem a tua,
   C7          F
Sem a tua companhia?` },
  { title: 'Ciranda, Cirandinha', artist: 'Folclore (domínio público)', key: 'D', bpm: 100, text:
`D                 A7
Ciranda, cirandinha,
                   D
Vamos todos cirandar
D                 A7
Vamos dar a meia volta,
                     D
Volta e meia vamos dar

D                  A7
O anel que tu me destes
                   D
Era vidro e se quebrou
D                   A7
O amor que tu me tinhas
                   D
Era pouco e se acabou` },
  { title: 'Amazing Grace', artist: 'John Newton, 1779 (domínio público)', key: 'Bb', bpm: 72, text:
`[Verso]
Bb            Bb7       Eb       Bb
Amazing grace, how sweet the sound
                            F7
That saved a wretch like me
  Bb             Bb7        Eb       Bb
I once was lost, but now am found,
    Gm       F7        Bb
Was blind, but now I see` }
];

function newSong(o) {
  return Object.assign({ id: uid(), title: 'Sem título', artist: '', key: '', bpm: 80, bpl: 8, text: '', t: 0, capo: 0, level: 0,
    pretty: false, overrides: {}, added: Date.now(), used: 0 }, o);
}
let D = null;
try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { D = null; }
if (!D || !Array.isArray(D.songs)) D = { songs: DEMOS.map((s, i) => newSong(Object.assign({ id: 'demo-' + (i + 1) }, s))), setlists: [], settings: {} };
D.settings = Object.assign({}, DEF_SET, D.settings || {});
D.settings.keys = Object.assign({}, DEF_KEYS, D.settings.keys || {});
let saveWarned = false, SYNC_READY = false;
function save(silent) {
  if (!silent && SYNC_READY) scheduleSync();
  try { localStorage.setItem(KEY, JSON.stringify(D)); }
  catch (e) { if (!saveWarned) { toast('Este navegador não deixou salvar. Exporte um backup em Ajustes.'); saveWarned = true; } }
}
save();
const S = () => D.settings;
const songById = id => D.songs.find(s => s.id === id);

/* ================= Ícones ================= */
const ICP = {
  lib: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  sets: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
  insights: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  tools: '<path d="M12 3 5 21h14L12 3z"/><path d="M12 13l5-5"/><circle cx="12" cy="13" r="1"/>',
  config: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', back: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>', prev: '<path d="m15 18-6-6 6-6"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  more: '<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>',
  play: '<path d="M7 4v16l13-8z"/>', rec: '<rect x="2" y="6" width="14" height="12" rx="3"/><path d="m16 10 6-3v10l-6-3"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>', up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', listplus: '<path d="M11 12H3M16 6H3M16 18H3M18 9v6M21 12h-6"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-2"/>', share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4M12 2v13"/>',
  flip: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
  redo: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', save: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
  metro: '<path d="M9 3h6l4 18H5z"/><path d="m12 15 5-8"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h5v-6h4v6h5V10"/>', menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', key: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>', head: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="2" y="14" width="5" height="7" rx="2"/><rect x="17" y="14" width="5" height="7" rx="2"/>', cam: '<path d="M23 7l-7 5 7 5z"/><rect x="1" y="5" width="15" height="14" rx="2"/>', palette: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18c1 0 1.5-.8 1.5-1.6 0-1.4-1.3-1.7-1.3-3 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4c0-4.3-4-7.8-9-7.8z"/>', box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>', phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>', link: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>', file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>', mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/>', tuner: '<path d="M12 21a9 9 0 1 1 9-9"/><path d="m12 12 5-5"/><circle cx="12" cy="12" r="1.5"/>', book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  curso: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'
};
const I = (n, cls) => '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICP[n] || '') + '</svg>';
function paintIcons(root) { $$('i[data-ic]', root || document).forEach(el => { el.outerHTML = I(el.dataset.ic); }); }
const NAV = [['home', 'Início'], ['lib', 'Biblioteca'], ['curso', 'Curso'], ['sets', 'Repertórios'], ['insights', 'Evolução'], ['tools', 'Ferramentas'], ['config', 'Ajustes']];
$('#navd').innerHTML = NAV.map(([k, t]) => `<a href="#${k}" data-nav="${k}">${I(k)}<span>${t}</span></a>`).join('');
paintIcons();

/* ================= Telas por cima (botão voltar do celular fecha) ================= */
const OV = [];
function ovOpen(name, onClose) { OV.push({ name, onClose }); try { history.pushState({ pzov: OV.length }, '', location.href); } catch (e) {} }
// fecha pela interface: volta uma entrada do histórico, e o popstate chama o fechamento
function ovDismiss(name) {
  const i = OV.map(o => o.name).lastIndexOf(name);
  if (i < 0) return false;
  if (i === OV.length - 1) { history.back(); return true; }
  OV.splice(i, 1); return false;
}
window.addEventListener('popstate', () => { const o = OV.pop(); if (o) o.onClose(); });
// botão voltar do Android (chamado pelo app nativo): fecha o que estiver aberto; senão o app volta a página
window.pzBack = () => {
  const lr = document.getElementById('learn');
  if (lr && !lr.hidden) { LEARN = null; lr.hidden = true; try { nativeCapture(ST.open); } catch (e) {} return 'ok'; }
  if (OV.length) { history.back(); return 'ok'; }
  return 'nav';
};

/* ================= Menu completo ================= */
let PEND = null;
function go(hash, opts) {
  if (hash === 'browse') return openCifraBrowser();
  PEND = opts || null;
  if (opts && opts.fav) libSort = 'fav'; else if (hash === 'lib') libSort = libSort === 'fav' ? 'recent' : libSort;
  if (('#' + hash) === location.hash) route(); else location.hash = hash;
  setTimeout(applyPend, 120);
}
function applyPend() {
  if (!PEND) return; const p = PEND; PEND = null;
  if (p.tab) { const t = $(`.tabs [data-tab="${p.tab}"]`); if (t) t.click(); }
  if (p.anchor) { const el = document.getElementById(p.anchor); if (el) { if (el.tagName === 'DETAILS') el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.remove('flash-target'); void el.offsetWidth; el.classList.add('flash-target'); } }
}
const MENU = () => [
  ['Cifras', [['home', 'Início', 'home'], ['lib', 'Biblioteca', 'lib'], ['heart', 'Favoritas', 'lib', { fav: 1 }], ['globe', 'Navegar e importar cifras', 'browse'], ['plus', 'Nova cifra (colar)', 'import'], ['link', 'Importar do Cifra Club', 'import', { tab: 'cc' }], ['file', 'Importar arquivo ou backup', 'import', { tab: 'file' }]]],
  ['Aprender', [['curso', 'Curso Método Palco', 'curso'], ['book', 'Dicionário do método', 'curso', { anchor: 'g-dic' }]]],
  ['Tocar', [['sets', 'Repertórios', 'sets'], ['insights', 'Sua evolução', 'insights']]],
  ['Ferramentas', [['metro', 'Metrônomo', 'tools', { anchor: 't-metro' }], ['tuner', 'Afinador', 'tools', { anchor: 't-tuner' }], ['book', 'Dicionário de acordes', 'tools', { anchor: 't-dict' }], ['mic', 'Gravar ensaio (áudio)', 'tools', { anchor: 't-rec' }]]],
  ['Conta e ajustes', [['user', SY && SY.user ? 'Sua conta' : 'Entrar e sincronizar', 'config', { anchor: 'c-acct' }], ['key', 'Pedal, teclado e controles', 'config', { anchor: 'c-keys' }], ['head', 'Fone Bluetooth', 'config', { anchor: 'c-fone' }], ['cam', 'Câmera e gestos', 'config', { anchor: 'c-cam' }], ['palette', 'Aparência', 'config', { anchor: 'c-look' }], ['box', 'Backup', 'config', { anchor: 'c-backup' }], ['phone', 'Instalar o app', 'config', { anchor: 'c-install' }]]]
];
function openDrawer() {
  const d = $('#drawer'), cur = (location.hash.slice(1).split('-')[0]) || 'lib';
  const user = typeof SY !== 'undefined' && SY.user;
  $('.dpanel', d).innerHTML = `<div class="dhead"><img src="icon.svg" alt=""><div class="grow"><b>Palco Cifras</b><small>${user ? esc(user.email || 'Conta conectada') : 'Cifras só neste aparelho'}</small></div><button class="ib" data-dx aria-label="Fechar menu">${I('close')}</button></div>`
    + MENU().map(([sec, items]) => `<div class="dsec">${sec}</div>` + items.map((it, i) => `<button class="ditem${it[2] === cur && !it[3] && !(it[2] === 'lib' && libSort === 'fav') ? ' on' : ''}" data-go="${sec}|${i}">${I(it[0])}<span>${esc(it[1])}</span>${I('next', 'dchev')}</button>`).join('')).join('')
    + `<div class="dfoot">Palco Cifras · versão ${isNative() ? 'Android ' : 'web '}__PZ_VERSION__</div>`;
  d.hidden = false; $('#menuBtn').setAttribute('aria-expanded', 'true');
  ovOpen('drawer', () => { d.hidden = true; $('#menuBtn').setAttribute('aria-expanded', 'false'); });
  d.onclick = e => {
    const b = e.target.closest('[data-go]');
    if (b) { const [sec, i] = b.dataset.go.split('|'); const it = MENU().find(m => m[0] === sec)[1][+i]; closeDrawer(); setTimeout(() => go(it[2], it[3]), 80); return; }
    if (e.target === d || e.target.closest('[data-dx]')) closeDrawer();
  };
}
function closeDrawer() { const d = $('#drawer'); if (d.hidden) return; if (!ovDismiss('drawer')) { d.hidden = true; } }
$('#menuBtn').onclick = openDrawer;

/* ================= Utilidades de UI ================= */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
function modal({ title, body = '', input = null, ok = 'OK', cancel = 'Cancelar', danger = false }) {
  return new Promise(res => {
    const m = $('#modal');
    m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true" aria-labelledby="mt"><h3 id="mt">${esc(title)}</h3>${body ? `<p>${body}</p>` : ''}
      ${input != null ? `<input id="mIn" class="in" value="${esc(input)}" autocomplete="off">` : ''}
      <div class="row end"><button class="btn" data-r="0">${esc(cancel)}</button><button class="btn ${danger ? 'danger' : 'pri'}" data-r="1">${esc(ok)}</button></div></div>`;
    m.hidden = false;
    const inp = $('#mIn', m); if (inp) { inp.focus(); inp.select(); }
    let closed = false;
    const fin = v => { if (closed) return; closed = true; m.hidden = true; m.innerHTML = ''; res(v); };
    const done = v => { if (closed) return; if (ovDismiss('modal')) { closedVal = v; return; } fin(v); };
    let closedVal = null;
    ovOpen('modal', () => fin(closedVal));
    m.onclick = e => { const b = e.target.closest('[data-r]'); if (b) done(b.dataset.r === '1' ? (inp ? inp.value.trim() : true) : null); else if (e.target === m) done(null); };
    m.onkeydown = e => { if (e.key === 'Enter' && inp) done(inp.value.trim()); if (e.key === 'Escape') done(null); };
  });
}
function applyTheme() { const t = S().theme; if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = t; }
applyTheme();
function download(name, text, type = 'application/json') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
const realKey = s => s.key ? P.transposeTok(s.key, s.t) : '';

/* ================= Som de violão (Karplus-Strong) ================= */
let AC = null;
const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
const TUNE = [40, 45, 50, 55, 59, 64];
function pluck(midi, when, vol = 0.2) {
  const ctx = ac(), sr = ctx.sampleRate, f = 440 * 2 ** ((midi - 69) / 12), N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 2.2);
  const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0), ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  let p = 0; const damp = 0.4985 + Math.min(0.0012, 30 / f / 100);
  for (let i = 0; i < len; i++) { const a = ring[p], b = ring[(p + 1) % N]; ring[p] = (a + b) * damp; d[i] = a; p = (p + 1) % N; }
  const src = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 3200; g.gain.value = vol;
  src.buffer = buf; src.connect(lp).connect(g).connect(ctx.destination); src.start(when);
}
function strum(fr) { try { const ctx = ac(); let t = ctx.currentTime + 0.03; fr.forEach((v, i) => { if (v == null) return; pluck(TUNE[i] + v, t); t += 0.04; }); } catch (e) { toast('Som indisponível neste navegador'); } }

/* ================= Roteamento ================= */
window.addEventListener('hashchange', route);
const BANNERS = { lib: 'lib', curso: 'curso', sets: 'sets', insights: 'insights', tools: 'tools', config: 'config' };
function route() { const r = routeView(); try { bannerize(); } catch (e) {} return r; }
function bannerize() {
  const v = (decodeURIComponent(location.hash.slice(1)).split(/-(.+)/)[0]) || 'home', b = BANNERS[v]; if (!b) return;
  const el = main.querySelector('.chero') || main.querySelector('.head'); if (!el || el.classList.contains('bnr')) return;
  el.classList.add('bnr'); el.style.setProperty('--bn', `url(img/bn-${b}.webp)`);
}
function routeView() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('quick:')) { try { return quickImport(JSON.parse(h.slice(6))); } catch (e) { return viewImport(); } }
  if (h.startsWith('import:')) {
    try {
      const d = JSON.parse(h.slice(7)); history.replaceState(null, '', '#import');
      if (d.h && d.v !== 4) setTimeout(() => toast('Dica: arraste de novo o botão "Salvar cifra" (aba Do Cifra Club). A versão nova importa sem sair do Cifra Club.'), 2500);
      if (d.h) { const r = P.parseCifraClub(d.h) || {}; if (!r.text) toast('Não achei a cifra nessa página'); const ar = d.ar || r.artist; return viewImport({ title: r.title, artist: ar, key: r.key, text: r.text, genre: genreFrom(d.bc, ar, r.title) }); }
      if (!d.c) toast('A cifra veio vazia. Arraste de novo o botão "Salvar cifra" (aba Do Cifra Club): ele foi atualizado.');
      return viewImport({ title: d.t, artist: d.ar, key: d.k, text: d.c });
    } catch (e) { return viewImport(); }
  }
  const [v, id] = h.split(/-(.+)/);
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === (v || 'home') || ((v === 'song' || v === 'pasta') && a.dataset.nav === 'lib') || ((v === 'aula' || v === 'teste') && a.dataset.nav === 'curso') || (v === 'set' && a.dataset.nav === 'sets')));
  window.scrollTo(0, 0); main.onclick = null;
  if (typeof TU !== 'undefined' && TU.stream) tunerStop();
  if (typeof M !== 'undefined' && M.timer && !ST.open) metroStop();
  if (v === 'song' && songById(id)) return viewSong(songById(id));
  if (v === 'edit' && songById(id)) return viewImport(null, songById(id));
  if (v === 'import') return viewImport();
  if (v === 'sets') return viewSets();
  if (v === 'set') return viewSet(id);
  if (v === 'tools') return viewTools();
  if (v === 'config') return viewConfig();
  if (v === 'insights') return viewInsights();
  if (v === 'pasta') return viewFolder(id || '');
  if (v === 'curso') return viewCourse();
  if (v === 'home' || v === '') return viewHome();
  if (v === 'aula') return viewLesson(id || '1-1');
  if (v === 'teste') return viewTest(id || '1');
  return viewLib();
}

/* Ajusta o tamanho da letra para a linha mais longa caber na largura (sem rolar para o lado) */
function fitSheet(el, base) {
  el.style.fontSize = base + 'px';
  const lines = $$('.ln.cl, .ln.ly', el); if (!lines.length) return;
  const cols = Math.max(...lines.map(l => l.textContent.length)); if (!cols) return;
  const cs = getComputedStyle(el), w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const colW = el.classList.contains('two') && innerWidth > 760 ? (w - 44) / 2 : w;
  const fs = Math.max(11, Math.min(base, Math.floor(colW / (cols * 0.6) * 10) / 10));
  el.style.fontSize = fs + 'px';
}

let fitT; window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => { const s = $('#sheet'); if (s) fitSheet(s, S().font); if (ST.open) fitSheet($('#stSheet'), Math.round(S().font * 1.25)); }, 150); });

/* ================= Início (estilo streaming) ================= */
// Ilustrações dos cards: SVG com fundo em degradê e um desenho simples de cada ferramenta
const ART_BG = {
  tuner: ['#0f3d3a', '#1f8a70'], metro: ['#3a1f5c', '#7b4bc4'], stage: ['#2a0f0a', '#ff7a3d'], record: ['#3d0f1c', '#e5383b'],
  browse: ['#0d2a4a', '#2e86de'], import: ['#1b3a24', '#4caf50'], course: ['#4a2c0a', '#f0a020'], insights: ['#0c2f3a', '#20b2c4'],
  sets: ['#2e1a0e', '#c06a2b'], fav: ['#3b0a26', '#e0457b'], dict: ['#1a1f3a', '#5c6bc0'], lib: ['#22160f', '#a0613a'],
  rehearse: ['#2b2b0c', '#b8a21c'], config: ['#1d1d1f', '#5a5a62']
};
function artSvg(id) {
  const [a, b] = ART_BG[id] || ['#222', '#555'], W = 'rgba(255,255,255,.92)', S = 'rgba(255,255,255,.35)';
  const g = {
    tuner: `<path d="M70 108a50 50 0 0 1 100 0" fill="none" stroke="${S}" stroke-width="8" stroke-linecap="round"/><path d="M112 58v12M86 66l6 10M154 66l-6 10M128 58l-2 12" stroke="${W}" stroke-width="3" stroke-linecap="round"/><path d="M120 108 L140 64" stroke="${W}" stroke-width="5" stroke-linecap="round"/><circle cx="120" cy="108" r="8" fill="${W}"/><path d="M112 70h16" stroke="#7CFFB2" stroke-width="5" stroke-linecap="round"/>`,
    metro: `<path d="M92 120 L108 40 h24 L148 120z" fill="none" stroke="${W}" stroke-width="5" stroke-linejoin="round"/><path d="M120 108 L146 52" stroke="${W}" stroke-width="4" stroke-linecap="round"/><rect x="138" y="62" width="14" height="10" rx="2" fill="${W}" transform="rotate(25 145 67)"/><path d="M86 120h68" stroke="${S}" stroke-width="6" stroke-linecap="round"/>`,
    stage: `<path d="M60 128 L104 30 h32 L180 128z" fill="rgba(255,230,180,.22)"/><ellipse cx="120" cy="128" rx="62" ry="10" fill="rgba(255,230,180,.3)"/><rect x="113" y="66" width="14" height="26" rx="7" fill="${W}"/><path d="M106 84a14 14 0 0 0 28 0M120 98v22M108 120h24" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round"/>`,
    record: `<rect x="72" y="52" width="76" height="54" rx="12" fill="none" stroke="${W}" stroke-width="5"/><path d="M148 70 L172 58v42l-24-12z" fill="${W}"/><circle cx="96" cy="79" r="9" fill="#ff5a5f"/>`,
    browse: `<circle cx="110" cy="78" r="36" fill="none" stroke="${W}" stroke-width="5"/><path d="M74 78h72M110 42c-14 20-14 52 0 72M110 42c14 20 14 52 0 72" fill="none" stroke="${S}" stroke-width="4"/><circle cx="152" cy="108" r="16" fill="${W}"/><path d="M152 100v14M146 109l6 6 6-6" fill="none" stroke="${b}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
    import: `<rect x="82" y="40" width="70" height="86" rx="8" fill="none" stroke="${W}" stroke-width="5"/><path d="M96 62h42M96 76h30M96 90h42M96 104h22" stroke="${S}" stroke-width="4" stroke-linecap="round"/><circle cx="152" cy="112" r="16" fill="${W}"/><path d="M152 104v16M144 112h16" stroke="${b}" stroke-width="4" stroke-linecap="round"/>`,
    course: `<path d="M120 46 L176 70 L120 94 L64 70z" fill="${W}"/><path d="M86 82v22c0 10 68 10 68 0V82" fill="none" stroke="${W}" stroke-width="5"/><path d="M170 72v30" stroke="${S}" stroke-width="4" stroke-linecap="round"/><circle cx="170" cy="106" r="5" fill="${S}"/>`,
    insights: `<path d="M70 120h104" stroke="${S}" stroke-width="4" stroke-linecap="round"/><rect x="80" y="92" width="14" height="24" rx="3" fill="${S}"/><rect x="102" y="76" width="14" height="40" rx="3" fill="${S}"/><rect x="124" y="84" width="14" height="32" rx="3" fill="${S}"/><rect x="146" y="58" width="14" height="58" rx="3" fill="${W}"/><path d="M78 80 L106 60 L130 70 L164 42" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
    sets: `<rect x="76" y="40" width="88" height="84" rx="10" fill="none" stroke="${W}" stroke-width="5"/><path d="M92 62h56M92 80h56M92 98h40" stroke="${W}" stroke-width="4" stroke-linecap="round"/><circle cx="84" cy="62" r="0"/>`,
    fav: `<path d="M120 120 C70 88 72 52 96 48 c12-2 20 6 24 14 c4-8 12-16 24-14 c24 4 26 40-24 72z" fill="${W}"/>`,
    dict: `<path d="M90 36v92M106 36v92M122 36v92M138 36v92M154 36v92" stroke="${S}" stroke-width="2.5"/><path d="M86 36h72M86 54h72M86 72h72M86 90h72M86 108h72" stroke="${W}" stroke-width="3"/><circle cx="106" cy="63" r="7" fill="${W}"/><circle cx="122" cy="81" r="7" fill="${W}"/><circle cx="138" cy="81" r="7" fill="${W}"/>`,
    lib: `<rect x="70" y="50" width="20" height="74" rx="3" fill="${S}"/><rect x="94" y="42" width="20" height="82" rx="3" fill="${W}"/><rect x="118" y="56" width="20" height="68" rx="3" fill="${S}"/><rect x="146" y="46" width="20" height="80" rx="3" fill="${W}" transform="rotate(12 156 86)"/>`,
    rehearse: `<rect x="104" y="40" width="32" height="56" rx="16" fill="none" stroke="${W}" stroke-width="5"/><path d="M90 80a30 30 0 0 0 60 0M120 110v14M104 124h32" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round"/><path d="M64 70v20M76 62v36M164 62v36M176 70v20" stroke="${S}" stroke-width="4" stroke-linecap="round"/>`,
    config: `<circle cx="120" cy="82" r="16" fill="none" stroke="${W}" stroke-width="5"/><path d="M120 46v12M120 106v12M84 82h12M144 82h12M95 57l8 8M137 99l8 8M95 107l8-8M137 65l8-8" stroke="${W}" stroke-width="5" stroke-linecap="round"/>`
  }[id] || '';
  return `<svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ag-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="ar-${id}" cx=".75" cy=".2" r=".8"><stop offset="0" stop-color="rgba(255,255,255,.22)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></radialGradient></defs><rect width="240" height="150" fill="url(#ag-${id})"/><rect width="240" height="150" fill="url(#ar-${id})"/><circle cx="210" cy="140" r="70" fill="rgba(0,0,0,.12)"/>${g}</svg>`;
}
const ART_IMG = new Set(['tuner', 'stage', 'record', 'browse', 'course', 'metro', 'dict', 'fav', 'sets', 'insights', 'import', 'lib', 'rehearse', 'config', 'module']);
const art = id => ART_IMG.has(id) ? `<img src="img/${id}.webp" alt="" loading="lazy" decoding="async">` : artSvg(id);
const lastSong = () => D.songs.slice().sort((a, b) => (b.used || b.added || 0) - (a.used || a.added || 0))[0] || null;
function withSong(fn) { const s = lastSong(); if (!s) { toast('Adicione uma cifra primeiro'); return go('import'); } fn(s); }
const HOME_TOOLS = [
  { id: 'tuner', t: 'Afinador', d: 'Guiado, corda por corda', run: () => go('tools', { anchor: 't-tuner' }) },
  { id: 'stage', t: 'Modo palco', d: 'Rolagem e pedal', run: () => withSong(s => { location.hash = 'song-' + s.id; setTimeout(() => openStage([s.id], 0), 250); }) },
  { id: 'record', t: 'Gravar cantando', d: 'Vídeo com som de estúdio', run: () => withSong(s => { location.hash = 'song-' + s.id; setTimeout(() => openRec(s), 250); }) },
  { id: 'browse', t: 'Buscar cifras', d: 'Navegar e importar', run: () => openCifraBrowser() },
  { id: 'course', t: 'Curso Método Palco', d: 'Aprenda do zero', run: () => { const n = courseStats().next; if (!n) return go('curso'); location.hash = n.test ? 'teste-' + n.m : 'aula-' + n.m + '-' + n.l; } },
  { id: 'metro', t: 'Metrônomo', d: 'Tempo firme', run: () => go('tools', { anchor: 't-metro' }) },
  { id: 'dict', t: 'Dicionário de acordes', d: 'Qualquer acorde, fácil', run: () => go('tools', { anchor: 't-dict' }) },
  { id: 'fav', t: 'Favoritas', d: 'Suas preferidas', run: () => go('lib', { fav: 1 }) },
  { id: 'sets', t: 'Repertórios', d: 'Listas para o show', run: () => go('sets') },
  { id: 'insights', t: 'Evolução', d: 'Seu progresso', run: () => go('insights') },
  { id: 'import', t: 'Nova cifra', d: 'Colar ou arquivo', run: () => go('import') },
  { id: 'lib', t: 'Biblioteca', d: 'Todas as músicas', run: () => go('lib') },
  { id: 'rehearse', t: 'Gravar ensaio', d: 'Ouça como ficou', run: () => go('tools', { anchor: 't-rec' }) },
  { id: 'config', t: 'Ajustes', d: 'Tema, pedal, conta', run: () => go('config') }
];
const HOME_DEF = ['tuner', 'stage', 'record', 'browse', 'course', 'metro', 'dict', 'fav'];
const homeIds = () => { const l = (S().homeTools || HOME_DEF).filter(id => HOME_TOOLS.some(t => t.id === id)); return l.length ? l : HOME_DEF; };
function hueOf(str) { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; }
const STYLE_IMG = new Set(['rock', 'mpb', 'sertanejo', 'gospel', 'forro', 'pagode', 'samba', 'pop', 'reggae', 'bossa-nova', 'axe', 'funk', 'rap', 'romantico', 'infantil', 'folclore', 'instrumental', 'internacional']);
const styleSlug = g => norm(g || '').trim().replace(/\s+/g, '-');
const styleImg = g => STYLE_IMG.has(styleSlug(g)) ? 'img/st-' + styleSlug(g) + '.webp' : '';
function stylePoster(g) {
  const n = D.songs.filter(s => s.genre === g).length, im = styleImg(g), h = hueOf(g);
  return `<button class="hposter hstyle${n ? '' : ' empty'}" data-style="${esc(g)}" style="--h1:hsl(${h} 50% 18%);--h2:hsl(${(h + 50) % 360} 65% 40%)">${im ? `<img src="${im}" alt="" loading="lazy" decoding="async">` : `<span class="pini">${esc(g[0])}</span>`}<span class="pcap"><b>${esc(g)}</b><small>${n ? n + (n > 1 ? ' músicas' : ' música') : 'Nenhuma ainda'}</small></span></button>`;
}
function songPoster(s) {
  const h = hueOf(s.artist || s.title), ini = ((s.artist || s.title || '?').replace(/\(.*?\)/g, '').match(/[A-Za-zÀ-ÿ0-9]+/g) || ['?']).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const g = styleFor(s.artist, s.genre), im = styleImg(g);
  return `<button class="hposter" data-song="${s.id}" style="--h1:hsl(${h} 55% 22%);--h2:hsl(${(h + 40) % 360} 70% 45%)">${im ? `<img src="${im}" alt="" loading="lazy" decoding="async"><span class="ptag">${esc(g)}</span>` : `<span class="pq" aria-hidden="true">?</span><span class="ptag q">Sem estilo</span>`}${s.fav ? `<span class="pfav">${I('heart')}</span>` : ''}<span class="pcap"><b>${esc(s.title)}</b><small>${esc(s.artist || '')}${s.key ? ' · ' + esc(s.key) : ''}</small></span></button>`;
}
function homeRow(title, inner, extra = '') { return `<section class="hrow"><div class="hrhead"><h2>${title}</h2>${extra}</div><div class="hrail">${inner}</div></section>`; }
function viewHome() {
  const ids = homeIds(), last = lastSong(), cs = courseStats();
  const recent = D.songs.slice().sort((a, b) => (b.used || b.added || 0) - (a.used || a.added || 0)).slice(0, 14);
  const favs = D.songs.filter(s => s.fav).slice(0, 14);
  const mods = CR().MODULES, pr = cprog();
  const hero = last ? `<div class="hhero" style="--h1:hsl(${hueOf(last.artist || last.title)} 60% 18%);--h2:hsl(${(hueOf(last.artist || last.title) + 40) % 360} 70% 40%)">
      <div class="hhart photo"><img src="img/hero.webp" alt=""></div>
      <div class="hhtxt"><span class="hkick">Continue tocando</span><h1>${esc(last.title)}</h1><p>${esc(last.artist || '')}${last.key ? ' · tom ' + esc(last.key) : ''}</p>
      <div class="row"><button class="btn pri big" data-hero="stage">${I('play')} Tocar no palco</button><button class="btn big ghostw" data-hero="open">Abrir cifra</button></div></div></div>`
    : `<div class="hhero" style="--h1:#2a160c;--h2:#ff7a3d"><div class="hhart photo"><img src="img/hero-empty.webp" alt=""></div><div class="hhtxt"><span class="hkick">Comece por aqui</span><h1>Traga suas cifras</h1><p>Importe do Cifra Club ou cole a letra com os acordes.</p><div class="row"><button class="btn pri big" data-t="browse">${I('globe')} Buscar cifras</button><button class="btn big ghostw" data-t="course">Fazer o curso</button></div></div></div>`;
  main.innerHTML = `<section class="home">${hero}
    ${homeRow('Suas ferramentas', ids.map(id => { const t = HOME_TOOLS.find(x => x.id === id); return `<button class="hcard" data-t="${id}"><span class="hart">${art(id)}</span><span class="hcap"><b>${esc(t.t)}</b><small>${esc(t.d)}</small></span></button>`; }).join('') + `<button class="hcard hadd" data-edit="1"><span class="hart">${I('edit')}</span><span class="hcap"><b>Personalizar</b><small>Escolher e ordenar</small></span></button>`, `<button class="hedit" data-edit="1">${I('edit')} Editar</button>`)}
    ${recent.length ? homeRow('Continue tocando', recent.map(songPoster).join(''), `<a class="hedit" href="#lib">Ver tudo ›</a>`) : ''}
    ${favs.length ? homeRow('Favoritas', favs.map(songPoster).join(''), `<button class="hedit" data-t="fav">Ver tudo ›</button>`) : ''}
    ${homeRow('Estilos musicais', STYLES.slice().sort((a, b) => D.songs.filter(x => x.genre === b).length - D.songs.filter(x => x.genre === a).length).map(stylePoster).join(''), `<button class="hedit" data-t="lib">Biblioteca ›</button>`)}
    ${homeRow('Método Palco · ' + cs.pct + '% concluído', mods.map(m => { const dn = m.lessons.filter((_, i) => pr.done[m.id + '-' + (i + 1)]).length, ok = dn === m.lessons.length; return `<button class="hcard hmod" data-mod="${m.id}"><span class="hart">${art('module')}<b class="mbig">${m.id}</b><i class="hbar" style="width:${Math.round(dn / m.lessons.length * 100)}%"></i></span><span class="hcap"><b>${esc(m.title)}</b><small>${ok ? '✓ concluído' : dn + ' de ' + m.lessons.length + ' aulas'}</small></span></button>`; }).join(''), `<a class="hedit" href="#curso">Ver curso ›</a>`)}
  </section>`;
  main.onclick = e => {
    const ed = e.target.closest('[data-edit]'); if (ed) return homeEdit();
    const t = e.target.closest('[data-t]'); if (t) { const tool = HOME_TOOLS.find(x => x.id === t.dataset.t); if (tool) tool.run(); return; }
    const st = e.target.closest('[data-style]'); if (st) { const g = st.dataset.style; if (D.songs.some(x => x.genre === g)) location.hash = 'pasta-' + encodeURIComponent('genre:' + norm(g)); else { toast('Nenhuma música de ' + g + ' ainda. Busque no Cifra Club e importe.'); } return; }
    const so = e.target.closest('[data-song]'); if (so) { location.hash = 'song-' + so.dataset.song; return; }
    const mo = e.target.closest('[data-mod]'); if (mo) { const m = mods.find(x => x.id === +mo.dataset.mod), i = m.lessons.findIndex((_, k) => !pr.done[m.id + '-' + (k + 1)]); location.hash = i < 0 ? 'teste-' + m.id : 'aula-' + m.id + '-' + (i + 1); return; }
    const h = e.target.closest('[data-hero]'); if (h && last) { if (h.dataset.hero === 'open') location.hash = 'song-' + last.id; else HOME_TOOLS[1].run(); }
  };
}
function homeEdit() {
  let sel = homeIds().slice();
  const draw = () => {
    const rest = HOME_TOOLS.filter(t => !sel.includes(t.id));
    openPop(`<div class="pbox hed" role="dialog" aria-modal="true" aria-label="Personalizar ferramentas"><h3>Suas ferramentas</h3><p class="muted sm">Toque para tirar ou pôr. Use as setas para mudar a ordem.</p>
      <div class="hedl">${sel.map((id, i) => { const t = HOME_TOOLS.find(x => x.id === id); return `<div class="hedi on"><span class="hmini">${art(id)}</span><b>${esc(t.t)}</b><button class="ib" data-up="${i}" aria-label="Subir" ${i ? '' : 'disabled'}>${I('up')}</button><button class="ib" data-dn="${i}" aria-label="Descer" ${i < sel.length - 1 ? '' : 'disabled'}>${I('down')}</button><button class="ib" data-rm="${id}" aria-label="Tirar">${I('close')}</button></div>`; }).join('')}</div>
      ${rest.length ? `<h4>Adicionar</h4><div class="hedl">${rest.map(t => `<button class="hedi" data-add="${t.id}"><span class="hmini">${art(t.id)}</span><b>${esc(t.t)}</b>${I('plus')}</button>`).join('')}</div>` : ''}
      <div class="row between"><button class="btn ghost" data-def="1">Restaurar padrão</button><button class="btn pri" data-ok="1">Pronto</button></div></div>`, e => {
      const q = a => e.target.closest('[' + a + ']');
      if (e.target === $('#pop') || q('data-ok')) { S().homeTools = sel; save(); closePop(); return viewHome(); }
      let b;
      if ((b = q('data-up'))) { const i = +b.dataset.up; [sel[i - 1], sel[i]] = [sel[i], sel[i - 1]]; }
      else if ((b = q('data-dn'))) { const i = +b.dataset.dn; [sel[i + 1], sel[i]] = [sel[i], sel[i + 1]]; }
      else if ((b = q('data-rm'))) { if (sel.length > 1) sel = sel.filter(x => x !== b.dataset.rm); else toast('Deixe ao menos uma'); }
      else if ((b = q('data-add'))) sel.push(b.dataset.add);
      else if (q('data-def')) sel = HOME_DEF.slice();
      else return;
      draw();
    });
  };
  draw();
}

/* ================= Biblioteca ================= */
function removeSongs(ids) {
  const set = new Set(ids);
  D.songs = D.songs.filter(x => !set.has(x.id));
  D.setlists.forEach(l => l.items = l.items.filter(i => !set.has(i)));
  D.deleted = (D.deleted || []).concat(ids).slice(-2000);
  save();
}
async function deleteSong(s) {
  if (!await modal({ title: 'Excluir esta cifra?', body: esc(s.title) + ' sai da biblioteca e dos repertórios.', ok: 'Excluir', danger: true })) return false;
  removeSongs([s.id]); toast('Cifra excluída'); return true;
}
let libQ = '', libSort = 'recent', libGroup = 'artist', libStyle = '';
const STYLES = ['Rock', 'MPB', 'Sertanejo', 'Gospel', 'Forró', 'Pagode', 'Samba', 'Pop', 'Reggae', 'Bossa Nova', 'Axé', 'Funk', 'Rap', 'Romântico', 'Infantil', 'Folclore', 'Instrumental', 'Internacional'];
/* estilo vindo da trilha de navegação do site (ex.: Cifra Club › Rock › Legião Urbana) */
function genreFrom(bc, artist, title) {
  if (!Array.isArray(bc)) return '';
  const skip = new Set([norm(artist), norm(title), 'cifra club', 'cifras', 'inicio', 'home', 'cifra', 'cifras.com.br', 'letras', 'ultimate guitar', 'artistas', 'musicas']);
  const c = bc.map(x => String(x || '').trim()).filter(x => x && x.length < 30 && !skip.has(norm(x)));
  if (!c.length) return '';
  const hit = c.find(x => STYLES.some(s => norm(s) === norm(x))); if (hit) return STYLES.find(s => norm(s) === norm(hit));
  return c[0].replace(/^./, m => m.toUpperCase());
}
/* sem estilo: herda de outra música do mesmo artista */
function styleFor(artist, genre) { if (genre) return genre; const o = D.songs.find(s => s.genre && norm(s.artist) === norm(artist)); return o ? o.genre : ''; }
function setStyle(songs, g) { songs.forEach(s => s.genre = g); save(); }
function pickStyle(title, cb) {
  const present = [...new Set(D.songs.map(s => s.genre).filter(Boolean))];
  const all = [...new Set(present.concat(STYLES))];
  openPop(`<div class="pbox menu"><h3>${esc(title)}</h3><div class="stylegrid">${all.map(g => `<button class="chipb" data-st="${esc(g)}">${esc(g)}</button>`).join('')}<button class="chipb" data-st="__other">Outro…</button><button class="chipb ghost" data-st="">Sem estilo</button></div></div>`, async e => {
    const b = e.target.closest('[data-st]');
    if (b) { let g = b.dataset.st; closePop(); if (g === '__other') { await new Promise(r => setTimeout(r, 120)); g = await modal({ title: 'Nome do estilo', input: '', ok: 'Salvar' }); if (g == null) return; } setTimeout(() => cb(g.trim()), 80); return; }
    if (e.target === $('#pop')) closePop();
  });
}
const norm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const KEY_ORDER = ['C', 'Cm', 'C#', 'C#m', 'D', 'Dm', 'Eb', 'Ebm', 'E', 'Em', 'F', 'Fm', 'F#', 'F#m', 'G', 'Gm', 'G#', 'G#m', 'A', 'Am', 'Bb', 'Bbm', 'B', 'Bm'];
function songKeyLabel(s) { const k = realKey(s) || P.guessKey(s.text); const p = k && P.parseChord(k); return p ? P.nm(p.root) + (/^m/.test(p.key) && p.key !== 'maj7' ? 'm' : '') : ''; }
/* agrupa as cifras em pastas automáticas */
function folders(kind) {
  const map = new Map();
  D.songs.forEach(s => {
    let id, name;
    if (kind === 'artist') { name = (s.artist || '').trim() || 'Sem artista'; id = norm(name); }
    else if (kind === 'genre') { name = s.genre || 'Sem estilo'; id = norm(name); }
    else { name = songKeyLabel(s) || 'Sem tom'; id = name; }
    if (!map.has(id)) map.set(id, { id, name, songs: [] });
    const f = map.get(id); f.songs.push(s);
    if (kind === 'artist' && /[A-ZÀ-Ú]/.test(name) && !/[A-ZÀ-Ú]/.test(f.name)) f.name = name;
  });
  const arr = [...map.values()];
  if (kind === 'artist' || kind === 'genre') arr.sort((a, b) => (/^Sem /.test(a.name)) - (/^Sem /.test(b.name)) || a.name.localeCompare(b.name, 'pt'));
  else arr.sort((a, b) => { const ia = KEY_ORDER.indexOf(a.name), ib = KEY_ORDER.indexOf(b.name); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
  return arr;
}
function songCard(s) {
  return `<div class="card cardx"><a class="kb" href="#song-${s.id}" tabindex="-1" aria-hidden="true">${esc((s.capo ? P.transposeTok(realKey(s), -s.capo) : realKey(s)) || '♪')}</a><a class="cl-link" href="#song-${s.id}"><span class="ct">${esc(s.title)}</span><span class="ca">${esc(s.artist || '—')}</span>
      <span class="chips">${s.key ? `<span class="chip">Tom ${esc(realKey(s))}</span>` : ''}${s.capo ? `<span class="chip">Capo ${s.capo}</span>` : ''}${s.genre ? `<span class="chip">${esc(s.genre)}</span>` : ''}${s.level ? `<span class="chip ok">Facilitada</span>` : ''}</span></a>
      <span class="cacts"><button class="ib fav${s.fav ? ' on' : ''}" data-fav="${s.id}" aria-label="${s.fav ? 'Tirar dos favoritos' : 'Favoritar'}" aria-pressed="${!!s.fav}">${I('heart')}</button><button class="ib del" data-del="${s.id}" aria-label="Excluir">${I('trash')}</button></span></div>`;
}
function sortSongs(l) {
  return l.sort(libSort === 'title' ? (a, b) => a.title.localeCompare(b.title, 'pt') : libSort === 'artist' ? (a, b) => (a.artist || '').localeCompare(b.artist || '', 'pt') : (a, b) => (b.used || b.added) - (a.used || a.added));
}
function bindCardActions(el, redraw) {
  el.onclick = async e => {
    const f = e.target.closest('[data-fav]'), d = e.target.closest('[data-del]');
    if (f) { const s = songById(f.dataset.fav); s.fav = !s.fav; save(); redraw(); toast(s.fav ? 'Adicionada às favoritas' : 'Removida das favoritas'); }
    if (d) { const s = songById(d.dataset.del); if (s && await deleteSong(s)) redraw(); }
    const fo = e.target.closest('[data-folder]'); if (fo) location.hash = 'pasta-' + encodeURIComponent(fo.dataset.folder);
  };
}
function folderTile(kind, f) {
  const initials = f.songs.slice(0, 3).map(s => `<i>${esc((s.title || '?').trim()[0] || '?')}</i>`).join('');
  return `<button class="card folder" data-folder="${esc(kind + ':' + f.id)}"><span class="fic">${kind === 'key' ? `<b>${esc(f.name === 'Sem tom' ? '?' : f.name)}</b>` : I(kind === 'genre' ? 'music' : 'folder')}</span>
    <span class="fname">${esc(kind === 'key' && f.name !== 'Sem tom' ? 'Tom de ' + f.name : f.name)}</span><span class="fcount">${f.songs.length} música${f.songs.length === 1 ? '' : 's'}</span><span class="fmini">${initials}</span></button>`;
}
function viewLib() {
  const mode = libGroup, favN = D.songs.filter(s => s.fav).length;
  main.innerHTML = `<section class="wrap">
    <div class="head"><div><p class="eyebrow">${D.songs.length} cifra${D.songs.length === 1 ? '' : 's'}${favN ? ' · ' + favN + ' favorita' + (favN === 1 ? '' : 's') : ''}</p><h1>Biblioteca</h1></div><div class="row">${isNative() ? `<button class="btn acc newb" id="libBrowse">${I('globe')} Navegar e importar</button>` : ''}<a class="btn pri newb" href="#import">${I('plus')} Nova cifra</a></div></div>
    ${isNative() ? `<button class="btn acc browseb" id="libBrowse2">${I('globe')} Navegar nos sites de cifra e importar</button>` : ''}
    <div class="libtools"><span class="search">${I('search')}<input id="q" class="in" type="search" placeholder="Buscar música ou artista" value="${esc(libQ)}" aria-label="Buscar"></span>
      <div class="seg" id="lgrp" role="tablist" aria-label="Organizar"><button data-g="artist">${I('folder')} Artistas</button><button data-g="genre">${I('music')} Estilos</button><button data-g="key">${I('key')} Tons</button><button data-g="list">${I('sets')} Lista</button></div>
      <select id="sort" class="in" aria-label="Ordenar"><option value="fav">♥ Favoritas</option><option value="recent">Recentes</option><option value="title">Título</option><option value="artist">Artista</option></select></div>
    <div id="stylebar" class="stylebar"></div>
    <div id="list" class="cards"></div></section>`;
  $('#sort').value = libSort;
  $$('#lgrp button').forEach(b => b.classList.toggle('on', b.dataset.g === mode));
  const draw = () => {
    const q = norm(libQ), m = libGroup;
    $('#sort').hidden = m !== 'list' && !q;
    const present = [...new Set(D.songs.map(s => s.genre).filter(Boolean))].sort((x, y) => x.localeCompare(y, 'pt'));
    if (libStyle && !present.includes(libStyle)) libStyle = '';
    $('#stylebar').innerHTML = m === 'list' && present.length ? [`<button class="chipb${libStyle ? '' : ' on'}" data-sty="">Todos os estilos</button>`].concat(present.map(g => `<button class="chipb${g === libStyle ? ' on' : ''}" data-sty="${esc(g)}">${esc(g)}</button>`)).join('') : '';
    if (m !== 'list' && !q) {
      const fs = folders(m);
      $('#list').innerHTML = fs.length ? fs.map(f => folderTile(m, f)).join('') : `<div class="empty">${I('folder')}<p>Sua biblioteca está vazia.</p><a class="btn pri" href="#import">Importar uma cifra</a></div>`;
      return;
    }
    let l = D.songs.filter(s => norm(s.title + ' ' + s.artist + ' ' + (s.genre || '')).includes(q) && (libSort !== 'fav' || s.fav || q) && (!libStyle || s.genre === libStyle || q));
    $('#list').innerHTML = l.length ? sortSongs(l).map(songCard).join('')
      : `<div class="empty">${I('music')}<p>${libSort === 'fav' && D.songs.length ? 'Nenhuma favorita ainda. Toque no coração de uma cifra para marcar.' : D.songs.length ? 'Nada encontrado com essa busca.' : 'Sua biblioteca está vazia.'}</p><a class="btn pri" href="#import">Importar uma cifra</a></div>`;
  };
  bindCardActions($('#list'), draw);
  [$('#libBrowse'), $('#libBrowse2')].forEach(b => b && (b.onclick = () => openCifraBrowser()));
  $('#lgrp').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; libGroup = b.dataset.g; $$('#lgrp button').forEach(x => x.classList.toggle('on', x === b)); draw(); };
  $('#stylebar').onclick = e => { const b = e.target.closest('[data-sty]'); if (!b) return; libStyle = b.dataset.sty; draw(); };
  $('#q').oninput = e => { libQ = e.target.value; draw(); };
  $('#sort').onchange = e => { libSort = e.target.value; draw(); };
  draw();
}
function viewFolder(ref) {
  const k = ref.indexOf(':'), kind = ref.slice(0, k), id = ref.slice(k + 1);
  const f = folders(kind).find(x => x.id === id);
  if (!f) return viewLib();
  const title = kind === 'key' && f.name !== 'Sem tom' ? 'Tom de ' + f.name : f.name;
  libGroup = kind;
  main.innerHTML = `<section class="wrap"><a class="back" href="#lib">${I('back')} ${kind === 'artist' ? 'Artistas' : kind === 'genre' ? 'Estilos' : 'Tons'}</a>
    <div class="sh-row"><div class="sh-title"><p class="eyebrow">${f.songs.length} música${f.songs.length === 1 ? '' : 's'}</p><h1>${esc(title)}</h1></div>
      <div class="sh-acts"><button class="ib" id="fMore" aria-label="Opções da pasta">${I('more')}</button></div></div>
    <div class="cta">${f.songs.length > 1 ? `<button class="btn pri big" id="playAll">${I('play')} Tocar todas</button>` : ''}</div>
    <div id="list" class="cards"></div></section>`;
  const draw = () => { const g = folders(kind).find(x => x.id === id); if (!g) { location.hash = 'lib'; return; } $('#list').innerHTML = sortSongs(g.songs.slice()).map(songCard).join(''); };
  bindCardActions($('#list'), draw); draw();
  const pa = $('#playAll'); if (pa) pa.onclick = () => openStage(sortSongs(f.songs.slice()).map(s => s.id), 0);
  $('#fMore').onclick = () => { const g = folders(kind).find(x => x.id === id); if (!g) return; sheetMenu(title, [
    ['play', 'Tocar todas no modo palco', () => openStage(sortSongs(g.songs.slice()).map(s => s.id), 0)],
    ['listplus', 'Criar repertório com esta pasta', () => { const l = { id: uid(), name: title, items: sortSongs(g.songs.slice()).map(s => s.id) }; D.setlists.push(l); save(); toast('Repertório "' + title + '" criado'); location.hash = 'set-' + l.id; }],
    ...(kind !== 'genre' ? [['music', 'Definir estilo de todas', () => pickStyle('Estilo de ' + title, st => { setStyle(g.songs, st); toast(st ? 'Estilo ' + st + ' definido' : 'Estilo removido'); draw(); })]] : []),
    ['trash', `Excluir as ${g.songs.length} música${g.songs.length === 1 ? '' : 's'} desta pasta`, async () => {
      if (!await modal({ title: `Excluir ${g.songs.length} música${g.songs.length === 1 ? '' : 's'}?`, body: 'Todas as cifras da pasta <b>' + esc(title) + '</b> saem da biblioteca e dos repertórios. Isso não pode ser desfeito.', ok: 'Excluir todas', danger: true })) return;
      removeSongs(g.songs.map(s => s.id)); toast(g.songs.length + ' cifra' + (g.songs.length === 1 ? ' excluída' : 's excluídas')); location.hash = 'lib';
    }, 'danger']
  ]); };
}

/* ================= Música ================= */
let cur = null;
function viewSong(s) {
  cur = s; s.used = Date.now(); save();
  main.innerHTML = `<section class="wrap song">
    <div class="songhead"><a class="back" href="#lib">${I('back')} Biblioteca</a>
      <div class="sh-row"><div class="sh-title"><h1>${esc(s.title)}</h1><p class="sub">${esc(s.artist || '')}</p></div>
        <div class="sh-acts"><button class="ib fav${s.fav ? ' on' : ''}" id="favS" aria-label="Favoritar" aria-pressed="${!!s.fav}">${I('heart')}</button><button class="ib" id="more" aria-label="Mais opções">${I('more')}</button></div></div>
      <div class="cta"><button class="btn pri big" id="goStage">${I('play')} Modo palco</button><button class="btn big" id="goRec">${I('rec')} Gravar cantando</button></div></div>
    <div class="bar" role="toolbar" aria-label="Ajustes da cifra">
      <div class="grp"><span class="gl">Tom</span><button class="btn sq" data-a="t-">−</button><b id="vKey" class="val"></b><button class="btn sq" data-a="t+">+</button></div>
      <div class="grp"><span class="gl">Capo</span><button class="btn sq" data-a="c-">−</button><b id="vCapo" class="val"></b><button class="btn sq" data-a="c+">+</button></div>
      <div class="grp"><span class="gl">Facilitar</span><div class="seg" id="lvl"><button data-l="0">Original</button><button data-l="1">Médio</button><button data-l="2">Fácil</button></div>
        <label class="tg"><input type="checkbox" id="pretty"> Sons bonitos</label></div>
      <div class="grp"><button class="btn acc sm" id="best">${I('spark')} Melhor capo</button></div>
      <div class="grp"><button class="btn sq" data-a="f-" aria-label="Diminuir letra">A−</button><button class="btn sq" data-a="f+" aria-label="Aumentar letra">A+</button>
        <label class="tg"><input type="checkbox" id="cols"> 2 colunas</label><label class="tg"><input type="checkbox" id="clean"> Só a música</label></div>
    </div>
    <div id="bestBox"></div>
    <div id="info" class="info"></div>
    <div id="sheet" class="sheet"></div>
    </section>`;
  const draw = () => {
    $('#vKey').textContent = realKey(s) || '—';
    $('#vCapo').textContent = s.capo ? s.capo + 'ª' : '0';
    $$('#lvl button').forEach(b => b.classList.toggle('on', +b.dataset.l === (s.level || 0)));
    $('#pretty').checked = !!s.pretty;
    const sh = $('#sheet');
    sh.style.fontSize = S().font + 'px'; sh.classList.toggle('two', !!s.cols); $('#cols').checked = !!s.cols;
    $('#clean').checked = !!s.clean;
    sh.innerHTML = P.renderSheet(s.text, s); fitSheet(sh, S().font);
    const chg = $$('.ch.chg', sh).length;
    const rk = realKey(s);
    $('#info').innerHTML = [s.capo ? `<span class="pill">Capo na ${s.capo}ª casa${rk ? ` · formas de ${esc(P.transposeTok(rk, -s.capo))}` : ''}</span>` : '',
      chg ? `<span class="pill ok">${chg} acorde${chg > 1 ? 's' : ''} trocado${chg > 1 ? 's' : ''} · toque para ver opções</span>` : '',
      `<span class="pill ghost">Toque em qualquer acorde para ver o desenho e ouvir</span>`].join('');
    save();
  };
  $('.bar').onclick = e => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    const k = a.dataset.a;
    if (k === 't+') s.t = (s.t + 1) % 12; if (k === 't-') s.t = (s.t + 11) % 12;
    if (k === 'c+') s.capo = Math.min(9, s.capo + 1); if (k === 'c-') s.capo = Math.max(0, s.capo - 1);
    if (k === 'f+') S().font = Math.min(34, S().font + 1); if (k === 'f-') S().font = Math.max(12, S().font - 1);
    if (k[0] === 't') s.t = s.t > 6 ? s.t - 12 : s.t;
    draw();
  };
  $('#lvl').onclick = e => { const b = e.target.closest('[data-l]'); if (b) { s.level = +b.dataset.l; draw(); } };
  $('#pretty').onchange = e => { s.pretty = e.target.checked; draw(); };
  $('#cols').onchange = e => { s.cols = e.target.checked; draw(); };
  $('#clean').onchange = e => { s.clean = e.target.checked; S().cleanDefault = s.clean; draw(); toast(s.clean ? 'Mostrando só acordes e letra' : 'Mostrando a cifra completa'); };
  $('#best').onclick = () => showBest(s, draw);
  $('#sheet').onclick = e => { const c = e.target.closest('.ch'); if (c) chordPop(c, s, draw); };
  $('#goStage').onclick = () => openStage([s.id], 0);
  $('#goRec').onclick = () => openRec(s);
  $('#more').onclick = () => sheetMenu(s.title, [
    ['edit', 'Editar cifra', () => { location.hash = 'edit-' + s.id; }],
    ['listplus', 'Adicionar a um repertório', () => addToSet(s)],
    ['music', s.genre ? 'Estilo: ' + s.genre : 'Definir estilo musical', () => pickStyle('Estilo de ' + s.title, g => { s.genre = g; D.songs.forEach(o => { if (!o.genre && g && norm(o.artist) === norm(s.artist)) o.genre = g; }); save(); toast(g ? 'Estilo ' + g : 'Estilo removido'); })],
    ...(Object.keys(s.overrides || {}).length ? [['undo', 'Desfazer trocas manuais de acordes', () => { s.overrides = {}; draw(); toast('Trocas manuais desfeitas'); }]] : []),
    ['trash', 'Excluir cifra', async () => { if (await deleteSong(s)) location.hash = 'lib'; }, 'danger']
  ]);
  $('#favS').onclick = e => { s.fav = !s.fav; save(); const b = e.currentTarget; b.classList.toggle('on', s.fav); b.setAttribute('aria-pressed', s.fav); toast(s.fav ? 'Adicionada às favoritas' : 'Removida das favoritas'); };
  draw();
}
function showBest(s, draw) {
  const lvl = s.level || S().level || 2;
  const r = P.analyze(s.text, s.t, lvl, s.pretty).slice(0, 3);
  const now = P.analyze(s.text, s.t, 0, false).find(x => x.capo === 0);
  $('#bestBox').innerHTML = `<div class="best"><div class="row between"><b>Melhores posições para o tom ${esc(realKey(s) || '')}</b><button class="btn ghost sm" id="bx">Fechar</button></div>
    <p class="muted">Sem facilitar, a música está <b>${P.levelLabel(now.avg)}</b>${now.barres ? ` com ${now.barres} pestana${now.barres > 1 ? 's' : ''}` : ''}. Cada opção abaixo soa no mesmo tom.</p>
    ${r.map((x, i) => `<button class="opt${i === 0 ? ' top' : ''}" data-c="${x.capo}"><span class="oc">${x.capo ? 'Capo ' + x.capo + 'ª' : 'Sem capo'}</span>
      <span class="ol">${P.levelLabel(x.avg)}${x.barres ? ` · ${x.barres} pestana${x.barres > 1 ? 's' : ''}` : ' · sem pestana'}</span><span class="os">${x.shapes.map(esc).join('  ')}</span></button>`).join('')}</div>`;
  $('#bx').onclick = () => $('#bestBox').innerHTML = '';
  $$('#bestBox .opt').forEach(b => b.onclick = () => { s.capo = +b.dataset.c; s.level = lvl; $('#bestBox').innerHTML = ''; draw(); toast(s.capo ? `Capo na ${s.capo}ª casa` : 'Sem capo'); });
}

/* ---------- Painéis de baixo (acorde e menus) ---------- */
function openPop(html, onClick) {
  const pop = $('#pop'); pop.innerHTML = html; pop.hidden = false; pop.onclick = onClick;
  if (!OV.some(o => o.name === 'pop')) ovOpen('pop', () => { pop.hidden = true; pop.innerHTML = ''; });
}
function closePop() { const pop = $('#pop'); if (pop.hidden) return; if (!ovDismiss('pop')) { pop.hidden = true; pop.innerHTML = ''; } }
function sheetMenu(title, items) {
  openPop(`<div class="pbox menu" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}</h3>${items.map((it, i) => `<button class="mi ${it[3] || ''}" data-mi="${i}">${I(it[0])}${esc(it[1])}</button>`).join('')}</div>`, e => {
    const b = e.target.closest('[data-mi]');
    if (b) { const fn = items[+b.dataset.mi][2]; closePop(); setTimeout(fn, 60); return; }
    if (e.target === $('#pop')) closePop();
  });
}

/* ---------- Painel do acorde ---------- */
function chordPop(el, s, redraw) {
  const real = el.dataset.real, orig = el.dataset.orig, disp = el.dataset.disp, nextTok = el.dataset.next;
  const capo = s.capo || 0;
  const p = P.parseChord(real);
  const cands = [];
  const push = (c, why) => { if (!c) return; const n = P.chordName(c); if (n !== disp && !cands.some(x => x.n === n)) cands.push({ n, c, why }); };
  if (p) {
    const sh = P.shapeOf(p, capo);
    const nx = nextTok ? P.parseChord(P.transposeTok(nextTok, s.t)) : null;
    const nxr = nx ? P.mod(nx.root - capo) : null;
    push(sh, 'original');
    push(P.simplify(sh, 1, nxr), 'mais simples');
    push(P.simplify(sh, 2, nxr), 'bem fácil');
    push(P.prettify(P.simplify(sh, 2, nxr)), 'som bonito');
    P.subsFor(sh, nxr).forEach(x => push(P.simplifyPlain(x, 2), x.fit ? 'leva ao próximo acorde' : 'substituto'));
    if (sh.bass != null) push({ root: sh.root, key: sh.key, bass: null }, 'sem baixo');
  }
  const dc = P.parseChord(disp);
  const vs = dc ? P.voicings(dc.root, dc.key, dc.bass).slice() : [];
  if (s.pretty) vs.sort((a, b) => (b.pretty - a.pretty) || (a.d - b.d));
  const card = (name, c, why, use) => {
    const v = P.voicings(c.root, c.key, c.bass); const best = s.pretty ? (v.find(x => x.pretty) || v[0]) : v[0];
    return `<div class="alt"><div class="an">${esc(name)}</div><div class="aw">${esc(why)} · ${P.DIFF_LABEL[best ? best.d : 6]}</div>
      ${best ? P.diagram(best.f, name) : '<div class="nod">sem desenho</div>'}
      <div class="row">${best ? `<button class="btn sm" data-play="${best.f.join(',')}">${I('play')} Ouvir</button>` : ''}${use ? `<button class="btn sm pri" data-use="${esc(name)}">Usar</button>` : ''}</div></div>`;
  };
  const pop = $('#pop');
  const html = `<div class="pbox" role="dialog" aria-modal="true" aria-label="Acorde ${esc(disp)}"><div class="row between"><h3>${esc(disp)}</h3><button class="btn ghost sm" data-x>Fechar</button></div>
    <p class="muted">Na cifra: <b>${esc(real)}</b>${capo ? ` · com capo na ${capo}ª, forma de <b>${esc(orig)}</b>` : ''}</p>
    <div class="alts">${vs.slice(0, 3).map((v, i) => `<div class="alt"><div class="an">${esc(disp)}</div><div class="aw">${i ? 'outra posição' : 'como tocar'} · ${P.DIFF_LABEL[v.d]}</div>${P.diagram(v.f, disp)}
      <button class="btn sm" data-play="${v.f.join(',')}">${I('play')} Ouvir</button></div>`).join('') || '<p class="muted">Não tenho desenho para este acorde. Veja as opções abaixo.</p>'}</div>
    ${cands.length ? `<h4>Pode trocar por</h4><div class="alts">${cands.map(x => card(x.n, x.c, x.why, true)).join('')}</div>` : ''}
    ${s.overrides[real + '@' + capo] ? '<button class="btn" data-reset>Voltar à escolha automática</button>' : ''}</div>`;
  logEv('look', s.id, { c: disp });
  openPop(html, e => {
    const pl = e.target.closest('[data-play]');
    if (pl) return strum(pl.dataset.play.split(',').map(v => v === '' ? null : +v));
    const u = e.target.closest('[data-use]');
    if (u) { s.overrides[real + '@' + capo] = u.dataset.use; logEv('swap', s.id, { from: real, to: u.dataset.use }); closePop(); redraw(); toast(`${real} → ${u.dataset.use} em toda a música`); return; }
    if (e.target.closest('[data-reset]')) { delete s.overrides[real + '@' + capo]; closePop(); redraw(); return; }
    if (e.target.closest('[data-x]') || e.target === pop) closePop();
  });
}

/* ================= Importar / editar ================= */
function bmCode() {
  const appUrl = location.href.split('#')[0].split('?')[0];
  return `javascript:(async()=>{const A=${JSON.stringify(appUrl)};const w=window.open('about:blank','pzq','width=460,height=340');let t=document.getElementById('pzq');if(!t){t=document.createElement('div');t.id='pzq';t.style.cssText='position:fixed;z-index:2147483647;left:0;right:0;margin:0 auto;width:max-content;bottom:24px;background:#1b1410;color:#fff;font:600 15px system-ui,sans-serif;padding:13px 20px;border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,.45);border:1px solid #ff8a4c;max-width:90vw';document.body.appendChild(t)}t.textContent='Importando para o Palco Cifras…';if(!window.__pzL){window.__pzL=1;addEventListener('message',e=>{if(e.data&&e.data.pz){const x=document.getElementById('pzq');if(x){x.textContent=e.data.pz;clearTimeout(window.__pzT);window.__pzT=setTimeout(()=>x.remove(),3000)}}})}let h='';try{const r=await (await fetch(location.href,{credentials:'include'})).text();const m=r.match(/<pre[\\s\\S]*?<\\/pre>/gi);if(m)h=m.sort((a,b)=>b.length-a.length)[0]}catch(e){}if(!h){const ps=[...document.querySelectorAll('pre')];if(!ps.length){if(w)w.close();t.textContent='Abra a página de uma música primeiro';setTimeout(()=>t.remove(),2500);return}h=ps.sort((a,b)=>b.textContent.length-a.textContent.length)[0].outerHTML}let ar='',bc=[];document.querySelectorAll('script[type="application/ld+json"]').forEach(s=>{try{const j=JSON.parse(s.textContent);if(j.byArtist&&j.byArtist.name)ar=j.byArtist.name;if(j.itemListElement)bc=j.itemListElement.map(i=>i.name||(i.item&&i.item.name)||'')}catch(e){}});const d=encodeURIComponent(JSON.stringify({v:4,ar,bc,url:location.href,h:'<title>'+document.title.replace(/</g,'')+'</title>'+h}));if(w)w.location.href=A+'#quick:'+d;else location.href=A+'#import:'+d})()`;
}
function viewImport(pre, edit) {
  const appUrl = location.href.split('#')[0].split('?')[0];
  const bm = bmCode();
  const s = edit || {};
  const v = pre || {};
  main.innerHTML = `<section class="wrap narrow">
    <div class="head"><div><a class="back" href="${edit ? '#song-' + edit.id : '#lib'}">${I('back')} Voltar</a><h1>${edit ? 'Editar cifra' : 'Nova cifra'}</h1></div></div>
    ${edit ? '' : `<div class="tabs" role="tablist"><button class="on" data-tab="paste">Colar</button><button data-tab="cc">Do Cifra Club</button><button data-tab="file">Arquivo</button></div>
    <div class="tabp" id="tab-cc" hidden>
      ${isNative() ? `<div class="browsecta"><div><h3>Navegar e importar</h3><p class="muted">Abra o Cifra Club ou outro site de cifras aqui dentro. Em cada música, toque em <b>Importar esta cifra</b> e continue navegando.</p></div><button class="btn pri big" id="openBrowser">${I('globe')} Abrir navegador de cifras</button></div>` : ''}
      ${isNative() || isMobileWeb() ? '' : `<div class="extcta"><h3>${I('globe')} Extensão para Chrome (computador)</h3>
        <p>Com ela aparece um botão flutuante <b>Importar esta cifra</b> em toda música do Cifra Club. Um clique e ela entra na biblioteca.</p>
        <ol><li><a href="palco-cifras-chrome.zip" download>Baixe a extensão</a> e descompacte o arquivo numa pasta.</li>
        <li>No Chrome, abra <code>chrome://extensions</code> e ligue o <b>Modo do desenvolvedor</b> (canto superior direito).</li>
        <li>Clique em <b>Carregar sem compactação</b> e escolha a pasta descompactada.</li></ol>
        <p class="muted">Abra o Palco Cifras neste navegador ao menos uma vez antes, para a cifra cair na sua biblioteca.</p></div>`}
      <h3>No navegador: botão "Salvar cifra"</h3>
      <p>Arraste este botão para a barra de favoritos. Depois é só navegar no Cifra Club e, em cada música, clicar em <b>Salvar cifra</b>: ela entra direto na sua biblioteca, aparece "✓ importada" na própria página e você continua navegando.</p>
      <p><a class="btn pri" id="bm" href="#" draggable="true">♪ Salvar cifra</a> <button class="btn" id="cpbm">Copiar código</button></p>
      <p class="muted">Se arrastar não funcionar: crie um favorito qualquer, edite e cole o código no lugar do endereço.</p>
      <h3>No Android: compartilhar</h3>
      <p>Instale o app (Ajustes › Instalar). No Cifra Club, selecione o texto da cifra, toque em <b>Compartilhar</b> e escolha <b>Palco Cifras</b>.</p>
      <h3>No iPhone: copiar e colar</h3>
      <p>Selecione a cifra, copie e cole na aba <b>Colar</b>. O app separa acordes e letra sozinho.</p>
      <p class="muted">Uma música por vez, para uso pessoal. As cifras ficam só no seu aparelho.</p></div>
    <div class="tabp" id="tab-file" hidden><p>Arquivos de texto (.txt), ChordPro (.cho, .pro, .chordpro) ou um backup do app (.json).</p>
      <input type="file" id="fileIn" accept=".txt,.cho,.pro,.chordpro,.crd,.json,text/plain,application/json" multiple class="in"></div>`}
    <form id="frm" class="tabp" autocomplete="off">
      ${edit ? '' : `<label>Link do Cifra Club <span class="muted">— cole o link de uma música e toque em Buscar${isNative() ? '' : ' (no app Android)'}</span>
        <span class="row"><input class="in grow" id="fL" type="url" inputmode="url" placeholder="https://www.cifraclub.com.br/artista/musica/"><button class="btn pri" type="button" id="fLgo">Buscar</button></span></label>`}
      <div class="grid2"><label>Música<input class="in" id="fT" required value="${esc(s.title || v.title || '')}"></label>
        <label>Artista<input class="in" id="fA" value="${esc(s.artist || v.artist || '')}"></label>
        <label>Tom original<input class="in" id="fK" placeholder="ex.: G, Am" value="${esc(s.key || v.key || '')}"></label>
        <label>Andamento (BPM)<input class="in" id="fB" type="number" min="30" max="240" value="${esc(s.bpm || v.bpm || 80)}"></label>
        <label>Estilo musical<input class="in" id="fG" list="styleList" placeholder="ex.: Rock, MPB, Sertanejo" value="${esc(s.genre || v.genre || '')}"></label></div>
      <datalist id="styleList">${[...new Set(D.songs.map(x => x.genre).filter(Boolean).concat(STYLES))].map(g => `<option value="${esc(g)}">`).join('')}</datalist>
      <label>Cifra <span class="muted">— acordes em cima da letra. Linhas com &gt; viram anotação; [Refrão] vira seção.</span>
        <textarea id="fX" class="in mono" rows="16" spellcheck="false" placeholder="Cole aqui a cifra copiada">${esc(s.text || v.text || '')}</textarea></label>
      ${edit ? '' : `<label class="tg"><input type="checkbox" id="fClean" ${S().cleanDefault ? 'checked' : ''}> Só a música: sem tablaturas, afinação e anotações (dá para mudar depois)</label>`}
      <p id="det" class="muted"></p>
      <div class="row end"><button class="btn pri big" type="submit">${edit ? 'Salvar alterações' : 'Salvar na biblioteca'}</button></div></form></section>`;
  const det = () => { const r = P.prepareImport($('#fX').value, {}); $('#det').textContent = $('#fX').value.trim() ? `${r.chordLines} linha${r.chordLines === 1 ? '' : 's'} de acordes reconhecida${r.chordLines === 1 ? '' : 's'}${r.meta.key ? ' · tom provável ' + r.meta.key : ''}` : ''; };
  $('#fX').oninput = () => { const v = $('#fX').value; if (!edit && P.CC_URL.test(v) && ccNative()) { $('#fL').value = v.trim(); $('#fX').value = ''; $('#fLgo').click(); } det(); }; det();
  const fillForm = r => { if (!$('#fT').value) $('#fT').value = r.title; if (!$('#fA').value) $('#fA').value = r.artist; if (r.key && !$('#fK').value) $('#fK').value = r.key; if (!$('#fG').value) $('#fG').value = styleFor(r.artist, r.genre); $('#fX').value = r.text; det(); };
  $('#fA').addEventListener('change', () => { if (!$('#fG').value) $('#fG').value = styleFor($('#fA').value, ''); });
  if (!edit) {
    $('#fLgo').onclick = async () => { const u = $('#fL').value.trim(); if (!P.CC_URL.test(u)) return toast('Cole um link do Cifra Club'); const b = $('#fLgo'); b.disabled = true; await importFromLink(u, fillForm); b.disabled = false; };
    if (v.link) { $('#fL').value = v.link; setTimeout(() => $('#fLgo').click(), 100); }
  }
  if (!edit) {
    $('#bm').href = bm; $('#bm').onclick = e => { e.preventDefault(); toast('Arraste o botão para a barra de favoritos'); };
    const ob = $('#openBrowser'); if (ob) ob.onclick = () => openCifraBrowser();
    $('#cpbm').onclick = () => navigator.clipboard.writeText(bm).then(() => toast('Código copiado'), () => toast('Não consegui copiar'));
    $('.tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; $$('.tabs button').forEach(x => x.classList.toggle('on', x === b));
      $('#tab-cc').hidden = b.dataset.tab !== 'cc'; $('#tab-file').hidden = b.dataset.tab !== 'file'; $('#frm').hidden = b.dataset.tab !== 'paste'; };
    $('#fileIn').onchange = async e => {
      let n = 0;
      for (const f of e.target.files) {
        const txt = await f.text();
        if (/\.json$/i.test(f.name)) { n += importBackup(txt); continue; }
        const r = P.prepareImport(txt, { title: f.name.replace(/\.[^.]+$/, '') });
        D.songs.push(newSong({ title: r.meta.title, artist: r.meta.artist || '', key: r.meta.key || '', bpm: r.meta.bpm || 80, text: r.text })); n++;
      }
      save(); toast(`${n} música${n === 1 ? '' : 's'} importada${n === 1 ? '' : 's'}`); location.hash = 'lib';
    };
  }
  $('#frm').onsubmit = e => {
    e.preventDefault();
    const meta = { title: $('#fT').value.trim(), artist: $('#fA').value.trim(), key: $('#fK').value.trim(), bpm: +$('#fB').value || 80 };
    const r = P.prepareImport($('#fX').value, meta);
    if (!r.text.trim()) return toast('Cole a cifra antes de salvar');
    const genre = $('#fG').value.trim();
    if (edit) { Object.assign(edit, { title: r.meta.title || 'Sem título', artist: r.meta.artist, key: r.meta.key, bpm: r.meta.bpm, text: r.text, genre }); save(); location.hash = 'song-' + edit.id; }
    else { const ns = newSong({ title: r.meta.title || 'Sem título', artist: r.meta.artist || '', key: r.meta.key || '', bpm: r.meta.bpm || 80, text: r.text, genre: styleFor(r.meta.artist, genre), clean: !!($('#fClean') && $('#fClean').checked) });
      S().cleanDefault = ns.clean;
      D.songs.push(ns); save(); toast('Cifra salva'); location.hash = 'song-' + ns.id; }
  };
}
const ccNative = () => !!(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp && isNative());
async function fetchCifraClub(url) {
  url = url.trim(); if (!/^https?:/i.test(url)) url = 'https://' + url;
  const K = PzKeys();
  if (K && K.fetchCifra) {
    const res = await K.fetchCifra({ url });
    let d = null; try { d = JSON.parse(JSON.parse(res.raw)); } catch (e) {}
    const r = d && d.h ? P.parseCifraClub(d.h) : null;
    if (!r || !r.text.trim()) throw new Error('Não achei a cifra nessa página');
    if (d.ar) r.artist = d.ar;
    r.genre = genreFrom(d.bc, r.artist, r.title);
    return r;
  }
  const res = await window.Capacitor.Plugins.CapacitorHttp.get({ url, headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36', Accept: 'text/html' }, responseType: 'text' });
  if (!res || res.status >= 400) throw new Error('A página não abriu (' + (res && res.status) + ')');
  const r = P.parseCifraClub(typeof res.data === 'string' ? res.data : '');
  if (!r || !r.text.trim()) throw new Error('Não achei a cifra nessa página');
  return r;
}
async function importFromLink(url, fill) {
  if (!ccNative()) { toast('Buscar pelo link funciona no app Android. No navegador, use o botão "Salvar cifra" (aba Do Cifra Club).'); return false; }
  toast('Buscando a cifra…');
  try { const r = await fetchCifraClub(url); fill(r); toast('Cifra encontrada. Confira e salve.'); return true; }
  catch (e) { toast((e && e.message) || 'Não consegui buscar essa cifra'); return false; }
}
function importBackup(txt) {
  try {
    const d = JSON.parse(txt); let n = 0;
    (d.songs || []).forEach(s => { if (!s || !s.text) return; const ex = songById(s.id); if (ex) Object.assign(ex, s); else D.songs.push(newSong(s)); n++; });
    (d.setlists || []).forEach(l => { if (!l || !l.id) return; const ex = D.setlists.find(x => x.id === l.id); if (ex) Object.assign(ex, l); else D.setlists.push(l); });
    return n;
  } catch (e) { toast('Arquivo de backup inválido'); return 0; }
}

/* ================= Repertórios ================= */
function viewSets() {
  main.innerHTML = `<section class="wrap"><div class="head"><h1>Repertórios</h1><button class="btn pri" id="newSet">+ Novo repertório</button></div>
    <div class="cards">${D.setlists.map(l => `<a class="card" href="#set-${l.id}"><span class="ct">${esc(l.name)}</span><span class="ca">${l.items.length} música${l.items.length === 1 ? '' : 's'}</span></a>`).join('')
    || '<div class="empty">' + I('sets') + '<p>Monte a sequência do ensaio ou do show e toque tudo no modo palco, passando de uma música para a outra pelo pedal ou pelo fone.</p></div>'}</div></section>`;
  $('#newSet').onclick = async () => { const n = await modal({ title: 'Nome do repertório', input: 'Ensaio ' + new Date().toLocaleDateString('pt-BR'), ok: 'Criar' });
    if (n) { const l = { id: uid(), name: n, items: [] }; D.setlists.push(l); save(); location.hash = 'set-' + l.id; } };
}
function viewSet(id) {
  const l = D.setlists.find(x => x.id === id); if (!l) return viewSets();
  const draw = () => {
    l.items = l.items.filter(songById);
    main.innerHTML = `<section class="wrap narrow"><div class="head"><div><a class="back" href="#sets">${I('back')} Repertórios</a><h1>${esc(l.name)}</h1></div>
      <button class="btn pri big" id="play" ${l.items.length ? '' : 'disabled'}>${I('play')} Tocar repertório</button></div>
      ${l.items.length ? `<p class="muted">Duração estimada pelo andamento de cada música: <b>${fmtMin(l.items.reduce((a, id) => a + songSecs(songById(id)), 0))}</b></p>` : ''}
      <ol class="setl">${l.items.map((sid, i) => { const s = songById(sid); return `<li><span class="sn">${i + 1}</span><a href="#song-${s.id}" class="grow"><b>${esc(s.title)}</b><small>${esc(s.artist)}${s.key ? ' · ' + esc(realKey(s)) : ''}${s.capo ? ' · capo ' + s.capo : ''} · ~${fmtMin(songSecs(s))}</small></a>
        <button class="btn sq" data-up="${i}" aria-label="Subir">↑</button><button class="btn sq" data-dn="${i}" aria-label="Descer">↓</button><button class="btn sq" data-rm="${i}" aria-label="Remover">×</button></li>`; }).join('')}</ol>
      <div class="row wrapr"><select id="addS" class="in grow" aria-label="Adicionar música"><option value="">+ Adicionar música…</option>${D.songs.filter(s => !l.items.includes(s.id)).map(s => `<option value="${s.id}">${esc(s.title)}${s.artist ? ' — ' + esc(s.artist) : ''}</option>`).join('')}</select></div>
      <div class="row wrapr foot"><button class="btn" id="ren">Renomear</button><button class="btn danger" id="delS">Excluir repertório</button></div></section>`;
    $('#addS').onchange = e => { if (e.target.value) { l.items.push(e.target.value); save(); draw(); } };
    $('.setl').onclick = e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.up) { const i = +b.dataset.up; if (i > 0) [l.items[i - 1], l.items[i]] = [l.items[i], l.items[i - 1]]; }
      if (b.dataset.dn) { const i = +b.dataset.dn; if (i < l.items.length - 1) [l.items[i + 1], l.items[i]] = [l.items[i], l.items[i + 1]]; }
      if (b.dataset.rm) l.items.splice(+b.dataset.rm, 1);
      save(); draw(); };
    $('#play').onclick = () => openStage(l.items.slice(), 0);
    $('#ren').onclick = async () => { const n = await modal({ title: 'Renomear', input: l.name, ok: 'Salvar' }); if (n) { l.name = n; save(); draw(); } };
    $('#delS').onclick = async () => { if (await modal({ title: 'Excluir repertório?', body: 'As músicas continuam na biblioteca.', ok: 'Excluir', danger: true })) { D.setlists = D.setlists.filter(x => x !== l); save(); location.hash = 'sets'; } };
  };
  draw();
}
async function addToSet(s) {
  if (!D.setlists.length) { const n = await modal({ title: 'Criar repertório', input: 'Meu repertório', ok: 'Criar e adicionar' }); if (!n) return; D.setlists.push({ id: uid(), name: n, items: [s.id] }); save(); return toast('Adicionada a ' + n); }
  const m = $('#modal');
  m.innerHTML = `<div class="mbox"><h3>Adicionar a qual repertório?</h3>${D.setlists.map(l => `<button class="btn wide" data-l="${l.id}">${esc(l.name)}</button>`).join('')}<div class="row end"><button class="btn" data-l="">Cancelar</button></div></div>`;
  m.hidden = false;
  m.onclick = e => { const b = e.target.closest('[data-l]'); if (!b && e.target !== m) return; m.hidden = true;
    const l = b && D.setlists.find(x => x.id === b.dataset.l); if (l && !l.items.includes(s.id)) { l.items.push(s.id); save(); toast('Adicionada a ' + l.name); } };
}

/* ================= MODO PALCO ================= */
const ST = { open: false, queue: [], i: 0, on: false, pos: 0, last: 0, raf: 0, adj: 1, endArmed: false, hudT: 0, wake: null, metro: false, smoothUntil: 0 };
function openStage(queue, i) {
  ST.queue = queue; ST.i = i; ST.open = true; ST.on = false; ST.adj = 1; ST.metro = false;
  $$('#stHud [data-s=metro]').forEach(b => b.classList.remove('on'));
  ovOpen('stage', () => closeStage(true));
  const st = $('#stage'); st.hidden = false; document.body.classList.add('staged');
  try { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => ST.wake = w).catch(() => {}); } catch (e) {}
  if (S().media) mediaStart();
  nativeCapture(true);
  if (S().head !== 'off' || S().gaze) visionStart();
  loadStageSong();
  showHud();
}
function closeStage(fromHistory) {
  if (!ST.open) return;
  if (!fromHistory && ovDismiss('stage')) return;
  ST.open = false; ST.metro = false; stopScroll(); metroStop(); playEnd();
  $('#stage').hidden = true; document.body.classList.remove('staged');
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
  try { ST.wake && ST.wake.release(); } catch (e) {}
  mediaStop(); visionStop(); nativeCapture(false);
  if (cur) viewSong(cur);
}
function loadStageSong() {
  const s = songById(ST.queue[ST.i]); if (!s) return closeStage();
  cur = s; ST.endArmed = false; playStart(s);
  const sh = $('#stSheet');
  sh.style.fontSize = Math.round(S().font * 1.25) + 'px';
  sh.style.fontSize = '';
  sh.innerHTML = `<div class="sthead"><b>${esc(s.title)}</b> <span>${esc(s.artist)}</span>${s.capo ? ` <span class="pill">Capo ${s.capo}ª</span>` : ''}${ST.queue.length > 1 ? ` <span class="pill ghost">${ST.i + 1}/${ST.queue.length}</span>` : ''}</div>` + P.renderSheet(s.text, s) + '<div class="stend">fim</div>';
  fitSheet(sh, Math.round(S().font * 1.25));
  sh.scrollTop = 0; ST.pos = 0;
  $('#stTitle').textContent = s.title;
  updHud();
  if ('mediaSession' in navigator) try { navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.artist || 'Palco Cifras', album: 'Modo palco' }); } catch (e) {}
}
function speedPx() {
  const s = cur, sh = $('#stSheet');
  const lh = parseFloat(getComputedStyle(sh).fontSize) * 1.5;
  const secLine = (s.bpl || 8) * 60 / (s.bpm || 80);
  return (2 * lh / secLine) * ST.adj;
}
function step(ts) {
  if (!ST.on) return;
  const el = $('#stSheet');
  const dt = ST.last ? Math.min(0.1, (ts - ST.last) / 1000) : 0; ST.last = ts;
  const go = !(S().gaze && V.ready) || V.down;
  if (ts < ST.smoothUntil) { if (go) ST.pos += speedPx() * dt; }
  else {
    if (Math.abs(el.scrollTop - ST.pos) > 6) ST.pos = el.scrollTop;
    if (go) { ST.pos += speedPx() * dt; el.scrollTop = ST.pos; }
  }
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) { stopScroll(); if (ST.i < ST.queue.length - 1) toast('Fim. Próxima: ' + (songById(ST.queue[ST.i + 1]) || {}).title); }
  ST.raf = requestAnimationFrame(step);
}
function startScroll() { ST.on = true; ST.last = 0; ST.pos = $('#stSheet').scrollTop; cancelAnimationFrame(ST.raf); ST.raf = requestAnimationFrame(step); updHud(); }
function stopScroll() { ST.on = false; cancelAnimationFrame(ST.raf); updHud(); }
function page(dir) {
  const el = $('#stSheet');
  const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
  if (dir > 0 && atEnd) {
    if (ST.i < ST.queue.length - 1) { if (ST.endArmed) return act('nextSong'); ST.endArmed = true; return toast('Fim da música. Avance de novo para a próxima.'); }
    return toast('Fim da música');
  }
  if (dir < 0 && el.scrollTop <= 2 && ST.i > 0) return act('prevSong');
  const target = Math.max(0, el.scrollTop + dir * el.clientHeight * 0.5);
  el.scrollTo({ top: target, behavior: 'smooth' }); ST.pos = target; ST.smoothUntil = performance.now() + 650;
  if (dir > 0) { const m = $('#stMark'); m.classList.remove('on'); void m.offsetWidth; m.classList.add('on'); }
}
function act(a) {
  if (!ST.open) { if (cur && location.hash.startsWith('#song') && (a === 'toggle' || a === 'next')) openStage([cur.id], 0); return; }
  if (a === 'toggle') ST.on ? stopScroll() : startScroll();
  else if (a === 'next') page(1);
  else if (a === 'prev') page(-1);
  else if (a === 'nextSong') { if (ST.i < ST.queue.length - 1) { ST.i++; stopScroll(); loadStageSong(); } else toast('Última música'); }
  else if (a === 'prevSong') { if (ST.i > 0) { ST.i--; stopScroll(); loadStageSong(); } else toast('Primeira música'); }
  else if (a === 'faster') { ST.adj = Math.min(3, ST.adj * 1.1); updHud(); }
  else if (a === 'slower') { ST.adj = Math.max(0.3, ST.adj / 1.1); updHud(); }
  flash(ACTIONS[a]);
}
let flashT;
function flash(t) { const f = $('#stFlash'); f.textContent = t; f.classList.add('on'); clearTimeout(flashT); flashT = setTimeout(() => f.classList.remove('on'), 700); }
function updHud() {
  if (!cur) return;
  $('#stPlay').innerHTML = ST.on ? '❚❚ Pausar' : I('play') + ' Rolar';
  $('#stBpm').textContent = cur.bpm || 80;
  $('#stBpl').textContent = ((cur.bpl || 8) / 4) + (cur.bpl === 4 ? ' compasso' : ' compassos');
  $('#stAdj').textContent = Math.round(ST.adj * 100) + '%';
  $('#stPrevS').disabled = ST.i <= 0; $('#stNextS').disabled = ST.i >= ST.queue.length - 1;
}
function showHud() { const h = $('#stHud'); h.classList.add('on'); clearTimeout(ST.hudT); ST.hudT = setTimeout(() => { if (ST.on) h.classList.remove('on'); }, 4000); }
let tapTimes = [];
function bindStage() {
  $('#stX').onclick = () => closeStage();
  $('#stHud').onclick = e => {
    const b = e.target.closest('[data-s]'); if (!b) return; showHud();
    const k = b.dataset.s, s = cur;
    if (k === 'play') act('toggle');
    if (k === 'close') closeStage();
    if (k === 'up') act('prev'); if (k === 'down') act('next');
    if (k === 'ps') act('prevSong'); if (k === 'ns') act('nextSong');
    if (k === 'b+') s.bpm = Math.min(240, (s.bpm || 80) + 2); if (k === 'b-') s.bpm = Math.max(30, (s.bpm || 80) - 2);
    if (k === 'l+') s.bpl = Math.min(32, (s.bpl || 8) + 4); if (k === 'l-') s.bpl = Math.max(4, (s.bpl || 8) - 4);
    if (k === 'a+') act('faster'); if (k === 'a-') act('slower');
    if (k === 'tap') { const now = performance.now(); tapTimes = tapTimes.filter(t => now - t < 3000); tapTimes.push(now);
      if (tapTimes.length >= 3) { const iv = (tapTimes[tapTimes.length - 1] - tapTimes[0]) / (tapTimes.length - 1); s.bpm = Math.round(60000 / iv); } }
    if (k === 'metro') { ST.metro ? metroStop() : metroStart(s.bpm || 80, 4); ST.metro = !ST.metro; b.classList.toggle('on', ST.metro); }
    if (k === 'cal') gazeCalibrate();
    save(); updHud(); if (ST.metro) metroSet(s.bpm || 80);
  };
  const sh = $('#stSheet');
  sh.addEventListener('click', e => { if (e.target.closest('.ch')) return; const r = sh.getBoundingClientRect(); const y = e.clientY - r.top;
    if (y > r.height * 0.66) act('next'); else if (y < r.height * 0.2) act('prev'); else showHud(); });
  sh.addEventListener('touchstart', showHud, { passive: true });
}

/* ================= Teclado, pedal e botões Bluetooth ================= */
let LEARN = null;
const keyId = e => (e.code && e.code !== 'Unidentified') ? e.code : (e.key || '');
const KEY_LABEL = { Space: 'Espaço', Enter: 'Enter', PageDown: 'Page Down', PageUp: 'Page Up', ArrowDown: '↓', ArrowUp: '↑', ArrowLeft: '←', ArrowRight: '→',
  MediaPlayPause: 'Play/Pause (mídia)', MediaTrackNext: 'Próxima faixa (mídia)', MediaTrackPrevious: 'Faixa anterior (mídia)', BracketRight: ']', BracketLeft: '[',
  Equal: '+', Minus: '−', NumpadAdd: '+ (num)', NumpadSubtract: '− (num)', AudioVolumeUp: 'Volume +', AudioVolumeDown: 'Volume −' };
const keyLabel = k => KEY_LABEL[k] || k.replace(/^Key/, '').replace(/^Digit/, '');
function learnKey(id) {
  if (id === 'Escape') { LEARN = null; $('#learn').hidden = true; nativeCapture(ST.open); return; }
  Object.keys(S().keys).forEach(a => S().keys[a] = S().keys[a].filter(k => k !== id));
  S().keys[LEARN].push(id); save(); LEARN = null; $('#learn').hidden = true; nativeCapture(ST.open);
  toast('Botão "' + keyLabel(id) + '" gravado'); if (location.hash === '#config') viewConfig();
}
function keyAct(id, alt) {
  const a = Object.keys(S().keys).find(k => S().keys[k].includes(id) || (alt && S().keys[k].includes(alt)));
  if (a && RC.open) { if (a === 'toggle') { RC.rec ? recStop() : recStart(); } else if (a === 'next' || a === 'prev') recStep(a === 'next' ? 1 : -1); else if (a === 'faster' || a === 'slower') { RC.adj = Math.max(0.3, Math.min(3, (RC.adj || 1) * (a === 'faster' ? 1.1 : 1 / 1.1))); recUpd(); } return true; }
  if (a && (ST.open || location.hash.startsWith('#song'))) { act(a); return true; }
  return false;
}
document.addEventListener('keydown', e => {
  if (LEARN) { e.preventDefault(); return learnKey(keyId(e)); }
  if (e.target.closest('input,textarea,select') || !$('#modal').hidden) return;
  if (e.key === 'Escape') { if (!$('#pop').hidden) return closePop(); if (RC.open && !RC.rec) return closeRec(); if (ST.open) return closeStage(); }
  if (keyAct(keyId(e), e.key)) e.preventDefault();
});
/* App Android (APK): teclas de volume e botões de mídia chegam do código nativo */
const PzKeys = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.PzKeys;
function nativeCapture(on) { try { const k = PzKeys(); if (k) k.setCapture({ on: !!on }); } catch (e) {} }
window.addEventListener('pzkey', e => { const id = e.code || (e.detail && e.detail.code); if (!id) return; if (LEARN) return learnKey(id); keyAct(id); });

/* Fone Bluetooth: comandos de mídia chegam pela Media Session */
let silent = null;
function silentUrl() {
  const sr = 8000, n = sr * 12, b = new ArrayBuffer(44 + n), v = new DataView(b);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
function mediaStart() {
  try {
    if (!silent) { silent = new Audio(silentUrl()); silent.loop = true; silent.volume = 0.01; }
    silent.play().catch(() => {});
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession, map = S().mediaMap;
    const h = btn => () => { act(map[btn]); silent.play().catch(() => {}); ms.playbackState = 'playing'; };
    ms.setActionHandler('play', h('play')); ms.setActionHandler('pause', h('play'));
    try { ms.setActionHandler('nexttrack', h('next')); ms.setActionHandler('previoustrack', h('prev')); } catch (e) {}
    ms.playbackState = 'playing';
  } catch (e) {}
}
function mediaStop() {
  try { silent && silent.pause(); if ('mediaSession' in navigator) ['play', 'pause', 'nexttrack', 'previoustrack'].forEach(a => { try { navigator.mediaSession.setActionHandler(a, null); } catch (e) {} }); } catch (e) {}
}

/* ================= Câmera: gestos de cabeça e olhar ================= */
const V = { lm: null, stream: null, ready: false, down: false, raf: 0, last: 0, latch: false, nodBase: null, nodT: 0, nodUp: false, score: 0, cal: null, loading: false };
const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
async function visionStart() {
  if (V.loading || V.ready) return;
  V.loading = true; visStatus('Ligando câmera…');
  try {
    const video = $('#cam');
    V.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 480, height: 360 }, audio: false });
    video.srcObject = V.stream; await video.play();
    if (!V.lm) {
      visStatus('Carregando reconhecimento facial…');
      const vision = await import(MP + '/vision_bundle.mjs');
      const fs = await vision.FilesetResolver.forVisionTasks(MP + '/wasm');
      V.lm = await vision.FaceLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task', delegate: 'GPU' },
        outputFaceBlendshapes: true, runningMode: 'VIDEO', numFaces: 1 });
    }
    if (!ST.open) { visionStop(); return; }
    V.ready = true; V.loading = false; V.cal = S().gazeCal;
    $('#cam').classList.toggle('show', !!S().camPreview);
    visStatus(S().gaze && !V.cal ? 'Câmera ativa · calibre o olhar' : 'Câmera ativa');
    V.raf = requestAnimationFrame(visionLoop);
  } catch (e) {
    V.loading = false; visStatus('');
    toast(e && e.name === 'NotAllowedError' ? 'Sem permissão para a câmera' : 'Não consegui ligar a câmera neste aparelho');
  }
}
function visionStop() {
  cancelAnimationFrame(V.raf); V.ready = false; V.down = false;
  try { V.stream && V.stream.getTracks().forEach(t => t.stop()); } catch (e) {} V.stream = null;
  $('#cam').classList.remove('show'); visStatus(''); const w = $('#stVisWrap'); if (w) w.hidden = true;
}
function visStatus(t) { const el = $('#stVis'); if (el) { el.textContent = t; el.hidden = !t; } const w = $('#stVisWrap'); if (w) w.hidden = !t && !V.ready; }
const bs = (cats, n) => { const c = cats.find(x => x.categoryName === n); return c ? c.score : 0; };
function visionLoop(ts) {
  if (!V.ready) return;
  V.raf = requestAnimationFrame(visionLoop);
  if (ts - V.last < 66) return; V.last = ts;
  const video = $('#cam'); if (video.readyState < 2) return;
  let r; try { r = V.lm.detectForVideo(video, ts); } catch (e) { return; }
  const face = r.faceLandmarks && r.faceLandmarks[0];
  $('#stVisDot').classList.toggle('on', !!face);
  if (!face) { V.down = false; return; }
  const set = S();
  // inclinação lateral (roll) pelos cantos externos dos olhos
  const a = face[33], b = face[263];
  let roll = Math.atan2(b.y - a.y, b.x - a.x); if (set.headInvert) roll = -roll;
  if (set.head === 'tilt' || set.head === 'both') {
    if (!V.latch && Math.abs(roll) > 0.3) { V.latch = true; act(roll > 0 ? 'next' : 'prev'); }
    else if (V.latch && Math.abs(roll) < 0.12) V.latch = false;
  }
  // aceno: nariz desce em relação ao rosto e volta
  const eyeY = (a.y + b.y) / 2, ratio = (face[1].y - eyeY) / Math.max(0.01, face[152].y - eyeY);
  if (V.nodBase == null) V.nodBase = ratio;
  if (set.head === 'nod' || set.head === 'both') {
    if (!V.nodUp && ratio > V.nodBase + 0.07) { V.nodUp = true; V.nodT = ts; }
    else if (V.nodUp && ratio < V.nodBase + 0.025) { if (ts - V.nodT < 900) act('next'); V.nodUp = false; }
    else if (V.nodUp && ts - V.nodT > 1500) V.nodUp = false;
  }
  if (!V.nodUp) V.nodBase = V.nodBase * 0.97 + ratio * 0.03;
  // olhar para baixo
  const cats = r.faceBlendshapes && r.faceBlendshapes[0] ? r.faceBlendshapes[0].categories : [];
  const g = (bs(cats, 'eyeLookDownLeft') + bs(cats, 'eyeLookDownRight')) / 2 - (bs(cats, 'eyeLookUpLeft') + bs(cats, 'eyeLookUpRight')) / 2 + (ratio - 0.5) * 0.8;
  V.score = V.score * 0.75 + g * 0.25;
  if (V.calCollect) V.calCollect.push(V.score);
  const thr = V.cal ? V.cal.top + (V.cal.bottom - V.cal.top) * 0.55 : 0.32;
  V.down = V.score > thr;
  $('#stGaze').classList.toggle('on', set.gaze && V.down);
}
async function gazeCalibrate() {
  if (!S().gaze) { toast('Ative "Rolagem pelo olhar" em Ajustes'); return; }
  if (!V.ready) { await visionStart(); if (!V.ready) return; }
  const box = $('#stCal'); const wait = ms => new Promise(r => setTimeout(r, ms));
  const take = async (msg, cls) => { box.className = 'stcal on ' + cls; box.textContent = msg; await wait(900); V.calCollect = []; await wait(2200); const v = V.calCollect.slice(); V.calCollect = null; v.sort((x, y) => x - y); return v[Math.floor(v.length / 2)] || 0; };
  const top = await take('Olhe para o TOPO da tela', 'top');
  const bottom = await take('Agora olhe para o FIM da tela', 'bot');
  box.className = 'stcal';
  if (bottom - top < 0.05) return toast('Não deu para diferenciar. Aproxime o aparelho e tente com mais luz.');
  V.cal = S().gazeCal = { top, bottom }; save(); toast('Olhar calibrado');
}

/* ================= Ferramentas ================= */
const M = { timer: 0, next: 0, beat: 0, bpm: 90, beats: 4 };
function metroStart(bpm, beats) {
  metroStop(); M.bpm = bpm; M.beats = beats; const ctx = ac(); M.next = ctx.currentTime + 0.06; M.beat = 0;
  M.timer = setInterval(() => {
    while (M.next < ctx.currentTime + 0.12) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = M.beat % M.beats === 0 ? 1600 : 1000;
      g.gain.setValueAtTime(0.3, M.next); g.gain.exponentialRampToValueAtTime(0.001, M.next + 0.05); o.connect(g).connect(ctx.destination); o.start(M.next); o.stop(M.next + 0.06);
      const b = M.beat % M.beats, delay = Math.max(0, (M.next - ctx.currentTime) * 1000);
      setTimeout(() => $$('.beat').forEach((d, i) => d.classList.toggle('on', i === b)), delay);
      M.next += 60 / M.bpm; M.beat++;
    }
  }, 25);
}
const metroSet = bpm => { M.bpm = bpm; };
function metroStop() { clearInterval(M.timer); M.timer = 0; $$('.beat').forEach(d => d.classList.remove('on')); }

/* ================= Afinador guiado =================
   Detecção por NSDF (método McLeod), procurando só perto da corda escolhida: mais estável,
   sem pular de oitava. Ponteiro suavizado; desliga o microfone sozinho ao terminar. */
const TUNINGS = [
  { id: 'std', name: 'Padrão', notes: [40, 45, 50, 55, 59, 64], tip: 'A afinação de quase todas as cifras.' },
  { id: 'half', name: 'Meio tom abaixo', notes: [39, 44, 49, 54, 58, 63], names: ['Eb', 'Ab', 'Db', 'Gb', 'Bb', 'Eb'], tip: 'Cordas mais soltas: mais fácil de apertar e a voz fica meio tom mais grave.' },
  { id: 'dropd', name: 'Drop D', notes: [38, 45, 50, 55, 59, 64], tip: 'Só a 6ª corda desce um tom: graves mais cheios.' },
  { id: 'whole', name: 'Um tom abaixo', notes: [38, 43, 48, 53, 57, 62], names: ['D', 'G', 'C', 'F', 'A', 'D'], tip: 'Bem mais macio de tocar; ótimo para voz grave.' }
];
const STR_NAME = ['6ª corda (a mais grossa)', '5ª corda', '4ª corda', '3ª corda', '2ª corda', '1ª corda (a mais fina)'];
const TU = { stream: null, raf: 0, an: null, buf: null, step: 0, done: [], tun: null, mode: 'guided', hist: [], cents: 0, shown: 0, okSince: 0, lastSound: 0, phase: 'idle', advT: 0 };
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
const noteLbl = m => P.nm(m) + (Math.floor(m / 12) - 1);
const tnName = (tn, i) => (tn.names ? tn.names[i] : P.nm(tn.notes[i]));
const tnLbl = (tn, i) => tnName(tn, i) + (Math.floor(tn.notes[i] / 12) - 1);
function tuning() { return TUNINGS.find(t => t.id === (S().tuning || 'std')) || TUNINGS[0]; }
function nsdfPitch(buf, sr, fMin, fMax) {
  const n = buf.length; let rms = 0; for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / n); if (rms < 0.0025) return { f: -1, rms };
  const tMin = Math.max(2, Math.floor(sr / fMax)), tMax = Math.min(Math.floor(n / 2), Math.ceil(sr / fMin));
  const W = n - tMax, nsdf = new Float32Array(tMax + 2);
  for (let t = tMin - 1; t <= tMax + 1; t++) {
    let ac2 = 0, m = 0;
    for (let j = 0; j < W; j++) { const x = buf[j], y = buf[j + t]; ac2 += x * y; m += x * x + y * y; }
    nsdf[t] = m ? 2 * ac2 / m : 0;
  }
  let best = 0; for (let t = tMin; t <= tMax; t++) if (nsdf[t] > best) best = nsdf[t];
  if (best < 0.6) return { f: -1, rms };
  // primeiro pico acima de 90% do maior (evita pegar a oitava de baixo)
  let tp = -1;
  for (let t = tMin; t <= tMax; t++) if (nsdf[t] >= 0.9 * best && nsdf[t] >= nsdf[t - 1] && nsdf[t] >= nsdf[t + 1]) { tp = t; break; }
  if (tp < 0) return { f: -1, rms };
  const x1 = nsdf[tp - 1], x2 = nsdf[tp], x3 = nsdf[tp + 1], d = x1 - 2 * x2 + x3;
  const shift = d ? 0.5 * (x1 - x3) / d : 0;
  return { f: sr / (tp + shift), rms, clarity: best };
}
function tunerTarget() { const t = TU.tun || tuning(); return t.notes[TU.step]; }
function tunerStart(mode) {
  TU.mode = mode || 'guided'; TU.tun = tuning();
  if (TU.mode === 'guided' && !TU.done.length) TU.step = 0;
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(st => {
    TU.stream = st; const ctx = ac(), src = ctx.createMediaStreamSource(st);
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 55;
    const an = ctx.createAnalyser(); an.fftSize = 4096; src.connect(hp); hp.connect(an);
    TU.an = an; TU.buf = new Float32Array(an.fftSize); TU.hist = []; TU.cents = 0; TU.shown = 0; TU.okSince = 0; TU.lastSound = performance.now(); TU.phase = 'run';
    tunerPaint(); tunerLoop();
  }).catch(() => toast('Sem acesso ao microfone'));
}
function tunerLoop() {
  TU.raf = requestAnimationFrame(tunerLoop);
  const ctx = ac(), now = performance.now();
  TU.an.getFloatTimeDomainData(TU.buf);
  let fMin = 60, fMax = 1000, tgt = null;
  if (TU.mode === 'guided') { tgt = tunerTarget(); fMin = midiHz(tgt - 14); fMax = midiHz(tgt + 6); }
  const r = nsdfPitch(TU.buf, ctx.sampleRate, fMin, fMax);
  // sem som por 90 s: desliga sozinho
  if (r.f > 0) TU.lastSound = now; else if (now - TU.lastSound > 90000) { tunerStop(); toast('Afinador desligado por falta de som'); return; }
  if (r.f > 0) {
    const midi = 69 + 12 * Math.log2(r.f / 440);
    TU.hist.push(midi); if (TU.hist.length > 7) TU.hist.shift();
    const med = TU.hist.slice().sort((x, y) => x - y)[TU.hist.length >> 1];
    TU.midi = med;
    const ref = tgt != null ? tgt : Math.round(med);
    TU.cents = (med - ref) * 100; TU.ref = ref; TU.seen = now;
    // conta leituras boas (não exige tempo contínuo: cordas agudas somem rápido)
    if (TU.hist.length >= 3) { const a = Math.abs(TU.cents); if (a <= 6) TU.okN = (TU.okN || 0) + 1; else if (a <= 15) TU.okN = Math.max(0, (TU.okN || 0) - 1); else TU.okN = 0; }
  } else if (now - (TU.seen || 0) > 1200) { TU.hist = []; TU.ref = null; }
  // ponteiro suave (interpolação a cada quadro)
  const target = TU.ref == null ? 0 : Math.max(-50, Math.min(50, TU.cents));
  TU.shown += (target - TU.shown) * 0.35;
  tunerDraw(now);
}
function tunerDraw(now) {
  const nd = $('#tNeedle'); if (!nd) return;
  const has = TU.ref != null, c = TU.cents, ac2 = Math.abs(c);
  nd.style.left = (50 + TU.shown) + '%';
  const hb = $('#tHold'); if (hb) hb.style.width = Math.min(100, (TU.okN || 0) / 14 * 100) + '%';
  const ok = has && ac2 <= 5, near = has && ac2 <= 12;
  nd.className = ok ? 'ok' : near ? 'near' : '';
  const box = $('#tuner'); box.classList.toggle('isok', ok);
  const msg = $('#tMsg'), cents = $('#tCents');
  if (!has) { msg.textContent = TU.mode === 'guided' ? 'Toque só a ' + STR_NAME[TU.step] + ', solta' : 'Toque uma corda'; msg.className = 'tmsg'; cents.textContent = ' '; $('#tHz').textContent = ' '; if (TU.mode !== 'guided') $('#tNote').textContent = '—'; TU.okSince = 0; return; }
  cents.textContent = (c > 0 ? '+' : '') + Math.round(c) + ' cents';
  $('#tHz').textContent = midiHz(TU.midi).toFixed(1) + ' Hz';
  if (TU.mode !== 'guided') $('#tNote').textContent = noteLbl(TU.ref);
  if (TU.mode === 'guided' && c > 150) { msg.textContent = '⚠ Alto demais! Afrouxe já para não quebrar a corda'; msg.className = 'tmsg danger'; TU.okSince = 0; return; }
  if (TU.mode === 'guided' && c < -600) { msg.textContent = 'Muito frouxa: aperte devagar, ¼ de volta por vez'; msg.className = 'tmsg'; TU.okSince = 0; return; }
  if (ok) {
    msg.textContent = '✓ Afinada! Segure…'; msg.className = 'tmsg good';
    if (TU.mode === 'guided' && (TU.okN || 0) >= 14 && !TU.advT) tunerStringDone();
  } else {
    TU.okSince = 0;
    msg.textContent = c < 0 ? (ac2 > 30 ? '↑ Aperte a tarraxa (som grave)' : '↑ Aperte só um pouquinho') : (ac2 > 30 ? '↓ Afrouxe a tarraxa (som agudo)' : '↓ Afrouxe só um pouquinho');
    msg.className = 'tmsg' + (near ? ' near' : '');
  }
}
function tunerChime() { try { const ctx = ac(), t = ctx.currentTime; [0, 0.09].forEach((d, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = i ? 1318 : 988; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.18, t + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.25); o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + 0.3); }); } catch (e) {} }
function tunerStringDone() {
  if (!TU.done.includes(TU.step)) TU.done.push(TU.step);
  tunerChime(); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
  TU.advT = setTimeout(() => {
    TU.advT = 0; TU.okSince = 0; TU.okN = 0; TU.hist = []; TU.ref = null;
    const next = [0, 1, 2, 3, 4, 5].find(i => !TU.done.includes(i));
    if (next == null) return tunerFinish();
    TU.step = next; tunerPaint();
  }, 900);
  tunerPaint();
}
function tunerFinish() {
  tunerStop(true); TU.phase = 'done'; S().tunedAt = Date.now(); save(); tunerPaint();
}
function tunerStop(keep) {
  cancelAnimationFrame(TU.raf); clearTimeout(TU.advT); TU.advT = 0;
  try { TU.stream && TU.stream.getTracks().forEach(t => t.stop()); } catch (e) {}
  TU.stream = null; TU.an = null;
  if (!keep) { TU.phase = 'idle'; }
  if ($('#tuner')) tunerPaint();
}
function tunerRef(i) { try { pluck((TU.tun || tuning()).notes[i], ac().currentTime + 0.02, 0.28); } catch (e) {} }
function tunerPaint() {
  const box = $('#tuner'); if (!box) return;
  const tn = TU.tun || tuning(), on = !!TU.stream;
  if (TU.phase === 'done' && !on) {
    box.innerHTML = `<div class="tdone"><b class="bignum">✓</b><h3>${TU.done.length >= 6 ? 'Violão afinado em ' + esc(tn.name) : TU.done.length + ' de 6 cordas afinadas'}</h3><p class="muted">${TU.done.length >= 6 ? 'Microfone desligado. Bom som!' : 'Microfone desligado. Toque em Conferir de novo para passar pelas cordas que ficaram.'}</p>
      <div class="row wrapr"><button class="btn pri" data-tu="again">Conferir de novo</button><button class="btn" data-tu="reset">Outra afinação</button></div></div>`;
    return;
  }
  if (!on) {
    box.innerHTML = `<p class="muted tintro">Escolha a afinação e toque em <b>Iniciar</b>. O afinador vai corda por corda, avisa se você está apertando demais e passa sozinho para a próxima.</p>
      <div class="tsel">${TUNINGS.map(t => `<button class="tchip${t.id === tn.id ? ' on' : ''}" data-tun="${t.id}"><b>${esc(t.name)}</b><span>${t.notes.map((m, i) => tnName(t, i)).join(' ')}</span></button>`).join('')}</div>
      <p class="muted sm">${esc(tn.tip)}</p>
      <div class="tsafe">${I('spark')} <span>Gire a tarraxa devagar, ¼ de volta por vez, tocando a corda enquanto gira. Se o som subir quando devia descer, gire para o outro lado.</span></div>
      <div class="row wrapr"><button class="btn pri big" data-tu="start">${I('play')} Iniciar afinação</button><button class="btn" data-tu="free">Modo livre</button></div>`;
    return;
  }
  const g = TU.mode === 'guided', tgt = g ? tn.notes[TU.step] : null;
  box.innerHTML = `${g ? `<div class="tstep">Passo ${TU.step + 1} de 6 · ${esc(tn.name)}</div>` : '<div class="tstep">Modo livre</div>'}
    <div class="tgt"><b id="tNote" class="bignum">${g ? tnLbl(tn, TU.step) : '—'}</b>${g ? `<span>${STR_NAME[TU.step]}</span>` : ''}</div>
    <div class="tscale"><span>♭</span><div class="meter fine"><i class="zone"></i><i id="tNeedle"></i></div><span>♯</span></div>
    <div class="trow"><span id="tCents" class="muted"> </span><span id="tHz" class="muted"> </span></div>
    <div id="tMsg" class="tmsg">Toque a corda</div>${g ? '<div class="thold"><i id="tHold"></i></div>' : ''}
    ${g ? `<div class="row tstrs">${tn.notes.map((m, i) => `<button class="tstr${i === TU.step ? ' cur' : ''}${TU.done.includes(i) ? ' done' : ''}" data-ts="${i}">${6 - i}ª ${tnName(tn, i)}${TU.done.includes(i) ? ' ✓' : ''}</button>`).join('')}</div>` : ''}
    <div class="row wrapr">${g ? `<button class="btn" data-tu="ref">${I('play')} Ouvir a nota</button><button class="btn" data-tu="skip">Próxima corda ›</button>` : ''}<button class="btn" data-tu="stop">Terminar</button></div>`;
}
function bindTuner() {
  const box = $('#tuner'); if (!box) return;
  box.onclick = e => {
    const ch = e.target.closest('[data-tun]'); if (ch) { S().tuning = ch.dataset.tun; save(); TU.tun = null; return tunerPaint(); }
    const st = e.target.closest('[data-ts]'); if (st) { clearTimeout(TU.advT); TU.advT = 0; TU.step = +st.dataset.ts; TU.done = TU.done.filter(i => i !== TU.step); TU.hist = []; TU.ref = null; TU.okSince = 0; TU.okN = 0; return tunerPaint(); }
    const b = e.target.closest('[data-tu]'); if (!b) return;
    const k = b.dataset.tu;
    if (k === 'start') { TU.done = []; TU.step = 0; tunerStart('guided'); }
    if (k === 'free') tunerStart('free');
    if (k === 'stop') { tunerStop(); }
    if (k === 'ref') tunerRef(TU.step);
    if (k === 'skip' && (TU.okN || 0) >= 3 && !TU.advT) return tunerStringDone();
    if (k === 'skip') { const next = [0, 1, 2, 3, 4, 5].find(i => i > TU.step && !TU.done.includes(i)); if (next == null) return tunerFinish(); TU.step = next; TU.hist = []; TU.ref = null; TU.okSince = 0; TU.okN = 0; tunerPaint(); }
    if (k === 'again') { if (TU.done.length >= 6) TU.done = []; TU.step = [0, 1, 2, 3, 4, 5].find(i => !TU.done.includes(i)) || 0; TU.phase = 'idle'; tunerStart('guided'); }
    if (k === 'reset') { TU.done = []; TU.phase = 'idle'; tunerPaint(); }
  };
  tunerPaint();
}
const REC = { mr: null, stream: null, list: [] };
function viewTools() {
  main.innerHTML = `<section class="wrap"><div class="head"><h1>Ferramentas</h1></div><div class="tools">
    <div class="tool" id="t-metro"><h2>${I('metro')} Metrônomo</h2><div class="metro"><b id="mBpm" class="bignum">${M.bpm}</b><span>BPM</span></div>
      <input type="range" id="mR" min="30" max="240" value="${M.bpm}" aria-label="BPM"><div class="beats">${'<i class="beat"></i>'.repeat(4)}</div>
      <div class="row wrapr"><select id="mB" class="in" aria-label="Tempos por compasso"><option value="2">2/4</option><option value="3">3/4</option><option value="4" selected>4/4</option><option value="6">6/8</option></select>
      <button class="btn" id="mTap">Bater o tempo</button><button class="btn pri" id="mGo">${M.timer ? 'Parar' : 'Iniciar'}</button></div></div>
    <div class="tool" id="t-tuner"><h2>${I('tuner')} Afinador guiado</h2><div id="tuner" class="tuner"></div></div>
    <div class="tool" id="t-dict"><h2>${I('book')} Dicionário de acordes</h2><input id="dIn" class="in" placeholder="Digite um acorde: F, Bm7, G#°, C7(9)…" aria-label="Acorde"><div id="dOut" class="alts"></div></div>
    <div class="tool" id="t-rec"><h2>${I('mic')} Gravar ensaio</h2><p class="muted">Grava pelo microfone para você ouvir como ficou.</p><button class="btn pri" id="rBtn">● Gravar</button><div id="rList" class="recs"></div></div>
  </div></section>`;
  const setB = v => { M.bpm = v; $('#mBpm').textContent = v; $('#mR').value = v; metroSet(v); };
  $('#mR').oninput = e => setB(+e.target.value);
  $('#mB').onchange = e => { M.beats = +e.target.value; $('.beats').innerHTML = '<i class="beat"></i>'.repeat(M.beats); if (M.timer) metroStart(M.bpm, M.beats); };
  $('#mGo').onclick = e => { if (M.timer) { metroStop(); e.target.textContent = 'Iniciar'; } else { metroStart(M.bpm, M.beats); e.target.textContent = 'Parar'; } };
  $('#mTap').onclick = () => { const now = performance.now(); tapTimes = tapTimes.filter(t => now - t < 3000); tapTimes.push(now);
    if (tapTimes.length >= 3) setB(Math.max(30, Math.min(240, Math.round(60000 / ((tapTimes[tapTimes.length - 1] - tapTimes[0]) / (tapTimes.length - 1)))))); };
  bindTuner();
  const dict = () => {
    const raw = $('#dIn').value.trim().replace(/^([a-g])/, c => c.toUpperCase());
    const p = raw && P.CHORD_RE.test(raw) ? P.parseChord(raw) : null;
    if (!p) { $('#dOut').innerHTML = raw ? '<p class="muted">Não reconheci esse acorde.</p>' : ''; return; }
    const vs = P.voicings(p.root, p.key, p.bass);
    const easy = P.simplify(p, 2, null), en = P.chordName(easy);
    $('#dOut').innerHTML = (vs.length ? vs.slice(0, 4).map((v, i) => `<div class="alt"><div class="an">${esc(P.chordName(p))}</div><div class="aw">${i ? 'outra posição' : 'principal'} · ${P.DIFF_LABEL[v.d]}</div>${P.diagram(v.f, raw)}<button class="btn sm" data-play="${v.f.join(',')}">${I('play')} Ouvir</button></div>`).join('') : '<p class="muted">Sem desenho para este acorde.</p>')
      + (en !== P.chordName(p) ? `<div class="alt hint"><div class="an">${esc(en)}</div><div class="aw">versão fácil</div>${(P.voicings(easy.root, easy.key, easy.bass)[0] || {}).f ? P.diagram(P.voicings(easy.root, easy.key, easy.bass)[0].f, en) : ''}<button class="btn sm" data-play="${(P.voicings(easy.root, easy.key, easy.bass)[0] || { f: [] }).f.join(',')}">${I('play')} Ouvir</button></div>` : '');
  };
  $('#dIn').oninput = dict;
  $('#dOut').onclick = e => { const b = e.target.closest('[data-play]'); if (b && b.dataset.play) strum(b.dataset.play.split(',').map(v => v === '' ? null : +v)); };
  const drawRec = () => $('#rList').innerHTML = REC.list.map((r, i) => `<div class="rec"><span>Ensaio ${i + 1} · ${r.time}</span><audio controls src="${r.url}"></audio><a class="btn sm" href="${r.url}" download="ensaio-${i + 1}.webm">Baixar</a></div>`).join('');
  drawRec();
  $('#rBtn').onclick = async e => {
    if (REC.mr) { REC.mr.stop(); return; }
    try {
      REC.stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const chunks = [];
      REC.mr = new MediaRecorder(REC.stream); REC.mr.ondataavailable = ev => chunks.push(ev.data);
      REC.mr.onstop = () => { REC.list.unshift({ url: URL.createObjectURL(new Blob(chunks, { type: REC.mr.mimeType })), time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) });
        REC.stream.getTracks().forEach(t => t.stop()); REC.mr = null; e.target.textContent = '● Gravar'; e.target.classList.remove('danger'); drawRec(); };
      REC.mr.start(); e.target.textContent = '■ Parar gravação'; e.target.classList.add('danger');
    } catch (err) { toast('Sem acesso ao microfone'); }
  };
}

/* ================= Ajustes ================= */
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
function viewConfig() {
  const s = S();
  const opt = (v, cur2, label) => `<option value="${v}"${v === cur2 ? ' selected' : ''}>${label}</option>`;
  const actOpts = c => Object.keys(ACTIONS).map(a => opt(a, c, ACTIONS[a])).join('');
  main.innerHTML = `<section class="wrap narrow"><div class="head"><h1>Ajustes</h1></div>
    ${accountCard()}
    <div class="cfg" id="c-keys"><h2>${I('key')} Pedal, teclado e controles Bluetooth</h2>
      <p class="muted">Toque em <b>+ Botão</b> e aperte o botão do seu pedal, teclado, passador de slides ou controle. Pedais de virar página já funcionam sem configurar.</p>
      ${Object.keys(ACTIONS).map(a => `<div class="krow"><span class="kn">${ACTIONS[a]}</span><span class="kk">${s.keys[a].map(k => `<span class="key">${esc(keyLabel(k))}<button data-rk="${a}|${esc(k)}" aria-label="Remover">×</button></span>`).join('')}</span><button class="btn sm" data-learn="${a}">+ Botão</button></div>`).join('')}
      <button class="btn ghost sm" id="kReset">Restaurar padrão</button></div>
    <div class="cfg" id="c-fone"><h2>${I('head')} Fone de ouvido Bluetooth</h2>
      <label class="tg"><input type="checkbox" id="cMedia" ${s.media ? 'checked' : ''}> Usar os botões do fone no modo palco</label>
      <div class="grid2"><label>1 toque (play/pause)<select class="in" data-mm="play">${actOpts(s.mediaMap.play)}</select></label>
      <label>2 toques (próxima faixa)<select class="in" data-mm="next">${actOpts(s.mediaMap.next)}</select></label>
      <label>3 toques (faixa anterior)<select class="in" data-mm="prev">${actOpts(s.mediaMap.prev)}</select></label></div>
      <p class="muted">Funciona com o botão multifunção do fone (o mesmo que pausa a música). Quantos toques cada fone reconhece depende do modelo. Se outro app de música tocar depois, ele assume os botões: volte ao modo palco para retomar.</p></div>
    <div class="cfg" id="c-cam"><h2>${I('cam')} Câmera (sem enviar imagem para lugar nenhum)</h2>
      <label>Gestos de cabeça<select class="in" id="cHead">${opt('off', s.head, 'Desligado')}${opt('tilt', s.head, 'Inclinar: direita avança, esquerda volta')}${opt('nod', s.head, 'Acenar com a cabeça avança')}${opt('both', s.head, 'Inclinar e acenar')}</select></label>
      <label class="tg"><input type="checkbox" id="cInv" ${s.headInvert ? 'checked' : ''}> Inverter esquerda e direita</label>
      <label class="tg"><input type="checkbox" id="cGaze" ${s.gaze ? 'checked' : ''}> Rolagem pelo olhar (experimental): rola enquanto você olha para a parte de baixo</label>
      <label class="tg"><input type="checkbox" id="cPrev" ${s.camPreview ? 'checked' : ''}> Mostrar miniatura da câmera</label>
      <p class="muted">Funciona melhor com o aparelho parado no pedestal, rosto iluminado e a menos de 1 metro. Calibre o olhar pelo botão 👁 no modo palco. Precisa de internet só na primeira vez, para baixar o reconhecimento facial.</p></div>
    <div class="cfg" id="c-look"><h2>${I('palette')} Aparência</h2><div class="grid2"><label>Tema<select class="in" id="cTheme">${opt('auto', s.theme, 'Igual ao aparelho')}${opt('dark', s.theme, 'Escuro')}${opt('light', s.theme, 'Claro')}</select></label>
      <label>Tamanho da letra<input class="in" type="number" id="cFont" min="12" max="34" value="${s.font}"></label></div></div>
    <div class="cfg" id="c-backup"><h2>${I('box')} Backup e limpeza</h2><p class="muted">${SY.user ? 'Suas cifras estão salvas na sua conta. O backup é uma cópia extra em arquivo.' : 'Suas cifras ficam só neste aparelho. Exporte para guardar ou passar para outro aparelho.'}</p>
      <div class="row wrapr"><button class="btn pri" id="bExp">Exportar backup</button><label class="btn">Importar backup<input type="file" id="bImp" accept=".json,application/json" hidden></label></div>
      <h3>Limpeza</h3>
      <div class="row wrapr"><button class="btn" id="bDup">${I('sets')} Remover cifras repetidas</button><button class="btn danger" id="bWipe">${I('trash')} Apagar toda a biblioteca</button></div></div>
    <div class="cfg" id="c-install"><h2>${I('phone')} Instalar o app</h2>
      ${installEvt ? '<button class="btn pri" id="inst">Instalar Palco Cifras</button>' : ''}
      <p><b>Android (Chrome):</b> menu ⋮ › <i>Instalar app</i> ou <i>Adicionar à tela inicial</i>.<br><b>iPhone (Safari):</b> botão Compartilhar › <i>Adicionar à Tela de Início</i>.<br><b>Computador (Chrome ou Edge):</b> ícone de instalar na barra de endereço.</p></div>
    <p class="muted center">Palco Cifras · versão ${isNative() ? 'Android ' : 'web '}__PZ_VERSION__</p></section>`;
  bindAccount();
  $$('[data-learn]').forEach(b => b.onclick = () => { LEARN = b.dataset.learn; nativeCapture(true); const l = $('#learn'); l.querySelector('b').textContent = ACTIONS[LEARN]; l.hidden = false; });
  $$('[data-rk]').forEach(b => b.onclick = () => { const [a, k] = b.dataset.rk.split('|'); s.keys[a] = s.keys[a].filter(x => x !== k); save(); viewConfig(); });
  $('#kReset').onclick = () => { s.keys = JSON.parse(JSON.stringify(DEF_KEYS)); save(); viewConfig(); };
  $('#cMedia').onchange = e => { s.media = e.target.checked; save(); };
  $$('[data-mm]').forEach(sl => sl.onchange = () => { s.mediaMap[sl.dataset.mm] = sl.value; save(); });
  $('#cHead').onchange = e => { s.head = e.target.value; save(); };
  $('#cInv').onchange = e => { s.headInvert = e.target.checked; save(); };
  $('#cGaze').onchange = e => { s.gaze = e.target.checked; save(); };
  $('#cPrev').onchange = e => { s.camPreview = e.target.checked; save(); };
  $('#cTheme').onchange = e => { s.theme = e.target.value; save(); applyTheme(); };
  $('#cFont').onchange = e => { s.font = Math.max(12, Math.min(34, +e.target.value || 18)); save(); };
  $('#bDup').onclick = async () => {
    const seen = new Map(), drop = [];
    sortSongs(D.songs.slice()).sort((x, y) => (y.fav ? 1 : 0) - (x.fav ? 1 : 0) || (y.used || y.added) - (x.used || x.added)).forEach(s => { const k = norm(s.title) + '|' + norm(s.artist); if (seen.has(k)) drop.push(s); else seen.set(k, s); });
    if (!drop.length) return toast('Nenhuma cifra repetida');
    if (!await modal({ title: `Remover ${drop.length} repetida${drop.length === 1 ? '' : 's'}?`, body: 'Fica uma cópia de cada música (a favorita ou a mais usada): ' + drop.slice(0, 6).map(s => esc(s.title)).join(', ') + (drop.length > 6 ? '…' : ''), ok: 'Remover', danger: true })) return;
    removeSongs(drop.map(s => s.id)); toast(drop.length + ' repetida' + (drop.length === 1 ? ' removida' : 's removidas'));
  };
  $('#bWipe').onclick = async () => {
    if (!D.songs.length) return toast('A biblioteca já está vazia');
    if (!await modal({ title: `Apagar todas as ${D.songs.length} cifras?`, body: 'A biblioteca e os repertórios ficam vazios' + (SY.user ? ', também na sua conta e nos outros aparelhos' : '') + '. Isso não pode ser desfeito. Se quiser, exporte um backup antes.', ok: 'Continuar', danger: true })) return;
    const ok = await modal({ title: 'Tem certeza?', body: 'Digite APAGAR para confirmar.', input: '', ok: 'Apagar tudo', danger: true });
    if (!ok || ok.trim().toUpperCase() !== 'APAGAR') return toast('Nada foi apagado');
    removeSongs(D.songs.map(s => s.id)); D.setlists = []; save(); toast('Biblioteca apagada');
  };
  $('#bExp').onclick = () => download('palco-cifras-backup-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ app: 'pestana-zero', v: 1, songs: D.songs, setlists: D.setlists }, null, 1));
  $('#bImp').onchange = async e => { const f = e.target.files[0]; if (!f) return; const n = importBackup(await f.text()); save(); toast(n + ' música(s) importada(s)'); };
  const ib = $('#inst'); if (ib) ib.onclick = () => { installEvt.prompt(); installEvt = null; };
}

/* ================= Conta, sincronização e histórico ================= */
const SB_URL = 'https://miyfhlkfqfkmnuubgfch.supabase.co';
const SB_KEY = 'sb_publishable__rESYOlcCVXRVdwTygcsow_Lm6gDACU';
const SBJS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js';
const NATIVE_CB = 'br.com.pestanazero://login';
const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const SY = { sb: null, user: null, timer: 0, busy: false, state: 'off', loading: null };
if (!D.events) D.events = [];
if (!D.sync) D.sync = { hashes: {} };
function loadSb() {
  if (SY.sb) return Promise.resolve(SY.sb);
  if (SY.loading) return SY.loading;
  SY.loading = new Promise((res, rej) => {
    const go = () => { try { SY.sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }); res(SY.sb); } catch (e) { rej(e); } };
    if (window.supabase) return go();
    const s = document.createElement('script'); s.src = SBJS; s.onload = go; s.onerror = () => { SY.loading = null; rej(new Error('offline')); }; document.head.appendChild(s);
  });
  return SY.loading;
}
function syncState(st) {
  SY.state = st;
  const el = $('#syncPill'); if (!el) return;
  const map = { off: '', ok: '☁ Sincronizado', busy: '☁ Sincronizando…', err: '☁ Offline', wait: '☁ Alterações pendentes' };
  el.textContent = map[st] || ''; el.hidden = !map[st]; el.dataset.st = st;
}
let authBound = false;
async function initAuth(force) {
  // só carrega o login se a pessoa já entrou antes ou se está voltando do Google
  const back = /[?&](code|token_hash)=/.test(location.search) || /access_token=/.test(location.hash);
  if (!back && !D.sync.wasIn && !force) return;
  if (authBound && !back) return;
  try {
    const sb = await loadSb();
    if (authBound) return;
    authBound = true;
    sb.auth.onAuthStateChange((ev, session) => {
      const u = session && session.user;
      const changed = (u && u.id) !== (SY.user && SY.user.id);
      SY.user = u || null; D.sync.wasIn = !!u; save(true);
      if (changed && u) { syncNow(); if (location.hash === '#config') viewConfig(); }
      if (!u) syncState('off');
    });
    const { data } = await sb.auth.getSession();
    if (back) history.replaceState(null, '', location.pathname + (location.hash || '#config'));
    if (data && data.session) { SY.user = data.session.user; D.sync.wasIn = true; syncNow(); }
  } catch (e) { syncState('err'); }
}
function scheduleSync() { if (!SY.user) return; syncState('wait'); clearTimeout(SY.timer); SY.timer = setTimeout(syncNow, 2500); }
const recKey = (kind, id) => kind + ':' + id;
function localRecords() {
  const out = {};
  D.songs.forEach(s => out[recKey('song', s.id)] = { kind: 'song', id: s.id, data: s });
  D.setlists.forEach(l => out[recKey('setlist', l.id)] = { kind: 'setlist', id: l.id, data: l });
  const st = Object.assign({}, D.settings); delete st.gazeCal; delete st.camPreview;
  out[recKey('settings', 'me')] = { kind: 'settings', id: 'me', data: st };
  return out;
}
function hashOf(o) { const s = JSON.stringify(o); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); }
async function syncNow() {
  if (!SY.user || SY.busy) return;
  if (!navigator.onLine) return syncState('err');
  SY.busy = true; syncState('busy');
  try {
    const sb = await loadSb(), uid = SY.user.id, now = Date.now();
    const { data: remote, error } = await sb.from('pz_items').select('kind,id,data,deleted,upd');
    if (error) throw error;
    const H = D.sync.hashes || (D.sync.hashes = {});
    const local = localRecords();
    const rmap = {}; remote.forEach(r => rmap[recKey(r.kind, r.id)] = r);
    // 1) alterações locais ganham carimbo de hora
    Object.keys(local).forEach(k => { const h = hashOf(local[k].data); if (H[k] !== h) { local[k].upd = now; local[k].dirty = true; } else local[k].upd = (H[k + '#t'] || 0); });
    // 2) aplica o que veio da nuvem quando for mais novo
    remote.forEach(r => {
      const k = recKey(r.kind, r.id), l = local[k];
      const lupd = l ? (l.dirty ? l.upd : (H[k + '#t'] || 0)) : (H[k + '#t'] || 0);
      if (!r.deleted && r.kind === 'song' && !l && (D.deleted || []).includes(r.id)) return;
      // excluída neste aparelho depois da última sincronização: não baixa de novo (vira exclusão na etapa 3)
      if (!l && H[k] && !r.deleted && r.upd <= (H[k + '#t'] || 0)) return;
      // excluída em outro aparelho e nunca sincronizada aqui (ex.: músicas de exemplo): a exclusão vale
      const tomb = r.deleted && l && !H[k];
      if (r.upd <= lupd && l && !tomb) return;
      if (r.deleted) {
        if (r.kind === 'song') D.songs = D.songs.filter(s => s.id !== r.id);
        if (r.kind === 'setlist') D.setlists = D.setlists.filter(s => s.id !== r.id);
      } else if (r.kind === 'song') { const i = D.songs.findIndex(s => s.id === r.id); if (i >= 0) D.songs[i] = r.data; else D.songs.push(r.data); }
      else if (r.kind === 'setlist') { const i = D.setlists.findIndex(s => s.id === r.id); if (i >= 0) D.setlists[i] = r.data; else D.setlists.push(r.data); }
      else if (r.kind === 'settings') { const keep = { gazeCal: D.settings.gazeCal, camPreview: D.settings.camPreview }; D.settings = Object.assign({}, DEF_SET, r.data, keep); applyTheme(); }
      if (l) l.dirty = false;
      H[k + '#t'] = r.upd;
    });
    // 3) envia o que mudou aqui e as exclusões
    const up = [];
    Object.values(local).forEach(l => { const k = recKey(l.kind, l.id), r = rmap[k]; if (l.dirty && (!r || r.upd < l.upd)) up.push({ user_id: uid, kind: l.kind, id: l.id, data: l.data, deleted: false, upd: l.upd }); });
    const now2 = localRecords();
    Object.keys(H).filter(k => !k.includes('#') && !now2[k]).forEach(k => { const [kind, ...rest] = k.split(':'); const id = rest.join(':'); const r = rmap[k];
      if (!r || !r.deleted) up.push({ user_id: uid, kind, id, data: {}, deleted: true, upd: now }); });
    (D.deleted || []).forEach(id => { const k = recKey('song', id), r = rmap[k]; if (r && !r.deleted && !now2[k] && !up.some(u => u.kind === 'song' && u.id === id)) up.push({ user_id: uid, kind: 'song', id, data: {}, deleted: true, upd: now }); });
    for (let i = 0; i < up.length; i += 50) { const { error: e2 } = await sb.from('pz_items').upsert(up.slice(i, i + 50)); if (e2) throw e2; }
    // 4) histórico de prática
    const ev = D.events.filter(e => !e.p);
    if (ev.length) { const { error: e3 } = await sb.from('pz_events').upsert(ev.map(e => ({ user_id: uid, id: e.id, kind: e.k, song_id: e.s || null, value: e.v || {}, at: new Date(e.at).toISOString() }))); if (e3) throw e3; ev.forEach(e => e.p = 1); }
    if (!D.sync.evPulled) {
      const since = new Date(Date.now() - 400 * 864e5).toISOString();
      const { data: rev } = await sb.from('pz_events').select('id,kind,song_id,value,at').gte('at', since).limit(5000);
      const have = new Set(D.events.map(e => e.id));
      (rev || []).forEach(r => { if (!have.has(r.id)) D.events.push({ id: r.id, k: r.kind, s: r.song_id, v: r.value, at: Date.parse(r.at), p: 1 }); });
      D.sync.evPulled = true;
    }
    // 5) registra o estado sincronizado
    const fin = localRecords(), NH = {};
    Object.keys(fin).forEach(k => { NH[k] = hashOf(fin[k].data); NH[k + '#t'] = Math.max(H[k + '#t'] || 0, (up.find(u => recKey(u.kind, u.id) === k) || {}).upd || 0); });
    D.sync.hashes = NH; D.sync.last = Date.now();
    save(true); syncState('ok');
    const h = location.hash || '#lib', typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (/^#(lib|sets|insights)?$/.test(h) && !typing && !OV.length) route();
  } catch (e) { syncState('err'); }
  finally { SY.busy = false; }
}
/* APK: o navegador devolve o login para o app por br.com.pestanazero://login */
async function handleAuthUrl(url) {
  if (!url) return;
  try {
    const u = new URL(url.replace(/^br\.com\.pestanazero:\/\//, 'https://app/'));
    const q = new URLSearchParams(u.search), h = new URLSearchParams(u.hash.slice(1));
    const err = q.get('error_description') || h.get('error_description');
    if (err) return toast('Login não concluído: ' + err);
    const sb = await loadSb(); await initAuth(true);
    if (q.get('code')) { const { error } = await sb.auth.exchangeCodeForSession(q.get('code')); if (error) throw error; }
    else if (h.get('access_token')) { const { error } = await sb.auth.setSession({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token') }); if (error) throw error; }
    else return;
    toast('Conta conectada'); location.hash = 'config'; viewConfig();
  } catch (e) { toast('Não consegui concluir o login: ' + ((e && e.message) || '')); }
}
window.addEventListener('pzurl', e => { handleAuthUrl(e.url || (e.detail && e.detail.url)); try { const k = PzKeys(); if (k) k.getUrl(); } catch (x) {} });
window.addEventListener('online', () => syncNow());
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); });

async function loginGoogle() {
  try {
    const sb = await loadSb(); await initAuth(true);
    if (isNative()) {
      const { data, error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: NATIVE_CB, skipBrowserRedirect: true } });
      if (error) throw error;
      D.sync.wasIn = true; save(true); toast('Abrindo o login no navegador…');
      location.href = data.url; return;
    }
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } }); if (error) throw error; }
  catch (e) { toast(/provider is not enabled|Unsupported provider/i.test(e.message || '') ? 'O login Google ainda não foi ativado no servidor' : 'Não consegui abrir o login agora'); }
}
async function loginEmail() {
  const email = await modal({ title: 'Entrar com e-mail', body: 'Vamos mandar um link de acesso para o seu e-mail.', input: '', ok: 'Enviar link' });
  if (!email) return;
  try {
    const sb = await loadSb();
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: isNative() ? NATIVE_CB : location.origin + location.pathname } });
    await initAuth(true);
    if (error) throw error;
    D.sync.wasIn = true; save(true);
    const code = await modal({ title: 'Confira seu e-mail', body: 'Abra o e-mail enviado para ' + esc(email) + ' <b>neste mesmo aparelho</b> e toque no link: ' + (isNative() ? 'o celular volta para o app já conectado.' : 'o app abre já conectado.') + ' Confira também o spam. Se o e-mail trouxer um código, digite aqui.', input: '', ok: 'Entrar com código', cancel: 'Fechar' });
    if (!code) return;
    const { error: e2 } = await sb.auth.verifyOtp({ email, token: code.replace(/\s/g, ''), type: 'email' }); if (e2) throw e2;
    toast('Conta conectada');
  } catch (e) { toast('Não deu certo: ' + ((e && e.message) || 'tente de novo')); }
}
async function logout() {
  if (!await modal({ title: 'Sair da conta?', body: 'As cifras continuam neste aparelho e na nuvem.', ok: 'Sair' })) return;
  try { const sb = await loadSb(); await sb.auth.signOut(); } catch (e) {}
  SY.user = null; D.sync = { hashes: {} }; save(true); syncState('off'); viewConfig();
}
function accountCard() {
  if (SY.user) {
    const last = D.sync.last ? new Date(D.sync.last).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
    return `<div class="cfg acct" id="c-acct"><h2>${I('user')} Sua conta</h2><p><b>${esc(SY.user.email || 'Conta conectada')}</b><br><span class="muted">Cifras, repertórios, ajustes e histórico sincronizados entre seus aparelhos. Última sincronização: ${last}</span></p>
      <div class="row wrapr"><button class="btn pri" id="aSync">Sincronizar agora</button><button class="btn" id="aOut">Sair</button></div></div>`;
  }
  return `<div class="cfg acct" id="c-acct"><h2>${I('user')} Entrar e sincronizar</h2><p class="muted">Entre para ter suas cifras no celular, no PC e no tablet, com cópia na nuvem. Elas continuam particulares: só a sua conta enxerga.</p>
    <div class="row wrapr"><button class="btn pri" id="aG">Entrar com Google</button><button class="btn" id="aE">Entrar com link por e-mail</button></div></div>`;
}
function bindAccount() {
  const g = $('#aG'); if (g) g.onclick = loginGoogle;
  const e = $('#aE'); if (e) e.onclick = loginEmail;
  const s = $('#aSync'); if (s) s.onclick = () => syncNow();
  const o = $('#aOut'); if (o) o.onclick = logout;
}

/* ---------- Registro de prática ---------- */
function logEv(k, s, v) { D.events.push({ id: uid(), k, s: s || null, v: v || {}, at: Date.now() }); if (D.events.length > 20000) D.events.splice(0, D.events.length - 20000); save(); }
const PLAY = { id: null, t0: 0 };
function playStart(s) { playEnd(); PLAY.id = s.id; PLAY.t0 = Date.now(); }
function playEnd() {
  if (!PLAY.id) return;
  const sec = Math.round((Date.now() - PLAY.t0) / 1000), s = songById(PLAY.id); PLAY.id = null;
  if (!s || sec < 20) return;
  const barres = new Set($$('#stSheet .ch').map(c => c.dataset.disp).filter(n => { const p = P.parseChord(n); return p && P.difficulty(p) >= 4; })).size;
  logEv('play', s.id, { sec, level: s.level || 0, capo: s.capo || 0, barres });
}
function songSecs(s) {
  const lines = s.text.split('\n').filter(l => P.lineKind(l) === 'lyric').length || s.text.split('\n').filter(l => P.lineKind(l) === 'chord').length;
  return Math.round(lines * (s.bpl || 8) * 60 / (s.bpm || 80));
}
const fmtMin = sec => sec >= 3600 ? Math.floor(sec / 3600) + 'h' + String(Math.round(sec % 3600 / 60)).padStart(2, '0') : Math.max(1, Math.round(sec / 60)) + ' min';

/* ---------- Tela de evolução ---------- */
function viewInsights() {
  const DAY = 864e5, now = Date.now(), plays = D.events.filter(e => e.k === 'play');
  const startOfDay = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const wk0 = startOfDay(now) - ((new Date(now).getDay() + 6) % 7) * DAY;
  const weeks = Array.from({ length: 8 }, (_, i) => ({ t: wk0 - (7 - i) * 7 * DAY, sec: 0, barres: 0 }));
  plays.forEach(e => { const w = weeks.find(w => e.at >= w.t && e.at < w.t + 7 * DAY); if (w) { w.sec += e.v.sec || 0; w.barres = Math.max(w.barres, e.v.level ? 0 : (e.v.barres || 0)); } });
  const thisWeek = weeks[7].sec;
  const days = new Set(plays.map(e => startOfDay(e.at)));
  let streak = 0, d = startOfDay(now); if (!days.has(d)) d -= DAY; while (days.has(d)) { streak++; d -= DAY; }
  const month = plays.filter(e => e.at > now - 30 * DAY);
  const bySong = {}; plays.forEach(e => { if (!bySong[e.s]) bySong[e.s] = { sec: 0, n: 0 }; bySong[e.s].sec += e.v.sec || 0; bySong[e.s].n++; });
  const top = Object.entries(bySong).filter(([id]) => songById(id)).sort((a, b) => b[1].sec - a[1].sec).slice(0, 6);
  const chords = {}; D.events.filter(e => (e.k === 'look' || e.k === 'swap') && e.at > now - 90 * DAY).forEach(e => { const c = e.k === 'swap' ? e.v.from : e.v.c; if (c) chords[c] = (chords[c] || 0) + (e.k === 'swap' ? 2 : 1); });
  const hard = Object.entries(chords).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxW = Math.max(60, ...weeks.map(w => w.sec)), maxB = Math.max(1, ...weeks.map(w => w.barres));
  const lbl = t => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  main.innerHTML = `<section class="wrap"><div class="head"><h1>Sua evolução</h1></div>
    ${plays.length ? '' : '<p class="note-ins">O histórico começa a contar quando você toca no modo palco por pelo menos 20 segundos.</p>'}
    <div class="stats"><div class="stat"><b>${fmtMin(thisWeek)}</b><span>tocando esta semana</span></div>
      <div class="stat"><b>${streak} dia${streak === 1 ? '' : 's'}</b><span>seguidos com violão</span></div>
      <div class="stat"><b>${new Set(month.map(e => e.s)).size}</b><span>músicas nos últimos 30 dias</span></div>
      <div class="stat"><b>${weeks[7].barres}</b><span>pestanas encaradas sem facilitar (semana)</span></div></div>
    <div class="ins2"><div class="tool"><h2>Tempo de prática por semana</h2><div class="bars">${weeks.map(w => `<div class="bcol"><span class="bv">${w.sec ? fmtMin(w.sec) : ''}</span><i style="height:${Math.round(w.sec / maxW * 100)}%"></i><span class="bl">${lbl(w.t)}</span></div>`).join('')}</div></div>
      <div class="tool"><h2>Pestanas sem facilitar</h2><p class="muted">Maior número de acordes com pestana numa música tocada no modo Original.</p><div class="bars ok">${weeks.map(w => `<div class="bcol"><span class="bv">${w.barres || ''}</span><i style="height:${Math.round(w.barres / maxB * 100)}%"></i><span class="bl">${lbl(w.t)}</span></div>`).join('')}</div></div></div>
    <div class="ins2"><div class="tool"><h2>Mais tocadas</h2>${top.length ? `<ol class="rank">${top.map(([id, v]) => `<li><a href="#song-${id}">${esc(songById(id).title)}</a><span>${fmtMin(v.sec)} · ${v.n}×</span></li>`).join('')}</ol>` : '<p class="muted">Nada ainda.</p>'}</div>
      <div class="tool"><h2>Acordes que mais travam</h2><p class="muted">Os que você mais abre para ver o desenho ou troca. Toque para ouvir e treinar.</p>
        ${hard.length ? `<div class="alts">${hard.map(([c]) => { const p = P.parseChord(c); const v = p && P.voicings(p.root, p.key, p.bass)[0]; return `<div class="alt"><div class="an">${esc(c)}</div>${v ? P.diagram(v.f, c) + `<button class="btn sm" data-play="${v.f.join(',')}">${I('play')} Ouvir</button>` : '<div class="nod">sem desenho</div>'}</div>`; }).join('')}</div>` : '<p class="muted">Nada ainda.</p>'}</div></div>
    ${(() => { const cs = courseStats(); return `<div class="tool cins"><h2>${I('curso')} Curso Método Palco</h2><div class="cprog"><i style="width:${cs.pct}%"></i></div><p>${cs.done} de ${cs.total} aulas concluídas${cs.avg != null ? ` · média nos testes <b>${cs.avg}%</b>` : ''}${cprog().tests.final ? ` · prova final <b>${cprog().tests.final.best}%</b>` : ''}</p><a class="btn acc" href="#curso">${I('next')} ${cs.done ? 'Continuar o curso' : 'Começar o curso'}</a></div>`; })()}
    ${SY.user ? '' : '<p class="muted center">Entre na sua conta em Ajustes para guardar este histórico na nuvem e ver o mesmo progresso em todos os aparelhos.</p>'}</section>`;
  main.onclick = e => { const b = e.target.closest('[data-play]'); if (b && location.hash === '#insights') strum(b.dataset.play.split(',').map(v => v === '' ? null : +v)); };
}

/* ================= Gravar vídeo cantando (teleprompter) ================= */
const RC = { open: false, song: null, cam: null, mic: null, facing: 'user', raf: 0, mr: null, chunks: [], rec: false, t0: 0, scroll: false, pos: 0, last: 0, blob: null, mime: '', overlay: false };
const RW = 720, RH = 1280;
function recMime() {
  const opts = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return (window.MediaRecorder && opts.find(m => MediaRecorder.isTypeSupported(m))) || '';
}
async function openRec(s) {
  if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Este aparelho não permite gravar vídeo pelo app');
  RC.song = s; RC.open = true; RC.blob = null; RC.pos = 0; RC.scroll = false; RC.overlay = false;
  ovOpen('rec', () => closeRec(true));
  const el = $('#rec'); el.hidden = false; document.body.classList.add('staged');
  $('#recDone').hidden = true; $('#recLive').hidden = false;
  const pr = $('#recPrompt'); pr.style.fontSize = Math.round(S().font * 1.05) + 'px';
  pr.innerHTML = P.renderSheet(s.text, s) + '<div class="stend">fim</div>'; RC.adj = 1; RC.taps = [];
  requestAnimationFrame(() => { recLayout(); pr.scrollTop = 0; RC.pos = 0; });
  $('#recOv').classList.toggle('on', RC.overlay);
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => RC.wake = w).catch(() => {}); } catch (e) {}
  nativeCapture(true);
  await recStartCam();
  recUpd();
}
async function recStartCam() {
  recStopStreams();
  try {
    RC.cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: RC.facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    RC.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: { ideal: 2 }, sampleRate: { ideal: 48000 } }, video: false });
    await recAudioChain();
    const v = $('#recCam'); v.srcObject = RC.cam; await v.play();
    cancelAnimationFrame(RC.raf); RC.raf = requestAnimationFrame(recDraw);
  } catch (e) { toast(e && e.name === 'NotAllowedError' ? 'Sem permissão para câmera ou microfone' : 'Não consegui abrir a câmera'); }
}
/* Tratamento do áudio: tira o grave de ruído, realça voz e violão, nivela, sobe o volume e segura os picos */
const dbLin = db => Math.pow(10, db / 20);
/* Processadores de áudio (rodam fora da tela, amostra por amostra):
   pzgate  – reduz o chiado/ruído de fundo nas pausas (expansor suave que aprende o ruído do ambiente)
   pzlevel – volume automático + limitador com antecipação: o sinal nunca passa de -1 dB (nunca fica vermelho) */
const PZ_WORKLET = `
class PzGate extends AudioWorkletProcessor {
  constructor(o) { super(); const p = (o && o.processorOptions) || {}; this.on = p.on !== false; this.env = 0; this.floor = 0.002; this.g = 1; this.hold = 0;
    this.port.onmessage = e => { if (e.data && 'on' in e.data) this.on = e.data.on; }; }
  process(ins, outs) {
    const i = ins[0], o = outs[0]; if (!i || !i.length) return true;
    const n = i[0].length, sr = sampleRate;
    const aE = Math.exp(-1 / (0.004 * sr)), rE = Math.exp(-1 / (0.1 * sr)), fUp = Math.exp(-1 / (8 * sr));
    const gA = Math.exp(-1 / (0.003 * sr)), gR = Math.exp(-1 / (0.2 * sr)), H = 0.15 * sr;
    for (let k = 0; k < n; k++) {
      let x = 0; for (let c = 0; c < i.length; c++) { const v = Math.abs(i[c][k]); if (v > x) x = v; }
      this.env = x > this.env ? aE * this.env + (1 - aE) * x : rE * this.env + (1 - rE) * x;
      if (this.env < this.floor) this.floor = 0.05 * this.env + 0.95 * this.floor; else this.floor = fUp * this.floor + (1 - fUp) * this.env;
      if (this.floor < 0.0002) this.floor = 0.0002; if (this.floor > 0.004) this.floor = 0.004;
      const th = this.floor * 3.5;
      let tg = 1;
      if (this.on && this.env < th) { const r = this.env / th; tg = Math.max(0.1, r * r * r); }
      if (tg >= 1) this.hold = H; else if (this.hold > 0) { this.hold--; tg = 1; }
      this.g = tg > this.g ? gA * this.g + (1 - gA) * tg : gR * this.g + (1 - gR) * tg;
      for (let c = 0; c < o.length; c++) o[c][k] = (i[c] || i[0])[k] * this.g;
    }
    return true;
  }
}
class PzLevel extends AudioWorkletProcessor {
  constructor(o) { super(); const p = (o && o.processorOptions) || {};
    this.auto = p.auto !== false; this.man = Math.pow(10, (p.gainDb || 0) / 20); this.ag = Math.pow(10, (p.startDb || 12) / 20);
    this.la = Math.max(16, Math.round(0.005 * sampleRate)); this.buf = [new Float32Array(this.la), new Float32Array(this.la)]; this.w = 0;
    this.lg = 1; this.pe = 0; this.ceil = 0.891; this.target = 0.6; this.tick = 0; this.red = 0;
    this.port.onmessage = e => { const d = e.data || {}; if ('auto' in d) this.auto = d.auto; if ('gainDb' in d) this.man = Math.pow(10, d.gainDb / 20); };
  }
  process(ins, outs) {
    const i = ins[0], o = outs[0]; if (!i || !i.length) return true;
    const n = i[0].length, sr = sampleRate, la = this.la;
    const peR = Math.exp(-1 / (0.35 * sr)), up = Math.pow(10, 2.5 / 20 / sr), down = Math.pow(10, -12 / 20 / sr);
    const atk = Math.exp(-1 / (la / 3)), rel = Math.exp(-1 / (0.12 * sr));
    for (let k = 0; k < n; k++) {
      const a = i[0][k], b = (i[1] || i[0])[k], x = Math.max(Math.abs(a), Math.abs(b));
      this.pe = x > this.pe ? x : this.pe * peR;
      if (this.auto && this.pe > 0.003) {
        let want = this.target / this.pe; if (want > 31.6) want = 31.6; if (want < 1) want = 1;
        if (want < this.ag) this.ag = Math.max(want, this.ag * down); else this.ag = Math.min(want, this.ag * up);
      }
      const G = this.auto ? this.ag : this.man;
      const ya = a * G, yb = b * G, yp = Math.max(Math.abs(ya), Math.abs(yb));
      const need = yp > this.ceil ? this.ceil / yp : 1;
      if (need < this.lg) this.lg = atk * this.lg + (1 - atk) * need; else this.lg = rel * this.lg + (1 - rel) * need;
      const da = this.buf[0][this.w], db = this.buf[1][this.w];
      this.buf[0][this.w] = ya; this.buf[1][this.w] = yb; this.w = (this.w + 1) % la;
      let oa = da * this.lg, ob = db * this.lg; const c = this.ceil;
      if (oa > c) oa = c; else if (oa < -c) oa = -c; if (ob > c) ob = c; else if (ob < -c) ob = -c;
      o[0][k] = oa; if (o[1]) o[1][k] = ob;
      if (this.lg < 0.98) this.red++;
    }
    if (++this.tick % 12 === 0) { this.port.postMessage({ g: 20 * Math.log10(this.auto ? this.ag : this.man), lim: this.red > 0 }); this.red = 0; }
    return true;
  }
}
registerProcessor('pzgate', PzGate);
registerProcessor('pzlevel', PzLevel);`;
let PZW = null;
function pzWorklet(ctx) {
  if (!ctx.audioWorklet) return Promise.reject(new Error('sem worklet'));
  if (PZW && PZW.ctx === ctx) return PZW.p;
  const url = URL.createObjectURL(new Blob([PZ_WORKLET], { type: 'application/javascript' }));
  PZW = { ctx, p: ctx.audioWorklet.addModule(url) };
  return PZW.p;
}
const recAuto = () => S().recAuto !== false;
const recNR = () => S().recNR !== false;
async function recAudioChain() {
  try { RC.audioNodes && RC.audioNodes.forEach(n => n.disconnect()); } catch (e) {}
  RC.gainNode = RC.level = RC.gate = null;
  const ctx = ac(), src = ctx.createMediaStreamSource(RC.mic);
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 80; hp.Q.value = 0.7;
  const hum = ctx.createBiquadFilter(); hum.type = 'notch'; hum.frequency.value = 60; hum.Q.value = 12;
  const mud = ctx.createBiquadFilter(); mud.type = 'peaking'; mud.frequency.value = 300; mud.Q.value = 1; mud.gain.value = -2.5;
  const pres = ctx.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3200; pres.Q.value = 0.8; pres.gain.value = 2.5;
  const air = ctx.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 9000; air.gain.value = 1.5;
  const hiss = ctx.createBiquadFilter(); hiss.type = 'lowpass'; hiss.frequency.value = 15500; hiss.Q.value = 0.6;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -24; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.008; comp.release.value = 0.22;
  const an = ctx.createAnalyser(); an.fftSize = 2048;
  const dest = ctx.createMediaStreamDestination();
  src.connect(hp); hp.connect(hum); hum.connect(mud); mud.connect(pres); pres.connect(air); air.connect(hiss);
  const nodes = [src, hp, hum, mud, pres, air, hiss, comp];
  try {
    await pzWorklet(ctx);
    const gate = new AudioWorkletNode(ctx, 'pzgate', { outputChannelCount: [2], processorOptions: { on: recNR() } });
    const level = new AudioWorkletNode(ctx, 'pzlevel', { outputChannelCount: [2], processorOptions: { auto: recAuto(), gainDb: S().recGainDb != null ? S().recGainDb : 14, startDb: S().recAutoDb != null ? S().recAutoDb : 12 } });
    level.port.onmessage = e => { RC.autoDb = e.data.g; RC.limOn = e.data.lim; };
    hiss.connect(gate); gate.connect(comp); comp.connect(level); level.connect(dest); level.connect(an);
    nodes.push(gate, level); RC.gate = gate; RC.level = level;
  } catch (e) {
    // aparelho sem AudioWorklet: cadeia antiga com limitador
    const gain = ctx.createGain(); gain.gain.value = dbLin(S().recGainDb != null ? S().recGainDb : 14);
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;
    hiss.connect(comp); comp.connect(gain); gain.connect(lim); lim.connect(dest); lim.connect(an);
    nodes.push(gain, lim); RC.gainNode = gain;
  }
  RC.audioNodes = nodes; RC.an = an; RC.dest = dest; RC.abuf = new Float32Array(an.fftSize); RC.peak = 0;
}
function recGain(d) {
  const v = Math.max(0, Math.min(30, (S().recGainDb != null ? S().recGainDb : Math.round(RC.autoDb != null ? RC.autoDb : 14)) + d));
  S().recGainDb = v; S().recAuto = false; save();
  if (RC.level) RC.level.port.postMessage({ auto: false, gainDb: v });
  if (RC.gainNode) RC.gainNode.gain.setTargetAtTime(dbLin(v), ac().currentTime, 0.05);
  recUpd();
}
function recAutoToggle() {
  S().recAuto = !recAuto(); save();
  if (RC.level) RC.level.port.postMessage({ auto: recAuto(), gainDb: S().recGainDb != null ? S().recGainDb : 14 });
  toast(recAuto() ? 'Volume automático: sobe o máximo sem estourar' : 'Volume manual'); recUpd();
}
function recNRToggle() {
  S().recNR = !recNR(); save();
  if (RC.gate) RC.gate.port.postMessage({ on: recNR() });
  toast(recNR() ? 'Redução de ruído ligada' : 'Redução de ruído desligada'); recUpd();
}
function recStopStreams() {
  [RC.cam, RC.mic].forEach(st => { try { st && st.getTracks().forEach(t => t.stop()); } catch (e) {} });
  RC.cam = RC.mic = null;
}
function closeRec(fromHistory) {
  if (!RC.open) return;
  if (!fromHistory && ovDismiss('rec')) return;
  if (RC.rec) recStop();
  const v = $('#recVideo'); try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {}
  RC.open = false; cancelAnimationFrame(RC.raf); recStopStreams();
  $('#rec').hidden = true; document.body.classList.remove('staged');
  try { RC.wake && RC.wake.release(); } catch (e) {}
  nativeCapture(false);
}
/* Cada "par" = linha de acordes + linha de letra. A marca fica no topo do par atual. */
function recPairs() {
  const out = [];
  $$('#recPrompt .ln').forEach(l => {
    if (l.classList.contains('ly')) { const p = l.previousElementSibling; out.push({ top: p && p.classList.contains('cl') ? p : l, ly: l, ch: p && p.classList.contains('cl') ? p : null }); }
    else if (l.classList.contains('cl') && !(l.nextElementSibling && l.nextElementSibling.classList.contains('ly'))) out.push({ top: l, ly: null, ch: l });
  });
  return out;
}
function recMarkY() { const pr = $('#recPrompt'); return pr.getBoundingClientRect().top + (RC.mk || 0); }
function recCurIndex(ps) { const m = recMarkY() + 6; let idx = 0; ps.forEach((p, i) => { if (p.top.getBoundingClientRect().top <= m) idx = i; }); return idx; }
function recCurrentLines() {
  const ps = recPairs(); if (!ps.length) return null;
  const p = ps[recCurIndex(ps)];
  return { ly: p.ly ? p.ly.textContent.trim() : '', ch: p.ch ? p.ch.textContent.replace(/\s+$/, '') : '' };
}
function recAlign(pair, smooth) {
  const pr = $('#recPrompt'), y = pair.top.getBoundingClientRect().top - recMarkY();
  const top = Math.max(0, pr.scrollTop + y); pr.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' }); RC.pos = top; RC.hold = performance.now() + 600;
}
function recStep(dir) {
  const ps = recPairs(); if (!ps.length) return;
  const base = performance.now() < (RC.hold || 0) && RC.idx != null ? RC.idx : recCurIndex(ps);
  const i = Math.max(0, Math.min(ps.length - 1, base + dir));
  recAlign(ps[i], true); RC.idx = i;
  if (RC.rec && dir > 0) {
    // aprende o seu ritmo pelos avanços manuais
    const now = performance.now(); RC.taps.push(now); RC.taps = RC.taps.slice(-6);
    if (RC.taps.length >= 3) { const d = RC.taps.slice(1).map((t, k) => t - RC.taps[k]).sort((x, y) => x - y); const spl = d[Math.floor(d.length / 2)] / 1000;
      if (spl > 0.8 && spl < 30) { RC.song.spl = Math.round(spl * 100) / 100; RC.adj = 1; save(); recUpd(); } }
  }
}
function recLayout() {
  const pr = $('#recPrompt'); RC.mk = Math.round(pr.clientHeight * 0.34);
  pr.style.paddingTop = RC.mk + 'px'; $('#rec .recmark').style.top = (RC.mk - 2) + 'px';
}
function recDraw(ts) {
  if (!RC.open) return;
  RC.raf = requestAnimationFrame(recDraw);
  const c = $('#recCanvas'), g = c.getContext('2d'), v = $('#recCam');
  if (v.readyState >= 2) {
    const vw = v.videoWidth, vh = v.videoHeight, sc = Math.max(RW / vw, RH / vh), dw = vw * sc, dh = vh * sc;
    g.save();
    if (RC.facing === 'user') { g.translate(RW, 0); g.scale(-1, 1); }
    g.drawImage(v, (RW - dw) / 2, (RH - dh) / 2, dw, dh);
    g.restore();
  } else { g.fillStyle = '#16120f'; g.fillRect(0, 0, RW, RH); }
  if (RC.overlay) {
    const cur = recCurrentLines();
    if (cur && cur.ly) {
      const pad = 26, maxW = RW - pad * 4, ch = cur.ch.replace(/\s+$/, ''), lines = [ch, cur.ly].filter(Boolean);
      const cols = Math.max(...lines.map(l => l.length));
      let fs = 40; g.font = `700 ${fs}px "JetBrains Mono", monospace`;
      while (g.measureText('M'.repeat(cols)).width > maxW && fs > 18) { fs -= 1; g.font = `700 ${fs}px "JetBrains Mono", monospace`; }
      const lh = fs * 1.35, boxH = lines.length * lh + pad, y0 = RH * 0.5, w = Math.min(RW - pad * 2, g.measureText('M'.repeat(cols)).width + pad * 2), x0 = (RW - w) / 2;
      g.fillStyle = 'rgba(16,12,10,.66)'; g.beginPath(); if (g.roundRect) g.roundRect(x0, y0, w, boxH, 20); else g.rect(x0, y0, w, boxH); g.fill();
      let y = y0 + pad / 2 + fs;
      if (ch) { g.fillStyle = '#ff9157'; g.fillText(ch, x0 + pad, y); y += lh; }
      g.fillStyle = '#ffffff'; g.fillText(cur.ly, x0 + pad, y);
    }
  }
  if (RC.scroll) {
    const pr = $('#recPrompt'), dt = RC.last ? Math.min(0.1, (ts - RC.last) / 1000) : 0;
    if (Math.abs(pr.scrollTop - RC.pos) > 6) RC.pos = pr.scrollTop;
    const lh = parseFloat(getComputedStyle(pr).fontSize) * 1.5, s = RC.song;
    const spl = s.spl || ((s.bpl || 8) * 60 / (s.bpm || 80));
    if (performance.now() > (RC.hold || 0)) { RC.pos += (2 * lh / spl) * (RC.adj || 1) * dt; pr.scrollTop = RC.pos; }
  }
  RC.last = ts;
  if (RC.an) {
    RC.an.getFloatTimeDomainData(RC.abuf); let pk = 0; for (let i = 0; i < RC.abuf.length; i += 2) { const v = Math.abs(RC.abuf[i]); if (v > pk) pk = v; }
    RC.peak = Math.max(pk, RC.peak * 0.92);
    const m = $('#recMeter'); if (m) { m.style.width = Math.min(100, RC.peak * 100) + '%'; m.dataset.lv = RC.peak > 0.97 ? 'hot' : RC.peak > 0.35 ? 'ok' : 'low'; }
    if (RC.level && recAuto() && (RC.lblT = (RC.lblT || 0) + 1) % 15 === 0) { recGainLabel(); if (RC.autoDb != null) S().recAutoDb = Math.round(RC.autoDb); }
  }
  if (RC.rec) { const t = Math.floor((Date.now() - RC.t0) / 1000); $('#recTime').textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
}
async function recStart() {
  if (!RC.cam || !RC.mic) { await recStartCam(); if (!RC.cam) return; }
  RC.mime = recMime();
  if (!RC.mime) return toast('Este aparelho não grava vídeo pelo navegador');
  const cd = $('#recCount');
  for (const n of [3, 2, 1]) { cd.textContent = n; cd.classList.add('on'); await new Promise(r => setTimeout(r, 800)); }
  cd.classList.remove('on');
  const stream = $('#recCanvas').captureStream(30);
  ac();
  ((RC.dest && RC.dest.stream) || RC.mic).getAudioTracks().forEach(t => stream.addTrack(t));
  RC.chunks = [];
  RC.mr = new MediaRecorder(stream, { mimeType: RC.mime, videoBitsPerSecond: 5e6, audioBitsPerSecond: 256000 });
  RC.mr.ondataavailable = e => { if (e.data && e.data.size) RC.chunks.push(e.data); };
  RC.mr.onstop = recFinish;
  RC.mr.start(1000); RC.rec = true; RC.t0 = Date.now(); RC.scroll = true; RC.last = 0; RC.taps = [];
  recUpd();
}
function recStop() { if (RC.mr && RC.mr.state !== 'inactive') RC.mr.stop(); RC.rec = false; RC.scroll = false; recUpd(); }
function recFinish() {
  if (RC.song && RC.adj && Math.abs(RC.adj - 1) > 0.01) { const s = RC.song, base = s.spl || ((s.bpl || 8) * 60 / (s.bpm || 80)); s.spl = Math.round(base / RC.adj * 100) / 100; RC.adj = 1; save(); }
  RC.blob = new Blob(RC.chunks, { type: RC.mime.split(';')[0] });
  const sec = Math.round((Date.now() - RC.t0) / 1000);
  if (RC.song && sec >= 20) logEv('play', RC.song.id, { sec, level: RC.song.level || 0, capo: RC.song.capo || 0, barres: 0, rec: 1 });
  const v = $('#recVideo'); if (v.src) URL.revokeObjectURL(v.src); v.src = URL.createObjectURL(RC.blob);
  $('#recLive').hidden = true; $('#recDone').hidden = false;
  cancelAnimationFrame(RC.raf); recStopStreams();
  $('#recFmt').textContent = /mp4/.test(RC.mime) ? 'Vídeo em MP4, pronto para o Instagram.' : 'Este aparelho gravou em WebM. O Instagram pode recusar esse formato: se acontecer, use um app de edição para converter.';
}
const recName = () => ((RC.song && RC.song.title) || 'gravacao').replace(/[^\wÀ-ÿ-]+/g, '-').slice(0, 40) + (/mp4/.test(RC.mime) ? '.mp4' : '.webm');
async function recSave() {
  if (!RC.blob) return;
  const K = PzKeys();
  if (isNative() && K && K.saveVideo && window.Capacitor.Plugins.Filesystem) {
    if (RC.saved === RC.blob) return toast('Este vídeo já está salvo na galeria');
    try {
      toast('Salvando na galeria…');
      const uri = RC.cacheUri && RC.cacheFor === RC.blob ? RC.cacheUri : await nativeCacheBlob(RC.blob, recName());
      RC.cacheUri = uri; RC.cacheFor = RC.blob;
      const r = await K.saveVideo({ uri, name: recName().replace(/(\.\w+)$/, '-' + Date.now().toString(36) + '$1'), mime: RC.blob.type || 'video/mp4' });
      RC.saved = RC.blob;
      return toast('Vídeo salvo em ' + ((r && r.where) || 'Galeria'));
    } catch (e) { toast('Não deu para salvar direto neste aparelho; escolha onde salvar'); try { await nativeShareBlob(RC.blob, recName()); } catch (x) {} return; }
  }
  download(recName(), RC.blob, RC.blob.type); toast('Vídeo baixado');
}
async function recShare() {
  if (!RC.blob) return;
  const file = new File([RC.blob], recName(), { type: RC.blob.type });
  try {
    if (isNative() && window.Capacitor.Plugins.Filesystem && window.Capacitor.Plugins.Share) return await nativeShareBlob(RC.blob, recName());
    if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file], title: RC.song && RC.song.title });
    download(recName(), RC.blob, RC.blob.type); toast('Vídeo salvo. Abra o Instagram e escolha da galeria.');
  } catch (e) { if (!e || e.name !== 'AbortError') toast('Não consegui compartilhar: ' + ((e && e.message) || '')); }
}
async function nativeCacheBlob(blob, name) {
  const FS = window.Capacitor.Plugins.Filesystem;
  const CH = 3 * 1024 * 1024;
  for (let i = 0; i < blob.size; i += CH) {
    const b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(blob.slice(i, i + CH)); });
    if (i === 0) await FS.writeFile({ path: name, data: b64, directory: 'CACHE' }); else await FS.appendFile({ path: name, data: b64, directory: 'CACHE' });
  }
  return (await FS.getUri({ path: name, directory: 'CACHE' })).uri;
}
async function nativeShareBlob(blob, name) {
  toast('Preparando o vídeo…');
  const uri = RC.cacheUri && RC.cacheFor === RC.blob ? RC.cacheUri : await nativeCacheBlob(blob, name);
  RC.cacheUri = uri; RC.cacheFor = RC.blob;
  await window.Capacitor.Plugins.Share.share({ title: RC.song ? RC.song.title : 'Palco Cifras', files: [uri], dialogTitle: 'Compartilhar vídeo' });
}
function recUpd() {
  $('#recGo').textContent = RC.rec ? '■ Parar' : '● Gravar';
  $('#recGo').classList.toggle('danger', RC.rec);
  $('#recScroll').innerHTML = RC.scroll ? '❚❚ Rolagem' : I('play') + ' Rolagem';
  $('#recTime').hidden = !RC.rec;
  $('#recFlip').disabled = RC.rec;
  $('#recSpd').textContent = Math.round((RC.adj || 1) * 100) + '%' + (RC.song && RC.song.spl ? ' ✓' : '');
  recGainLabel();
  const nr = $('#recNR'); if (nr) nr.classList.toggle('on', recNR());
}
function recGainLabel() {
  const el = $('#recGainV'); if (!el) return;
  if (recAuto() && RC.level) { const d = Math.max(0, Math.round(RC.autoDb != null ? RC.autoDb : 0)); el.textContent = 'Auto +' + d; el.classList.add('auto'); }
  else { el.textContent = '+' + (S().recGainDb != null ? S().recGainDb : 14) + ' dB'; el.classList.remove('auto'); }
}
function bindRec() {
  $('#rec').addEventListener('click', e => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    const k = b.dataset.r;
    if (k === 'close') { if (RC.rec) { modal({ title: 'Parar e descartar a gravação?', body: 'O vídeo que está sendo gravado será perdido.', ok: 'Descartar', danger: true }).then(ok => { if (ok) { RC.mr && (RC.mr.onstop = null); recStop(); closeRec(); } }); return; } closeRec(); }
    if (k === 'go') RC.rec ? recStop() : recStart();
    if (k === 'scroll') { RC.scroll = !RC.scroll; RC.last = 0; recUpd(); }
    if (k === 'flip') { RC.facing = RC.facing === 'user' ? 'environment' : 'user'; recStartCam(); }
    if (k === 'ov') { RC.overlay = !RC.overlay; b.classList.toggle('on', RC.overlay); }
    if (k === 'share') { try { $('#recVideo').pause(); } catch (e) {} recShare(); }
    if (k === 'up') recStep(-1); if (k === 'down') recStep(1);
    if (k === 's-') { RC.adj = Math.max(0.3, (RC.adj || 1) / 1.1); recUpd(); } if (k === 's+') { RC.adj = Math.min(3, (RC.adj || 1) * 1.1); recUpd(); }
    if (k === 'opts') { const o = $('#recOpts'); o.hidden = !o.hidden; b.classList.toggle('on', !o.hidden); b.setAttribute('aria-expanded', String(!o.hidden)); return; }
    if (k === 'g-') recGain(-3); if (k === 'g+') recGain(3); if (k === 'gauto') recAutoToggle(); if (k === 'nr') recNRToggle();
    if (k === 'save') recSave();
    if (k === 'again') { RC.overlay = false; $('#recOv').classList.remove('on'); const v = $('#recVideo'); try { v.pause(); } catch (e) {} $('#recDone').hidden = true; $('#recLive').hidden = false; $('#recPrompt').scrollTop = 0; RC.pos = 0; RC.idx = null; recUpd(); recStartCam(); }
  });
  // tocar numa linha leva ela para a marca
  $('#recPrompt').addEventListener('click', e => { const l = e.target.closest('.ln'); if (!l) return; const ps = recPairs(); const p = ps.find(x => x.top === l || x.ly === l || x.ch === l); if (p) recAlign(p, true); });
  window.addEventListener('resize', () => { if (RC.open) recLayout(); });
}
/* ================= Curso Método Palco ================= */
const CR = () => window.COURSE;
function cprog() { const s = S(); if (!s.course) s.course = { done: {}, tests: {}, ch: {} }; ['done', 'tests', 'ch'].forEach(k => { if (!s.course[k]) s.course[k] = {}; }); return s.course; }
const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
function courseStats() {
  const pr = cprog(), mods = CR().MODULES, total = mods.reduce((a, m) => a + m.lessons.length, 0);
  const done = mods.reduce((a, m) => a + m.lessons.filter((_, i) => pr.done[m.id + '-' + (i + 1)]).length, 0);
  const tests = Object.values(pr.tests).filter(t => t && t.best != null), avg = tests.length ? Math.round(tests.reduce((a, t) => a + t.best, 0) / tests.length) : null;
  let next = null; for (const m of mods) { const i = m.lessons.findIndex((_, k) => !pr.done[m.id + '-' + (k + 1)]); if (i >= 0) { next = { m: m.id, l: i + 1 }; break; } if (!pr.tests[m.id]) { next = { m: m.id, test: true }; break; } }
  return { total, done, avg, next, pct: Math.round(done / total * 100) };
}
function courseGo(dest) {
  const [k, v] = dest.split(':');
  if (k === 'tools' || k === 'config') return go(k, { anchor: v });
  if (k === 'song') { if (songById(v)) location.hash = 'song-' + v; else toast('Essa música de exemplo não está mais na biblioteca. Use qualquer música sua.'); return; }
  location.hash = k;
}
function viewCourse() {
  const st = courseStats(), pr = cprog(), mods = CR().MODULES;
  const nx = st.next;
  main.innerHTML = `<section class="wrap narrow course">
    <div class="chero"><p class="eyebrow">Curso grátis · ${mods.length} módulos · ${st.total} aulas curtas</p><h1>Método Palco</h1>
      <p class="sub">Violão do jeito mais simples: acordes fáceis, ritmo com B e C, e trocas que tiram a dificuldade do caminho.</p>
      <div class="cprog"><i style="width:${st.pct}%"></i></div>
      <p class="muted">${st.done} de ${st.total} aulas${st.avg != null ? ` · média nos testes ${st.avg}%` : ''}</p>
      ${nx ? `<button class="btn pri big" id="cGo">${I('play')} ${st.done ? 'Continuar' : 'Começar o curso'}</button>` : `<button class="btn pri big" id="cFinal">${I('spark')} Fazer a prova final</button>`}</div>
    ${mods.map(m => { const ld = m.lessons.filter((_, i) => pr.done[m.id + '-' + (i + 1)]).length, t = pr.tests[m.id];
      return `<div class="mod${ld === m.lessons.length && t ? ' ok' : ''}"><div class="mnum">${ld === m.lessons.length && t ? '✓' : m.id}</div><div class="grow"><h2>${esc(m.title)}</h2><p class="muted">${esc(m.short)}</p>
        <div class="lessons">${m.lessons.map((l, i) => `<a class="lesson${pr.done[m.id + '-' + (i + 1)] ? ' done' : ''}" href="#aula-${m.id}-${i + 1}"><span class="ldot"></span>${esc(l.title)}</a>`).join('')}
        <a class="lesson test" href="#teste-${m.id}"><span class="ldot"></span>Teste do módulo${t ? ` · melhor nota ${t.best}%` : ''}</a></div></div></div>`; }).join('')}
    <div class="mod final"><div class="mnum">★</div><div class="grow"><h2>Prova final</h2><p class="muted">12 perguntas sorteadas de todos os módulos para medir sua evolução.${pr.tests.final ? ` Melhor nota: ${pr.tests.final.best}%.` : ''}</p>
      <a class="btn acc" href="#teste-final">${I('spark')} Fazer a prova final</a></div></div>
    <details class="tool" id="g-dic"><summary><h2>${I('book')} Dicionário do Método Palco</h2></summary>
      <dl class="gloss">${CR().GLOSSARY.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl></details>
  </section>`;
  const g = $('#cGo'); if (g) g.onclick = () => { location.hash = nx.test ? 'teste-' + nx.m : 'aula-' + nx.m + '-' + nx.l; };
  const f = $('#cFinal'); if (f) f.onclick = () => { location.hash = 'teste-final'; };
}
function blockHtml(b, bi) {
  const t = b[0];
  if (t === 'p') return `<p class="lp">${md(b[1])}</p>`;
  if (t === 'tip') return `<div class="ltip">${I('spark')}<p>${md(b[1])}</p></div>`;
  if (t === 'do') return `<ol class="ldo">${b[1].map(x => `<li>${md(x)}</li>`).join('')}</ol>`;
  if (t === 'chords') return `<div class="alts lch">${b[1].map(n => { const p = P.parseChord(n), v = p && P.voicings(p.root, p.key, p.bass)[0];
    return `<div class="alt"><div class="an">${esc(n)}</div>${v ? P.diagram(v.f, n) + `<button class="btn sm" data-play="${v.f.join(',')}">${I('play')} Ouvir</button>` : ''}</div>`; }).join('')}</div>${b[2] ? `<p class="lcap">${md(b[2])}</p>` : ''}`;
  if (t === 'beat') return `<div class="lbeat"><div class="beatrow">${b[1].split(/\s+/).map((x, i) => `<span class="bk ${x === 'B' ? 'dn' : x === 'C' ? 'up' : 'rest'}"><b>${x === 'B' ? '↓' : x === 'C' ? '↑' : '·'}</b><small>${x === '-' ? 'pausa' : x}</small></span>`).join('')}</div>
    <div class="row between"><p class="lcap">${md(b[2] || '')}</p><button class="btn sm" data-beat="${esc(b[1])}">${I('play')} Ouvir batida</button></div></div>`;
  if (t === 'swap') return `<div class="lswap">${b[1].map(([a, c, why]) => { const pa = P.parseChord(a), pc = P.parseChord(c), va = pa && P.voicings(pa.root, pa.key, pa.bass)[0], vc = pc && P.voicings(pc.root, pc.key, pc.bass)[0];
    return `<div class="sw"><button class="swc hard" ${va ? `data-play="${va.f.join(',')}"` : 'disabled'}>${esc(a)}</button><span class="swa">→</span><button class="swc easy" ${vc ? `data-play="${vc.f.join(',')}"` : 'disabled'}>${esc(c)}</button><span class="muted">${esc(why)}</span></div>`; }).join('')}<p class="lcap">Toque nos acordes para ouvir e comparar.</p></div>`;
  if (t === 'table') return `<table class="ltable"><thead><tr>${b[1].map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b[2].map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  if (t === 'go') return `<button class="btn acc lgo" data-go="${esc(b[2])}">${I('next')} ${esc(b[1])}</button>`;
  if (t === 'challenge') { const key = b[1] + '-' + b[2], best = cprog().ch[key];
    return `<div class="lchal" data-ch="${bi}"><div class="row between"><div><b>Desafio de troca</b><p class="muted">${esc(b[1])} ↔ ${esc(b[2])} em ${b[3]} segundos. A cada troca, toque em "Troquei!".</p></div><span class="chbest">${best ? 'Recorde: ' + best : 'Sem recorde'}</span></div>
      <div class="chplay" hidden><div class="chtime">${b[3]}</div><button class="btn pri big chhit">Troquei! <b class="chn">0</b></button></div>
      <button class="btn chstart">${I('play')} Começar desafio</button></div>`; }
  return '';
}
function playBeat(pat) {
  const v = P.voicings(4, 'm', null)[0].f, steps = pat.split(/\s+/); let i = 0;
  const tick = () => { if (i >= steps.length * 2) return; const s = steps[i % steps.length]; i++;
    if (s === 'B') strum(v); else if (s === 'C') { try { const ctx = ac(); let t = ctx.currentTime + 0.02; v.slice().reverse().forEach((x, k) => { if (x == null) return; pluck(TUNE[5 - k] + x, t, 0.14); t += 0.025; }); } catch (e) {} }
    setTimeout(tick, 60000 / 80 / 2); };
  tick();
}
function viewLesson(ref) {
  const [mi, li] = ref.split('-').map(Number), m = CR().MODULES.find(x => x.id === mi), l = m && m.lessons[li - 1];
  if (!l) return viewCourse();
  const pr = cprog(), last = li === m.lessons.length;
  main.innerHTML = `<section class="wrap narrow lessonv"><a class="back" href="#curso">${I('back')} Método Palco</a>
    <p class="eyebrow">Módulo ${m.id} · ${esc(m.title)} · aula ${li} de ${m.lessons.length}</p><h1>${esc(l.title)}</h1>
    <div class="lbody">${l.blocks.map(blockHtml).join('')}</div>
    <div class="lnav">${li > 1 ? `<a class="btn" href="#aula-${mi}-${li - 1}">${I('back')} Aula anterior</a>` : '<span></span>'}
      <button class="btn pri big" id="lDone">${pr.done[mi + '-' + li] ? '' : I('spark') + ' '}${last ? 'Concluir e fazer o teste' : 'Concluir e seguir'}</button></div></section>`;
  $('#lDone').onclick = () => { if (!pr.done[mi + '-' + li]) { pr.done[mi + '-' + li] = Date.now(); logEv('lesson', null, { m: mi, l: li }); save(); }
    location.hash = last ? 'teste-' + mi : 'aula-' + mi + '-' + (li + 1); };
  main.onclick = e => {
    const pl = e.target.closest('[data-play]'); if (pl) return strum(pl.dataset.play.split(',').map(v => v === '' ? null : +v));
    const bt = e.target.closest('[data-beat]'); if (bt) return playBeat(bt.dataset.beat);
    const g = e.target.closest('[data-go]'); if (g) return courseGo(g.dataset.go);
    const cs = e.target.closest('.chstart'); if (cs) return runChallenge(cs.closest('.lchal'), l.blocks[+cs.closest('.lchal').dataset.ch]);
  };
}
function runChallenge(box, b) {
  const play = $('.chplay', box), start = $('.chstart', box), time = $('.chtime', box), nEl = $('.chn', box), hit = $('.chhit', box);
  let n = 0, left = b[3]; play.hidden = false; start.hidden = true; nEl.textContent = '0'; time.textContent = left;
  hit.onclick = () => { n++; nEl.textContent = n; };
  const iv = setInterval(() => { left--; time.textContent = left; if (left <= 0) { clearInterval(iv); hit.onclick = null; play.hidden = true; start.hidden = false; start.innerHTML = I('redo') + ' Tentar de novo';
    const key = b[1] + '-' + b[2], pr = cprog(), old = pr.ch[key] || 0;
    if (n > old) { pr.ch[key] = n; save(); }
    logEv('challenge', null, { k: key, n });
    $('.chbest', box).textContent = 'Recorde: ' + Math.max(n, old);
    toast(n > old ? `Novo recorde: ${n} trocas em ${b[3]}s!` : `${n} trocas. Seu recorde é ${old}.`); } }, 1000);
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function viewTest(ref) {
  const final = ref === 'final', m = final ? null : CR().MODULES.find(x => x.id === +ref);
  if (!final && !m) return viewCourse();
  const qs = final ? shuffle(CR().MODULES.flatMap(x => x.test.map(q => Object.assign({ mod: x.id }, q)))).slice(0, 12) : m.test;
  const ans = {};
  main.innerHTML = `<section class="wrap narrow testv"><a class="back" href="#curso">${I('back')} Método Palco</a>
    <p class="eyebrow">${final ? 'Prova final · ' + qs.length + ' perguntas de todos os módulos' : 'Módulo ' + m.id + ' · teste'}</p><h1>${final ? 'Prova final' : esc(m.title)}</h1>
    <div id="qs">${qs.map((q, i) => `<div class="q" data-q="${i}"><p class="qq"><b>${i + 1}.</b> ${md(q.q)}</p><div class="qo">${q.o.map((o, k) => `<button class="opt2" data-k="${k}">${md(o)}</button>`).join('')}</div><p class="qe" hidden></p></div>`).join('')}</div>
    <div id="res"></div>
    <div class="lnav"><span></span><button class="btn pri big" id="tCheck">${I('spark')} Corrigir</button></div></section>`;
  $('#qs').onclick = e => { const b = e.target.closest('.opt2'); if (!b || $('#qs').classList.contains('checked')) return; const q = b.closest('.q'); $$('.opt2', q).forEach(x => x.classList.toggle('sel', x === b)); ans[q.dataset.q] = +b.dataset.k; };
  $('#tCheck').onclick = () => {
    if (Object.keys(ans).length < qs.length && !confirm2) { confirm2 = true; return toast(`Faltam ${qs.length - Object.keys(ans).length} respostas. Toque em Corrigir de novo para ver assim mesmo.`); }
    $('#qs').classList.add('checked'); let ok = 0;
    qs.forEach((q, i) => { const box = $(`.q[data-q="${i}"]`), right = ans[i] === q.a; if (right) ok++;
      $$('.opt2', box).forEach((b, k) => { b.classList.toggle('right', k === q.a); b.classList.toggle('wrong', k === ans[i] && !right); });
      const ex = $('.qe', box); ex.hidden = false; ex.innerHTML = (right ? '✓ ' : '✗ ') + md(q.e); ex.classList.toggle('bad', !right); });
    const pct = Math.round(ok / qs.length * 100), key = final ? 'final' : m.id, pr = cprog(), prev = pr.tests[key];
    pr.tests[key] = { best: Math.max(pct, prev ? prev.best : 0), last: pct, at: Date.now(), n: (prev ? prev.n : 0) + 1 }; save();
    logEv('test', null, { m: key, pct });
    const msg = pct >= 80 ? 'Mandou bem! Pode seguir para o próximo módulo.' : pct >= 60 ? 'Quase lá. Revise as aulas e tente de novo.' : 'Vale rever as aulas deste módulo com calma e refazer.';
    const nextM = !final && CR().MODULES.find(x => x.id === m.id + 1);
    $('#res').innerHTML = `<div class="tres ${pct >= 80 ? 'good' : pct >= 60 ? 'mid' : 'low'}"><div class="tpct">${pct}%</div><div><b>${ok} de ${qs.length} certas</b><p>${msg}</p>${prev ? `<p class="muted">Antes: ${prev.last}% · melhor: ${Math.max(pct, prev.best)}%</p>` : ''}</div></div>`;
    $('.lnav').innerHTML = `<button class="btn" id="tRedo">${I('redo')} Refazer</button>${nextM ? `<a class="btn pri big" href="#aula-${nextM.id}-1">${I('next')} Próximo módulo</a>` : `<a class="btn pri big" href="#curso">${I('next')} Voltar ao curso</a>`}`;
    $('#tRedo').onclick = () => viewTest(ref);
    $('#res').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  let confirm2 = false;
}

/* ================= Importação rápida pelo botão "Salvar cifra" (site) ================= */
function addImported(r, ar, bc, url) {
  const pr = P.prepareImport(r.text, { title: r.title, artist: ar, key: r.key });
  const dup = D.songs.find(s => norm(s.title) === norm(pr.meta.title) && norm(s.artist) === norm(pr.meta.artist));
  if (dup) return { ok: false, msg: 'Já está na biblioteca: ' + dup.title };
  const genre = styleFor(ar, genreFrom(bc, ar, r.title));
  const ns = newSong({ title: pr.meta.title || 'Sem título', artist: pr.meta.artist || '', key: pr.meta.key || '', text: pr.text, clean: !!S().cleanDefault, src: url || '', genre });
  D.songs.push(ns); save();
  return { ok: true, msg: '✓ ' + ns.title + ' importada' + (genre ? ' · ' + genre : ''), song: ns };
}
function quickImport(d) {
  history.replaceState(null, '', location.pathname + '#lib');
  document.body.classList.add('quick');
  const r = d && d.h ? P.parseCifraClub(d.h) : null;
  const res = r && r.text ? addImported(r, d.ar || r.artist, d.bc, d.url) : { ok: false, msg: 'Não achei a cifra nessa página' };
  main.innerHTML = `<section class="quickbox"><img src="icon.svg" alt="" width="56" height="56"><h2>${esc(res.msg)}</h2>
    <p class="muted">${res.ok ? 'Pode continuar navegando no site e importar a próxima.' : 'Abra a página de uma música e clique em Salvar cifra de novo.'} Esta janela fecha sozinha.</p>
    <button class="btn" id="qClose">Fechar</button></section>`;
  try { if (window.opener) window.opener.postMessage({ pz: res.msg }, '*'); } catch (e) {}
  const finish = () => { try { window.close(); } catch (e) {} };
  $('#qClose').onclick = finish;
  if (res.ok && D.sync.wasIn) {
    setTimeout(finish, 7000);
    initAuth(true).then(() => new Promise(r2 => setTimeout(r2, 400))).then(() => Promise.resolve(syncNow())).finally(() => setTimeout(finish, 500));
  } else setTimeout(finish, 1600);
}
// outra aba do app importou: atualiza esta
window.addEventListener('storage', e => {
  if (e.key !== KEY || !e.newValue || document.body.classList.contains('quick')) return;
  try {
    const nd = JSON.parse(e.newValue); if (!nd || !Array.isArray(nd.songs)) return;
    D = nd; D.settings = Object.assign({}, DEF_SET, D.settings || {}); D.settings.keys = Object.assign({}, DEF_KEYS, D.settings.keys || {});
    if (!D.events) D.events = []; if (!D.sync) D.sync = { hashes: {} };
    const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (!typing && !OV.length && /^(#(lib|pasta|sets|insights).*)?$/.test(location.hash)) route();
  } catch (x) {}
});

/* ================= Navegador de cifras (APK) ================= */
const BR = { count: 0 };
function openCifraBrowser(url) {
  const K = PzKeys();
  if (K && K.openBrowser && isNative()) { BR.count = 0; K.openBrowser({ url: url || 'https://www.cifraclub.com.br/' }); return; }
  webBrowse(url);
}
const isIOS = () => /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isMobileWeb = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || isIOS();
const APK = 'https://github.com/EnioMaia/pestana-zero/releases/latest/download/palco-cifras.apk';
function webBrowse(url) {
  const site = url || 'https://www.cifraclub.com.br/';
  const ios = isIOS(), mob = isMobileWeb();
  openPop(`<div class="pbox wbr" role="dialog" aria-modal="true" aria-label="Navegar e importar">
    <h3>Navegar e importar</h3>
    <p class="muted">${mob ? 'Site nenhum consegue abrir outro site por dentro e ler a cifra; por isso o navegador com botão de importar fica no app Android.' : 'No computador, a extensão do Chrome coloca o botão de importar em cada cifra.'}</p>
    ${!mob ? `<a class="btn pri big wfull" href="#" id="wbExt">${I('globe')} Instalar extensão do Chrome</a><p class="muted sm">Botão flutuante "Importar esta cifra" em toda música, sem atalho.</p>` : ios ? '' : `<a class="btn pri big wfull" href="${APK}">${I('phone')} Baixar o app Android</a><p class="muted sm">Lá você navega no Cifra Club e importa com um toque, sem atalho.</p>`}
    <div class="wsteps"><b>${ios ? 'No iPhone' : 'Ou aqui no navegador'}: atalho "pz"</b>
      <ol>
        <li>Toque em <b>Copiar atalho</b>.</li>
        <li>No ${ios ? 'Safari' : 'Chrome'}, salve qualquer página nos favoritos, edite esse favorito, troque o nome para <b>pz</b> e cole o código no lugar do endereço.</li>
        <li>Em cada cifra do Cifra Club, ${ios ? 'abra os favoritos e toque em <b>pz</b>' : 'digite <b>pz</b> na barra de endereço e toque no favorito <b>pz</b> que aparece'}. A música entra na biblioteca e você continua navegando.</li>
      </ol>
      <div class="row"><button class="btn" id="wbCp">${I('link')} Copiar atalho</button><a class="btn pri" id="wbGo" href="${esc(site)}" target="_blank" rel="noopener">${I('globe')} Abrir Cifra Club</a></div>
    </div>
    <button class="btn ghost wfull" id="wbPaste">Prefiro copiar e colar a letra</button>
  </div>`, e => {
    if (e.target === $('#pop')) return closePop();
    if (e.target.closest('#wbCp')) { navigator.clipboard.writeText(bmCode()).then(() => toast('Atalho copiado. Agora cole no endereço do favorito "pz".'), () => { closePop(); go('import', { tab: 'cc' }); }); }
    if (e.target.closest('#wbPaste')) { closePop(); go('import'); }
    if (e.target.closest('#wbExt')) { e.preventDefault(); closePop(); go('import', { tab: 'cc' }); }
  });
}
function importFromBrowser(d) {
  const K = PzKeys(); const say = (text, ok) => { try { K && K.browserStatus({ text, ok: !!ok }); } catch (e) {} };
  let o = null; try { o = JSON.parse(JSON.parse(d.raw)); } catch (e) { try { o = JSON.parse(d.raw); } catch (x) {} }
  const r = o && o.h ? P.parseCifraClub(o.h) : null;
  if (!r || !r.text.trim()) return say('Não achei a cifra nesta página', false);
  if (o.ar) r.artist = o.ar;
  const pr = P.prepareImport(r.text, { title: r.title, artist: r.artist, key: r.key });
  const genre = styleFor(r.artist, genreFrom(o.bc, r.artist, r.title));
  const dup = D.songs.find(s => norm(s.title) === norm(pr.meta.title) && norm(s.artist) === norm(pr.meta.artist));
  if (dup) return say('Já está na biblioteca: ' + dup.title, false);
  const ns = newSong({ title: pr.meta.title || 'Sem título', artist: pr.meta.artist || '', key: pr.meta.key || '', text: pr.text, clean: !!S().cleanDefault, src: d.url || '', genre });
  D.songs.push(ns); save(); BR.count++;
  say('✓ ' + ns.title + ' importada' + (genre ? ' · ' + genre : ''), true);
}
function initBrowserBridge() {
  const K = PzKeys(); if (!K || !K.addListener) return;
  try {
    K.addListener('cifra', importFromBrowser);
    K.addListener('browserClosed', () => { if (BR.count) toast(BR.count + (BR.count === 1 ? ' cifra importada' : ' cifras importadas')); BR.count = 0; if ((location.hash || '#lib') === '#lib') route(); else location.hash = 'lib'; });
  } catch (e) {}
}

/* ================= Compartilhar (Android) e início ================= */
function handleShare() {
  const q = new URLSearchParams(location.search);
  if (!q.has('share')) return false;
  const text = q.get('text') || '', title = q.get('title') || '', url = q.get('url') || '';
  history.replaceState(null, '', location.pathname + '#import');
  if (!text.trim() && url) { viewImport({ title }); toast('Chegou só o link. Selecione o texto da cifra e compartilhe a seleção.'); return true; }
  viewImport({ title, text }); return true;
}
$('#learn').onclick = e => { if (e.target.closest('[data-cancel]')) { LEARN = null; $('#learn').hidden = true; nativeCapture(ST.open); } };
initBrowserBridge();
bindStage();
bindRec();
if (!handleShare()) route();
/* APK: texto que chegou pelo "Compartilhar" do Android */
function openShared(d) {
  if (!d || !d.text) return;
  const text = String(d.text), ccLink = (text.match(/(https?:\/\/)?(www\.|m\.)?cifraclub\.com(\.br)?\/[^\s]+/i) || [])[0];
  const url = /^\s*https?:\/\/\S+\s*$/.test(text) || (ccLink && text.replace(ccLink, '').trim().length < 120);
  location.hash = 'import';
  setTimeout(() => {
    if (url && ccLink && ccNative()) viewImport({ link: ccLink });
    else if (url) { viewImport({ title: d.title || '' }); toast('Chegou só o link. Selecione o texto da cifra e compartilhe a seleção.'); }
    else viewImport({ title: d.title || '', text });
  }, 50);
}
window.addEventListener('pzshare', e => { let d = e.detail || e; if (typeof e.data === 'string') { try { d = JSON.parse(e.data); } catch (x) {} } else if (e.text) d = { text: e.text, title: e.title }; openShared(d); try { const k = PzKeys(); if (k) k.getShare(); } catch (x) {} });
try { const k = PzKeys(); if (k) { k.getShare().then(openShared).catch(() => {}); k.getUrl().then(r => r && r.url && handleAuthUrl(r.url)).catch(() => {}); } } catch (e) {}
SYNC_READY = true;
initAuth();
if ('serviceWorker' in navigator) {
  if (isNative()) {
    // no APK os arquivos já estão no aparelho: sem cache extra, para cada atualização valer na hora
    navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
    if (window.caches) caches.keys().then(ks => ks.forEach(k => caches.delete(k))).catch(() => {});
  } else if (/^https:|^http:\/\/localhost/.test(location.href)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
}
