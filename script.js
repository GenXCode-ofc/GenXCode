// script.js - iframe-based single-submit handler + UI glue
(function () {
  if (window.__genxcode_iframe_submit) return;
  window.__genxcode_iframe_submit = true;

  document.addEventListener('DOMContentLoaded', function () {
    const joinHero = document.getElementById('joinHero');
    const joinTop = document.getElementById('joinTop');
    const joinBottom = document.getElementById('joinBottom');
    const modal = document.getElementById('modal');
    const closeModal = document.getElementById('closeModal');
    const cancelForm = document.getElementById('cancelForm');
    const joinForm = document.getElementById('joinForm');
    const formResult = document.getElementById('formResult');
    const yearSpan = document.getElementById('year');
    const cursorGlow = document.getElementById('cursor-glow');
    const iframe = document.getElementById('formspark-target');
    const submitBtn = document.getElementById('submitBtn');

    if (yearSpan) yearSpan.textContent = new Date().getFullYear();

    function openModal() {
      if (!modal) return;
      modal.style.display = 'flex';
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      const first = document.getElementById('name') || (joinForm && joinForm.elements && joinForm.elements[0]);
      if (first) first.focus();
    }
    function closeModalFn() {
      if (!modal) return;
      modal.style.display = 'none';
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    [joinHero, joinTop, joinBottom].forEach(el => { if (el) el.addEventListener('click', openModal); });
    if (closeModal) closeModal.addEventListener('click', closeModalFn);
    if (cancelForm) cancelForm.addEventListener('click', closeModalFn);
    if (modal) {
      modal.addEventListener('click', e => { if (e.target === modal) closeModalFn(); });
    }
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModalFn(); });

    // cursor glow (unchanged)
    const hoverablesSelector = 'a, button, .glow-hover, .member, .feature-card, .vision-card, .nav-link, .social-link';
    if (cursorGlow) {
      document.addEventListener('mousemove', e => {
        cursorGlow.style.left = e.clientX + 'px';
        cursorGlow.style.top = e.clientY + 'px';
        cursorGlow.style.opacity = '1';
      });
      document.addEventListener('mouseleave', () => {
        cursorGlow.style.opacity = '0';
      });
      document.querySelectorAll(hoverablesSelector).forEach(node => {
        node.addEventListener('mouseenter', () => {
          cursorGlow.style.transform = 'translate(-50%,-50%) scale(1.05)';
          cursorGlow.style.width = '220px';
          cursorGlow.style.height = '220px';
          cursorGlow.style.opacity = '1';
        });
        node.addEventListener('mouseleave', () => {
          cursorGlow.style.transform = 'translate(-50%,-50%) scale(0.6)';
          cursorGlow.style.width = '160px';
          cursorGlow.style.height = '160px';
          cursorGlow.style.opacity = '0.9';
        });
      });
    }

    // Defensive: prevent double-clicks and duplicate submits using a small sessionStorage flag
    const PENDING_KEY = 'genxcode_form_pending';
    const DUP_WINDOW = 6000; // ms

    // When the form is submitted natively (by browser), we disable the button immediately to prevent double-click
    if (joinForm) {
      joinForm.addEventListener('submit', function (ev) {
        // If pending, stop user (shouldn't happen often for native POST, but defensive)
        if (sessionStorage.getItem(PENDING_KEY) === '1') {
          ev.preventDefault();
          formResult.style.color = '#ffb86b';
          formResult.textContent = 'Submission in progress...';
          return;
        }
        // Mark pending and disable UI
        sessionStorage.setItem(PENDING_KEY, '1');
        sessionStorage.setItem('genxcode_form_last', String(Date.now()));
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.setAttribute('aria-disabled', 'true');
        }
        formResult.style.color = '#00ffff';
        formResult.textContent = 'Submitting...';
        // Let the browser perform the native POST to the hidden iframe
        // We will listen to the iframe 'load' event to know when the server responded.
      });
    }

    // Listen for the hidden iframe load exactly once per submit:
    // when iframe loads, treat it as completion (success or failure). We can't inspect response cross-origin,
    // but we can assume the POST reached the endpoint (single POST).
    if (iframe) {
      iframe.addEventListener('load', function onIFrameLoad() {
        // Reset pending flag & UI
        sessionStorage.removeItem(PENDING_KEY);
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.removeAttribute('aria-disabled');
        }

        // Show success message briefly
        formResult.style.color = '#00ff9d';
        formResult.textContent = '✅ Form submitted successfully!';
        // reset the form (it has already been posted)
        try { joinForm.reset(); } catch (e) {}
        setTimeout(() => {
          formResult.textContent = '';
          try { closeModalFn(); } catch (e) {}
        }, 1200);

        // Note: we don't remove the iframe listener globally because multiple submissions should also be handled.
        // However, to be safe with rapid submits, pause a bit:
        // (No further action required.)
      });
    }

    // Smooth anchors
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const href = a.getAttribute('href');
        if (href.length > 1) {
          const target = document.querySelector(href);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });

    // Keep typing animation for primary slogan only
    (function animatePrimary() {
      const el = document.getElementById('slogan-primary');
      if (!el) return;
      const phrases = ['Code. Create. Conquer.'];
      let i = 0, j = 0, direction = 1;
      function step() {
        const current = phrases[i];
        el.textContent = current.slice(0, j);
        j += direction;
        if (j > current.length) {
          direction = -1;
          setTimeout(step, 900);
          return;
        }
        if (j < 0) {
          direction = 1;
          j = 0;
          setTimeout(step, 200);
          return;
        }
        setTimeout(step, direction === 1 ? 80 : 26);
      }
      step();
    })();

    // background video error fallback (unchanged)
    const bgVid = document.getElementById('bgVideo');
    if (bgVid) {
      bgVid.addEventListener('error', () => {
        console.warn('Background video load failed — fallback gradient will show.');
      });
    }

    console.log('GenXCode: iframe-native-submit script loaded.');
  });
})();
