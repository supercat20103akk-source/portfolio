import { initCarScene } from './car-scene.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

// =========================================================================
// 1. 3D СЦЕНА, ПРОГРЕСС СКРОЛЛА И HUD РАЗБОРА
// =========================================================================
const canvas = document.getElementById('car-canvas');
const loaderEl = document.getElementById('car-loader');
const loaderBar = document.getElementById('car-loader-bar');
const loaderPct = document.getElementById('car-loader-pct');
const heroTrack = document.getElementById('hero-stage');
const heroOverlay = document.getElementById('hero-overlay');
const explodeHud = document.getElementById('explode-hud');
const explodeRange = document.getElementById('explode-range');
const explodePct = document.getElementById('explode-pct');
const chapterCards = Array.from(document.querySelectorAll('.chapter-card'));
const swatchBtns = Array.from(document.querySelectorAll('.swatch-btn'));
const orbitBtn = document.getElementById('btn-orbit-toggle');
const scrollBar = document.getElementById('scroll-progress');

let manualOverride = false;
let currentProgress = 0;

const carScene = initCarScene({
  canvas,
  onProgress(pct) {
    if (loaderBar) loaderBar.style.width = `${pct}%`;
    if (loaderPct) loaderPct.textContent = `${pct}%`;
  },
  onReady() {
    if (loaderBar) loaderBar.style.width = '100%';
    if (loaderPct) loaderPct.textContent = '100%';
    loaderEl?.classList.add('is-done');
  },
  onError() {
    if (loaderPct) loaderPct.textContent = 'ERR';
    setTimeout(() => {
      loaderEl?.classList.add('is-done');
    }, 600);
  }
});

function applyExplodeState(progress, fromSlider = false) {
  currentProgress = clamp01(progress);
  carScene.setScrollProgress(currentProgress);

  const pct = Math.round(currentProgress * 100);
  if (explodePct) explodePct.textContent = `${pct}%`;
  if (!fromSlider && explodeRange) {
    explodeRange.value = String(pct);
  }

  // Плавное скрытие стартового Hero-слоя
  if (heroOverlay) {
    const heroFade = 1 - clamp01(currentProgress / 0.16);
    heroOverlay.style.opacity = heroFade.toFixed(3);
    heroOverlay.style.transform = `translate3d(0, ${-currentProgress * 110}px, 0)`;
    heroOverlay.style.pointerEvents = heroFade > 0.2 ? 'auto' : 'none';
  }

  // Показ инженерного HUD
  const hudVisible = currentProgress >= 0.11 || manualOverride;
  explodeHud?.classList.toggle('is-visible', hudVisible);

  // Активная карточка главы
  let activeIdx = -1;
  if (currentProgress >= 0.16 && currentProgress < 0.46) activeIdx = 0;
  else if (currentProgress >= 0.46 && currentProgress < 0.72) activeIdx = 1;
  else if (currentProgress >= 0.72) activeIdx = 2;

  chapterCards.forEach((card, i) => {
    card.classList.toggle('is-active', i === activeIdx);
  });
}

function updateScroll() {
  const maxDocScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const docRatio = clamp01(window.scrollY / maxDocScroll);
  if (scrollBar) {
    scrollBar.style.width = `${(docRatio * 100).toFixed(2)}%`;
  }

  if (heroTrack && !manualOverride) {
    const rect = heroTrack.getBoundingClientRect();
    const scrollable = Math.max(1, heroTrack.offsetHeight - window.innerHeight);
    const progress = clamp01(-rect.top / scrollable);
    applyExplodeState(progress, false);
  }

  updateManifestoHighlight();
}

explodeRange?.addEventListener('input', (e) => {
  manualOverride = true;
  const val = Number(e.target.value) / 100;
  applyExplodeState(val, true);
});

window.addEventListener(
  'scroll',
  () => {
    if (manualOverride) {
      const rect = heroTrack.getBoundingClientRect();
      if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
        manualOverride = false;
      }
    }
    updateScroll();
  },
  { passive: true }
);

swatchBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    swatchBtns.forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    carScene.setCarPaint(btn.dataset.paint || 'carmine');
  });
});

orbitBtn?.addEventListener('click', () => {
  const next = orbitBtn.getAttribute('aria-pressed') !== 'true';
  orbitBtn.setAttribute('aria-pressed', String(next));
  carScene.setOrbitEnabled(next);
});

