// Landing page: one line starts at the video, leads from the labels of three species to their tracks, loops through learning, branches into a Discovery run and becomes a brain signal,
// then circles an error, frames the app and ends as the cursor of the install command.
// All data come from saved recordings and BehaveAgent runs (js/data.js). The layout is plain CSS.
// The line is computed from the positions of the elements marked with data-at.
{
const box = document.getElementById('line');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), n = v => v.toFixed(1);
if (box) {
const { line: L, rearing: R, lfp: F, discovery: DISC } = window.BA, svg = $('.thread', box);
const KP = ['#e2465f', '#fdb535', '#fdb535', '#00a0d2', '#8a5cc2'], BONES = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
const INK = 'var(--ink)', BLUE = 'var(--blue)', ROSE = 'var(--rose)', TEAL = 'var(--teal)', RED = 'var(--red)', GOLD = 'var(--gold)';
const LANES = { H1: -5, H2: -4, H9: -3, H6: -2, H7: -1, H3: 1, H4: 2, H5: 3, H8: 4, H11: 5, H12: 6 };   // side branches of the Discovery run; a follow-up continues the lane of its parent
const taught = R['Taught once']['R1c_teach_on/02_S1'], naive = R['Experienced, untaught']['U3_untaught_on/02_S1'], rater = R['Human raters']['Rater 1'], T0 = 20, T1 = 80;

/* Geometry */
const poly = P => 'M' + P.map(p => n(p[0]) + ' ' + n(p[1])).join('L');
const smooth = P => P.slice(1).reduce((s, c, i) => { const b = P[i], a = P[i - 1] || b, d = P[i + 2] || c; return s + `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (d[0] - b[0]) / 6)} ${n(c[1] - (d[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`; }, `M${n(P[0][0])} ${n(P[0][1])}`);
const route = (P, r) => {   // straight runs with round corners
  let s = `M${n(P[0][0])} ${n(P[0][1])}`;
  for (let i = 1; i < P.length - 1; i++) { const [a, b, c] = [P[i - 1], P[i], P[i + 1]], d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(r, d1 / (i > 1 ? 2 : 1), d2 / (i < P.length - 2 ? 2 : 1)) || .01;
    s += `L${n(b[0] - (b[0] - a[0]) / (d1 || 1) * q)} ${n(b[1] - (b[1] - a[1]) / (d1 || 1) * q)}Q${n(b[0])} ${n(b[1])} ${n(b[0] + (c[0] - b[0]) / (d2 || 1) * q)} ${n(b[1] + (c[1] - b[1]) / (d2 || 1) * q)}`; }
  return s + `L${n(P.at(-1)[0])} ${n(P.at(-1)[1])}`;
};
const at = name => { const o = box.getBoundingClientRect(), e = $(`[data-at=${name}]`, box).getBoundingClientRect(); return { x: e.left - o.left, y: e.top - o.top, w: e.width, h: e.height, r: e.right - o.left, b: e.bottom - o.top }; };
const steps = (rule, x, w, y, h) => {   // wall rearing as steps, between the two conditions while the switch moves
  const cuts = [...new Set([...taught, ...naive].flat())].sort((a, b) => a - b), on = (list, t) => list.some(([a, b]) => t >= a && t < b), X = t => x + (t - T0) / (T1 - T0) * w;
  let P = [[x, y]], last = 0;
  cuts.forEach((c, i) => { const m = (c + (cuts[i + 1] ?? T1)) / 2, v = Math.max(on(taught, m) * rule, on(naive, m) * (1 - rule)); if (v !== last) { P.push([X(c), y - last * h], [X(c), y - v * h]); last = v; } });
  return poly([...P, [x + w, y]]);
};

/* Build the line. Each part: name, color, path, seconds at full speed, page range in which scrolling draws it */
let parts = [], rule = 1, G = 0, goal = 0, raf = 0, before = 0, geo;
const els = {};
function build() {
  const W = box.clientWidth, pad = parseFloat(getComputedStyle(box).paddingLeft), slim = matchMedia('(max-width:1000px)').matches, off = Math.min(36, pad * .56), lo = pad - off, hi = W - pad + off, R1 = slim ? 18 : 44;
  svg.setAttribute('viewBox', `0 0 ${W} ${box.clientHeight}`);
  const A = at('promo'), P = at('trio'), E = at('rear'), S = at('lfp'), Q = at('proof'), V = at('frame'), C = at('prompt');
  // small mouse next to the first title
  const xs = L.body.map(p => p[0]), ys = L.body.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), tx = Math.max(...L.tail.map(p => p[0])) - x0, ty = L.tail.at(-1)[1] - y0;
  const N = at('mouse'), O = at('loop'), D = at('disc'), key = at('key'), tiny = W < 660;
  const bw = Math.max(...xs) - x0, k = Math.min(N.w / tx, N.h / ty) * (slim ? 1 : 1.12), M = p => [N.x + (p[0] - x0) * k, N.y + (p[1] - y0) * k];
  const kp = L.kp.map(M), body = L.body.map(M), base = kp[4], cut = body.map((p, i) => [Math.hypot(p[0] - base[0], p[1] - base[1]), i]).sort((a, b) => a[0] - b[0])[0][1];
  const ring = [...body.slice(cut), ...body.slice(0, cut)], skin = smooth([base, ...ring.slice(1, -1).filter((_, i) => i % 2 === 0), base]), tail = [base, ...L.tail.map(M)], end = tail.at(-1);
  // the learning loop next to the second title, the Discovery run in the third section
  const r0 = O.w / 2, cx = O.x + r0, cy = O.y + r0, arc = (x, y) => `A${n(r0)} ${n(r0)} 0 0 0 ${n(x)} ${n(y)}`;
  const loop = `M${n(cx + r0)} ${n(cy)}` + arc(cx, cy - r0) + arc(cx - r0, cy) + arc(cx, cy + r0) + arc(cx + r0, cy);
  const yt = D.y + 8, gap = Math.max(4, (key.y - 20 - yt) / 11), yd = yt + 5 * gap, tx0 = D.x + (slim ? 8 : 0), tx1 = D.r - 8, X = h => tx0 + h / DISC.total * (tx1 - tx0), dot = Math.min(6, gap * .36);
  const trunk = poly([[tx0, yd], [tx1, yd]]);
  let lane = 0, from = 0, twigs = '';
  DISC.h.forEach(h => { if (h.born === null) return; if (!h.follow) lane = LANES[h.id]; const y = yd + lane * gap, c = h.follow ? GOLD : TEAL, x = X(h.end);
    const d = h.follow ? poly([[X(from) + dot, y], [x - dot, y]]) : `M${n(X(.5))} ${n(yd)}C${n(X(.95))} ${n(yd)} ${n(X(.8))} ${n(y)} ${n(X(1.3))} ${n(y)}L${n(x - dot)} ${n(y)}`;
    twigs += `<path d="${d}" style="stroke:${c}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(dot)}" style="fill:${h.out === 'Supported' ? c : 'var(--bg)'};stroke:${c};stroke-width:2"/>`; from = h.end; });
  // from the labels to the tracks: between the two rows, on phones between the two columns
  const o = box.getBoundingClientRect(), [gr, tr] = ['.ground', '.track'].map(s => $('.trio ' + s, box).getBoundingClientRect()), cols = tr.left > gr.right, mx = (gr.right + tr.left) / 2 - o.left, my = gr.bottom - o.top + 28;
  const walk = cols ? [[mx, P.y - 20], [mx, P.b + 20]] : [[P.r, my], [slim ? lo : P.x - off, my]], a = walk[0], z = walk[1];
  const yb = E.b, hb = E.h, amp = Math.max(...F.mPFC.map(Math.abs)), lf = F.mPFC.map((v, i) => [S.x + i / (F.mPFC.length - 1) * S.w, S.y + S.h / 2 - v / amp * S.h * .48]);
  const words = i => { const s = $$(':scope > section', box)[i], o = box.getBoundingClientRect(), e = s.getBoundingClientRect(); return { y: e.top - o.top + parseFloat(getComputedStyle(s).paddingTop), b: e.bottom - o.top }; };
  const s2 = words(1), s3 = words(2), s4 = words(3), s5 = words(4), s6 = words(5);
  const top = poly([[A.x + 2, A.b + 20], [hi - R1, A.b + 20]]), link1 = route([[hi - R1, A.b + 20], [hi, A.b + 20], [hi, a[1]], a], R1);
  // the tail of the small mouse joins the line that comes back from the tracks
  const join = slim ? poly([end, [end[0] + .1, end[1]]]) : `M${n(end[0])} ${n(end[1])}C${n(end[0] - 3)} ${n(end[1] + 34)} ${n(z[0])} ${n(end[1] + 12)} ${n(z[0])} ${n(end[1] + 72)}L${n(z[0])} ${n(z[1])}`;
  const gx = slim ? lo : cx + r0, turn = P.b + Math.max(60, Math.min(s3.y - P.b, cy - r0 - 12 - P.b));
  const link2 = slim ? route(cols ? [z, [mx, P.b + 40], [lo, P.b + 40], [lo, cy]] : [z, [lo, cy]], R1)
    : `M${n(z[0])} ${n(z[1])}L${n(z[0])} ${n(P.b - 30)}C${n(z[0])} ${n(P.b + (turn - P.b) * .75)} ${n(gx)} ${n(P.b + (turn - P.b) * .3)} ${n(gx)} ${n(turn)}L${n(gx)} ${n(cy)}`;
  const down = route([[gx, cy], [gx, yb], [E.x, yb]], R1);
  const mid = (s3.b + s4.y) / 2, gd = slim ? lo : D.x - 40, link3 = route([[E.r, yb], [hi, yb], [hi, mid], [gd, mid], [gd, yd], [tx0, yd]], R1);
  const ly = S.y - 40, link4 = route([[tx1, yd], [hi, yd], [hi, ly], [lo, ly], [lo, lf[0][1]], lf[0]], R1);
  // the wrong nose: a loop around it, like the lens of a magnifier
  const nx = Q.x + Q.w * .592, ny = Q.y + Q.h * .699, r = Q.w * .075, e = lf.at(-1), low = (s5.b + s6.y) / 2;
  const link5 = route([e, [hi, e[1]], [hi, ny - r], [nx, ny - r]], R1) + `A${n(r)} ${n(r)} 0 0 0 ${n(nx)} ${n(ny + r)}A${n(r)} ${n(r)} 0 0 0 ${n(nx)} ${n(ny - r)}A${n(r)} ${n(r)} 0 0 0 ${n(nx - r)} ${n(ny)}`;
  const c = 14, link6 = route([[nx - r, ny], [nx - r, low], [lo, low], [lo, V.y + V.h * .4]], R1);
  const frame = `M${n(lo)} ${n(V.y + V.h * .4)}L${n(lo)} ${n(V.b - 18)}Q${n(lo)} ${n(V.b)} ${n(lo + 18)} ${n(V.b)}L${n(V.r - c)} ${n(V.b)}Q${n(V.r)} ${n(V.b)} ${n(V.r)} ${n(V.b - c)}L${n(V.r)} ${n(V.y + c)}Q${n(V.r)} ${n(V.y)} ${n(V.r - c)} ${n(V.y)}L${n(V.x + c)} ${n(V.y)}Q${n(V.x)} ${n(V.y)} ${n(V.x)} ${n(V.y + c)}L${n(V.x)} ${n(V.b)}C${n(V.x)} ${n(V.b + 26)} ${n(lo)} ${n(V.b + 6)} ${n(lo)} ${n(V.b + 40)}`;
  const uy = C.b + 5, link7 = route([[lo, V.b + 40], [lo, uy], [C.r + 9, uy]], Math.min(R1, 26)), cursor = `M${n(C.r + 9)} ${n(uy)}L${n(C.r + 9)} ${n(C.y - 1)}`;
  const mk = (name, color, d, sec, from, to) => ({ name, color, d, sec, from, to });
  parts = [
    mk('top', BLUE, top, .9, -9, -8), mk('link1', BLUE, link1, .9, A.b, N.y),
    mk('skin', INK, skin, .7, N.y, N.y + 20), mk('tail', INK, smooth(tail), .3, N.y + 20, N.y + 40), mk('join', slim ? INK : BLUE, join, slim ? .05 : .5, N.y + 40, N.y + 70),
    mk('walk', BLUE, poly(walk), 1.8, a[1], a[1] + P.h * .2), mk('link2', ROSE, link2, .9, P.b, cy), mk('loop', ROSE, loop, 1.1, cy, cy + 30), mk('down', ROSE, down, .5, cy + 30, yb - 40), mk('rear', ROSE, steps(rule, E.x, E.w, yb, hb), 1.3, yb - 40, yb + 60),
    mk('link3', TEAL, link3, .9, yb + 60, D.y), mk('trunk', TEAL, trunk, 1.9, D.y, D.b), mk('link4', TEAL, link4, .9, D.b, S.y), mk('lfp', TEAL, poly(lf), 1.6, S.y, S.b), mk('link5', RED, link5, .9, S.b, ny + r), mk('link6', INK, link6, .7, ny + r, V.y + V.h * .3),
    mk('frame', INK, frame, 1.1, V.y + V.h * .3, V.b), mk('link7', INK, link7, .7, V.b, uy), mk('cursor', INK, cursor, .3, uy, uy + 10)];
  if (!els.skin) {
    const NS = 'http://www.w3.org/2000/svg', add = (tag, cls, to = svg) => { const x = document.createElementNS(NS, tag); if (cls) x.setAttribute('class', cls); to.append(x); return x; };
    els.fill = add('path', 'skin'); els.clip = add('rect', '', add('clipPath')); els.clip.parentNode.id = 'grow'; els.twigs = add('g'); els.twigs.setAttribute('clip-path', 'url(#grow)'); els.twigs.style.setProperty('--w', 2); [...parts].reverse().forEach(p => { els[p.name] = add('path', p.name === 'cursor' ? 'cursor' : ''); });
    els.skin.style.setProperty('--w', 2.4); els.tail.style.setProperty('--w', 2.4);
    els.lfp.style.setProperty('--w', 2.4);
    els.bones = BONES.map(() => add('path', 'bone kp')); els.dots = KP.map(c => { const g = add('g', 'kp'), d = add('circle', '', g); d.setAttribute('fill', c); return g; });
    els.stops = ['Teach', 'Save', 'Reuse'].map(t => { const g = add('g', 'kp'), d = add('circle', '', g); d.setAttribute('r', 5.5); d.setAttribute('fill', ROSE); add('text', '', g).textContent = t; return g; });
    els.hours = add('g', 'kp'); add('text', '', els.hours).textContent = 'Hours';
    els.walker = add('g', 'walker'); els.walker.innerHTML = $('#mouse-svg').innerHTML.replace('<svg class="mouse" ', '<svg class="mouse" width="25" height="58" x="-12.5" y="-22" '); els.walker.style.opacity = 0;
  }
  els.fill.setAttribute('d', skin);
  BONES.forEach(([i, j], m) => els.bones[m].setAttribute('d', poly([kp[i], kp[j]])));
  const set = (e, o) => Object.entries(o).forEach(([a, v]) => e.setAttribute(a, v));
  els.dots.forEach((g, i) => set(g.firstChild, { cx: kp[i][0], cy: kp[i][1], r: 3.4 }));
  [[cx + r0, cy, 11, 5, 'start'], [cx, cy - r0, 0, -11, 'middle'], [cx - r0, cy, -11, 5, 'end']].forEach(([x, y, dx, dy, an], i) => { const [d, w] = els.stops[i].children; set(d, { cx: x, cy: y }); w.style.display = tiny ? 'none' : ''; set(w, { x: x + dx, y: y + dy, 'text-anchor': an }); });
  set(els.hours.firstChild, { x: tx1 + 4, y: yd + 23, 'text-anchor': 'end' });
  els.twigs.innerHTML = twigs; set(els.clip, { x: tx0 - 10, y: yt - 12, height: gap * 11 + 24, width: 0 });
  parts.forEach((p, i) => INDEX[p.name] = i);
  parts.reduce((m, p) => { p.from = Math.max(m, p.from); p.to = Math.max(p.from + 1, p.to); return p.to; }, -9);
  parts.forEach(p => { els[p.name].setAttribute('d', p.d); els[p.name].style.stroke = p.color; p.len = els[p.name].getTotalLength(); p.shown = -1; });
  geo = { E, yb, hb, run: tx1 - tx0 }; aim(); paint();
}

