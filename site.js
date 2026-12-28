// Renegade Forest: gallery filters, artwork views and the enquiry form.
{
  const EMAIL = 't_kauffeldt@yahoo.ca';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const hash = () => location.hash.slice(1);

  // Works filters. The layout rhythm is re-dealt to whatever is showing.
  const works = $$('.work');
  const count = $('#count');
  const layOut = () => works.filter(w => !w.hidden).forEach((w, i) => { w.dataset.slot = i % 5; });
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    $$('.filters button').forEach(o => o.setAttribute('aria-pressed', o === b));
    works.forEach(w => { w.hidden = f !== 'all' && w.dataset.status !== f; });
    layOut();
    count.textContent = `${works.filter(w => !w.hidden).length} works shown`;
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
    $('.close', d).addEventListener('click', () => d.close());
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
    const type = $('#type'), msg = $('#message');
    if (id === 'commission') { type.value = 'Commission enquiry'; return; }
    const p = pieces[id];
    if (!p) return;
    type.value = p.collected ? 'Commission enquiry' : 'Available artwork';
    if (!msg.value || msg.dataset.auto === msg.value) {
      msg.value = p.collected ? `I'm interested in a piece similar to ${p.title}.` : `I'm interested in ${p.title}.`;
      msg.dataset.auto = msg.value;
    }
  }
  if (form) {
    const fields = $$('input,select,textarea', form);
    const check = f => { const ok = f.checkValidity(); f.setAttribute('aria-invalid', !ok); return ok; };
    fields.forEach(f => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = fields.filter(f => !check(f));
      if (bad.length) { bad[0].focus(); return; }
      const v = id => $('#' + id).value.trim();
      const subject = `${v('type')} from ${v('name')}`;
      const body = `${v('message')}\n\n${v('name')}\n${v('email')}`;
      $('#draft').textContent = `To: ${EMAIL}\nSubject: ${subject}\n\n${body}`;
      $('#after').hidden = false;
      $('#after').focus();
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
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