// =========================================================================
// 2. ПОДСВЕТКА АБЗАЦЕВ МАНИФЕСТА (SIMEON.SH STYLE)
// =========================================================================
const manifestoParagraphs = Array.from(document.querySelectorAll('.manifesto-p'));

function updateManifestoHighlight() {
  if (!manifestoParagraphs.length) return;
  const centerY = window.innerHeight * 0.52;
  let bestIdx = 0;
  let bestDist = Infinity;

  manifestoParagraphs.forEach((p, i) => {
    const r = p.getBoundingClientRect();
    const mid = r.top + r.height / 2;
    const dist = Math.abs(mid - centerY);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  });

  manifestoParagraphs.forEach((p, i) => {
    p.setAttribute('data-active', i === bestIdx ? 'true' : 'false');
  });
}

// =========================================================================
// 3. WEB AUDIO: AMBIENT ENGINE PULSE
// =========================================================================
const soundBtn = document.getElementById('btn-ambient-sound');
let audioCtx = null;
let masterGain = null;
let soundPlaying = false;

function startEngineAmbient() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;

  if (!audioCtx) {
    audioCtx = new Ctx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.0001;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 145;
    filter.Q.value = 2.2;

    const osc1 = audioCtx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 46;

    const osc2 = audioCtx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 69.2;

    const lfo = audioCtx.createOscillator();
    lfo.frequency.value = 0.45;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 18;
    lfo.connect(lfoGain).connect(filter.frequency);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(audioCtx.destination);

    osc1.start();
    osc2.start();
    lfo.start();
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
  masterGain.gain.linearRampToValueAtTime(0.085, audioCtx.currentTime + 0.4);
  soundPlaying = true;
}

function stopEngineAmbient() {
  if (!audioCtx || !masterGain) return;
  masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
  masterGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
  soundPlaying = false;
}

soundBtn?.addEventListener('click', () => {
  if (soundPlaying) {
    stopEngineAmbient();
    soundBtn.setAttribute('aria-pressed', 'false');
  } else {
    startEngineAmbient();
    soundBtn.setAttribute('aria-pressed', 'true');
  }
});

// =========================================================================
// 4. МОБИЛЬНОЕ МЕНЮ
// =========================================================================
const burgerBtn = document.getElementById('burger-btn');
const mobileMenu = document.getElementById('mobile-menu');

burgerBtn?.addEventListener('click', () => {
  const expanded = burgerBtn.getAttribute('aria-expanded') === 'true';
  burgerBtn.setAttribute('aria-expanded', String(!expanded));
  if (mobileMenu) mobileMenu.hidden = expanded;
});

mobileMenu?.querySelectorAll('a, button').forEach((el) => {
  el.addEventListener('click', () => {
    burgerBtn?.setAttribute('aria-expanded', 'false');
    if (mobileMenu) mobileMenu.hidden = true;
  });
});

// =========================================================================
// 5. ФИЛЬТР УСЛУГ И КОНСТРУКТОР ЗАЯВКИ
// =========================================================================
const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
const serviceCards = Array.from(document.querySelectorAll('.service-card'));
const addServiceBtns = Array.from(document.querySelectorAll('.btn-add-service'));
const selectedTray = document.getElementById('selected-tray');
const selectedCount = document.getElementById('selected-count');
const selectedServices = new Set();

filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const filter = tab.dataset.filter || 'all';
    filterTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    serviceCards.forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.hidden = !match;
    });
  });
});

function syncSelectedTray() {
  if (selectedCount) selectedCount.textContent = String(selectedServices.size);
  if (selectedTray) selectedTray.hidden = selectedServices.size === 0;
}

addServiceBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.serviceName;
    if (!name) return;
    if (selectedServices.has(name)) {
      selectedServices.delete(name);
      btn.classList.remove('is-added');
      btn.textContent = '+ В заявку';
    } else {
      selectedServices.add(name);
      btn.classList.add('is-added');
      btn.textContent = 'Добавлено ✓';
    }
    syncSelectedTray();
  });
});

