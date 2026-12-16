/**
 * NOSTALGIA ZAMAN — Bilingual Interactive Presentation Controller (AR / EN)
 * Preserves scroll position, open episode state, and live HTML5 video playback across language switches.
 */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.NOSTALGIA_DATA;
  const enDict = window.NZ_I18N_EN;
  if (!data || !enDict) return;

  let currentLang = 'ar';
  let openEpisodes = new Set(['01']);
  let activeIdx = 0;

  // Cache authoritative Arabic originals directly from initial HTML DOM
  const arPageTitle = document.title;
  const brandEl = document.getElementById('navBrandTitle');
  const arBrandTitle = brandEl ? brandEl.textContent : 'نوستالجيا زمان';

  const i18nNodes = Array.from(document.querySelectorAll('[data-i18n]'));
  const arTextCache = new Map();
  i18nNodes.forEach((el) => arTextCache.set(el, el.textContent));

  const sections = Array.from(document.querySelectorAll('section[data-sec]'));
  const arSectionTitles = sections.map((s) => s.dataset.title || '');

  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const arNavLabels = new Map();
  navLinks.forEach((l) => arNavLabels.set(l, l.textContent));

  const arPlayerLocale = {
    title: data.showreel.title,
    play: 'تشغيل الفيديو',
    pause: 'إيقاف مؤقت',
    mute: 'كتم الصوت',
    unmute: 'تشغيل الصوت',
    seek: 'شريط التقديم والترجيع',
    volume: 'مستوى الصوت',
    fullscreen: 'ملء الشاشة',
    missing: 'تعذّر تحميل ملف الفيديو'
  };

  // 1. Mount Official ProMedia Showreel Player (stays mounted across language switches)
  const reelMount = document.getElementById('promediaShowreelMount');
  const showreelPlayer = reelMount ? new window.NostalgiaVideoPlayer(reelMount, data.showreel) : null;

  // 2. Render Dynamic Sections (Bilingual)
  function renderDynamic(lang) {
    const isEn = lang === 'en';

    // Stories (Section 11)
    const storiesGrid = document.getElementById('storiesGrid');
    if (storiesGrid) {
      storiesGrid.innerHTML = data.stories.map((st, idx) => {
        const s = isEn ? enDict.stories[idx] : st;
        const label = isEn ? s.label : `مثال حكاية مقترح · ${st.num}`;
        return `
          <article class="archive-card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;">
            <div class="archival-photo-frame js-lightbox" data-src="${st.img}" data-cap="${s.caption}" style="aspect-ratio:4/3;border:none;border-radius:0;border-bottom:1px solid var(--border-gold);">
              <img src="${st.img}" alt="${s.title}" loading="lazy" style="object-position:top center;">
              <div class="archival-caption">${s.caption}</div>
            </div>
            <div style="padding:20px 22px;flex:1;">
              <div class="card-num">${label}</div>
              <h3 style="margin-bottom:8px;">${s.title}</h3>
              <p style="font-size:0.88rem;">${s.summary}</p>
            </div>
          </article>
        `;
      }).join('');
    }

    // Season One — 10 Episodes (Section 12)
    const epGrid = document.getElementById('seasonEpisodesGrid');
    if (epGrid) {
      epGrid.innerHTML = data.episodes.map((ep, idx) => {
        const e = isEn ? enDict.episodes[idx] : ep;
        const badge = isEn ? e.badge : `الحلقة ${ep.num} · 30 دقيقة`;
        const isOpen = openEpisodes.has(ep.num);
        return `
          <article class="episode-card ${isOpen ? 'is-open' : ''}" data-ep="${ep.num}">
            <div class="episode-thumb js-lightbox" data-src="${ep.img}" data-cap="${e.imgCaption}">
              <img src="${ep.img}" alt="${e.title}" loading="lazy">
              <span class="episode-thumb-badge">${badge}</span>
            </div>
            <div class="episode-head" role="button" tabindex="0" aria-expanded="${isOpen}">
              <div style="display:flex;gap:14px;align-items:flex-start;">
                <div class="episode-num">${ep.num}</div>
                <div>
                  <h3 style="font-size:1.08rem;margin-bottom:4px;">${e.title}</h3>
                  <p style="font-size:0.84rem;color:var(--sepia);">${e.short}</p>
                </div>
              </div>
              <span class="episode-toggle"><i class="fa-solid fa-chevron-down"></i></span>
            </div>
            <div class="episode-body">
              <p style="margin-top:14px;font-size:0.88rem;color:var(--warm-ivory-muted);">${e.detail}</p>
            </div>
          </article>
        `;
      }).join('');

      epGrid.querySelectorAll('.episode-head').forEach((head) => {
        const toggle = () => {
          const card = head.closest('.episode-card');
          const num = card.dataset.ep;
          const open = card.classList.toggle('is-open');
          if (open) openEpisodes.add(num); else openEpisodes.delete(num);
          head.setAttribute('aria-expanded', String(open));
        };
        head.addEventListener('click', toggle);
        head.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
        });
      });
    }

    // 30-Minute Proportional Timeline (Section 14)
    const bar = document.getElementById('timelineBar30');
    const cards = document.getElementById('timelineCards30');
    if (bar && cards) {
      const total = data.timeline30.reduce((sum, s) => sum + s.minutes, 0);
      bar.innerHTML = data.timeline30.map((s, idx) => {
        const item = isEn ? enDict.timeline30[idx] : s;
        const shortUnit = isEn ? `${s.minutes}m` : `${s.minutes} د`;
        return `
          <div class="timeline-seg" style="width:${(s.minutes / total) * 100}%;background:${s.color};" title="${item.title} (${s.minutes})">
            ${shortUnit}
          </div>
        `;
      }).join('');

      cards.innerHTML = data.timeline30.map((s, idx) => {
        const item = isEn ? enDict.timeline30[idx] : s;
        const badgeTxt = isEn ? `${s.minutes} min` : `${s.minutes} دقائق`;
        return `
          <div class="archive-card" style="border-top:3px solid ${s.color};">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <span class="card-num" style="margin:0;">${s.num}</span>
              <span class="meta-badge" style="padding:3px 10px;font-size:0.74rem;">${badgeTxt}</span>
            </div>
            <h3>${item.title}</h3>
            <p style="font-size:0.88rem;">${item.desc}</p>
          </div>
        `;
      }).join('');
    }

    // 9 Strengths (Section 20)
    const strengthsGrid = document.getElementById('strengthsGrid');
    if (strengthsGrid) {
      const list = isEn ? enDict.strengths : data.strengths;
      strengthsGrid.innerHTML = list.map((txt, i) => `
        <div class="archive-card">
          <div class="card-num">${String(i + 1).padStart(2, '0')}</div>
          <p style="color:var(--warm-ivory);font-weight:500;">${txt}</p>
        </div>
      `).join('');
    }
  }

  // 3. Navigation, Drawer & Floating Back-to-Top
  const progress = document.getElementById('navProgress');
  const pill = document.getElementById('navSectionPill');
  const drawer = document.getElementById('mobileDrawer');
  const menuBtn = document.getElementById('mobileMenuBtn');

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'back-to-top-fab';
  fab.setAttribute('aria-label', 'العودة إلى الأعلى');
  fab.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  fab.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(fab);

  function rebuildDrawer(lang) {
    if (!drawer) return;
    const titles = lang === 'en' ? enDict.sectionTitles : arSectionTitles;
    drawer.innerHTML = sections.map((s, idx) => `
      <a href="#${s.id}">
        <span>${titles[idx] || ''}</span>
        <span class="sec-num">${String(idx + 1).padStart(2, '0')}</span>
      </a>
    `).join('');
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => drawer.classList.remove('open')));
  }

  function setActive(idx) {
    activeIdx = Math.max(0, Math.min(sections.length - 1, idx));
    const sec = sections[activeIdx];
    const titles = currentLang === 'en' ? enDict.sectionTitles : arSectionTitles;
    if (pill) pill.textContent = titles[activeIdx] || '';
    const navGroup = sec.dataset.nav || '';
    navLinks.forEach((l) => l.classList.toggle('active', l.dataset.nav === navGroup));
  }

  // 4. Master Language Switcher (preserves scroll position & live video playback)
  function applyLanguage(lang) {
    const prevScrollY = window.scrollY;
    const activeSec = sections[activeIdx];
    const prevOffset = activeSec ? (prevScrollY - activeSec.offsetTop) : 0;

    currentLang = lang === 'en' ? 'en' : 'ar';
    const isEn = currentLang === 'en';

    try { localStorage.setItem('nz_lang', currentLang); } catch {}

    document.documentElement.lang = currentLang;
    document.documentElement.dir = isEn ? 'ltr' : 'rtl';
    document.title = isEn ? enDict.pageTitle : arPageTitle;

    if (brandEl) brandEl.textContent = isEn ? enDict.brandTitle : arBrandTitle;

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === currentLang);
    });

    // Update all static text nodes
    i18nNodes.forEach((el) => {
      const key = el.dataset.i18n;
      if (isEn && enDict.text[key] !== undefined) {
        el.textContent = enDict.text[key];
      } else {
        el.textContent = arTextCache.get(el);
      }
    });

    // Update nav links & drawer
    navLinks.forEach((l) => {
      const group = l.dataset.nav;
      l.textContent = isEn ? (enDict.navLinks[group] || arNavLabels.get(l)) : arNavLabels.get(l);
    });
    rebuildDrawer(currentLang);
    setActive(activeIdx);

    // Update video player labels in place (video keeps playing uninterrupted)
    if (showreelPlayer) {
      showreelPlayer.setLocale(isEn ? enDict.player : arPlayerLocale);
    }

    // Update dynamic grids
    renderDynamic(currentLang);

    // Update aria labels
    fab.setAttribute('aria-label', isEn ? enDict.backToTopAria : 'العودة إلى الأعلى');
    menuBtn?.setAttribute('aria-label', isEn ? enDict.menuAria : 'فتح القائمة');
    document.getElementById('lightboxClose')?.setAttribute('aria-label', isEn ? enDict.closeAria : 'إغلاق');

    // Preserve scroll position relative to the current section
    requestAnimationFrame(() => {
      if (activeSec && prevScrollY > 80) {
        window.scrollTo(0, Math.max(0, activeSec.offsetTop + prevOffset));
      } else {
        window.scrollTo(0, prevScrollY);
      }
    });
  }

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.lang && btn.dataset.lang !== currentLang) {
        applyLanguage(btn.dataset.lang);
      }
    });
  });

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const idx = sections.indexOf(e.target);
        if (idx !== -1) setActive(idx);
      }
    });
  }, { rootMargin: '-28% 0px -56% 0px', threshold: 0.01 });
  sections.forEach((s) => obs.observe(s));

  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
    if (progress) progress.style.width = `${pct}%`;
    fab.classList.toggle('visible', window.scrollY > 520);
  }, { passive: true });

  menuBtn?.addEventListener('click', () => drawer?.classList.toggle('open'));

  // 5. Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCap = document.getElementById('lightboxCap');
  const lbClose = document.getElementById('lightboxClose');

  document.body.addEventListener('click', (e) => {
    const t = e.target.closest('.js-lightbox');
    if (t && lb && lbImg) {
      lbImg.src = t.dataset.src;
      lbImg.alt = t.dataset.cap || '';
      if (lbCap) lbCap.textContent = t.dataset.cap || '';
      lb.classList.add('open');
    }
  });
  const closeLb = () => lb?.classList.remove('open');
  lbClose?.addEventListener('click', closeLb);
  lb?.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });

  // Initialize (default Arabic, or restore saved language)
  let saved = 'ar';
  try {
    const s = localStorage.getItem('nz_lang');
    if (s === 'en' || s === 'ar') saved = s;
  } catch {}
  applyLanguage(saved);
});
