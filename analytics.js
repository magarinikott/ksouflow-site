(() => {
  const COUNTER_ID = 114958371;
  const STORAGE_KEY = 'ksouflow_analytics_consent_v1';
  const english = document.documentElement.lang === 'en';
  let enabled = false;

  function storedChoice() {
    try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
  }

  function saveChoice(choice) {
    try { localStorage.setItem(STORAGE_KEY, choice); } catch { /* private browsing */ }
  }

  function enableAnalytics() {
    if (enabled || !COUNTER_ID) return;
    enabled = true;
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0];
      k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=114958371', 'ym');
    window.ym(COUNTER_ID, 'init', {
      clickmap: false,
      trackLinks: false,
      accurateTrackBounce: true,
      webvisor: false,
    });
  }

  function goal(name, parameters) {
    if (enabled && typeof window.ym === 'function') {
      window.ym(COUNTER_ID, 'reachGoal', name, parameters);
    }
  }

  const banner = document.createElement('aside');
  banner.className = 'analytics-banner';
  banner.setAttribute('aria-label', english ? 'Site analytics' : 'Аналитика сайта');
  banner.hidden = true;
  banner.innerHTML = english
    ? '<p>We use Yandex Metrica to count visits and interactions only with your consent. No session replay or form recording. <a href="/privacy-en.html">Privacy policy</a>.</p><div class="analytics-banner-actions"><button type="button" data-analytics-choice="no">Decline</button><button type="button" data-analytics-choice="yes">Allow analytics</button></div>'
    : '<p>С вашего согласия Яндекс.Метрика считает посещения и действия на сайте. Без записи экрана и форм. <a href="/privacy.html">Подробнее</a>.</p><div class="analytics-banner-actions"><button type="button" data-analytics-choice="no">Не разрешать</button><button type="button" data-analytics-choice="yes">Разрешить</button></div>';
  document.body.append(banner);

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'analytics-settings';
  settings.textContent = english ? 'analytics settings' : 'настройки аналитики';
  document.querySelector('.footer-links')?.append(settings);
  settings.addEventListener('click', () => { banner.hidden = false; });

  banner.addEventListener('click', (event) => {
    const choice = event.target.closest('[data-analytics-choice]')?.dataset.analyticsChoice;
    if (!choice) return;
    saveChoice(choice);
    banner.hidden = true;
    if (choice === 'yes') enableAnalytics();
    else if (enabled) window.location.reload(); // A loaded tag cannot be unloaded.
  });

  if (storedChoice() === 'yes') enableAnalytics();
  else if (storedChoice() !== 'no') banner.hidden = false;

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;

    if (link.closest('.cta-row')) goal('site_how_click');
    else if (link.matches('.nav-action, .launch-support') ||
      (link.closest('.footer-links') && /support/.test(link.pathname)) ||
      link.protocol === 'mailto:') {
      goal('site_support_click');
    } else if (link.matches('.screenshot-link, .phone-frame, .full-reading-image-link, .flow-history-crop')) {
      goal('site_image_open', { section: link.closest('[data-carousel]')?.id || link.closest('section')?.id || 'hero' });
    } else if (link.closest('.nav, .header-actions, .footer-links')) {
      goal('site_navigation_click', { destination: link.hash || link.pathname });
    }
  });

  document.querySelectorAll('.faq-list details').forEach((item, index) => {
    item.addEventListener('toggle', () => {
      if (item.open) goal('site_faq_open', { question: index + 1 });
    });
  });

  window.addEventListener('ksou:gallery-browse', (event) => {
    goal('site_gallery_browse', { gallery: event.detail.gallery, method: event.detail.method });
  });
  window.addEventListener('ksou:feature-tab', (event) => {
    goal('site_feature_tab', { tab: event.detail.tab });
  });
})();