// =========================================================================
// 6. ЦИФРОВАЯ КАРТА ТЕЛЕМЕТРИИ И ДИНОСТЕНД (CANVAS)
// =========================================================================
const CARS_DATA = {
  bmw: {
    vin: 'WBA5U91000FK4821',
    subtitle: 'B58B30O1 · 3.0L TwinPower Turbo · АИ-100',
    verdict: 'Узлы в допуске, рекомендована замена передних колодок через 4 000 км',
    checks: [
      { name: 'Эндоскопия и компрессия цилиндров 1–6', val: '11.8 — 12.1 бар', warn: false },
      { name: 'АКПП ZF 8HP51 · коррекции сцеплений', val: '-40 / +12 мбар · Норма', warn: false },
      { name: 'Передние тормозные диски (допуск >28.4 мм)', val: '29.2 мм / колодки 22%', warn: true },
      { name: 'Углы 3D сход-развал Hunter', val: 'Выставлено 0°04′', warn: false },
      { name: 'АКБ AGM 95 А·ч / генератор под нагрузкой', val: '14.3 В · SOH 91%', warn: false }
    ],
    stock: {
      hp: '374 л.с.',
      hpDelta: 'Завод',
      nm: '500 Н·м',
      nmDelta: 'Завод',
      accel: '4.4 с',
      accelDelta: '0–100 км/ч',
      curveHp: [142, 210, 282, 340, 374, 371, 355],
      curveNm: [420, 495, 500, 495, 465, 415, 350]
    },
    stage1: {
      hp: '462 л.с.',
      hpDelta: '+88 л.с.',
      nm: '635 Н·м',
      nmDelta: '+135 Н·м',
      accel: '3.6 с',
      accelDelta: '-0.8 с',
      curveHp: [175, 268, 358, 428, 462, 456, 434],
      curveNm: [525, 628, 635, 620, 570, 505, 430]
    }
  },
  porsche: {
    vin: 'WP1ZZZ95ZMLB20914',
    subtitle: 'EA839 · 3.0 V6 Turbo · PDK DL501',
    verdict: 'Пневмоподвеска герметична, обновлена калибровка PDK и теплообменника',
    checks: [
      { name: 'Опрессовка впуска и контура турбины', val: '1.6 бар · Герметично', warn: false },
      { name: 'Раздаточная коробка и масло PDK', val: 'Заменено · +38 °C уровень', warn: false },
      { name: 'Задний правый амортизатор PASM', val: 'Запотевание манжеты', warn: true },
      { name: 'Тормозные диски перед / зад', val: '35.1 мм / 27.6 мм', warn: false },
      { name: 'Калибровка камеры ADAS и руля', val: 'Выполнено PIWIS', warn: false }
    ],
    stock: {
      hp: '354 л.с.',
      hpDelta: 'Завод',
      nm: '480 Н·м',
      nmDelta: 'Завод',
      accel: '5.1 с',
      accelDelta: '0–100 км/ч',
      curveHp: [130, 198, 266, 326, 354, 348, 330],
      curveNm: [395, 475, 480, 472, 440, 385, 320]
    },
    stage1: {
      hp: '428 л.с.',
      hpDelta: '+74 л.с.',
      nm: '605 Н·м',
      nmDelta: '+125 Н·м',
      accel: '4.3 с',
      accelDelta: '-0.8 с',
      curveHp: [158, 245, 332, 398, 428, 421, 396],
      curveNm: [485, 595, 605, 588, 540, 470, 395]
    }
  },
  audi: {
    vin: 'WAUZZZF1XLD019334',
    subtitle: 'CZSE · 3.0 TFSI Mild Hybrid · Quattro',
    verdict: 'Стартер-генератор 48V обслужен, углы развала в заводском коридоре',
    checks: [
      { name: 'Система 48V MHEV / инвертор', val: '48.4 В · Без ошибок', warn: false },
      { name: 'Цепи ГРМ (93-я группа ODIS)', val: 'Отклонение -0.8°', warn: false },
      { name: 'Пневмобаллоны передней оси', val: 'Давление 8.4 бар · ОК', warn: false },
      { name: 'Охлаждение АКПП и радиаторы', val: 'Требуется мойка пакета', warn: true },
      { name: 'Матричная оптика HD Matrix', val: 'Юстировка пройдена', warn: false }
    ],
    stock: {
      hp: '340 л.с.',
      hpDelta: 'Завод',
      nm: '500 Н·м',
      nmDelta: 'Завод',
      accel: '5.9 с',
      accelDelta: '0–100 км/ч',
      curveHp: [128, 194, 258, 315, 340, 332, 312],
      curveNm: [410, 496, 500, 488, 448, 385, 318]
    },
    stage1: {
      hp: '422 л.с.',
      hpDelta: '+82 л.с.',
      nm: '620 Н·м',
      nmDelta: '+120 Н·м',
      accel: '4.9 с',
      accelDelta: '-1.0 с',
      curveHp: [158, 248, 326, 394, 422, 412, 386],
      curveNm: [505, 615, 620, 598, 545, 468, 390]
    }
  }
};

