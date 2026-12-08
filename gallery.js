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
      const topic = controls.querySelector('[data-carousel-topic]');
      const panels = [...(gallery.parentElement.querySelector('[data-carousel-details]')?.children || [])];
      const topics = topic ? slides.map((slide) => {
        const label = slide.querySelector('[data-carousel-slide-topic]') || slide.querySelector('figcaption');
        return label ? label.textContent.trim().replace(/\s*↗$/, '') : '';
      }) : [];

      controls.hidden = slides.length < 2;
      const slideTarget = (slide) => {
        const padding = Number.parseFloat(getComputedStyle(gallery).scrollPaddingLeft) || 0;
        // Slides and galleries can have different offset parents.
        const left = slide.getBoundingClientRect().left - gallery.getBoundingClientRect().left
          + gallery.scrollLeft - gallery.clientLeft - padding;
        return Math.max(0, Math.min(left, gallery.scrollWidth - gallery.clientWidth));
      };

      const closestSlide = () => slides.reduce((best, slide, index) => {
        const distance = Math.abs(slideTarget(slide) - gallery.scrollLeft);
        return distance < best.distance ? { index, distance } : best;
      }, { index: 0, distance: Number.POSITIVE_INFINITY }).index;

      let active = closestSlide();
      let manualScrollStart = null;
      let manualScrollTimer = 0;
      let manualScrollMethod = 'swipe';

      function reportBrowse(from, to, method) {
        if (from === to) return;
        window.dispatchEvent(new CustomEvent('ksou:gallery-browse', {
          detail: { gallery: gallery.id, method },
        }));
      }

      function finishManualScroll(method) {
        clearTimeout(manualScrollTimer);
        manualScrollTimer = window.setTimeout(() => {
          if (manualScrollStart === null) return;
          const destination = closestSlide();
          reportBrowse(manualScrollStart, destination, method);
          manualScrollStart = null;
        }, 220);
      }

      function update() {
        const position = `${String(active + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
        if (count.textContent !== position) count.textContent = position;
        if (topic && topic.textContent !== topics[active]) topic.textContent = topics[active];
        panels.forEach((panel, index) => { panel.hidden = index !== active; });
        previous.disabled = active === 0;
        next.disabled = active === slides.length - 1;
      }

      function show(index, animate = true, method = null) {
        const from = active;
        active = Math.max(0, Math.min(slides.length - 1, index));
        gallery.scrollTo({
          left: slideTarget(slides[active]),
          behavior: animate && !reducedMotion.matches ? 'smooth' : 'auto',
        });
        update();
        if (method) reportBrowse(from, active, method);
      }

      previous.addEventListener('click', () => show(active - 1, true, 'button'));
      next.addEventListener('click', () => show(active + 1, true, 'button'));
      gallery.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        show(active + (event.key === 'ArrowRight' ? 1 : -1), true, 'keyboard');
      });

      gallery.addEventListener('touchstart', () => {
        manualScrollStart = closestSlide();
        manualScrollMethod = 'swipe';
      }, { passive: true });
      gallery.addEventListener('touchend', () => finishManualScroll(manualScrollMethod), { passive: true });
      gallery.addEventListener('wheel', () => {
        if (manualScrollStart === null) manualScrollStart = closestSlide();
        manualScrollMethod = 'wheel';
        finishManualScroll(manualScrollMethod);
      }, { passive: true });

      let frame = 0;
      gallery.addEventListener('scroll', () => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          active = closestSlide();
          update();
          if (manualScrollStart !== null) finishManualScroll(manualScrollMethod);
        });
      }, { passive: true });

      window.addEventListener('resize', () => show(active, false));
      update();
    });
  }

  initializeCarousels();
})();
