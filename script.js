// script.js
(function() {
  'use strict';

  const WEBHOOK = "https://script.google.com/macros/s/AKfycbyog3_h4c_Z1tKiZ718_C0eo2K6kbuuY_9WxixVnE8ZdF0VlGpbhzzdJK3QSU34MfpH/exec";

  // ── Hero load (Ken Burns zoom) ──
  setTimeout(() => {
    const hero = document.getElementById('hero');
    if (hero) hero.classList.add('loaded');
  }, 80);

  // ── Topbar solid on scroll + progress bar ──
  const topbar = document.getElementById('topbar');
  const prog = document.getElementById('prog');
  
  function updateProgressAndTopbar() {
    const s = window.scrollY;
    if (topbar) {
      topbar.classList.toggle('solid', s > 80);
    }
    if (prog) {
      const pct = s / (document.body.scrollHeight - window.innerHeight) * 100;
      prog.style.width = pct + '%';
    }
  }
  
  window.addEventListener('scroll', updateProgressAndTopbar, { passive: true });
  updateProgressAndTopbar(); // initial call

  // ── Reveal on scroll (fade-up animation) ──
  const revObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('vis');
        obs.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -64px 0px', threshold: 0.08 });
  
  document.querySelectorAll('.reveal').forEach(el => revObs.observe(el));

  // ── Animate score bars (sensorial section) ──
  const scoresEl = document.getElementById('scores');
  if (scoresEl) {
    const scoreObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            const fills = scoresEl.querySelectorAll('.score-bar-fill');
            fills.forEach((el, i) => {
              setTimeout(() => el.classList.add('animate'), i * 100);
            });
          }, 200);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    scoreObs.observe(scoresEl);
  }

  // ── Animate stock bar (reserva section) ──
  const stockBar = document.getElementById('stockBar');
  if (stockBar) {
    const stockBarObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            stockBar.classList.add('animate');
          }, 300);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    stockBarObs.observe(stockBar);
  }

  // ── Toast notification system ──
  function toast(msg, duration = 4000) {
    const toastEl = document.getElementById('toast');
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('vis');
    setTimeout(() => toastEl.classList.remove('vis'), duration);
  }

  // ── Send data to Google Sheets via POST (no-cors mode) ──
  async function sendToSheets(data) {
    try {
      // Using no-cors mode - we can't read response but request is sent
      await fetch(WEBHOOK, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      return true;
    } catch (e) {
      console.error('Sheet submission error:', e);
      return false;
    }
  }

  // ── Global function for reservation (called from inline onclick) ──
  window.reservar = async function() {
    const nomeInput = document.getElementById('f-nome');
    const emailInput = document.getElementById('f-email');
    const whatsInput = document.getElementById('f-whats');
    
    if (!nomeInput || !emailInput || !whatsInput) {
      toast('Erro: campos não encontrados.');
      return;
    }
    
    const nome = nomeInput.value.trim();
    const email = emailInput.value.trim();
    const whats = whatsInput.value.trim();

    // Validation
    if (!nome || !email || !whats) {
      toast('Preencha todos os campos.');
      return;
    }
    
    if (!email.includes('@') || !email.includes('.')) {
      toast('E-mail inválido.');
      return;
    }

    const btn = document.getElementById('submitBtn');
    if (!btn) return;
    
    const originalText = btn.textContent;
    btn.textContent = 'Enviando…';
    btn.disabled = true;

    const ok = await sendToSheets({
      nome: nome,
      email: email,
      whatsapp: whats,
      produto: 'Ninho do Gavião — 250g',
      origem: 'LP Lançamento',
      data: new Date().toISOString()
    });

    if (ok) {
      // Hide form and stock display
      const formFields = document.getElementById('formFields');
      const reservaStock = document.querySelector('.reserva-stock');
      if (formFields) formFields.style.display = 'none';
      if (reservaStock) reservaStock.style.display = 'none';
      
      // Show success message
      const successDiv = document.getElementById('formSuccess');
      if (successDiv) {
        successDiv.classList.add('vis');
        // Smooth scroll to success message
        successDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else {
      btn.textContent = originalText;
      btn.disabled = false;
      toast('Erro ao enviar. Tente novamente.');
    }
  };

  // ── Attach event listener to submit button (fallback for inline onclick) ──
  const submitBtn = document.getElementById('submitBtn');
  if (submitBtn) {
    // Remove any existing inline onclick to avoid double calls, but preserve our handler
    // The button has onclick="reservar()" in HTML, we'll keep both but prevent duplicate
    // Better: replace with our own listener
    submitBtn.removeAttribute('onclick');
    submitBtn.addEventListener('click', window.reservar);
  }

  // ── Smooth anchor scrolling for topbar links (already handled by CSS scroll-behavior) ──
  // Additional: ensure that clicking on CTA buttons that point to #reserva works smoothly
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({ behavior: 'smooth' });
        // Update URL without jumping
        history.pushState(null, null, targetId);
      }
    });
  });

  // ── Optional: Dynamic stock number update (simulate real-time, just for ambiance) ──
  // Not critical, but adds a subtle dynamic feel
  const stockCountSpan = document.querySelector('.stock-count');
  if (stockCountSpan) {
    // Simulate slight variation for realism (between 68-78 remaining)
    const baseRemaining = 20;
    const variation = Math.floor(Math.random() * 11) - 5; // -5 to +5
    let remaining = Math.max(20, Math.min(85, baseRemaining + variation));
    stockCountSpan.innerHTML = `~${remaining}<em>restantes</em>`;
    
    // Update stock bar percentage based on new remaining
    const total = 100;
    const pct = ((total - remaining) / total) * 100;
    const stockBarFill = document.getElementById('stockBar');
    if (stockBarFill) {
      stockBarFill.style.setProperty('--pct', pct + '%');
    }
  }

  // ── Parallax-like effect for hero image (subtle mouse move) ──
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) {
    document.addEventListener('mousemove', (e) => {
      const mouseX = e.clientX / window.innerWidth;
      const mouseY = e.clientY / window.innerHeight;
      const moveX = (mouseX - 0.5) * 12;
      const moveY = (mouseY - 0.5) * 8;
      heroImg.style.transform = `scale(1.08) translate(${moveX}px, ${moveY}px) translateZ(0)`;
    });
    
    // Reset on mouse leave window area
    document.addEventListener('mouseleave', () => {
      heroImg.style.transform = 'scale(1.08) translate(0, 0) translateZ(0)';
    });
  }

  // ── Lazy load images enhancement (already have loading="lazy", but ensure any other) ──
  // Also add a small preload effect for the hero background
  const heroBg = document.querySelector('.hero-img');
  if (heroBg) {
    const img = new Image();
    img.src = 'https://i.imgur.com/MbK9slu.gif';
  }

  // ── Intersection Observer for additional visual polish: fade-in for sensorial quote ──
  const quoteEl = document.querySelector('.sensorial-quote');
  if (quoteEl) {
    const quoteObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          quoteObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    quoteEl.style.transition = 'opacity 0.8s var(--ease-out), transform 0.8s var(--ease-out)';
    quoteEl.style.opacity = '0';
    quoteEl.style.transform = 'translateY(20px)';
    quoteObs.observe(quoteEl);
  }

  // ── Additional: Processo section reveal enhancement (already handled by .reveal) ──
  // Ensure that any dynamic content gets proper styling
  
  console.log('Ninho do Gavião — Lucca Cafés Especiais | Landing page loaded');
})();