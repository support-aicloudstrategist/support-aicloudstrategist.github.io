// AICloudStrategist premium site interactions — dependency-free
(function(){

  const siteLoader = document.getElementById('site-loader');
  const isRootHomepage = window.location.pathname === '/';
  if (siteLoader && !isRootHomepage) {
    siteLoader.remove();
  } else if (siteLoader && isRootHomepage) {
    const fill = document.getElementById('site-loader-fill');
    const pct = document.getElementById('site-loader-pct');
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minVisibleMs = 3000;
    const safeFallbackMs = 6500;
    const startedAt = Date.now();
    let isCompleting = false;
    let progress = 0;
    const finishLoader = () => {
      siteLoader.classList.add('is-done');
      window.setTimeout(() => siteLoader.remove(), 650);
    };
    const countTimer = reduceMotion ? null : window.setInterval(() => {
      progress += Math.max(1, (96 - progress) * 0.08) + Math.random() * 1.5;
      progress = Math.min(progress, 96);
      if (fill) fill.style.width = progress + '%';
      if (pct) pct.textContent = Math.floor(progress) + '%';
    }, 90);
    const complete = () => {
      if (isCompleting || !document.body.contains(siteLoader)) return;
      isCompleting = true;
      if (countTimer) window.clearInterval(countTimer);
      if (fill) fill.style.width = '100%';
      if (pct) pct.textContent = '100%';
      const elapsed = Date.now() - startedAt;
      window.setTimeout(finishLoader, Math.max(0, minVisibleMs - elapsed));
    };
    window.addEventListener('load', complete, { once: true });
    window.setTimeout(complete, safeFallbackMs);
  }

  const revealItems = document.querySelectorAll('.reveal, .section, .section-head, .subhero, .pricing-hero, .customer-industry-hero, .offer-card, .evidence-item, .process-step, .mini-panel, .contact-card, .card, .service-card, .actual-tile, .deliverable-tile, .before-after-card, .process-card, .industry-card, .deep-industry-card, .industry-flow-card, .pricing-card, .aics-price-card');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach((el, index) => {
      if (!el.classList.contains('reveal')) el.classList.add('animate-in');
      if (!el.style.transitionDelay && index < 20) el.style.transitionDelay = `${Math.min(index % 4, 3) * 0.06}s`;
      observer.observe(el);
    });
  } else {
    revealItems.forEach(el => el.classList.add('visible'));
  }

  const reduceMotionPref = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('motion-ready');
  document.querySelectorAll('.animate-in').forEach((el, index) => {
    el.style.setProperty('--aics-delay', `${Math.min(index % 6, 5) * 55}ms`);
  });
  if (!reduceMotionPref && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const tiltTargets = document.querySelectorAll('.growth-system-scene, .service-card, .actual-tile, .deliverable-tile, .industry-card, .deep-industry-card, .industry-flow-card, .pricing-card, .aics-price-card, .process-card, .process-step');
    tiltTargets.forEach(el => {
      el.addEventListener('pointermove', event => {
        const rect = el.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 6;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * -5;
        el.style.setProperty('--tiltX', `${x.toFixed(2)}deg`);
        el.style.setProperty('--tiltY', `${y.toFixed(2)}deg`);
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--tiltX', '0deg');
        el.style.setProperty('--tiltY', '0deg');
      }, { passive: true });
    });
    const hero = document.querySelector('.conversion-hero');
    if (hero) hero.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      document.body.style.setProperty('--aics-mx', `${Math.round(((event.clientX - rect.left) / rect.width) * 100)}%`);
      document.body.style.setProperty('--aics-my', `${Math.round(((event.clientY - rect.top) / rect.height) * 100)}%`);
    }, { passive: true });
  }

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const navigation = document.querySelector('[data-aics-global-nav]');
      const navHeight = navigation ? navigation.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 12;
      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  function trackEvent(name, props = {}) {
    if (window.aicsAnalytics && window.aicsAnalytics.track) window.aicsAnalytics.track(name, { props });
    else if (window.plausible) window.plausible(name, { props });
  }
  function openPrefilledMail(subject, fields) {
    const lines = Object.entries(fields || {}).filter(([k,v]) => String(v || '').trim()).map(([k,v]) => `${k}: ${v}`);
    lines.push('Page: ' + location.href);
    const mail = 'mailto:contact@aicloudstrategist.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
    window.location.href = mail;
  }

  document.querySelectorAll('a[href^="tel:"]').forEach(link => link.addEventListener('click', () => trackEvent('Phone CTA Click', { page: location.pathname })));
  document.querySelectorAll('a[href*="wa.me"]').forEach(link => link.addEventListener('click', () => trackEvent('WhatsApp CTA Click', { page: location.pathname })));
  document.querySelectorAll('a[href^="mailto:"]').forEach(link => link.addEventListener('click', () => trackEvent('Email CTA Click', { page: location.pathname })));

  document.querySelectorAll('form.lead-form').forEach(form => {
    const params = new URLSearchParams(window.location.search);
    ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(key => {
      const field = form.querySelector(`[name="${key}"]`);
      if (field) field.value = params.get(key) || '';
    });
    const landing = form.querySelector('[name="landing_page"]');
    if (landing) landing.value = window.location.href;
    const ref = form.querySelector('[name="referrer"]');
    if (ref) ref.value = document.referrer || '';
  });

  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const btn = this.querySelector('button[type="submit"]');
      const originalText = btn ? btn.textContent : '';
      const status = this.querySelector('[data-form-status]');
      if (btn) { btn.textContent = 'Sending...'; btn.disabled = true; }
      if (status) { status.textContent = ''; status.className = 'form-status'; }
      const formData = new FormData(this);
      const fields = Object.fromEntries(formData.entries());
      trackEvent('Contact Form Submit Attempt', { page: window.location.pathname || '/', service: String(formData.get('service') || 'not_selected') });
      openPrefilledMail('AICloudStrategist enquiry from website', fields);
      if (btn) { btn.textContent = 'Email opened'; btn.style.background = '#10B981'; }
      if (status) { status.innerHTML = 'Your email app should open with the enquiry. If it does not, email <a href="mailto:contact@aicloudstrategist.com">contact@aicloudstrategist.com</a> or WhatsApp <a href="https://wa.me/918796302608">+91 87963 02608</a>.'; status.classList.add('success'); }
      setTimeout(() => { if (btn) { btn.textContent = originalText; btn.style.background = ''; btn.disabled = false; } }, 3000);
    });
  }
})();