/* Draw as far as the reader has scrolled, never back */
const INDEX = {};
function aim() {
  const top = box.getBoundingClientRect().top, y = innerHeight * .8 - top, m = document.scrollingElement;
  if (box.closest('[hidden]')) return;
  let g = 0; parts.forEach((p, i) => { if (y > p.from) g = i + clamp((y - p.from) / (p.to - p.from)); });
  if (m.scrollTop + innerHeight >= m.scrollHeight - 8) g = parts.length;
  goal = Math.max(goal, g, calm.matches ? parts.length : 0); if (calm.matches) G = goal;
  if (!raf && G < goal) { before = performance.now(); raf = requestAnimationFrame(tick); }
}
function tick(now) {
  const dt = clamp((now - before) / 1000, 0, .05), i = Math.min(parts.length - 1, Math.floor(G)); before = now;
  G = Math.min(goal, G + dt / parts[i].sec * (1 + Math.max(0, goal - G - 1) * .9)); paint();
  raf = G < goal ? requestAnimationFrame(tick) : 0;
}
function paint() {
  parts.forEach((p, i) => { const u = clamp(G - i); if (u === p.shown) return; p.shown = u; const e = els[p.name]; e.style.visibility = u ? '' : 'hidden'; e.style.strokeDasharray = u < 1 ? `${p.len * u} ${p.len + 9}` : ''; });
  svg.classList.toggle('drawn', G >= INDEX.skin + .8); els.dots.forEach((d, i) => d.classList.toggle('on', G > INDEX.skin + .55 + i * .14)); els.bones.forEach(b => b.classList.toggle('on', G > INDEX.tail + .2));
  els.stops.forEach((s, i) => s.classList.toggle('on', G > INDEX.loop + .25 * (i + 1))); els.hours.classList.toggle('on', G > INDEX.trunk + .9);
  const grown = clamp(G - INDEX.trunk); els.clip.setAttribute('width', grown ? geo.run * grown + 20 : 0);
  els.cursor.classList.toggle('blink', G >= parts.length && !calm.matches);
  const u = clamp(G - INDEX.walk), w = els.walk, len = parts[INDEX.walk].len;
  if (u > 0) { const s = Math.max(6, u * len), p = w.getPointAtLength(s), q = w.getPointAtLength(s - 6); els.walker.setAttribute('transform', `translate(${n(p.x)} ${n(p.y)}) rotate(${n(Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI + 90)})`); }
  els.walker.style.opacity = u > 0 && G < INDEX.walk + 1.02 ? 1 : 0; els.walker.classList.toggle('run', u > 0 && u < 1);
}

