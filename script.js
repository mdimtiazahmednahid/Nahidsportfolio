(() => {
  'use strict';

  const root = document.documentElement;
  const VIEWS = ['overview', 'work', 'journey', 'contact'];

  // 1. Toast Notification
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  }

  // 2. SPA View Router
  const navButtons = document.querySelectorAll('[data-view]');
  const viewPanels = document.querySelectorAll('.view');

  function setView(viewName, updateHash = true) {
    const target = VIEWS.includes(viewName) ? viewName : 'overview';

    viewPanels.forEach((panel) => {
      const isMatch = panel.id === `view-${target}`;
      panel.classList.toggle('active', isMatch);
      panel.hidden = !isMatch;
    });

    navButtons.forEach((btn) => {
      const isMatch = btn.getAttribute('data-view') === target;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    if (updateHash && window.location.hash !== `#${target}`) {
      history.replaceState(null, '', `#${target}`);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.getAttribute('data-view')));
  });

  document.querySelectorAll('[data-jump], [data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const target = el.getAttribute('data-jump') || el.getAttribute('data-nav');
      if (target) {
        e.preventDefault();
        setView(target);
      }
    });
  });

  // Keyboard shortcuts (1-4) when not typing in an input
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;
    const idx = Number(e.key) - 1;
    if (idx >= 0 && idx < VIEWS.length) {
      setView(VIEWS[idx]);
    }
  });

  // Initialize from hash
  const initialHash = window.location.hash.replace('#', '');
  setView(VIEWS.includes(initialHash) ? initialHash : 'overview', false);
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    if (VIEWS.includes(hash)) setView(hash, false);
  });

  // 3. Theme Toggle
  document.querySelectorAll('.theme-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('nahid-theme', next);
      showToast(next === 'dark' ? 'Dark mode' : 'Light mode');
    });
  });

  // 4. Live Dhaka Clock (BST / UTC+6)
  const clockEls = document.querySelectorAll('.dhaka-clock');
  function updateClock() {
    if (!clockEls.length) return;
    try {
      const formatted = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
      clockEls.forEach((el) => {
        el.textContent = `${formatted} BST`;
      });
    } catch {
      clockEls.forEach((el) => {
        el.textContent = 'GMT+6';
      });
    }
  }
  updateClock();
  setInterval(updateClock, 30000);

  // 5. Project Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      projectCards.forEach((card) => {
        const match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  // 6. Copy Email
  document.querySelectorAll('.copy-email-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-email') || 'mdimtiazahmednahid@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email copied to clipboard');
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  });

  // 7. Contact Form (Netlify Forms native POST on Netlify, mailto fallback elsewhere)
  const contactForm = document.getElementById('contactForm');
  contactForm?.addEventListener('submit', (e) => {
    if (window.location.hostname.includes('netlify')) return;
    e.preventDefault();
    const data = new FormData(contactForm);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const subject = String(data.get('subject') || 'Portfolio Inquiry').trim();
    const message = String(data.get('message') || '').trim();
    const body = `Hi Nahid,\n\n${message}\n\n— ${name} (${email})`;
    showToast('Opening your email client...');
    window.location.href = `mailto:mdimtiazahmednahid@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    contactForm.reset();
  });
})();
