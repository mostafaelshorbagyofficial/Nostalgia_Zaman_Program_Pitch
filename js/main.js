/**
 * NOSTALGIA ZAMAN — Interactive Presentation Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.NOSTALGIA_DATA;
  if (!data) return;

  // 1. Mount Official ProMedia Showreel Player (Section 02)
  const reelMount = document.getElementById('promediaShowreelMount');
  if (reelMount) {
    new window.NostalgiaVideoPlayer(reelMount, data.showreel);
  }

  // 2. Render 5 Preliminary Story Examples (Section 11)
  const storiesGrid = document.getElementById('storiesGrid');
  if (storiesGrid) {
    storiesGrid.innerHTML = data.stories.map((st) => `
      <article class="archive-card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;">
        <div class="archival-photo-frame js-lightbox" data-src="${st.img}" data-cap="${st.caption}" style="aspect-ratio:4/3;border:none;border-radius:0;border-bottom:1px solid var(--border-gold);">
          <img src="${st.img}" alt="${st.title}" loading="lazy" style="object-position:top center;">
          <div class="archival-caption">${st.caption}</div>
        </div>
        <div style="padding:20px 22px;flex:1;">
          <div class="card-num">مثال حكاية مقترح · ${st.num}</div>
          <h3 style="margin-bottom:8px;">${st.title}</h3>
          <p style="font-size:0.88rem;">${st.summary}</p>
        </div>
      </article>
    `).join('');
  }

  // 3. Render 10 Expandable Season One Episodes (Each with its own unique authentic star photo)
  const epGrid = document.getElementById('seasonEpisodesGrid');
  if (epGrid) {
    epGrid.innerHTML = data.episodes.map((ep, idx) => `
      <article class="episode-card ${idx === 0 ? 'is-open' : ''}">
        <div class="episode-thumb js-lightbox" data-src="${ep.img}" data-cap="${ep.imgCaption}">
          <img src="${ep.img}" alt="${ep.title}" loading="lazy">
          <span class="episode-thumb-badge">الحلقة ${ep.num} · 30 دقيقة</span>
        </div>
        <div class="episode-head" role="button" tabindex="0" aria-expanded="${idx === 0}">
          <div style="display:flex;gap:14px;align-items:flex-start;">
            <div class="episode-num">${ep.num}</div>
            <div>
              <h3 style="font-size:1.08rem;margin-bottom:4px;">${ep.title}</h3>
              <p style="font-size:0.84rem;color:var(--sepia);">${ep.short}</p>
            </div>
          </div>
          <span class="episode-toggle"><i class="fa-solid fa-chevron-down"></i></span>
        </div>
        <div class="episode-body">
          <p style="margin-top:14px;font-size:0.88rem;color:var(--warm-ivory-muted);">${ep.detail}</p>
        </div>
      </article>
    `).join('');

    epGrid.querySelectorAll('.episode-head').forEach((head) => {
      const toggle = () => {
        const card = head.closest('.episode-card');
        const open = card.classList.toggle('is-open');
        head.setAttribute('aria-expanded', String(open));
      };
      head.addEventListener('click', toggle);
      head.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });
  }

  // 4. Render Proportional 30-Minute Timeline (Section 14)
  const bar = document.getElementById('timelineBar30');
  const cards = document.getElementById('timelineCards30');
  if (bar && cards) {
    const total = data.timeline30.reduce((sum, s) => sum + s.minutes, 0);
    bar.innerHTML = data.timeline30.map((s) => `
      <div class="timeline-seg" style="width:${(s.minutes / total) * 100}%;background:${s.color};" title="${s.title} (${s.minutes} دقائق)">
        ${s.minutes} د
      </div>
    `).join('');

    cards.innerHTML = data.timeline30.map((s) => `
      <div class="archive-card" style="border-top:3px solid ${s.color};">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="card-num" style="margin:0;">${s.num}</span>
          <span class="meta-badge" style="padding:3px 10px;font-size:0.74rem;">${s.minutes} دقائق</span>
        </div>
        <h3>${s.title}</h3>
        <p style="font-size:0.88rem;">${s.desc}</p>
      </div>
    `).join('');
  }

  // 5. Render 9 Differentiation Strengths (Section 20)
  const strengthsGrid = document.getElementById('strengthsGrid');
  if (strengthsGrid) {
    strengthsGrid.innerHTML = data.strengths.map((txt, i) => `
      <div class="archive-card">
        <div class="card-num">${String(i + 1).padStart(2, '0')}</div>
        <p style="color:var(--warm-ivory);font-weight:500;">${txt}</p>
      </div>
    `).join('');
  }

  // 6. Smooth Continuous-Scroll Navigation, Progress Bar & Floating Back-to-Top
  const sections = Array.from(document.querySelectorAll('section[data-sec]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const progress = document.getElementById('navProgress');
  const pill = document.getElementById('navSectionPill');
  const drawer = document.getElementById('mobileDrawer');
  const menuBtn = document.getElementById('mobileMenuBtn');

  // Floating Back-to-Top button for effortless continuous scrolling
  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'back-to-top-fab';
  fab.setAttribute('aria-label', 'العودة إلى الأعلى');
  fab.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  fab.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(fab);

  if (drawer) {
    drawer.innerHTML = sections.map((s, idx) => `
      <a href="#${s.id}">
        <span>${s.dataset.title}</span>
        <span class="sec-num">${String(idx + 1).padStart(2, '0')}</span>
      </a>
    `).join('');
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => drawer.classList.remove('open')));
  }

  function setActive(idx) {
    const safeIdx = Math.max(0, Math.min(sections.length - 1, idx));
    const sec = sections[safeIdx];
    if (pill) pill.textContent = sec.dataset.title || '';
    const navGroup = sec.dataset.nav || '';
    navLinks.forEach((l) => l.classList.toggle('active', l.dataset.nav === navGroup));
  }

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

  // 7. Lightbox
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

  setActive(0);
});