/* Three species: five annotated frames land on a stack, the points appear on each one, then the finished stack stays still. It plays once, only while it is visible */
const CARD = 1.35, END = 5 * CARD, ease = u => 1 - (1 - clamp(u)) ** 3;
const stacks = $$('[data-points]', box).map((e, k) => {
  const { bones, colors, frames } = window.BA.species[e.dataset.points], src = $('img', e).src, r = colors.length < 9 ? 2.3 : 1.6;
  const cards = frames.map((P, i) => {
    const c = document.createElement('div'); c.className = 'card'; c.style.setProperty('--n', i); c.style.backgroundImage = `url("${src}")`; c.style.backgroundPosition = `${i * 25}% 0`;
    c.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${bones.map(([a, b]) => `<line data-n="${Math.max(a, b)}" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('')}${P.map(([x, y], j) => `<circle data-n="${j}" cx="${x}" cy="${y}" r="${r}" fill="${colors[j]}"/>`).join('')}</svg>`;
    e.append(c); return { c, marks: $$('[data-n]', c) };
  });
  const draw = t => cards.forEach(({ c, marks }, i) => {
    const land = i ? ease((t - i * CARD) / .5) : 1, u = clamp((t - i * CARD - .4) / .65);
    c.style.opacity = Math.min(1, land * 1.6); c.style.transform = land < 1 ? `translate(${n(10 * (1 - land))}%,${n(-8 * (1 - land))}%) rotate(${n(5 * (1 - land))}deg)` : '';
    marks.forEach(m => { m.style.opacity = clamp((u * (colors.length + 2) - m.dataset.n) / 2); });
  });
  draw(calm.matches ? END : 0); return { e, draw, t: -.25 * k, on: false };
});
let ran = 0, last = 0;
function run(now) {
  const dt = Math.min(.1, (now - last) / 1000); last = now; ran = 0;
  stacks.forEach(s => { if (s.on && s.t < END) { s.t += dt; s.draw(s.t); } });
  start();
}
function start() { if (!ran && !calm.matches && stacks.some(s => s.on && s.t < END)) ran = requestAnimationFrame(run); }
const near = new IntersectionObserver(list => { list.forEach(({ target, isIntersecting }) => { stacks.find(s => s.e === target).on = isIntersecting; }); if (!ran) last = performance.now(); start(); }, { threshold: .6 });
stacks.forEach(s => near.observe(s.e));
calm.addEventListener('change', () => { if (calm.matches) stacks.forEach(s => s.draw(s.t = END)); else { last = performance.now(); start(); } });
const seen = new IntersectionObserver(list => list.forEach(({ target: v, isIntersecting: on }) => { if (on && !calm.matches) v.play().catch(() => {}); else v.pause(); }), { threshold: .25 });
$$('.trio video', box).forEach(v => seen.observe(v));

/* The video at the top starts by itself, with sound if the browser allows it. Most browsers allow sound only after a click, a tap or a key,
   so there it starts silent and the sound comes on with the first one. It waits while it is off screen and stays paused if the visitor paused it */
const promo = $('#promo'); let mine = false;
if (promo) {
  const start = async () => { try { await promo.play(); } catch (e) { if (e.name !== 'NotAllowedError') return; promo.muted = true; wait(); promo.play().catch(() => {}); } };
  const wait = () => ['click', 'keydown'].forEach(k => document.addEventListener(k, sound, true)), done = () => ['click', 'keydown'].forEach(k => document.removeEventListener(k, sound, true));
  const sound = e => { if (e.target === promo || e.key === 'Escape') return; done(); promo.muted = false; if (!promo.paused) start(); };   // the player has its own sound button
  promo.addEventListener('volumechange', () => { if (!promo.muted) done(); });
  promo.addEventListener('playing', () => { mine = false; });
  promo.muted = false; if (calm.matches) { promo.autoplay = false; promo.pause(); } else start();
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !promo.paused) { mine = true; promo.pause(); } else if (e.isIntersecting && mine) start(); }, { threshold: .1 }).observe(promo);
}

