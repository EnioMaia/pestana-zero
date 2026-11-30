/* Palco Cifras — Faixas: áudio próprio, separação por IA (no aparelho ou na nuvem), player de faixas e YouTube.
   Os arquivos de áudio e as faixas separadas ficam guardados só neste aparelho (IndexedDB). */
(function (root) {
'use strict';
const ORT_BASE = root.PZ_ORT_BASE || 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
const MODEL_URL = root.PZ_MODEL_URL || 'https://huggingface.co/timcsy/demucs-web-onnx/resolve/main/htdemucs_embedded.onnx';
const STEMS = ['vocals', 'drums', 'bass', 'other'];
const STEM_NAME = { vocals: 'Voz', drums: 'Bateria', bass: 'Baixo', other: 'Instrumentos', orig: 'Original' };

/* ---------- Armazenamento no aparelho ---------- */
let dbp = null;
function idb() {
  if (dbp) return dbp;
  dbp = new Promise((ok, no) => { const r = indexedDB.open('pz-media', 1); r.onupgradeneeded = () => r.result.createObjectStore('blobs'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  return dbp;
}
async function put(key, val) { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction('blobs', 'readwrite'); t.objectStore('blobs').put(val, key); t.oncomplete = () => ok(); t.onerror = () => no(t.error); t.onabort = () => no(t.error || new Error('Sem espaço no aparelho')); }); }
async function get(key) { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction('blobs'); const q = t.objectStore('blobs').get(key); q.onsuccess = () => ok(q.result || null); q.onerror = () => no(q.error); }); }
async function delPrefix(pre) { const d = await idb(); return new Promise(ok => { const t = d.transaction('blobs', 'readwrite'); const st = t.objectStore('blobs'); const q = st.openCursor(IDBKeyRange.bound(pre, pre + '￿')); q.onsuccess = () => { const c = q.result; if (c) { c.delete(); c.continue(); } }; t.oncomplete = () => ok(); }); }
async function has(key) { const d = await idb(); return new Promise(ok => { const t = d.transaction('blobs'); const q = t.objectStore('blobs').count(key); q.onsuccess = () => ok(q.result > 0); q.onerror = () => ok(false); }); }
async function usage() { try { const e = await navigator.storage.estimate(); return e; } catch (e) { return null; } }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}

