const WHATSAPP_LINK = "https://wa.me/201014709207";
const FORM_LINK = "https://docs.google.com/forms/d/e/1FAIpQLSfQ1BIQzUzxga6NhiYrvbY4R4UqhJyTKQXUB1jPU0nGpbbkgw/viewform?usp=dialog";
function toggleTheme() {
  document.body.classList.toggle("dark");
  try {
    localStorage.setItem('site_theme_dark', document.body.classList.contains('dark') ? '1' : '0');
  } catch (e) { }
  try { document.dispatchEvent(new CustomEvent('themechange')); } catch (e) { }
}
(function initTheme() {
  try {
    const t = localStorage.getItem('site_theme_dark');
    if (t === '1') {
      document.body.classList.add('dark');
      try { document.dispatchEvent(new CustomEvent('themechange')); } catch (e) { }
    }
  } catch (e) { }
})();
function safeQuery(selector, root = document) {
  try { return root.querySelector(selector); } catch (e) { return null; }
}
function safeQueryAll(selector, root = document) {
  try { return Array.from(root.querySelectorAll(selector)); } catch (e) { return []; }
}
function openUrlNewTab(url) {
  try { window.open(url, "_blank"); } catch (e) { window.location.href = url; }
}
const menu = document.getElementById("menu");
const burgerNodes = safeQueryAll('.burger');
const siteNavbar = document.getElementById('siteNavbar') || document.querySelector('.navbar');

function setMenuState(isOpen) {
  if (!menu) return;
  menu.classList.toggle("open", !!isOpen);
  menu.setAttribute('aria-hidden', !!isOpen ? 'false' : 'true');
  burgerNodes.forEach(nb => nb.setAttribute('aria-expanded', !!isOpen ? 'true' : 'false'));
  if (siteNavbar) siteNavbar.classList.toggle('menu-open', !!isOpen);
}

function toggleMenu() {
  const isOpen = !!(menu && menu.classList.contains('open'));
  setMenuState(!isOpen);
}

function closeMenu() {
  setMenuState(false);
}
burgerNodes.forEach(b => {
  b.addEventListener('click', (e) => {
    e.preventDefault();
    toggleMenu();
  });
  b.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleMenu();
    }
    if (e.key === 'Escape') {
      closeMenu();
    }
  });
});
document.addEventListener('DOMContentLoaded', () => {
  if (menu) { menu.classList.remove('open'); menu.setAttribute('aria-hidden', 'true'); }
  burgerNodes.forEach(nb => nb.setAttribute('aria-expanded', 'false'));
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 920) closeMenu();
});
function go(hash) {
  if (!hash) hash = "#home";
  history.replaceState(null, '', hash);
  show(hash);
}

function show(hash) {
  if (!hash) hash = "#home";
  const id = hash.replace("#", "");
  safeQueryAll('.page').forEach(p => { p.classList.remove('active'); p.hidden = true; });
  const els = Array.from(document.querySelectorAll(`[id="${id}"]`));
  if (els.length === 0) {
    const fallback = document.getElementById('home');
    if (fallback) { fallback.classList.add('active'); fallback.hidden = false; }
    closeMenu();
    return;
  }
  els.forEach(el => {
    if (el.classList.contains('page')) {
      el.classList.add('active');
      el.hidden = false;
    } else {
      el.hidden = false;
      el.classList.add('active');
    }
  });

  closeMenu();
}
window.addEventListener("hashchange", () => show(location.hash));
window.addEventListener('load', () => show(location.hash || '#home'));
function openWhatsApp() { openUrlNewTab(WHATSAPP_LINK); }
function openForm() {
  if (!FORM_LINK || FORM_LINK.includes("PUT_YOUR_GOOGLE_FORM_LINK_HERE")) {
    alert("ضع رابط جوجل فورم داخل ملف script.js في المتغير FORM_LINK.");
    return;
  }
  openUrlNewTab(FORM_LINK);
}
window.openWhatsApp = openWhatsApp;
window.openForm = openForm;
window.toggleTheme = toggleTheme;
const TEST_KEY = "lg_testimonials";
function getTestimonials() { try { return JSON.parse(localStorage.getItem(TEST_KEY) || "[]"); } catch (e) { return []; } }
function setTestimonials(arr) { try { localStorage.setItem(TEST_KEY, JSON.stringify(arr)); } catch (e) { } }
function defaultTestimonials() {
  return [
    { name: "أحمد ممدوح.", rate: 5, text: "بدل القطعة بسرعة والشغل كان ممتاز جداً، أنصح بيهم." },
    { name: "سارة جمال.", rate: 5, text: "خدمة محترفة وموظفين مهذبين. الجهاز بقى زي الجديد." },
    { name: "محمود علي.", rate: 4, text: "وصلوا في المعاد، والسعر كان مناسب." }
  ];
}
function computeRatingSummary(list) {
  if (!list || list.length === 0) return { avg: 5, count: 0, breakdown: [0, 0, 0, 0, 0] };
  const count = list.length;
  const sum = list.reduce((s, r) => s + (r.rate || 0), 0);
  const avg = Math.round((sum / count) * 10) / 10;
  const breakdown = [5, 4, 3, 2, 1].map(st => list.filter(r => r.rate === st).length);
  return { avg, count, breakdown };
}