const RPMS = ['2000', '3000', '4000', '5000', '6000', '6500', '7000'];
let activeCarKey = 'bmw';
let activeDynoMode = 'stage1';
let displayedHp = [...CARS_DATA.bmw.stage1.curveHp];
let displayedNm = [...CARS_DATA.bmw.stage1.curveNm];
let dynoHoverIdx = -1;

const telemetryList = document.getElementById('telemetry-list');
const telemetryVin = document.getElementById('telemetry-vin');
const telemetryVerdict = document.getElementById('telemetry-verdict');
const dynoSubtitle = document.getElementById('dyno-subtitle');
const dynoHpEl = document.getElementById('dyno-hp');
const dynoHpDeltaEl = document.getElementById('dyno-hp-delta');
const dynoNmEl = document.getElementById('dyno-nm');
const dynoNmDeltaEl = document.getElementById('dyno-nm-delta');
const dynoAccelEl = document.getElementById('dyno-accel');
const dynoAccelDeltaEl = document.getElementById('dyno-accel-delta');
const dynoCanvas = document.getElementById('dyno-canvas');
const dynoCtx = dynoCanvas ? dynoCanvas.getContext('2d') : null;

function renderTelemetryText() {
  const car = CARS_DATA[activeCarKey];
  const mode = car[activeDynoMode];
  if (telemetryVin) telemetryVin.textContent = car.vin;
  if (telemetryVerdict) telemetryVerdict.textContent = car.verdict;
  if (dynoSubtitle) dynoSubtitle.textContent = car.subtitle;

  if (dynoHpEl) dynoHpEl.textContent = mode.hp;
  if (dynoHpDeltaEl) dynoHpDeltaEl.textContent = mode.hpDelta;
  if (dynoNmEl) dynoNmEl.textContent = mode.nm;
  if (dynoNmDeltaEl) dynoNmDeltaEl.textContent = mode.nmDelta;
  if (dynoAccelEl) dynoAccelEl.textContent = mode.accel;
  if (dynoAccelDeltaEl) dynoAccelDeltaEl.textContent = mode.accelDelta;

  if (telemetryList) {
    telemetryList.innerHTML = car.checks
      .map(
        (c) => `
      <li class="check-item">
        <span class="check-item-name">${c.name}</span>
        <span class="check-item-val ${c.warn ? 'is-warn' : 'is-ok'}">${c.val}</span>
      </li>`
      )
      .join('');
  }
}

