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
      sub: 'En desarrollo con centros piloto · Aún no disponible para compra',
      href: '#aulya-gestion',
      cta: 'Ver detalles →'
    },
    seneca: {
      img: './assets/screen-seneca_home.jpg',
      alt: 'Vista previa de Séneca Clic: buscador en lenguaje natural de rutas de Séneca',
      title: 'Séneca Clic · Disponible ahora (5 búsquedas gratis)',
      sub: 'Desde 4,99 €/curso docente · 29 €/curso centro completo',
      href: 'https://seneca.aulya.es',
      cta: 'Probar gratis →',
      external: true
    },
    pass: {
      img: './assets/screen-pass_reg.jpg',
      alt: 'Vista previa de Aulya Pass: control digital de entradas y salidas',
      title: 'Aulya Pass · Disponible ahora (Modo demo)',
      sub: '39 €/curso centro completo · 59 €/curso en Pack con Séneca Clic',
      href: 'https://pass.aulya.es',
      cta: 'Abrir demo →',
      external: true
    }
  };

  const PLAN_META = {
    individual_anual: { label: 'Séneca Clic · Docente Individual (4,99 €/curso)', apps: ['seneca'] },
    centro_anual: { label: 'Séneca Clic · Centro Completo (29 €/curso)', apps: ['seneca'] },
    pass_centro_anual: { label: 'Aulya Pass · Centro Completo (39 €/curso)', apps: ['pass'] },
    pack_centro_anual: { label: 'Pack Centro · Aulya Pass + Séneca Clic (59 €/curso)', apps: ['pass', 'seneca'] },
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

  /* 5. Pricing / App Buttons -> Preselect Plan & Scroll to Contact Form */
  const BACKEND_STRIPE_URL = 'https://app.aulya.es/api/stripe/create-checkout';
  const STRIPE_PLAN_MAP = {
    individual_anual: 'seneca_individual',
    centro_anual: 'seneca_centro',
    pass_centro_anual: 'pass_centro',
    pack_centro_anual: 'pack_pass_seneca'
  };

  const planSelect = document.getElementById('fPlan');
  const contactSection = document.getElementById('contacto');
  const stripeBtn = document.getElementById('fStripeBtn');
  const stripeNotice = document.getElementById('fStripeNotice');
  const form = document.getElementById('aulyaContactForm');
  const submitBtn = document.getElementById('fSubmitBtn');
  const successBox = document.getElementById('fSuccessBox');

  function syncPlanPaymentUI() {
    const code = planSelect ? planSelect.value : 'pack_centro_anual';
    const isWaitlist = code === 'lista_espera_gestion';
    if (stripeBtn) stripeBtn.classList.toggle('hidden', isWaitlist);
    if (submitBtn) {
      submitBtn.textContent = isWaitlist
        ? 'Apuntarme a la lista de espera'
        : 'Solicitar con factura / transferencia';
      submitBtn.classList.toggle('btn-emerald', isWaitlist);
      submitBtn.classList.toggle('btn-outline', !isWaitlist);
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

  function showStripeNotice(msg, isError) {
    if (!stripeNotice) return;
    stripeNotice.textContent = msg;
    stripeNotice.className = 'form-notice' + (isError ? ' is-error' : '');
  }

  stripeBtn?.addEventListener('click', async () => {
    const planCode = planSelect ? planSelect.value : 'pack_centro_anual';
    const stripeCode = STRIPE_PLAN_MAP[planCode];
    if (!stripeCode) return;

    const emailEl = document.getElementById('fEmail');
    const schoolEl = document.getElementById('fSchool');
    const nameEl = document.getElementById('fName');
    const emailVal = (emailEl ? emailEl.value : '').trim();
    if (!emailVal || !emailVal.includes('@')) {
      showStripeNotice('Introduce primero tu correo (@g.educaand.es o centro) para recibir tu código al instante tras el pago.', true);
      emailEl?.focus();
      return;
    }

    stripeBtn.disabled = true;
    showStripeNotice('Conectando con pasarela segura Stripe…', false);
    try {
      const res = await fetch(BACKEND_STRIPE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planCode: stripeCode,
          email: emailVal.toLowerCase(),
          schoolName: (schoolEl ? schoolEl.value : '').trim(),
          name: (nameEl ? nameEl.value : '').trim(),
          successUrl: 'https://aulya.es/?pago=ok#contacto',
          cancelUrl: 'https://aulya.es/?pago=cancelado#contacto'
        })
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json && json.url) {
        window.location.href = json.url;
        return;
      }
      showStripeNotice('El pago automático con tarjeta se está activando. Pulsa «Solicitar con factura / transferencia» y te enviaremos tu código hoy mismo.', true);
    } catch {
      showStripeNotice('No se pudo conectar con Stripe ahora mismo. Usa el botón de solicitud debajo.', true);
    } finally {
      stripeBtn.disabled = false;
    }
  });

  // Handle return from Stripe Checkout (?pago=ok)
  try {
    const qs = new URLSearchParams(window.location.search);
    if (qs.get('pago') === 'ok' && form && successBox) {
      form.classList.add('hidden');
      successBox.innerHTML = `
        <strong>✓ ¡Pago completado con éxito!</strong>
        <p>Hemos enviado tu código de licencia oficial a tu correo electrónico. Ya puedes activarlo en segundos en tu aplicación:</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <a href="https://seneca.aulya.es" target="_blank" rel="noopener" class="btn btn-emerald btn-sm">Activar en Séneca Clic →</a>
          <a href="https://pass.aulya.es" target="_blank" rel="noopener" class="btn btn-navy btn-sm">Activar en Aulya Pass →</a>
        </div>
      `;
      successBox.classList.remove('hidden');
      qs.delete('pago');
      const cleanUrl = window.location.pathname + (qs.toString() ? '?' + qs.toString() : '') + window.location.hash;
      window.history.replaceState({}, '', cleanUrl);
    }
  } catch {}

  /* 6. Unified License & Waitlist Request Form -> POST app.aulya.es/api/suite/request-license */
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
})();
