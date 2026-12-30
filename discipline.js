(async () => {
  const $ = s => document.querySelector(s), d = new URLSearchParams(location.search).get('d');
  const link = d && [...document.querySelectorAll('.tutte li a')].find(a => a.getAttribute('href') === '?d=' + d); if (!link) return;
  const nome = link.firstChild.textContent, FOTO = { calcio: 1, futsal: 1, basket: 1, pallavolo: 1, ciclismo: 1 };
  $('#tutte').hidden = true; $('#una').hidden = false; document.title = nome + ', DirectaSport'; $('.capo h1').textContent = nome;
  if (FOTO[d]) $('.capo .foto').src = `img/${d}-m.jpg`;
  const out = $('.righe'), es = $('.esito'), q = $('#cerca'), b = $('#ancora'), D = $('#video');
  const piano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), n = x => x.toLocaleString('it-IT');
  const data = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
  let V; try { const r = await fetch(`dati/${d}.json`); if (!r.ok) throw 0; V = await r.json(); } catch { es.textContent = 'I video non si sono caricati. Ricarica la pagina.'; b.hidden = true; return; }
  const anni = V.map(v => v[2].slice(0, 4)), a = anni.at(-1), z = anni[0];
  $('.capo .grande').textContent = `${n(V.length)} video, ${a === z ? 'tutti del ' + a : `dal ${a} al ${z}`}.`;
  let R, fin;
  const altri = () => { for (const [id, t, g] of R.slice(fin, fin += 30)) { const li = document.createElement('li'), k = document.createElement('button'), s = document.createElement('span'), c = document.createElement('b'); k.type = 'button'; s.textContent = data.format(new Date(g + 'T12:00')); c.textContent = t; k.append(s, c); k.onclick = () => apri(id, t); li.append(k); out.append(li); } b.hidden = fin >= R.length; };
  const filtra = () => { const w = piano(q.value.trim()).split(/\s+/); R = V.filter(v => { const t = piano(v[1]); return w.every(x => t.includes(x)); }); fin = 0; out.replaceChildren(); es.textContent = q.value.trim() ? (R.length ? R.length === 1 ? 'Un video trovato' : `${n(R.length)} video trovati` : `Nessun video con “${q.value.trim()}”. Prova con una parola sola.`) : ''; altri(); };
  const apri = (id, t) => { D.querySelector('b').textContent = t; D.querySelector('a').href = 'https://www.youtube.com/watch?v=' + id; D.querySelector('.tela').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; D.showModal(); };
  D.querySelector('button').onclick = () => D.close(); D.onclose = () => D.querySelector('.tela').replaceChildren();
  q.oninput = filtra; b.onclick = altri; filtra();
})();
