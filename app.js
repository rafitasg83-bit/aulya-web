/* ==========================================================================
   Ecosistema Aulya · Lógica interactiva de aulya.es
   © 2026 Rafael Sánchez Guzmán. Todos los derechos reservados.
   ========================================================================== */
(function () {
  'use strict';

  const BACKEND_REQUEST_URL = 'https://app.aulya.es/api/suite/request-license';
  const SUPPORT_EMAIL = 'info@aulya.es';

  const HERO_APPS = {
    gestion: {
      img: './assets/screen-gestion-devices.jpg',
      alt: 'Vista previa de Aulya Gestión en ordenador y móvil',
      title: 'Aulya Gestión · Suite integral de centro',
      sub: 'En fase de pruebas con centros piloto · Lista de espera abierta',
      href: '#aulya-gestion',
      cta: 'Ver detalles →'
    },
    seneca: {
      img: './assets/screen-seneca_home.jpg',
      alt: 'Vista previa de Séneca Clic: buscador en lenguaje natural de rutas de Séneca',
      title: 'Séneca Clic · Prueba gratuita (5 búsquedas gratis)',
      sub: 'En fase de pruebas · Solicita acceso o apúntate a la lista de espera',
      href: 'https://seneca.aulya.es',
      cta: 'Probar gratis →',
      external: true
    },
    pass: {
      img: './assets/screen-pass_reg.jpg',
      alt: 'Vista previa de Aulya Pass: control digital de entradas y salidas',
      title: 'Aulya Pass · Modo demo abierto',
      sub: 'En fase de pruebas · Solicita prueba gratuita para tu centro',
      href: 'https://pass.aulya.es',
      cta: 'Abrir demo →',
      external: true
    }
  };

  const PLAN_META = {
    individual_anual: { label: 'Séneca Clic · Solicitud de prueba / Lista de espera (Docente)', apps: ['seneca'] },
    centro_anual: { label: 'Séneca Clic · Solicitud de prueba para centro', apps: ['seneca'] },
    pass_centro_anual: { label: 'Aulya Pass · Solicitud de prueba para centro', apps: ['pass'] },
    pack_centro_anual: { label: 'Ecosistema Aulya · Lista de espera / Prueba completa (3 apps)', apps: ['gestion', 'pass', 'seneca'] },
    lista_espera_gestion: { label: 'Aulya Gestión · Lista de espera (En desarrollo)', apps: ['gestion'] }
  };

  /* 1. Mobile navigation drawer */
  const mobBtn = document.getElementById('mobMenuBtn');
  const mobDrawer = document.getElementById('mobMenuDrawer');
  if (mobBtn && mobDrawer) {
    mobBtn.addEventListener('click', () => {
      const open = mobDrawer.classList.toggle('hidden');
      mobBtn.setAttribute('aria-expanded', String(!open));
    });
    mobDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobDrawer.classList.add('hidden');
        mobBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 2. Interactive Hero 3-App Preview Switcher */
  const heroTabs = document.querySelectorAll('[data-hero-app]');
  const heroImg = document.getElementById('heroPreviewImg');
  const heroTitle = document.getElementById('heroPreviewTitle');
  const heroSub = document.getElementById('heroPreviewSub');
  const heroLink = document.getElementById('heroPreviewLink');

  heroTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-hero-app');
      const cfg = HERO_APPS[key];
      if (!cfg) return;
      heroTabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (heroImg) { heroImg.src = cfg.img; heroImg.alt = cfg.alt; }
      if (heroTitle) heroTitle.textContent = cfg.title;
      if (heroSub) heroSub.textContent = cfg.sub;
      if (heroLink) {
        heroLink.href = cfg.href;
        heroLink.textContent = cfg.cta;
        if (cfg.external) {
          heroLink.target = '_blank';
          heroLink.rel = 'noopener';
        } else {
          heroLink.removeAttribute('target');
          heroLink.removeAttribute('rel');
        }
      }
    });
  });

  /* 3. Per-App Thumbnail Switchers (Séneca Clic & Aulya Pass) */
  document.querySelectorAll('.visual-switcher').forEach((sw) => {
    const mainImg = sw.querySelector('.active-shot');
    const thumbs = sw.querySelectorAll('.v-thumb');
    thumbs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-src');
        const alt = btn.getAttribute('data-alt') || '';
        thumbs.forEach((t) => t.classList.toggle('is-active', t === btn));
        if (mainImg && src) {
          mainImg.src = src;
          mainImg.alt = alt;
          mainImg.classList.toggle('is-portrait', src.includes('_mob'));
        }
      });
    });
  });

  /* 4. Fullscreen Image Lightbox */
  const lightbox = document.getElementById('imgLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCap = document.getElementById('lightboxCap');
  const closeLightboxBtn = document.getElementById('closeLightbox');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || '';
    if (lightboxCap) lightboxCap.textContent = caption || '';
    lightbox.classList.remove('hidden');
  }

  function closeLightbox() {
    lightbox?.classList.add('hidden');
  }

  document.addEventListener('click', (e) => {
    const img = e.target.closest('img.zoomable');
    if (img) {
      openLightbox(img.src, img.alt);
    }
  });

  closeLightboxBtn?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  /* 5. Trial / Waitlist Buttons -> Preselect Option & Scroll to Contact Form */
  const planSelect = document.getElementById('fPlan');
  const contactSection = document.getElementById('contacto');
  const stripeNotice = document.getElementById('fStripeNotice');
  const form = document.getElementById('aulyaContactForm');
  const submitBtn = document.getElementById('fSubmitBtn');
  const successBox = document.getElementById('fSuccessBox');

  function syncPlanPaymentUI() {
    const code = planSelect ? planSelect.value : 'pack_centro_anual';
    const isWaitlist = code === 'lista_espera_gestion' || code === 'pack_centro_anual';
    if (submitBtn) {
      submitBtn.textContent = isWaitlist
        ? 'Apuntarme a la lista de espera'
        : 'Enviar solicitud de prueba gratuita';
      submitBtn.classList.add('btn-emerald');
      submitBtn.classList.remove('btn-outline');
    }
    if (stripeNotice) stripeNotice.classList.add('hidden');
  }

  planSelect?.addEventListener('change', syncPlanPaymentUI);
  syncPlanPaymentUI();

  document.querySelectorAll('[data-select-plan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-select-plan');
      if (planSelect && PLAN_META[code]) {
        planSelect.value = code;
        syncPlanPaymentUI();
      }
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => document.getElementById('fName')?.focus(), 450);
      }
    });
  });

  /* 6. Unified Trial & Waitlist Request Form -> POST app.aulya.es/api/suite/request-license */
  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (stripeNotice) stripeNotice.classList.add('hidden');
      const planCode = planSelect ? planSelect.value : 'pack_centro_anual';
      const meta = PLAN_META[planCode] || PLAN_META.pack_centro_anual;

      const payload = {
        sourceApp: 'aulya_web',
        app: meta.apps[0],
        apps: meta.apps,
        planCode,
        planLabel: meta.label,
        name: document.getElementById('fName').value.trim(),
        email: document.getElementById('fEmail').value.trim().toLowerCase(),
        schoolName: document.getElementById('fSchool').value.trim(),
        city: document.getElementById('fCity').value.trim(),
        role: document.getElementById('fRole').value,
        phone: document.getElementById('fPhone').value.trim(),
        notes: document.getElementById('fNotes').value.trim()
      };

      const subj = encodeURIComponent(`[Aulya] ${meta.label} · ${payload.schoolName}`);
      const body = encodeURIComponent(
        `Solicitud desde aulya.es\n` +
        `-----------------------------\n` +
        `Plan: ${meta.label}\n` +
        `Nombre: ${payload.name}\n` +
        `Correo: ${payload.email}\n` +
        `Centro: ${payload.schoolName} (${payload.city})\n` +
        `Cargo: ${payload.role}\n` +
        `Teléfono: ${payload.phone || 'No indicado'}\n` +
        `Comentarios: ${payload.notes || 'Ninguno'}\n`
      );
      const mailtoHref = `mailto:${SUPPORT_EMAIL}?subject=${subj}&body=${body}`;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando solicitud…';
      }

      try {
        const res = await fetch(BACKEND_REQUEST_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('HTTP_' + res.status);

        const isWaitlist = planCode === 'lista_espera_gestion';
        form.classList.add('hidden');
        successBox.innerHTML = `
          <strong>✓ ${isWaitlist ? '¡Apuntado a la lista de espera de Aulya Gestión!' : '¡Solicitud recibida correctamente!'}</strong>
          <p>${
            isWaitlist
              ? `Hemos registrado a <b>${esc(payload.schoolName)}</b>. Te avisaremos en <b>${esc(payload.email)}</b> en cuanto abramos el lanzamiento de Aulya Gestión.`
              : `Hemos registrado tu solicitud de <b>${esc(meta.label)}</b> para <b>${esc(payload.schoolName)}</b>. Te responderemos cuanto antes en <b>${esc(payload.email)}</b>.`
          }</p>
          <button type="button" id="btnNewReq" class="btn btn-navy btn-sm">Enviar otra solicitud</button>
        `;
        successBox.classList.remove('hidden');
        document.getElementById('btnNewReq')?.addEventListener('click', () => {
          form.reset();
          syncPlanPaymentUI();
          form.classList.remove('hidden');
          successBox.classList.add('hidden');
        });
      } catch (err) {
        successBox.innerHTML = `
          <strong>Tu solicitud está lista para enviar</strong>
          <p>Pulsa el botón para enviarla directamente desde tu correo a <b>${SUPPORT_EMAIL}</b>:</p>
          <a href="${mailtoHref}" class="btn btn-navy btn-sm">Enviar por correo (${SUPPORT_EMAIL})</a>
        `;
        successBox.classList.remove('hidden');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          syncPlanPaymentUI();
        }
      }
    });
  }

  // ---- RGPD Analytics Cookie Consent (Google Consent Mode v2) ----
  const CONSENT_KEY = 'aulya_analytics_consent';
  const cookieBanner = document.getElementById('cookieBanner');
  const btnCookieAccept = document.getElementById('btnCookieAccept');
  const btnCookieReject = document.getElementById('btnCookieReject');
  const btnOpenCookies = document.getElementById('btnOpenCookies');

  function readSharedConsent() {
    try {
      const m = document.cookie.match(/(?:^|;\s*)aulya_analytics_consent=([^;]+)/);
      if (m) return decodeURIComponent(m[1]);
      return localStorage.getItem(CONSENT_KEY);
    } catch (e) {
      return null;
    }
  }

  function applyAnalyticsConsent(state) {
    try {
      localStorage.setItem(CONSENT_KEY, state);
      const isAulya = location.hostname === 'aulya.es' || location.hostname.endsWith('.aulya.es');
      const domainAttr = isAulya ? '; Domain=.aulya.es' : '';
      const secAttr = location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${CONSENT_KEY}=${encodeURIComponent(state)}; Path=/; Max-Age=31536000; SameSite=Lax${domainAttr}${secAttr}`;
    } catch (e) {}
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: state === 'granted' ? 'granted' : 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }
    cookieBanner?.classList.add('hidden');
  }

  const savedConsent = readSharedConsent();
  if (!savedConsent && cookieBanner) {
    cookieBanner.classList.remove('hidden');
  }

  btnCookieAccept?.addEventListener('click', () => applyAnalyticsConsent('granted'));
  btnCookieReject?.addEventListener('click', () => applyAnalyticsConsent('denied'));
  btnOpenCookies?.addEventListener('click', () => cookieBanner?.classList.remove('hidden'));
})();
