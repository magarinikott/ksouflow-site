(() => {
  const gallery = document.querySelector('[data-reading-gallery]');
  const controls = document.querySelector('[data-gallery-controls]');
  if (!gallery || !controls) return;

  const slides = [...gallery.querySelectorAll('.reading-slide')];
  const previous = controls.querySelector('[data-gallery-prev]');
  const next = controls.querySelector('[data-gallery-next]');
  const count = controls.querySelector('[data-gallery-count]');
  if (!slides.length || !previous || !next || !count) return;

  controls.hidden = slides.length < 2;
  let active = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function update() {
    count.textContent = `${String(active + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    previous.disabled = active === 0;
    next.disabled = active === slides.length - 1;
  }

  function show(index, animate = true) {
    active = Math.max(0, Math.min(slides.length - 1, index));
    gallery.scrollTo({
      left: active * gallery.clientWidth,
      behavior: animate && !reducedMotion.matches ? 'smooth' : 'auto',
    });
    update();
  }

  previous.addEventListener('click', () => show(active - 1));
  next.addEventListener('click', () => show(active + 1));
  gallery.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(active + (event.key === 'ArrowRight' ? 1 : -1));
  });

  let frame = 0;
  gallery.addEventListener('scroll', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      active = Math.max(0, Math.min(slides.length - 1, Math.round(gallery.scrollLeft / Math.max(1, gallery.clientWidth))));
      update();
    });
  }, { passive: true });

  window.addEventListener('resize', () => show(active, false));
  update();
})();
