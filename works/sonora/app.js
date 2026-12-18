(() => {
  'use strict';

  /* =========================================================
     ДАННЫЕ МОДЕЛЕЙ И ПРОФИЛЕЙ
  ========================================================= */
  const SOUND_MODES = {
    vinyl: {
      label: 'Винил · Лампа',
      badge: 'MODE: VINYL TUBE',
      consoleBadge: 'ПРОФИЛЬ: ВИНИЛ · ЛАМПА',
      color: '#FF5C1A',
      secondary: '#F59E0B',
      preset: { low: 2.0, mid: 0.5, high: -1.0, stage: 65 },
      waveHarmonics: [1.0, 0.42, 0.16],
      bassWeight: 1.15,
      trebleWeight: 0.72,
      speed: 1.85
    },
    studio: {
      label: 'Студия · Flat',
      badge: 'MODE: STUDIO FLAT',
      consoleBadge: 'ПРОФИЛЬ: СТУДИЯ · FLAT',
      color: '#38BDF8',
      secondary: '#93C5FD',
      preset: { low: 0.0, mid: 0.0, high: 0.0, stage: 50 },
      waveHarmonics: [1.0, 0.18, 0.08],
      bassWeight: 0.92,
      trebleWeight: 1.0,
      speed: 2.4
    },
    cinema: {
      label: 'Кино · Sub',
      badge: 'MODE: CINEMA SUB',
      consoleBadge: 'ПРОФИЛЬ: КИНО · SUB',
      color: '#FF5C1A',
      secondary: '#38BDF8',
      preset: { low: 5.5, mid: -1.0, high: 2.0, stage: 82 },
      waveHarmonics: [1.25, 0.55, 0.25],
      bassWeight: 1.48,
      trebleWeight: 0.9,
      speed: 1.55
    },
    jazz: {
      label: 'Джаз-зал',
      badge: 'MODE: JAZZ HALL',
      consoleBadge: 'ПРОФИЛЬ: ДЖАЗ-ЗАЛ',
      color: '#38BDF8',
      secondary: '#FF5C1A',
      preset: { low: 1.0, mid: 2.5, high: 2.0, stage: 90 },
      waveHarmonics: [0.95, 0.36, 0.22],
      bassWeight: 1.02,
      trebleWeight: 1.15,
      speed: 2.1
    }
  };

  const FINISHES = {
    titanium: {
      id: 'titanium',
      name: 'Титан',
      bodyTop: '#565D6D',
      bodyBottom: '#2B2F3A',
      baffle: '#181B22',
      accent: '#E6E8EE'
    },
    graphite: {
      id: 'graphite',
      name: 'Графит',
      bodyTop: '#292D38',
      bodyBottom: '#12141A',
      baffle: '#0D0E13',
      accent: '#949AA8'
    },
    walnut: {
      id: 'walnut',
      name: 'Орех',
      bodyTop: '#8A5634',
      bodyBottom: '#472916',
      baffle: '#181A20',
      accent: '#FF5C1A'
    }
  };

  const CATALOG_PRODUCTS = [
    {
      id: 'sonora-m1',
      series: 'SERIES M // COMPACT MONITOR',
      name: 'SONORA M1',
      tagline: 'Двухполосная система ближнего и среднего поля для комнат 18–38 м².',
      type: 'monitor',
      price: 480000,
      defaultFinish: 'titanium',
      specs: [
        { k: 'ЧАСТОТЫ', v: '34 Гц – 28 кГц' },
        { k: 'ЧУВСТВИТЕЛЬНОСТЬ', v: '89.5 дБ' },
        { k: 'МОЩНОСТЬ', v: '140 Вт RMS' },
        { k: 'МАССА ПАРЫ', v: '38 кг' }
      ]
    },
    {
      id: 'sonora-s3',
      series: 'SERIES S // FLOORSTANDING 3-WAY',
      name: 'SONORA S3',
      tagline: 'Трёхполосная напольная акустика с бериллиевым твитером для залов до 75 м².',
      type: 'tower',
      price: 890000,
      defaultFinish: 'walnut',
      specs: [
        { k: 'ЧАСТОТЫ', v: '26 Гц – 30 кГц' },
        { k: 'ЧУВСТВИТЕЛЬНОСТЬ', v: '91.0 дБ' },
        { k: 'МОЩНОСТЬ', v: '260 Вт RMS' },
        { k: 'МАССА ПАРЫ', v: '74 кг' }
      ]
    },
    {
      id: 'sonora-reference',
      series: 'FLAGSHIP // 4-WAY ACTIVE DSP',
      name: 'SONORA Reference',
      tagline: 'Флагманский 4-полосный комплекс с калибровкой комнаты и раздельным усилением.',
      type: 'reference',
      price: 1650000,
      defaultFinish: 'graphite',
      specs: [
        { k: 'ЧАСТОТЫ', v: '21 Гц – 34 кГц' },
        { k: 'ЧУВСТВИТЕЛЬНОСТЬ', v: '92.5 дБ' },
        { k: 'МОЩНОСТЬ', v: '480 Вт RMS' },
        { k: 'МАССА ПАРЫ', v: '126 кг' }
      ]
    },
    {
      id: 'sonora-vinyl-one',
      series: 'ANALOG SOURCE // TURNTABLE + PRE',
      name: 'SONORA Vinyl One',
      tagline: 'Прецизионный стол с титановым диском, тонармом 10″ и ламповым фонокорректором.',
      type: 'turntable',
      price: 620000,
      defaultFinish: 'titanium',
      specs: [
        { k: 'ДЕТОНАЦИЯ', v: '< 0.03% WRMS' },
        { k: 'СИГНАЛ / ШУМ', v: '84 дБ (MC)' },
        { k: 'ТРАКТ', v: 'Класс A · ECC88' },
        { k: 'МАССА', v: '24.5 кг' }
      ]
    }
  ];

  const WALL_PROFILES = {
    wood: {
      label: 'Дерево и текстиль',
      rtBase: 0.31,
      toeOffset: 0,
      powerFactor: 1.0,
      note: 'Тёплая естественная реверберация: мягкие диффузоры сохраняют детальность верхней середины без резких переотражений.'
    },
    concrete: {
      label: 'Бетон и лофт',
      rtBase: 0.52,
      toeOffset: 4,
      powerFactor: 1.15,
      note: 'Жёсткие стены усиливают ранние отражения. Увеличенный разворот колонок внутрь (toe-in) фокусирует сцену на слушателе.'
    },
    glass: {
      label: 'Панорамное стекло',
      rtBase: 0.46,
      toeOffset: 3,
      powerFactor: 1.1,
      note: 'Остекление по правому флангу компенсируется асимметричной калибровкой DSP-кроссовера и плотной направленностью твитера.'
    }
  };

  /* =========================================================
     СОСТОЯНИЕ ПРИЛОЖЕНИЯ
  ========================================================= */
  const state = {
    mode: 'vinyl',
    pointer: { x: 0.5, y: 0.5, active: false },
    eq: { low: 2.0, mid: 0.5, high: -1.0, stage: 65 },
    vu: { left: 0.35, right: 0.38, peakL: 0, peakR: 0 },
    room: { area: 46, wall: 'wood', modelName: 'SONORA S3', price: 890000 },
    selectedFinishes: {
      'sonora-m1': 'titanium',
      'sonora-s3': 'walnut',
      'sonora-reference': 'graphite',
      'sonora-vinyl-one': 'titanium'
    },
    cart: [],
    lastOrderLabel: 'SONORA S3',
    booking: {
      vinyl: 'Miles Davis — Kind of Blue (180g LP)',
      time: '11:30'
    }
  };

  const formatPrice = (num) => `${num.toLocaleString('ru-RU')} ₽`;

  /* =========================================================
     МОБИЛЬНОЕ МЕНЮ
  ========================================================= */
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileNav.hidden = isOpen;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  /* =========================================================
     ПОДГОТОВКА CANVAS ДЛЯ RETINA (DPR)
  ========================================================= */
  function setupCanvasSize(canvas) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rect.width, h: rect.height };
  }

  /* =========================================================
     HERO: 2D CANVAS ОСЦИЛЛОГРАФ И СПЕКТР (60 FPS)
  ========================================================= */
  const heroCanvas = document.getElementById('hero-oscilloscope');
  const oscTelemetry = document.getElementById('osc-telemetry');
  const heroModeReadout = document.getElementById('hero-mode-readout');
  const consoleModeBadge = document.getElementById('console-mode-badge');
  const modeButtons = document.querySelectorAll('#hero-mode-pills .mode-pill');

  if (heroCanvas) {
    const updatePointer = (clientX, clientY) => {
      const rect = heroCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      state.pointer.x = nx;
      state.pointer.y = ny;
      state.pointer.active = true;

      if (oscTelemetry) {
        const freq = Math.round(40 * Math.pow(400, nx));
        const freqLabel = freq >= 1000 ? `${(freq / 1000).toFixed(2)} kHz` : `${freq} Hz`;
        const phaseDeg = ((ny - 0.5) * 180).toFixed(1);
        oscTelemetry.textContent = `RESONANCE ${freqLabel} · ${phaseDeg}°`;
      }
    };

    heroCanvas.addEventListener('pointermove', (e) => updatePointer(e.clientX, e.clientY));
    heroCanvas.addEventListener('pointerleave', () => {
      state.pointer.active = false;
    });
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const modeKey = btn.dataset.mode;
      if (!SOUND_MODES[modeKey]) return;
      state.mode = modeKey;

      modeButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      const cfg = SOUND_MODES[modeKey];
      if (heroModeReadout) heroModeReadout.textContent = cfg.badge;
      if (consoleModeBadge) consoleModeBadge.textContent = cfg.consoleBadge;

      // Синхронизируем пульт АЧХ с выбранным профилем
      Object.assign(state.eq, cfg.preset);
      syncAllKnobsUI();
    });
  });

  /* =========================================================
     ИНТЕРАКТИВНЫЙ ПУЛЬТ АЧХ: 4 ПОВОРОТНЫЕ РУЧКИ
  ========================================================= */
  const KNOB_META = {
    low: { min: -12, max: 12, step: 0.5, defaultVal: 0, unit: ' dB', signed: true },
    mid: { min: -12, max: 12, step: 0.5, defaultVal: 0, unit: ' dB', signed: true },
    high: { min: -12, max: 12, step: 0.5, defaultVal: 0, unit: ' dB', signed: true },
    stage: { min: 0, max: 100, step: 2, defaultVal: 50, unit: '%', signed: false }
  };

  const knobElements = {};
  Object.keys(KNOB_META).forEach((key) => {
    const cap = document.getElementById(`knob-${key}`);
    const arc = document.getElementById(`arc-${key}`);
    const valEl = document.getElementById(`val-${key}`);
    const arcLength = arc ? arc.getTotalLength() : 226;
    if (arc) {
      arc.style.strokeDasharray = `${arcLength}`;
    }
    knobElements[key] = { cap, arc, valEl, arcLength };
  });

  function formatKnobValue(key, val) {
    const meta = KNOB_META[key];
    if (meta.signed) {
      const sign = val > 0 ? '+' : '';
      return `${sign}${val.toFixed(1)}${meta.unit}`;
    }
    return `${Math.round(val)}${meta.unit}`;
  }

  function setKnobValue(key, rawValue) {
    const meta = KNOB_META[key];
    const clamped = Math.max(meta.min, Math.min(meta.max, rawValue));
    const snapped = Math.round(clamped / meta.step) * meta.step;
    state.eq[key] = Number(snapped.toFixed(2));
    updateKnobUI(key);
  }

  function updateKnobUI(key) {
    const meta = KNOB_META[key];
    const el = knobElements[key];
    if (!el || !el.cap) return;

    const val = state.eq[key];
    const ratio = (val - meta.min) / (meta.max - meta.min);
    const angle = -135 + ratio * 270;

    el.cap.style.transform = `rotate(${angle}deg)`;
    el.cap.setAttribute('aria-valuenow', String(val));

    if (el.arc) {
      const offset = el.arcLength * (1 - ratio);
      el.arc.style.strokeDashoffset = `${offset}`;
    }

    if (el.valEl) {
      el.valEl.textContent = formatKnobValue(key, val);
    }
  }

  function syncAllKnobsUI() {
    Object.keys(KNOB_META).forEach(updateKnobUI);
  }

  Object.keys(KNOB_META).forEach((key) => {
    const el = knobElements[key];
    if (!el || !el.cap) return;
    const meta = KNOB_META[key];

    let dragging = false;
    let startY = 0;
    let startVal = 0;

    el.cap.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dragging = true;
      startY = e.clientY;
      startVal = state.eq[key];
      el.cap.setPointerCapture(e.pointerId);
      el.cap.focus();
    });

    el.cap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const deltaY = startY - e.clientY;
      const span = meta.max - meta.min;
      const sensitivity = span / 140;
      setKnobValue(key, startVal + deltaY * sensitivity);
    });

    const endDrag = () => {
      dragging = false;
    };
    el.cap.addEventListener('pointerup', endDrag);
    el.cap.addEventListener('pointercancel', endDrag);

    el.cap.addEventListener('wheel', (e) => {
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      setKnobValue(key, state.eq[key] + dir * meta.step * (key === 'stage' ? 2 : 1));
    }, { passive: false });

    el.cap.addEventListener('keydown', (e) => {
      const inc = key === 'stage' ? 5 : 0.5;
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        setKnobValue(key, state.eq[key] + inc);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setKnobValue(key, state.eq[key] - inc);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setKnobValue(key, meta.min);
      } else if (e.key === 'End') {
        e.preventDefault();
        setKnobValue(key, meta.max);
      }
    });

    el.cap.addEventListener('dblclick', () => {
      setKnobValue(key, meta.defaultVal);
    });
  });

  document.querySelectorAll('.step-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.knob;
      const delta = Number(btn.dataset.delta || 0);
      if (key && KNOB_META[key]) {
        setKnobValue(key, state.eq[key] + delta);
      }
    });
  });

  const resetConsoleBtn = document.getElementById('reset-console-btn');
  if (resetConsoleBtn) {
    resetConsoleBtn.addEventListener('click', () => {
      state.eq = { low: 0, mid: 0, high: 0, stage: 50 };
      syncAllKnobsUI();
      if (consoleModeBadge) consoleModeBadge.textContent = 'ПРОФИЛЬ: СТУДИЯ · FLAT (СБРОС)';
    });
  }

  syncAllKnobsUI();

  /* =========================================================
     ОТРИСОВКА: ОСЦИЛЛОГРАФ, АЧХ-ГРАФИК И ДВОЙНЫЕ VU-МЕТРЫ
  ========================================================= */
  const eqCanvas = document.getElementById('eq-response-canvas');
  const eqPeakReadout = document.getElementById('eq-peak-readout');
  const vuLeftCanvas = document.getElementById('vu-left-canvas');
  const vuRightCanvas = document.getElementById('vu-right-canvas');
  const vuLeftDbEl = document.getElementById('vu-left-db');
  const vuRightDbEl = document.getElementById('vu-right-db');

  function drawHeroOscilloscope(timeSec) {
    const info = setupCanvasSize(heroCanvas);
    if (!info) return;
    const { ctx, w, h } = info;
    const cfg = SOUND_MODES[state.mode];

    ctx.clearRect(0, 0, w, h);

    // Сетка осциллографа
    ctx.strokeStyle = 'rgba(230, 232, 238, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 8; i += 1) {
      const x = (w / 8) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let j = 1; j < 4; j += 1) {
      const y = (h / 4) * j;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Спектр частот на заднем плане
    const barCount = 42;
    const barW = w / barCount;
    const pointerCenter = state.pointer.active ? state.pointer.x : 0.35 + 0.15 * Math.sin(timeSec * 0.6);
    const ampBoost = state.pointer.active ? 0.65 + (1 - state.pointer.y) * 0.75 : 0.92;

    for (let i = 0; i < barCount; i += 1) {
      const norm = i / (barCount - 1);
      const dist = Math.abs(norm - pointerCenter);
      const resonance = Math.exp(-dist * dist * 24) * 0.55;
      const bandWeight = norm < 0.28 ? cfg.bassWeight : norm > 0.7 ? cfg.trebleWeight : 1.0;
      const wave = 0.28 + 0.22 * Math.sin(timeSec * (2.5 + i * 0.14) + i * 0.7) + 0.16 * Math.cos(timeSec * 4.2 - i * 0.4);
      const barH = Math.min(h * 0.78, Math.max(4, (wave + resonance) * bandWeight * ampBoost * h * 0.48));

      ctx.fillStyle = norm < 0.5 ? 'rgba(255, 92, 26, 0.24)' : 'rgba(56, 189, 248, 0.22)';
      ctx.fillRect(i * barW + 2, h - barH, Math.max(2, barW - 4), barH);
    }

    // Вторичная стерео-волна
    const midY = h * 0.5;
    const cursorShift = (state.pointer.x - 0.5) * 3.5;

    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const t = (x / w) * Math.PI * 2;
      const env = Math.sin((x / w) * Math.PI);
      const y =
        midY +
        Math.sin(t * 2.2 - timeSec * cfg.speed * 1.15 + cursorShift) * h * 0.16 * ampBoost * env +
        Math.cos(t * 5.0 + timeSec * cfg.speed * 1.7) * h * 0.06 * cfg.waveHarmonics[1] * env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = cfg.secondary;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Основная волна осциллографа
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const nx = x / w;
      const t = nx * Math.PI * 2;
      const env = Math.pow(Math.sin(nx * Math.PI), 0.75);
      const ripple = state.pointer.active ? Math.exp(-Math.pow(nx - state.pointer.x, 2) * 38) * 10 : 0;
      const y =
        midY +
        (Math.sin(t * 3.0 - timeSec * cfg.speed * 1.8) * cfg.waveHarmonics[0] +
          Math.sin(t * 6.0 + timeSec * cfg.speed * 2.4 + cursorShift) * cfg.waveHarmonics[1] +
          Math.cos(t * 11.0 - timeSec * 4.5) * cfg.waveHarmonics[2]) *
          (h * 0.22 * ampBoost + ripple) *
          env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = cfg.color;
    ctx.lineWidth = 2.4;
    ctx.shadowColor = cfg.color;
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  function computeEqDbAtFreq(freqHz) {
    const logF = Math.log10(freqHz);
    // Low shelf / bell centered ~60 Hz (log10(60) = 1.778)
    const lowBell = state.eq.low * (1 / (1 + Math.pow(freqHz / 115, 2.1)));
    // Mid parametric bell around 1000 Hz (log10(1000) = 3.0)
    const midDist = (logF - 3.0) / 0.42;
    const midBell = state.eq.mid * Math.exp(-midDist * midDist);
    // High shelf above ~4.5 kHz
    const highBell = state.eq.high * (1 / (1 + Math.pow(5200 / freqHz, 2.1)));
    return lowBell + midBell + highBell;
  }

  function drawEqResponse(timeSec) {
    const info = setupCanvasSize(eqCanvas);
    if (!info) return;
    const { ctx, w, h } = info;

    ctx.clearRect(0, 0, w, h);

    const padL = 38;
    const padR = 14;
    const padT = 14;
    const padB = 24;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const minLog = Math.log10(20);
    const maxLog = Math.log10(20000);
    const xForFreq = (f) => padL + ((Math.log10(f) - minLog) / (maxLog - minLog)) * plotW;
    const yForDb = (db) => padT + ((15 - db) / 30) * plotH;

    // Вертикальная сетка частот
    const freqTicks = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';

    freqTicks.forEach((f) => {
      const x = xForFreq(f);
      ctx.strokeStyle = 'rgba(230, 232, 238, 0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();

      ctx.fillStyle = '#646C7D';
      const label = f >= 1000 ? `${f / 1000}k` : `${f}`;
      ctx.fillText(label, x, h - 6);
    });

    // Горизонтальная сетка дБ
    const dbTicks = [-12, -6, 0, 6, 12];
    ctx.textAlign = 'right';
    dbTicks.forEach((db) => {
      const y = yForDb(db);
      ctx.strokeStyle = db === 0 ? 'rgba(230, 232, 238, 0.24)' : 'rgba(230, 232, 238, 0.06)';
      ctx.setLineDash(db === 0 ? [4, 4] : []);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = db === 0 ? '#98A0B0' : '#646C7D';
      ctx.fillText(`${db > 0 ? '+' : ''}${db}`, padL - 6, y + 3);
    });

    // Стерео-огибающая (зависит от ручки СЦЕНА)
    const stageSpread = (state.eq.stage / 100) * 1.9;
    ctx.beginPath();
    for (let px = 0; px <= plotW; px += 4) {
      const f = Math.pow(10, minLog + (px / plotW) * (maxLog - minLog));
      const baseDb = computeEqDbAtFreq(f);
      const spatialRipple = Math.sin(px * 0.05 + timeSec * 2.1) * stageSpread * 0.7;
      const y = yForDb(Math.max(-14.5, Math.min(14.5, baseDb + spatialRipple)));
      if (px === 0) ctx.moveTo(padL + px, y);
      else ctx.lineTo(padL + px, y);
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.52)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Основная кривая АЧХ + заливка
    let peakAbs = 0;
    let peakSigned = 0;
    const points = [];

    for (let px = 0; px <= plotW; px += 3) {
      const f = Math.pow(10, minLog + (px / plotW) * (maxLog - minLog));
      const microLive = Math.sin(timeSec * 3.1 + px * 0.04) * 0.14;
      const db = Math.max(-14.5, Math.min(14.5, computeEqDbAtFreq(f) + microLive));
      if (Math.abs(db) > peakAbs) {
        peakAbs = Math.abs(db);
        peakSigned = db;
      }
      points.push({ x: padL + px, y: yForDb(db) });
    }

    const zeroY = yForDb(0);
    ctx.beginPath();
    ctx.moveTo(points[0].x, zeroY);
    points.forEach((pt) => ctx.lineTo(pt.x, pt.y));
    ctx.lineTo(points[points.length - 1].x, zeroY);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, 'rgba(255, 92, 26, 0.28)');
    grad.addColorStop(0.5, 'rgba(255, 92, 26, 0.04)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.18)');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.strokeStyle = '#FF5C1A';
    ctx.lineWidth = 2.4;
    ctx.shadowColor = 'rgba(255, 92, 26, 0.65)';
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;

    if (eqPeakReadout) {
      const sign = peakSigned >= 0 ? '+' : '';
      eqPeakReadout.textContent = `PEAK ${sign}${peakSigned.toFixed(1)} dB`;
    }
  }

  function drawSingleVu(canvas, levelNorm, dbReadoutEl) {
    const info = setupCanvasSize(canvas);
    if (!info) return;
    const { ctx, w, h } = info;
    ctx.clearRect(0, 0, w, h);

    // Тёплая подсветка аналоговой шкалы
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.85, 8, w * 0.5, h * 0.72, w * 0.55);
    bgGrad.addColorStop(0, 'rgba(255, 168, 76, 0.14)');
    bgGrad.addColorStop(1, 'rgba(10, 12, 16, 0.95)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 1.12;
    const radius = Math.min(w * 0.44, h * 0.92);
    const startAngle = -Math.PI * 0.76;
    const endAngle = -Math.PI * 0.24;
    const zeroAngle = startAngle + (endAngle - startAngle) * 0.76;

    // Основная дуга шкалы (-20..0 dB)
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, zeroAngle);
    ctx.strokeStyle = 'rgba(230, 232, 238, 0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Красная перегрузочная зона (0..+3 dB)
    ctx.beginPath();
    ctx.arc(cx, cy, radius, zeroAngle, endAngle);
    ctx.strokeStyle = '#FF5C1A';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Риски шкалы
    const marks = [
      { t: 0.0, label: '-20' },
      { t: 0.25, label: '-10' },
      { t: 0.5, label: '-5' },
      { t: 0.65, label: '-3' },
      { t: 0.76, label: '0' },
      { t: 1.0, label: '+3' }
    ];

    ctx.font = '9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    marks.forEach((m) => {
      const a = startAngle + (endAngle - startAngle) * m.t;
      const x1 = cx + Math.cos(a) * (radius - 7);
      const y1 = cy + Math.sin(a) * (radius - 7);
      const x2 = cx + Math.cos(a) * (radius + 4);
      const y2 = cy + Math.sin(a) * (radius + 4);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = m.t >= 0.76 ? '#FF5C1A' : '#98A0B0';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      const lx = cx + Math.cos(a) * (radius - 18);
      const ly = cy + Math.sin(a) * (radius - 18);
      ctx.fillStyle = m.t >= 0.76 ? '#FF5C1A' : '#98A0B0';
      ctx.fillText(m.label, lx, ly);
    });

    // Стрелка
    const needleAngle = startAngle + (endAngle - startAngle) * Math.max(0.02, Math.min(0.99, levelNorm));
    const nx = cx + Math.cos(needleAngle) * (radius + 2);
    const ny = cy + Math.sin(needleAngle) * (radius + 2);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nx, ny);
    ctx.strokeStyle = levelNorm > 0.76 ? '#FF5C1A' : '#38BDF8';
    ctx.lineWidth = 2.2;
    ctx.shadowColor = levelNorm > 0.76 ? 'rgba(255, 92, 26, 0.7)' : 'rgba(56, 189, 248, 0.5)';
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Опорный колпачок стрелки
    ctx.beginPath();
    ctx.arc(cx, h - 4, 11, Math.PI, 0);
    ctx.fillStyle = '#1E222D';
    ctx.fill();
    ctx.strokeStyle = '#4B5263';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Пиковый индикатор
    const isPeak = levelNorm > 0.78;
    ctx.beginPath();
    ctx.arc(w - 18, 16, 4, 0, Math.PI * 2);
    ctx.fillStyle = isPeak ? '#FF5C1A' : '#262A36';
    ctx.fill();

    if (dbReadoutEl) {
      const dbVal = -20 + levelNorm * 23;
      const sign = dbVal > 0 ? '+' : '';
      dbReadoutEl.textContent = `${sign}${dbVal.toFixed(1)} dB`;
    }
  }

  function animateLoop(nowMs) {
    const timeSec = nowMs * 0.001;
    if (heroCanvas) drawHeroOscilloscope(timeSec);
    if (eqCanvas) drawEqResponse(timeSec);

    // Баллистика VU-метров с влиянием регуляторов АЧХ и СЦЕНЫ
    const eqEnergy = (state.eq.low * 0.45 + state.eq.mid * 0.35 + state.eq.high * 0.25) / 24;
    const modeEnergy = state.mode === 'cinema' ? 0.14 : state.mode === 'studio' ? 0.04 : 0.08;
    const stageSpread = (state.eq.stage / 100) * 0.12;

    const targetL = Math.max(
      0.1,
      Math.min(
        0.96,
        0.48 +
          modeEnergy +
          eqEnergy +
          0.18 * Math.sin(timeSec * 3.8) +
          0.09 * Math.sin(timeSec * 9.3) +
          stageSpread * Math.cos(timeSec * 2.4)
      )
    );
    const targetR = Math.max(
      0.1,
      Math.min(
        0.96,
        0.48 +
          modeEnergy +
          eqEnergy +
          0.18 * Math.sin(timeSec * 3.8 + 0.55) +
          0.09 * Math.cos(timeSec * 8.7) -
          stageSpread * Math.cos(timeSec * 2.4)
      )
    );

    state.vu.left += (targetL - state.vu.left) * 0.16;
    state.vu.right += (targetR - state.vu.right) * 0.16;

    if (vuLeftCanvas) drawSingleVu(vuLeftCanvas, state.vu.left, vuLeftDbEl);
    if (vuRightCanvas) drawSingleVu(vuRightCanvas, state.vu.right, vuRightDbEl);

    requestAnimationFrame(animateLoop);
  }

  requestAnimationFrame(animateLoop);

  /* =========================================================
     КОНФИГУРАТОР КОМНАТЫ + ЖИВОЙ 2D SVG ЧЕРТЁЖ
  ========================================================= */
  const areaSlider = document.getElementById('room-area-slider');
  const areaBadge = document.getElementById('room-area-value');
  const wallButtons = document.querySelectorAll('#wall-options .wall-card');

  const recPowerEl = document.getElementById('rec-power');
  const recModelEl = document.getElementById('rec-model');
  const recNoteEl = document.getElementById('rec-note');
  const recPriceEl = document.getElementById('rec-price');

  const blueprintTelemetry = document.getElementById('blueprint-telemetry');
  const bpBaseVal = document.getElementById('bp-base-val');
  const bpDistVal = document.getElementById('bp-dist-val');
  const bpAngleVal = document.getElementById('bp-angle-val');
  const bpRtVal = document.getElementById('bp-rt-val');

  // SVG элементы схемы
  const svgRoomBox = document.getElementById('svg-room-box');
  const svgWallWood = document.getElementById('svg-wall-wood');
  const svgWallConcrete = document.getElementById('svg-wall-concrete');
  const svgWallGlass = document.getElementById('svg-wall-glass');
  const svgSpeakerL = document.getElementById('svg-speaker-left');
  const svgSpeakerR = document.getElementById('svg-speaker-right');
  const svgListener = document.getElementById('svg-listener');
  const svgSweetGlow = document.getElementById('svg-sweet-glow');
  const svgSweetRing = document.getElementById('svg-sweet-ring');
  const svgConeL = document.getElementById('svg-cone-left');
  const svgConeR = document.getElementById('svg-cone-right');
  const svgAxisL = document.getElementById('svg-axis-left');
  const svgAxisR = document.getElementById('svg-axis-right');
  const svgBaseLine = document.getElementById('svg-base-line');
  const svgDimLabel = document.getElementById('svg-dim-label');
  const svgToeLabel = document.getElementById('svg-toe-label');

  function updateRoomConfigurator() {
    const area = state.room.area;
    const wall = WALL_PROFILES[state.room.wall];

    let modelName = 'SONORA S3';
    let basePower = 260;
    let price = 890000;
    let ampClass = 'Класс AB/A';

    if (area <= 38) {
      modelName = 'SONORA M1';
      basePower = 140;
      price = 480000;
      ampClass = 'Класс A/AB';
    } else if (area > 75) {
      modelName = 'SONORA Reference';
      basePower = 480;
      price = 1650000;
      ampClass = 'Bi-Amp + DSP';
    }

    state.room.modelName = modelName;
    state.room.price = price;

    const powerW = Math.round((basePower * wall.powerFactor) / 10) * 10;
    const areaNorm = (area - 18) / (120 - 18);
    const baseDistM = (2.0 + areaNorm * 2.2).toFixed(1);
    const listenDistM = (2.3 + areaNorm * 2.6).toFixed(1);
    const toeAngle = Math.round(12 + areaNorm * 7 + wall.toeOffset);
    const rt60 = (wall.rtBase + areaNorm * 0.14).toFixed(2);

    if (areaBadge) areaBadge.textContent = `${area} м²`;
    if (recPowerEl) recPowerEl.textContent = `${powerW} Вт · ${ampClass}`;
    if (recModelEl) recModelEl.textContent = modelName;
    if (recNoteEl) recNoteEl.textContent = wall.note;
    if (recPriceEl) recPriceEl.textContent = formatPrice(price);

    if (blueprintTelemetry) blueprintTelemetry.textContent = `БАЗА ${baseDistM} м · РАЗВОРОТ ${toeAngle}°`;
    if (bpBaseVal) bpBaseVal.textContent = `${baseDistM} м`;
    if (bpDistVal) bpDistVal.textContent = `${listenDistM} м`;
    if (bpAngleVal) bpAngleVal.textContent = `${toeAngle}°`;
    if (bpRtVal) bpRtVal.textContent = `${rt60} с`;

    // Обновление геометрии 2D SVG
    const roomW = 300 + areaNorm * 210;
    const roomH = 230 + areaNorm * 150;
    const rx = 320 - roomW / 2;
    const ry = 230 - roomH / 2;

    if (svgRoomBox) {
      svgRoomBox.setAttribute('x', rx.toFixed(1));
      svgRoomBox.setAttribute('y', ry.toFixed(1));
      svgRoomBox.setAttribute('width', roomW.toFixed(1));
      svgRoomBox.setAttribute('height', roomH.toFixed(1));
    }

    if (svgWallWood) svgWallWood.setAttribute('opacity', state.room.wall === 'wood' ? '1' : '0');
    if (svgWallConcrete) svgWallConcrete.setAttribute('opacity', state.room.wall === 'concrete' ? '1' : '0');
    if (svgWallGlass) {
      svgWallGlass.setAttribute('opacity', state.room.wall === 'glass' ? '1' : '0');
      svgWallGlass.setAttribute('x1', (rx + roomW).toFixed(1));
      svgWallGlass.setAttribute('x2', (rx + roomW).toFixed(1));
      svgWallGlass.setAttribute('y1', (ry + 18).toFixed(1));
      svgWallGlass.setAttribute('y2', (ry + roomH - 18).toFixed(1));
    }

    const spkOffset = roomW * 0.28;
    const spkY = ry + roomH * 0.19;
    const lx = 320 - spkOffset;
    const rxSpk = 320 + spkOffset;
    const spotY = ry + roomH * 0.72;

    if (svgSpeakerL) svgSpeakerL.setAttribute('transform', `translate(${lx.toFixed(1)}, ${spkY.toFixed(1)}) rotate(${toeAngle})`);
    if (svgSpeakerR) svgSpeakerR.setAttribute('transform', `translate(${rxSpk.toFixed(1)}, ${spkY.toFixed(1)}) rotate(${-toeAngle})`);
    if (svgListener) svgListener.setAttribute('transform', `translate(320, ${spotY.toFixed(1)})`);
    if (svgSweetGlow) {
      svgSweetGlow.setAttribute('cy', spotY.toFixed(1));
      svgSweetGlow.setAttribute('r', (62 + areaNorm * 32).toFixed(1));
    }
    if (svgSweetRing) {
      svgSweetRing.setAttribute('cy', spotY.toFixed(1));
      svgSweetRing.setAttribute('r', (34 + areaNorm * 22).toFixed(1));
    }

    const spreadW = 48 + (24 - toeAngle) * 1.6;
    if (svgConeL) {
      svgConeL.setAttribute('points', `${lx.toFixed(1)},${spkY.toFixed(1)} ${(320 - spreadW).toFixed(1)},${(spotY + 18).toFixed(1)} ${(320 + spreadW).toFixed(1)},${(spotY + 18).toFixed(1)}`);
    }
    if (svgConeR) {
      svgConeR.setAttribute('points', `${rxSpk.toFixed(1)},${spkY.toFixed(1)} ${(320 - spreadW).toFixed(1)},${(spotY + 18).toFixed(1)} ${(320 + spreadW).toFixed(1)},${(spotY + 18).toFixed(1)}`);
    }

    if (svgAxisL) {
      svgAxisL.setAttribute('x1', lx.toFixed(1));
      svgAxisL.setAttribute('y1', spkY.toFixed(1));
      svgAxisL.setAttribute('y2', spotY.toFixed(1));
    }
    if (svgAxisR) {
      svgAxisR.setAttribute('x1', rxSpk.toFixed(1));
      svgAxisR.setAttribute('y1', spkY.toFixed(1));
      svgAxisR.setAttribute('y2', spotY.toFixed(1));
    }
    if (svgBaseLine) {
      svgBaseLine.setAttribute('x1', lx.toFixed(1));
      svgBaseLine.setAttribute('x2', rxSpk.toFixed(1));
      svgBaseLine.setAttribute('y1', spkY.toFixed(1));
      svgBaseLine.setAttribute('y2', spkY.toFixed(1));
    }

    if (svgDimLabel) svgDimLabel.textContent = `ROOM: ${area} m² · RT60: ${rt60}s`;
    if (svgToeLabel) svgToeLabel.textContent = `TOE-IN: ${toeAngle}° / ${toeAngle}°`;
  }

  if (areaSlider) {
    areaSlider.addEventListener('input', () => {
      state.room.area = Number(areaSlider.value);
      updateRoomConfigurator();
    });
  }

  wallButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const wallKey = btn.dataset.wall;
      if (!WALL_PROFILES[wallKey]) return;
      state.room.wall = wallKey;
      wallButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-checked', String(active));
      });
      updateRoomConfigurator();
    });
  });

  const roomBookBtn = document.getElementById('room-book-btn');
  const bookingSystemInput = document.getElementById('booking-system');
  const bookingNameInput = document.getElementById('booking-name');

  if (roomBookBtn) {
    roomBookBtn.addEventListener('click', () => {
      const wallLabel = WALL_PROFILES[state.room.wall].label;
      if (bookingSystemInput) {
        bookingSystemInput.value = `${state.room.modelName} (${state.room.area} м², ${wallLabel})`;
      }
      document.getElementById('showroom')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => bookingNameInput?.focus({ preventScroll: true }), 450);
    });
  }

  updateRoomConfigurator();

  /* =========================================================
     КАТАЛОГ АУДИОСИСТЕМ И ОТРИСОВКА КОРПУСОВ В ВЫБРАННОЙ ОТДЕЛКЕ
  ========================================================= */
  const catalogGrid = document.getElementById('catalog-grid');

  function buildChassisSvg(product, finishKey) {
    const f = FINISHES[finishKey] || FINISHES.titanium;
    if (product.type === 'turntable') {
      return `
        <svg width="78" height="92" viewBox="0 0 78 92" fill="none" aria-hidden="true">
          <rect x="6" y="18" width="66" height="56" rx="4" fill="${f.bodyTop}" stroke="#444B5C" stroke-width="1.5"/>
          <rect x="10" y="22" width="58" height="48" rx="2" fill="${f.baffle}"/>
          <circle cx="33" cy="46" r="18" fill="${f.bodyBottom}" stroke="${f.accent}" stroke-width="1.4"/>
          <circle cx="33" cy="46" r="4" fill="#FF5C1A"/>
          <circle cx="57" cy="31" r="5" fill="#2A2E39" stroke="#646C7D"/>
          <line x1="57" y1="31" x2="43" y2="56" stroke="#E6E8EE" stroke-width="2" stroke-linecap="round"/>
          <circle cx="57" cy="61" r="4.5" fill="#FF5C1A"/>
        </svg>`;
    }

    const isMonitor = product.type === 'monitor';
    const isRef = product.type === 'reference';
    const bodyY = isMonitor ? 20 : 8;
    const bodyH = isMonitor ? 58 : 74;

    return `
      <svg width="78" height="96" viewBox="0 0 78 96" fill="none" aria-hidden="true">
        <rect x="19" y="${bodyY}" width="40" height="${bodyH}" rx="3" fill="${f.bodyTop}" stroke="#444B5C" stroke-width="1.5"/>
        <rect x="23" y="${bodyY + 4}" width="32" height="${bodyH - 8}" rx="2" fill="${f.baffle}"/>
        <circle cx="39" cy="${bodyY + 13}" r="4.5" fill="#252934" stroke="${f.accent}" stroke-width="1.2"/>
        <circle cx="39" cy="${bodyY + 13}" r="1.6" fill="#FF5C1A"/>
        <circle cx="39" cy="${bodyY + 30}" r="8.5" fill="#1E222C" stroke="#4D5466" stroke-width="1.3"/>
        <circle cx="39" cy="${bodyY + 30}" r="3.2" fill="#0B0C10"/>
        ${!isMonitor ? `<circle cx="39" cy="${bodyY + 51}" r="10.5" fill="#1E222C" stroke="#4D5466" stroke-width="1.3"/><circle cx="39" cy="${bodyY + 51}" r="3.8" fill="#0B0C10"/>` : ''}
        ${isRef ? `<rect x="27" y="${bodyY + 64}" width="24" height="3" rx="1" fill="#38BDF8"/>` : ''}
        <line x1="23" y1="${bodyY + bodyH + 4}" x2="23" y2="${bodyY + bodyH + 8}" stroke="#646C7D" stroke-width="2"/>
        <line x1="55" y1="${bodyY + bodyH + 4}" x2="55" y2="${bodyY + bodyH + 8}" stroke="#646C7D" stroke-width="2"/>
      </svg>`;
  }

  function renderCatalog() {
    if (!catalogGrid) return;
    catalogGrid.innerHTML = CATALOG_PRODUCTS.map((product) => {
      const finishKey = state.selectedFinishes[product.id] || product.defaultFinish;
      const finishObj = FINISHES[finishKey];
      const specsHtml = product.specs
        .map(
          (s) => `
          <div class="spec-item">
            <span class="spec-key">${s.k}</span>
            <span class="spec-val">${s.v}</span>
          </div>`
        )
        .join('');

      const finishButtonsHtml = Object.values(FINISHES)
        .map(
          (f) => `
          <button type="button" class="finish-btn ${f.id === finishKey ? 'is-active' : ''}" data-product-id="${product.id}" data-finish="${f.id}">
            <span class="swatch-dot swatch-${f.id}"></span>
            <span>${f.name}</span>
          </button>`
        )
        .join('');

      return `
        <article class="hardware-frame catalog-card" data-product-card="${product.id}">
          <div class="catalog-top">
            <div>
              <span class="catalog-series">${product.series}</span>
              <h3 class="catalog-name">${product.name}</h3>
              <p class="catalog-tagline">${product.tagline}</p>
            </div>
          </div>

          <div class="catalog-chassis-preview">
            <div class="chassis-svg-box" data-chassis="${product.id}">
              ${buildChassisSvg(product, finishKey)}
            </div>
            <div class="catalog-specs">${specsHtml}</div>
          </div>

          <div class="finish-bar">
            <span class="finish-label">ОТДЕЛКА: <strong data-finish-name="${product.id}">${finishObj.name.toUpperCase()}</strong></span>
            <div class="finish-swatches">${finishButtonsHtml}</div>
          </div>

          <div class="catalog-footer">
            <span class="catalog-price">${formatPrice(product.price)}</span>
            <div class="catalog-actions">
              <button type="button" class="btn btn-secondary btn-sm js-add-cart" data-product-id="${product.id}">
                В корзину
              </button>
              <button type="button" class="btn btn-primary btn-sm js-buy-trigger" data-source="catalog" data-product-id="${product.id}">
                Купить
              </button>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  if (catalogGrid) {
    renderCatalog();

    catalogGrid.addEventListener('click', (e) => {
      const finishBtn = e.target.closest('.finish-btn');
      if (finishBtn) {
        const pid = finishBtn.dataset.productId;
        const finishKey = finishBtn.dataset.finish;
        const product = CATALOG_PRODUCTS.find((p) => p.id === pid);
        if (!product || !FINISHES[finishKey]) return;

        state.selectedFinishes[pid] = finishKey;
        const card = finishBtn.closest('[data-product-card]');
        card.querySelectorAll('.finish-btn').forEach((b) => b.classList.toggle('is-active', b === finishBtn));
        const nameEl = card.querySelector(`[data-finish-name="${pid}"]`);
        if (nameEl) nameEl.textContent = FINISHES[finishKey].name.toUpperCase();
        const chassisBox = card.querySelector(`[data-chassis="${pid}"]`);
        if (chassisBox) chassisBox.innerHTML = buildChassisSvg(product, finishKey);
        return;
      }

      const addCartBtn = e.target.closest('.js-add-cart');
      if (addCartBtn) {
        const pid = addCartBtn.dataset.productId;
        addToCart(pid);
        const origText = addCartBtn.textContent;
        addCartBtn.textContent = 'Добавлено ✓';
        setTimeout(() => {
          addCartBtn.textContent = origText;
        }, 900);
        return;
      }

      const buyBtn = e.target.closest('.js-buy-trigger');
      if (buyBtn) {
        const pid = buyBtn.dataset.productId;
        const product = CATALOG_PRODUCTS.find((p) => p.id === pid);
        const finishName = FINISHES[state.selectedFinishes[pid] || 'titanium'].name;
        const label = product ? `${product.name} (${finishName}) — ${formatPrice(product.price)}` : 'Система SONORA';
        triggerPaymentAttempt(label, buyBtn);
      }
    });
  }

  /* =========================================================
     КОРЗИНА (CART DRAWER)
  ========================================================= */
  const cartToggle = document.getElementById('cart-toggle');
  const cartClose = document.getElementById('cart-close');
  const cartDrawer = document.getElementById('cart-drawer');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const cartCountEl = document.getElementById('cart-count');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartTotalEl = document.getElementById('cart-total-price');
  const cartPayBtn = document.getElementById('cart-pay-btn');

  function openCartDrawer() {
    if (!cartDrawer || !drawerBackdrop) return;
    drawerBackdrop.hidden = false;
    cartDrawer.hidden = false;
    cartToggle?.setAttribute('aria-expanded', 'true');
  }

  function closeCartDrawer() {
    if (!cartDrawer || !drawerBackdrop) return;
    drawerBackdrop.hidden = true;
    cartDrawer.hidden = true;
    cartToggle?.setAttribute('aria-expanded', 'false');
  }

  function addToCart(productId) {
    const product = CATALOG_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    const finishKey = state.selectedFinishes[productId] || product.defaultFinish;
    const finishName = FINISHES[finishKey].name;
    const key = `${product.id}__${finishKey}`;

    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        key,
        id: product.id,
        name: product.name,
        finish: finishName,
        price: product.price,
        qty: 1
      });
    }
    renderCart();
  }

  function renderCart() {
    const totalCount = state.cart.reduce((acc, item) => acc + item.qty, 0);
    const totalSum = state.cart.reduce((acc, item) => acc + item.price * item.qty, 0);

    if (cartCountEl) cartCountEl.textContent = String(totalCount);
    if (cartTotalEl) cartTotalEl.textContent = formatPrice(totalSum);
    if (cartPayBtn) cartPayBtn.disabled = state.cart.length === 0;

    if (!cartItemsContainer) return;

    if (state.cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          Корзина пуста.<br>Добавьте акустическую систему или виниловый тракт из каталога.
        </div>`;
      return;
    }

    cartItemsContainer.innerHTML = state.cart
      .map(
        (item) => `
        <div class="cart-item" data-cart-key="${item.key}">
          <div class="cart-item-top">
            <div>
              <div class="cart-item-title">${item.name}</div>
              <div class="cart-item-finish">Отделка: ${item.finish}</div>
            </div>
            <button type="button" class="cart-remove-btn" data-action="remove" data-key="${item.key}">Удалить</button>
          </div>
          <div class="cart-item-bottom">
            <div class="qty-control">
              <button type="button" class="qty-btn" data-action="dec" data-key="${item.key}" aria-label="Уменьшить количество">−</button>
              <span class="qty-val">${item.qty}</span>
              <button type="button" class="qty-btn" data-action="inc" data-key="${item.key}" aria-label="Увеличить количество">+</button>
            </div>
            <span class="cart-item-price">${formatPrice(item.price * item.qty)}</span>
          </div>
        </div>`
      )
      .join('');
  }

  if (cartToggle) cartToggle.addEventListener('click', openCartDrawer);
  if (cartClose) cartClose.addEventListener('click', closeCartDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeCartDrawer);

  if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const key = btn.dataset.key;
      const action = btn.dataset.action;
      const idx = state.cart.findIndex((i) => i.key === key);
      if (idx === -1) return;

      if (action === 'inc') state.cart[idx].qty += 1;
      else if (action === 'dec') {
        state.cart[idx].qty -= 1;
        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
      } else if (action === 'remove') {
        state.cart.splice(idx, 1);
      }
      renderCart();
    });
  }

  renderCart();

  /* =========================================================
     ОБРАБОТКА ПОКУПКИ -> СПИННЕР ~400 МС -> ERR_PAYMENT_OFFLINE
  ========================================================= */
  const paymentSpinner = document.getElementById('payment-spinner');
  const paymentModal = document.getElementById('payment-error-modal');
  const paymentBackdrop = document.getElementById('payment-modal-backdrop');
  const modalOrderItem = document.getElementById('modal-order-item');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalCloseX = document.getElementById('modal-close-x');
  const modalRetryBtn = document.getElementById('modal-retry-btn');
  const modalReserveBtn = document.getElementById('modal-reserve-btn');
  const roomBuyBtn = document.getElementById('room-buy-btn');

  let paymentBusy = false;

  function openPaymentErrorModal() {
    if (!paymentModal || !paymentBackdrop) return;
    if (modalOrderItem) modalOrderItem.textContent = state.lastOrderLabel;
    paymentBackdrop.hidden = false;
    paymentModal.hidden = false;
    modalReserveBtn?.focus();
  }

  function closePaymentErrorModal() {
    if (!paymentModal || !paymentBackdrop) return;
    paymentBackdrop.hidden = true;
    paymentModal.hidden = true;
  }

  function triggerPaymentAttempt(orderLabel, sourceBtn) {
    if (paymentBusy) return;
    paymentBusy = true;
    state.lastOrderLabel = orderLabel;

    if (sourceBtn) sourceBtn.classList.add('is-loading');
    if (paymentSpinner) paymentSpinner.hidden = false;

    setTimeout(() => {
      paymentBusy = false;
      if (sourceBtn) sourceBtn.classList.remove('is-loading');
      if (paymentSpinner) paymentSpinner.hidden = true;
      openPaymentErrorModal();
    }, 400);
  }

  if (roomBuyBtn) {
    roomBuyBtn.addEventListener('click', () => {
      const label = `Комплект ${state.room.modelName} (${state.room.area} м²) — ${formatPrice(state.room.price)}`;
      triggerPaymentAttempt(label, roomBuyBtn);
    });
  }

  if (cartPayBtn) {
    cartPayBtn.addEventListener('click', () => {
      if (state.cart.length === 0) return;
      const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
      const summary = state.cart.map((i) => `${i.name} ×${i.qty}`).join(', ');
      triggerPaymentAttempt(`${summary} (${formatPrice(total)})`, cartPayBtn);
    });
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closePaymentErrorModal);
  if (modalCloseX) modalCloseX.addEventListener('click', closePaymentErrorModal);
  if (paymentBackdrop) paymentBackdrop.addEventListener('click', closePaymentErrorModal);

  if (modalRetryBtn) {
    modalRetryBtn.addEventListener('click', () => {
      closePaymentErrorModal();
      triggerPaymentAttempt(state.lastOrderLabel, null);
    });
  }

  if (modalReserveBtn) {
    modalReserveBtn.addEventListener('click', () => {
      closePaymentErrorModal();
      closeCartDrawer();
      if (bookingSystemInput) {
        bookingSystemInput.value = `Бронь без оплаты: ${state.lastOrderLabel}`;
      }
      const confirmedBox = document.getElementById('booking-confirmed');
      const bookingForm = document.getElementById('booking-form');
      if (confirmedBox && bookingForm) {
        confirmedBox.hidden = true;
        bookingForm.hidden = false;
      }
      document.getElementById('showroom')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => bookingNameInput?.focus({ preventScroll: true }), 450);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (paymentModal && !paymentModal.hidden) closePaymentErrorModal();
      else if (cartDrawer && !cartDrawer.hidden) closeCartDrawer();
    }
  });

  /* =========================================================
     ЗАПИСЬ В ШОУРУМ
  ========================================================= */
  const bookingDateInput = document.getElementById('booking-date');
  const vinylButtons = document.querySelectorAll('#vinyl-options .vinyl-chip');
  const timeButtons = document.querySelectorAll('#time-slots .time-slot');
  const bookingForm = document.getElementById('booking-form');
  const bookingError = document.getElementById('booking-error');
  const bookingConfirmed = document.getElementById('booking-confirmed');
  const confirmedCode = document.getElementById('confirmed-code');
  const confirmedSummary = document.getElementById('confirmed-summary');
  const newBookingBtn = document.getElementById('new-booking-btn');

  if (bookingDateInput) {
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 86400000);
    const toIso = (d) => d.toISOString().split('T')[0];
    bookingDateInput.min = toIso(today);
    bookingDateInput.value = toIso(tomorrow);
  }

  vinylButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.booking.vinyl = btn.dataset.vinyl || state.booking.vinyl;
      vinylButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.booking.time = btn.dataset.time || state.booking.time;
      timeButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = (bookingNameInput?.value || '').trim();
      const phoneVal = (document.getElementById('booking-phone')?.value || '').trim();
      const dateVal = bookingDateInput?.value || '';
      const systemVal = (bookingSystemInput?.value || 'SONORA S3').trim();
      const digitsCount = phoneVal.replace(/\D/g, '').length;

      if (nameVal.length < 2 || digitsCount < 7 || !dateVal) {
        if (bookingError) bookingError.hidden = false;
        return;
      }

      if (bookingError) bookingError.hidden = true;
      const code = `SNR-${Math.floor(100 + Math.random() * 899)}`;
      if (confirmedCode) confirmedCode.textContent = `SESSION #${code}`;
      if (confirmedSummary) {
        confirmedSummary.textContent =
          `${nameVal}, ждём вас ${dateVal} в ${state.booking.time}. ` +
          `Подготовим: ${systemVal}. Стартовая пластинка: ${state.booking.vinyl}.`;
      }

      bookingForm.hidden = true;
      if (bookingConfirmed) bookingConfirmed.hidden = false;
    });
  }

  if (newBookingBtn && bookingForm && bookingConfirmed) {
    newBookingBtn.addEventListener('click', () => {
      bookingConfirmed.hidden = true;
      bookingForm.hidden = false;
    });
  }
})();