/* ---------- Áudio: decodificar e codificar ---------- */
async function decodeFile(blob) {
  const ab = await blob.arrayBuffer();
  const C = root.OfflineAudioContext || root.webkitOfflineAudioContext;
  const ctx = new C(2, 44100, 44100);
  const buf = await new Promise((ok, no) => { const p = ctx.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); });
  const L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : buf.getChannelData(0);
  return { L: new Float32Array(L), R: new Float32Array(R), dur: buf.duration, sr: buf.sampleRate };
}
// Codificador em fluxo: Opus 128 kbps em WebM (48 kHz). Sem WebCodecs, cai para WAV 16 bits 22 kHz.
function makeEncoder() {
  const okOpus = typeof root.AudioEncoder === 'function' && typeof root.WebMMuxer === 'object';
  if (okOpus) {
    const target = new WebMMuxer.ArrayBufferTarget();
    const mux = new WebMMuxer.Muxer({ target, audio: { codec: 'A_OPUS', sampleRate: 48000, numberOfChannels: 2 }, firstTimestampBehavior: 'offset' });
    let err = null;
    const enc = new AudioEncoder({ output: (ch, meta) => mux.addAudioChunk(ch, meta), error: e => { err = e; } });
    enc.configure({ codec: 'opus', sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 });
    // reamostragem contínua 44,1 → 48 kHz (interpolação cúbica, mantém a fase entre pedaços)
    const ratio = 44100 / 48000; let pos = 0, hist = [[0, 0, 0], [0, 0, 0]], ts = 0, carry = null;
    const cubic = (y0, y1, y2, y3, t) => y1 + 0.5 * t * (y2 - y0 + t * (2 * y0 - 5 * y1 + 4 * y2 - y3 + t * (3 * (y1 - y2) + y3 - y0)));
    return {
      kind: 'webm',
      push(l, r) {
        if (err) throw err;
        // junta histórico (3 amostras) + novo pedaço
        const n = l.length, xl = new Float32Array(n + 3), xr = new Float32Array(n + 3);
        xl.set(hist[0]); xr.set(hist[1]); xl.set(l, 3); xr.set(r, 3);
        const outL = [], outR = [];
        // pos é relativo ao início de xl (índice 1 = amostra mais antiga utilizável)
        while (pos + 2 < xl.length - 1) {
          const i = Math.floor(pos), t = pos - i;
          outL.push(cubic(xl[i], xl[i + 1], xl[i + 2], xl[i + 3] !== undefined ? xl[i + 3] : xl[i + 2], t));
          outR.push(cubic(xr[i], xr[i + 1], xr[i + 2], xr[i + 3] !== undefined ? xr[i + 3] : xr[i + 2], t));
          pos += ratio;
        }
        pos -= n; hist = [Array.from(xl.subarray(n, n + 3)), Array.from(xr.subarray(n, n + 3))];
        const m = outL.length; if (!m) return;
        const data = new Float32Array(m * 2); data.set(outL, 0); data.set(outR, m);
        const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: m, numberOfChannels: 2, timestamp: Math.round(ts), data });
        enc.encode(ad); ad.close(); ts += m / 48000 * 1e6;
      },
      async finish() { await enc.flush(); enc.close(); mux.finalize(); if (err) throw err; return new Blob([target.buffer], { type: 'audio/webm' }); }
    };
  }
  // WAV de reserva (estéreo, 22,05 kHz, 16 bits)
  const parts = []; let frames = 0;
  return {
    kind: 'wav',
    push(l, r) { const m = l.length >> 1, b = new Int16Array(m * 2); for (let i = 0; i < m; i++) { const a = (l[2 * i] + l[2 * i + 1]) / 2, c = (r[2 * i] + r[2 * i + 1]) / 2; b[2 * i] = Math.max(-1, Math.min(1, a)) * 32767; b[2 * i + 1] = Math.max(-1, Math.min(1, c)) * 32767; } parts.push(b); frames += m; },
    async finish() {
      const h = new DataView(new ArrayBuffer(44)), sr = 22050, bytes = frames * 4;
      const w = (o, s) => { for (let i = 0; i < s.length; i++) h.setUint8(o + i, s.charCodeAt(i)); };
      w(0, 'RIFF'); h.setUint32(4, 36 + bytes, true); w(8, 'WAVE'); w(12, 'fmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 2, true);
      h.setUint32(24, sr, true); h.setUint32(28, sr * 4, true); h.setUint16(32, 4, true); h.setUint16(34, 16, true); w(36, 'data'); h.setUint32(40, bytes, true);
      return new Blob([h.buffer].concat(parts), { type: 'audio/wav' });
    }
  };
}

