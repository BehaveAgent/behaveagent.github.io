// Animated figures of the documentation. All data come from saved BehaveAgent runs (js/data.js).
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = window.BA, calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = u => 1 - Math.pow(1 - clamp(u), 3), lerp = (a, b, u) => a + (b - a) * u;
const NOSE = '#e2465f', EAR = '#fdb535', BODY = '#00a0d2', TAIL = '#8a5cc2', KP = [NOSE, EAR, EAR, BODY, TAIL], BONES = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
const INK = '#10303d', PAPER = '#eaf5fa';

/* The first figure: request, labels, training, tracking, answer */
const stage = $('.stage');
if (stage) {
  const view = $('.view', stage), cv = $('canvas', stage), g = cv.getContext('2d'), film = $('video', stage), sheet = new Image(), still = new Image(), you = $('.say.you', stage), ba = $('.say.ba', stage), hold = $('.hold', stage), btns = $$('.steps button:not(.hold)', stage);
  sheet.src = view.dataset.labels; still.src = view.dataset.still;
  const T = [3.6, 9, 12.8, 21.4, 30], total = T[4], words = you.textContent, H = D.hero;      // scene limits in seconds
  let S = 0, dpr = 1, t = 0, last = 0, playing = !calm.matches, seen = true, raf = 0, shown = '';
  const fit = () => { dpr = Math.min(devicePixelRatio || 1, 2); S = view.clientWidth; cv.width = cv.height = Math.round(S * dpr); draw(); };
  const skeleton = (p, x, y, w, k = 1, r = 4.2) => {
    g.lineWidth = Math.max(1.4, r * .42); g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineCap = 'round';
    for (const [a, b] of BONES) { if (k * 5 <= Math.max(a, b)) continue; g.beginPath(); g.moveTo(x + p[a][0] * w, y + p[a][1] * w); g.lineTo(x + p[b][0] * w, y + p[b][1] * w); g.stroke(); }
    p.forEach((q, i) => { const s = ease(k * 5 - i); if (s <= 0) return; g.beginPath(); g.arc(x + q[0] * w, y + q[1] * w, r * (1 + .9 * (1 - s)) * Math.min(1, s * 1.4), 0, 7); g.fillStyle = KP[i]; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(16,48,61,.65)'; g.stroke(); });
  };
  const frame = (at, a = 1) => { const src = film.readyState > 1 ? film : still.complete && still.naturalWidth ? still : null; if (!src) return; g.globalAlpha = a; g.drawImage(src, 0, 0, S, S); g.globalAlpha = 1; };
  const seek = s => { if (film.readyState && Math.abs(film.currentTime - s) > .28 && !film.seeking) film.currentTime = s; };
  const grid = (u, fade = 1) => {
    const pad = S * .02, c = (S - pad * 2) / 5;
    for (let i = 0; i < 25; i++) {
      const k = clamp((u - i * .125) / .3); if (k <= 0) continue; const x = pad + i % 5 * c, y = pad + Math.floor(i / 5) * c, m = c * .03, z = (1 - ease(k)) * c * .16;
      g.globalAlpha = k * fade; if (sheet.complete && sheet.naturalWidth) g.drawImage(sheet, i % 5 * 224, Math.floor(i / 5) * 224, 224, 224, x + m + z, y + m + z, c - 2 * m - 2 * z, c - 2 * m - 2 * z);
      skeleton(D.labels25[i], x + m, y + m, c - 2 * m, clamp((u - i * .125 - .22) / .45), Math.max(2.6, S * .0062)); g.globalAlpha = 1;
    }
  };
  const rodent = (x, y, a, s, phase) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.fillStyle = INK; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-16, Math.sin(phase) * 5, -24, Math.sin(phase - 1) * 5); g.stroke(); g.beginPath(); g.ellipse(-2, 0, 9, 5.2, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(3, -4); g.quadraticCurveTo(10, -3, 13, 0); g.quadraticCurveTo(10, 3, 3, 4); g.fill(); g.fillStyle = BODY; g.beginPath(); g.arc(5, -4, 2.4, 0, 7); g.arc(5, 4, 2.4, 0, 7); g.fill(); g.fillStyle = NOSE; g.beginPath(); g.arc(13, 0, 1.3, 0, 7); g.fill(); g.restore(); };
  const path = (P, n, X, Y, w, col, lw) => { g.beginPath(); let pen = false; for (let i = 0; i < n; i++) { const p = P[i]; if (!p) { pen = false; continue; } const x = X + p[0] * w, y = Y + p[1] * w; pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; } g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };
  const font = (px, w = 700) => `${w} ${px}px "Schibsted Grotesk",system-ui,sans-serif`;
  const say = (el, on) => el.classList.toggle('off', !on);
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, S, S); g.fillStyle = PAPER; g.fillRect(0, 0, S, S);
    const s = T.findIndex(x => t < x), u = t - (s ? T[s - 1] : 0);
    say(you, s === 0 && u > .15); say(ba, s === 4 && u > 2.7);
    if (s === 0) { const n = Math.floor(clamp((u - .3) / 2.1) * words.length), w = words.slice(0, n) + (n < words.length ? '▏' : ''); if (w !== shown) { you.textContent = w; shown = w; } }
    if (s === 0) { frame(0); }
    else if (s === 1) { if (u < .5) frame(0, 1 - u * 2); grid(u - .2); }
    else if (s === 2) {
      grid(99, .11 + .89 * (1 - clamp(u / .5)));
      const k = ease(clamp((u - .3) / 2.6)), L = H.loss, n = Math.max(2, Math.floor(k * L.length)), hi = Math.max(...L), lo = Math.min(...L), x0 = S * .1, x1 = S * .92, y0 = S * .3, y1 = S * .84;
      g.beginPath(); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, i / (L.length - 1)), y = lerp(y0, y1, (hi - L[i]) / (hi - lo)); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.strokeStyle = '#cc6199'; g.lineWidth = Math.max(2.5, S * .006); g.lineJoin = 'round'; g.stroke();
      g.fillStyle = INK; g.font = font(S * .15); g.textBaseline = 'alphabetic'; g.textAlign = 'right'; g.fillText(Math.round(k * 91) + ' s', S * .93, S * .2);
      g.font = font(Math.max(14, S * .03), 600); g.fillText('of training on one GPU', S * .93, S * .255); g.textAlign = 'left'; g.fillText('Error on the labels', x0, S * .93); g.textAlign = 'right'; g.fillText('Training steps', x1, S * .93);
    }
    else if (s === 3) {
      const real = 4.6, dur = H.n / 25;
      if (u < real + .9) { const c = clamp(u, 0, dur - .1), i = Math.floor(c * 25), a = 1 - clamp((u - real) / .8); if (!playing) seek(c); frame(c, a);
        const P = H.kp; g.globalAlpha = a; g.beginPath(); for (let j = Math.max(0, i - 60); j <= i; j++) { const q = P[j][3]; j ? g.lineTo(q[0] * S, q[1] * S) : g.moveTo(q[0] * S, q[1] * S); } g.strokeStyle = NOSE; g.lineWidth = Math.max(2, S * .005); g.lineJoin = 'round'; g.stroke(); skeleton(P[i], 0, 0, S, clamp(u / .5), Math.max(3.4, S * .0085)); g.globalAlpha = 1; }
      if (u > real) { const a = clamp((u - real) / .8), k = clamp((u - real - .3) / 3), e = k * k * (3 - 2 * k), P = H.path, n = Math.max(1, Math.floor(e * P.length)); g.globalAlpha = a;
        g.strokeStyle = 'rgba(16,48,61,.35)'; g.lineWidth = 1.5; g.strokeRect(S * .13, S * .145, S * .755, S * .725);
        path(P, n, 0, 0, S, '#00a0d2', Math.max(1, S * .0024));
        let j = n - 1; while (j > 0 && !P[j]) j--; let b = Math.max(0, j - 2); while (b > 0 && !P[b]) b--; if (P[j]) rodent(P[j][0] * S, P[j][1] * S, P[b] ? Math.atan2(P[j][1] - P[b][1], P[j][0] - P[b][0]) : 0, S * .0021, u * 22);
        g.fillStyle = INK; g.font = font(S * .066); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(H.cum[Math.min(n, P.length) - 1].toLocaleString('en-US') + ' px', S * .13, S * .965); g.textAlign = 'right'; g.font = font(Math.max(14, S * .034), 600); const sec = Math.round(n * .2); g.fillText(`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} of 5:00 min`, S * .885, S * .962); g.globalAlpha = 1; }
    }
    else {
      const c = S * .212, x0 = S * .125, y0 = S * .035, rg = S * .262, col = { A: '#00a0d2', B: '#cc6199', C: '#18607c' };
      D.paths12.forEach((q, i) => { const r = Math.floor(i / 4), x = x0 + i % 4 * c, y = y0 + r * rg, k = ease((u - i * .06) / 2.2), w = c * .93; g.strokeStyle = 'rgba(16,48,61,.28)'; g.lineWidth = 1; g.strokeRect(x, y, w, w); path(q.p, Math.floor(k * q.p.length), x, y, w, col[q.g], Math.max(.7, S * .0014)); g.fillStyle = INK; g.font = font(Math.max(12, S * .023), 600); g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(Math.round(q.px * k).toLocaleString('en-US') + ' px', x, y + w + S * .008); });
      ['A', 'B', 'C'].forEach((l, r) => { g.fillStyle = col[l]; g.font = font(S * .075); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, S * .063, y0 + r * rg + c * .46); });
    }
    btns.forEach((b, i) => { b.style.setProperty('--p', clamp((t - T[i]) / (T[i + 1] - T[i]))); b.setAttribute('aria-current', s === i + 1); });
  }
  const tick = now => { raf = 0; if (!playing || !seen) return; const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; const before = t; t += dt; if (t >= total) t = 0;
    const s = T.findIndex(x => t < x), was = T.findIndex(x => before < x);
    if (s === 0 || s === 3) { if (s !== was || film.paused) { if (s !== was) film.currentTime = 0; film.play().catch(() => {}); } if (s === 3 && !film.seeking && film.readyState > 1 && t - T[2] < 4.4 && s === was) t = T[2] + film.currentTime; } else if (!film.paused) film.pause();
    draw(); raf = requestAnimationFrame(tick); };
  const start = () => { if (!raf && playing && seen) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const icon = () => { $('span', hold).textContent = playing ? 'Pause' : 'Play'; $('.pa', hold).toggleAttribute('hidden', !playing); $('.pl', hold).toggleAttribute('hidden', playing); };
  hold.addEventListener('click', () => { playing = !playing; if (!playing) film.pause(); icon(); start(); });
  btns.forEach((b, i) => b.addEventListener('click', () => { t = calm.matches || !playing ? T[i + 1] - .3 : T[i] + .01; if (i === 2) film.currentTime = 0; if (!playing) draw(); start(); }));
  new ResizeObserver(fit).observe(view); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) film.pause(); start(); }).observe(view);
  sheet.onload = draw; film.addEventListener('loadeddata', draw); film.addEventListener('seeked', draw); still.onload = draw; if (calm.matches) { t = total - .4; you.classList.add('off'); }
  document.fonts?.ready.then(draw); icon(); start();
  window.BA_stage = { at(x) { playing = false; t = x; icon(); film.pause(); draw(); }, play() { playing = true; start(); } };
}

