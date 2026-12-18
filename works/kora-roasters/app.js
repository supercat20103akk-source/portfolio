"use strict";

(() => {
  const FREE_SHIPPING_THRESHOLD = 3500;
  const SHIPPING_COST = 350;
  const PROMO_CODE = "KORA10";
  const STORAGE_KEY = "kora_roasters_cart_v1";

  const ROAST_PROFILES = {
    espresso: {
      fc: "08:45 · 196 °C",
      dtr: "18.5% (1:55)",
      drop: "209 °C",
      notes: ["Тёмный шоколад", "Жареный фундук", "Сладкая карамель"],
      fcIndex: 5,
      color: "#C84B24",
      points: [
        { t: 0, temp: 198 },
        { t: 1.5, temp: 102 },
        { t: 3.5, temp: 138 },
        { t: 5.5, temp: 166 },
        { t: 7.2, temp: 185 },
        { t: 8.75, temp: 196 },
        { t: 9.8, temp: 204 },
        { t: 10.7, temp: 209 }
      ]
    },
    filter: {
      fc: "08:10 · 194 °C",
      dtr: "13.2% (1:15)",
      drop: "201 °C",
      notes: ["Бергамот", "Белый персик", "Цветочный мёд"],
      fcIndex: 5,
      color: "#4A5D3F",
      points: [
        { t: 0, temp: 186 },
        { t: 1.4, temp: 96 },
        { t: 3.3, temp: 134 },
        { t: 5.2, temp: 162 },
        { t: 6.9, temp: 182 },
        { t: 8.15, temp: 194 },
        { t: 8.9, temp: 198 },
        { t: 9.4, temp: 201 }
      ]
    },
    drip: {
      fc: "08:28 · 195 °C",
      dtr: "15.4% (1:30)",
      drop: "204 °C",
      notes: ["Красная смородина", "Молочный шоколад", "Тростниковый сахар"],
      fcIndex: 5,
      color: "#D88B3A",
      points: [
        { t: 0, temp: 192 },
        { t: 1.5, temp: 99 },
        { t: 3.4, temp: 136 },
        { t: 5.3, temp: 164 },
        { t: 7.0, temp: 184 },
        { t: 8.45, temp: 195 },
        { t: 9.3, temp: 200 },
        { t: 9.95, temp: 204 }
      ]
    }
  };

  const PRODUCTS = [
    {
      id: "ethiopia-guji",
      title: "Эфиопия Гуджи Урага",
      category: "filter",
      categoryLabel: "Фильтр",
      origin: "Эфиопия · 2100 м",
      roastLevel: "Светлая обжарка",
      score: "SCA 88.5",
      notes: "Жасмин, белый персик, бергамот и чистая цитрусовая сладость.",
      basePrice: 890,
      kgPrice: 3150,
      weights: ["250 г", "1 кг"],
      grinds: ["Зерно", "Фильтр", "Эспрессо", "Турка"],
      defaultWeight: "250 г",
      defaultGrind: "Зерно",
      artType: "bag",
      accent: "#4A5D3F"
    },
    {
      id: "kenya-nyeri",
      title: "Кения Ньери Каримикуи",
      category: "filter",
      categoryLabel: "Фильтр",
      origin: "Кения · 1850 м",
      roastLevel: "Светлая обжарка",
      score: "SCA 88.0",
      notes: "Чёрная смородина, красный грейпфрут, тростник и сочное послевкусие.",
      basePrice: 940,
      kgPrice: 3320,
      weights: ["250 г", "1 кг"],
      grinds: ["Зерно", "Фильтр", "Эспрессо", "Турка"],
      defaultWeight: "250 г",
      defaultGrind: "Фильтр",
      artType: "bag",
      accent: "#C84B24"
    },
    {
      id: "brazil-mogiana",
      title: "Бразилия Можиана Серрадо",
      category: "espresso",
      categoryLabel: "Эспрессо",
      origin: "Бразилия · 1150 м",
      roastLevel: "Средняя обжарка",
      score: "SCA 85.5",
      notes: "Жареный фундук, молочный шоколад, карамель и плотная сливочная крема.",
      basePrice: 780,
      kgPrice: 2740,
      weights: ["250 г", "1 кг"],
      grinds: ["Зерно", "Фильтр", "Эспрессо", "Турка"],
      defaultWeight: "250 г",
      defaultGrind: "Эспрессо",
      artType: "bag",
      accent: "#D88B3A"
    },
    {
      id: "colombia-pink",
      title: "Колумбия Уила Пинк Бурбон",
      category: "espresso",
      categoryLabel: "Эспрессо",
      origin: "Колумбия · 1780 м",
      roastLevel: "Средняя обжарка",
      score: "SCA 87.5",
      notes: "Спелая вишня, какао-бобы и цветочный мёд с бархатной текстурой.",
      basePrice: 960,
      kgPrice: 3390,
      weights: ["250 г", "1 кг"],
      grinds: ["Зерно", "Фильтр", "Эспрессо", "Турка"],
      defaultWeight: "250 г",
      defaultGrind: "Зерно",
      artType: "bag",
      accent: "#C84B24"
    },
    {
      id: "drip-ritual",
      title: "Дрип-бокс «Утренний ритуал»",
      category: "drip",
      categoryLabel: "Дрип-пакеты",
      origin: "Ассорти 3 лотов",
      roastLevel: "Фильтр-помол в азоте",
      score: "SCA 87.0",
      notes: "Индивидуальные дрип-пакеты: Эфиопия, Колумбия и Бразилия для дороги и офиса.",
      basePrice: 820,
      kgPrice: 2990,
      weights: ["250 г", "1 кг"],
      grinds: ["Зерно", "Фильтр", "Эспрессо", "Турка"],
      defaultWeight: "250 г",
      defaultGrind: "Фильтр",
      artType: "drip",
      accent: "#D88B3A"
    },
    {
      id: "ceramic-v60",
      title: "Воронка V60 + набор зерна",
      category: "accessories",
      categoryLabel: "Аксессуары",
      origin: "Керамика ручной работы",
      roastLevel: "В комплекте 40 фильтров",
      score: "01 / 02 формат",
      notes: "Ребристая керамическая воронка с высокой теплоёмкостью и стартовой пачкой кофе.",
      basePrice: 1890,
      kgPrice: 3690,
      weights: ["250 г", "1 кг"],
      grinds: ["Зерно", "Фильтр", "Эспрессо", "Турка"],
      defaultWeight: "250 г",
      defaultGrind: "Фильтр",
      artType: "v60",
      accent: "#4A5D3F"
    }
  ];

  const MATCHER_MATRIX = {
    espresso: {
      badge: "Рекомендация для эспрессо",
      grind: "Эспрессо",
      berry: {
        productId: "colombia-pink",
        origin: "Колумбия · 1780 м",
        title: "Колумбия Уила Пинк Бурбон",
        desc: "Ягодный эспрессо с нотами спелой вишни, какао-бобов и цветочного мёда. Чистая сладость в чистом шоте и молочных напитках.",
        acidity: 7,
        sweetness: 9,
        body: 8
      },
      choco: {
        productId: "brazil-mogiana",
        origin: "Бразилия · 1150 м",
        title: "Бразилия Можиана Серрадо",
        desc: "Классический плотный эспрессо без резкой кислинки: жареный фундук, молочный шоколад и тёплая карамель.",
        acidity: 3,
        sweetness: 8,
        body: 9
      },
      caramel: {
        productId: "colombia-pink",
        origin: "Колумбия · 1780 м",
        title: "Колумбия Уила Пинк Бурбон",
        desc: "Сбалансированная чашка на каждый день: тростниковый сахар, спелая слива и мягкое шоколадное послевкусие.",
        acidity: 5,
        sweetness: 9,
        body: 8
      }
    },
    v60: {
      badge: "Рекомендация для воронки V60",
      grind: "Фильтр",
      berry: {
        productId: "ethiopia-guji",
        origin: "Эфиопия · 2100 м",
        title: "Эфиопия Гуджи Урага",
        desc: "Воздушный фильтр-кофе с ароматом жасмина, белого персика и бергамота. Идеальная чистота вкуса при остывании.",
        acidity: 8,
        sweetness: 9,
        body: 5
      },
      choco: {
        productId: "colombia-pink",
        origin: "Колумбия · 1780 м",
        title: "Колумбия Уила Пинк Бурбон",
        desc: "Мягкий фильтр с нотами какао, вишнёвого варенья и ореховой пасты без избыточной кислотности.",
        acidity: 5,
        sweetness: 8,
        body: 7
      },
      caramel: {
        productId: "kenya-nyeri",
        origin: "Кения · 1850 м",
        title: "Кения Ньери Каримикуи",
        desc: "Сочный баланс красной смородины, грейпфрута и карамелизованного тростника для утреннего заваривания.",
        acidity: 8,
        sweetness: 8,
        body: 6
      }
    },
    turka: {
      badge: "Рекомендация для турки и гейзера",
      grind: "Турка",
      berry: {
        productId: "kenya-nyeri",
        origin: "Кения · 1850 м",
        title: "Кения Ньери Каримикуи",
        desc: "Насыщенный густой напиток с ягодным акцентом чёрной смородины, пряностями и долгой сладостью.",
        acidity: 6,
        sweetness: 8,
        body: 9
      },
      choco: {
        productId: "brazil-mogiana",
        origin: "Бразилия · 1150 м",
        title: "Бразилия Можиана Серрадо",
        desc: "Бархатная классика для джезвы и моки: тёмный шоколад, печёный фундук и плотная кремовая шапка.",
        acidity: 2,
        sweetness: 9,
        body: 10
      },
      caramel: {
        productId: "brazil-mogiana",
        origin: "Бразилия · 1150 м",
        title: "Бразилия Можиана Серрадо",
        desc: "Сладкий и понятный профиль с нотами ириски, какао и обжаренного миндаля без горчинки.",
        acidity: 3,
        sweetness: 9,
        body: 9
      }
    },
    auto: {
      badge: "Рекомендация для кофемашины",
      grind: "Зерно",
      berry: {
        productId: "colombia-pink",
        origin: "Колумбия · 1780 м",
        title: "Колумбия Уила Пинк Бурбон",
        desc: "Стабильно сладкий вкус в автоматической кофемашине: вишня, мёд и мягкое какао в эспрессо и флэт-уайте.",
        acidity: 6,
        sweetness: 9,
        body: 8
      },
      choco: {
        productId: "brazil-mogiana",
        origin: "Бразилия · 1150 м",
        title: "Бразилия Можиана Серрадо",
        desc: "Безупречный вариант для автомата: орехи, шоколад и стабильная экстракция на любой воде.",
        acidity: 3,
        sweetness: 8,
        body: 9
      },
      caramel: {
        productId: "drip-ritual",
        origin: "Ассорти 3 лотов",
        title: "Дрип-бокс «Утренний ритуал»",
        desc: "Карамельный баланс в зерне или удобных дрипах — когда хочется стабильной кофейной чашки за две минуты.",
        acidity: 5,
        sweetness: 8,
        body: 7
      }
    }
  };

  // State
  let activeRoast = "espresso";
  let roastAnimFrame = null;
  let currentCurvePoints = ROAST_PROFILES.espresso.points.map((p) => ({ ...p }));

  let matcherState = { brew: "espresso", flavor: "berry" };
  let catalogCategory = "all";
  const productSelections = {};
  PRODUCTS.forEach((p) => {
    productSelections[p.id] = {
      weight: p.defaultWeight,
      grind: p.defaultGrind
    };
  });

  const subState = {
    freq: "Раз в 2 недели",
    packs: 4,
    profile: "Микс фильтр + эспрессо"
  };

  let cartState = loadCartState();
  let toastTimer = null;

  function loadCartState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.items)) {
          return {
            items: parsed.items,
            promoApplied: Boolean(parsed.promoApplied)
          };
        }
      }
    } catch (_) {
      // Ignore storage failures in restricted contexts
    }
    return { items: [], promoApplied: false };
  }

  function saveCartState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartState));
    } catch (_) {
      // Ignore storage failures
    }
  }

  function formatRub(amount) {
    return `${Math.round(amount).toLocaleString("ru-RU")} ₽`;
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  /* MOBILE NAV */
  function initMobileMenu() {
    const btn = document.getElementById("mobile-menu-btn");
    const nav = document.getElementById("mobile-nav");
    if (!btn || !nav) return;

    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      nav.hidden = expanded;
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        btn.setAttribute("aria-expanded", "false");
        nav.hidden = true;
      });
    });
  }

  /* ROAST CURVE 2D CANVAS */
  function drawRoastCanvas(points, profile) {
    const canvas = document.getElementById("roast-curve");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const cssWidth = canvas.clientWidth || 520;
    const cssHeight = canvas.clientHeight || 195;

    if (canvas.width !== Math.round(cssWidth * dpr) || canvas.height !== Math.round(cssHeight * dpr)) {
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    const pad = { top: 20, right: 20, bottom: 28, left: 42 };
    const plotW = cssWidth - pad.left - pad.right;
    const plotH = cssHeight - pad.top - pad.bottom;

    const minTemp = 80;
    const maxTemp = 220;
    const maxTime = 11.2;

    const mapX = (t) => pad.left + (t / maxTime) * plotW;
    const mapY = (temp) => pad.top + ((maxTemp - temp) / (maxTemp - minTemp)) * plotH;

    // Horizontal temperature grid
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    [100, 140, 180, 210].forEach((tempVal) => {
      const y = mapY(tempVal);
      ctx.strokeStyle = "rgba(31, 20, 14, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(cssWidth - pad.right, y);
      ctx.stroke();

      ctx.fillStyle = "rgba(31, 20, 14, 0.52)";
      ctx.fillText(`${tempVal}°`, pad.left - 8, y);
    });

    // Vertical time ticks
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    [0, 3, 6, 9, 11].forEach((minVal) => {
      const x = mapX(minVal);
      ctx.strokeStyle = "rgba(31, 20, 14, 0.05)";
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, cssHeight - pad.bottom);
      ctx.stroke();

      ctx.fillStyle = "rgba(31, 20, 14, 0.52)";
      ctx.fillText(`${minVal}:00`, x, cssHeight - pad.bottom + 8);
    });

    // Development phase shading (from first crack to drop)
    const fcPoint = points[profile.fcIndex];
    const lastPoint = points[points.length - 1];
    const fcX = mapX(fcPoint.t);
    const lastX = mapX(lastPoint.t);

    ctx.fillStyle = "rgba(216, 139, 58, 0.14)";
    ctx.fillRect(fcX, pad.top, Math.max(0, lastX - fcX), plotH);

    // Subtle area fill under curve
    ctx.beginPath();
    points.forEach((pt, idx) => {
      const x = mapX(pt.t);
      const y = mapY(pt.temp);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(lastX, cssHeight - pad.bottom);
    ctx.lineTo(mapX(points[0].t), cssHeight - pad.bottom);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, pad.top, 0, cssHeight - pad.bottom);
    grad.addColorStop(0, "rgba(200, 75, 36, 0.16)");
    grad.addColorStop(1, "rgba(200, 75, 36, 0.01)");
    ctx.fillStyle = grad;
    ctx.fill();

    // Smooth curve
    ctx.beginPath();
    points.forEach((pt, idx) => {
      const x = mapX(pt.t);
      const y = mapY(pt.temp);
      if (idx === 0) {
        ctx.moveTo(x, y);
      } else {
        const prev = points[idx - 1];
        const prevX = mapX(prev.t);
        const prevY = mapY(prev.temp);
        const midX = (prevX + x) / 2;
        ctx.bezierCurveTo(midX, prevY, midX, y, x, y);
      }
    });
    ctx.strokeStyle = profile.color;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.stroke();

    // First Crack marker
    const fcY = mapY(fcPoint.temp);
    ctx.beginPath();
    ctx.arc(fcX, fcY, 7, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(200, 75, 36, 0.2)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(fcX, fcY, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#C84B24";
    ctx.fill();

    ctx.fillStyle = "#1F140E";
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText("1st Crack", fcX - 8, fcY - 7);

    // Drop marker
    const dropY = mapY(lastPoint.temp);
    ctx.beginPath();
    ctx.arc(lastX, dropY, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#1F140E";
    ctx.fill();

    ctx.restore();
  }

  function animateRoastProfile(targetKey) {
    const profile = ROAST_PROFILES[targetKey];
    if (!profile) return;
    activeRoast = targetKey;

    document.getElementById("roast-fc").textContent = profile.fc;
    document.getElementById("roast-dtr").textContent = profile.dtr;
    document.getElementById("roast-drop").textContent = profile.drop;

    const notesEl = document.getElementById("roast-notes");
    if (notesEl) {
      notesEl.innerHTML = profile.notes.map((n) => `<span class="note-pill">${n}</span>`).join("");
    }

    const startPoints = currentCurvePoints.map((p) => ({ ...p }));
    const targetPoints = profile.points;
    const duration = 420;
    const startTime = performance.now();

    if (roastAnimFrame) cancelAnimationFrame(roastAnimFrame);

    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);

      currentCurvePoints = startPoints.map((sp, i) => ({
        t: sp.t + (targetPoints[i].t - sp.t) * eased,
        temp: sp.temp + (targetPoints[i].temp - sp.temp) * eased
      }));

      drawRoastCanvas(currentCurvePoints, profile);

      if (progress < 1) {
        roastAnimFrame = requestAnimationFrame(step);
      }
    }

    roastAnimFrame = requestAnimationFrame(step);
  }

  function initRoastLab() {
    const tabs = document.querySelectorAll(".roast-tab");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.dataset.profile;
        tabs.forEach((t) => {
          const isTarget = t === tab;
          t.classList.toggle("is-active", isTarget);
          t.setAttribute("aria-selected", String(isTarget));
        });
        animateRoastProfile(key);
      });
    });

    drawRoastCanvas(currentCurvePoints, ROAST_PROFILES[activeRoast]);
    window.addEventListener("resize", () => {
      drawRoastCanvas(currentCurvePoints, ROAST_PROFILES[activeRoast]);
    });
  }

  /* FLAVOR MATCHER */
  function renderMatcherRecommendation() {
    const brewSet = MATCHER_MATRIX[matcherState.brew];
    const rec = brewSet[matcherState.flavor];
    const product = PRODUCTS.find((p) => p.id === rec.productId) || PRODUCTS[0];

    document.getElementById("match-badge").textContent = brewSet.badge;
    document.getElementById("match-origin").textContent = rec.origin;
    document.getElementById("match-title").textContent = rec.title;
    document.getElementById("match-desc").textContent = rec.desc;

    document.getElementById("bar-acidity-val").textContent = `${rec.acidity}/10`;
    document.getElementById("bar-sweetness-val").textContent = `${rec.sweetness}/10`;
    document.getElementById("bar-body-val").textContent = `${rec.body}/10`;

    document.getElementById("bar-acidity").style.width = `${rec.acidity * 10}%`;
    document.getElementById("bar-sweetness").style.width = `${rec.sweetness * 10}%`;
    document.getElementById("bar-body").style.width = `${rec.body * 10}%`;

    document.getElementById("match-meta").textContent = `250 г · помол: ${brewSet.grind}`;
    document.getElementById("match-price").textContent = formatRub(product.basePrice);

    const addBtn = document.getElementById("match-add-btn");
    addBtn.onclick = () => {
      addToCart(product.id, "250 г", brewSet.grind);
    };
  }

  function initMatcher() {
    document.querySelectorAll("[data-brew]").forEach((btn) => {
      btn.addEventListener("click", () => {
        matcherState.brew = btn.dataset.brew;
        document.querySelectorAll("[data-brew]").forEach((b) => b.classList.toggle("is-selected", b === btn));
        renderMatcherRecommendation();
      });
    });

    document.querySelectorAll("[data-flavor]").forEach((btn) => {
      btn.addEventListener("click", () => {
        matcherState.flavor = btn.dataset.flavor;
        document.querySelectorAll("[data-flavor]").forEach((b) => b.classList.toggle("is-selected", b === btn));
        renderMatcherRecommendation();
      });
    });

    renderMatcherRecommendation();
  }

  /* CATALOG */
  function getProductSvg(product) {
    if (product.artType === "drip") {
      return `
        <svg class="product-art" width="74" height="90" viewBox="0 0 74 90" fill="none" aria-hidden="true">
          <rect x="11" y="10" width="52" height="68" rx="10" fill="#FFFDF8" stroke="#1F140E" stroke-width="1.6"/>
          <path d="M11 24H63" stroke="${product.accent}" stroke-width="1.6" stroke-dasharray="4 3"/>
          <rect x="20" y="34" width="34" height="28" rx="6" fill="#EFE5D5" stroke="#1F140E" stroke-width="1.3"/>
          <circle cx="37" cy="48" r="6" fill="${product.accent}"/>
        </svg>`;
    }
    if (product.artType === "v60") {
      return `
        <svg class="product-art" width="84" height="90" viewBox="0 0 84 90" fill="none" aria-hidden="true">
          <path d="M16 18H68L48 56H36L16 18Z" fill="#FFFDF8" stroke="#1F140E" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M27 24L39 50M42 22V50M57 24L45 50" stroke="${product.accent}" stroke-width="1.4" stroke-linecap="round"/>
          <rect x="24" y="56" width="36" height="8" rx="4" fill="#EFE5D5" stroke="#1F140E" stroke-width="1.6"/>
          <path d="M62 24C69 24 72 30 70 36C68 41 62 42 58 40" stroke="#1F140E" stroke-width="1.6" stroke-linecap="round"/>
        </svg>`;
    }
    return `
      <svg class="product-art" width="76" height="90" viewBox="0 0 76 90" fill="none" aria-hidden="true">
        <path d="M16 16L22 8H54L60 16V74C60 77.3137 57.3137 80 54 80H22C18.6863 80 16 77.3137 16 74V16Z" fill="#FFFDF8" stroke="#1F140E" stroke-width="1.6"/>
        <path d="M16 20H60" stroke="#1F140E" stroke-width="1.4"/>
        <rect x="23" y="30" width="30" height="36" rx="15" fill="${product.accent}" fill-opacity="0.16" stroke="${product.accent}" stroke-width="1.4"/>
        <ellipse cx="38" cy="48" rx="6" ry="9" transform="rotate(-12 38 48)" stroke="#1F140E" stroke-width="1.4"/>
      </svg>`;
  }

  function getPriceForSelection(product, weight) {
    return weight === "1 кг" ? product.kgPrice : product.basePrice;
  }

  function renderCatalog() {
    const grid = document.getElementById("catalog-grid");
    if (!grid) return;

    const visible = catalogCategory === "all"
      ? PRODUCTS
      : PRODUCTS.filter((item) => item.category === catalogCategory);

    grid.innerHTML = visible.map((product) => {
      const sel = productSelections[product.id];
      const price = getPriceForSelection(product, sel.weight);

      const weightButtons = product.weights.map((w) => `
        <button type="button" class="seg-btn ${sel.weight === w ? "is-active" : ""}" data-pid="${product.id}" data-weight="${w}">${w}</button>
      `).join("");

      const grindButtons = product.grinds.map((g) => `
        <button type="button" class="seg-btn ${sel.grind === g ? "is-active" : ""}" data-pid="${product.id}" data-grind="${g}">${g}</button>
      `).join("");

      return `
        <article class="product-card" data-product-id="${product.id}">
          <div>
            <div class="product-top">
              <span class="product-cat">${product.categoryLabel}</span>
              <span class="product-score">${product.score}</span>
            </div>

            <div class="product-visual" style="margin-top: 14px;">
              <div class="product-pack-badge">
                <span class="pack-origin">${product.origin}</span>
                <span class="pack-roast-level">${product.roastLevel}</span>
              </div>
              ${getProductSvg(product)}
            </div>

            <h3 class="product-title" style="margin-top: 16px;">${product.title}</h3>
            <p class="product-notes">${product.notes}</p>
          </div>

          <div>
            <div class="variant-group">
              <div class="variant-row">
                <span class="variant-label">Вес</span>
                <div class="seg-control">${weightButtons}</div>
              </div>
              <div class="variant-row">
                <span class="variant-label">Помол</span>
                <div class="seg-control">${grindButtons}</div>
              </div>
            </div>

            <div class="product-bottom" style="margin-top: 16px;">
              <strong class="product-price tabular" data-price-el="${product.id}">${formatRub(price)}</strong>
              <div class="product-actions">
                <button type="button" class="btn btn-outline btn-sm" data-add-pid="${product.id}">В корзину</button>
                <button type="button" class="btn btn-primary btn-sm pay-trigger" data-action-label="Купить">Купить</button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-weight]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.dataset.pid;
        productSelections[pid].weight = btn.dataset.weight;
        renderCatalog();
      });
    });

    grid.querySelectorAll("[data-grind]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.dataset.pid;
        productSelections[pid].grind = btn.dataset.grind;
        renderCatalog();
      });
    });

    grid.querySelectorAll("[data-add-pid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.dataset.addPid;
        const sel = productSelections[pid];
        addToCart(pid, sel.weight, sel.grind);
      });
    });
  }

  function initCatalog() {
    document.querySelectorAll(".filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        catalogCategory = pill.dataset.category;
        document.querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("is-active", p === pill));
        renderCatalog();
      });
    });

    renderCatalog();
  }

  /* SUBSCRIPTION */
  function updateSubscriptionView() {
    const basePerPack = 870;
    const oldTotal = basePerPack * subState.packs;
    const finalTotal = Math.round(oldTotal * 0.85);
    const saved = oldTotal - finalTotal;

    const packWord = subState.packs === 2 ? "пачки" : "пачек";
    document.getElementById("sub-summary-text").textContent = `${subState.packs} ${packWord} · ${subState.freq} · ${subState.profile}`;
    document.getElementById("sub-old-price").textContent = formatRub(oldTotal);
    document.getElementById("sub-final-price").textContent = formatRub(finalTotal);
    document.getElementById("sub-save-badge").textContent = `−${formatRub(saved)}`;
  }

  function initSubscription() {
    document.querySelectorAll("#sub-frequency .sub-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        subState.freq = btn.dataset.freq;
        document.querySelectorAll("#sub-frequency .sub-opt").forEach((b) => b.classList.toggle("is-active", b === btn));
        updateSubscriptionView();
      });
    });

    document.querySelectorAll("#sub-packs .sub-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        subState.packs = Number(btn.dataset.packs);
        document.querySelectorAll("#sub-packs .sub-opt").forEach((b) => b.classList.toggle("is-active", b === btn));
        updateSubscriptionView();
      });
    });

    document.querySelectorAll("#sub-profile .sub-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        subState.profile = btn.dataset.subProfile;
        document.querySelectorAll("#sub-profile .sub-opt").forEach((b) => b.classList.toggle("is-active", b === btn));
        updateSubscriptionView();
      });
    });

    updateSubscriptionView();
  }

  /* CART DRAWER */
  function addToCart(productId, weight, grind) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    const price = getPriceForSelection(product, weight);
    const key = `${productId}__${weight}__${grind}`;

    const existing = cartState.items.find((item) => item.key === key);
    if (existing) {
      existing.qty += 1;
    } else {
      cartState.items.push({
        key,
        productId,
        title: product.title,
        weight,
        grind,
        unitPrice: price,
        qty: 1
      });
    }

    saveCartState();
    renderCart();
    showToast(`Добавлено: ${product.title} (${weight})`);
  }

  function updateCartItemQty(key, delta) {
    const target = cartState.items.find((item) => item.key === key);
    if (!target) return;
    target.qty += delta;
    if (target.qty <= 0) {
      cartState.items = cartState.items.filter((item) => item.key !== key);
    }
    saveCartState();
    renderCart();
  }

  function removeCartItem(key) {
    cartState.items = cartState.items.filter((item) => item.key !== key);
    saveCartState();
    renderCart();
  }

  function renderCart() {
    const countEl = document.getElementById("header-cart-count");
    const container = document.getElementById("cart-items-container");
    const subtotalEl = document.getElementById("cart-subtotal");
    const discountRow = document.getElementById("cart-discount-row");
    const discountEl = document.getElementById("cart-discount");
    const shippingEl = document.getElementById("cart-shipping");
    const totalEl = document.getElementById("cart-total");
    const shippingText = document.getElementById("shipping-text");
    const shippingFill = document.getElementById("shipping-fill");

    const totalCount = cartState.items.reduce((sum, item) => sum + item.qty, 0);
    countEl.textContent = String(totalCount);

    const subtotal = cartState.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const discount = cartState.promoApplied ? Math.round(subtotal * 0.1) : 0;
    const afterDiscount = Math.max(0, subtotal - discount);

    const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
    const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
    shippingFill.style.width = `${progressPct}%`;

    if (subtotal === 0) {
      shippingText.textContent = `Бесплатная доставка при заказе от ${formatRub(FREE_SHIPPING_THRESHOLD)}`;
    } else if (remainingForFree === 0) {
      shippingText.textContent = "Бесплатная доставка активирована";
    } else {
      shippingText.textContent = `До бесплатной доставки осталось ${formatRub(remainingForFree)}`;
    }

    const shipping = subtotal === 0 ? 0 : (remainingForFree === 0 ? 0 : SHIPPING_COST);
    const grandTotal = afterDiscount + shipping;

    subtotalEl.textContent = formatRub(subtotal);
    discountRow.hidden = !(cartState.promoApplied && discount > 0);
    discountEl.textContent = `−${formatRub(discount)}`;
    shippingEl.textContent = subtotal === 0 ? "0 ₽" : (shipping === 0 ? "Бесплатно" : formatRub(shipping));
    totalEl.textContent = formatRub(grandTotal);

    if (cartState.items.length === 0) {
      container.innerHTML = `
        <div class="cart-empty">
          <strong>Корзина пока пуста</strong>
          <span>Выберите свежий лот в каталоге или подберите профиль в конструкторе вкуса.</span>
        </div>
      `;
      return;
    }

    container.innerHTML = cartState.items.map((item) => `
      <div class="cart-item">
        <div class="cart-item-head">
          <div>
            <h3 class="cart-item-title">${item.title}</h3>
            <div class="cart-item-meta">${item.weight} · ${item.grind}</div>
          </div>
          <button type="button" class="cart-remove" data-remove-key="${item.key}">Удалить</button>
        </div>
        <div class="cart-item-foot">
          <div class="qty-control">
            <button type="button" class="qty-btn" data-qty-minus="${item.key}" aria-label="Уменьшить количество">−</button>
            <span class="qty-val tabular">${item.qty}</span>
            <button type="button" class="qty-btn" data-qty-plus="${item.key}" aria-label="Увеличить количество">+</button>
          </div>
          <strong class="tabular">${formatRub(item.unitPrice * item.qty)}</strong>
        </div>
      </div>
    `).join("");

    container.querySelectorAll("[data-qty-minus]").forEach((btn) => {
      btn.addEventListener("click", () => updateCartItemQty(btn.dataset.qtyMinus, -1));
    });

    container.querySelectorAll("[data-qty-plus]").forEach((btn) => {
      btn.addEventListener("click", () => updateCartItemQty(btn.dataset.qtyPlus, 1));
    });

    container.querySelectorAll("[data-remove-key]").forEach((btn) => {
      btn.addEventListener("click", () => removeCartItem(btn.dataset.removeKey));
    });
  }

  function openCartDrawer() {
    document.getElementById("cart-backdrop").hidden = false;
    document.getElementById("cart-drawer").hidden = false;
  }

  function closeCartDrawer() {
    document.getElementById("cart-backdrop").hidden = true;
    document.getElementById("cart-drawer").hidden = true;
  }

  function initCartDrawer() {
    document.getElementById("open-cart-btn").addEventListener("click", openCartDrawer);
    document.getElementById("close-cart-btn").addEventListener("click", closeCartDrawer);
    document.getElementById("cart-backdrop").addEventListener("click", closeCartDrawer);

    const promoForm = document.getElementById("promo-form");
    const promoInput = document.getElementById("promo-input");
    const promoStatus = document.getElementById("promo-status");

    if (cartState.promoApplied) {
      promoInput.value = PROMO_CODE;
      promoStatus.textContent = "Промокод KORA10 активен (−10%)";
      promoStatus.classList.remove("is-error");
    }

    promoForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const entered = promoInput.value.trim().toUpperCase();

      if (entered === PROMO_CODE) {
        cartState.promoApplied = true;
        saveCartState();
        renderCart();
        promoStatus.textContent = "Промокод KORA10 применён (−10% на товары)";
        promoStatus.classList.remove("is-error");
      } else if (entered === "") {
        cartState.promoApplied = false;
        saveCartState();
        renderCart();
        promoStatus.textContent = "Введите промокод, например KORA10";
        promoStatus.classList.add("is-error");
      } else {
        promoStatus.textContent = "Промокод не найден. Попробуйте KORA10";
        promoStatus.classList.add("is-error");
      }
    });

    renderCart();
  }

  /* PAYMENT ERROR FLOW (450ms SPINNER -> MODAL) */
  function openErrorModal() {
    const backdrop = document.getElementById("error-modal-backdrop");
    backdrop.hidden = false;
    document.getElementById("error-modal-close").focus();
  }

  function closeErrorModal() {
    document.getElementById("error-modal-backdrop").hidden = true;
  }

  function runPaymentAttempt(triggerBtn) {
    if (!triggerBtn || triggerBtn.classList.contains("is-loading")) return;
    triggerBtn.classList.add("is-loading");
    triggerBtn.disabled = true;

    window.setTimeout(() => {
      triggerBtn.classList.remove("is-loading");
      triggerBtn.disabled = false;
      openErrorModal();
    }, 450);
  }

  function initPaymentErrorFlow() {
    document.addEventListener("click", (event) => {
      const btn = event.target.closest(".pay-trigger");
      if (!btn) return;
      event.preventDefault();
      runPaymentAttempt(btn);
    });

    document.getElementById("error-modal-close").addEventListener("click", closeErrorModal);
    document.getElementById("error-modal-x").addEventListener("click", closeErrorModal);
    document.getElementById("error-modal-backdrop").addEventListener("click", (event) => {
      if (event.target.id === "error-modal-backdrop") {
        closeErrorModal();
      }
    });

    const retryBtn = document.getElementById("error-modal-retry");
    retryBtn.addEventListener("click", () => {
      if (retryBtn.classList.contains("is-loading")) return;
      retryBtn.classList.add("is-loading");
      retryBtn.disabled = true;

      window.setTimeout(() => {
        retryBtn.classList.remove("is-loading");
        retryBtn.disabled = false;
        showToast("Шлюз эквайринга всё ещё обновляется");
      }, 450);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeErrorModal();
        closeCartDrawer();
      }
    });
  }

  /* INIT */
  document.addEventListener("DOMContentLoaded", () => {
    initMobileMenu();
    initRoastLab();
    initMatcher();
    initCatalog();
    initSubscription();
    initCartDrawer();
    initPaymentErrorFlow();
  });
})();
