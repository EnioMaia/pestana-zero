// Palco Cifras – botão flutuante "Importar esta cifra"
(() => {
  const APP = 'https://eniomaia.github.io/pestana-zero/';
  const ORANGE = '#ff8a4c';
  let hiddenFor = '';
  let toastT = 0;

  const bestPre = () => {
    const ps = [...document.querySelectorAll('pre')].filter(p => p.textContent.trim().length > 40);
    return ps.sort((a, b) => b.textContent.length - a.textContent.length)[0] || null;
  };

  function toast(msg) {
    let t = document.getElementById('pzx-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'pzx-toast';
      t.style.cssText = `position:fixed;z-index:2147483647;left:0;right:0;margin:0 auto;width:max-content;max-width:90vw;bottom:24px;background:#1b1410;color:#fff;font:600 15px system-ui,sans-serif;padding:13px 20px;border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,.45);border:1px solid ${ORANGE}`;
      document.body.appendChild(t);
    }
    t.textContent = msg;
    clearTimeout(toastT);
    toastT = setTimeout(() => t.remove(), 3200);
  }

  addEventListener('message', e => {
    if (e.data && e.data.pz) {
      toast(e.data.pz);
      const b = document.getElementById('pzx-btn');
      if (b && /importad|salv|já/i.test(e.data.pz)) { b.dataset.done = location.href; paint(); }
    }
  });

  async function importNow() {
    const w = window.open('about:blank', 'pzq', 'width=460,height=340');
    toast('Importando para o Palco Cifras…');
    let h = '';
    try {
      const r = await (await fetch(location.href, { credentials: 'include' })).text();
      const m = r.match(/<pre[\s\S]*?<\/pre>/gi);
      if (m) h = m.sort((a, b) => b.length - a.length)[0];
    } catch (e) {}
    if (!h) { const p = bestPre(); if (p) h = p.outerHTML; }
    if (!h) { if (w) w.close(); toast('Abra a página de uma música primeiro'); return; }
    let ar = '', bc = [];
    document.querySelectorAll('script[type="application/ld+json"]').forEach(s => {
      try {
        const j = JSON.parse(s.textContent);
        if (j.byArtist && j.byArtist.name) ar = j.byArtist.name;
        if (j.itemListElement) bc = j.itemListElement.map(i => i.name || (i.item && i.item.name) || '');
      } catch (e) {}
    });
    const d = encodeURIComponent(JSON.stringify({ v: 4, ar, bc, url: location.href, h: '<title>' + document.title.replace(/</g, '') + '</title>' + h }));
    if (w) w.location.href = APP + '#quick:' + d;
    else window.open(APP + '#import:' + d, '_blank');
  }

  function paint() {
    const b = document.getElementById('pzx-btn');
    if (!b) return;
    const done = b.dataset.done === location.href;
    b.querySelector('span').textContent = done ? '✓ Importada' : 'Importar esta cifra';
    b.style.background = done ? '#2a2018' : ORANGE;
    b.style.color = done ? '#fff' : '#1b1410';
  }

  function ensure() {
    const want = !!bestPre() && hiddenFor !== location.href;
    let wrap = document.getElementById('pzx-wrap');
    if (!want) { if (wrap) wrap.remove(); return; }
    if (wrap) { paint(); return; }
    wrap = document.createElement('div');
    wrap.id = 'pzx-wrap';
    wrap.style.cssText = 'position:fixed;z-index:2147483646;right:18px;bottom:90px;display:flex;align-items:center;gap:6px;font:700 15px system-ui,sans-serif';
    wrap.innerHTML = `<button id="pzx-btn" title="Enviar esta cifra para o Palco Cifras" style="display:flex;align-items:center;gap:8px;border:0;cursor:pointer;padding:12px 18px;border-radius:999px;box-shadow:0 10px 28px rgba(0,0,0,.35);font:inherit"><b style="font-size:18px">♪</b><span></span></button><button id="pzx-x" title="Esconder nesta página" style="width:30px;height:30px;border-radius:50%;border:0;cursor:pointer;background:#1b1410;color:#fff;font:700 14px system-ui;box-shadow:0 6px 16px rgba(0,0,0,.3)">✕</button>`;
    document.body.appendChild(wrap);
    wrap.querySelector('#pzx-btn').addEventListener('click', importNow);
    wrap.querySelector('#pzx-x').addEventListener('click', () => { hiddenFor = location.href; ensure(); });
    paint();
  }

  ensure();
  let lastUrl = location.href, pend = 0;
  new MutationObserver(() => {
    if (pend) return;
    pend = setTimeout(() => {
      pend = 0;
      if (location.href !== lastUrl) { lastUrl = location.href; hiddenFor = ''; }
      ensure();
    }, 400);
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
