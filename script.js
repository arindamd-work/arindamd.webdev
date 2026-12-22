(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- Footer year ---------- */
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Mobile navigation ---------- */
  const toggle = $('.nav-toggle');
  const nav = $('#nav');
  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });

  /* ---------- Portfolio filter ---------- */
  const chips = $$('.chip');
  const items = $$('#sheet > li');
  const count = $('#count');

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      let shown = 0;
      items.forEach((li) => {
        const match = filter === 'all' || li.dataset.cat === filter;
        li.hidden = !match;
        if (match) shown += 1;
      });
      count.textContent = `Showing ${shown} of ${items.length} project${items.length === 1 ? '' : 's'}`;
    });
  });

  /* ---------- Detail dialog (projects and blog posts) ---------- */
  const dialog = $('#detail');
  const art = $('#detail-art');
  const cta = $('#detail-cta');
  let opener = null;

  const open = (btn) => {
    const d = btn.dataset;
    opener = btn;
    art.replaceChildren();

    const svg = $('svg', btn);
    if (svg) art.append(svg.cloneNode(true));

    $('#detail-title').innerHTML = d.title;
    $('#detail-meta').textContent = d.kind === 'project'
      ? `${d.catLabel} \u00B7 ${d.year}`
      : `${d.catLabel} \u00B7 ${d.year}`;
    $('#detail-role').textContent = d.kind === 'project' ? d.role : d.role;
    $('#detail-text').innerHTML = d.text;

    cta.textContent = d.kind === 'project' ? 'Start a similar project' : 'Ask us a question';
    dialog.showModal();
  };

  $$('[data-kind]').forEach((btn) => btn.addEventListener('click', () => open(btn)));

  // Close on backdrop click
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  // Jump to contact: close first so the page can scroll
  cta.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (opener && document.body.contains(opener)) opener.focus({ preventScroll: true });
  });

  /* ---------- Form helpers ---------- */
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  const setError = (input, message) => {
    const err = $(`#${input.id}-err`);
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (err) { err.textContent = message; input.setAttribute('aria-describedby', err.id); }
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      if (err) err.textContent = '';
    }
    return !message;
  };

  /* ---------- Contact form ---------- */
  const form = $('#contact-form');
  const msg = $('#contact-msg');

  const rules = {
    'c-name': (v) => (v.trim() ? '' : 'Enter your name.'),
    'c-email': (v) => (!v.trim() ? 'Enter your email address.' : emailOk(v.trim()) ? '' : 'Enter an email address like name@example.com.'),
    'c-type': (v) => (v ? '' : 'Choose what you need.'),
    'c-msg': (v) => (v.trim().length >= 20 ? '' : 'Tell us a little more, in at least 20 characters.')
  };

  Object.keys(rules).forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener('blur', () => setError(input, rules[id](input.value)));
    input.addEventListener('input', () => { if (input.hasAttribute('aria-invalid')) setError(input, rules[id](input.value)); });
  });

  // Send JSON to a backend route. Resolves to { ok, data }; never throws on network errors.
  const post = async (url, payload) => {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, data };
    } catch {
      return { ok: false, data: { error: 'No connection. Check your internet and try again.' } };
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';
    let firstBad = null;
    Object.keys(rules).forEach((id) => {
      const input = document.getElementById(id);
      if (!setError(input, rules[id](input.value)) && !firstBad) firstBad = input;
    });
    if (firstBad) { firstBad.focus(); msg.textContent = 'Fix the highlighted fields and send again.'; return; }

    const submit = $('button[type="submit"]', form);
    const first = $('#c-name').value.trim().split(/\s+/)[0];
    submit.disabled = true;
    msg.textContent = 'Sending\u2026';

    const { ok, data } = await post('/api/contact', {
      name: $('#c-name').value,
      email: $('#c-email').value,
      type: $('#c-type').value,
      message: $('#c-msg').value
    });
    submit.disabled = false;

    if (ok) {
      msg.textContent = `Thanks, ${first}. We'll reply within two working days.`;
      form.reset();
    } else {
      msg.textContent = data.error || 'Something went wrong. Try again in a minute.';
    }
  });

  /* ---------- Newsletter ---------- */
  const news = $('#newsletter');
  const newsInput = $('#news-email');
  const newsMsg = $('#news-msg');
  news.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = newsInput.value.trim();
    if (!emailOk(v)) {
      newsInput.setAttribute('aria-invalid', 'true');
      newsMsg.textContent = 'Enter an email address like name@example.com.';
      newsInput.focus();
      return;
    }
    newsInput.removeAttribute('aria-invalid');

    const submit = $('button[type="submit"]', news);
    submit.disabled = true;
    newsMsg.textContent = 'Subscribing\u2026';
    const { ok, data } = await post('/api/subscribe', { email: v });
    submit.disabled = false;

    if (ok) {
      newsMsg.textContent = 'Subscribed. Watch your inbox for the next post.';
      news.reset();
    } else {
      newsMsg.textContent = data.error || 'Something went wrong. Try again in a minute.';
    }
  });
})();