/* ---------- Separação no aparelho ---------- */
let worker = null;
function getWorker() { if (!worker) worker = new Worker('sep-worker.js'); return worker; }
function separateLocal(songId, onProg) {
  return new Promise(async (ok, no) => {
    let src;
    try { const blob = await get(songId + ':orig'); if (!blob) throw new Error('O áudio desta música não está neste aparelho'); onProg({ phase: 'decode' }); src = await decodeFile(blob); }
    catch (e) { return no(e); }
    const encs = STEMS.map(() => makeEncoder()); let ep = '';
    const w = getWorker();
    const order = ['drums', 'bass', 'other', 'vocals']; // ordem das saídas da IA
    w.onmessage = async e => {
      const m = e.data;
      if (m.type === 'download') onProg({ phase: 'model', got: m.got, total: m.total });
      else if (m.type === 'log') onProg({ phase: 'log', msg: m.msg });
      else if (m.type === 'ready') { ep = m.ep; onProg({ phase: 'ready', ep: m.ep }); }
      else if (m.type === 'chunk') { try { m.stems.forEach(([l, r], k) => encs[STEMS.indexOf(order[k])].push(l, r)); } catch (er) { w.onmessage = null; no(er); } }
      else if (m.type === 'progress') onProg({ phase: 'sep', seg: m.seg, nSeg: m.nSeg, eta: m.eta, ep });
      else if (m.type === 'error') { w.onmessage = null; no(new Error(m.msg)); }
      else if (m.type === 'done') {
        try {
          onProg({ phase: 'save' });
          for (let i = 0; i < STEMS.length; i++) { const b = await encs[i].finish(); await put(songId + ':' + STEMS[i], b); }
          ok({ ep, dur: src.dur, kind: encs[0].kind });
        } catch (er) { no(er); }
      }
    };
    w.postMessage({ type: 'run', ortBase: ORT_BASE, modelUrl: MODEL_URL, left: src.L, right: src.R }, [src.L.buffer, src.R.buffer]);
  });
}
function cancelLocal() { if (worker) { worker.terminate(); worker = null; } }

/* ---------- Separação na nuvem (Supabase + Replicate) ---------- */
async function separateCloud(songId, onProg, sb) {
  if (!sb) throw new Error('Entre na sua conta para usar a nuvem');
  const { data: ses } = await sb.auth.getSession(); const user = ses && ses.session && ses.session.user;
  if (!user) throw new Error('Entre na sua conta (Ajustes) para usar a nuvem');
  const blob = await get(songId + ':orig'); if (!blob) throw new Error('O áudio desta música não está neste aparelho');
  onProg({ phase: 'upload' });
  const ext = (blob.type.split('/')[1] || 'mp3').replace(/[^a-z0-9]/g, '').slice(0, 5);
  const path = user.id + '/' + songId + '-' + Date.now() + '.' + ext;
  const up = await sb.storage.from('pz-audio').upload(path, blob, { contentType: blob.type || 'audio/mpeg', upsert: true });
  if (up.error) throw new Error('Envio falhou: ' + up.error.message);
  try {
    let r = await sb.functions.invoke('pz-separar', { body: { path } });
    if (r.error) { const t = r.error.context && r.error.context.json ? await r.error.context.json().catch(() => ({})) : {}; throw new Error(t.error === 'no_token' ? 'A nuvem ainda não foi configurada (falta a chave do Replicate no Supabase)' : (t.error || r.error.message)); }
    const id = r.data.id; let out = null;
    for (let i = 0; i < 240; i++) {
      await new Promise(z => setTimeout(z, i < 5 ? 2000 : 4000));
      r = await sb.functions.invoke('pz-separar', { body: { id } });
      if (r.error) throw new Error(r.error.message);
      onProg({ phase: 'cloud', status: r.data.status });
      if (r.data.status === 'succeeded') { out = r.data.output; break; }
      if (r.data.status === 'failed' || r.data.status === 'canceled') throw new Error('A nuvem não conseguiu separar: ' + (r.data.error || r.data.status));
    }
    if (!out) throw new Error('A nuvem demorou demais');
    onProg({ phase: 'save' });
    for (const st of STEMS) {
      const url = out[st]; if (!url) throw new Error('Faltou a faixa ' + st);
      const b = await (await fetch(url)).blob(); await put(songId + ':' + st, b);
    }
    return { ep: 'cloud', kind: 'mp3' };
  } finally { sb.storage.from('pz-audio').remove([path]).catch(() => {}); }
}