function drawDynoChart() {
  if (!dynoCanvas || !dynoCtx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = dynoCanvas.clientWidth;
  const h = dynoCanvas.clientHeight;
  if (!w || !h) return;

  if (dynoCanvas.width !== w * dpr || dynoCanvas.height !== h * dpr) {
    dynoCanvas.width = w * dpr;
    dynoCanvas.height = h * dpr;
  }

  const ctx = dynoCtx;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const target = CARS_DATA[activeCarKey][activeDynoMode];
  let settled = true;
  for (let i = 0; i < RPMS.length; i++) {
    const dh = target.curveHp[i] - displayedHp[i];
    const dn = target.curveNm[i] - displayedNm[i];
    displayedHp[i] += dh * 0.16;
    displayedNm[i] += dn * 0.16;
    if (Math.abs(dh) > 0.25 || Math.abs(dn) > 0.25) settled = false;
  }

  const padL = 38;
  const padR = 18;
  const padT = 22;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxVal = 700;

  // Сетка
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.42)';

  for (let step = 0; step <= 4; step++) {
    const y = padT + (plotH * step) / 4;
    const val = Math.round(maxVal - (maxVal * step) / 4);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText(String(val), 6, y + 3);
  }

  const getX = (i) => padL + (plotW * i) / (RPMS.length - 1);
  const getY = (val) => padT + plotH * (1 - val / maxVal);

  // Ось RPM
  RPMS.forEach((rpm, i) => {
    const x = getX(i);
    ctx.fillText(rpm, x - 14, h - 8);
  });

  // Линия крутящего момента (светло-серая пунктирная)
  ctx.save();
  ctx.strokeStyle = 'rgba(247, 247, 249, 0.52)';
  ctx.lineWidth = 1.75;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  displayedNm.forEach((v, i) => {
    const x = getX(i);
    const y = getY(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();

  // Площадь под кривой мощности (красный градиент)
  const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
  areaGrad.addColorStop(0, 'rgba(225, 29, 42, 0.36)');
  areaGrad.addColorStop(1, 'rgba(225, 29, 42, 0.02)');

  ctx.beginPath();
  displayedHp.forEach((v, i) => {
    const x = getX(i);
    const y = getY(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineTo(getX(RPMS.length - 1), padT + plotH);
  ctx.lineTo(getX(0), padT + plotH);
  ctx.closePath();
  ctx.fillStyle = areaGrad;
  ctx.fill();

  // Основная красная кривая мощности
  ctx.strokeStyle = '#ff2e3d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  displayedHp.forEach((v, i) => {
    const x = getX(i);
    const y = getY(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Легенда
  ctx.fillStyle = '#ff2e3d';
  ctx.fillRect(w - 150, 10, 10, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('л.с.', w - 135, 14);

  ctx.fillStyle = 'rgba(247,247,249,0.55)';
  ctx.fillRect(w - 86, 10, 10, 2);
  ctx.fillText('Н·м', w - 71, 14);

  // Точка наведения
  if (dynoHoverIdx >= 0 && dynoHoverIdx < RPMS.length) {
    const hx = getX(dynoHoverIdx);
    const hyHp = getY(displayedHp[dynoHoverIdx]);
    const hyNm = getY(displayedNm[dynoHoverIdx]);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(hx, padT);
    ctx.lineTo(hx, padT + plotH);
    ctx.stroke();

    ctx.fillStyle = '#ff2e3d';
    ctx.beginPath();
    ctx.arc(hx, hyHp, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f7f7f9';
    ctx.beginPath();
    ctx.arc(hx, hyNm, 3.5, 0, Math.PI * 2);
    ctx.fill();

    const label = `${RPMS[dynoHoverIdx]} об/мин · ${Math.round(displayedHp[dynoHoverIdx])} л.с. / ${Math.round(displayedNm[dynoHoverIdx])} Н·м`;
    const boxW = Math.min(238, ctx.measureText(label).width + 16);
    const bx = Math.min(w - boxW - 10, Math.max(padL, hx - boxW / 2));
    ctx.fillStyle = 'rgba(13, 13, 18, 0.92)';
    ctx.strokeStyle = 'rgba(225, 29, 42, 0.55)';
    ctx.fillRect(bx, padT + 2, boxW, 22);
    ctx.strokeRect(bx, padT + 2, boxW, 22);
    ctx.fillStyle = '#f7f7f9';
    ctx.fillText(label, bx + 8, padT + 16);
  }

  if (!settled) {
    requestAnimationFrame(drawDynoChart);
  }
}

document.querySelectorAll('.car-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    activeCarKey = tab.dataset.car || 'bmw';
    document.querySelectorAll('.car-tab').forEach((t) => {
      const act = t === tab;
      t.classList.toggle('is-active', act);
      t.setAttribute('aria-selected', String(act));
    });
    renderTelemetryText();
    requestAnimationFrame(drawDynoChart);
  });
});

document.querySelectorAll('.dyno-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeDynoMode = btn.dataset.dyno || 'stage1';
    document.querySelectorAll('.dyno-btn').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
    });
    renderTelemetryText();
    requestAnimationFrame(drawDynoChart);
  });
});

dynoCanvas?.addEventListener('pointermove', (e) => {
  const rect = dynoCanvas.getBoundingClientRect();
  const relX = clamp01((e.clientX - rect.left - 38) / Math.max(1, rect.width - 56));
  dynoHoverIdx = Math.round(relX * (RPMS.length - 1));
  drawDynoChart();
});

dynoCanvas?.addEventListener('pointerleave', () => {
  dynoHoverIdx = -1;
  drawDynoChart();
});

window.addEventListener('resize', drawDynoChart);

// =========================================================================
// 7. ФИЛЬТР ОТЗЫВОВ И КОПИРОВАНИЕ АДРЕСА
// =========================================================================
const reviewFilterBtns = Array.from(document.querySelectorAll('.source-pill'));
const reviewCards = Array.from(document.querySelectorAll('.review-card'));

reviewFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const src = btn.dataset.reviewSource || 'all';
    reviewFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    reviewCards.forEach((card) => {
      card.hidden = src !== 'all' && card.dataset.source !== src;
    });
  });
});

