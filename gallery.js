(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const controlSets = [...document.querySelectorAll('[data-carousel-controls]')];

  function initializeCarousels() {
    document.querySelectorAll('[data-carousel]').forEach((gallery) => {
      const slides = [...gallery.querySelectorAll(':scope > figure')];
      const controls = controlSets.find((set) => set.dataset.for === gallery.id);
      if (!slides.length || !controls) return;

      const previous = controls.querySelector('[data-carousel-prev]');
      const next = controls.querySelector('[data-carousel-next]');
      const count = controls.querySelector('[data-carousel-count]');
      if (!previous || !next || !count) return;

      controls.hidden = slides.length < 2;
      let active = Math.max(0, Math.min(slides.length - 1,
        Math.round(gallery.scrollLeft / Math.max(1, gallery.clientWidth))));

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
          active = Math.max(0, Math.min(slides.length - 1,
            Math.round(gallery.scrollLeft / Math.max(1, gallery.clientWidth))));
          update();
        });
      }, { passive: true });

      window.addEventListener('resize', () => show(active, false));
      update();
    });
  }

  initializeCarousels();
})();
