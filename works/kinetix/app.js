(() => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. Utilities: Clipboard & High-DPI Offscreen-Pausing Canvas Helper
     ======================================================================== */
  function copyText(text, btnEl, originalLabel = 'Копировать') {
    const done = () => {
      if (!btnEl) return;
      btnEl.textContent = 'Скопировано!';
      window.setTimeout(() => {
        btnEl.textContent = originalLabel;
      }, 1500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        fallbackCopy(text);
        done();
      });
    } else {
      fallbackCopy(text);
      done();
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch {
      // ignore
    }
    document.body.removeChild(ta);
  }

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
        drawFn(ctx, width, height, 1.2);
        return;
      }
      rafId = window.requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', () => {
      resize();
      if (prefersReducedMotion) drawFn(ctx, width, height, 1.2);
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (isVisible) start();
        },
        { rootMargin: '100px' }
      );
      io.observe(canvas);
    } else {
      start();
    }

    return {
      redrawNow: () => drawFn(ctx, width, height, performance.now() * 0.001),
      getSize: () => ({ width, height })
    };
  }

  /* ========================================================================
     2. Navbar, Progress Bar & Mobile Drawer
     ======================================================================== */
  const navEl = document.getElementById('ktx-nav');
  const progressEl = document.getElementById('ktx-scroll-progress');
  const burgerBtn = document.getElementById('ktx-burger');
  const drawerEl = document.getElementById('ktx-mobile-drawer');

  function onScroll() {
    const sy = window.scrollY || window.pageYOffset || 0;
    if (navEl) navEl.classList.toggle('is-scrolled', sy > 18);
    if (progressEl) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressEl.style.transform = `scaleX(${Math.min(1, Math.max(0, sy / max)).toFixed(4)})`;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (burgerBtn && drawerEl) {
    burgerBtn.addEventListener('click', () => {
      const expanded = burgerBtn.getAttribute('aria-expanded') === 'true';
      burgerBtn.setAttribute('aria-expanded', String(!expanded));
      drawerEl.hidden = expanded;
    });
    drawerEl.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        burgerBtn.setAttribute('aria-expanded', 'false');
        drawerEl.hidden = true;
      });
    });
  }

  /* ========================================================================
     3. Reveal Observer + Hero Subtle Aurora & Grid Nodes Canvas
     ======================================================================== */
  const reveals = Array.from(document.querySelectorAll('.reveal-in'));
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  const pointer = { x: 0.5, y: 0.35, tx: 0.5, ty: 0.35 };
  const heroSection = document.querySelector('.ktx-hero');
  if (heroSection && !prefersReducedMotion) {
    heroSection.addEventListener('pointermove', (e) => {
      const r = heroSection.getBoundingClientRect();
      pointer.tx = (e.clientX - r.left) / Math.max(1, r.width);
      pointer.ty = (e.clientY - r.top) / Math.max(1, r.height);
    });
  }

  const nodes = Array.from({ length: 26 }, (_, i) => ({
    bx: ((i * 37) % 100) / 100,
    by: ((i * 53) % 85) / 100,
    speed: 0.4 + (i % 5) * 0.18,
    phase: i * 0.8,
    color: i % 3 === 0 ? 'rgba(56, 189, 248, 0.55)' : 'rgba(96, 165, 250, 0.4)'
  }));

  setupCanvasLoop(document.getElementById('hero-aurora-canvas'), (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);

    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;

    // Subtle geometric grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let x = (w % step) * 0.5; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Dual interactive aurora orbs
    const orb1x = w * (0.34 + (pointer.x - 0.5) * 0.16) + Math.sin(t * 0.45) * 28;
    const orb1y = h * (0.22 + (pointer.y - 0.35) * 0.12) + Math.cos(t * 0.35) * 18;
    const g1 = ctx.createRadialGradient(orb1x, orb1y, 10, orb1x, orb1y, Math.min(w, 540) * 0.65);
    g1.addColorStop(0, 'rgba(59, 130, 246, 0.18)');
    g1.addColorStop(0.55, 'rgba(37, 99, 235, 0.06)');
    g1.addColorStop(1, 'rgba(9, 9, 11, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const orb2x = w * (0.68 - (pointer.x - 0.5) * 0.12) + Math.cos(t * 0.38) * 24;
    const orb2y = h * 0.28 + Math.sin(t * 0.5) * 16;
    const g2 = ctx.createRadialGradient(orb2x, orb2y, 10, orb2x, orb2y, Math.min(w, 460) * 0.55);
    g2.addColorStop(0, 'rgba(56, 189, 248, 0.13)');
    g2.addColorStop(1, 'rgba(9, 9, 11, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // Subtle floating telemetry nodes
    nodes.forEach((n) => {
      const px = n.bx * w + Math.sin(t * n.speed + n.phase) * 16 + (pointer.x - 0.5) * 18;
      const py = n.by * h + Math.cos(t * n.speed * 0.8 + n.phase) * 12;
      ctx.fillStyle = n.color;
      ctx.beginPath();
      ctx.arc(px, py, 1.5, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  /* ========================================================================
     4. Living Interactive Dashboard: Chart + KPIs + Event Feed
     ======================================================================== */
  const chartData = {
    '7d': {
      labels: ['11 Дек', '12 Дек', '13 Дек', '14 Дек', '15 Дек', '16 Дек', '17 Дек'],
      revenue: [142000, 168500, 159200, 194000, 212400, 238900, 269500],
      requests: [9800, 11200, 10950, 12400, 13650, 14120, 14820],
      mrr: 1284500,
      delta: '+18.4% за 7Д',
      rpm: 14820,
      p99: 24,
      paidCount: 342
    },
    '30d': {
      labels: ['18 Ноя', '23 Ноя', '28 Ноя', '03 Дек', '08 Дек', '13 Дек', '17 Дек'],
      revenue: [410000, 520000, 615000, 790000, 940000, 1120000, 1284500],
      requests: [6400, 7900, 9200, 10800, 12100, 13400, 14820],
      mrr: 1492000,
      delta: '+34.2% за 30Д',
      rpm: 16240,
      p99: 22,
      paidCount: 1428
    },
    '90d': {
      labels: ['Сен', 'Окт (1)', 'Окт (2)', 'Ноя (1)', 'Ноя (2)', 'Дек (1)', 'Дек (2)'],
      revenue: [195000, 340000, 485000, 690000, 880000, 1090000, 1492000],
      requests: [3200, 5100, 7400, 9600, 11900, 13500, 16240],
      mrr: 1840000,
      delta: '+112% за квартал',
      rpm: 18910,
      p99: 21,
      paidCount: 4190
    }
  };

  let activeTf = '7d';
  let activeMetric = 'revenue';
  let bonusMrr = 0;
  let bonusPaid = 0;
  let hoverIdx = -1;
  let chartAnim = 1;

  const kpiMrr = document.getElementById('kpi-mrr');
  const kpiDelta = document.getElementById('kpi-mrr-delta');
  const kpiRpm = document.getElementById('kpi-rpm');
  const kpiP99 = document.getElementById('kpi-p99');
  const kpiP99Pill = document.getElementById('kpi-latency-pill');
  const kpiPaidCount = document.getElementById('kpi-paid-count');

  const chartCanvas = document.getElementById('revenue-chart');
  const tooltipEl = document.getElementById('chart-tooltip');
  const ttDateEl = document.getElementById('tt-date');
  const ttValEl = document.getElementById('tt-val');

  function formatRub(num) {
    return `${Math.round(num).toLocaleString('ru-RU')} ₽`;
  }

  function updateKpis(flash = false) {
    const d = chartData[activeTf];
    if (kpiMrr) kpiMrr.textContent = formatRub(d.mrr + bonusMrr);
    if (kpiDelta) kpiDelta.textContent = d.delta;
    if (kpiRpm) kpiRpm.textContent = (d.rpm + bonusPaid * 14).toLocaleString('ru-RU');
    if (kpiP99) kpiP99.textContent = `${d.p99} мс`;
    if (kpiP99Pill) kpiP99Pill.textContent = `${d.p99} ms`;
    if (kpiPaidCount) kpiPaidCount.textContent = `${(d.paidCount + bonusPaid).toLocaleString('ru-RU')} транзакций`;

    if (flash) {
      document.querySelectorAll('.ktx-kpi').forEach((card) => {
        card.classList.add('is-flash');
        window.setTimeout(() => card.classList.remove('is-flash'), 420);
      });
    }
  }

  function getSeries() {
    const base = chartData[activeTf];
    const arr = base[activeMetric].slice();
    arr[arr.length - 1] += activeMetric === 'revenue' ? bonusMrr : bonusPaid * 45;
    return { labels: base.labels, values: arr };
  }

  const chartLoop = setupCanvasLoop(chartCanvas, (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    if (chartAnim < 1) {
      chartAnim = Math.min(1, chartAnim + 0.08);
    }

    const { labels, values } = getSeries();
    const padL = 14;
    const padR = 16;
    const padT = 22;
    const padB = 30;
    const plotW = Math.max(40, w - padL - padR);
    const plotH = Math.max(40, h - padT - padB);

    const minV = Math.min(...values) * 0.85;
    const maxV = Math.max(...values) * 1.06;
    const range = Math.max(1, maxV - minV);

    // Horizontal guide lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const gy = padT + (plotH * i) / 3;
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(w - padR, gy);
      ctx.stroke();
    }

    const pts = values.map((v, i) => {
      const x = padL + (plotW * i) / Math.max(1, values.length - 1);
      const normY = (v - minV) / range;
      const y = padT + plotH - normY * plotH * chartAnim;
      return { x, y, v, label: labels[i] };
    });

    // Smooth curve path
    function traceCurve() {
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const cx = (pts[i].x + pts[i + 1].x) * 0.5;
        ctx.bezierCurveTo(cx, pts[i].y, cx, pts[i + 1].y, pts[i + 1].x, pts[i + 1].y);
      }
    }

    // Area fill
    ctx.save();
    ctx.beginPath();
    traceCurve();
    ctx.lineTo(pts[pts.length - 1].x, padT + plotH);
    ctx.lineTo(pts[0].x, padT + plotH);
    ctx.closePath();
    const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    areaGrad.addColorStop(0, activeMetric === 'revenue' ? 'rgba(59, 130, 246, 0.34)' : 'rgba(56, 189, 248, 0.32)');
    areaGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
    ctx.fillStyle = areaGrad;
    ctx.fill();
    ctx.restore();

    // Main stroke
    ctx.save();
    ctx.beginPath();
    traceCurve();
    ctx.strokeStyle = activeMetric === 'revenue' ? '#60a5fa' : '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    // X-axis labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    pts.forEach((p, idx) => {
      if (w < 430 && idx % 2 === 1 && idx !== pts.length - 1) return;
      ctx.fillText(p.label, p.x, h - 8);
    });

    // Active / Hovered point + crosshair
    const focusIdx = hoverIdx >= 0 && hoverIdx < pts.length ? hoverIdx : pts.length - 1;
    const fp = pts[focusIdx];

    if (hoverIdx >= 0) {
      ctx.save();
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.moveTo(fp.x, padT);
      ctx.lineTo(fp.x, padT + plotH);
      ctx.stroke();
      ctx.restore();
    }

    const pulseR = 6 + Math.sin(t * 3.2) * 1.8;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.beginPath();
    ctx.arc(fp.x, fp.y, pulseR + 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(fp.x, fp.y, 4, 0, Math.PI * 2);
    ctx.fill();

    if (tooltipEl && hoverIdx >= 0) {
      tooltipEl.hidden = false;
      ttDateEl.textContent = fp.label;
      ttValEl.textContent =
        activeMetric === 'revenue' ? formatRub(fp.v) : `${Math.round(fp.v).toLocaleString('ru-RU')} req/мин`;
      const tx = Math.min(w - 135, Math.max(8, fp.x - 52));
      const ty = Math.max(8, fp.y - 54);
      tooltipEl.style.left = `${tx}px`;
      tooltipEl.style.top = `${ty}px`;
    } else if (tooltipEl) {
      tooltipEl.hidden = true;
    }
  });

  if (chartCanvas) {
    chartCanvas.addEventListener('pointermove', (e) => {
      const rect = chartCanvas.getBoundingClientRect();
      const relX = (e.clientX - rect.left - 14) / Math.max(40, rect.width - 30);
      const count = chartData[activeTf].labels.length;
      hoverIdx = Math.max(0, Math.min(count - 1, Math.round(relX * (count - 1))));
      if (chartLoop) chartLoop.redrawNow();
    });
    chartCanvas.addEventListener('pointerleave', () => {
      hoverIdx = -1;
      if (chartLoop) chartLoop.redrawNow();
    });
  }

  document.querySelectorAll('[data-tf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTf = btn.getAttribute('data-tf') || '7d';
      document.querySelectorAll('[data-tf]').forEach((b) => b.classList.toggle('is-active', b === btn));
      chartAnim = 0.15;
      updateKpis(true);
      if (chartLoop) chartLoop.redrawNow();
    });
  });

  document.querySelectorAll('[data-metric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeMetric = btn.getAttribute('data-metric') || 'revenue';
      document.querySelectorAll('[data-metric]').forEach((b) => b.classList.toggle('is-active', b === btn));
      chartAnim = 0.15;
      if (chartLoop) chartLoop.redrawNow();
    });
  });

  // Live Event Feed
  const feedEl = document.getElementById('event-feed');
  const feedToggleBtn = document.getElementById('btn-feed-toggle');
  const injectEventBtn = document.getElementById('btn-inject-event');
  let feedPaused = false;

  const sampleEvents = [
    { ev: 'checkout.paid', cls: 'is-ok', detail: 'Pro Workspace · 2 900 ₽' },
    { ev: 'tokens.metered', cls: 'is-cyan', detail: '+142k LLM-токенов (workspace_8f)' },
    { ev: 'license.issued', cls: '', detail: 'KTX-LIVE-4A91 · Gate enabled' },
    { ev: 'webhook.200', cls: 'is-ok', detail: 'HMAC delivered · 19 ms' },
    { ev: 'checkout.paid', cls: 'is-ok', detail: 'Scale Cluster · 7 900 ₽' },
    { ev: 'quota.check', cls: 'is-amber', detail: 'Rate limit OK · 94% free' }
  ];
  let evCursor = 0;

  function formatNow() {
    const d = new Date();
    return d.toTimeString().slice(0, 8);
  }

  function pushFeedEvent(item, highlight = false) {
    if (!feedEl) return;
    const li = document.createElement('li');
    li.className = `ktx-feed__item${highlight ? ' is-new' : ''}`;

    const left = document.createElement('div');
    left.className = 'ktx-feed__left';

    const evSpan = document.createElement('span');
    evSpan.className = `ktx-feed__ev ${item.cls || ''}`;
    evSpan.textContent = item.ev;

    const detSpan = document.createElement('span');
    detSpan.className = 'ktx-feed__detail';
    detSpan.textContent = item.detail;

    left.appendChild(evSpan);
    left.appendChild(detSpan);

    const timeSpan = document.createElement('span');
    timeSpan.className = 'ktx-feed__time';
    timeSpan.textContent = formatNow();

    li.appendChild(left);
    li.appendChild(timeSpan);

    feedEl.prepend(li);
    while (feedEl.children.length > 6) {
      feedEl.removeChild(feedEl.lastElementChild);
    }
  }

  // Initial seed
  for (let i = 0; i < 4; i++) {
    pushFeedEvent(sampleEvents[i], false);
  }
  evCursor = 4;

  window.setInterval(() => {
    if (feedPaused || prefersReducedMotion) return;
    pushFeedEvent(sampleEvents[evCursor % sampleEvents.length], false);
    evCursor++;
  }, 2800);

  if (feedToggleBtn) {
    feedToggleBtn.addEventListener('click', () => {
      feedPaused = !feedPaused;
      feedToggleBtn.textContent = feedPaused ? 'Продолжить' : 'Пауза';
      feedToggleBtn.setAttribute('aria-pressed', String(feedPaused));
    });
  }

  if (injectEventBtn) {
    injectEventBtn.addEventListener('click', () => {
      bonusMrr += 4900;
      bonusPaid += 1;
      pushFeedEvent({ ev: 'checkout.paid', cls: 'is-ok', detail: 'Тестовое событие · +4 900 ₽' }, true);
      updateKpis(true);
      if (chartLoop) chartLoop.redrawNow();
    });
  }

  updateKpis(false);

  /* ========================================================================
     5. Bento Spotlight + Interactive Widgets
     ======================================================================== */
  document.querySelectorAll('.bento-card').forEach((card) => {
    if (prefersReducedMotion) return;
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // 5A. Smart Checkout Widget
  let coCycle = 'month';
  let coPlan = 'pro';
  const coPrices = {
    pro: { month: 2900, year: 2320 },
    scale: { month: 7900, year: 6320 }
  };

  const coPricePro = document.getElementById('co-price-pro');
  const coPriceScale = document.getElementById('co-price-scale');
  const coTotal = document.getElementById('co-total');
  const coPayBtn = document.getElementById('btn-co-pay');
  const coResetBtn = document.getElementById('btn-co-reset');
  const coStatus = document.getElementById('co-status');

  function syncCheckout() {
    if (coPricePro) coPricePro.innerHTML = `${coPrices.pro[coCycle].toLocaleString('ru-RU')} ₽<span>/мес</span>`;
    if (coPriceScale) coPriceScale.innerHTML = `${coPrices.scale[coCycle].toLocaleString('ru-RU')} ₽<span>/мес</span>`;
    if (coTotal) {
      const val = coPrices[coPlan][coCycle];
      coTotal.textContent = coCycle === 'year' ? `${(val * 12).toLocaleString('ru-RU')} ₽ / год` : `${val.toLocaleString('ru-RU')} ₽`;
    }
  }

  document.querySelectorAll('[data-co-cycle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      coCycle = btn.getAttribute('data-co-cycle') || 'month';
      document.querySelectorAll('[data-co-cycle]').forEach((b) => b.classList.toggle('is-active', b === btn));
      syncCheckout();
    });
  });

  document.querySelectorAll('[data-co-plan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      coPlan = btn.getAttribute('data-co-plan') || 'pro';
      document.querySelectorAll('[data-co-plan]').forEach((b) => b.classList.toggle('is-selected', b === btn));
      syncCheckout();
    });
  });

  const toastEl = document.getElementById('ktx-toast');
  const toastTextEl = document.getElementById('ktx-toast-text');
  const toastCloseBtn = document.getElementById('ktx-toast-close');
  let toastTimer = 0;

  function hideErrorToast() {
    if (!toastEl) return;
    toastEl.hidden = true;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
      toastTimer = 0;
    }
  }

  function showErrorToast(message) {
    if (!toastEl) return;
    if (toastTextEl) toastTextEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(hideErrorToast, 5000);
  }

  if (toastCloseBtn) {
    toastCloseBtn.addEventListener('click', hideErrorToast);
  }

  if (coPayBtn && coStatus && coResetBtn) {
    coPayBtn.addEventListener('click', () => {
      coPayBtn.disabled = true;
      coPayBtn.textContent = 'Подключение к шлюзу...';
      coResetBtn.hidden = true;
      coStatus.classList.remove('is-success', 'is-error');
      coStatus.innerHTML = '<span class="ktx-mono">EDGE GATEWAY · ИНИЦИАЛИЗАЦИЯ ОПЛАТЫ...</span>';

      window.setTimeout(() => {
        coPayBtn.disabled = false;
        coPayBtn.textContent = 'Оплатить';
        coStatus.classList.add('is-error');
        coStatus.innerHTML = '<span class="ktx-mono">Ошибка: оплата в данный момент недоступна, попробуйте позже.</span>';
        pushFeedEvent(
          { ev: 'checkout.error', cls: 'is-amber', detail: 'Платёжный шлюз недоступен · 503' },
          true
        );
        showErrorToast('Оплата в данный момент недоступна, попробуйте позже.');
      }, 420);
    });

    coResetBtn.addEventListener('click', () => {
      coPayBtn.disabled = false;
      coPayBtn.textContent = 'Оплатить';
      coResetBtn.hidden = true;
      coStatus.classList.remove('is-success', 'is-error');
      coStatus.innerHTML = '<span class="ktx-mono">KINETIX PAY · ЗАЩИЩЁННОЕ СОЕДИНЕНИЕ TLS 1.3</span>';
    });
  }

  // 5B. Usage-Based Metering Slider
  const meterSlider = document.getElementById('meter-slider');
  const meterLabel = document.getElementById('meter-tokens-label');
  const meterValLlm = document.getElementById('meter-val-llm');
  const meterBarLlm = document.getElementById('meter-bar-llm');
  const meterValApi = document.getElementById('meter-val-api');
  const meterBarApi = document.getElementById('meter-bar-api');
  const meterValWh = document.getElementById('meter-val-wh');
  const meterBarWh = document.getElementById('meter-bar-wh');
  const meterCost = document.getElementById('meter-cost');

  function updateMeter() {
    if (!meterSlider) return;
    const m = Number(meterSlider.value) || 25;
    if (meterLabel) meterLabel.textContent = `${m}M токенов`;
    if (meterValLlm) meterValLlm.textContent = `${m.toFixed(1)}M / 100M`;
    if (meterBarLlm) meterBarLlm.style.width = `${m}%`;

    const apiK = Math.round(m * 12.5);
    if (meterValApi) meterValApi.textContent = `${apiK}k / 1.2M`;
    if (meterBarApi) meterBarApi.style.width = `${Math.min(100, Math.round((apiK / 1200) * 100))}%`;

    const whK = Math.round(m * 1.9);
    if (meterValWh) meterValWh.textContent = `${whK}k / 200k`;
    if (meterBarWh) meterBarWh.style.width = `${Math.min(100, Math.round((whK / 200) * 100))}%`;

    const price = m * 150;
    if (meterCost) meterCost.textContent = `${price.toLocaleString('ru-RU')} ₽ / мес`;
  }

  if (meterSlider) {
    meterSlider.addEventListener('input', updateMeter);
    updateMeter();
  }

  // 5C. License Key Generator & Benefit Switches
  const licenseCodeEl = document.getElementById('license-key-code');
  const genKeyBtn = document.getElementById('btn-gen-key');
  const copyKeyBtn = document.getElementById('btn-copy-key');

  function randomHexBlock() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 4; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  if (genKeyBtn && licenseCodeEl) {
    genKeyBtn.addEventListener('click', () => {
      let step = 0;
      const timer = window.setInterval(() => {
        licenseCodeEl.textContent = `KTX-LIVE-${randomHexBlock()}-${randomHexBlock()}-${randomHexBlock()}`;
        step++;
        if (step >= 5) {
          window.clearInterval(timer);
          pushFeedEvent({ ev: 'license.issued', cls: '', detail: licenseCodeEl.textContent }, true);
        }
      }, 45);
    });
  }

  if (copyKeyBtn && licenseCodeEl) {
    copyKeyBtn.addEventListener('click', () => {
      copyText(licenseCodeEl.textContent, copyKeyBtn, 'Копировать');
    });
  }

  document.querySelectorAll('[data-benefit]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const name = cb.getAttribute('data-benefit');
      pushFeedEvent(
        {
          ev: cb.checked ? 'entitlement.on' : 'entitlement.off',
          cls: cb.checked ? 'is-cyan' : 'is-amber',
          detail: `Модуль ${name} ${cb.checked ? 'активирован' : 'отключён'}`
        },
        true
      );
    });
  });

  // 5D. SDK Code Switcher & Simulated Execution
  const sdkSnippets = {
    ts: {
      file: 'billing.ts',
      code:
`<span class="tok-kw">import</span> { Kinetix } <span class="tok-kw">from</span> <span class="tok-str">'@kinetix/sdk'</span>;

<span class="tok-kw">const</span> ktx = <span class="tok-kw">new</span> <span class="tok-fn">Kinetix</span>({ apiKey: process.env.KTX_SECRET });

<span class="tok-kw">await</span> ktx.meter.<span class="tok-fn">ingest</span>({
  customerId: <span class="tok-str">'usr_9f2a'</span>,
  event: <span class="tok-str">'ai.tokens.used'</span>,
  units: <span class="tok-num">14200</span>
});`,
      raw: `import { Kinetix } from '@kinetix/sdk';\n\nconst ktx = new Kinetix({ apiKey: process.env.KTX_SECRET });\n\nawait ktx.meter.ingest({\n  customerId: 'usr_9f2a',\n  event: 'ai.tokens.used',\n  units: 14200\n});`,
      resp: `{\n  "ok": true,\n  "event_id": "evt_01J8XK2Q9M",\n  "billed_units": 14200,\n  "remaining_quota": 4985800\n}`
    },
    py: {
      file: 'meter_client.py',
      code:
`<span class="tok-kw">from</span> kinetix <span class="tok-kw">import</span> KinetixClient

ktx = <span class="tok-fn">KinetixClient</span>(api_key=<span class="tok-str">"ktx_live_..."</span>)

res = ktx.meter.<span class="tok-fn">ingest</span>(
    customer_id=<span class="tok-str">"usr_9f2a"</span>,
    event=<span class="tok-str">"ai.tokens.used"</span>,
    units=<span class="tok-num">14200</span>
)`,
      raw: `from kinetix import KinetixClient\n\nktx = KinetixClient(api_key="ktx_live_...")\n\nres = ktx.meter.ingest(\n    customer_id="usr_9f2a",\n    event="ai.tokens.used",\n    units=14200\n)`,
      resp: `{\n  "status": "accepted",\n  "idempotency": "verified",\n  "quota_left": 4985800,\n  "latency_ms": 23\n}`
    },
    curl: {
      file: 'ingest.sh',
      code:
`curl -X POST https://api.kinetix.dev/v1/meter \\
  -H <span class="tok-str">"Authorization: Bearer ktx_live_92a"</span> \\
  -H <span class="tok-str">"Idempotency-Key: req_84a1c"</span> \\
  -d <span class="tok-str">'{"customerId":"usr_9f2a","units":14200}'</span>`,
      raw: `curl -X POST https://api.kinetix.dev/v1/meter \\\n  -H "Authorization: Bearer ktx_live_92a" \\\n  -H "Idempotency-Key: req_84a1c" \\\n  -d '{"customerId":"usr_9f2a","units":14200}'`,
      resp: `{\n  "http": 200,\n  "edge_pop": "ams-02",\n  "recorded": true\n}`
    },
    wh: {
      file: 'webhook-handler.ts',
      code:
`<span class="tok-kw">export async function</span> <span class="tok-fn">POST</span>(req: Request) {
  <span class="tok-kw">const</span> event = ktx.webhooks.<span class="tok-fn">verify</span>(req, process.env.KTX_WH_SECRET);
  <span class="tok-kw">if</span> (event.type === <span class="tok-str">'checkout.paid'</span>) {
    <span class="tok-kw">await</span> <span class="tok-fn">grantProAccess</span>(event.data.customerId);
  }
  <span class="tok-kw">return</span> Response.<span class="tok-fn">json</span>({ received: <span class="tok-kw">true</span> });
}`,
      raw: `export async function POST(req: Request) {\n  const event = ktx.webhooks.verify(req, process.env.KTX_WH_SECRET);\n  if (event.type === 'checkout.paid') {\n    await grantProAccess(event.data.customerId);\n  }\n  return Response.json({ received: true });\n}`,
      resp: `{\n  "signature": "hmac-sha256-valid",\n  "event": "checkout.paid",\n  "access_granted": true\n}`
    }
  };

  let activeSdk = 'ts';
  const sdkFilename = document.getElementById('sdk-filename');
  const sdkCodeEl = document.getElementById('sdk-code');
  const sdkRespBox = document.getElementById('sdk-response');
  const sdkRespBody = document.getElementById('sdk-response-body');
  const copySdkBtn = document.getElementById('btn-copy-sdk');
  const runSdkBtn = document.getElementById('btn-run-sdk');

  function renderSdk() {
    const item = sdkSnippets[activeSdk];
    if (!item) return;
    if (sdkFilename) sdkFilename.textContent = item.file;
    if (sdkCodeEl) sdkCodeEl.innerHTML = item.code;
  }

  document.querySelectorAll('[data-sdk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSdk = btn.getAttribute('data-sdk') || 'ts';
      document.querySelectorAll('[data-sdk]').forEach((b) => {
        const isOn = b === btn;
        b.classList.toggle('is-active', isOn);
        b.setAttribute('aria-selected', String(isOn));
      });
      renderSdk();
      if (sdkRespBox) sdkRespBox.hidden = true;
    });
  });

  if (copySdkBtn) {
    copySdkBtn.addEventListener('click', () => {
      const item = sdkSnippets[activeSdk];
      if (item) copyText(item.raw, copySdkBtn, 'Копировать');
    });
  }

  if (runSdkBtn && sdkRespBox && sdkRespBody) {
    runSdkBtn.addEventListener('click', () => {
      const item = sdkSnippets[activeSdk];
      if (!item) return;
      runSdkBtn.disabled = true;
      runSdkBtn.textContent = 'Выполняю...';
      window.setTimeout(() => {
        runSdkBtn.disabled = false;
        runSdkBtn.textContent = '▶ Выполнить запрос';
        sdkRespBody.textContent = item.resp;
        sdkRespBox.hidden = false;
        pushFeedEvent({ ev: `sdk.${activeSdk}`, cls: 'is-cyan', detail: 'Тестовый вызов API · 200 OK' }, true);
      }, 240);
    });
  }

  renderSdk();

  /* ========================================================================
     6. Interactive Architecture Pipeline
     ======================================================================== */
  const pipeStages = [
    {
      badge: 'ЭТАП 01 · CLIENT SDK',
      title: 'Неблокирующий сбор телеметрии в приложении',
      desc: 'SDK накапливает события в памяти и отправляет компактный батч с идемпотентным ключом, не замедляя ответ вашему пользователю.',
      latency: '~ 1.2 мс (async)',
      guarantee: 'Exactly-once key',
      proto: 'HTTPS / HTTP3',
      payload: `{\n  "stage": "sdk.batch",\n  "events": 12,\n  "idempotency_key": "idem_991a0f",\n  "compression": "zstd"\n}`
    },
    {
      badge: 'ЭТАП 02 · EDGE GATEWAY',
      title: 'Маршрутизация и проверка подписи на периметре',
      desc: 'Ближайший Edge-узел принимает запрос, отсекает дубли по ключу идемпотентности и валидирует токен организации.',
      latency: '9 мс (p99)',
      guarantee: 'Zero duplicates',
      proto: 'TLS 1.3 + JWT',
      payload: `{\n  "stage": "edge.ingest",\n  "pop": "fra-01",\n  "dedup_hit": false,\n  "org_status": "active"\n}`
    },
    {
      badge: 'ЭТАП 03 · BILLING ENGINE',
      title: 'Атомарный пересчёт баланса и лимитов',
      desc: 'Событие учитывается в тарифе клиента: списываются AI-токены или формируется позиция для следующего автоматического счёта.',
      latency: '14 мс (atomic)',
      guarantee: 'ACID Ledger',
      proto: 'Internal gRPC',
      payload: `{\n  "stage": "ledger.commit",\n  "plan": "growth_2026",\n  "delta_rub": "+420.00",\n  "quota_remaining": "74.2%"\n}`
    },
    {
      badge: 'ЭТАП 04 · WEBHOOK DELIVERY',
      title: 'Гарантированная доставка событий в ваш бэкенд',
      desc: 'Сервис подписывает JSON через HMAC-SHA256 и при сбое вашего сервера повторяет доставку до 12 раз с экспоненциальной паузой.',
      latency: '19 мс delivery',
      guarantee: 'HMAC + 12 retries',
      proto: 'Signed Webhook',
      payload: `{\n  "event": "entitlement.updated",\n  "signature": "t=176598,v1=9f4e...",\n  "attempt": 1,\n  "http_status": 200\n}`
    }
  ];

  const pipeBadge = document.getElementById('pipe-badge');
  const pipeTitle = document.getElementById('pipe-title');
  const pipeDesc = document.getElementById('pipe-desc');
  const pipeLatency = document.getElementById('pipe-latency');
  const pipeGuarantee = document.getElementById('pipe-guarantee');
  const pipeProto = document.getElementById('pipe-proto');
  const pipePayload = document.getElementById('pipe-payload');

  function selectPipeStage(idx) {
    const s = pipeStages[idx] || pipeStages[0];
    if (pipeBadge) pipeBadge.textContent = s.badge;
    if (pipeTitle) pipeTitle.textContent = s.title;
    if (pipeDesc) pipeDesc.textContent = s.desc;
    if (pipeLatency) pipeLatency.textContent = s.latency;
    if (pipeGuarantee) pipeGuarantee.textContent = s.guarantee;
    if (pipeProto) pipeProto.textContent = s.proto;
    if (pipePayload) pipePayload.textContent = s.payload;
  }

  document.querySelectorAll('.pipe-node').forEach((node) => {
    node.addEventListener('click', () => {
      const idx = Number(node.getAttribute('data-stage')) || 0;
      document.querySelectorAll('.pipe-node').forEach((n) => {
        const active = n === node;
        n.classList.toggle('is-active', active);
        n.setAttribute('aria-selected', String(active));
      });
      selectPipeStage(idx);
    });
  });
  selectPipeStage(0);

  /* ========================================================================
     7. Pricing Cycle Switcher + CLI Copy + Sandbox Modal
     ======================================================================== */
  const noteGrowth = document.getElementById('note-growth');
  const noteScale = document.getElementById('note-scale');

  document.querySelectorAll('[data-cycle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cycle = btn.getAttribute('data-cycle') || 'month';
      document.querySelectorAll('[data-cycle]').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('.price-val').forEach((valEl) => {
        const nextText = valEl.getAttribute(cycle === 'year' ? 'data-year' : 'data-month');
        if (nextText) valEl.textContent = nextText;
      });
      const noteText = cycle === 'year' ? 'При оплате за год (−20%)' : 'Счёт выставляется ежемесячно';
      if (noteGrowth) noteGrowth.textContent = noteText;
      if (noteScale) noteScale.textContent = noteText;
    });
  });

  const cliCmdEl = document.getElementById('cli-command');
  const copyCliBtn = document.getElementById('btn-copy-cli');
  const copyModalCliBtn = document.getElementById('btn-copy-modal-cli');

  if (copyCliBtn && cliCmdEl) {
    copyCliBtn.addEventListener('click', () => copyText(cliCmdEl.textContent, copyCliBtn, 'Копировать'));
  }
  if (copyModalCliBtn) {
    copyModalCliBtn.addEventListener('click', () => copyText('npx create-kinetix@latest', copyModalCliBtn, 'Копировать'));
  }

  // Modal
  const modalEl = document.getElementById('sandbox-modal');
  const modalDialog = document.getElementById('ktx-modal-dialog');
  const modalBadge = document.getElementById('ktx-modal-badge');
  const modalTitle = document.getElementById('ktx-modal-title');
  const modalDesc = document.getElementById('ktx-modal-desc');
  const modalCli = document.getElementById('ktx-modal-cli');
  const modalPrimary = document.getElementById('ktx-modal-primary');

  const modalCopy = {
    start: {
      isError: false,
      badge: 'KINETIX · БЫСТРЫЙ СТАРТ',
      title: 'Запустите Kinetix в вашем проекте',
      desc: 'Установите SDK одной командой и подключите подписки, учёт AI-токенов и вебхуки за 5 минут.'
    },
    growth: {
      isError: true,
      badge: 'ОШИБКА ОПЛАТЫ · 503',
      title: 'Оплата в данный момент недоступна',
      desc: 'Оплата тарифа «Рост» в данный момент недоступна, попробуйте позже.'
    },
    scale: {
      isError: true,
      badge: 'ОШИБКА ОПЛАТЫ · 503',
      title: 'Оплата в данный момент недоступна',
      desc: 'Оплата тарифа «Масштаб» в данный момент недоступна, попробуйте позже.'
    }
  };

  function openModal(key) {
    if (!modalEl) return;
    const data = modalCopy[key] || modalCopy.start;
    if (modalDialog) modalDialog.classList.toggle('is-error', Boolean(data.isError));
    if (modalBadge) modalBadge.textContent = data.badge;
    if (modalTitle) modalTitle.textContent = data.title;
    if (modalDesc) modalDesc.textContent = data.desc;
    if (modalCli) modalCli.hidden = Boolean(data.isError);
    if (modalPrimary) modalPrimary.hidden = Boolean(data.isError);
    modalEl.hidden = false;
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.getAttribute('data-open-modal')));
  });

  if (modalEl) {
    modalEl.querySelectorAll('[data-modal-close]').forEach((el) => {
      el.addEventListener('click', closeModal);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }
})();
