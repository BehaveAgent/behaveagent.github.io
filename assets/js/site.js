// Shared behavior: theme, search, copy buttons, reading position, message filter.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const single = document.body.dataset.build === 'single';   // all pages in one file, routed by #name
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Lights on and off */
const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const lamp = $('#lamp');
const paint = () => { const d = dark(); lamp.title = d ? 'Lights on' : 'Lights off'; lamp.setAttribute('aria-label', d ? 'Switch to the light theme' : 'Switch to the dark theme'); $('.sun', lamp).toggleAttribute('hidden', !d); $('.moon', lamp).toggleAttribute('hidden', d); };
const saved = store.get('ba-theme'); if (saved && !root.dataset.theme) root.dataset.theme = saved;
lamp.addEventListener('click', () => { root.dataset.theme = dark() ? 'light' : 'dark'; store.set('ba-theme', root.dataset.theme); paint(); });
new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); paint();

/* The mouse in the logo blinks now and then */
const logo = $('.top .logo');
const blink = () => { logo.classList.remove('blink'); void logo.offsetWidth; logo.classList.add('blink'); };
$('.brand').addEventListener('pointerenter', blink);
if (!calm.matches) (function again() { setTimeout(() => { if (!document.hidden) blink(); again(); }, 5000 + Math.random() * 6000); })();

/* Copy buttons */
document.addEventListener('click', async e => {
  const b = e.target.closest('.copy'); if (!b) return;
  const text = $('code', b.parentElement).textContent.replace(/\n$/, '');
  let ok = true;
  try { await navigator.clipboard.writeText(text); } catch {
    const r = document.createRange(); r.selectNodeContents($('code', b.parentElement)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ok = false;
  }
  const label = $('span', b); label.textContent = ok ? 'Copied' : 'Selected'; if (ok) b.classList.add('ok');
  clearTimeout(b.t); b.t = setTimeout(() => { b.classList.remove('ok'); label.textContent = 'Copy'; }, 1900);
});

/* Enlarge a screenshot */
const zoom = $('#zoom');
document.addEventListener('click', e => { const s = e.target.closest('.shot'); if (!s || !zoom) return; const i = $('img', s); $('img', zoom).src = i.src; $('img', zoom).alt = i.alt; zoom.showModal(); });
zoom?.addEventListener('click', () => zoom.close());

/* Table labels on phones */
for (const t of $$('.page table.stack')) { const h = $$('thead th', t).map(x => x.textContent); for (const r of $$('tbody tr', t)) [...r.cells].forEach((c, i) => { if (i && h[i]) c.dataset.l = h[i]; }); }

/* Search */
const box = $('#search'), field = $('#search input'), hits = $('#hits');
const link = (p, id) => single ? '#' + (id || p) : (document.body.dataset.root || '') + 'docs/' + p + '.html' + (id ? '#' + id : '');
const openSearch = () => { box.showModal(); field.select(); find(); };
$('.find').addEventListener('click', openSearch);
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); } else if (e.key === '/' && !e.target.closest('input,textarea') && !box.open) { e.preventDefault(); openSearch(); } });
box.addEventListener('click', e => { if (e.target === box || e.target.closest('a')) box.close(); });
let sel = 0;
function find() {
  const q = field.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean), idx = window.BA_SEARCH || [];
  let list;
  if (!words.length) list = idx.filter(x => !x.i).map(x => ({ x, s: 0 }));
  else {
    const at = (s, w) => { const i = s.indexOf(w); return i < 0 ? 0 : i === 0 || /[^a-z0-9]/.test(s[i - 1]) || new RegExp('[^a-z0-9]' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(s) ? 1 : .3; };   // the start of a word counts more
    const score = all => idx.map(x => { let s = 0; const h = x.h.toLowerCase(), p = x.t.toLowerCase(), b = x.b.toLowerCase();
      for (const w of words) { const a = at(h, w) * 12 + at(p, w) * 4 + at(b, w) * 3; if (!a && all) return null; s += a; }
      if (words.length > 1) { if (h.includes(q)) s += 14; if (b.includes(q)) s += 8; } return s > 1.5 ? { x, s } : null; }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 24);
    list = score(true); if (list.length < 3 && words.length > 1) list = [...list, ...score(false).filter(y => !list.some(z => z.x === y.x))].slice(0, 12);
  }
  sel = 0;
  const re = words.length ? new RegExp('(' + words.map(w => esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi') : null;
  const hl = s => re ? esc(s).replace(re, '<mark>$1</mark>') : esc(s);
  if (!list.length) { hits.innerHTML = `<li class="nohit">${document.getElementById('mouse-svg').innerHTML}<div>No page contains <b>${esc(field.value)}</b>. Try one word of the message, or <a href="https://github.com/alms93/BehaveAgent/issues">ask on GitHub</a>.</div></li>`; return; }
  hits.innerHTML = list.map(({ x }, n) => { let b = x.b; if (words.length) { const at = b.toLowerCase().indexOf(words[0]); if (at > 60) b = '… ' + b.slice(b.lastIndexOf(' ', at - 40) + 1); }
    return `<li><a href="${link(x.p, x.i)}" class="${n ? '' : 'on'}"><b>${hl(x.h)}</b>${x.i ? esc(x.t) + '. ' : ''}${hl(b.length > 130 ? b.slice(0, b.lastIndexOf(' ', 130)) + ' …' : b)}</a></li>`; }).join('');
}
field.addEventListener('input', find);
field.addEventListener('keydown', e => { const a = $$('a', hits); if (!a.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); a[sel]?.classList.remove('on'); sel = (sel + (e.key === 'ArrowDown' ? 1 : a.length - 1)) % a.length; a[sel].classList.add('on'); a[sel].scrollIntoView({ block: 'nearest' }); }
  if (e.key === 'Enter') { e.preventDefault(); a[sel]?.click(); } });

/* Navigation on small screens */
const side = $('.side');
$('.menu')?.addEventListener('click', e => { const o = side.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); });

