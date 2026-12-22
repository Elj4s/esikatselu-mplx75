// Page script for pellosniemilaw.fi (the kit's system.js stays untouched).
// While the phone menu sheet is open, the page under it is inert: Tab and screen readers stay in the menu.
const nav = document.querySelector('.nav');
const under = [document.querySelector('main'), document.querySelector('footer')].filter(Boolean);
if (nav && under.length) {
  const sync = () => { const open = nav.classList.contains('is-open'); for (const el of under) el.inert = open; };
  new MutationObserver(sync).observe(nav, { attributes: true, attributeFilter: ['class'] });
  sync();
  // Tab loops inside the open sheet: from the menu button on to the logo, and back with Shift+Tab
  // (the menu button is last in the header, and everything after it is inert while the sheet is open)
  const toggle = nav.querySelector('.nav__toggle');
  const logo = nav.querySelector('.nav__logo');
  if (toggle && logo) nav.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !nav.classList.contains('is-open')) return;
    if (!e.shiftKey && document.activeElement === toggle) { e.preventDefault(); logo.focus(); }
    else if (e.shiftKey && document.activeElement === logo) { e.preventDefault(); toggle.focus(); }
  });
}

// quick exit (Lapsioikeus, Kansainvälinen perheoikeus): replace this page in the history, so Back does not return to it
for (const a of document.querySelectorAll('a[data-quick-exit]')) {
  a.addEventListener('click', (e) => { e.preventDefault(); location.replace(a.href); });
}

// career path on Minusta: where CSS scroll timelines are missing (Firefox, Safari before 26), drive the same states here.
// Same ranges as the CSS: a row's year and dot turn on at cover 22 %, its segment to the next year draws over cover 28-36 %.
const path = document.querySelector('.timeline--path');
if (path && !CSS.supports('animation-timeline: view()') && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  path.classList.add('is-js');
  const rows = [...path.children];
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let raf = 0;
  const update = () => {
    raf = 0;
    const vh = innerHeight;
    for (const li of rows) {
      const r = li.getBoundingClientRect();
      const cover = (vh - r.top) / (vh + r.height);
      li.classList.toggle('is-on', cover >= 0.22);
      li.style.setProperty('--seg', clamp((cover - 0.28) / 0.08).toFixed(3));
    }
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
}
