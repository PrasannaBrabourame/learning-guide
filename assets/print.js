/* ================= PRINTABLE NOTES =================
   Builds the reading copy of one lab: print.html?lab=devops. The lab is loaded
   in a hidden frame and allowed to run, so text its scripts write is there too;
   then its content is laid out as a document. Every tab becomes a chapter, a
   walkthrough becomes numbered steps read from its data file, and a simulation
   keeps only what teaches without it: its everyday comparison, and its words,
   which go into the glossary at the end. Controls, the drill and anything
   else that only makes sense on a screen are left out. Where a simulation is
   really reference material, like a question bank, the lab can hand over the
   whole of it through window.PRINT. The deploy prints each of these to
   pdf/<lab>.pdf. */
(function(){
  const doc = document.getElementById('doc');
  const lab = new URLSearchParams(location.search).get('lab') || '';
  const fail = m => { doc.innerHTML = '<p class="doc-wait">' + m + '</p>'; document.documentElement.dataset.ready = 'error'; };
  if (!/^[a-z0-9-]+$/.test(lab)) return fail('Open this page as print.html?lab=devops.');

  /* written revision notes win: data/notes/<lab>.js. Without them, fall back to
     reading the lab page itself. */
  let frame = null;
  const notes = document.createElement('script');
  notes.src = 'data/notes/' + lab + '.js';
  notes.onload = () => { const N = (window.NOTES || {})[lab]; if (N) { try { revision(N); } catch (e) { fail('These notes could not be built: ' + e.message); } } else fromPage(); };
  notes.onerror = fromPage;
  document.head.appendChild(notes);

  function fromPage() {
    frame = document.createElement('iframe');
    frame.className = 'doc-src'; frame.setAttribute('aria-hidden', 'true'); frame.tabIndex = -1;
    frame.src = lab + '.html';
    frame.onload = () => setTimeout(() => { try { build(); } catch (e) { fail('These notes could not be built: ' + e.message); } }, 1200);
    document.body.appendChild(frame);
  }

  /* ---------- revision notes, from a written data file ----------
     Shape (every field but title and chapters optional):
       { lab, title, why, picture, onepage: [point],
         chapters: [{ title, idea, picture, points: [point],
                      steps: { title, items: [[name, what]] },
                      tables: [{ title, head: [..], rows: [[..]] }],
                      numbers: [[number, meaning]], traps: [[mistake, truth]],
                      terms: [[word, meaning]], remember }],
         check: [[question, answer]] }
     Strings may carry <b>, <i> and <code>. */
  function revision(N) {
    const out = [], words = new Map();
    const name = (N.lab ? N.lab + ': ' : '') + (N.title || '');
    document.title = name + ' (revision notes)';

    const cover = el('section', 'rn-cover');
    cover.appendChild(el('div', 'doc-kicker', 'Learning Guide · revision notes'));
    cover.appendChild(el('h1', '', (N.lab ? '<b>' + N.lab + '</b><br>' : '') + '<span class="thin">' + (N.title || '') + '</span>', true));
    if (N.why) cover.appendChild(el('p', 'rn-why', N.why, true));
    if (N.picture) cover.appendChild(box('rn-pic', '◐', 'The picture to keep in your head', '<p>' + N.picture + '</p>'));
    const toc = el('nav', 'rn-toc'); toc.appendChild(el('h2', '', 'Inside'));
    const ol = el('ol'); toc.appendChild(ol); cover.appendChild(toc);
    out.push(cover);

    if (N.onepage && N.onepage.length) {
      const one = el('section', 'rn-chap rn-one');
      one.appendChild(el('h2', 'rn-h', '<span>★</span>The whole lab on one page', true));
      const l = el('ol', 'rn-big'); N.onepage.forEach(p => l.appendChild(el('li', '', p, true))); one.appendChild(l);
      out.push(one); toc_('The whole lab on one page', 'rn-one');
    }

    (N.chapters || []).forEach((c, i) => {
      const s = el('section', 'rn-chap'); s.id = 'rn-ch' + (i + 1);
      s.appendChild(el('h2', 'rn-h', '<span>' + (i + 1) + '</span>' + c.title, true));
      if (c.idea) s.appendChild(el('p', 'rn-idea', c.idea, true));
      if (c.picture) s.appendChild(box('rn-pic', '◐', 'Picture it', '<p>' + c.picture + '</p>'));
      if (c.points && c.points.length) {
        const u = el('ul', 'rn-points'); c.points.forEach(p => u.appendChild(el('li', '', p, true)));
        s.appendChild(sub('Key points', u));
      }
      [].concat(c.steps || []).forEach(st => {
        const f = el('ol', 'rn-steps');
        st.items.forEach(([k, v]) => f.appendChild(el('li', '', '<b>' + k + '</b>' + (v ? '<span>' + v + '</span>' : ''), true)));
        s.appendChild(sub(st.title || 'Step by step', f));
      });
      (c.tables || []).forEach(t => {
        const tb = el('table', 'rn-table');
        if (t.head) tb.appendChild(el('thead', '', '<tr>' + t.head.map(h => '<th>' + h + '</th>').join('') + '</tr>', true));
        tb.appendChild(el('tbody', '', t.rows.map(r => '<tr>' + r.map((x, j) => (j ? '<td>' : '<th scope="row">') + x + (j ? '</td>' : '</th>')).join('') + '</tr>').join(''), true));
        s.appendChild(sub(t.title || 'At a glance', tb));
      });
      if (c.numbers && c.numbers.length) {
        const g = el('div', 'rn-nums'); c.numbers.forEach(([n, m]) => g.appendChild(el('div', '', '<b>' + n + '</b><span>' + m + '</span>', true)));
        s.appendChild(sub('Numbers worth remembering', g));
      }
      if (c.traps && c.traps.length) {
        const u = el('ul', 'rn-traps'); c.traps.forEach(([m, t]) => u.appendChild(el('li', '', '<b>' + m + '</b><span>' + t + '</span>', true)));
        s.appendChild(box('rn-trap', '!', 'Traps', '', u));
      }
      if (c.terms && c.terms.length) {
        const dl = el('dl', 'rn-terms');
        c.terms.forEach(([w, d]) => { dl.appendChild(el('dt', '', w, true)); dl.appendChild(el('dd', '', d, true)); if (!words.has(w.toLowerCase())) words.set(w.toLowerCase(), [w, d]); });
        s.appendChild(sub('Words to know', dl));
      }
      if (c.remember) s.appendChild(el('p', 'rn-remember', '<i>Remember</i>' + c.remember, true));
      out.push(s); toc_(c.title, s.id);
    });

    if (N.check && N.check.length) {
      const q = el('section', 'rn-chap rn-check'); q.id = 'rn-check';
      q.appendChild(el('h2', 'rn-h', '<span>?</span>Test yourself', true));
      q.appendChild(el('p', 'rn-note', 'Answer each one out loud or on paper before you turn the page.'));
      const l = el('ol', 'rn-qs'); N.check.forEach(([x]) => l.appendChild(el('li', '', x, true))); q.appendChild(l); out.push(q);
      const a = el('section', 'rn-chap rn-answers');
      a.appendChild(el('h2', 'rn-h', '<span>✓</span>Answers', true));
      const la = el('ol', 'rn-as'); N.check.forEach(([x, y]) => la.appendChild(el('li', '', '<b>' + x + '</b><span>' + y + '</span>', true))); a.appendChild(la); out.push(a);
      toc_('Test yourself, with answers', 'rn-check');
    }

    if (words.size) {
      const g = el('section', 'rn-chap rn-gloss'); g.id = 'rn-gloss';
      g.appendChild(el('h2', 'rn-h', '<span>A–Z</span>Every word, in one place', true));
      const dl = el('dl', 'rn-terms');
      [...words.values()].sort((a, b) => a[0].localeCompare(b[0], 'en', { sensitivity: 'base' })).forEach(([w, d]) => { dl.appendChild(el('dt', '', w, true)); dl.appendChild(el('dd', '', d, true)); });
      g.appendChild(dl); out.push(g); toc_('Every word, in one place', 'rn-gloss');
    }

    const v = window.GUIDE_VERSION;
    out.push(el('p', 'doc-end', 'Learning Guide · ' + esc(name.replace(/<[^>]+>/g, '')) + (v && v.v && v.v !== 'dev' ? ' · ' + esc(v.v) : ''), true));
    doc.innerHTML = ''; out.forEach(n => doc.appendChild(n));
    document.documentElement.dataset.ready = '1';

    function toc_(t, id) { const li = el('li'); const a = el('a', '', t, true); a.href = '#' + id; li.appendChild(a); ol.appendChild(li); }
    function sub(t, body) { const d = el('div', 'rn-sub'); d.appendChild(el('h3', '', t)); d.appendChild(body); return d; }
    function box(cls, icon, t, html, node) { const d = el('div', 'rn-box ' + cls); d.appendChild(el('h3', '', '<i>' + icon + '</i>' + t, true)); if (html) d.insertAdjacentHTML('beforeend', html); if (node) d.appendChild(node); return d; }
  }

  const txt = el => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
  const PREFIX = /^(try it|walk it through)\s*[:,–-]\s*/i;
  const CALL = { idea: 'Key idea', warn: 'Watch out', tip: 'Tip', next: 'Next', note: 'Note' };
  const CHAP = { problem: 'Problem', technique: 'Technique', solution: 'Solution', tradeoff: 'Trade-off', insight: 'Insight', recap: 'Recap' };
  /* on a screen only: controls, the drill, the start-here path, live readouts */
  const SCREEN = 'button, input, select, textarea, label:empty, script, style, noscript, canvas, iframe, .segmented, .btns, .startpath, .walk, .sim-layout, .simplain, .plain-line.try, #drillHost, [data-noprint]';

  function build() {
    const src = frame.contentDocument, win = frame.contentWindow;
    const walks = win.WALKS || {};
    /* the lab's own styles, so its tables, figures and labels look as they do there */
    src.querySelectorAll('head style').forEach(s => { const c = document.createElement('style'); c.textContent = s.textContent; document.head.appendChild(c); });

    const out = [], words = new Map();
    const h1 = src.querySelector('header h1, h1');
    const name = txt(h1);
    document.title = name + ' (printable notes)';

    /* cover: the lab's own introduction */
    const head = src.querySelector('header');
    const cover = el('section', 'doc-cover');
    cover.appendChild(el('div', 'doc-kicker', 'Learning Guide · printable notes'));
    if (head) {
      const h = head.cloneNode(true);
      h.querySelectorAll('nav, .topnav, .track, .bmwrap').forEach(n => n.remove());
      clean(h);
      [...h.childNodes].forEach(n => cover.appendChild(n));
    }
    const track = txt(src.getElementById('trackLine'));
    if (track) cover.appendChild(el('p', 'doc-track', track));
    out.push(cover);

    /* chapters, in tab order; a pane with no tab of its own is named by its first heading */
    const panes = [...src.querySelectorAll('section.pane, .pane')].filter((p, i, a) => !a.some(q => q !== p && q.contains(p)));
    const tabName = p => { const t = src.querySelector('.tab[data-pane="' + p.id.replace(/^pane-/, '') + '"]'); if (!t) return txt(p.querySelector('h2')) || 'Notes';
      const c = t.querySelector('.tcount'); let s = txt(t); if (c && s.endsWith(txt(c))) s = s.slice(0, -txt(c).length).trim(); return s; };
    const toc = el('nav', 'doc-toc'); toc.appendChild(el('h2', '', 'Contents'));
    const ol = el('ol'); toc.appendChild(ol); out.push(toc);

    panes.forEach((p, i) => {
      const id = 'ch-' + (i + 1), title = tabName(p);
      const chap = el('section', 'doc-chap'); chap.id = id;
      chap.appendChild(el('h2', 'doc-chap-h', '<span>' + (i + 1) + '</span>' + esc(title), true));
      const li = el('li'); const a = el('a', '', esc(title), true); a.href = '#' + id; li.appendChild(a); ol.appendChild(li);
      blocks(p).forEach(b => { const n = render(b); if (n) chap.appendChild(n); });
      if (chap.children.length > 1) out.push(chap); else li.remove();
    });

    /* the glossary: every word a simulation explained, once */
    if (words.size) {
      const g = el('section', 'doc-chap doc-gloss'); g.id = 'ch-words';
      g.appendChild(el('h2', 'doc-chap-h', '<span>A–Z</span>Words used in this lab', true));
      const dl = el('dl');
      [...words.entries()].sort((a, b) => a[0].localeCompare(b[0], 'en', { sensitivity: 'base' }))
        .forEach(([w, d]) => { dl.appendChild(el('dt', '', esc(w), true)); dl.appendChild(el('dd', '', d, true)); });
      g.appendChild(dl); out.push(g);
      const li = el('li'); const a = el('a', '', 'Words used in this lab'); a.href = '#ch-words'; li.appendChild(a); ol.appendChild(li);
    }

    const v = win.GUIDE_VERSION;
    const foot = el('p', 'doc-end', 'Learning Guide · ' + esc(name) + (v && v.v && v.v !== 'dev' ? ' · ' + esc(v.v) : ''), true);
    out.push(foot);

    doc.innerHTML = ''; out.forEach(n => doc.appendChild(n));
    /* a table of five or more columns shares the page width evenly */
    doc.querySelectorAll('table').forEach(t => { const r = t.rows[0]; if (r && r.cells.length >= 5) t.classList.add('doc-wide'); });
    if (frame) frame.remove();
    document.documentElement.dataset.ready = '1';

    /* --- the pieces --- */

    /* the cards of a pane, outermost first, plus any loose text between them */
    function blocks(root) {
      const r = [];
      [...root.children].forEach(c => {
        if (c.matches('.card')) r.push(c);
        else if (c.querySelector('.card')) r.push(...blocks(c));
        else if (c.matches('.startpath, script, style') || !txt(c)) return;
        else r.push(c);
      });
      return r;
    }

    function render(card) {
      if (card.querySelector('#drillHost')) return null;
      const w = card.querySelector('.walk[data-walk]');
      if (w && walks[w.dataset.walk]) return walk(card, walks[w.dataset.walk]);
      if (card.querySelector('.simplain')) return sim(card);
      const c = card.cloneNode(true);
      c.querySelectorAll('details').forEach(d => d.open = true);
      clean(c);
      const full = handed(card); if (full) c.appendChild(full);
      if (!txt(c) && !c.querySelector('svg, img, table')) return null;
      c.classList.add('doc-card');
      return c;
    }

    /* a walkthrough, told as numbered steps */
    function walk(card, W) {
      const s = el('div', 'doc-card doc-walk');
      s.appendChild(el('h3', 'doc-h', esc(txt(card.querySelector('h2')).replace(PREFIX, '') || W.title || 'Walkthrough'), true));
      if (W.summary) s.appendChild(el('p', 'doc-lead', W.summary, true));
      if (W.reallife) s.appendChild(el('p', 'doc-like', '<b>In real life.</b> ' + W.reallife, true));
      const steps = el('ol', 'doc-steps');
      W.steps.forEach((st, i) => {
        const li = el('li', 'doc-step');
        const tag = CHAP[st.chapter] ? '<i>' + CHAP[st.chapter] + '</i>' : '';
        li.appendChild(el('h4', '', '<span>Step ' + (i + 1) + '</span>' + esc(st.title || st.short || '') + tag, true));
        if (st.chapter === 'recap' && Array.isArray(st.recap)) {
          const u = el('ul', 'doc-recap'); st.recap.forEach(x => u.appendChild(el('li', '', x, true))); li.appendChild(u);
        }
        (st.body || []).forEach(b => li.appendChild(el('p', '', b, true)));
        /* a 'next' callout points at what follows on the screen, which the notes do not have */
        if (st.callout && st.callout.kind !== 'next') li.appendChild(el('p', 'doc-call', '<b>' + (CALL[st.callout.kind] || 'Note') + '.</b> ' + st.callout.text, true));
        if (st.changes && st.changes.length) {
          const u = el('ul', 'doc-changes');
          st.changes.forEach(c => { const m = /^([+\-~])\s*/.exec(c); u.appendChild(el('li', m ? 'op' + ({ '+': 'add', '-': 'del', '~': 'mod' })[m[1]] : '', esc(c.replace(/^[+\-~]\s*/, '')), true)); });
          li.appendChild(u);
        }
        steps.appendChild(li);
      });
      s.appendChild(steps);
      collect(card);
      return s;
    }

    /* a simulation: what it shows, its everyday comparison, and its words */
    function sim(card) {
      const s = el('div', 'doc-card doc-sim');
      const t = txt(card.querySelector('h2, h3')).replace(PREFIX, '');
      s.appendChild(el('h3', 'doc-h', esc(t ? t.charAt(0).toUpperCase() + t.slice(1) : 'Simulation'), true));
      card.querySelectorAll('.simplain .sp-row').forEach(r => {
        const k = txt(r.querySelector('.sp-k')).toLowerCase();
        if (k === 'in real life') { const v = r.querySelector('.sp-k + *'); if (v) s.appendChild(el('p', 'doc-like', '<b>In real life.</b> ' + v.innerHTML, true)); }
      });
      const full = handed(card); if (full) s.appendChild(full);
      const fresh = collect(card);
      if (fresh.length) {
        const dl = el('dl', 'doc-words');
        fresh.forEach(([w, d]) => { dl.appendChild(el('dt', '', esc(w), true)); dl.appendChild(el('dd', '', d, true)); });
        s.appendChild(dl);
      }
      return s.children.length > 1 ? s : null;
    }

    /* a lab can hand over the full content behind an interactive box: window.PRINT[id of a box in the card] */
    function handed(card) {
      const hooks = win.PRINT || {};
      const keys = Object.keys(hooks).filter(k => typeof hooks[k] === 'function' && card.querySelector('#' + CSS.escape(k)));
      if (!keys.length) return null;
      return el('div', 'doc-full', keys.map(k => hooks[k]()).join(''), true);
    }

    /* note a card's words for the glossary; return the ones not met before */
    function collect(card) {
      const fresh = [];
      card.querySelectorAll('.simplain .sp-w').forEach(w => {
        const b = w.querySelector('b'); if (!b) return;
        const term = txt(b), key = term.toLowerCase();
        const def = w.innerHTML.replace(b.outerHTML, '').trim();
        if (!term || !def) return;
        if (![...words.keys()].some(k => k.toLowerCase() === key)) { words.set(term, def); fresh.push([term, def]); }
      });
      return fresh;
    }

    /* drop what only works on a screen, and keep links as plain text */
    function clean(n) {
      n.querySelectorAll(SCREEN).forEach(x => x.remove());
      n.querySelectorAll('[hidden]').forEach(x => x.removeAttribute('hidden'));
      n.querySelectorAll('a[href]').forEach(a => { a.removeAttribute('href'); a.removeAttribute('target'); });
      n.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
      n.querySelectorAll('[style*="display:none"], [style*="display: none"]').forEach(x => x.remove());
      return n;
    }
  }

  function el(tag, cls, html, isHtml) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) { if (isHtml) e.innerHTML = html; else e.textContent = html; }
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
})();