function wireCopyButton(btn) {
  if (!btn) return;
  const orig = btn.textContent;
  btn.addEventListener('click', async () => {
    const addr = btn.dataset.addr || 'Москва, 3-й Силикатный проезд, 10, стр. 2';
    try {
      await navigator.clipboard.writeText(addr);
      btn.textContent = 'Скопировано ✓';
    } catch {
      btn.textContent = addr;
    }
    setTimeout(() => {
      btn.textContent = orig;
    }, 1800);
  });
}

wireCopyButton(document.getElementById('btn-copy-addr'));
wireCopyButton(document.getElementById('btn-success-copy'));

// =========================================================================
// 8. НАТИВНЫЙ ДИАЛОГ ЗАПИСИ (BOOKING DIALOG)
// =========================================================================
const dialog = document.getElementById('booking-dialog');
const dialogClose = document.getElementById('dialog-close');
const bookingFormWrap = document.getElementById('booking-form-wrap');
const bookingSuccess = document.getElementById('booking-success');
const bookingForm = document.getElementById('booking-form');
const bookingError = document.getElementById('booking-error');
const inpName = document.getElementById('inp-name');
const inpPhone = document.getElementById('inp-phone');
const inpCar = document.getElementById('inp-car');
const inpService = document.getElementById('inp-service');
const bookingOrderId = document.getElementById('booking-order-id');
const bookingSuccessDesc = document.getElementById('booking-success-desc');
const btnSuccessDone = document.getElementById('btn-success-done');

function openBookingDialog(prefillService = '') {
  if (!dialog) return;
  if (bookingFormWrap) bookingFormWrap.hidden = false;
  if (bookingSuccess) bookingSuccess.hidden = true;
  if (bookingError) bookingError.hidden = true;

  const list = [];
  if (prefillService) list.push(prefillService);
  selectedServices.forEach((s) => {
    if (!list.includes(s)) list.push(s);
  });
  if (inpService && list.length > 0) {
    inpService.value = list.join(', ');
  }

  dialog.showModal();
  inpName?.focus();
}

document.querySelectorAll('[data-open-booking]').forEach((btn) => {
  btn.addEventListener('click', () => {
    openBookingDialog(btn.dataset.service || '');
  });
});

dialogClose?.addEventListener('click', () => dialog?.close());
btnSuccessDone?.addEventListener('click', () => dialog?.close());

dialog?.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});

// Маска телефона +7 (___) ___-__-__
inpPhone?.addEventListener('input', () => {
  let digits = inpPhone.value.replace(/\D/g, '');
  if (digits.startsWith('8')) digits = '7' + digits.slice(1);
  if (digits.length > 0 && !digits.startsWith('7')) digits = '7' + digits;
  digits = digits.slice(0, 11);

  if (!digits) {
    inpPhone.value = '';
    return;
  }

  let formatted = '+7';
  if (digits.length > 1) formatted += ' (' + digits.slice(1, 4);
  if (digits.length >= 4) formatted += ') ' + digits.slice(4, 7);
  if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);
  if (digits.length >= 9) formatted += '-' + digits.slice(9, 11);
  inpPhone.value = formatted;
});

bookingForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = inpName?.value.trim() || '';
  const digits = (inpPhone?.value || '').replace(/\D/g, '');
  const car = inpCar?.value.trim() || '';

  if (name.length < 2) {
    if (bookingError) {
      bookingError.textContent = 'Укажите ваше имя (минимум 2 символа).';
      bookingError.hidden = false;
    }
    inpName?.focus();
    return;
  }

  if (digits.length < 11) {
    if (bookingError) {
      bookingError.textContent = 'Введите корректный российский номер телефона (+7).';
      bookingError.hidden = false;
    }
    inpPhone?.focus();
    return;
  }

  if (car.length < 2) {
    if (bookingError) {
      bookingError.textContent = 'Укажите марку и модель автомобиля.';
      bookingError.hidden = false;
    }
    inpCar?.focus();
    return;
  }

  const orderNum = Math.floor(310 + Math.random() * 680);
  if (bookingOrderId) bookingOrderId.textContent = `STH-2026-${orderNum}`;
  if (bookingSuccessDesc) {
    bookingSuccessDesc.textContent = `${name}, для автомобиля ${car} предварительно зарезервирован пост в техцентре STAHL. Мастер перезвонит в течение 10 минут.`;
  }

  if (bookingFormWrap) bookingFormWrap.hidden = true;
  if (bookingSuccess) bookingSuccess.hidden = false;
});

// Инициализация
renderTelemetryText();
drawDynoChart();
updateScroll();