function renderTestimonials() {
  let arr = getTestimonials();
  if (arr.length === 0) { arr = defaultTestimonials(); setTestimonials(arr); }
  const summary = computeRatingSummary(arr);
  const forcedBreakdown = [2580, 1543, 87, 0, 0];
  const forcedTotal = forcedBreakdown.reduce((s, n) => s + n, 0);
  const weightedSum = 5 * forcedBreakdown[0] + 4 * forcedBreakdown[1] + 3 * forcedBreakdown[2] + 2 * forcedBreakdown[3] + 1 * forcedBreakdown[4];
  const forcedAvg = forcedTotal > 0 ? Math.round((weightedSum / forcedTotal) * 10) / 10 : 0;
  summary.breakdown = forcedBreakdown.slice();
  summary.count = forcedTotal;
  summary.avg = forcedAvg;

  const avgNumEl = document.getElementById('avgRatingNum');
  const avgStarsEl = document.getElementById('avgStars');
  const countEl = document.getElementById('reviewsCount');
  const barsEl = document.getElementById('ratingBars');
  const grid = document.getElementById('reviewsGrid');

  if (avgNumEl) avgNumEl.textContent = summary.avg;
  if (avgStarsEl) avgStarsEl.textContent = '★'.repeat(Math.round(summary.avg)) + '☆'.repeat(5 - Math.round(summary.avg));
  if (countEl) countEl.textContent = `من ${summary.count} تقييم`;

  if (barsEl) {
    barsEl.innerHTML = '';
    const total = summary.count || 1;
    [5, 4, 3, 2, 1].forEach((s, i) => {
      const pct = Math.round((summary.breakdown[i] / total) * 100);
      const row = document.createElement('div');
      row.className = 'rating-bar';
      row.innerHTML = `<div style="width:40px;text-align:right">${s}★</div><div class="bar"><i style="width:${pct}%"></i></div><div style="width:40px">${summary.breakdown[i]}</div>`;
      barsEl.appendChild(row);
    });
  }

  if (grid) {
    grid.innerHTML = '';
    arr.forEach(r => {
      const card = document.createElement('div');
      card.className = 'review-card';
      card.innerHTML = `<div class="r-name">${r.name || 'عميل'}</div>
                        <div class="r-stars">${'★'.repeat(r.rate) + '☆'.repeat(5 - r.rate)}</div>
                        <div class="r-text">${r.text}</div>`;
      grid.appendChild(card);
    });
  }
}
document.addEventListener('DOMContentLoaded', () => {
  renderTestimonials();
  const img = document.getElementById('heroImagePlaceholder');
  if (img && !img.src.includes('PUT_IMAGE_LINK_HERE')) {
    const note = img.nextElementSibling;
    if (note) note.style.display = 'none';
  }
  safeQueryAll('.nav-link').forEach(a => {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      const h = this.getAttribute('data-hash') || '#home';
      go(h);
      show(h);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
  safeQueryAll('.nav-order').forEach(a => {
    a.addEventListener('click', function (e) { e.preventDefault(); openForm(); });
  });
  const logoText = document.querySelector('.navbar-logo-text') || document.querySelector('.logo-text');
  if (logoText) {
    logoText.addEventListener('click', function () {
      go('#home'); show('#home'); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    logoText.style.cursor = 'pointer';
  }
  const navThemeToggle = document.getElementById('navThemeToggle');
  if (navThemeToggle) {
    if (!navThemeToggle.dataset.originalText) navThemeToggle.dataset.originalText = navThemeToggle.textContent.trim();
    navThemeToggle.addEventListener('click', function (e) { e.preventDefault(); toggleTheme(); });
  }
  safeQueryAll('summary').forEach(s => {
    s.setAttribute('tabindex', '0');
    s.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        s.parentElement.open = !s.parentElement.open;
      }
    });
  });
  safeQueryAll('.service-pane').forEach(p => {
    if (!p.classList.contains('active')) p.hidden = true;
  });
  safeQueryAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
      const href = (this.getAttribute('href') || '').slice(1);
      if (!href) return;
      if (this.classList.contains('nav-link') || this.hasAttribute('data-hash')) return;
      if (['about', 'privacy', 'home'].includes(href)) {
        e.preventDefault();
        history.replaceState(null, '', '#' + href);
        handleRouting();
      }
    });
  });
  if (typeof window.initReveals === 'function') {
    setTimeout(() => { try { window.initReveals(); } catch (e) { } }, 80);
  }
});
(function servicesTabs() {
  document.addEventListener('click', function (e) {
    const t = e.target.closest('.service-tabs .tab');
    if (!t) return;
    const parent = t.parentElement;
    parent.querySelectorAll('.tab').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
    t.classList.add('active'); t.setAttribute('aria-selected', 'true');
    const target = t.getAttribute('data-tab');
    safeQueryAll('.service-pane').forEach(p => {
      if (p.id === target) { p.classList.add('active'); p.hidden = false; }
      else { p.classList.remove('active'); p.hidden = true; }
    });
    const el = document.getElementById('services');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.addEventListener('keydown', function (e) {
    const active = document.activeElement;
    if (!active || !active.classList.contains) return;
    if (!active.classList.contains('tab')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const tabs = Array.from(active.parentElement.querySelectorAll('.tab'));
      const idx = tabs.indexOf(active);
      const nextIdx = e.key === 'ArrowLeft' ? Math.max(0, idx - 1) : Math.min(tabs.length - 1, idx + 1);
      tabs[nextIdx].focus();
      tabs[nextIdx].click();
    }
  });
  safeQueryAll('.service-tabs .tab').forEach(t => {
    t.setAttribute('tabindex', '0');
    t.setAttribute('role', 'tab');
    if (!t.hasAttribute('aria-selected')) t.setAttribute('aria-selected', t.classList.contains('active') ? 'true' : 'false');
  });
})();
(function accordions() {
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.acc-trigger');
    if (!btn) return;
    const panel = btn.nextElementSibling;
    if (!panel) return;
    const open = panel.style.display === 'block';
    const acc = btn.closest('.accordion');
    if (acc) {
      acc.querySelectorAll('.acc-panel').forEach(p => p.style.display = 'none');
    }
    panel.style.display = open ? 'none' : 'block';
  });
})();
(function runKpis() {
  const kpis = document.querySelectorAll('.kpi-num');
  if (!kpis || kpis.length === 0) return;
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        if (el.dataset.animated) return;
        el.dataset.animated = '1';
        const target = parseInt(el.getAttribute('data-target') || '0', 10);
        const dur = 1400;
        const startTime = performance.now();
        function tick(now) {
          const elapsed = now - startTime;
          const progress = Math.min(1, elapsed / dur);
          const cur = Math.floor(progress * target);
          el.textContent = cur.toLocaleString('ar-EG');
          if (progress < 1) requestAnimationFrame(tick);
          else el.textContent = target.toLocaleString('ar-EG');
        }
        requestAnimationFrame(tick);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.4 });
  kpis.forEach(k => io.observe(k));
})();
let lastScrollY = window.scrollY || 0;
let ticking = false;

