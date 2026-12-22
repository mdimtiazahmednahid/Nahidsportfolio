(() => {
  'use strict';

  const root = document.documentElement;
  const toast = document.getElementById('toast');
  let timer = null;

  function notify(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 2000);
  }

  // Theme toggle
  document.getElementById('themeToggle')?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('nahid-theme', next);
  });

  // Expand / collapse extra projects
  const toggleBtn = document.getElementById('toggleProjects');
  const extras = document.querySelectorAll('.row.extra');
  toggleBtn?.addEventListener('click', () => {
    const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    extras.forEach((el) => { el.hidden = expanded; });
    toggleBtn.setAttribute('aria-expanded', String(!expanded));
    toggleBtn.textContent = expanded ? 'Show all 8' : 'Show top 3';
  });

  // Copy email
  document.getElementById('copyEmail')?.addEventListener('click', async (e) => {
    const email = e.currentTarget.getAttribute('data-email') || 'mdimtiazahmednahid@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      notify('Email copied');
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });

  // Live Dhaka time
  const clock = document.getElementById('dhakaClock');
  function updateClock() {
    if (!clock) return;
    try {
      const t = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
      clock.textContent = `Dhaka · ${t}`;
    } catch {
      clock.textContent = 'Dhaka, BD';
    }
  }
  updateClock();
  setInterval(updateClock, 30000);

  // Contact form (Netlify Forms on Netlify, mailto fallback elsewhere)
  const form = document.getElementById('contactForm');
  form?.addEventListener('submit', (e) => {
    if (window.location.hostname.includes('netlify')) return;
    e.preventDefault();
    const d = new FormData(form);
    const subject = String(d.get('subject') || 'Portfolio Inquiry').trim();
    const body = `Hi Nahid,\n\n${String(d.get('message') || '').trim()}\n\n— ${String(d.get('name') || '').trim()} (${String(d.get('email') || '').trim()})`;
    window.location.href = `mailto:mdimtiazahmednahid@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    form.reset();
  });
})();