/* A mouse runs along the page outline and shows where you are */
let live = null;
function outline(page) {
  const links = $$('.toc a', page), heads = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean), trail = $('.toc .trail', page);
  if (!links.length || !trail) { live = null; return; }
  live = { page, links, heads, trail, y: -1, now: -1 };
  update();
}
let stop;
function update() {
  const bar = $('.progress');
  if (bar && getComputedStyle(bar).display !== 'none') {
    const m = document.scrollingElement, p = Math.min(1, m.scrollTop / Math.max(1, m.scrollHeight - innerHeight)), w = bar.clientWidth - 30, x = 8 + p * w, last = +bar.dataset.x || 0;
    if (Math.abs(x - last) > .5) { bar.style.setProperty('--x', x + 'px'); bar.style.setProperty('--turn', x > last ? '90deg' : '-90deg'); $('i', bar).style.width = x + 'px'; bar.dataset.x = x; bar.classList.add('run'); clearTimeout(stop); stop = setTimeout(() => bar.classList.remove('run'), 220); }
  }
  if (!live) return;
  let n = 0; live.heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 150) n = i; });
  if (innerHeight + scrollY >= document.scrollingElement.scrollHeight - 4) n = live.heads.length - 1;
  if (n === live.now) return;
  const a = live.links[n], y = a.offsetTop + a.offsetHeight / 2 - live.trail.offsetTop, down = y >= live.y;
  live.links.forEach((l, i) => i === n ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  live.trail.style.setProperty('--turn', down ? '180deg' : '0deg'); live.trail.style.setProperty('--y', y + 'px'); $('i', live.trail).style.height = y + 'px';
  const t = live.trail; t.classList.add('run'); clearTimeout(t.t); t.t = setTimeout(() => t.classList.remove('run'), 640);
  live.y = y; live.now = n;
}
addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
addEventListener('resize', () => { if (live) live.now = -1; update(); });

/* Troubleshooting: find a message */
for (const f of $$('.issues')) {
  const page = f.closest('.page'), inp = $('input', f), out = $('p', f), items = $$('.issue', page).map(el => ({ el, text: el.textContent.toLowerCase().replace(/\s+/g, ' ') }));
  const heads = $$('h2', page);
  const run = () => {
    const q = inp.value.toLowerCase().replace(/\s+/g, ' ').trim(), words = q.split(' ').filter(w => w.length > 2 && !['the', 'and', 'for', 'not', 'with', 'does', 'was', 'are', 'this', 'that', 'from', 'have', 'has', 'when'].includes(w));
    if (!q) { items.forEach(i => { i.el.hidden = false; i.el.classList.remove('hot'); }); heads.forEach(h => h.hidden = false); page.classList.remove('filtered'); out.textContent = `${items.length} problems and solutions`; return; }
    const sc = items.map(i => i.text.includes(q) ? 99 : words.length ? words.filter(w => i.text.includes(w)).length / words.length : 0), top = Math.max(...sc), keep = sc.map(s => s > 0 && s >= Math.min(top, .99) * .75);
    items.forEach((i, n) => { i.el.hidden = !keep[n]; i.el.classList.toggle('hot', keep[n] && sc[n] === top); }); heads.forEach(h => h.hidden = true);
    const c = keep.filter(Boolean).length; out.textContent = c ? `${c} ${c === 1 ? 'entry fits' : 'entries fit'}` : 'No entry fits. Try fewer words, or see “Report a problem” at the end of the page.';
    if (!c) heads.forEach(h => h.hidden = false);
  };
  inp.addEventListener('input', run); run();
}

