(() => {
  // 1. Dynamic Footer Year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Live Dhaka Local Time (Asia/Dhaka, GMT+6)
  const timeEl = document.getElementById('dhakaTime');
  const updateDhakaTime = () => {
    if (!timeEl) return;
    try {
      const formatted = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
      timeEl.textContent = `BST ${formatted}`;
    } catch {
      timeEl.textContent = 'GMT+6';
    }
  };
  updateDhakaTime();
  setInterval(updateDhakaTime, 30000);

  // 3. Theme Toggle (Light / Dark)
  const themeToggle = document.getElementById('themeToggle');
  themeToggle?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('nahid-theme', next);
  });

  // 4. Mobile Menu Drawer
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const toggleMobileMenu = (forceClose = false) => {
    if (!menuToggle || !mobileNav) return;
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    const shouldOpen = forceClose ? false : !isExpanded;
    menuToggle.setAttribute('aria-expanded', String(shouldOpen));
    mobileNav.hidden = !shouldOpen;
  };

  menuToggle?.addEventListener('click', () => toggleMobileMenu());
  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => toggleMobileMenu(true));
  });

  // 5. Toast Helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  };

  // 6. One-Click Email Copy
  document.querySelectorAll('[data-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-email');
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email copied to clipboard');
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  });

  // 7. Project Category Filter
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all';
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });

      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const match = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  // 8. Scroll Reveal Observer
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // 9. Active Navigation Link Highlight on Scroll
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  // 10. Contact Form Handler (works on static hosts like GitHub Pages & Netlify)
  const contactForm = document.getElementById('contactForm');
  contactForm?.addEventListener('submit', (event) => {
    const isNetlify = window.location.hostname.includes('netlify');
    if (isNetlify) return; // Let Netlify Forms handle native POST

    event.preventDefault();
    const formData = new FormData(contactForm);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const subject = String(formData.get('subject') || 'Portfolio Inquiry').trim();
    const message = String(formData.get('message') || '').trim();

    const body = `Hi Nahid,\n\n${message}\n\n— ${name} (${email})`;
    const mailtoUrl = `mailto:mdimtiazahmednahid@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    showToast('Opening your email client...');
    window.location.href = mailtoUrl;
    contactForm.reset();
  });
})();
