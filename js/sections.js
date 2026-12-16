// sections.js: the one-pager as a run of sections.
//  - a soft snap: scrolling stays free (a fast scroll is still the time-lapse), and when it comes to rest
//    the page settles on the nearest section; arrow keys, Page Up/Down and Space step one section;
//  - a slim index on the left edge, one mark per section, the current one lit.
// The hand-over between sections (sink and rise) lives in main.js with the other scroll motion.

function cardFor(el, i) {
  const h = el.querySelector('h1, h3, h2:not(.kicker)') || el.querySelector('h2');
  const kicker = el.querySelector('.kicker');
  const st = el.querySelector('.statement, .lead, .strand-text, .contact-note');
  let title = (el.getAttribute('aria-label') || h?.textContent || '').trim();
  if (el.matches('.s--hero')) title = 'The idea';
  else if (el.querySelector('.strand-title')) title = el.querySelector('.strand-title').textContent.trim();
  else if (kicker) title = kicker.textContent.replace(/^Studio:\s*/, 'Studio · ').trim();
  else if (el.matches('.s--strands-intro')) title = 'The work';
  let line = (el.matches('.s--hero') || el.matches('.s--strands-intro') ? h : st)?.textContent.replace(/\s+/g, ' ').trim() || '';
  if (el.matches('.s--team')) line = [...el.querySelectorAll('.person-name')].map((n) => n.textContent.trim()).join(' and ');
  if (el.matches('.s--contact')) line = [...el.querySelectorAll('.mails span')].map((n) => n.textContent.trim()).join(' · ');
  if (line.length > 150) line = line.slice(0, line.lastIndexOf(' ', 146)) + ' …';
  return { title, line, n: String(i + 1).padStart(2, '0') };
}

export function createSections({ sections, lenis, reduce, touch }) {
  const H = () => innerHeight;
  const top = (s) => s.el.getBoundingClientRect().top;
  const scrollTo = (el, immediate) => {
    const y = el.getBoundingClientRect().top + scrollY;
    if (lenis) lenis.scrollTo(y, { duration: immediate ? 0 : 1.1, immediate: !!immediate, lock: true, force: true, onComplete: () => { snapping = false; target = -1; } });
    else scrollTo.native(y, immediate);
  };
  scrollTo.native = (y, immediate) => window.scrollTo({ top: y, behavior: immediate || reduce ? 'auto' : 'smooth' });
  const nowIndex = () => {
    let best = 0, d = Infinity;
    sections.forEach((s, i) => { const t = Math.abs(top(s) - 0); if (t < d) { d = t; best = i; } });
    // the section that holds the middle of the screen wins over a nearer top edge
    const mid = sections.findIndex((s) => { const r = s.el.getBoundingClientRect(); return r.top <= H() * 0.5 && r.bottom > H() * 0.5; });
    return mid >= 0 ? mid : best;
  };
  const busy = () => document.documentElement.classList.contains('editing')
    || document.activeElement?.closest?.('#gh, [contenteditable], input, textarea, select');

  // ----- soft snap
  let snapping = false; let idle = 0;
  function settle() {
    // a finger's own momentum is the best scroll a phone has: no snap there, it would fight the fling
    if (touch || reduce || busy() || snapping) return;
    const h = H();
    // resting places: every section's top, and for a section taller than the screen also its end
    const stops = [];
    for (const s of sections) {
      const r = s.el.getBoundingClientRect();
      stops.push(r.top);
      if (r.height > h * 1.05) {
        if (r.top < 0 && r.bottom > h) return; // reading inside a tall section: leave it be
        stops.push(r.bottom - h);
      }
    }
    const d = stops.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a), Infinity);
    if (Math.abs(d) < 2 || !isFinite(d)) return;
    snapping = true;
    const y = scrollY + d;
    if (lenis) lenis.scrollTo(y, { duration: 1.1, lock: true, onComplete: () => (snapping = false) });
    else { scrollTo.native(y); setTimeout(() => (snapping = false), 900); }
  }
  const onScroll = () => { clearTimeout(idle); idle = setTimeout(settle, 220); };
  if (lenis) lenis.on('scroll', onScroll); else addEventListener('scroll', onScroll, { passive: true });

  function step(dir) {
    const i = nowIndex(); const r = sections[i].el.getBoundingClientRect();
    // a section taller than the screen is read through first
    if (dir > 0 && r.bottom > H() + 8 && r.top < -8 || dir > 0 && r.height > H() * 1.08 && r.bottom > H() + 8) {
      const y = scrollY + Math.min(H() * 0.85, r.bottom - H());
      return lenis ? lenis.scrollTo(y, { duration: 0.9 }) : scrollTo.native(y);
    }
    if (snapping && target >= 0) return go(target + dir);
    go((Math.abs(r.top) > 8 && dir < 0) ? i : i + dir);
  }
  let target = -1; // where a run of key presses is heading, so presses during the travel add up
  function go(j) {
    j = Math.max(0, Math.min(sections.length - 1, j));
    target = j;
    snapping = true; scrollTo(sections[j].el);
    if (!lenis) setTimeout(() => (snapping = false), 900);
  }

  // ----- the index on the edge
  const cards = sections.map((s, i) => cardFor(s.el, i));
  const rail = document.createElement('nav');
  rail.className = 'rail'; rail.setAttribute('aria-label', 'Sections');
  rail.innerHTML = '<ol></ol>';
  const ol = rail.firstChild;
  cards.forEach((c, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rail-mark';
    const t = document.createElement('span'); t.className = 'rail-label'; t.textContent = c.title;
    b.setAttribute('aria-label', `${c.n} ${c.title}`); b.append(t);
    b.addEventListener('click', () => go(i));
    li.append(b); ol.append(li);
  });
  document.body.append(rail);
  const marks = [...rail.querySelectorAll('.rail-mark')];
  function mark(i) { marks.forEach((m, j) => (j === i ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current'))); }

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (busy()) return;
    if (document.activeElement && document.activeElement !== document.body && /^(BUTTON|A)$/.test(document.activeElement.tagName) && (e.key === ' ' || e.key === 'Enter')) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) { e.preventDefault(); step(-1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(sections.length - 1); }
  });

  return { mark };
}
