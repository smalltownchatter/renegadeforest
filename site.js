// Renegade Forest: gallery filters, artwork views and the enquiry form.
{
  const EMAIL = 't_kauffeldt@yahoo.ca';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const hash = () => location.hash.slice(1);

  // Works filters: one choice at a time, each showing a whole group of works.
  const groups = $$('.group');
  $$('.filters input').forEach(r => r.addEventListener('change', () => {
    groups.forEach(g => { g.hidden = r.value !== 'all' && g.dataset.group !== r.value; });
    const n = $$('.group:not([hidden]) .work').length;
    $('#count').textContent = `${n} works shown`;
  }));

  // Artwork views open from the address (#fire-bowl), so each piece has its own link.
  let opener = null;
  const views = $$('dialog');
  const sync = () => {
    const h = hash();
    views.forEach(d => { if (d.open && d.id !== 'view-' + h) d.close(); });
    const d = h && document.getElementById('view-' + h);
    if (d && !d.open) { d.showModal(); d.scrollTop = 0; }
    if (h.startsWith('inquire-')) prefill(h.slice(8));
  };
  $$('.work a').forEach(a => a.addEventListener('click', () => { opener = a; }));
  views.forEach(d => {
    $('.close-view', d).addEventListener('click', () => d.close());
    d.addEventListener('close', () => {
      if ('view-' + hash() === d.id) history.replaceState(null, '', '#works');
      const back = opener || $(`.work a[href="#${d.id.slice(5)}"]`);
      if (hash() === 'works' && back) back.focus({ preventScroll: true });
    });
  });

  // Enquiry form
  const form = $('#enquiry');
  const pieces = form ? JSON.parse($('#pieces').textContent) : {};
  function prefill(id) {
    if (!form) return;
    const msg = $('#message');
    const p = pieces[id];
    const text = id === 'commission' ? "I'd like to ask about a commission."
      : p ? (p.collected ? `I'm interested in a piece similar to ${p.title}.` : `I'm interested in ${p.title}.`) : '';
    if (text && (!msg.value || msg.dataset.auto === msg.value)) { msg.value = text; msg.dataset.auto = text; }
  }
  if (form) {
    form.noValidate = true;
    const fields = $$('[required]', form);
    const check = f => { const ok = f.checkValidity(); f.setAttribute('aria-invalid', !ok); return ok; };
    fields.forEach(f => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); }));
    // Netlify Forms receives the enquiry. If it can't be reached, the visitor keeps their message and is told so.
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const bad = fields.filter(f => !check(f));
      if (bad.length) { bad[0].focus(); return; }
      const button = $('.send', form);
      button.disabled = true;
      $('#sent').hidden = $('#after').hidden = true;
      const data = new FormData(form);
      let ok = false;
      try {
        const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data).toString() });
        ok = res.ok;
      } catch { ok = false; }
      button.disabled = false;
      if (ok) form.reset();
      else $('#draft').textContent = `To: ${EMAIL}\nSubject: Website enquiry\n\n${data.get('message')}\n\n${data.get('name')}\n${data.get('email')}`;
      const note = $(ok ? '#sent' : '#after');
      note.hidden = false;
      note.focus();
    });
    $('#copy').addEventListener('click', async e => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText($('#draft').textContent); b.textContent = 'Copied'; }
      catch { getSelection().selectAllChildren($('#draft')); b.textContent = 'Selected. Press copy on your keyboard.'; }
    });
  }

  addEventListener('hashchange', sync);
  sync();
}