function handleHeaderScrollNow() {
  if (!siteNavbar) return;
  const current = window.scrollY || 0;
  const scrolled = current > 20;
  siteNavbar.classList.toggle('scrolled', scrolled);

  const menuOpen = menu && menu.classList.contains('open');
  if (menuOpen) {
    siteNavbar.classList.remove('hidden');
    lastScrollY = current;
    ticking = false;
    return;
  }

  if (current > lastScrollY && current > 100) {
    siteNavbar.classList.add('hidden');
  } else {
    siteNavbar.classList.remove('hidden');
  }
  lastScrollY = current <= 0 ? 0 : current;
  ticking = false;
}
function handleHeaderScroll() {
  if (!ticking) {
    window.requestAnimationFrame(handleHeaderScrollNow);
    ticking = true;
  }
}
window.addEventListener('scroll', handleHeaderScroll, { passive: true });
(function ensureLogoText() {
  const img = document.querySelector('.navbar-logo-img') || document.getElementById('siteLogoImg');
  const text = document.querySelector('.navbar-logo-text') || document.querySelector('.logo-text');
  if (img && text) {
    if (!img.src || img.src.trim() === "") {
      img.style.display = 'none';
      text.style.display = 'block';
    } else {
      img.addEventListener('error', function () { img.style.display = 'none'; text.style.display = 'block'; });
    }
  }
})();
(function initReveals() {
  const nodes = Array.from(document.querySelectorAll('[data-aos], [data-reveal], .reveal, .float-up'));
  if (!nodes || nodes.length === 0) {
    window.initReveals = function () { };
    return;
  }
  nodes.forEach(el => {
    if (!el.classList.contains('aos-prepare')) el.classList.add('aos-prepare');
    const delay = el.getAttribute('data-aos-delay') || el.dataset.delay;
    const dur = el.getAttribute('data-aos-duration') || el.dataset.duration;
    const styles = [];
    if (delay) styles.push(`transition-delay: ${parseInt(delay, 10)}ms`);
    if (dur) styles.push(`transition-duration: ${parseInt(dur, 10)}ms`);
    if (styles.length) el.style.cssText += styles.join(';');
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        try { entry.target.classList.add('in-view', 'aos-animate'); } catch (e) { }
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  nodes.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      el.classList.add('in-view', 'aos-animate');
    } else {
      io.observe(el);
    }
  });
  window.initReveals = function () {
    nodes.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) { el.classList.add('in-view', 'aos-animate'); }
    });
  };
})();
window.addEventListener('scroll', function () {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const offset = window.pageYOffset;
  if (window.innerWidth > 900) {
    hero.style.backgroundPositionY = (offset * 0.04) + 'px';
  } else {
    hero.style.backgroundPositionY = '';
  }
}, { passive: true });
function showHero(name) {
  const aboutHero = document.getElementById('hero-about') || document.querySelector('[data-hero="about"]');
  const privacyHero = document.getElementById('hero-privacy') || document.querySelector('[data-hero="privacy"]');

  [aboutHero, privacyHero].forEach(h => { if (!h) return; h.classList.remove('active', 'in-view'); });

  const toShow = (name === 'privacy') ? privacyHero : aboutHero;
  if (!toShow) return;
  toShow.classList.add('active');
  setTimeout(() => toShow.classList.add('in-view'), 40);

  document.title = (name === 'privacy') ? 'فيوتشر هوم — سياسة الخصوصية' : 'فيوتشر هوم — من نحن';
}
function handleRouting() {
  const params = new URLSearchParams(location.search);
  let page = params.get('page');

  if (!page && location.hash) page = location.hash.replace('#', '');
  page = (page || '').toLowerCase();
  const valid = (page === 'privacy' || page === 'about');
  if (valid) {
    show('#' + page);
    try { showHero(page); } catch (e) { }
    const target = document.getElementById(page);
    if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 140);
  } else {
    show('#home');
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
  }
}
window.addEventListener('popstate', handleRouting);
window.addEventListener('hashchange', handleRouting);
document.addEventListener('DOMContentLoaded', handleRouting);
function showHero(name) {
  const aboutHero = document.getElementById('hero-about');
  const privacyHero = document.getElementById('hero-privacy');
  [aboutHero, privacyHero].forEach(h => {
    if (!h) return;
    h.classList.remove('active');
    h.classList.remove('in-view');
  });

  const toShow = (name === 'privacy') ? privacyHero : aboutHero;
  if (!toShow) return;
  toShow.classList.add('active');
  setTimeout(() => toShow.classList.add('in-view'), 40);
  if (name === 'privacy') {
    document.title = 'فيوتشر هوم — سياسة الخصوصية';
  } else {
    document.title = 'فيوتشر هوم — من نحن';
  }
}
function handleRouting() {
  const params = new URLSearchParams(location.search);
  let page = params.get('page');

  if (!page) {
    if (location.hash) {
      page = location.hash.replace('#', '');
    }
  }

  if (page) {
    page = page.toLowerCase();
  }
  const valid = (page === 'privacy' || page === 'about');
  if (valid) {
    show('#' + page);
    try { showHero(page); } catch (e) { }
    const target = document.getElementById(page);
    if (target) {
      setTimeout(() => { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 140);
    }
  } else {
    show('#home');
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
  }
}
window.addEventListener('popstate', handleRouting);
window.addEventListener('hashchange', handleRouting);
document.addEventListener('DOMContentLoaded', function () {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('[data-reveal], .reveal').forEach(el => {
    if (el.classList.contains('active')) {
      el.classList.add('in-view');
    } else {
      obs.observe(el);
    }
  });
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
      if (this.classList.contains('nav-link') || this.hasAttribute('data-hash')) return;
      const href = (this.getAttribute('href') || '').slice(1);
      if (!href) return;
      if (!['about', 'privacy', 'home'].includes(href)) return;
      e.preventDefault();
      history.replaceState(null, '', '#' + href);
      handleRouting();
    });
  });
  handleRouting();
  document.querySelectorAll('summary').forEach(s => {
    s.setAttribute('tabindex', '0');
    s.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        s.parentElement.open = !s.parentElement.open;
      }
    });
  });
});
document.addEventListener('DOMContentLoaded', function () {
  const burger = document.querySelector('.burger');
  const panel = document.querySelector('.navbar-links');
  const header = document.querySelector('.navbar');

  if (!burger || !panel || !header) return;
  function openPanel() {
    panel.classList.add('open');
    panel.style.display = 'flex';
    panel.style.position = 'fixed';
    panel.style.zIndex = 2199;
    panel.style.pointerEvents = 'auto';
    const viewportPadding = 12;
    const panelWidth = Math.min(420, window.innerWidth - viewportPadding * 2);
    panel.style.width = panelWidth + 'px';
    const headerRect = header.getBoundingClientRect();
    const top = Math.ceil(headerRect.bottom + 4);
    panel.style.top = top + 'px';
    const burgerRect = burger.getBoundingClientRect();
    let left = Math.round(burgerRect.left + burgerRect.width / 2 - panelWidth / 2);
    left = Math.max(viewportPadding, Math.min(left, window.innerWidth - panelWidth - viewportPadding));
    panel.style.left = left + 'px';
    panel.style.right = 'auto';
    panel.style.transform = 'none';
  }

  function closePanel() {
    panel.classList.remove('open');
    panel.style.display = 'none';
    panel.style.left = '';
    panel.style.top = '';
    panel.style.width = '';
    panel.style.position = '';
    panel.style.zIndex = '';
    panel.style.pointerEvents = '';
  }
  burger.addEventListener('click', function (e) {
    e.stopPropagation();
    if (panel.classList.contains('open')) closePanel();
    else openPanel();
  });
  document.addEventListener('click', function (e) {
    if (!panel.classList.contains('open')) return;
    if (panel.contains(e.target) || burger.contains(e.target)) return;
    closePanel();
  });

  window.addEventListener('resize', function () {
    if (panel.classList.contains('open')) openPanel();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePanel();
  });
});
