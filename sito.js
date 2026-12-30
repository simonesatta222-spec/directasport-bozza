(() => {
  const D = window.DATI, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tt = s => e(s).replace(/\d+-\d+/g, '<span class="nb">$&</span>'); // i risultati non vanno a capo
  const url = new URLSearchParams(location.search);
  // ?ora=2026-12-30T19:50 serve solo a provare la pagina in un altro momento
  const adesso = () => url.get('ora') ? new Date(url.get('ora')) : new Date();
  const coda = url.get('ora') ? '&ora=' + encodeURIComponent(url.get('ora')) : '';
  const NOMI = { calcio: 'Calcio', futsal: 'Futsal', basket: 'Basket', pallavolo: 'Pallavolo', pallamano: 'Pallamano', ring: 'Boxe e Muay Thai', tennistavolo: 'Tennistavolo', rugby: 'Rugby', acqua: 'Pallanuoto', pista: 'Altri sport' };
  const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 1.5v17l15-8.5z"/></svg>';
  const LENTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5.5 5.5"/></svg>';

  // ---- tempo
  const DURATA = { calcio: 120, futsal: 95, pallavolo: 135, basket: 115, pallamano: 95, ring: 210 };
  const fine = x => {
    const i = new Date(x.quando), base = /giovanile|esordienti|giovanissimi/i.test(x.titolo) ? 75 : DURATA[x.fondo] ?? 120;
    let f = new Date(+i + base * 6e4);
    for (const y of D.eventi) { const q = new Date(y.quando); if (y !== x && x.dove && y.dove === x.dove && q > i && q < f) f = q; }
    return f;
  };
  const stato = x => { const o = adesso(); return o < new Date(x.quando) ? 'prima' : o < fine(x) ? 'adesso' : 'dopo'; };
  const ora = x => x.quando.slice(11, 16);
  const F = (o, s) => new Intl.DateTimeFormat('it-IT', o).format(new Date(s));
  const data = s => F({ day: 'numeric', month: 'long', year: 'numeric' }, s);
  const mezzo = s => s.slice(0, 10) + 'T12:00';
  const distanza = s => { const a = adesso(), b = new Date(s); return Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); };
  const giorno = s => ({ '-1': 'Ieri', 0: 'Oggi', 1: 'Domani' }[distanza(s)]) ?? F({ day: 'numeric', month: 'short' }, s);
  const nomi = x => x.squadre ? x.squadre.join(x.fondo === 'ring' ? ' contro ' : ' - ') : x.nome;

  // ---- immagini: prova gli indirizzi in ordine (YouTube risponde con una figurina grigia da 120 px se manca)
  const Y = 'https://i.ytimg.com/vi/';
  const fotogrammi = (id, n = 2) => [`${Y}${id}/maxres${n}.jpg`, `${Y}${id}/hq${n}.jpg`, `${Y}${id}/maxresdefault.jpg`, `${Y}${id}/hqdefault.jpg`];
  const copertina = id => [`${Y}${id}/maxresdefault.jpg`, `${Y}${id}/hqdefault.jpg`];
  const img = (lista, attr = 'loading="lazy"') => `<img src="${e(lista[0])}" data-poi="${e(lista.slice(1).join('|'))}" alt="" ${attr}>`;
  const passa = i => { const l = (i.dataset.poi ?? '').split('|').filter(Boolean); if (!l.length) return; i.dataset.poi = l.slice(1).join('|'); i.src = l[0]; };
  document.addEventListener('error', q => q.target.tagName === 'IMG' && passa(q.target), true);
  document.addEventListener('load', q => q.target.tagName === 'IMG' && q.target.src.startsWith(Y) && (q.target.naturalWidth <= 120 ? passa(q.target) : q.target.parentElement.classList.toggle('cartello', !!q.target.closest('.quadri') && /default\.jpg/.test(q.target.src))), true);

  // ---- video: niente si carica da YouTube finché non si tocca
  const lettore = (box, id, titolo) => { const i = $('img', box); if (i) box.style.background = `center/cover url("${i.src}")`; box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="${e(titolo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; };
  const finestra = () => {
    let d = $('#guarda'); if (d) return d;
    document.body.insertAdjacentHTML('beforeend', '<dialog id="guarda" aria-label="Video"><form method="dialog"><button class="bottone chiaro">Chiudi</button></form><div class="schermo"></div></dialog>');
    d = $('#guarda'); d.addEventListener('close', () => $('.schermo', d).innerHTML = ''); d.addEventListener('click', q => q.target === d && d.close());
    return d;
  };
  document.addEventListener('click', q => { const b = q.target.closest('[data-v]'); if (!b) return; const d = finestra(); lettore($('.schermo', d), b.dataset.v, b.dataset.t); d.showModal(); });

  // passando sopra una partita già giocata scorrono tre fotogrammi veri del video
  if (!fermo && matchMedia('(hover:hover)').matches) {
    let t; const via = b => { clearInterval(t); const i = $('img', b); if (i?.dataset.base) i.src = i.dataset.base; };
    document.addEventListener('mouseover', q => {
      const b = q.target.closest?.('[data-frame]'); if (!b || b.contains(q.relatedTarget)) return;
      const i = $('img', b), id = b.dataset.frame; if (!i.naturalWidth) return; i.dataset.base = i.src;
      const l = [1, 3, 2].map(n => Object.assign(new Image(), { src: `${Y}${id}/maxres${n}.jpg` })); let k = 0;
      clearInterval(t); t = setInterval(() => { const p = l[k++ % 3]; if (p.naturalWidth > 120) i.src = p.src; }, 850);
      b.addEventListener('mouseleave', () => via(b), { once: true });
    });
  }

  // ---- promemoria nel calendario
  function avvisami(x) {
    const f = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
    const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DirectaSport//IT', 'BEGIN:VEVENT', `UID:${x.id}@directasport.it`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(new Date(x.quando))}`, `DTEND:${f(fine(x))}`,
      `SUMMARY:${nomi(x)} su DirectaSport`, `LOCATION:${(x.dove ?? '').replace(/,/g, '\\,')}`, `URL:https://youtu.be/${x.video}`, 'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Tra 15 minuti in diretta', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([t], { type: 'text/calendar' })), download: 'diretta-directasport.ics' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  // ---- pezzi
  const targa = x => { const s = stato(x); return s === 'adesso' ? '<span class="targa live">In diretta</span>' : `<span class="targa">${giorno(x.quando)}${s === 'prima' ? ' ' + ora(x) : ''}</span>`; };
  const tessera = x => { const s = stato(x);
    return `<li><a class="tessera" href="partita.html?id=${x.id}${coda}"${s === 'dopo' ? ` data-frame="${x.video}"` : ''}><span class="foto">${img(s === 'dopo' ? fotogrammi(x.video) : copertina(x.video))}${targa(x)}</span><b>${e(nomi(x))}${x.punti ? ' ' + x.punti.join('-') : ''}</b><small>${e(x.gara)}</small></a></li>`; };
  const punteggio = v => `<span class="punti">${v.squadre.map((q, k) => { const w = v.punti[k] > v.punti[1 - k] ? ' vince' : ''; return `<span class="${w}">${e(q)}</span><span class="n${w}">${v.punti[k]}</span>`; }).join('')}</span>`;
  const gol = v => `<li><button class="tessera" type="button" data-v="${v.video}" data-t="${e(v.titolo)}" data-frame="${v.video}"><span class="foto">${img(fotogrammi(v.video))}</span>${punteggio(v)}<small>${e(v.gara)}</small></button></li>`;
  const notizia = n => `<a class="apre" href="articolo.html?id=${n.id}"><span class="foto"><img src="${e(n.fotoGrande)}" alt="" loading="lazy"></span><h3>${tt(n.titolo)}</h3><span class="data">${data(n.quando)}</span></a>`;
  const breve = n => `<li><a class="voce-notizia" href="articolo.html?id=${n.id}"><span class="foto"><img src="${e(n.foto)}" alt="" loading="lazy"></span><div><h3>${tt(n.titolo)}</h3><span class="data">${data(n.quando)}</span></div></a></li>`;
  const fotoVere = D.notizie.filter(n => n.foto && !/Locandina/i.test(n.fotoGrande));
  function fila(el, titolo, tessere, grandi) {
    el.hidden = !tessere.length; if (!tessere.length) return el.innerHTML = '';
    el.innerHTML = `<div class="testa"><h2>${titolo}</h2><div class="frecce"><button type="button" aria-label="Indietro"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button><button type="button" aria-label="Avanti"><svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg></button></div></div><ul class="rotaia${grandi ? ' grandi' : ''}">${tessere.join('')}</ul>`;
    const r = $('.rotaia', el), [a, b] = $$('.frecce button', el);
    const agg = () => { a.disabled = r.scrollLeft < 8; b.disabled = r.scrollLeft + r.clientWidth > r.scrollWidth - 8; $('.frecce', el).hidden = a.disabled && b.disabled; };
    a.onclick = () => r.scrollBy({ left: -r.clientWidth * .8, behavior: fermo ? 'auto' : 'smooth' }); b.onclick = () => r.scrollBy({ left: r.clientWidth * .8, behavior: fermo ? 'auto' : 'smooth' });
    r.addEventListener('scroll', agg, { passive: true }); addEventListener('resize', agg); agg();
  }

  // ---- archivio
  let arch; const archivio = () => arch ??= fetch('dati/archivio.json').then(r => r.json());
  const piano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const cercaIn = (A, q) => { const p = piano(q).split(/\s+/).filter(Boolean); return A.filter(v => { v.k ??= piano(v.t); return p.every(z => v.k.includes(z)); }); };
  const scheda = v => `<li><button class="tessera" type="button" data-v="${v.id}" data-t="${e(v.t)}"><span class="foto"><img src="${Y}${v.id}/mqdefault.jpg" alt="" loading="lazy"></span><b>${tt(v.t)}</b><small>${data(v.d)}</small></button></li>`;

  // ---- testata e piede
  const VOCI = [['index.html#partite', 'Partite'], ['index.html#highlights', 'Highlights'], ['archivio.html', 'Archivio'], ['notizie.html', 'Notizie'], ['chi-siamo.html', 'Chi siamo']];
  const qui = location.pathname.split('/').pop() || 'index.html', h = $('.testata');
  h.innerHTML = `<div class="largo"><a class="marchio" href="index.html"><img src="logo.png" alt="DirectaSport, pagina iniziale" width="560" height="406"></a><nav aria-label="Principale"><ul class="voci">${VOCI.map(([l, t]) => `<li><a href="${l}"${l === qui ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></nav><div class="fine"><a class="lente" href="archivio.html" aria-label="Cerca nell’archivio">${LENTE}</a><a class="bottone chiaro" href="sponsor.html">Diventa sponsor</a><button class="apri-menu" type="button">Menu</button></div></div>
  <dialog class="menu" aria-label="Menu"><div><button class="chiudi" type="button">Chiudi</button><nav aria-label="Menu">${[...VOCI, ['sponsor.html', 'Diventa sponsor']].map(([l, t]) => `<a href="${l}">${t}</a>`).join('')}</nav></div></dialog>`;
  $('.apri-menu').onclick = () => $('dialog.menu').showModal();
  $$('dialog.menu .chiudi,dialog.menu a').forEach(b => b.addEventListener('click', () => $('dialog.menu').close()));
  const riempi = () => h.classList.toggle('piena', scrollY > 30); addEventListener('scroll', riempi, { passive: true }); riempi();
  $('.piede').innerHTML = `<div class="largo"><img src="logo.png" alt="DirectaSport" width="560" height="406" loading="lazy">
    <ul><li><a href="https://www.youtube.com/@DirectasportItTV">YouTube</a></li><li><a href="https://www.facebook.com/directasport">Facebook</a></li><li><a href="https://www.instagram.com/directasportlivetv/">Instagram</a></li><li><a href="chi-siamo.html#contatti">Contatti</a></li><li><a href="https://www.iubenda.com/privacy-policy/49575328">Privacy</a></li></ul>
    <div><p>SSD DirectaSport srl, via Oslo 7, 09129 Cagliari. Partita IVA 03598550923.</p><p>Testata iscritta al Tribunale di Cagliari, autorizzazione 1/2016. Direttore responsabile Mauro Farris.</p></div></div>`;

  // ---- pagine
  const P = {
    home() {
      const cres = [...D.eventi].reverse(), live = cres.filter(x => stato(x) === 'adesso').reverse(), prossima = cres.find(x => stato(x) === 'prima');
      // apertura: la partita del momento, gli ultimi gol, la notizia con la foto migliore
      const quadri = [];
      const m = live[0] ?? prossima ?? D.eventi.find(x => x.squadre);
      const sm = stato(m);
      quadri.push({ foto: sm === 'dopo' ? fotogrammi(m.video) : copertina(m.video), targa: targa(m), titolo: nomi(m), righe: m.squadre?.map((s, i) => m.punti ? `${s}\u00a0${m.punti[i]}` : s), sotto: m.gara + (m.dove ? '. ' + m.dove : ''), link: `partita.html?id=${m.id}${coda}`, fai: sm === 'adesso' ? 'Guarda la diretta' : sm === 'prima' ? 'Vai alla partita' : 'Rivedi la partita', avvisa: sm === 'prima' && m });
      const g = D.highlights.find(z => z.fondo === 'calcio' && z.punti[0] + z.punti[1] > 4) ?? D.highlights[0];
      quadri.push({ foto: fotogrammi(g.video), targa: '<span class="targa">Highlights</span>', titolo: g.titolo, righe: g.squadre.map((s, i) => `${s}\u00a0${g.punti[i]}`), sotto: g.gara, video: g, fai: 'Guarda i gol' });
      fotoVere.filter(n => n.w >= 2000 && n.w / n.h < 1.8).slice(0, 2).forEach(n => quadri.push({ foto: [n.fotoGrande], targa: '<span class="targa">Notizie</span>', titolo: n.titolo, lungo: 1, sotto: data(n.quando), link: `articolo.html?id=${n.id}`, fai: 'Leggi' }));
      const Q = $('.quadri'), T = $('.apre-sito .cosa'), C = $('.cambia');
      Q.innerHTML = quadri.map((q, i) => `<div>${img(q.foto, i ? 'loading="lazy"' : 'fetchpriority="high"')}</div>`).join('');
      let qua = 0, giro, pausa = fermo;
      const metti = i => { qua = (i + quadri.length) % quadri.length; const q = quadri[qua];
        $$('div', Q).forEach((d, k) => d.classList.toggle('su', k === qua));
        T.innerHTML = `${q.targa}<h1${q.lungo ? ' class="lungo"' : ''}>${q.righe ? q.righe.map(e).join('<br>') : tt(q.titolo)}</h1><p>${e(q.sotto)}</p><div class="azioni">${q.video ? `<button class="bottone" type="button" data-v="${q.video.video}" data-t="${e(q.video.titolo)}">${PLAY}${q.fai}</button>` : `<a class="bottone" href="${q.link}">${/Leggi/.test(q.fai) ? '' : PLAY}${q.fai}</a>`}${q.avvisa ? '<button class="bottone scuro" type="button" data-avvisa>Mettila in calendario</button>' : ''}</div>`;
        $('[data-avvisa]', T)?.addEventListener('click', () => avvisami(q.avvisa));
        $$('[data-q]', C).forEach((b, k) => b.setAttribute('aria-current', k === qua)); };
      const IC = { ferma: '<svg viewBox="0 0 20 20"><path d="M4 2h4v16H4zM12 2h4v16h-4z"/></svg>', va: PLAY };
      C.innerHTML = quadri.map((q, i) => `<button type="button" data-q aria-label="${e(q.titolo)}"><i></i></button>`).join('') + `<button type="button" class="ferma"></button>`;
      const F0 = $('.ferma', C), segna = () => { F0.innerHTML = pausa ? IC.va : IC.ferma; F0.setAttribute('aria-label', pausa ? 'Fai scorrere' : 'Ferma lo scorrimento'); };
      const parti = () => { clearInterval(giro); if (!pausa) giro = setInterval(() => { if (!document.hidden && !$('.apre-sito').matches(':hover,:focus-within') && !$('dialog[open]')) metti(qua + 1); }, 7000); };
      $$('[data-q]', C).forEach((b, i) => b.onclick = () => { metti(i); parti(); }); F0.onclick = () => { pausa = !pausa; segna(); parti(); };
      segna(); metti(0); parti();

      // filtro per sport: cambia tutte le file della pagina
      const sport = [...new Set(D.eventi.map(x => x.fondo))].sort((a, b) => (a === 'pista') - (b === 'pista'));
      const S = $('.sport'); let scelto = '';
      S.innerHTML = `<button type="button" data-s="" aria-pressed="true">Tutti gli sport</button>` + sport.map(s => `<button type="button" data-s="${s}" aria-pressed="false">${NOMI[s]}</button>`).join('');
      const giorni = () => { const G = $('.giorni'), R = $('.righe'), E = D.eventi.filter(x => !scelto || x.fondo === scelto), k = [...new Set(E.map(x => x.quando.slice(0, 10)))];
        G.innerHTML = k.map(z => `<button type="button" data-g="${z}">${F({ weekday: 'short' }, mezzo(z))}<b>${+z.slice(8)}</b>${F({ month: 'short' }, mezzo(z))}</button>`).join('');
        const vedi = z => { $$('button', G).forEach(b => b.setAttribute('aria-pressed', b.dataset.g === z)); R.innerHTML = E.filter(x => x.quando.startsWith(z)).map(x => { const s = stato(x);
          return `<li><a href="partita.html?id=${x.id}${coda}"><time datetime="${x.quando}">${ora(x)}</time><b class="cond">${e(nomi(x))}</b><span>${e(x.gara)}${x.dove ? '<br>' + e(x.dove) : ''}</span><span class="fai">${s === 'adesso' ? '<span class="targa live">In diretta</span>' : s === 'prima' ? 'Apri' : 'Rivedi'}</span></a></li>`; }).join(''); };
        G.onclick = q => { const b = q.target.closest('button'); if (b) vedi(b.dataset.g); }; vedi(k[0]); };
      const disegna = () => { const E = D.eventi.filter(x => !scelto || x.fondo === scelto), ora1 = [...E.filter(x => stato(x) === 'adesso'), ...E.filter(x => stato(x) === 'prima').reverse()];
        fila($('#adesso'), E.some(x => stato(x) === 'adesso') ? 'In diretta' : 'Prossime dirette', ora1.length > 1 || scelto ? ora1.map(tessera) : []); // una sola partita: è già in apertura
        const H = D.highlights.filter(x => !scelto || x.fondo === scelto); fila($('#highlights'), 'Highlights', H.map(gol), true);
        // un torneo con dieci partite non deve occupare tutta la fila: al massimo tre per competizione
        const n = {}; fila($('#riviste'), 'Rivedi le partite', E.filter(x => stato(x) === 'dopo' && (n[x.gara.replace(/\s(Cat\.|G\d|S\d|Finale).*/, '')] = (n[x.gara.replace(/\s(Cat\.|G\d|S\d|Finale).*/, '')] ?? 0) + 1) <= 3).map(tessera));
        giorni(); };
      S.onclick = q => { const b = q.target.closest('button'); if (!b) return; scelto = b.dataset.s; $$('button', S).forEach(z => z.setAttribute('aria-pressed', z === b)); disegna(); };
      disegna();

      // cerca
      const q = $('#squadra'), out = $('#trovati'), es = $('.esito'); let t;
      const vai = async () => { const v = q.value.trim(); if (v.length < 2) { es.textContent = ''; out.innerHTML = ''; return; }
        const r = cercaIn(await archivio(), v), anni = r.map(x => +x.d.slice(0, 4));
        es.innerHTML = r.length ? `${r.length.toLocaleString('it-IT')} video, dal ${Math.min(...anni)} al ${Math.max(...anni)}. <a class="link" href="archivio.html?cerca=${encodeURIComponent(v)}">Vedili tutti</a>` : `Nessun video con “${e(v)}”. Prova con il nome del paese.`;
        out.innerHTML = r.slice(0, 4).map(scheda).join(''); };
      q.oninput = () => { clearTimeout(t); t = setTimeout(vai, 180); }; q.form.onsubmit = z => { z.preventDefault(); vai(); };
      $('.pronte').onclick = z => { const w = z.target.closest('button'); if (w) { q.value = w.textContent; vai(); } };

      const [a, ...r] = fotoVere; $('.prima-pagina').innerHTML = notizia(a) + `<ul>${r.slice(0, 5).map(breve).join('')}</ul>`;
      const folla = D.eventi.find(x => x.fondo === 'pallavolo') ?? D.eventi[0]; $('.societa .sfondo').innerHTML = img(fotogrammi(folla.video));
      $('.loghi').innerHTML = D.sponsor.map(s => `<li><a href="${e(s.link)}" rel="sponsored noopener" target="_blank"><img src="${e(s.logo)}" alt="${e(new URL(s.link).hostname.replace('www.', ''))}" loading="lazy"></a></li>`).join('');
    },
    partita() {
      const x = D.eventi.find(z => z.id == url.get('id')) ?? D.eventi[0], s = stato(x), B = $('.partita .schermo');
      document.title = nomi(x) + ', DirectaSport';
      B.innerHTML = `<button class="copri" type="button">${img(s === 'dopo' ? fotogrammi(x.video) : copertina(x.video), '')}<span class="bottone">${PLAY}${s === 'adesso' ? 'Guarda la diretta' : s === 'prima' ? 'Apri la diretta' : 'Rivedi'}</span></button>`;
      $('.copri').onclick = () => lettore(B, x.video, nomi(x));
      $('.partita .cosa').innerHTML = `${targa(x)}<h1>${e(nomi(x))}${x.punti ? ' ' + x.punti.join('-') : ''}</h1><p>${e(x.gara)}. ${data(x.quando)}, ore ${ora(x)}.${x.dove ? ' ' + e(x.dove) + '.' : ''}</p>${s === 'prima' ? '<div class="azioni"><button class="bottone scuro" type="button">Mettila in calendario</button></div>' : ''}`;
      $('.partita .azioni button')?.addEventListener('click', () => avvisami(x));
      const sq = x.squadre ?? [], stesse = D.eventi.filter(z => z !== x && z.squadre?.some(a => sq.includes(a)));
      fila($('#stesse'), 'Le stesse squadre', stesse.map(tessera)); fila($('#altre'), 'Altre partite', D.eventi.filter(z => z !== x && !stesse.includes(z)).slice(0, 10).map(tessera));
    },
    async archivio() {
      const A = await archivio(), q = $('#q'), s = $('#sport'), a = $('#anno'), f = $('#solo'), out = $('.trovati'), es = $('.esito'), b = $('#ancora');
      const conta = {}; A.forEach(v => conta[v.s] = (conta[v.s] ?? 0) + 1);
      s.innerHTML += Object.entries(conta).filter(z => z[1] > 3).sort((x, y) => y[1] - x[1]).map(([k]) => `<option>${e(k)}</option>`).join('');
      a.innerHTML += [...new Set(A.map(v => v.d.slice(0, 4)))].map(k => `<option>${k}</option>`).join('');
      q.value = url.get('cerca') ?? ''; f.checked = url.has('highlights'); let r = [], n = 0;
      const altri = () => { out.insertAdjacentHTML('beforeend', r.slice(n, n += 24).map(scheda).join('')); b.hidden = n >= r.length; };
      const vai = () => { r = cercaIn(A, q.value).filter(v => (!s.value || v.s === s.value) && (!a.value || v.d.startsWith(a.value)) && (!f.checked || /highlights/i.test(v.t))); n = 0; out.innerHTML = ''; es.textContent = r.length ? r.length.toLocaleString('it-IT') + ' video' : 'Nessun video trovato. Togli un filtro o prova con il nome del paese.'; altri(); };
      let t; q.oninput = () => { clearTimeout(t); t = setTimeout(vai, 180); }; [s, a, f].forEach(z => z.onchange = vai); b.onclick = altri; q.form.onsubmit = z => z.preventDefault(); vai();
    },
    notizie() { $('.elenco-notizie').innerHTML = D.notizie.filter(n => n.foto).slice(0, 24).map(n => `<li>${notizia(n)}</li>`).join(''); },
    articolo() {
      const n = D.notizie.find(z => z.id == url.get('id')) ?? D.notizie[0]; document.title = n.titolo + ', DirectaSport';
      $('.articolo').innerHTML = `<h1>${tt(n.titolo)}</h1><p class="data">${data(n.quando)}</p><figure><img src="${e(n.fotoGrande)}" alt=""></figure><div class="scritto">${n.corpo}</div>`;
      $('#ancora').innerHTML = fotoVere.filter(z => z !== n).slice(0, 4).map(breve).join('');
    },
    sponsor() {
      const x = D.highlights.find(z => z.squadre[0] === 'Villacidrese') ?? D.highlights[0], n = $('#azienda'), f = $('#logo'); let u;
      $('.prova .schermo').innerHTML = `<div class="copri">${img(fotogrammi(x.video), '')}</div><div class="grafica" aria-live="polite"></div>`;
      const segna = () => { const t = n.value.trim() || 'La tua azienda'; $('.grafica').innerHTML = u ? `<img src="${u}" alt="${e(t)}">` : `<span>${e(t)}</span>`; };
      n.oninput = segna; f.onchange = () => { if (u) URL.revokeObjectURL(u); u = f.files[0] ? URL.createObjectURL(f.files[0]) : null; segna(); }; segna();
    }
  };
  P[document.body.dataset.pagina]?.();
})();
