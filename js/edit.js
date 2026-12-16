// edit.js: text editing for the hosted review copy.
// Only lights up where the page runs as a Claude artifact with its shared database (window.claude.use('db')).
// Every text carries a content key (data-c="hero.headline", the same keys as content.md);
// an edit is saved as one document per key in the collection "edits": { key, text, original, at }.
// Locally there is no window.claude, so nothing here runs and the site is unchanged.

const KEY = (k) => k.replace(/\./g, '__');
const live = new Map(); // key -> saved text
const originals = new Map(); // key -> text as published

function nodes(key) {
  return [...document.querySelectorAll(`[data-c="${CSS.escape(key)}"]`)];
}

function put(key, text) {
  for (const el of nodes(key)) {
    const attr = el.dataset.cAttr;
    if (attr) el.setAttribute(attr, text);
    else if (el !== document.activeElement && el.textContent !== text) el.textContent = text;
  }
  for (const a of document.querySelectorAll(`[data-c-mailto="${CSS.escape(key)}"]`)) a.href = 'mailto:' + text;
}

function textOf(el) {
  return el.dataset.cAttr ? el.getAttribute(el.dataset.cAttr) || '' : el.textContent.replace(/\s+/g, ' ').trim();
}

async function getDb() {
  for (let i = 0; i < 40 && !window.claude?.use; i++) await new Promise((r) => setTimeout(r, 250));
  if (!window.claude?.use) return null;
  try { return await window.claude.use('db'); } catch { return null; }
}

function ui() {
  const bar = document.createElement('div');
  bar.className = 'ed';
  bar.innerHTML = '<button type="button" class="ed-btn" aria-pressed="false">Edit text</button><span class="ed-note" aria-live="polite"></span>';
  document.body.append(bar);
  return { btn: bar.querySelector('.ed-btn'), note: bar.querySelector('.ed-note') };
}

async function start() {
  document.querySelectorAll('[data-c]').forEach((el) => originals.set(el.dataset.c, textOf(el)));
  const db = await getDb();
  if (!db) return;

  const { btn, note } = ui();
  const say = (t) => { note.textContent = t; };
  const count = () => [...live].filter(([k, t]) => t !== originals.get(k)).length;
  const status = () => say(count() ? `${count()} text${count() === 1 ? '' : 's'} changed` : '');

  db.collection('edits').onSnapshot((snap) => {
    for (const d of snap.docs) {
      const v = d.data();
      if (typeof v?.key !== 'string' || typeof v?.text !== 'string') continue;
      live.set(v.key, v.text);
      put(v.key, v.text);
    }
    status();
  }, () => say('Edits could not be loaded'));

  const editable = () => [...document.querySelectorAll('main [data-c]:not([data-c-attr]), .top-nav [data-c]')];
  let on = false;

  async function save(el) {
    const key = el.dataset.c;
    const text = textOf(el);
    el.textContent = text;
    const before = live.has(key) ? live.get(key) : originals.get(key);
    if (!text) { el.textContent = before; return; }
    if (text === before) return;
    say('Saving…');
    try {
      await db.doc('edits/' + KEY(key)).set({ key, text, original: originals.get(key) || '', at: new Date().toISOString() });
      live.set(key, text);
      put(key, text);
      status();
    } catch {
      el.textContent = before;
      say('Not saved: you may only have view access');
    }
  }

  function onKey(e) {
    const el = e.target.closest('[data-c]');
    if (!el) return;
    if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
    if (e.key === 'Escape') {
      const k = el.dataset.c;
      el.textContent = live.has(k) ? live.get(k) : originals.get(k);
      el.blur();
    }
  }
  const onBlur = (e) => { const el = e.target.closest?.('[data-c]'); if (el && on) save(el); };
  const onClick = (e) => { if (on && e.target.closest('a, [role="tab"]')) e.preventDefault(); };

  btn.addEventListener('click', () => {
    on = !on;
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? 'Done' : 'Edit text';
    document.documentElement.classList.toggle('editing', on);
    for (const el of editable()) {
      if (on) {
        el.textContent = textOf(el); // undo the line split so the text edits as one run
        try { el.contentEditable = 'plaintext-only'; } catch { el.contentEditable = 'true'; }
        if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
        el.spellcheck = true;
      } else el.removeAttribute('contenteditable');
    }
    if (on) say('Click a text to change it. Enter saves, Esc undoes.');
    else status();
  });
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('focusout', onBlur, true);
  document.addEventListener('click', onClick, true);
  document.addEventListener('paste', (e) => {
    if (!on || !e.target.closest?.('[data-c]')) return;
    e.preventDefault();
    document.execCommand('insertText', false, (e.clipboardData?.getData('text/plain') || '').replace(/\s+/g, ' '));
  }, true);
}

start();
