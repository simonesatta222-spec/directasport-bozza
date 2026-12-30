(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, lim = (x, a, b) => Math.min(b, Math.max(a, x));

  // apertura: la scritta scelta porta la sua foto; da sola cambia ogni 5 secondi
  const S = $$('.sport button'), F = $$('.apri .foto'); let qua = 0, giro;
  const metti = i => { if (i === qua) return; F.forEach((f, k) => { f.classList.toggle('prima', k === qua); f.classList.toggle('su', k === i); }); S.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); qua = i; };
  const parti = () => { clearInterval(giro); if (!calmo) giro = setInterval(() => { if (!document.hidden && scrollY < innerHeight * .6) metti((qua + 1) % S.length); }, 5000); };
  const suoi = $('#suoi'); // toccato uno sport, compare il bottone per i suoi video
  S.forEach((b, i) => b.onclick = () => { metti(i); clearInterval(giro); suoi.hidden = false; suoi.textContent = 'Video di ' + b.textContent.toLowerCase(); suoi.href = 'discipline.html?d=' + b.textContent.toLowerCase(); }); parti();

  // scorrimento: si entra nella parola, e i nomi delle società passano
  const H = $('.testata'), T = $('.taglio'), M = $('.maschera'), B = $('.maschera b'), I = $('.dentro'), N = $$('.nomi ul'); let chiesto;
  const scorri = () => { chiesto = 0; H.classList.toggle('piena', scrollY > innerHeight * .75); if (calmo) return;
    const r = T.getBoundingClientRect(), p = lim(-r.top / (r.height - innerHeight), 0, 1);
    if (r.top < innerHeight && r.bottom > 0) { const z = lim(p / .72, 0, 1); B.style.transform = `scale(${1 + z ** 3 * 16})`; M.style.opacity = 1 - lim((p - .5) / .2, 0, 1); I.style.opacity = lim((p - .66) / .14, 0, 1); I.style.transform = `translateY(${(1 - lim((p - .66) / .2, 0, 1)) * 40}px)`; }
    N.forEach((u, k) => { const q = u.parentElement.getBoundingClientRect(), v = (innerHeight - q.top) / (innerHeight + q.height); if (v > -.2 && v < 1.4) u.style.transform = `translateX(${k % 2 ? -34 + v * 24 : -v * 24}%)`; }); };
  addEventListener('scroll', () => chiesto ||= requestAnimationFrame(scorri), { passive: true }); addEventListener('resize', scorri); scorri();

  // aziende: il nome entra nella diretta, le voci ingrandiscono il punto vero
  const Z = $('.zoom'), V = $$('.voci button'), t = $('.targhetta'), a = $('#azienda');
  const sposta = (p, z) => Math.max((z - 1) * (p - 100), Math.min((z - 1) * p, 50 - p));
  const guarda = b => { V.forEach(k => k.setAttribute('aria-pressed', k === b)); if (!b) return Z.style.transform = ''; const [x, y, z] = b.dataset.z.split(',').map(Number); Z.style.transformOrigin = `${x}% ${y}%`; Z.style.transform = `translate(${sposta(x, z)}%,${sposta(y, z)}%) scale(${z})`; };
  V.forEach(b => b.onclick = () => guarda(b.getAttribute('aria-pressed') === 'true' ? null : b));
  a.oninput = () => { t.textContent = a.value.trim() || 'La tua azienda'; guarda(null); };

  // richiesta di diretta: il messaggio si scrive da solo
  const f = $('#modulo'), m = $('#manda');
  const scrivi = () => { const v = Object.fromEntries(new FormData(f)), o = (s, d) => s.trim() || d;
    const q = v.quando ? ', ' + new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(v.quando + 'T12:00')) : '';
    const x = `Buongiorno, sono ${o(v.nome, '(il tuo nome)')} di ${o(v.societa, '(la tua società)')}. Vorremmo la diretta di una gara di ${v.sport.toLowerCase()} a ${o(v.dove, '(paese)')}${q}. Ci dite come funziona?`;
    $('.foglio').textContent = x; m.href = 'mailto:info@directasport.it?subject=' + encodeURIComponent('Richiesta di diretta') + '&body=' + encodeURIComponent(x); };
  f.oninput = scrivi; f.onsubmit = q => q.preventDefault(); scrivi();
})();
