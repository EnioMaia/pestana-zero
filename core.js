/* Pestana Zero — núcleo musical (sem DOM). Leitura de cifra, transposição,
   dicionário de acordes de violão, dificuldade, simplificação e capo. */
(function (root) {
'use strict';
const NAMES = ['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
const PC = {C:0,'B#':0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,Fb:4,F:5,'E#':5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11,Cb:11};
const mod = n => ((n % 12) + 12) % 12;
const nm = pc => NAMES[mod(pc)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const CHORD_RE = /^[A-G](?:#|b)?(?:maj|min|dim|aug|sus|add|m|M|º|°|ø|\+|-|\d|\(|\)|b|#|,)*(?:\/[A-G](?:#|b)?)?$/;
const IGN_RE = /^(\(?\d+x\)?|x\d+|\|+|-+|\/|%|N\.?C\.?|\.{2,}|\(|\))$/i;
const LABEL_RE = /^(\[[^\]]+\]|[^\s]+:)$/;

function isTabLike(t) {
  if (t.length < 4) return false;
  const dash = (t.match(/-/g) || []).length, tabc = (t.match(/[-|0-9hpbrx\/\\~.()=*\s]/gi) || []).length;
  return dash >= 3 && tabc / t.length >= 0.8;
}
function lineKind(line) {
  const t = line.trim();
  if (!t) return 'blank';
  if (t[0] === '>') return 'note';
  if (/^\[[^\]]+\]$/.test(t)) return 'section';
  if (/^[eBGDAE]\s?\|/.test(t) || /\|[-\d~hp\/\\]{4,}/.test(t) || isTabLike(t)) return 'tab';
  const toks = t.split(/\s+/);
  let i = LABEL_RE.test(toks[0]) && !CHORD_RE.test(toks[0]) ? 1 : 0, chords = 0;
  for (; i < toks.length; i++) {
    const k = toks[i];
    if (CHORD_RE.test(k)) chords++;
    else if (!IGN_RE.test(k)) return 'lyric';
  }
  return chords ? 'chord' : 'lyric';
}

function splitChord(s) {
  const m = s.match(/^([A-G](?:#|b)?)(.*?)(?:\/([A-G](?:#|b)?))?$/);
  if (!m) return null;
  return { root: PC[m[1]], suf: m[2] || '', bass: m[3] ? PC[m[3]] : null };
}
function transposeTok(tok, n) {
  if (!n) return tok;
  const c = splitChord(tok);
  if (!c) return tok;
  return nm(c.root + n) + c.suf + (c.bass != null ? '/' + nm(c.bass + n) : '');
}

/* Reduz qualquer sufixo (7M, m7(b5), °, 7(9), sus4, add9...) a uma chave canônica */
function qkey(suf) {
  let s = suf.replace(/[\s,]/g, '');
  if (/^(ø|m7\(?(b5|5-|-5)\)?|m\(?b5\)?|min7b5)/.test(s)) return 'm7b5';
  if (/^(°|º|dim|o)/.test(s)) return 'dim7';
  let minor = false;
  if (/^(m(?!aj)|min|-)/.test(s)) { minor = true; s = s.replace(/^(min|m|-)/, ''); }
  if (/^(\+|aug)|#5|5\+/.test(s)) return minor ? 'm' : 'aug';
  const maj7 = /7M|maj7|M7|7\+|maj|Δ/.test(s);
  const has7 = maj7 || /7/.test(s);
  const ext = /13/.test(s) ? 13 : /11/.test(s) ? 11 : /9/.test(s) ? 9 : 0;
  const sus = /sus2|^2$|^\(2\)$/.test(s) ? 'sus2' : (/sus|^4|\(4\)|74/.test(s) ? 'sus4' : null);
  const six = /(^|[^1])6/.test(s);
  if (minor) { if (maj7) return 'm'; if (has7) return 'm7'; if (six) return 'm6'; return 'm'; }
  if (sus) return has7 && !maj7 ? (sus === 'sus4' ? '7sus4' : '7') : sus;
  if (maj7) return 'maj7';
  if (has7) return ext === 9 ? '9' : '7';
  if (six) return '6';
  if (ext === 9) return 'add9';
  return '';
}
const SUF = {'':'',m:'m','7':'7',maj7:'7M',m7:'m7',m7b5:'m7(b5)',dim7:'°',aug:'+',sus4:'sus4',sus2:'sus2','7sus4':'7sus4','6':'6',m6:'m6','9':'7(9)',add9:'add9'};
function parseChord(tok) {
  const c = splitChord(tok);
  if (!c || c.root == null) return null;
  return { root: c.root, key: qkey(c.suf), bass: c.bass != null && c.bass !== c.root ? c.bass : null };
}
function chordName(c) {
  return nm(c.root) + (SUF[c.key] != null ? SUF[c.key] : c.key) + (c.bass != null && mod(c.bass) !== mod(c.root) ? '/' + nm(c.bass) : '');
}

/* ---------- Dicionário de violão ---------- */
const fr = s => [...s].map(ch => ch === 'x' ? null : parseInt(ch, 36));
// [tônica, chave, casas (6ª→1ª corda), dificuldade 1-5, baixo, som bonito]
const OPEN = [
 ['C','','x32010',2],['C','add9','x32033',1,null,1],['C','7','x32310',2],['C','maj7','x32000',1],['C','sus4','x33011',3],['C','6','x32210',3],['C','9','x32330',3],
 ['C','','032010',2,'E'],['C','','332010',3,'G'],
 ['D','','xx0232',1],['D','m','xx0231',1],['D','7','xx0212',1],['D','m7','xx0211',1],['D','maj7','xx0222',1],['D','sus2','xx0230',1,null,1],['D','sus4','xx0233',1],
 ['D','6','xx0202',1],['D','7sus4','xx0213',1],['D','m6','xx0201',1],['D','','200232',3,'F#'],['D','','x00232',1,'A'],
 ['G','','320003',2],['G','','320033',2,null,1],['G','7','320001',2],['G','maj7','320002',2],['G','6','320000',1],['G','','x20003',2,'B'],['G','sus4','330033',3],['G','add9','320203',3],
 ['E','maj7','021100',1],['E','m7','022030',1,null,1],['E','add9','024100',3],['E','9','020102',2],['E','6','022120',2],
 ['A','m','3x2210',2,'G'],['A','','002220',1,'E'],['A','m7','x02010',1,null,1],['A','sus2','x02200',1,null,1],
 ['F','maj7','xx3210',2,null,1],['F','','xx3211',3],['F','6','xx3231',3],
 ['B','7','x21202',2],['B','m7','x20202',2,null,1],['B','m','xx4432',3],
];
const ESH = {'':[0,2,2,1,0,0],m:[0,2,2,0,0,0],'7':[0,2,0,1,0,0],m7:[0,2,0,0,0,0],sus4:[0,2,2,2,0,0],'7sus4':[0,2,0,2,0,0],m6:[0,2,2,0,2,0]};
const ASH = {'':[null,0,2,2,2,0],m:[null,0,2,2,1,0],'7':[null,0,2,0,2,0],m7:[null,0,2,0,1,0],maj7:[null,0,2,1,2,0],sus2:[null,0,2,2,0,0],
  sus4:[null,0,2,2,3,0],'6':[null,0,2,2,2,2],m6:[null,0,2,2,1,2],'7sus4':[null,0,2,0,3,0],m7b5:[null,0,1,0,1,null],
  dim7:[null,0,1,-1,1,null],aug:[null,0,-1,-2,-2,null],'9':[null,0,-1,0,0,0],add9:[null,0,2,4,2,0]};
const PARTIAL = {m7b5:1, dim7:1, aug:1, '9':1};
const VCACHE = {};
function voicings(rootPc, key, bass) {
  rootPc = mod(rootPc);
  const b = bass == null || mod(bass) === rootPc ? '' : mod(bass);
  const id = rootPc + '|' + key + '|' + b;
  if (VCACHE[id]) return VCACHE[id];
  const list = [];
  for (const o of OPEN) {
    if (PC[o[0]] === rootPc && o[1] === key && (o[4] ? PC[o[4]] : '') === b) list.push({ f: fr(o[2]), d: o[3], pretty: !!o[5] });
  }
  if (b === '') {
    for (const [set, base, isE] of [[ESH, 4, true], [ASH, 9, false]]) {
      const sh = set[key];
      if (!sh) continue;
      const f = mod(rootPc - base);
      const frets = sh.map(v => v == null ? null : v + f);
      if (frets.some(v => v != null && v < 0)) continue;
      const d = f === 0 ? (PARTIAL[key] ? 2 : 1) : (PARTIAL[key] ? 3 : (key === 'add9' ? 5 : isE ? 5 : 4));
      list.push({ f: frets, d, pretty: false });
    }
  }
  const seen = new Set();
  const out = list.filter(v => { const k = v.f.join(','); if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => a.d - b.d);
  VCACHE[id] = out;
  return out;
}
function difficulty(c) { const v = voicings(c.root, c.key, c.bass); return v.length ? v[0].d : 6; }
const DIFF_LABEL = ['', 'muito fácil', 'fácil', 'médio', 'pestana', 'pestana difícil', 'sem desenho'];

/* ---------- Simplificação ---------- */
const CHAIN = {'':[''],m:['m'],'7':['7',''],m7:['m7','m'],maj7:['maj7',''],sus4:['sus4',''],sus2:['sus2',''],'7sus4':['7sus4','7',''],
  '6':['6',''],m6:['m6','m'],'9':['9','7',''],add9:['add9',''],aug:['aug',''],dim7:['dim7'],m7b5:['m7b5']};
function subsFor(c, next) {
  if (c.key === 'dim7') {
    // um diminuto equivale a 4 dominantes; escolhe o que resolve no próximo acorde
    let roots = [8, 11, 2, 5].map(d => mod(c.root + d));
    if (next != null) {
      const fit = roots.find(x => mod(x - 7) === mod(next));
      if (fit != null) roots = [fit].concat(roots.filter(x => x !== fit));
    }
    return roots.map(x => ({ root: x, key: '7', bass: null, fit: next != null && mod(x - 7) === mod(next) }));
  }
  if (c.key === 'm7b5') return [{ root: mod(c.root + 3), key: 'm', bass: null }, { root: mod(c.root + 3), key: 'm6', bass: null }];
  return [];
}
function simplifyPlain(c, level) {
  const lim = level === 2 ? 2 : 3;
  let bass = c.bass;
  if (bass != null && difficulty(c) > lim) bass = null;
  const chain = CHAIN[c.key] || [c.key];
  let best = null, bd = 99;
  for (const k of chain) {
    const x = { root: c.root, key: k, bass: k === c.key ? bass : null };
    const d = difficulty(x);
    if (d <= lim) return x;
    if (d <= bd) { bd = d; best = x; }
  }
  return best;
}
function simplify(c, level, next) {
  if (!level) return c;
  const lim = level === 2 ? 2 : 3;
  if (c.key === 'dim7' || c.key === 'm7b5') {
    if (level === 1 && difficulty(c) <= lim) return c;
    const subs = subsFor(c, next).map(s => simplifyPlain(Object.assign({}, s), level));
    if (c.key === 'dim7' && next != null && subsFor(c, next)[0].fit) return subs[0];
    return subs.reduce((a, b) => difficulty(b) < difficulty(a) ? b : a);
  }
  return simplifyPlain(c, level);
}
// troca por aberturas abertas que soam cheias no violão
const PRETTY = {'0|':'add9','4|m':'m7','9|m':'m7','5|':'maj7','11|m':'m7'};
function prettify(c) {
  if (c.bass != null) return c;
  const k = PRETTY[mod(c.root) + '|' + c.key];
  return k ? { root: c.root, key: k, bass: null } : c;
}

function chordSeq(text) {
  const seq = [];
  text.split('\n').forEach(l => { if (lineKind(l) === 'chord') l.trim().split(/\s+/).forEach(k => { if (CHORD_RE.test(k)) seq.push(k); }); });
  return seq;
}
function shapeOf(p, capo) { return { root: mod(p.root - capo), key: p.key, bass: p.bass == null ? null : mod(p.bass - capo) }; }

function mapChord(tok, nextTok, o) {
  const real = transposeTok(tok, o.t || 0);
  const p = parseChord(real);
  const capo = o.capo || 0;
  const shapeTok = transposeTok(real, -capo);
  if (!p) return { real, disp: real, orig: shapeTok, changed: false };
  const sh = shapeOf(p, capo);
  const ov = o.overrides && o.overrides[real + '@' + capo];
  if (ov) return { real, disp: ov, orig: shapeTok, changed: true, manual: true };
  if (!o.level && !o.pretty) return { real, disp: shapeTok, orig: shapeTok, changed: false };
  const nx = nextTok ? parseChord(transposeTok(nextTok, o.t || 0)) : null;
  let s = simplify(sh, o.level || 0, nx ? mod(nx.root - capo) : null);
  if (o.pretty) s = prettify(s);
  const disp = chordName(s);
  return { real, disp, orig: shapeTok, changed: disp !== chordName(sh) };
}

/* Avalia cada posição de capo (0 a 7) e devolve da mais fácil para a mais difícil */
function analyze(text, t, level, pretty) {
  const parsed = chordSeq(text).map(x => parseChord(transposeTok(x, t))).filter(Boolean);
  const res = [];
  for (let capo = 0; capo <= 7; capo++) {
    let tot = 0, max = 0, barres = 0;
    const shapes = [];
    parsed.forEach((p, i) => {
      const nx = parsed[i + 1];
      let s = simplify(shapeOf(p, capo), level, nx ? mod(nx.root - capo) : null);
      if (pretty) s = prettify(s);
      const d = difficulty(s);
      tot += d; max = Math.max(max, d); if (d >= 4) barres++;
      const n = chordName(s); if (!shapes.includes(n)) shapes.push(n);
    });
    const avg = parsed.length ? tot / parsed.length : 0;
    res.push({ capo, avg, max, barres, shapes, score: avg + capo * 0.04 + (max >= 5 ? 0.3 : 0) });
  }
  return res.sort((a, b) => a.score - b.score);
}
function levelLabel(avg) { return avg <= 1.6 ? 'muito fácil' : avg <= 2.3 ? 'fácil' : avg <= 3.2 ? 'médio' : 'difícil'; }

function guessKey(text) {
  const s = chordSeq(text)[0];
  const p = s && parseChord(s);
  if (!p) return '';
  return nm(p.root) + (/^m/.test(p.key) && p.key !== 'maj7' ? 'm' : '');
}

/* ---------- Só a música: tira tablaturas, anotações, afinação e afins ---------- */
const JUNK_RE = /^\s*(parte\s+\d+\s+de\s+\d+|afina[çc][ãa]o\b.*|tuning\b.*|capotraste\b.*|capo\b.*|legend\b.*|=+.*=+|tabbed by.*|composi[çc][ãa]o.*|-{3,}|\(?\s*\d+\s*x\s*\)?)\s*$/i;
const LABEL_LINE_RE = /^\s*\(?(intro|introdu[çc][ãa]o|solo|riff|ponte|bridge|final|fim|interl[úu]dio|instrumental|base|dedilhado|pr[ée]-?refr[ãa]o|refr[ãa]o|verso|parte|outro|chorus|verse)(?![a-zà-ú])(?:\s*\(?\s*\d*\s*x\s*\d*\s*\)?)?[^a-zà-ú]*\)?:?\s*$/i;
function cleanText(text) {
  // junta títulos partidos pelo celular: "[Primeira" + "Parte]"
  const raw = text.replace(/\r/g, '').split('\n'), src = [];
  for (let i = 0; i < raw.length; i++) {
    const l = raw[i];
    if (/^\s*\[[^\]]*$/.test(l)) {
      const nx = raw[i + 1];
      if (nx != null && /^\s*[^\[\]]{1,24}\]\s*$/.test(nx)) { src.push(l.trim() + ' ' + nx.trim()); i++; continue; }
      src.push(l.trim() + ']'); continue;
    }
    if (/^\s*[^\[\]\s][^\[\]]{0,14}\]\s*$/.test(l) || /^\s*\]\s*$/.test(l)) continue; // sobra de título partido ("  s]")
    src.push(l);
  }
  const kinds = src.map(lineKind);
  const nextReal = i => { for (let j = i + 1; j < src.length; j++) if (kinds[j] !== 'blank') return j; return -1; };
  const nearTab = i => (i > 0 && kinds[i - 1] === 'tab') || (i + 1 < src.length && kinds[i + 1] === 'tab');
  const keep = [];
  let inTab = false;
  src.forEach((l, i) => {
    const k = kinds[i];
    if (k === 'section') { inTab = /^\[\s*(tab|tablatura|solo|riff|dedilhado)\b/i.test(l.trim()); if (inTab) return; }
    if (inTab) {
      // dentro de um bloco de tablatura: só pula o que é tablatura; letra de verdade encerra o bloco
      if (k === 'tab' || k === 'blank' || k === 'note') return;
      const n = nextReal(i);
      if (k === 'chord' && n >= 0 && kinds[n] === 'tab') return;
      if (k === 'lyric' && nearTab(i)) return;
      inTab = false;
    }
    if (k === 'tab' || k === 'note') return;
    if (k === 'lyric' && nearTab(i)) return;
    if (k === 'lyric' && JUNK_RE.test(l)) return;
    if (k === 'chord') { const n = nextReal(i); if (n >= 0 && kinds[n] === 'tab') return; }
    keep.push(k === 'lyric' && LABEL_LINE_RE.test(l) ? '[' + l.trim().replace(/[:()]/g, '') + ']' : l);
  });
  // tira títulos de parte que ficaram sem nada embaixo
  const ks = keep.map(lineKind), out = [];
  keep.forEach((l, i) => {
    if (ks[i] === 'section') { let j = i + 1; while (j < keep.length && ks[j] === 'blank') j++; if (j >= keep.length || ks[j] === 'section') return; }
    out.push(l);
  });
  return out.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
}

/* ---------- Renderização da cifra (HTML) ---------- */
function renderSheet(text, o) {
  if (o && o.clean) text = cleanText(text);
  const lines = text.replace(/\r/g, '').split('\n');
  const seq = chordSeq(text);
  let idx = 0;
  return lines.map(line => {
    const kind = lineKind(line);
    if (kind === 'blank') return '<div class="ln blank"> </div>';
    if (kind === 'section') return '<div class="ln sec">' + esc(line.trim().slice(1, -1)) + '</div>';
    if (kind === 'note') return '<div class="ln note">' + esc(line.trim().replace(/^>\s?/, '')) + '</div>';
    if (kind === 'tab') return '<div class="ln tab">' + esc(line) + '</div>';
    if (kind === 'lyric') return '<div class="ln ly">' + esc(line) + '</div>';
    let html = '', col = 0, m;
    const re = /\S+/g;
    while ((m = re.exec(line))) {
      const tok = m[0];
      let target = m.index;
      if (col > 0 && target < col + 1) target = col + 1;
      html += ' '.repeat(Math.max(0, target - col)); col = Math.max(col, target);
      if (CHORD_RE.test(tok)) {
        const r = mapChord(tok, seq[idx + 1], o); idx++;
        html += '<b class="ch' + (r.changed ? ' chg' : '') + '" data-real="' + esc(r.real) + '" data-orig="' + esc(r.orig) +
          '" data-disp="' + esc(r.disp) + '" data-next="' + esc(seq[idx] || '') + '">' + esc(r.disp) + '</b>';
        col += r.disp.length;
      } else if (LABEL_RE.test(tok) && col <= tok.length + 1) { html += '<i class="lbl">' + esc(tok) + '</i>'; col += tok.length; }
      else { html += esc(tok); col += tok.length; }
    }
    return '<div class="ln cl">' + html + '</div>';
  }).join('');
}

/* ---------- Diagrama SVG ---------- */
function diagram(f, label) {
  const xs = i => 16 + i * 14, top = 26, gap = 17;
  const pos = f.filter(v => v != null && v > 0);
  const maxF = pos.length ? Math.max(...pos) : 0, minF = pos.length ? Math.min(...pos) : 0;
  const base = maxF <= 5 ? 1 : minF;
  let s = '<svg class="dg" viewBox="0 0 100 124" role="img" aria-label="' + esc(label || 'acorde') + '">';
  for (let i = 0; i <= 5; i++) s += '<line x1="16" x2="86" y1="' + (top + i * gap) + '" y2="' + (top + i * gap) + '" class="fret"/>';
  if (base === 1) s += '<rect x="15" y="' + (top - 3) + '" width="72" height="4" class="nut"/>';
  else s += '<text x="3" y="' + (top + gap * 0.7) + '" class="bf">' + base + '</text>';
  for (let i = 0; i < 6; i++) s += '<line y1="' + top + '" y2="' + (top + 5 * gap) + '" x1="' + xs(i) + '" x2="' + xs(i) + '" class="str"/>';
  // pestana
  if (minF > 0) {
    const idxs = f.map((v, i) => v === minF ? i : -1).filter(i => i >= 0);
    const a = idxs[0], b = idxs[idxs.length - 1];
    if (idxs.length >= 3 && f.slice(a, b + 1).every(v => v != null && v >= minF)) {
      s += '<rect x="' + (xs(a) - 6) + '" y="' + (top + (minF - base + 0.5) * gap - 6) + '" width="' + (xs(b) - xs(a) + 12) + '" height="12" rx="6" class="dot"/>';
    }
  }
  f.forEach((v, i) => {
    if (v == null) s += '<text x="' + xs(i) + '" y="18" class="mk">×</text>';
    else if (v === 0) s += '<circle cx="' + xs(i) + '" cy="14" r="4" class="open"/>';
    else s += '<circle cx="' + xs(i) + '" cy="' + (top + (v - base + 0.5) * gap) + '" r="6" class="dot"/>';
  });
  return s + '</svg>';
}

/* ---------- Importação ---------- */
function isChordPro(src) { return /\{\s*(title|t|artist|key|soc|start_of_chorus|c|comment)\s*[:}]/i.test(src) || /\[[A-G][^\]\s]{0,9}\][A-Za-zÀ-ú]/.test(src); }
function fromChordPro(src) {
  const meta = {}, out = [];
  src.replace(/\r/g, '').split('\n').forEach(l => {
    const d = l.match(/^\s*\{\s*([\w_]+)\s*(?::\s*(.*?))?\s*\}\s*$/);
    if (d) {
      const k = d[1].toLowerCase(), v = d[2] || '';
      if (k === 'title' || k === 't') meta.title = v;
      else if (k === 'artist' || k === 'subtitle' || k === 'st') meta.artist = meta.artist || v;
      else if (k === 'key') meta.key = v;
      else if (k === 'tempo') meta.bpm = parseInt(v, 10) || undefined;
      else if (/^(c|comment|ci|comment_italic)$/.test(k)) out.push('[' + v + ']');
      else if (k === 'soc' || k === 'start_of_chorus') out.push('[Refrão]');
      else if ((k === 'sov' || k === 'start_of_verse') && v) out.push('[' + v + ']');
      return;
    }
    if (/\[[^\]]+\]/.test(l)) {
      let ch = '', ly = '', last = 0, m;
      const re = /\[([^\]]+)\]/g;
      while ((m = re.exec(l))) {
        ly += l.slice(last, m.index); last = re.lastIndex;
        const p = ly.length, pos = Math.max(p, ch.length ? ch.length + 1 : 0);
        if (pos > p) ly += ' '.repeat(pos - p);
        ch = ch.padEnd(pos) + m[1];
      }
      ly += l.slice(last);
      out.push(ch.replace(/\s+$/, ''));
      if (ly.trim()) out.push(ly.replace(/\s+$/, ''));
    } else out.push(l);
  });
  return { meta, text: out.join('\n') };
}
function cleanCifra(src, meta) {
  const out = [];
  src.replace(/\r/g, '').replace(/\t/g, '    ').replace(/\u00a0/g, ' ').replace(/[\u200b\u200c\u200d\ufeff]/g, '').split('\n').forEach(l => {
    const tom = l.match(/^\s*tom:\s*([A-G][#b]?m?)\b/i);
    if (tom) { if (!meta.key) meta.key = tom[1]; return; }
    if (/capotraste\s+n[ao]\s+\d+/i.test(l) && !/^\s*>/.test(l)) { out.push('> ' + l.trim()); return; }
    out.push(l.replace(/\s+$/, ''));
  });
  while (out.length && !out[0].trim()) out.shift();
  while (out.length && !out[out.length - 1].trim()) out.pop();
  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}
function prepareImport(src, meta) {
  meta = meta || {};
  let text = src;
  if (isChordPro(src)) { const r = fromChordPro(src); Object.keys(r.meta).forEach(k => { if (!meta[k]) meta[k] = r.meta[k]; }); text = r.text; }
  text = cleanCifra(text, meta);
  if (!meta.key) meta.key = guessKey(text);
  const chordLines = text.split('\n').filter(l => lineKind(l) === 'chord').length;
  return { text, meta, chordLines };
}

/* ---------- Página do Cifra Club (uma música escolhida pela pessoa) ---------- */
const CC_URL = /^\s*(https?:\/\/)?(www\.|m\.)?cifraclub\.com(\.br)?\/[^\s]+\s*$/i;
function decodeEnt(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp|#39);/gi, (m, e) => {
    const k = e.toLowerCase();
    if (k[0] === '#') return String.fromCodePoint(k[1] === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
    return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" }[k] || m;
  });
}
function parseCifraClub(html) {
  const pres = html.match(/<pre[\s\S]*?<\/pre>/gi) || [];
  if (!pres.length) return null;
  const pre = pres.sort((a, b) => b.length - a.length)[0];
  const text = decodeEnt(pre.replace(/<br\s*\/?>/gi, '\n').replace(/\n?<\/div>/gi, '\n').replace(/<[^>]+>/g, '')).replace(/[\u200b\u200c\u200d\ufeff]/g, '');
  const t = (html.match(/<title>([^<]*)<\/title>/i) || [])[1] || '';
  const tt = decodeEnt(t).trim();
  const ug = tt.match(/^(.*?)\s+(?:chords|tabs?|ukulele chords)\s+by\s+(.*?)\s*(?:@|\||$)/i);
  const parts = ug ? [ug[1], ug[2]] : tt.split(/\s+[-–|]\s+/).map(x => x.trim().replace(/\s*\((cifra|cifras|cifrada|simplificada|tablatura|letra)[^)]*\)\s*$/i, ''))
    .filter(x => x && !/^(cifra club|cifras(\.com\.br)?|cifra|ultimate.?guitar.*|letras(\.mus\.br)?|chords|tabs?)$/i.test(x));
  const tom = (html.match(/tom:\s*(?:<[^>]+>\s*)*([A-G][#b]?m?)\b/i) || [])[1] || '';
  return { title: parts[0] || '', artist: parts.slice(1).join(' - '), key: tom, text: text.replace(/\n+$/, '') };
}

const PZ = { cleanText, CC_URL, parseCifraClub, NAMES, PC, mod, nm, esc, CHORD_RE, lineKind, splitChord, transposeTok, qkey, parseChord, chordName, voicings, difficulty,
  DIFF_LABEL, simplify, simplifyPlain, subsFor, prettify, chordSeq, shapeOf, mapChord, analyze, levelLabel, guessKey, renderSheet, diagram,
  isChordPro, fromChordPro, cleanCifra, prepareImport };
if (typeof module !== 'undefined' && module.exports) module.exports = PZ; else root.PZ = PZ;
})(typeof window !== 'undefined' ? window : globalThis);