/* The 6.3 hour run */
const gan = $('#gantt');
if (gan) {
  const Q = D.discovery, max = Q.total, pos = v => v / max * 100, bar = (s, e, c = '') => `<i class="${c}" data-s="${s}" data-e="${e}" style="left:${pos(s)}%;width:${pos(e - s)}%"></i>`;
  gan.innerHTML = `<div class="row survey"><span class="q">Surveys of the data</span><div class="lane">${Q.surveys.map(x => bar(...x)).join('')}</div><span class="out on"></span></div>` + Q.h.map(h => `<div class="row${h.follow ? ' follow' : ''}"><span class="q">${h.q}</span><div class="lane">${h.born === null ? '' : bar(h.born, h.end, 'life')}${h.bars.map(x => bar(...x)).join('')}</div><span class="out" data-o="${h.out}" data-t="${h.end ?? max}">${h.out}</span></div>`).join('') + '<div class="needle"></div>';
  const bars = $$('i[data-s]', gan).map(e => ({ e, s: +e.dataset.s, f: +e.dataset.e })), outs = $$('.out[data-t]', gan).map(e => ({ e, t: +e.dataset.t })), needle = $('.needle', gan), inp = $('#hour'), out = $('#hourout');
  const set = h => { bars.forEach(b => { b.e.style.transform = `scaleX(${clamp((h - b.s) / Math.max(.001, b.f - b.s))})`; }); outs.forEach(o => o.e.classList.toggle('on', h >= o.t - .002)); const l = $('.lane', gan); needle.style.left = l.offsetLeft + l.offsetWidth * h / max + 'px'; needle.hidden = h >= max - .001;
    const m = Math.round(h * 60); out.textContent = `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
  let run = false; inp.max = max; inp.addEventListener('input', () => { run = false; set(+inp.value); });
  const play = () => { run = true; const t0 = performance.now(), st = now => { if (!run) return; const k = clamp((now - t0) / 9000); inp.value = k * max; set(k * max); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); };
  inp.value = max; set(max); new ResizeObserver(() => set(+inp.value)).observe(gan);
  if (!calm.matches) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); play(); } }, { threshold: .3 }); io.observe(gan); }
}

/* Clips play only while they are visible */
for (const v of $$('.clip video')) { if (calm.matches) { v.controls = true; continue; } new IntersectionObserver(([e]) => e.isIntersecting ? v.play().catch(() => {}) : v.pause(), { threshold: .4 }).observe(v); }
}