/* ---------- Player de faixas ---------- */
const PL = { els: {}, urls: [], master: null, timer: 0, a: null, b: null, rate: 1, song: null };
async function playerLoad(songId, stems) {
  playerUnload();
  const keys = stems && stems.length ? stems : ['orig'];
  for (const k of keys) {
    const b = await get(songId + ':' + k); if (!b) throw new Error('Faixa ' + (STEM_NAME[k] || k) + ' não está neste aparelho');
    const url = URL.createObjectURL(b); PL.urls.push(url);
    const el = new Audio(); el.src = url; el.preload = 'auto'; el.preservesPitch = true; el.mozPreservesPitch = true; el.webkitPreservesPitch = true;
    PL.els[k] = el;
  }
  PL.master = PL.els[keys.includes('other') ? 'other' : keys[0]];
  await Promise.all(Object.values(PL.els).map(el => new Promise(ok => { if (el.readyState >= 1) return ok(); el.onloadedmetadata = ok; el.onerror = ok; setTimeout(ok, 4000); })));
  PL.song = songId;
  return PL;
}
function playerUnload() { clearInterval(PL.timer); Object.values(PL.els).forEach(el => { try { el.pause(); el.src = ''; } catch (e) {} }); PL.urls.forEach(u => URL.revokeObjectURL(u)); PL.els = {}; PL.urls = []; PL.master = null; PL.song = null; PL.a = PL.b = null; }
function each(f) { Object.values(PL.els).forEach(f); }
function sync() {
  const m = PL.master; if (!m) return;
  if (PL.b != null && m.currentTime >= PL.b) seek(PL.a || 0);
  if (m.paused) return;
  each(el => { if (el !== m && Math.abs(el.currentTime - m.currentTime) > 0.06) el.currentTime = m.currentTime; });
}
async function play() { const m = PL.master; if (!m) return; const t = m.currentTime; each(el => { el.currentTime = t; el.playbackRate = PL.rate; }); await Promise.all(Object.values(PL.els).map(el => el.play().catch(() => {}))); clearInterval(PL.timer); PL.timer = setInterval(sync, 200); }
function pause() { each(el => el.pause()); }
function seek(t) { each(el => { el.currentTime = Math.max(0, t); }); }
function setRate(r) { PL.rate = r; each(el => { el.playbackRate = r; }); }
function setVol(k, v) { const el = PL.els[k]; if (el) el.volume = Math.max(0, Math.min(1, v)); }
function playing() { return PL.master && !PL.master.paused; }

/* ---------- YouTube ---------- */
function ytId(s) { const m = String(s || '').match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/); return m ? m[1] : (/^[\w-]{11}$/.test(s) ? s : null); }
function ytClean(t) {
  let x = String(t || '').replace(/\s*-\s*YouTube\s*$/i, '');
  x = x.replace(/\((?:[^)]*(?:official|oficial|clipe|video|vídeo|lyric|letra|audio|áudio|visualizer|hd|4k)[^)]*)\)/gi, '').replace(/\[(?:[^\]]*)\]/g, '').replace(/\s*\|.*$/, '');
  x = x.replace(/\s*(?:official|oficial)\s*(?:music\s*)?(?:video|vídeo|clipe|audio|áudio)\s*$/i, '').replace(/\s{2,}/g, ' ').trim();
  let artist = '', title = x;
  const p = x.split(/\s+[-–—]\s+/); if (p.length >= 2) { artist = p[0].trim(); title = p.slice(1).join(' - ').trim(); }
  title = title.replace(/\s*(?:ft\.?|feat\.?)\s.*$/i, '').trim();
  return { artist, title: title || x };
}
let ytApi = null;
function ytLoad() {
  if (ytApi) return ytApi;
  ytApi = new Promise(ok => {
    if (root.YT && root.YT.Player) return ok(root.YT);
    const prev = root.onYouTubeIframeAPIReady; root.onYouTubeIframeAPIReady = () => { if (prev) try { prev(); } catch (e) {} ok(root.YT); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true; s.onerror = () => { ytApi = null; ok(null); }; document.head.appendChild(s);
  });
  return ytApi;
}

root.PZM = { STEMS, STEM_NAME, put, get, has, delPrefix, usage, decodeFile, separateLocal, cancelLocal, separateCloud, makeEncoder,
  player: { load: playerLoad, unload: playerUnload, play, pause, seek, setRate, setVol, playing, st: PL }, ytId, ytClean, ytLoad };
})(window);