/* Settings: filter the table */
for (const f of $$('.filter')) {
  const page = f.closest('.page'), inp = $('input', f), out = $('p', f), groups = $$('.set', page), rows = $$('.set tbody tr', page).map(el => ({ el, text: el.textContent.toLowerCase() }));
  const run = () => { const w = inp.value.toLowerCase().split(/\s+/).filter(Boolean); let c = 0; rows.forEach(r => { const k = w.every(x => r.text.includes(x)); r.el.hidden = !k; c += k; }); groups.forEach(g => g.hidden = !$$('tbody tr', g).some(r => !r.hidden)); out.textContent = `${c} of ${rows.length} settings`; };
  inp.addEventListener('input', run); run();
}

/* Field potentials with a point that follows the signal */
for (const box of $$('[data-lfp]')) {
  const d = window.BA?.lfp; if (!d) continue;
  const svg = $('svg', box), W = 1000, H = +box.dataset.lfp, half = H / 2, keys = [['mPFC', 'var(--rose)', 'Prefrontal cortex'], ['BLA', 'var(--teal)', 'Basolateral amygdala']];
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none');
  const max = Math.max(...d.mPFC.map(Math.abs), ...d.BLA.map(Math.abs));
  const pts = keys.map(([k], r) => d[k].map((v, i) => [i / (d[k].length - 1) * W, half * r + half / 2 - v / max * half * .46]));
  svg.innerHTML = keys.map(([, c], r) => `<polyline points="${pts[r].map(p => p.map(v => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="${c}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`).join('');
  const dots = keys.map(([, c]) => { const i = document.createElement('i'); i.style.cssText = `position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:${c};outline:3px solid var(--soft)`; box.firstElementChild.append(i); return i; });
  box.firstElementChild.style.position = 'relative';
  const put = u => dots.forEach((el, r) => { const p = pts[r][Math.floor(u * (pts[r].length - 1))]; el.style.left = p[0] / W * 100 + '%'; el.style.top = p[1] / H * 100 + '%'; });
  put(.62); if (calm.matches) continue;
  let on = false; const step = t => { if (!on) return; put(t / 12000 % 1); requestAnimationFrame(step); };
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(step); }).observe(box);
}

/* Pages: one file per page, or all in one file with #name */
if (single) {
  const pages = $$('.page'), home = $('#home'), docs = $('.docs'), title = document.title;
  const go = first => {
    const id = decodeURIComponent(location.hash.slice(1)); let el = id && document.getElementById(id);
    if (id === 'main') return;
    const page = el?.closest?.('.page');
    if (page) {
      home.hidden = true; docs.hidden = false; $('.progress').hidden = false; document.body.classList.remove('home');
      pages.forEach(p => p.hidden = p !== page); side.classList.remove('open');
      $$('.side a').forEach(a => a.hash === '#' + page.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      document.title = $('h1', page).textContent + ', BehaveAgent documentation';
      outline(page); el === page ? scrollTo(0, 0) : el.scrollIntoView();
    } else {
      docs.hidden = true; home.hidden = false; $('.progress').hidden = true; document.body.classList.add('home'); document.title = title; live = null;
      if (el && home.contains(el)) el.scrollIntoView(); else if (!first) scrollTo(0, 0);
    }
    $$('.top nav a').forEach(a => a.toggleAttribute('aria-current', !!page && a.hash === '#' + page.id));
    dispatchEvent(new Event('ba-view'));
  };
  addEventListener('hashchange', () => go(false)); go(true);
} else { const p = $('.page'); if (p) outline(p); }
}
