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
  document.addEventListener('load', q => q.target.tagName === 'IMG' && q.target.src.startsWith(Y) && q.target.naturalWidth <= 120 && passa(q.target), true);

  // ---- video: niente si carica da YouTube finché non si tocca
  const lettore = (box, id, titolo) => { const i = $('img', box); if (i) box.style.background = `center/cover url("${i.src}")`; box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="${e(titolo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; };
  const finestra = () => {
    let d = $('#guarda'); if (d) return d;
    document.body.insertAdjacentHTML('beforeend', '<dialog id="guarda" aria-label="Video"><form method="dialog"><button class="bottone chiaro">Chiudi</button></form><div class="schermo"></div></dialog>');
    d = $('#guarda'); d.addEventListener('close', () => $('.schermo', d).innerHTML = ''); d.addEventListener('click', q => q.target === d && d.close());
    return d;
  };
  document.addEventListener('click', q => { const b = q.target.closest('[data-v]'); if (!b) return; const d = finestra(); lettore($('.schermo', d), b.dataset.v, b.dataset.t); d.showModal(); });

  // ---- promemoria nel calendario
  function avvisami(x) {
    const f = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
    const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DirectaSport//IT', 'BEGIN:VEVENT', `UID:${x.id}@directasport.it`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(new Date(x.quando))}`, `DTEND:${f(fine(x))}`,
      `SUMMARY:${nomi(x)} su DirectaSport`, `LOCATION:${(x.dove ?? '').replace(/,/g, '\\,')}`, `URL:https://youtu.be/${x.video}`, 'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Tra 15 minuti in diretta', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([t], { type: 'text/calendar' })), download: 'diretta-directasport.ics' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  // ---- pezzi
  const targa = x => { const s = stato(x); return s === 'adesso' ? '<span class="targa live">In diretta</span>' : `<span class="targa">${giorno(x.quando)}${s === 'prima' ? ' ore ' + ora(x) : ''}</span>`; };
  const conPunti = x => tt(nomi(x) + (x.punti ? ' ' + x.punti.join('-') : ''));
  const riga = (x, conGiorno) => { const s = stato(x);
    return `<li><a href="partita.html?id=${x.id}${coda}"><time${conGiorno ? ' class="giorno"' : ''} datetime="${x.quando}">${conGiorno ? giorno(x.quando) : ora(x)}</time><b>${conPunti(x)}</b><span>${e(x.gara)}${x.dove ? '<br>' + e(x.dove) : ''}</span><span class="fai">${s === 'adesso' ? '<span class="live">In diretta</span>' : s === 'prima' ? 'Apri' : 'Rivedi'}</span></a></li>`; };
  const notizia = n => `<a class="apre" href="articolo.html?id=${n.id}"><span class="foto"><img src="${e(n.fotoGrande)}" alt="" loading="lazy"></span><h3>${tt(n.titolo)}</h3><span class="data">${data(n.quando)}</span></a>`;
  const breve = n => `<li><a class="voce-notizia" href="articolo.html?id=${n.id}"><span class="foto"><img src="${e(n.foto)}" alt="" loading="lazy"></span><div><h3>${tt(n.titolo)}</h3><span class="data">${data(n.quando)}</span></div></a></li>`;
  const fotoVere = D.notizie.filter(n => n.foto && !/Locandina/i.test(n.fotoGrande));

  // ---- archivio
  let arch; const archivio = () => arch ??= fetch('dati/archivio.json').then(r => r.json());
  const piano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const cercaIn = (A, q) => { const p = piano(q).split(/\s+/).filter(Boolean); return A.filter(v => { v.k ??= piano(v.t); return p.every(z => v.k.includes(z)); }); };
  const scheda = v => `<li><button type="button" data-v="${v.id}" data-t="${e(v.t)}"><small>${data(v.d)}</small><b>${tt(v.t)}</b><span class="fai">Guarda</span></button></li>`;

  // ---- testata e piede
  const VOCI = [['index.html#societa', 'Società'], ['index.html#azienda', 'Aziende'], ['partite.html', 'Partite'], ['notizie.html', 'Notizie'], ['chi-siamo.html', 'Chi siamo']];
  const qui = location.pathname.split('/').pop() || 'index.html', h = $('.testata');
  h.innerHTML = `<div class="largo"><a class="marchio" href="index.html"><img src="logo.png" alt="DirectaSport, pagina iniziale" width="560" height="406"></a><nav aria-label="Principale"><ul class="voci">${VOCI.map(([l, t]) => `<li><a href="${l}"${l === qui ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></nav><div class="fine"><a class="lente" href="archivio.html" aria-label="Cerca nell’archivio">${LENTE}</a><a class="bottone" href="index.html#chiedi">Chiedi la diretta</a><button class="apri-menu" type="button">Menu</button></div></div>
  <dialog class="menu" aria-label="Menu"><div><button class="chiudi" type="button">Chiudi</button><nav aria-label="Menu">${[...VOCI, ['archivio.html', 'Archivio'], ['index.html#chiedi', 'Chiedi la diretta']].map(([l, t]) => `<a href="${l}">${t}</a>`).join('')}</nav></div></dialog>`;
  $('.apri-menu').onclick = () => $('dialog.menu').showModal();
  $$('dialog.menu .chiudi,dialog.menu a').forEach(b => b.addEventListener('click', () => $('dialog.menu').close()));
  $('.piede').innerHTML = `<div class="largo"><img src="logo.png" alt="DirectaSport" width="560" height="406" loading="lazy">
    <ul><li><a href="https://www.youtube.com/@DirectasportItTV">YouTube</a></li><li><a href="https://www.facebook.com/directasport">Facebook</a></li><li><a href="https://www.instagram.com/directasportlivetv/">Instagram</a></li><li><a href="chi-siamo.html#contatti">Contatti</a></li><li><a href="https://www.iubenda.com/privacy-policy/49575328">Privacy</a></li></ul>
    <div><p>SSD DirectaSport srl, via Oslo 7, 09129 Cagliari. Partita IVA 03598550923.</p><p>Testata iscritta al Tribunale di Cagliari, autorizzazione 1/2016. Direttore responsabile Mauro Farris.</p></div></div>`;

  // ---- pagine
  const P = {
    home() {
      // tre porte: chi sei decide dove vai
      const live = D.eventi.find(x => stato(x) === 'adesso'), nota = $('#porta-guarda small');
      if (live) { nota.textContent = 'In diretta ora: ' + nomi(live); $('#porta-guarda').href = `partita.html?id=${live.id}${coda}`; }

      // la diretta smontata: ogni voce ingrandisce il punto vero del fotogramma
      const Z = $('.lente-diretta img'), B = $$('.voci-diretta button');
      const sposta = (p, z) => Math.max((z - 1) * (p - 100), Math.min((z - 1) * p, 50 - p)); // porta il punto al centro senza uscire dalla foto
      const punta = b => { const [x, y, z] = b.dataset.z.split(',').map(Number), su = b.getAttribute('aria-pressed') === 'true';
        B.forEach(k => k.setAttribute('aria-pressed', k === b && !su)); Z.style.transform = su ? '' : `translate(${sposta(x, z)}%,${sposta(y, z)}%) scale(${z})`; Z.style.transformOrigin = `${x}% ${y}%`; };
      B.forEach(b => b.onclick = () => punta(b));

      // richiesta di diretta: il messaggio si scrive da solo
      const f = $('#modulo'), foglio = $('.foglio'), manda = $('#manda');
      const scrivi = () => { const v = Object.fromEntries(new FormData(f)), r = (s, d) => s?.trim() || d;
        const t = `Buongiorno, sono ${r(v.nome, '(il tuo nome)')} di ${r(v.societa, '(la tua società)')}. Vorremmo la diretta di una gara di ${v.sport.toLowerCase()} a ${r(v.dove, '(paese)')}${v.quando ? ', ' + F({ weekday: 'long', day: 'numeric', month: 'long' }, mezzo(v.quando)) : ''}. Ci dite come funziona?`;
        foglio.textContent = t; manda.href = 'mailto:info@directasport.it?subject=' + encodeURIComponent('Richiesta di diretta' + (v.societa?.trim() ? ', ' + v.societa.trim() : '')) + '&body=' + encodeURIComponent(t); };
      f.oninput = scrivi; f.onsubmit = q => q.preventDefault(); scrivi();
      $('.loghi').innerHTML = D.sponsor.map(s => `<li><a href="${e(s.link)}" rel="sponsored noopener" target="_blank"><img src="${e(s.logo)}" alt="${e(new URL(s.link).hostname.replace('www.', ''))}" loading="lazy"></a></li>`).join('');
    },
    partite() {
      const cres = [...D.eventi].reverse(), live = cres.filter(x => stato(x) === 'adesso').reverse(), prossima = cres.find(x => stato(x) === 'prima'), m = live[0] ?? prossima;
      if (m) $('#diretta').innerHTML = `<a class="largo${live[0] ? ' live' : ''}" href="partita.html?id=${m.id}${coda}"><span class="targa">${live[0] ? 'In diretta' : 'Prossima diretta, ' + giorno(m.quando).toLowerCase() + ' ore ' + ora(m)}</span><b>${e(nomi(m))}</b><span class="vai">${live[0] ? 'Guarda' : 'Apri'}</span></a>`;

      // tabellone: tocchi un risultato e i gol partono nel riquadro accanto
      const S = $('.sport'), L = $('.esiti'), V = $('.palco .schermo'), A = $('.gol .altri'), sport = [...new Set(D.highlights.map(x => x.fondo))].sort((a, b) => (a === 'pista') - (b === 'pista'));
      let scelto = '', tutti = false, su = D.highlights[0];
      S.innerHTML = '<button type="button" data-s="" aria-pressed="true">Tutti</button>' + sport.map(s => `<button type="button" data-s="${s}" aria-pressed="false">${NOMI[s]}</button>`).join('');
      const mostra = via => { V.innerHTML = `<button class="copri" type="button" aria-label="Guarda i gol di ${e(su.squadre.join(' - '))}">${img(fotogrammi(su.video), '')}<span class="bottone">${PLAY}Guarda i gol</span></button>`; const p = () => lettore(V, su.video, su.titolo); $('.copri', V).onclick = p; if (via) p(); };
      const elenco = () => { const H = D.highlights.filter(x => !scelto || x.fondo === scelto); A.hidden = tutti || H.length <= 6;
        L.innerHTML = (tutti ? H : H.slice(0, 6)).map(x => `<li><button type="button" data-h="${x.video}" aria-current="${x === su}">${x.squadre.map((q, k) => { const w = x.punti[k] > x.punti[1 - k] ? ' vince' : ''; return `<b class="${w}">${e(q)}</b><b class="n${w}">${x.punti[k]}</b>`; }).join('')}<small>${e(x.gara)}</small></button></li>`).join(''); return H; };
      L.onclick = q => { const b = q.target.closest('button'); if (!b) return; su = D.highlights.find(x => x.video === b.dataset.h); $$('button', L).forEach(z => z.setAttribute('aria-current', z === b)); mostra(true); };
      S.onclick = q => { const b = q.target.closest('button'); if (!b) return; scelto = b.dataset.s; tutti = false; $$('button', S).forEach(z => z.setAttribute('aria-pressed', z === b)); su = D.highlights.find(x => !scelto || x.fondo === scelto); elenco(); mostra(); };
      $('button', A).onclick = () => { tutti = true; const n = $$('li', L).length; elenco(); $$('button', L)[n]?.focus(); };
      elenco(); mostra();

      // calendario a giorni
      const G = $('.giorni'), R = $('.calendario .righe'), k = [...new Set(D.eventi.map(x => x.quando.slice(0, 10)))];
      G.innerHTML = k.map(z => `<button type="button" data-g="${z}">${F({ weekday: 'short' }, mezzo(z))}<b>${+z.slice(8)}</b>${F({ month: 'short' }, mezzo(z))}</button>`).join('');
      const vedi = z => { $$('button', G).forEach(b => b.setAttribute('aria-pressed', b.dataset.g === z)); R.innerHTML = D.eventi.filter(x => x.quando.startsWith(z)).map(x => riga(x)).join(''); };
      G.onclick = q => { const b = q.target.closest('button'); if (b) vedi(b.dataset.g); }; vedi(k[0]);

      // cerca
      const q = $('#squadra'), out = $('#trovati'), es = $('.esito'); let t;
      const vai = async () => { const v = q.value.trim(); if (v.length < 2) { es.textContent = ''; out.innerHTML = ''; return; }
        const r = cercaIn(await archivio(), v), anni = r.map(x => +x.d.slice(0, 4));
        es.innerHTML = r.length ? `${r.length.toLocaleString('it-IT')} video, dal ${Math.min(...anni)} al ${Math.max(...anni)}. <a class="link" href="archivio.html?cerca=${encodeURIComponent(v)}">Vedili tutti</a>` : `Nessun video con “${e(v)}”. Prova con il nome del paese.`;
        out.innerHTML = r.slice(0, 5).map(scheda).join(''); };
      q.oninput = () => { clearTimeout(t); t = setTimeout(vai, 180); }; q.form.onsubmit = z => { z.preventDefault(); vai(); };
      $('.pronte').onclick = z => { const w = z.target.closest('button'); if (w) { q.value = w.textContent; vai(); } };

    },
    partita() {
      const x = D.eventi.find(z => z.id == url.get('id')) ?? D.eventi[0], s = stato(x), B = $('.partita .schermo');
      document.title = nomi(x) + ', DirectaSport';
      B.innerHTML = `<button class="copri" type="button">${img(s === 'dopo' ? fotogrammi(x.video) : copertina(x.video), '')}<span class="bottone">${PLAY}${s === 'adesso' ? 'Guarda la diretta' : s === 'prima' ? 'Apri la diretta' : 'Rivedi'}</span></button>`;
      $('.copri').onclick = () => lettore(B, x.video, nomi(x));
      const righe = x.squadre && x.fondo !== 'ring' ? x.squadre.map((q, i) => `<span>${e(q)}${x.punti ? `<b>${x.punti[i]}</b>` : ''}</span>`).join('') : e(nomi(x));
      $('.partita .cosa').innerHTML = `${targa(x)}<h1>${righe}</h1><p>${e(x.gara)}. ${data(x.quando)}, ore ${ora(x)}.${x.dove ? ' ' + e(x.dove) + '.' : ''}</p>${s === 'prima' ? '<div class="azioni"><button class="bottone chiaro" type="button">Mettila in calendario</button></div>' : ''}`;
      $('.partita .azioni button')?.addEventListener('click', () => avvisami(x));
      const sq = x.squadre ?? [], stesse = D.eventi.filter(z => z !== x && z.squadre?.some(a => sq.includes(a)));
      const fila = (el, l) => { el.hidden = !l.length; $('.righe', el).innerHTML = l.map(z => riga(z, true)).join(''); };
      fila($('#stesse'), stesse.slice(0, 6)); fila($('#altre'), D.eventi.filter(z => z !== x && !stesse.includes(z)).slice(0, 8));
    },
    async archivio() {
      const A = await archivio(), q = $('#q'), s = $('#sport'), a = $('#anno'), f = $('#solo'), out = $('.trovati'), es = $('.esito'), b = $('#ancora');
      const conta = {}; A.forEach(v => conta[v.s] = (conta[v.s] ?? 0) + 1);
      s.innerHTML += Object.entries(conta).filter(z => z[1] > 3).sort((x, y) => y[1] - x[1]).map(([k]) => `<option>${e(k)}</option>`).join('');
      a.innerHTML += [...new Set(A.map(v => v.d.slice(0, 4)))].map(k => `<option>${k}</option>`).join('');
      q.value = url.get('cerca') ?? ''; s.value = url.get('sport') ?? ''; f.checked = url.has('highlights'); let r = [], n = 0;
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
