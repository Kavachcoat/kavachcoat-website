{
  const WA = '919104704045';
  const waUrl = t => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);

  // header shadow + mobile menu
  const hdr = document.querySelector('.hdr');
  const onScroll = () => hdr && hdr.classList.toggle('sc', window.scrollY > 10);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  const burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', () => {
      const o = hdr.classList.toggle('open');
      burger.setAttribute('aria-expanded', o);
    });
    document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => {
      hdr.classList.remove('open'); burger.setAttribute('aria-expanded', false);
    }));
  }

  // reveal on scroll + count up
  const countUp = el => {
    const end = +el.dataset.count, dur = 1400, t0 = performance.now();
    const fmt = n => n.toLocaleString('en-IN');
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(end * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(e.target);
    }), { threshold: 0.12 });
    document.querySelectorAll('.rv').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('.rv').forEach(el => el.classList.add('in'));
    document.querySelectorAll('[data-count]').forEach(el => el.textContent = (+el.dataset.count).toLocaleString('en-IN'));
  }

  // launch countdown to 1 Feb 2027, 00:00 IST
  const cd = document.querySelector('[data-countdown]');
  if (cd) {
    const target = Date.UTC(2027, 0, 31, 18, 30, 0);
    const parts = ['d', 'h', 'm', 's'].map(k => cd.querySelector('[data-' + k + ']'));
    const tick = () => {
      let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
      parts.forEach((p, i) => { if (p) p.textContent = String(v[i]).padStart(2, '0'); });
      if (s === 0) { const l = cd.querySelector('[data-live]'); if (l) l.hidden = false; return; }
      setTimeout(tick, 1000);
    };
    tick();
  }

  // enquiry form -> WhatsApp
  document.querySelectorAll('form[data-wa]').forEach(f => {
    const msg = f.querySelector('.fmsg');
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      const d = new FormData(f), g = k => (d.get(k) || '').toString().trim();
      if (!g('name') || !g('phone')) {
        msg.className = 'fmsg show err'; msg.textContent = 'Please add your name and phone number.'; return;
      }
      const lines = ['Hello KavachCoat, I have an enquiry.',
        'Name: ' + g('name'), g('company') && 'Company: ' + g('company'), 'Phone: ' + g('phone'),
        g('city') && 'City: ' + g('city'), g('coating') && 'Coating: ' + g('coating'),
        g('qty') && 'Quantity: ' + g('qty') + ' Meters', g('msg') && 'Message: ' + g('msg')].filter(Boolean);
      const url = waUrl(lines.join('\n'));
      let w = null;
      try { w = window.open(url, '_blank', 'noopener'); } catch (e) { w = null; }
      msg.className = 'fmsg show';
      msg.innerHTML = '';
      const t = document.createElement('span');
      t.textContent = w ? 'WhatsApp is opening with your details. Press send there to reach us. ' : 'Your message is ready. ';
      const a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open WhatsApp';
      msg.append(t, a);
    });
  });

  // click ripple on buttons and cards
  document.addEventListener('pointerdown', e => {
    if (reduce) return;
    const el = e.target.closest('.btn, .pc, .u, .app, .card');
    if (!el) return;
    const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement('span');
    s.className = 'rip';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    el.appendChild(s);
    setTimeout(() => s.remove(), 700);
  });

  // year
  document.querySelectorAll('[data-year]').forEach(e => e.textContent = new Date().getFullYear());
}
