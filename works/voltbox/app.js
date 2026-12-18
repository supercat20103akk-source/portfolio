(() => {
  'use strict';

  const formatPrice = (num) => `${Math.round(num).toLocaleString('ru-RU')} ₽`;

  /* ==========================================================================
     1. Mobile Navigation Drawer
     ========================================================================== */
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const setMobileMenu = (open) => {
    if (!burgerBtn || !mobileDrawer) return;
    burgerBtn.classList.toggle('is-open', open);
    burgerBtn.setAttribute('aria-expanded', String(open));
    mobileDrawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener('click', () => {
      const isOpen = burgerBtn.classList.contains('is-open');
      setMobileMenu(!isOpen);
    });

    mobileDrawer.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => setMobileMenu(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1160 && !mobileDrawer.hidden) {
        setMobileMenu(false);
      }
    });
  }

  /* ==========================================================================
     2. 2D Canvas High-Voltage Battery Balancing Simulator (#battery-sim)
     ========================================================================== */
  const canvas = document.getElementById('battery-sim');
  const balanceBtn = document.getElementById('balanceBtn');
  const resetSimBtn = document.getElementById('resetSimBtn');
  const simStateBadge = document.getElementById('simStateBadge');
  const simPackVoltageEl = document.getElementById('simPackVoltage');
  const simDeltaEl = document.getElementById('simDelta');
  const simSohEl = document.getElementById('simSoh');
  const simTempEl = document.getElementById('simTemp');

  const TARGET_CELL_V = 3.84;
  const CELL_COUNT = 24;
  let cells = [];
  let targetCells = [];
  let simPhase = 'imbalanced'; // 'imbalanced' | 'balancing' | 'balanced'
  let balanceStartTime = 0;
  let startSnapshot = [];
  let waveOffset = 0;
  let simRafId = null;

  const generateImbalancedCells = () => {
    const offsets = [
      -0.11, 0.04, -0.02, 0.09, -0.08, 0.01,
      0.10, -0.05, 0.02, -0.12, 0.06, -0.01,
      0.08, -0.09, 0.03, -0.04, 0.11, -0.07,
      0.01, 0.07, -0.10, 0.02, -0.03, 0.05
    ];
    return offsets.map((diff, idx) => {
      const jitter = ((idx % 3) - 1) * 0.004;
      return Number((TARGET_CELL_V + diff + jitter).toFixed(3));
    });
  };

  const generateBalancedTargets = () => {
    return Array.from({ length: CELL_COUNT }, (_, idx) => {
      // Final balanced delta strictly < 4 mV (within 3.839 V .. 3.841 V)
      const micro = ((idx % 3) - 1) * 0.001;
      return Number((TARGET_CELL_V + micro).toFixed(3));
    });
  };

  const computeTelemetry = () => {
    let minV = Infinity;
    let maxV = -Infinity;
    let sumV = 0;
    for (let i = 0; i < cells.length; i += 1) {
      const v = cells[i];
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
      sumV += v;
    }
    const avgV = sumV / cells.length;
    const deltaMv = Math.round((maxV - minV) * 1000);
    // 208S equivalent 800V class HV pack scaling
    const packV = (avgV * 208).toFixed(1);
    const soh = simPhase === 'balanced' ? '96.2%' : simPhase === 'balancing' ? '94.8%' : '93.4%';
    const temp = simPhase === 'balancing' ? '34.2 °C' : simPhase === 'balanced' ? '29.6 °C' : '31.8 °C';
    return { deltaMv, packV, soh, temp };
  };

  const updateSimDOM = () => {
    const { deltaMv, packV, soh, temp } = computeTelemetry();
    if (simPackVoltageEl) simPackVoltageEl.textContent = `${packV} V`;
    if (simDeltaEl) {
      simDeltaEl.textContent = `${deltaMv} mV`;
      simDeltaEl.classList.toggle('metric-warn', deltaMv >= 15);
      simDeltaEl.classList.toggle('metric-ok', deltaMv < 15);
    }
    if (simSohEl) simSohEl.textContent = soh;
    if (simTempEl) simTempEl.textContent = temp;

    if (simStateBadge) {
      simStateBadge.className = 'sim-badge';
      if (simPhase === 'imbalanced') {
        simStateBadge.classList.add('sim-badge-warn');
        simStateBadge.textContent = 'РАЗБАЛАНС';
      } else if (simPhase === 'balancing') {
        simStateBadge.classList.add('sim-badge-active');
        simStateBadge.textContent = 'БАЛАНСИРОВКА...';
      } else {
        simStateBadge.classList.add('sim-badge-ok');
        simStateBadge.textContent = 'НОРМА < 4 mV';
      }
    }

    if (balanceBtn) {
      if (simPhase === 'balancing') {
        balanceBtn.disabled = true;
        balanceBtn.textContent = 'Идёт балансировка...';
      } else if (simPhase === 'balanced') {
        balanceBtn.disabled = true;
        balanceBtn.textContent = 'Батарея сбалансирована';
      } else {
        balanceBtn.disabled = false;
        balanceBtn.textContent = 'Запустить балансировку';
      }
    }
  };

  const drawBatteryCanvas = () => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, Math.round(rect.width));
    const height = Math.max(240, Math.round(rect.height));

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#0D0F11';
    ctx.fillRect(0, 0, width, height);

    // Subtle schematic grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
      ctx.stroke();
    }

    // Top section: 800V Bus Waveform / Stability Trace
    const topPad = 14;
    const graphH = Math.round(height * 0.28);
    const graphLeft = 14;
    const graphW = width - 28;

    ctx.strokeStyle = '#252A30';
    ctx.strokeRect(graphLeft + 0.5, topPad + 0.5, graphW - 1, graphH);

    // Target 800V center line
    const midY = topPad + graphH * 0.52;
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(200, 255, 0, 0.35)';
    ctx.beginPath();
    ctx.moveTo(graphLeft, midY);
    ctx.lineTo(graphLeft + graphW, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Waveform amplitude depends on current cell delta
    const { deltaMv } = computeTelemetry();
    const ampFactor = Math.min(1, deltaMv / 160);
    const waveColor = deltaMv < 15 ? '#C8FF00' : '#FF4D00';

    ctx.strokeStyle = waveColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    const steps = 64;
    for (let i = 0; i <= steps; i += 1) {
      const px = graphLeft + (i / steps) * graphW;
      const cellIdx = Math.min(CELL_COUNT - 1, Math.floor((i / steps) * CELL_COUNT));
      const cellOffset = (cells[cellIdx] - TARGET_CELL_V) * 90;
      const ripple = Math.sin(i * 0.45 + waveOffset) * (2.5 + ampFactor * 7);
      const py = Math.max(topPad + 8, Math.min(topPad + graphH - 8, midY - cellOffset * ampFactor + ripple * (0.25 + ampFactor)));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Graph labels
    ctx.fillStyle = '#9DA4AD';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('800V BUS TRACE', graphLeft + 8, topPad + 14);
    ctx.fillStyle = waveColor;
    ctx.textAlign = 'right';
    ctx.fillText(`TARGET ${TARGET_CELL_V.toFixed(2)} V/CELL`, graphLeft + graphW - 8, topPad + 14);
    ctx.textAlign = 'left';

    // Bottom section: 24 HV cells bar chart
    const barsTop = topPad + graphH + 22;
    const barsBottom = height - 26;
    const barsH = barsBottom - barsTop;

    // Reference 3.84V line across all 24 cells
    const vMin = 3.66;
    const vMax = 4.02;
    const normTarget = (TARGET_CELL_V - vMin) / (vMax - vMin);
    const targetLineY = barsBottom - normTarget * barsH;

    ctx.strokeStyle = 'rgba(200, 255, 0, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(graphLeft, targetLineY);
    ctx.lineTo(graphLeft + graphW, targetLineY);
    ctx.stroke();
    ctx.setLineDash([]);

    const gap = width < 480 ? 3 : 5;
    const barW = (graphW - gap * (CELL_COUNT - 1)) / CELL_COUNT;

    for (let i = 0; i < CELL_COUNT; i += 1) {
      const v = cells[i];
      const dev = Math.abs(v - TARGET_CELL_V);
      const isOk = dev <= 0.015;
      const ratio = Math.max(0.06, Math.min(1, (v - vMin) / (vMax - vMin)));
      const bH = ratio * barsH;
      const bx = graphLeft + i * (barW + gap);
      const by = barsBottom - bH;

      // Slot track
      ctx.fillStyle = '#171A1E';
      ctx.fillRect(bx, barsTop, barW, barsH);

      // Cell bar
      ctx.fillStyle = isOk ? '#C8FF00' : '#FF4D00';
      ctx.fillRect(bx, by, barW, bH);

      // Active balancing shimmer indicator
      if (simPhase === 'balancing' && !isOk) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(bx, by, barW, 2);
      }

      // Cell index label
      if (width >= 440 || i % 2 === 0) {
        ctx.fillStyle = '#808790';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        const label = String(i + 1).padStart(2, '0');
        ctx.fillText(label, bx + barW / 2, height - 9);
      }
    }

    ctx.textAlign = 'left';
    ctx.restore();
  };

  const simLoop = (now) => {
    waveOffset += 0.055;

    if (simPhase === 'balancing') {
      const duration = 2400;
      const elapsed = now - balanceStartTime;
      const rawT = Math.min(1, elapsed / duration);
      // Smooth easeOutCubic
      const eased = 1 - Math.pow(1 - rawT, 3);

      for (let i = 0; i < CELL_COUNT; i += 1) {
        cells[i] = startSnapshot[i] + (targetCells[i] - startSnapshot[i]) * eased;
      }

      if (rawT >= 1) {
        cells = [...targetCells];
        simPhase = 'balanced';
      }
      updateSimDOM();
    }

    drawBatteryCanvas();
    simRafId = window.requestAnimationFrame(simLoop);
  };

  const initSimulator = () => {
    cells = generateImbalancedCells();
    targetCells = generateBalancedTargets();
    simPhase = 'imbalanced';
    updateSimDOM();
    drawBatteryCanvas();

    if (simRafId) window.cancelAnimationFrame(simRafId);
    simRafId = window.requestAnimationFrame(simLoop);
  };

  if (balanceBtn) {
    balanceBtn.addEventListener('click', () => {
      if (simPhase !== 'imbalanced') return;
      startSnapshot = [...cells];
      targetCells = generateBalancedTargets();
      simPhase = 'balancing';
      balanceStartTime = performance.now();
      updateSimDOM();
    });
  }

  if (resetSimBtn) {
    resetSimBtn.addEventListener('click', () => {
      cells = generateImbalancedCells();
      targetCells = generateBalancedTargets();
      simPhase = 'imbalanced';
      updateSimDOM();
    });
  }

  if (canvas) {
    initSimulator();
    window.addEventListener('resize', drawBatteryCanvas);
  }

  /* ==========================================================================
     3. Interactive Maintenance Calculator (#calculator)
     ========================================================================== */
  const BRAND_CONFIG = {
    zeekr: {
      name: 'Zeekr',
      basePrice: 12900,
      baseHours: 2.0,
      models: '001 / 009 / X / 007'
    },
    liauto: {
      name: 'Li Auto',
      basePrice: 14500,
      baseHours: 2.5,
      models: 'L6 / L7 / L8 / L9'
    },
    tesla: {
      name: 'Tesla',
      basePrice: 11800,
      baseHours: 1.8,
      models: 'Model 3 / Y / S / X'
    },
    voyah: {
      name: 'Voyah',
      basePrice: 13200,
      baseHours: 2.2,
      models: 'Free / Dream / Passion'
    },
    byd: {
      name: 'BYD',
      basePrice: 10900,
      baseHours: 1.8,
      models: 'Han / Tang / Song / Seal'
    }
  };

  const getMileagePackage = (brandKey, mileage) => {
    const isHybrid = brandKey === 'liauto' || brandKey === 'voyah';
    if (mileage <= 20000) {
      return {
        title: `ТО-${mileage / 1000}: Входной HV-контроль и фильтрация`,
        extraPrice: 0,
        extraHours: 0,
        items: [
          'Компьютерная диагностика BMS и чтение SOH батареи',
          'Замена салонного фильтра и инспекция тормозных механизмов',
          isHybrid ? 'Замена масла и масляного фильтра ДВС-генератора' : 'Проверка изоляции HV-контура и термоменеджмента'
        ]
      };
    }
    if (mileage <= 50000) {
      return {
        title: `ТО-${mileage / 1000}: Редукторы и охлаждение HV`,
        extraPrice: 9500,
        extraHours: 1.2,
        items: [
          'Замена масла переднего и заднего редукторов с чисткой магнитов',
          'Проверка плотности антифриза батареи и инвертора',
          isHybrid ? 'Обслуживание ДВС-генератора и диагностика топливной рампы' : 'Балансировочный тест ячеек HV-батареи под нагрузкой'
        ]
      };
    }
    if (mileage <= 90000) {
      return {
        title: `ТО-${mileage / 1000}: Большое ТО трансмиссии и контуров`,
        extraPrice: 16400,
        extraHours: 2.0,
        items: [
          'Полная аппаратная замена антифриза контура HV-батареи',
          'Замена масла в редукторах и тормозной жидкости DOT 4 LV',
          'Диагностика пневмобаллонов, рычагов и подшипников электромоторов'
        ]
      };
    }
    return {
      title: `ТО-${mileage / 1000}: Капитальный инспекционный регламент`,
      extraPrice: 23800,
      extraHours: 2.8,
      items: [
        'Расширенная дефектовка HV-батареи, контакторов и пирoпатрона',
        'Замена всех технических жидкостей (редукторы, антифриз, тормозная)',
        isHybrid ? 'Свечи, ремни, промывка теплообменника ДВС-генератора' : 'Профилактика сальников приводов и чистка радиаторов'
      ]
    };
  };

  let currentBrand = 'zeekr';
  let currentMileage = 40000;

  const brandTabs = document.querySelectorAll('.brand-tab');
  const mileageRange = document.getElementById('mileageRange');
  const mileageValueEl = document.getElementById('mileageValue');
  const addonCheckboxes = document.querySelectorAll('.addon-checkbox');
  const calcBrandTag = document.getElementById('calcBrandTag');
  const calcRegTitle = document.getElementById('calcRegTitle');
  const calcRegItems = document.getElementById('calcRegItems');
  const calcSelectedAddonsWrap = document.getElementById('calcSelectedAddonsWrap');
  const calcSelectedAddons = document.getElementById('calcSelectedAddons');
  const calcTotalHours = document.getElementById('calcTotalHours');
  const calcTotalPrice = document.getElementById('calcTotalPrice');
  const calcBookBtn = document.getElementById('calcBookBtn');

  const getCalculatorSummary = () => {
    const brand = BRAND_CONFIG[currentBrand] || BRAND_CONFIG.zeekr;
    const pkg = getMileagePackage(currentBrand, currentMileage);
    let totalPrice = brand.basePrice + pkg.extraPrice;
    let totalHours = brand.baseHours + pkg.extraHours;
    const addons = [];

    addonCheckboxes.forEach((cb) => {
      if (cb.checked) {
        const price = Number(cb.dataset.price || 0);
        const hours = Number(cb.dataset.hours || 0);
        totalPrice += price;
        totalHours += hours;
        addons.push({ name: cb.dataset.name, price });
      }
    });

    return { brand, pkg, totalPrice, totalHours, addons };
  };

  const renderCalculator = () => {
    const { brand, pkg, totalPrice, totalHours, addons } = getCalculatorSummary();

    if (mileageValueEl) {
      mileageValueEl.textContent = `${currentMileage.toLocaleString('ru-RU')} км`;
    }
    if (calcBrandTag) {
      calcBrandTag.textContent = `${brand.name.toUpperCase()} (${brand.models})`;
    }
    if (calcRegTitle) {
      calcRegTitle.textContent = pkg.title;
    }
    if (calcRegItems) {
      calcRegItems.innerHTML = pkg.items.map((item) => `<li>${item}</li>`).join('');
    }
    if (calcSelectedAddonsWrap && calcSelectedAddons) {
      if (addons.length > 0) {
        calcSelectedAddonsWrap.hidden = false;
        calcSelectedAddons.innerHTML = addons
          .map((a) => `<li>${a.name} — ${formatPrice(a.price)}</li>`)
          .join('');
      } else {
        calcSelectedAddonsWrap.hidden = true;
        calcSelectedAddons.innerHTML = '';
      }
    }
    if (calcTotalHours) {
      calcTotalHours.textContent = `${totalHours.toFixed(1)} ч`;
    }
    if (calcTotalPrice) {
      calcTotalPrice.textContent = formatPrice(totalPrice);
    }
  };

  brandTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      brandTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      currentBrand = tab.dataset.brand || 'zeekr';
      renderCalculator();
    });
  });

  if (mileageRange) {
    mileageRange.addEventListener('input', () => {
      currentMileage = Number(mileageRange.value);
      renderCalculator();
    });
  }

  addonCheckboxes.forEach((cb) => {
    cb.addEventListener('change', renderCalculator);
  });

  renderCalculator();

  /* ==========================================================================
     4. Live Bay Schedule (#bays)
     ========================================================================== */
  const BAYS_DATA = [
    {
      id: 'bay-1',
      code: 'ПОСТ 01',
      name: 'HV-батарея',
      spec: '800V / 400V, балансировка ячеек, тест изоляции, SOH',
      status: 'АКТИВЕН',
      slots: [
        { time: '10:30', busy: true },
        { time: '13:00', busy: false },
        { time: '15:30', busy: false },
        { time: '18:00', busy: true }
      ]
    },
    {
      id: 'bay-2',
      code: 'ПОСТ 02',
      name: 'Ходовая / Пневма',
      spec: 'Пневмостойки, компрессоры, 3D сход-развал',
      status: 'АКТИВЕН',
      slots: [
        { time: '10:00', busy: false },
        { time: '12:30', busy: true },
        { time: '15:00', busy: false },
        { time: '17:30', busy: false }
      ]
    },
    {
      id: 'bay-3',
      code: 'ПОСТ 03',
      name: 'Софт / SIM',
      spec: 'Русификация мультимедиа, впайка SIM, телематика T-Box',
      status: 'АКТИВЕН',
      slots: [
        { time: '11:00', busy: false },
        { time: '14:00', busy: false },
        { time: '16:30', busy: true },
        { time: '19:00', busy: false }
      ]
    },
    {
      id: 'bay-4',
      code: 'ПОСТ 04',
      name: 'Тормоза / ТО',
      spec: 'Редукторы, термоменеджмент, антифриз, тормозные узлы',
      status: 'АКТИВЕН',
      slots: [
        { time: '09:30', busy: true },
        { time: '12:00', busy: false },
        { time: '14:30', busy: true },
        { time: '17:00', busy: false }
      ]
    }
  ];

  const baysGrid = document.getElementById('baysGrid');
  let selectedBaySlot = null;

  const renderBays = () => {
    if (!baysGrid) return;
    baysGrid.innerHTML = BAYS_DATA.map((bay) => {
      const slotsHtml = bay.slots.map((slot) => {
        const isSelected = selectedBaySlot && selectedBaySlot.bayId === bay.id && selectedBaySlot.time === slot.time;
        const classes = ['slot-btn'];
        if (slot.busy) classes.push('is-busy');
        if (isSelected) classes.push('is-selected');

        return `
          <button
            type="button"
            class="${classes.join(' ')}"
            ${slot.busy ? 'disabled aria-disabled="true"' : ''}
            data-bay-id="${bay.id}"
            data-bay-name="${bay.code} · ${bay.name}"
            data-slot-time="${slot.time}">
            ${slot.time}
          </button>
        `;
      }).join('');

      return `
        <article class="bay-card">
          <div>
            <div class="bay-top">
              <span class="bay-num">${bay.code}</span>
              <span class="bay-status-tag">${bay.status}</span>
            </div>
            <h3 class="bay-title">${bay.name}</h3>
            <p class="bay-spec">${bay.spec}</p>
          </div>
          <div class="slot-grid" role="group" aria-label="Слоты времени: ${bay.name}">
            ${slotsHtml}
          </div>
        </article>
      `;
    }).join('');

    baysGrid.querySelectorAll('.slot-btn:not(.is-busy)').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bayId = btn.dataset.bayId;
        const bayName = btn.dataset.bayName;
        const time = btn.dataset.slotTime;
        selectedBaySlot = { bayId, bayName, time };
        renderBays();

        openBookingModal({
          kicker: 'BOOKING // LIVE-BAY-SLOT',
          title: 'Бронирование поста на сегодня',
          slot: `Сегодня, ${time} (${bayName})`,
          context: `Выбран свободный слот: ${bayName} на ${time}`
        });
      });
    });
  };

  renderBays();

  /* ==========================================================================
     5. Shop Products, Cart Drawer & Payment Error Flow (ACQ-503)
     ========================================================================== */
  const PRODUCTS = [
    {
      id: 'wallbox-7kw',
      sku: 'VB-CHG-7KW',
      name: 'Домашняя зарядная станция 7 кВт GB/T',
      desc: 'Однофазная станция 32А с защитой УЗО тип B, кабелем 5 м и управлением по Wi-Fi / RFID.',
      price: 38900,
      stock: 'В НАЛИЧИИ · 6 ШТ',
      svg: `
        <svg width="116" height="116" viewBox="0 0 116 116" fill="none" aria-hidden="true">
          <rect x="24" y="14" width="50" height="76" fill="#FFFFFF" stroke="#111315" stroke-width="2"/>
          <rect x="33" y="24" width="32" height="24" fill="#111315"/>
          <path d="M51 28L44 37H50L48 45L56 35H50L51 28Z" fill="#C8FF00"/>
          <rect x="33" y="56" width="32" height="6" fill="#F2F3F0" stroke="#111315" stroke-width="1.2"/>
          <path d="M74 68H90V96H62V90" stroke="#111315" stroke-width="2"/>
          <rect x="83" y="88" width="14" height="14" fill="#FF4D00" stroke="#111315" stroke-width="1.5"/>
        </svg>
      `
    },
    {
      id: 'ccs2-gbt-dc',
      sku: 'VB-ADP-250',
      name: 'Адаптер CCS2 → GB/T DC',
      desc: 'Силовой переходник до 250 кВт / 1000V DC с активной прошивкой протокола для быстрых ЭЗС.',
      price: 54000,
      stock: 'В НАЛИЧИИ · 4 ШТ',
      svg: `
        <svg width="116" height="116" viewBox="0 0 116 116" fill="none" aria-hidden="true">
          <rect x="14" y="40" width="34" height="36" fill="#111315"/>
          <circle cx="25" cy="52" r="3" fill="#C8FF00"/>
          <circle cx="37" cy="52" r="3" fill="#C8FF00"/>
          <circle cx="31" cy="64" r="4" fill="#FF4D00"/>
          <rect x="48" y="47" width="20" height="22" fill="#FFFFFF" stroke="#111315" stroke-width="2"/>
          <rect x="68" y="36" width="34" height="44" fill="#FFFFFF" stroke="#111315" stroke-width="2"/>
          <circle cx="80" cy="50" r="4" fill="#111315"/>
          <circle cx="90" cy="50" r="4" fill="#111315"/>
          <circle cx="85" cy="66" r="3" fill="#4D6600"/>
        </svg>
      `
    },
    {
      id: 'li-filters',
      sku: 'VB-FLT-LIA',
      name: 'Комплект фильтров Li Auto',
      desc: 'Набор для ТО Li L6/L7/L8/L9: масляный фильтр ДВС, воздушный и салонный угольный HEPA.',
      price: 8400,
      stock: 'В НАЛИЧИИ · 14 ШТ',
      svg: `
        <svg width="116" height="116" viewBox="0 0 116 116" fill="none" aria-hidden="true">
          <rect x="18" y="30" width="44" height="58" fill="#FFFFFF" stroke="#111315" stroke-width="2"/>
          <path d="M26 30V88M34 30V88M42 30V88M50 30V88" stroke="#111315" stroke-width="1.2"/>
          <rect x="70" y="42" width="28" height="46" fill="#111315"/>
          <rect x="74" y="34" width="20" height="8" fill="#C8FF00" stroke="#111315" stroke-width="1.5"/>
          <line x1="76" y1="62" x2="92" y2="62" stroke="#C8FF00" stroke-width="2"/>
        </svg>
      `
    },
    {
      id: 'zeekr-oil',
      sku: 'VB-OIL-ZKR',
      name: 'Масло редуктора Zeekr',
      desc: 'Синтетическая трансмиссионная жидкость (2 л) с диэлектрическими присадками для 001 / 009 / X.',
      price: 6800,
      stock: 'В НАЛИЧИИ · 19 ШТ',
      svg: `
        <svg width="116" height="116" viewBox="0 0 116 116" fill="none" aria-hidden="true">
          <path d="M36 34L44 20H72L80 34V94H36V34Z" fill="#FFFFFF" stroke="#111315" stroke-width="2"/>
          <rect x="48" y="12" width="20" height="8" fill="#FF4D00" stroke="#111315" stroke-width="1.5"/>
          <rect x="43" y="46" width="30" height="32" fill="#111315"/>
          <path d="M58 52C58 52 51 61 51 66C51 69.8 54.1 73 58 73C61.9 73 65 69.8 65 66C65 61 58 52 58 52Z" fill="#C8FF00"/>
        </svg>
      `
    }
  ];

  const shopGrid = document.getElementById('shopGrid');
  const openCartBtn = document.getElementById('openCartBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartBackdrop = document.getElementById('cartBackdrop');
  const cartCountBadge = document.getElementById('cartCountBadge');
  const cartItemsContainer = document.getElementById('cartItemsContainer');
  const cartTotalValue = document.getElementById('cartTotalValue');
  const checkoutPayBtn = document.getElementById('checkoutPayBtn');
  const cartReserveBtn = document.getElementById('cartReserveBtn');

  let cart = []; // [{ id, qty }]
  let lastPaymentPayload = null; // Stores product or cart context for ACQ-503 modal

  const getProductById = (id) => PRODUCTS.find((p) => p.id === id);

  const openCartDrawer = () => {
    if (!cartDrawer || !cartBackdrop) return;
    cartBackdrop.hidden = false;
    cartDrawer.classList.add('is-open');
    cartDrawer.setAttribute('aria-hidden', 'false');
  };

  const closeCartDrawer = () => {
    if (!cartDrawer || !cartBackdrop) return;
    cartDrawer.classList.remove('is-open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    cartBackdrop.hidden = true;
  };

  const addToCart = (productId) => {
    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: productId, qty: 1 });
    }
    renderCart();
  };

  const updateCartQty = (productId, delta) => {
    const existing = cart.find((item) => item.id === productId);
    if (!existing) return;
    existing.qty += delta;
    if (existing.qty <= 0) {
      cart = cart.filter((item) => item.id !== productId);
    }
    renderCart();
  };

  const removeFromCart = (productId) => {
    cart = cart.filter((item) => item.id !== productId);
    renderCart();
  };

  const getCartSummary = () => {
    let totalCount = 0;
    let totalSum = 0;
    const lines = [];

    cart.forEach((entry) => {
      const product = getProductById(entry.id);
      if (!product) return;
      totalCount += entry.qty;
      totalSum += product.price * entry.qty;
      lines.push(`${product.name} × ${entry.qty} (${formatPrice(product.price * entry.qty)})`);
    });

    return { totalCount, totalSum, lines };
  };

  const renderCart = () => {
    const { totalCount, totalSum } = getCartSummary();
    if (cartCountBadge) cartCountBadge.textContent = String(totalCount);
    if (cartTotalValue) cartTotalValue.textContent = formatPrice(totalSum);
    if (checkoutPayBtn) checkoutPayBtn.disabled = totalCount === 0;
    if (cartReserveBtn) cartReserveBtn.disabled = totalCount === 0;

    if (!cartItemsContainer) return;
    if (totalCount === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <strong>Корзина пуста</strong>
          <p>Добавьте зарядную станцию, адаптер или расходники из каталога.</p>
        </div>
      `;
      return;
    }

    cartItemsContainer.innerHTML = cart.map((entry) => {
      const product = getProductById(entry.id);
      if (!product) return '';
      return `
        <div class="cart-item">
          <div class="cart-item-top">
            <span class="cart-item-name">${product.name}</span>
            <button type="button" class="cart-remove-btn" data-remove-id="${product.id}">УДАЛИТЬ</button>
          </div>
          <div class="cart-item-bottom">
            <div class="qty-control">
              <button type="button" class="qty-btn" data-qty-delta="-1" data-qty-id="${product.id}" aria-label="Уменьшить количество">−</button>
              <span class="qty-val tabular">${entry.qty}</span>
              <button type="button" class="qty-btn" data-qty-delta="1" data-qty-id="${product.id}" aria-label="Увеличить количество">+</button>
            </div>
            <span class="cart-item-sum tabular">${formatPrice(product.price * entry.qty)}</span>
          </div>
        </div>
      `;
    }).join('');

    cartItemsContainer.querySelectorAll('.qty-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateCartQty(btn.dataset.qtyId, Number(btn.dataset.qtyDelta));
      });
    });

    cartItemsContainer.querySelectorAll('.cart-remove-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        removeFromCart(btn.dataset.removeId);
      });
    });
  };

  /* Payment Error Modal Logic (~400ms spinner -> ACQ-503) */
  const paymentErrorModal = document.getElementById('paymentErrorModal');
  const paymentTargetSummary = document.getElementById('paymentTargetSummary');
  const retryPayBtn = document.getElementById('retryPayBtn');
  const reserveWithoutPayBtn = document.getElementById('reserveWithoutPayBtn');

  const openPaymentErrorModal = (payload) => {
    lastPaymentPayload = payload;
    if (paymentTargetSummary) {
      paymentTargetSummary.textContent = payload.summaryText;
    }
    if (paymentErrorModal) {
      paymentErrorModal.hidden = false;
    }
  };

  const triggerSimulatedPayment = (triggerBtn, payload) => {
    if (!triggerBtn) return;
    triggerBtn.classList.add('is-loading');
    triggerBtn.disabled = true;

    window.setTimeout(() => {
      triggerBtn.classList.remove('is-loading');
      triggerBtn.disabled = false;
      openPaymentErrorModal(payload);
    }, 420);
  };

  const renderShop = () => {
    if (!shopGrid) return;
    shopGrid.innerHTML = PRODUCTS.map((product) => `
      <article class="product-card">
        <div class="product-visual">
          <span class="product-sku tabular">${product.sku}</span>
          <span class="product-stock tabular">${product.stock}</span>
          ${product.svg}
        </div>
        <div class="product-body">
          <h3 class="product-title">${product.name}</h3>
          <p class="product-desc">${product.desc}</p>
          <div class="product-price-row">
            <span class="product-price tabular">${formatPrice(product.price)}</span>
          </div>
          <div class="product-actions">
            <button type="button" class="btn btn-outline btn-sm" data-add-cart="${product.id}">
              В корзину
            </button>
            <button type="button" class="btn btn-primary btn-sm" data-buy-now="${product.id}">
              Купить
            </button>
          </div>
        </div>
      </article>
    `).join('');

    shopGrid.querySelectorAll('[data-add-cart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.addCart;
        addToCart(id);
        const origText = btn.textContent;
        btn.textContent = 'В корзине ✓';
        window.setTimeout(() => {
          btn.textContent = origText;
        }, 1000);
        openCartDrawer();
      });
    });

    shopGrid.querySelectorAll('[data-buy-now]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const product = getProductById(btn.dataset.buyNow);
        if (!product) return;
        triggerSimulatedPayment(btn, {
          summaryText: `ТОВАР: ${product.name} // СУММА: ${formatPrice(product.price)}`,
          bookingContext: `Бронь товара со склада (без предоплаты): ${product.name} — ${formatPrice(product.price)}`,
          comment: `Прошу забронировать: ${product.name} (${formatPrice(product.price)}), оплата при получении.`
        });
      });
    });
  };

  renderShop();
  renderCart();

  if (openCartBtn) openCartBtn.addEventListener('click', openCartDrawer);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCartDrawer);
  if (cartBackdrop) cartBackdrop.addEventListener('click', closeCartDrawer);

  if (checkoutPayBtn) {
    checkoutPayBtn.addEventListener('click', () => {
      const { totalCount, totalSum, lines } = getCartSummary();
      if (totalCount === 0) return;
      triggerSimulatedPayment(checkoutPayBtn, {
        summaryText: `ЗАКАЗ (${totalCount} ПОЗ.): ${formatPrice(totalSum)}`,
        bookingContext: `Бронь заказа из корзины (${totalCount} поз.) на сумму ${formatPrice(totalSum)}`,
        comment: `Бронь заказа: ${lines.join('; ')}. Итого: ${formatPrice(totalSum)}.`
      });
    });
  }

  if (cartReserveBtn) {
    cartReserveBtn.addEventListener('click', () => {
      const { totalCount, totalSum, lines } = getCartSummary();
      if (totalCount === 0) return;
      closeCartDrawer();
      openBookingModal({
        kicker: 'ORDER // RESERVE-NO-PREPAY',
        title: 'Бронь товара без оплаты',
        slot: 'Самовывоз: ул. Рябиновая, 43А',
        context: `Корзина (${totalCount} поз.) на сумму ${formatPrice(totalSum)}`,
        comment: `Бронь заказа: ${lines.join('; ')}. Итого: ${formatPrice(totalSum)}.`
      });
    });
  }

  if (retryPayBtn) {
    retryPayBtn.addEventListener('click', () => {
      if (!lastPaymentPayload) return;
      triggerSimulatedPayment(retryPayBtn, lastPaymentPayload);
    });
  }

  if (reserveWithoutPayBtn) {
    reserveWithoutPayBtn.addEventListener('click', () => {
      if (paymentErrorModal) paymentErrorModal.hidden = true;
      closeCartDrawer();
      openBookingModal({
        kicker: 'ORDER // RESERVE-NO-PREPAY',
        title: 'Оформление брони без оплаты',
        slot: 'Самовывоз: ул. Рябиновая, 43А',
        context: lastPaymentPayload ? lastPaymentPayload.bookingContext : 'Бронь оборудования со склада VOLTBOX',
        comment: lastPaymentPayload ? lastPaymentPayload.comment : ''
      });
    });
  }

  /* ==========================================================================
     6. Booking Modal & Forms
     ========================================================================== */
  const bookingModal = document.getElementById('bookingModal');
  const bookingModalKicker = document.getElementById('bookingModalKicker');
  const bookingModalTitle = document.getElementById('bookingModalTitle');
  const bookingContextBox = document.getElementById('bookingContextBox');
  const bookingContextText = document.getElementById('bookingContextText');
  const bookingForm = document.getElementById('bookingForm');
  const bookingSuccess = document.getElementById('bookingSuccess');
  const bookingOrderCode = document.getElementById('bookingOrderCode');
  const bookingCarInput = document.getElementById('bookingCar');
  const bookingSlotInput = document.getElementById('bookingSlot');
  const bookingCommentInput = document.getElementById('bookingComment');

  function openBookingModal(opts = {}) {
    if (!bookingModal) return;
    if (bookingForm) bookingForm.hidden = false;
    if (bookingSuccess) bookingSuccess.hidden = true;

    if (bookingModalKicker) {
      bookingModalKicker.textContent = opts.kicker || 'BOOKING // SERVICE-SLOT';
    }
    if (bookingModalTitle) {
      bookingModalTitle.textContent = opts.title || 'Запись в техцентр VOLTBOX';
    }
    if (bookingContextBox && bookingContextText) {
      if (opts.context) {
        bookingContextBox.hidden = false;
        bookingContextText.textContent = opts.context;
      } else {
        bookingContextBox.hidden = true;
        bookingContextText.textContent = '';
      }
    }
    if (bookingCarInput) bookingCarInput.value = opts.car || '';
    if (bookingSlotInput) bookingSlotInput.value = opts.slot || '';
    if (bookingCommentInput) bookingCommentInput.value = opts.comment || '';

    bookingModal.hidden = false;
  }

  document.querySelectorAll('[data-open-booking]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openBookingModal({
        kicker: 'BOOKING // SERVICE-SLOT',
        title: 'Запись в техцентр VOLTBOX'
      });
    });
  });

  if (calcBookBtn) {
    calcBookBtn.addEventListener('click', () => {
      const { brand, pkg, totalPrice, totalHours, addons } = getCalculatorSummary();
      const addonsText = addons.length > 0
        ? `; доп. работы: ${addons.map((a) => a.name).join(', ')}`
        : '';

      openBookingModal({
        kicker: 'BOOKING // CALC-SPECIFICATION',
        title: 'Запись на расчётное ТО',
        car: `${brand.name} (${currentMileage.toLocaleString('ru-RU')} км)`,
        slot: 'Ближайший свободный пост',
        context: `${brand.name} · ${pkg.title}${addonsText} · ${totalHours.toFixed(1)} ч · ${formatPrice(totalPrice)}`,
        comment: `Калькулятор ТО: ${pkg.title}${addonsText}. Ориентир: ${formatPrice(totalPrice)}.`
      });
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const num = Math.floor(1000 + Math.random() * 9000);
      if (bookingOrderCode) bookingOrderCode.textContent = `ЗАЯВКА #VB-${num}`;
      bookingForm.hidden = true;
      if (bookingSuccess) bookingSuccess.hidden = false;
      bookingForm.reset();
    });
  }

  // Modal close handlers
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.closeModal;
      const modal = document.getElementById(targetId);
      if (modal) modal.hidden = true;
    });
  });

  [bookingModal, paymentErrorModal].forEach((modal) => {
    if (!modal) return;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.hidden = true;
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (bookingModal && !bookingModal.hidden) bookingModal.hidden = true;
      if (paymentErrorModal && !paymentErrorModal.hidden) paymentErrorModal.hidden = true;
      if (cartDrawer && cartDrawer.classList.contains('is-open')) closeCartDrawer();
      if (mobileDrawer && !mobileDrawer.hidden) setMobileMenu(false);
    }
  });

  // Quick Callback Form in Contacts
  const quickCallbackForm = document.getElementById('quickCallbackForm');
  const quickFormFeedback = document.getElementById('quickFormFeedback');

  if (quickCallbackForm && quickFormFeedback) {
    quickCallbackForm.addEventListener('submit', (e) => {
      e.preventDefault();
      quickFormFeedback.hidden = false;
      quickFormFeedback.textContent = 'ЗАЯВКА ПРИНЯТА // МАСТЕР ПЕРЕЗВОНИТ В ТЕЧЕНИЕ 5 МИНУТ';
      quickCallbackForm.reset();
    });
  }
})();