/* The rule: the steps and the score change together */
$('#rater').innerHTML = rater.map(([a, b]) => `<i style="left:${(a - T0) / (T1 - T0) * 100}%;width:${(b - a) / (T1 - T0) * 100}%"></i>`).join('');
let turn; $$('#rule button').forEach(b => b.addEventListener('click', () => {
  const to = +b.dataset.v, from = rule, t0 = performance.now(); cancelAnimationFrame(turn); $$('#rule button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const go = now => { const k = calm.matches ? 1 : clamp((now - t0) / 520), e = 1 - (1 - k) ** 3; rule = from + (to - from) * e; $('#f1').textContent = (.08 + .61 * rule).toFixed(2);
    const p = parts[INDEX.rear]; els.rear.setAttribute('d', steps(rule, geo.E.x, geo.E.w, geo.yb, geo.hb)); p.len = els.rear.getTotalLength(); p.shown = -1; paint(); if (k < 1) turn = requestAnimationFrame(go); };
  turn = requestAnimationFrame(go);
}));

/* Desktop app or terminal */
const tabs = $$('[role=tab]', box), choose = i => tabs.forEach((x, j) => { x.setAttribute('aria-selected', j === i); x.tabIndex = j === i ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = j !== i; });
tabs.forEach((x, i) => { x.addEventListener('click', () => choose(i)); x.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { choose(1 - i); tabs[1 - i].focus(); } }); });

const fit = () => { if (box.clientWidth) build(); };
new ResizeObserver(fit).observe(box); document.fonts?.ready.then(fit); addEventListener('scroll', aim, { passive: true }); addEventListener('ba-view', fit);
}
}
