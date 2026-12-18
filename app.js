(() => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. Utility: Safe HTML Escaping & URL Sanitization
     ======================================================================== */
  function escapeHtml(val) {
    if (val === null || val === undefined) return '';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('./') || trimmed.startsWith('/') || trimmed.startsWith('#')) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString();
      }
    } catch {
      return '';
    }
    return '';
  }

  /* ========================================================================
     2. Portfolio Renderer & Filters + Slot Modal
     ======================================================================== */
  const projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
  const navCountEl = document.getElementById('nav-works-count');
  const filtersEl = document.getElementById('works-filters');
  const featuredEl = document.getElementById('works-featured');
  const archiveEl = document.getElementById('works-archive-rows');

  const modalEl = document.getElementById('case-modal');
  const modalBadge = document.getElementById('modal-badge');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalTags = document.getElementById('modal-tags');

  let activeCategory = 'all';

  if (navCountEl) {
    navCountEl.textContent = `[ ${String(projects.length).padStart(2, '0')} ]`;
  }

  function openProjectModal(project) {
    if (!modalEl || !project) return;
    modalBadge.textContent = project.badge || 'СЛОТ ПОРТФОЛИО';
    modalTitle.textContent = project.title || 'Проект';
    modalDesc.textContent = project.description || '';
    const tags = Array.isArray(project.tags) ? project.tags : [];
    modalTags.innerHTML = tags
      .map((t) => `<span class="work-card__tag">${escapeHtml(t)}</span>`)
      .join('');
    modalEl.hidden = false;
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (modalEl) {
    modalEl.querySelectorAll('[data-modal-close]').forEach((btn) => {
      btn.addEventListener('click', closeProjectModal);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeProjectModal();
    });
  }

  function renderFilters() {
    if (!filtersEl) return;
    const seen = new Map();
    for (const p of projects) {
      if (p.categorySlug && p.category && !seen.has(p.categorySlug)) {
        seen.set(p.categorySlug, p.category);
      }
    }

    const pills = [
      { slug: 'all', label: `Все [ ${String(projects.length).padStart(2, '0')} ]` },
      ...Array.from(seen.entries()).map(([slug, label]) => ({ slug, label }))
    ];

    filtersEl.innerHTML = pills
      .map(
        (pill) => `
      <button
        type="button"
        class="filter-pill${pill.slug === activeCategory ? ' is-active' : ''}"
        data-filter="${escapeHtml(pill.slug)}"
        role="tab"
        aria-selected="${pill.slug === activeCategory ? 'true' : 'false'}"
      >${escapeHtml(pill.label)}</button>`
      )
      .join('');

    filtersEl.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-filter') || 'all';
        renderFilters();
        renderFeaturedWorks();
      });
    });
  }

  const worksSectionEl = document.getElementById('works');

  function syncWorkCardContrast() {
    if (!featuredEl || !worksSectionEl) return;
    const secRect = worksSectionEl.getBoundingClientRect();
    if (!secRect.height) return;
    featuredEl.querySelectorAll('.work-card').forEach((card) => {
      const cardRect = card.getBoundingClientRect();
      const probeRatio = (cardRect.top + cardRect.height * 0.5 - secRect.top) / secRect.height;
      card.classList.toggle('work-card--on-dark', probeRatio >= 0.5);
    });
  }

  function renderFeaturedWorks() {
    if (!featuredEl) return;
    const list =
      activeCategory === 'all'
        ? projects.filter((p) => p.featured !== false)
        : projects.filter((p) => p.categorySlug === activeCategory);

    if (list.length === 0) {
      featuredEl.innerHTML = `<div class="works-empty">В этой категории пока нет размещённых работ.</div>`;
      return;
    }

    featuredEl.innerHTML = list
      .map((p) => {
        const safeImg = sanitizeUrl(p.image);
        const safeUrl = sanitizeUrl(p.url);
        const tagsHtml = Array.isArray(p.tags)
          ? p.tags.map((t) => `<span class="work-card__tag">${escapeHtml(t)}</span>`).join('')
          : '';
        const mediaInner = safeImg
          ? `<img src="${escapeHtml(safeImg)}" alt="${escapeHtml(p.title)}" loading="lazy">`
          : `<div class="work-card__procedural" style="background:${escapeHtml(p.accentGradient || '#070707')}">
               <svg class="work-card__ring" viewBox="0 0 120 120" fill="none" aria-hidden="true">
                 <circle cx="60" cy="60" r="54" stroke="currentColor" stroke-width="1" stroke-dasharray="3 5"/>
                 <circle cx="60" cy="6" r="2.5" fill="#6feefa"/>
                 <circle cx="60" cy="114" r="2" fill="#f7e257"/>
               </svg>
               <svg class="work-card__monogram" viewBox="0 0 60 36" fill="none" aria-hidden="true">
                 <path d="M4 34C4 17.4315 15.6406 4 30 4C44.3594 4 56 17.4315 56 34H47C47 22.402 39.3888 13 30 13C20.6112 13 13 22.402 13 34H4Z" fill="currentColor"/>
                 <path d="M18 34C18 25.7157 23.3726 19 30 19C36.6274 19 42 25.7157 42 34H35C35 29.5817 32.7614 26 30 26C27.2386 26 25 29.5817 25 34H18Z" fill="currentColor"/>
               </svg>
               <span class="work-card__slot-num">${escapeHtml(p.dateLabel || p.id)}</span>
             </div>`;

        const ctaLabel = safeUrl ? 'СМОТРЕТЬ ПРОЕКТ' : 'ПОДРОБНЕЕ О СЛОТЕ';

        return `
        <article
          class="work-card reveal-up is-visible"
          tabindex="0"
          data-slug="${escapeHtml(p.slug)}"
          aria-label="${escapeHtml(p.title)}"
        >
          <div class="work-card__media-wrap">
            <span class="work-card__badge">${escapeHtml(p.badge || p.category)}</span>
            <div class="work-card__media">${mediaInner}</div>
          </div>

          <div class="work-card__body">
            <h3 class="work-card__title">
              <span class="hl-pink">${escapeHtml(p.title)}</span>
            </h3>
            <p class="work-card__desc">${escapeHtml(p.description)}</p>
            <div class="work-card__tags">${tagsHtml}</div>
          </div>

          <div class="work-card__side">
            <div>
              <div class="work-card__year">${escapeHtml(p.id || '01')}</div>
              <div class="work-card__subdate">${escapeHtml(p.category || '')} · ${escapeHtml(p.year || '2026')}</div>
            </div>
            <div class="work-card__cta">
              <span>${ctaLabel}</span>
              <span class="work-card__chev" aria-hidden="true">&gt;</span>
            </div>
          </div>
        </article>`;
      })
      .join('');

    featuredEl.querySelectorAll('.work-card').forEach((card) => {
      const slug = card.getAttribute('data-slug');
      const project = projects.find((item) => item.slug === slug);
      if (!project) return;
      const activate = () => {
        const safeUrl = sanitizeUrl(project.url);
        if (safeUrl) {
          window.open(safeUrl, '_blank', 'noopener,noreferrer');
        } else {
          openProjectModal(project);
        }
      };
      card.addEventListener('click', activate);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });

      const mediaWrap = card.querySelector('.work-card__media-wrap');
      if (mediaWrap && !prefersReducedMotion) {
        card.addEventListener('pointermove', (e) => {
          const rect = mediaWrap.getBoundingClientRect();
          const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
          mediaWrap.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
          mediaWrap.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
          mediaWrap.style.setProperty('--rx', `${((0.5 - ny) * 5.5).toFixed(2)}deg`);
          mediaWrap.style.setProperty('--ry', `${((nx - 0.5) * 6.5).toFixed(2)}deg`);
        });
        card.addEventListener('pointerleave', () => {
          mediaWrap.style.setProperty('--rx', '0deg');
          mediaWrap.style.setProperty('--ry', '0deg');
        });
      }
    });

    window.requestAnimationFrame(syncWorkCardContrast);
  }

  function renderArchiveRows() {
    if (!archiveEl) return;
    const archiveItems = projects.filter((p) => p.featured === false);
    const itemsToShow = archiveItems.length > 0 ? archiveItems : projects;
    archiveEl.innerHTML = itemsToShow
      .map((p) => {
        const safeUrl = sanitizeUrl(p.url);
        const tagAttr = safeUrl
          ? `href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer"`
          : `href="#works" data-open-slot="${escapeHtml(p.slug)}"`;
        return `
        <a class="index-row" ${tagAttr}>
          <div class="index-row__content">
            <div class="index-row__title"><span>${escapeHtml(p.title)}</span></div>
            <div class="index-row__meta">${escapeHtml(p.category || '')} · ${escapeHtml(p.badge || p.year)}</div>
          </div>
          <svg class="index-row__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <line x1="7" y1="17" x2="17" y2="7"/>
            <polyline points="8 7 17 7 17 16"/>
          </svg>
        </a>`;
      })
      .join('');

    archiveEl.querySelectorAll('[data-open-slot]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const slug = link.getAttribute('data-open-slot');
        const proj = projects.find((item) => item.slug === slug);
        if (proj) openProjectModal(proj);
      });
    });
  }

  renderFilters();
  renderFeaturedWorks();
  renderArchiveRows();
  window.addEventListener('resize', syncWorkCardContrast, { passive: true });

  /* ========================================================================
     3. Navbar Dock / Hide State + Right Vertical Rail Indicator
     ======================================================================== */
  const navbar = document.getElementById('navbar');
  const footer = document.getElementById('footer');
  const railLabelEl = document.getElementById('rail-label');
  const railSections = Array.from(document.querySelectorAll('[data-rail]'));
  let footerVisible = false;

  function updateNavbarState() {
    if (!navbar) return;
    const scrollY = window.scrollY || window.pageYOffset;
    if (footerVisible) {
      navbar.classList.add('is-hidden');
    } else {
      navbar.classList.remove('is-hidden');
    }
    if (scrollY > 36) {
      navbar.classList.add('is-docked');
    } else {
      navbar.classList.remove('is-docked');
    }
  }

  if (footer && 'IntersectionObserver' in window) {
    const footerObserver = new IntersectionObserver(
      (entries) => {
        footerVisible = entries[0] && entries[0].isIntersecting;
        updateNavbarState();
      },
      { threshold: 0.12 }
    );
    footerObserver.observe(footer);
  }

  window.addEventListener('scroll', updateNavbarState, { passive: true });
  updateNavbarState();

  if (railLabelEl && railSections.length > 0 && 'IntersectionObserver' in window) {
    let currentRail = railLabelEl.textContent;
    const railObserver = new IntersectionObserver(
      (entries) => {
        let best = null;
        for (const entry of entries) {
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
            best = entry;
          }
        }
        if (best) {
          const nextLabel = best.target.getAttribute('data-rail');
          if (nextLabel && nextLabel !== currentRail) {
            currentRail = nextLabel;
            railLabelEl.classList.add('is-switching');
            window.setTimeout(() => {
              railLabelEl.textContent = nextLabel;
              railLabelEl.classList.remove('is-switching');
            }, 140);
          }
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: [0.05, 0.25, 0.5] }
    );
    railSections.forEach((sec) => railObserver.observe(sec));
  }

  /* ========================================================================
     4. Scroll-Driven Word Reveal + Yellow Cursor (#approach)
     ======================================================================== */
  const manifestoSection = document.getElementById('approach');
  const manifestoReveal = document.getElementById('manifesto-reveal');
  const manifestoCursor = document.getElementById('manifesto-cursor');
  const manifestoProgressEl = document.getElementById('manifesto-progress');
  const wordSpans = [];

  if (manifestoReveal) {
    const paragraphs = Array.from(manifestoReveal.querySelectorAll('.manifesto-text'));
    paragraphs.forEach((p) => {
      const words = p.textContent.trim().split(/\s+/);
      p.textContent = '';
      words.forEach((word, i) => {
        const span = document.createElement('span');
        span.className = 'manifesto-word';
        span.textContent = word;
        p.appendChild(span);
        wordSpans.push(span);
        if (i < words.length - 1) {
          p.appendChild(document.createTextNode(' '));
        }
      });
    });
  }

  function updateManifestoReveal() {
    if (!manifestoSection || !manifestoReveal || wordSpans.length === 0) return;
    const rect = manifestoReveal.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    const startY = vh * 0.82;
    const endY = vh * 0.16;
    const raw = (startY - rect.top) / (rect.height + startY - endY);
    const progress = Math.max(0, Math.min(1, raw));

    if (manifestoProgressEl) {
      manifestoProgressEl.textContent = `${String(Math.round(progress * 100)).padStart(2, '0')}%`;
    }

    if (progress > 0.36) {
      manifestoSection.classList.add('is-light-zone');
    } else {
      manifestoSection.classList.remove('is-light-zone');
    }

    const litCount = Math.max(1, Math.round(progress * wordSpans.length));
    for (let i = 0; i < wordSpans.length; i++) {
      if (i < litCount) {
        wordSpans[i].classList.add('is-lit');
      } else {
        wordSpans[i].classList.remove('is-lit');
      }
    }

    if (manifestoCursor) {
      const activeSpan = wordSpans[Math.min(litCount - 1, wordSpans.length - 1)];
      if (activeSpan) {
        const x = activeSpan.offsetLeft + activeSpan.offsetWidth + 4;
        const y = activeSpan.offsetTop + 3;
        manifestoCursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    }
  }

  window.addEventListener('scroll', updateManifestoReveal, { passive: true });
  window.addEventListener('resize', updateManifestoReveal);
  updateManifestoReveal();

  /* ========================================================================
     5. High-DPI Canvas Manager (pauses automatically when offscreen)
     ======================================================================== */
  function setupCanvasLoop(canvas, drawFn) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = true;
    let rafId = 0;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame(time) {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      drawFn(ctx, width, height, time * 0.001);
      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(frame);
      }
    }

    function start() {
      if (rafId) return;
      if (prefersReducedMotion) {
        drawFn(ctx, width, height, 1.5);
        return;
      }
      rafId = window.requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', () => {
      resize();
      if (prefersReducedMotion) drawFn(ctx, width, height, 1.5);
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (isVisible) start();
        },
        { rootMargin: '120px' }
      );
      io.observe(canvas);
    } else {
      start();
    }

    return { resize };
  }

  /* ========================================================================
     6. Hero Orbital Arcs Canvas + Works Lower Orbital Canvas
     ======================================================================== */
  const heroMouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const heroEl = document.querySelector('.s-hero');
  if (heroEl && !prefersReducedMotion) {
    heroEl.addEventListener('pointermove', (e) => {
      const r = heroEl.getBoundingClientRect();
      heroMouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 28;
      heroMouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 18;
    });
  }

  function createOrbitalSystem(seedArcs) {
    const colors = ['#6feefa', '#3e7cf1', '#b7f12d', '#f69511', '#f7e257', '#ec5b13', '#ffffff'];
    const nodes = [];
    seedArcs.forEach((arc, aIdx) => {
      for (let i = 0; i < arc.nodes; i++) {
        nodes.push({
          aIdx,
          t: (i / arc.nodes + aIdx * 0.17) % 1,
          speed: (0.042 + ((i * 7 + aIdx * 3) % 5) * 0.012) * (aIdx % 2 === 0 ? 1 : -1),
          size: i % 3 === 0 ? 4.6 : 3.0,
          hollow: i % 4 === 2,
          trail: i % 2 === 0,
          phase: i * 0.9 + aIdx,
          color: colors[(i + aIdx * 2) % colors.length]
        });
      }
    });

    return function draw(ctx, w, h, t, parallax = { x: 0, y: 0 }) {
      ctx.clearRect(0, 0, w, h);

      heroMouse.x += (heroMouse.tx - heroMouse.x) * 0.07;
      heroMouse.y += (heroMouse.ty - heroMouse.y) * 0.07;

      const px = parallax ? heroMouse.x : 0;
      const py = parallax ? heroMouse.y : 0;

      seedArcs.forEach((arc, idx) => {
        const cx = arc.cx * w + px * (0.45 + idx * 0.14);
        const cy = arc.cy * h + py * (0.45 + idx * 0.14);
        const r = arc.r * Math.min(w, h * 1.35);

        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([2.5, 4.5]);
        ctx.lineDashOffset = -t * (idx % 2 === 0 ? 14 : -11);
        ctx.strokeStyle = 'rgba(247, 248, 246, 0.22)';
        ctx.lineWidth = 1;
        ctx.arc(cx, cy, r, arc.start, arc.end);
        ctx.stroke();
        ctx.restore();
      });

      nodes.forEach((n) => {
        const arc = seedArcs[n.aIdx];
        const cx = arc.cx * w + px * (0.45 + n.aIdx * 0.14);
        const cy = arc.cy * h + py * (0.45 + n.aIdx * 0.14);
        const r = arc.r * Math.min(w, h * 1.35);

        const prog = ((n.t + t * n.speed) % 1 + 1) % 1;
        const span = arc.end - arc.start;
        const angle = arc.start + span * prog;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;

        if (n.trail) {
          const dir = n.speed >= 0 ? -1 : 1;
          const tailAngle = angle + dir * 0.12;
          ctx.save();
          ctx.beginPath();
          ctx.strokeStyle = n.color;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 1.6;
          ctx.arc(cx, cy, r, Math.min(angle, tailAngle), Math.max(angle, tailAngle));
          ctx.stroke();
          ctx.restore();
        }

        const pulse = 1 + Math.sin(t * 3.2 + n.phase) * 0.22;
        ctx.save();
        ctx.fillStyle = n.color;
        ctx.strokeStyle = n.color;
        ctx.shadowColor = n.color;
        ctx.shadowBlur = n.hollow ? 4 : 12 * pulse;
        if (n.hollow) {
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(x, y, n.size * 0.78 * pulse, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const s = n.size * pulse;
          ctx.fillRect(x - s * 0.5, y - s * 0.5, s, s);
        }
        ctx.restore();
      });
    };
  }

  setupCanvasLoop(
    document.getElementById('hero-canvas'),
    createOrbitalSystem([
      { cx: 0.16, cy: 1.06, r: 0.36, start: Math.PI * 1.1, end: Math.PI * 1.95, nodes: 6 },
      { cx: 0.45, cy: 1.14, r: 0.46, start: Math.PI * 1.12, end: Math.PI * 1.92, nodes: 8 },
      { cx: 0.72, cy: 1.08, r: 0.44, start: Math.PI * 1.1, end: Math.PI * 1.95, nodes: 7 },
      { cx: 0.88, cy: 0.86, r: 0.38, start: Math.PI * 1.18, end: Math.PI * 1.95, nodes: 6 }
    ])
  );

  setupCanvasLoop(
    document.getElementById('works-canvas'),
    createOrbitalSystem([
      { cx: 0.2, cy: 1.15, r: 0.75, start: Math.PI * 1.1, end: Math.PI * 1.9, nodes: 6 },
      { cx: 0.42, cy: 1.2, r: 0.92, start: Math.PI * 1.12, end: Math.PI * 1.88, nodes: 7 },
      { cx: 0.68, cy: 1.18, r: 0.85, start: Math.PI * 1.1, end: Math.PI * 1.9, nodes: 6 },
      { cx: 0.86, cy: 1.08, r: 0.6, start: Math.PI * 1.18, end: Math.PI * 1.92, nodes: 5 }
    ])
  );

  /* ========================================================================
     7. Hero Floating Tile Canvases + Manifesto Telemetry Card
     ======================================================================== */
  setupCanvasLoop(document.getElementById('tile-scan-canvas'), (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(247, 248, 246, 0.22)';
    ctx.lineWidth = 0.85;

    for (let row = 0; row < 10; row++) {
      ctx.beginPath();
      for (let col = 0; col <= 16; col++) {
        const x = (col / 16) * w;
        const wave = Math.sin(col * 0.55 + row * 0.7 + t * 1.2) * 8;
        const y = 26 + row * 12 + wave;
        if (col === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    const scanY = ((t * 36) % (h + 24)) - 12;
    const grad = ctx.createLinearGradient(0, scanY - 18, 0, scanY + 18);
    grad.addColorStop(0, 'rgba(246, 149, 17, 0)');
    grad.addColorStop(0.5, 'rgba(246, 149, 17, 0.55)');
    grad.addColorStop(1, 'rgba(246, 149, 17, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, scanY - 18, w, 36);
  });

  setupCanvasLoop(document.getElementById('tile-wave-canvas'), (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const midY = h * 0.58;
    const bars = 46;
    const barW = (w - 28) / bars;

    for (let i = 0; i < bars; i++) {
      const norm = i / (bars - 1);
      const env = Math.sin(norm * Math.PI);
      const amp =
        (0.28 +
          0.42 * Math.abs(Math.sin(norm * 7.5 + t * 1.9)) +
          0.3 * Math.abs(Math.cos(norm * 13 - t * 2.4))) *
        env *
        (h * 0.42);

      const grad = ctx.createLinearGradient(0, midY - amp, 0, midY + amp * 0.7);
      grad.addColorStop(0, norm < 0.45 ? '#f69511' : norm < 0.7 ? '#fe27d7' : '#3e7cf1');
      grad.addColorStop(0.55, '#6feefa');
      grad.addColorStop(1, 'rgba(62, 124, 241, 0.15)');

      ctx.fillStyle = grad;
      const x = 14 + i * barW;
      ctx.fillRect(x, midY - amp, Math.max(2, barW - 1.5), amp * 1.45);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(10, midY);
    ctx.lineTo(w - 10, midY);
    ctx.stroke();
  });

  setupCanvasLoop(document.getElementById('telemetry-canvas'), (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);

    // Dark perspective grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 0.8;
    for (let x = 16; x < w; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 16; y < h; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Spectral curve
    const grad = ctx.createLinearGradient(0, h, w, 0);
    grad.addColorStop(0, '#b7f12d');
    grad.addColorStop(0.5, '#6feefa');
    grad.addColorStop(1, '#fe27d7');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const px = (i / 40) * w;
      const py = h * 0.72 - (i / 40) * (h * 0.42) + Math.sin(i * 0.55 - t * 2.2) * 10;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Vertical signal bars
    for (let b = 0; b < 14; b++) {
      const bx = 12 + b * 11;
      const bh = 16 + Math.abs(Math.sin(b * 0.8 + t * 1.8)) * 34;
      ctx.fillStyle = b % 3 === 0 ? 'rgba(247, 226, 87, 0.5)' : 'rgba(111, 238, 250, 0.35)';
      ctx.fillRect(bx, h - 24 - bh, 3, bh);
    }
  });

  /* ========================================================================
     8. Top Scroll Progress Bar & Lightweight Scroll Parallax
     ======================================================================== */
  const scrollProgressEl = document.getElementById('scroll-progress');
  const heroTilesEl = document.querySelector('.hero-tiles');
  const footerArcEl = document.querySelector('.footer-arc-blur');
  const footerWordEl = document.querySelector('.footer-vertical-word');
  let scrollTicking = false;

  function updateScrollEffects() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, scrollY / maxScroll));

    if (scrollProgressEl) {
      scrollProgressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (!prefersReducedMotion) {
      if (heroTilesEl && scrollY < 900) {
        heroTilesEl.style.transform = `translate3d(0, ${(-scrollY * 0.06).toFixed(1)}px, 0)`;
      }
      if (footer && footerArcEl) {
        const rect = footer.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
          const offset = Math.max(0, window.innerHeight - rect.top) * 0.08;
          footerArcEl.style.transform = `translate3d(0, ${(-offset).toFixed(1)}px, 0)`;
          if (footerWordEl) {
            footerWordEl.style.transform = `rotate(180deg) translate3d(0, ${(offset * 0.7).toFixed(1)}px, 0)`;
          }
        }
      }
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollEffects);
      }
    },
    { passive: true }
  );
  updateScrollEffects();

  /* ========================================================================
     9. .afx-btn Interactive Canvas Hover Fill
     ======================================================================== */
  document.querySelectorAll('.afx-btn').forEach((btn) => {
    const canvas = btn.querySelector('.afx-btn__canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let progress = 0;
    let target = 0;
    let raf = 0;

    function syncSize() {
      const r = btn.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(r.width * dpr));
      canvas.height = Math.max(1, Math.floor(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function tick() {
      progress += (target - progress) * 0.16;
      const r = btn.getBoundingClientRect();
      const w = r.width;
      const h = r.height;
      ctx.clearRect(0, 0, w, h);

      if (progress > 0.005) {
        const fillW = w * progress;
        ctx.fillStyle = '#070707';
        ctx.fillRect(0, 0, fillW, h);

        // Luminous leading edge
        const edgeGrad = ctx.createLinearGradient(Math.max(0, fillW - 28), 0, fillW, 0);
        edgeGrad.addColorStop(0, 'rgba(62, 124, 241, 0)');
        edgeGrad.addColorStop(0.6, 'rgba(111, 238, 250, 0.55)');
        edgeGrad.addColorStop(1, 'rgba(247, 226, 87, 0.9)');
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(Math.max(0, fillW - 28), 0, 28, h);
      }

      if (Math.abs(target - progress) > 0.005 && !prefersReducedMotion) {
        raf = window.requestAnimationFrame(tick);
      } else {
        progress = target;
        raf = 0;
      }
    }

    btn.addEventListener('pointerenter', () => {
      syncSize();
      target = 1;
      if (prefersReducedMotion) {
        progress = 1;
        tick();
      } else if (!raf) {
        raf = window.requestAnimationFrame(tick);
      }
    });

    btn.addEventListener('pointerleave', () => {
      syncSize();
      target = 0;
      if (prefersReducedMotion) {
        progress = 0;
        tick();
      } else if (!raf) {
        raf = window.requestAnimationFrame(tick);
      }
    });
  });

  /* ========================================================================
     10. Subtle Scroll Entrance Reveals
     ======================================================================== */
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealEls = document.querySelectorAll(
      '.cap-card, .works-head, .prism-banner__content, .contacts-display, .index-row, .footer-statement'
    );
    revealEls.forEach((el, idx) => {
      el.classList.add('reveal-up');
      el.style.transitionDelay = `${(idx % 3) * 70}ms`;
    });
    const revObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => revObs.observe(el));
  }
})();
