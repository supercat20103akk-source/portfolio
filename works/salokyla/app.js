"use strict";

(() => {
  const STORAGE_KEY = "salokyla_demo_plan_v1";
  const MONTHS_FULL = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];

  const STAY_DATA = {
    domik: {
      id: "stay-domik",
      title: "Домик 3+2",
      cap: "3 осн. + 2 доп.",
      checkin: "с 16:00 / до 13:00",
      minPrice: "от 3 800 ₽/сут",
      weekday: [3800, 3800, 3800, 3800, 5500, 7900, 9900, 9900, 6500, 4800, 3800, 3800],
      weekend: [5800, 5800, 5800, 5300, 7000, 8900, 9900, 9900, 8900, 7000, 5300, 5300],
      monthHint: {
        0: "Тариф «на двоих» без детей — 3 800 ₽/сут; стандарт за 3 чел. — 4 800 ₽/сут",
        1: "Тариф «на двоих» без детей — 3 800 ₽/сут; стандарт за 3 чел. — 4 800 ₽/сут",
        2: "Тариф «на двоих» без детей — 3 800 ₽/сут; стандарт за 3 чел. — 4 800 ₽/сут",
        3: "Тариф «на двоих» без детей — 3 800 ₽/сут; стандарт за 3 чел. — 4 800 ₽/сут",
        5: "С 14.06 тариф 9 900 ₽/сут",
        8: "Тариф «на двоих» 6 500 ₽ / стандарт 7 900 ₽",
        9: "Тариф «на двоих» 4 800 ₽ / стандарт 5 800 ₽",
        10: "Тариф «на двоих» без детей — 3 800 ₽/сут; стандарт за 3 чел. — 4 800 ₽/сут",
        11: "Тариф «на двоих» без детей — 3 800 ₽/сут; стандарт за 3 чел. — 4 800 ₽/сут"
      }
    },
    shale4: {
      id: "stay-shale4",
      title: "Шале «Тимонсаари» 4+2",
      cap: "4 осн. + 2 доп. (96 м²)",
      checkin: "с 15:00 / до 12:00",
      minPrice: "от 10 500 ₽/сут",
      weekday: [12600, 12600, 12600, 10500, 16900, 19900, 23900, 23900, 19900, 15500, 13500, 12500],
      weekend: [16900, 16900, 17600, 14600, 18900, 23900, 23900, 23900, 23900, 18900, 16900, 16900],
      monthHint: {}
    },
    shale6: {
      id: "stay-shale6",
      title: "Шале «Тимонсаари» 6+2",
      cap: "6 осн. + 2 доп.",
      checkin: "с 15:00 / до 12:00",
      minPrice: "от 15 500 ₽/сут",
      weekday: [16900, 16900, 16900, 15500, 21900, 26900, 29900, 29900, 26900, 20900, 17900, 16900],
      weekend: [20900, 20900, 20900, 18900, 24900, 29900, 29900, 29900, 29900, 24900, 20900, 20900],
      monthHint: {}
    },
    glamping: {
      id: "stay-glamping",
      title: "Глэмпинг Camp Rock 2+1",
      cap: "2 осн. + 1 доп.",
      checkin: "с 15:00 / до 12:00",
      minPrice: "от 4 300 ₽/сут",
      weekday: [null, null, null, null, 4300, 6800, 5800, 5800, 5800, 4300, null, null],
      weekend: [null, null, null, null, 5300, 7900, 8900, 8900, 8900, 4800, null, null],
      monthHint: {
        5: "С 14.06: будни 5 800 ₽, вых. 8 900 ₽",
        8: "С 14.09: вых. 7 900 ₽"
      }
    }
  };

  const HERO_SLIDES = [
    { code: "01 / ЛАДОГА", caption: "Шхеры у берега хутора" },
    { code: "02 / ХУТОР", caption: "Деревянные домики среди леса" },
    { code: "03 / КАРЕЛИЯ", caption: "Тишина и скалы Приладожья" }
  ];

  const CATALOG_OFFERS = [
    {
      id: "stay-domik",
      category: "stay",
      categoryLabel: "Проживание",
      capLabel: "3 осн. + 2 доп. · 12 домов",
      image: "./assets/domik-2.jpg",
      photoTag: "ЗАЕЗД 16:00 · ВЫЕЗД 13:00",
      title: "Домик 3+2 в карельском стиле",
      notes: "Печка-камин, конвектор, газовая плита, холодильник, ТВ, посуда и своя терраса с мангалом и дровами.",
      honest: "Душевые и туалеты — в отдельных тёплых строениях на территории в нескольких минутах ходьбы.",
      variants: [
        { label: "Будни (от)", price: 3800, unit: "₽/сут (тариф «на двоих»)" },
        { label: "Выходные (от)", price: 5300, unit: "₽/сут" }
      ]
    },
    {
      id: "stay-shale4",
      category: "stay",
      categoryLabel: "Проживание",
      capLabel: "4 осн. + 2 доп. · 96 м²",
      image: "./assets/shale-4.jpg",
      photoTag: "2 КОТТЕДЖА · ЗАЕЗД 15:00",
      title: "Шале «Тимонсаари» 4+2",
      notes: "Двухэтажный коттедж с видом на озеро: панорамная кухня-гостиная с камином, 2 спальни с балконами, тёплые полы, посудомойка.",
      honest: "Душ и туалет внутри коттеджа, личная парковка и крытый мангал у дома.",
      variants: [
        { label: "Будни (от)", price: 10500, unit: "₽/сут" },
        { label: "Выходные (от)", price: 14600, unit: "₽/сут" }
      ]
    },
    {
      id: "stay-shale6",
      category: "stay",
      categoryLabel: "Проживание",
      capLabel: "6 осн. + 2 доп. · 1 коттедж",
      image: "./assets/shale-6.jpg",
      photoTag: "МАНСАРДА · БАЛКОН НА ОЗЕРО",
      title: "Шале «Тимонсаари» 6+2",
      notes: "3 спальни с выходом на открытый балкон на Ладогу, гостиная с камином, тёплые полы, посудомойка и капсульная кофемашина.",
      honest: "Душ и туалет на 1-м этаже внутри коттеджа. Выезд до 12:00.",
      variants: [
        { label: "Будни (от)", price: 15500, unit: "₽/сут" },
        { label: "Выходные (от)", price: 18900, unit: "₽/сут" }
      ]
    },
    {
      id: "stay-glamping",
      category: "stay",
      categoryLabel: "Проживание",
      capLabel: "2 осн. + 1 доп. · 30.04–30.10",
      image: "./assets/glamping.jpg",
      photoTag: "СЕЗОН МАЙ–ОКТЯБРЬ",
      title: "Глэмпинг Camp Rock",
      notes: "Палатка среди леса и скал с кроватями на пружинных матрасах, мини-кухней на газовых конфорках, холодильником и зоной BBQ.",
      honest: "Сезонное размещение (30.04–30.10.2026). Душевые и туалеты на территории 24/7.",
      variants: [
        { label: "Будни (от)", price: 4300, unit: "₽/сут за 2 чел." },
        { label: "Выходные (от)", price: 4800, unit: "₽/сут за 2 чел." }
      ]
    },
    {
      id: "banya-float",
      category: "banya",
      categoryLabel: "Бани и чан",
      capLabel: "2–8 человек · мин. 2 часа",
      image: "./assets/plavbanya.jpg",
      photoTag: "НЫРЯНИЕ В ЛАДОГУ",
      title: "Плавучая баня на воде",
      notes: "Стоит прямо на озере с террасой и поручнями для спуска в воду, комнатой отдыха с камином и душем. Бельё и чай включены.",
      honest: "1 100 ₽/час за 1 гостя. Дубовый веник — 550 ₽, услуги банщика от 5 000 ₽/час.",
      variants: [
        { label: "2 гостя × 2 ч", price: 4400, unit: "₽ (минимум)" },
        { label: "4 гостя × 2 ч", price: 8800, unit: "₽" }
      ]
    },
    {
      id: "banya-chan",
      category: "banya",
      categoryLabel: "Бани и чан",
      capLabel: "35–40 °C · до −15 °C",
      image: "./assets/chan.jpg",
      photoTag: "ПОД ОТКРЫТЫМ НЕБОМ",
      title: "Молодильный чан",
      notes: "Тёплая чаша для купания на печи на берегу в окружении карельского леса и вида на озеро.",
      honest: "Сдаётся только вместе с баней. При температуре ниже −15 °C чан не сдаётся.",
      variants: [
        { label: "К бане", price: 3500, unit: "₽ за сеанс" }
      ]
    },
    {
      id: "banya-barrel",
      category: "banya",
      categoryLabel: "Бани и чан",
      capLabel: "2–5 человек · мин. 2 часа",
      image: "./assets/banya-barrel.jpg",
      photoTag: "НА БЕРЕГУ ОЗЕРА",
      title: "Баня-бочка на берегу",
      notes: "Компактная парная с влажным паром прямо у воды. Растопка, простыни, полотенца, шапочки, тапочки и чай включены.",
      honest: "600 ₽/час за 1 гостя. Дубовый веник оплачивается отдельно — 550 ₽.",
      variants: [
        { label: "2 гостя × 2 ч", price: 2400, unit: "₽ (минимум)" },
        { label: "4 гостя × 2 ч", price: 4800, unit: "₽" }
      ]
    },
    {
      id: "boat-wellboat",
      category: "boats",
      categoryLabel: "Лодки и SUP",
      capLabel: "9,9 л.с. · права не нужны",
      image: "./assets/boat-wellboat.jpg",
      photoTag: "АЛЮМИНИЕВЫЙ КАТЕР",
      title: "Катер Wellboat-42 (9,9 л.с.)",
      notes: "Прогулки по Ладожским шхерам без капитана (от 2 суток, 5 л бензина на 2 сут.) или почасово с капитаном.",
      honest: "Залог 10 000 ₽. Использование «своего» бензина запрещено (дозаправка 120 ₽/л).",
      variants: [
        { label: "Без капитана / сут", price: 5700, unit: "₽/сут (проживающим, от 2 сут.)" },
        { label: "С капитаном / час", price: 5700, unit: "₽/час (проживающим, мин. 2 ч)" }
      ]
    },
    {
      id: "boat-pella",
      category: "boats",
      categoryLabel: "Лодки и SUP",
      capLabel: "Вёсла или мотор 2,5 / 5 л.с.",
      image: "./assets/boat-pella.jpg",
      photoTag: "ДЛЯ ПРОЖИВАЮЩИХ",
      title: "Лодка «Пелла» и ПВХ 380",
      notes: "Классическая вёсельная лодка «Пелла», варианты с мотором 2,5 и 5 л.с., а также ПВХ 380 (9,9 л.с., 5 400 ₽/сут).",
      honest: "Показаны цены для проживающих на хуторе; для гостей без проживания тариф выше.",
      variants: [
        { label: "Вёсла · 2 ч", price: 1200, unit: "₽" },
        { label: "Вёсла · сутки", price: 1800, unit: "₽" },
        { label: "Мотор 5 л.с. · сут", price: 4200, unit: "₽" }
      ]
    },
    {
      id: "boat-sup",
      category: "boats",
      categoryLabel: "Лодки и SUP",
      capLabel: "До 130 кг · 305×84×12 см",
      image: "./assets/sup.jpg",
      photoTag: "КОМПЛЕКТ С ЖИЛЕТОМ",
      title: "Прокат SUP-доски",
      notes: "Прогулки по тихим проливам Приладожья на рассвете или закате. В комплекте доска, весло 217 см, лиш, жилет и насос.",
      honest: "Для не проживающих: 1 400 ₽ / 2 часа, 2 500 ₽ / сутки.",
      variants: [
        { label: "2 часа", price: 1000, unit: "₽ (проживающим)" },
        { label: "1 сутки", price: 2000, unit: "₽ (проживающим)" }
      ]
    },
    {
      id: "tour-lahden",
      category: "tours",
      categoryLabel: "Экскурсии",
      capLabel: "~4 часа · Лахденпохья",
      image: "./assets/tour-1.jpg",
      photoTag: "ЛАХДЕНПОХСКИЙ РАЙОН",
      title: "Гора Филина / Этнопарк / «Мустанг»",
      notes: "Четырёхчасовые маршруты по г. Лахденпохья и окрестностям: музей «Гора Филина», этнопарк «Карелия — земля древних» или конный клуб.",
      honest: "Стоимость зависит от выбранной программы (от 4 000 ₽).",
      variants: [
        { label: "Маршрут (~4 ч)", price: 4000, unit: "₽ (от)" }
      ]
    },
    {
      id: "tour-ruskeala",
      category: "tours",
      categoryLabel: "Экскурсии",
      capLabel: "~8–10 часов · Сортавала",
      image: "./assets/tour-2.jpg",
      photoTag: "РУСКЕАЛА И ВОДОПАДЫ",
      title: "Рускеала, Ахинкоски и Сортавала",
      notes: "Обзорные поездки по Сортавальскому району, водопады Ахинкоски, Карельский зоопарк (до 10 ч) или Койонсаари – Куркийоки (от 7 000 ₽).",
      honest: "Точную программу и состав группы согласовывает администратор.",
      variants: [
        { label: "Рускеала (~8 ч)", price: 8000, unit: "₽ (от)" },
        { label: "С зоопарком (~10 ч)", price: 9000, unit: "₽ (от)" }
      ]
    }
  ];

  const state = {
    heroSlide: 0,
    matcherGuests: "small",
    matcherStyle: "hearth",
    catalogCategory: "all",
    offerVariants: {},
    calcStay: "domik",
    calcMonth: 6,
    calcDaytype: "weekday",
    calcNights: 2,
    plan: loadPlan()
  };

  CATALOG_OFFERS.forEach((o) => {
    state.offerVariants[o.id] = 0;
  });

  function loadPlan() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function savePlan() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.plan));
    } catch {
      // ignore storage quota errors
    }
  }

  function formatRub(num) {
    return new Intl.NumberFormat("ru-RU").format(num) + " ₽";
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-open");
      el.setAttribute("aria-hidden", "true");
    }, 2600);
  }

  // 1. SCROLL PROGRESS, DESKTOP PARALLAX & REVEAL
  function initMotion() {
    const progressEl = document.getElementById("scroll-progress");
    const parallaxEls = document.querySelectorAll("[data-parallax]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafPending = false;

    const applyScroll = () => {
      rafPending = false;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressEl && docHeight > 0) {
        const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
        progressEl.style.width = `${pct.toFixed(1)}%`;
      }
      if (!reduced && window.innerWidth > 900) {
        parallaxEls.forEach((el) => {
          const factor = parseFloat(el.dataset.parallax || "0");
          const rect = el.getBoundingClientRect();
          const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * factor;
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        });
      } else {
        parallaxEls.forEach((el) => {
          el.style.transform = "";
        });
      }
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(applyScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    applyScroll();

    const revealEls = document.querySelectorAll(".reveal");
    if (reduced || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      revealEls.forEach((el) => io.observe(el));
    }
  }

  // 2. AMBIENT FOREST PARTICLES CANVAS
  function initForestParticles() {
    const canvas = document.getElementById("forest-particles");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = null;
    let visible = true;

    const particles = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.4 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.0002,
      vy: -0.00014 - Math.random() * 0.00022,
      alpha: 0.13 + Math.random() * 0.22,
      hue: Math.random() > 0.45 ? "72, 107, 73" : "168, 91, 42"
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = () => {
      if (!visible) return;
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -0.05) p.y = 1.05;
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;

        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !rafId) {
          rafId = requestAnimationFrame(tick);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      });
      io.observe(canvas.parentElement);
    }

    window.addEventListener("resize", resize);
    resize();
    rafId = requestAnimationFrame(tick);
  }

  // 3. HERO PHOTO SWITCHER
  function initHeroSlider() {
    const slides = document.querySelectorAll(".hero-slide");
    const dots = document.querySelectorAll(".photo-dot");
    const codeEl = document.getElementById("hero-photo-code");
    const capEl = document.getElementById("hero-photo-caption");

    const setSlide = (idx) => {
      state.heroSlide = idx;
      slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
      dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
      if (codeEl) codeEl.textContent = HERO_SLIDES[idx].code;
      if (capEl) capEl.textContent = HERO_SLIDES[idx].caption;
    };

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        setSlide(Number(dot.dataset.slide || 0));
      });
    });

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInterval(() => {
        setSlide((state.heroSlide + 1) % HERO_SLIDES.length);
      }, 5500);
    }
  }

  // 4. 2-STEP INTERACTIVE REST MATCHER
  function initMatcher() {
    const resultCard = document.getElementById("matcher-result");
    const badgeEl = document.getElementById("match-badge");
    const metaTagEl = document.getElementById("match-meta-tag");
    const imgEl = document.getElementById("match-img");
    const titleEl = document.getElementById("match-title");
    const descEl = document.getElementById("match-desc");
    const specCapEl = document.getElementById("spec-cap");
    const specCheckinEl = document.getElementById("spec-checkin");
    const specAmenitiesEl = document.getElementById("spec-amenities");
    const subnoteEl = document.getElementById("match-subnote");
    const priceEl = document.getElementById("match-price");
    const addBtn = document.getElementById("match-add-btn");

    let currentMatch = null;
    let swapTimer = null;

    const resolveRecommendation = (guests, style) => {
      if (style === "water") {
        return {
          offerId: "banya-float",
          badge: "Вода, пар и Ладога",
          metaTag: "Плавучая баня 2–8 чел.",
          image: "./assets/plavbanya.jpg",
          title: "Плавучая баня + домик или шале на берегу",
          desc: "Парение прямо на Ладожском озере с выходом в воду, комнатой отдыха с камином и молодильным чаном (35–40 °C). При аренде домика в будни от 2 суток действуют скидки на баню-бочку, моторную лодку и SUP по акциям «Зимняя сказка» и «Умные будни».",
          cap: "2–8 человек (баня от 2 ч)",
          checkin: "Баня по записи · чан до −15 °C",
          amenities: "Полотенца, простыни, тапочки, чай включены; веник 550 ₽",
          subnote: "Плавучая баня 1 100 ₽/час с чел. (мин. 2 часа) · проживание от 3 800 ₽/сут",
          price: 4400,
          priceText: "от 4 400 ₽",
          planLabel: "2 гостя × 2 ч"
        };
      }

      if (style === "camp" && guests === "small") {
        return {
          offerId: "stay-glamping",
          badge: "Ближе к лесу и скалам",
          metaTag: "Сезон 30.04–30.10.2026",
          image: "./assets/glamping.jpg",
          title: "Глэмпинг Camp Rock (2+1)",
          desc: "Палатка среди карельского леса с полноценными кроватями на пружинных матрасах, мини-кухней на газовых конфорках, холодильником и зоной BBQ.",
          cap: "2 осн. + 1 доп. место",
          checkin: "с 15:00 / до 12:00",
          amenities: "Мини-кухня, BBQ-зона; душевые и туалеты на территории 24/7",
          subnote: "Будни в мае и октябре — 4 300 ₽/сут, летом — 5 800 ₽/сут",
          price: 4300,
          priceText: "от 4 300 ₽/сут",
          planLabel: "Будни (от)"
        };
      }

      if (guests === "group8" || (guests === "group6" && style === "comfort") || (guests === "group6" && style === "hearth")) {
        return {
          offerId: "stay-shale6",
          badge: "Для большой компании",
          metaTag: "1 коттедж · 6 осн. + 2 доп.",
          image: "./assets/shale-6.jpg",
          title: "Шале «Тимонсаари» 6+2",
          desc: "Двухэтажный коттедж с мансардой: 3 спальни на втором этаже с выходом на балкон на Ладогу, гостиная с камином и тёплыми полами.",
          cap: "6 осн. + 2 доп. места",
          checkin: "с 15:00 / до 12:00",
          amenities: "Душ и туалет внутри дома, посудомойка, капсульная кофемашина",
          subnote: "Вместимость до 8 человек · балкон с видом на Ладожское озеро",
          price: 15500,
          priceText: "от 15 500 ₽/сут",
          planLabel: "Будни (от)"
        };
      }

      if (style === "comfort" || guests === "group6") {
        return {
          offerId: "stay-shale4",
          badge: "Комфорт-класс у озера",
          metaTag: "2 коттеджа · 96 м²",
          image: "./assets/shale-4.jpg",
          title: "Шале «Тимонсаари» 4+2",
          desc: "Просторный двухэтажный коттедж в стиле австрийских шале: 2 спальни с балконами, панорамная кухня-гостиная с камином, крытый мангал и своя парковка.",
          cap: "4 осн. + 2 доп. места (96 м²)",
          checkin: "с 15:00 / до 12:00",
          amenities: "Душ и туалет внутри дома, тёплые полы, посудомойка, тостер",
          subnote: "4 основных + 2 дополнительных места · вид на Ладожское озеро",
          price: 10500,
          priceText: "от 10 500 ₽/сут",
          planLabel: "Будни (от)"
        };
      }

      return {
        offerId: "stay-domik",
        badge: "Сердце хутора Салокюля",
        metaTag: "12 домиков на базе · 3+2",
        image: "./assets/domik.jpg",
        title: "Домик 3+2 в карельском стиле",
        desc: "Уютный домик с печкой-камином, конвектором, газовой плитой, холодильником, посудой и собственной террасой с мангалом и дровами.",
        cap: "3 осн. + 2 доп. места",
        checkin: "с 16:00 / до 13:00",
        amenities: "Печка-камин, кухня, мангал; душ и WC в отдельном строении",
        subnote: "Тариф «на двоих» в будни (зима/весна/осень) · заезд 16:00, выезд 13:00",
        price: 3800,
        priceText: "от 3 800 ₽/сут",
        planLabel: "Будни (от)"
      };
    };

    const applyContent = (match) => {
      badgeEl.textContent = match.badge;
      metaTagEl.textContent = match.metaTag;
      imgEl.src = match.image;
      imgEl.alt = match.title;
      titleEl.textContent = match.title;
      descEl.textContent = match.desc;
      specCapEl.textContent = match.cap;
      specCheckinEl.textContent = match.checkin;
      specAmenitiesEl.textContent = match.amenities;
      subnoteEl.textContent = match.subnote;
      priceEl.textContent = match.priceText;
    };

    const renderMatch = (animate = true) => {
      currentMatch = resolveRecommendation(state.matcherGuests, state.matcherStyle);
      if (!animate || !resultCard || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        applyContent(currentMatch);
        return;
      }
      clearTimeout(swapTimer);
      resultCard.classList.add("is-updating");
      swapTimer = setTimeout(() => {
        applyContent(currentMatch);
        resultCard.classList.remove("is-updating");
      }, 140);
    };

    document.querySelectorAll("[data-guests]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-guests]").forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        state.matcherGuests = btn.dataset.guests;
        renderMatch(true);
      });
    });

    document.querySelectorAll("[data-style]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-style]").forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        state.matcherStyle = btn.dataset.style;
        renderMatch(true);
      });
    });

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        if (!currentMatch) return;
        addToPlan({
          key: `${currentMatch.offerId}__${currentMatch.planLabel}`,
          title: currentMatch.title,
          meta: currentMatch.planLabel,
          price: currentMatch.price
        });
      });
    }

    renderMatch(false);
  }

  // 5. CATALOG RENDER & FILTER
  function initCatalog() {
    const grid = document.getElementById("catalog-grid");
    if (!grid) return;

    const render = () => {
      const list = state.catalogCategory === "all"
        ? CATALOG_OFFERS
        : CATALOG_OFFERS.filter((o) => o.category === state.catalogCategory);

      grid.innerHTML = list.map((offer, idx) => {
        const vIdx = state.offerVariants[offer.id] || 0;
        const variant = offer.variants[vIdx];
        const variantsHtml = offer.variants.length > 1
          ? `<div class="variant-row">
               <span class="variant-label">Тариф</span>
               <div class="seg-control">
                 ${offer.variants.map((v, i) => `
                   <button type="button" class="seg-btn ${i === vIdx ? "is-active" : ""}" data-offer="${offer.id}" data-vidx="${i}">
                     ${v.label}
                   </button>
                 `).join("")}
               </div>
             </div>`
          : "";

        return `
          <article class="offer-card" style="--stagger: ${idx}">
            <div class="offer-top">
              <span class="offer-cat">${offer.categoryLabel}</span>
              <span class="offer-cap">${offer.capLabel}</span>
            </div>

            <div class="offer-photo">
              <img src="${offer.image}" alt="${offer.title}" loading="lazy" width="420" height="240">
              <span class="offer-photo-tag">${offer.photoTag}</span>
            </div>

            <div>
              <h3 class="offer-title">${offer.title}</h3>
              <p class="offer-notes">${offer.notes}</p>
              <p class="offer-honest">${offer.honest}</p>
            </div>

            ${variantsHtml}

            <div class="offer-bottom">
              <div class="offer-price-wrap">
                <strong class="offer-price tabular">${formatRub(variant.price)}</strong>
                <span class="offer-price-unit">${variant.unit}</span>
              </div>
              <div class="offer-actions">
                <button type="button" class="btn btn-outline btn-sm" data-add-offer="${offer.id}">+ В план</button>
              </div>
            </div>
          </article>
        `;
      }).join("");
    };

    document.querySelectorAll(".filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("is-active"));
        pill.classList.add("is-active");
        state.catalogCategory = pill.dataset.category;
        render();
      });
    });

    grid.addEventListener("click", (e) => {
      const seg = e.target.closest("[data-offer]");
      if (seg) {
        const offerId = seg.dataset.offer;
        const vIdx = Number(seg.dataset.vidx);
        state.offerVariants[offerId] = vIdx;
        const offer = CATALOG_OFFERS.find((o) => o.id === offerId);
        const card = seg.closest(".offer-card");
        if (offer && card) {
          const variant = offer.variants[vIdx];
          card.querySelectorAll(".seg-btn").forEach((b, i) => b.classList.toggle("is-active", i === vIdx));
          const priceEl = card.querySelector(".offer-price");
          const unitEl = card.querySelector(".offer-price-unit");
          if (priceEl) priceEl.textContent = formatRub(variant.price);
          if (unitEl) unitEl.textContent = variant.unit;
        }
        return;
      }

      const addBtn = e.target.closest("[data-add-offer]");
      if (addBtn) {
        const offer = CATALOG_OFFERS.find((o) => o.id === addBtn.dataset.addOffer);
        if (!offer) return;
        const vIdx = state.offerVariants[offer.id] || 0;
        const variant = offer.variants[vIdx];
        addToPlan({
          key: `${offer.id}__${variant.label}`,
          title: offer.title,
          meta: `${variant.label} (${variant.unit})`,
          price: variant.price
        });
      }
    });

    render();
  }

  // 6. DARK TIMBER CALCULATOR
  function initCalculator() {
    const monthSelect = document.getElementById("calc-month");
    const seasonNoteEl = document.getElementById("calc-season-note");
    const summaryEl = document.getElementById("calc-summary-text");
    const totalEl = document.getElementById("calc-total-price");
    const prepayEl = document.getElementById("calc-prepay");
    const submitBtn = document.getElementById("calc-submit-btn");

    const computeAndRender = () => {
      const stay = STAY_DATA[state.calcStay];
      const month = state.calcMonth;
      const baseRate = state.calcDaytype === "weekday" ? stay.weekday[month] : stay.weekend[month];

      let addonsSum = 0;
      const addonLabels = [];
      document.querySelectorAll("#calc-addons input:checked").forEach((cb) => {
        addonsSum += Number(cb.dataset.price || 0);
        addonLabels.push(cb.dataset.label);
      });

      const dayLabel = state.calcDaytype === "weekday" ? "Будни" : "Выходные";
      const hintText = stay.monthHint[month];

      if (baseRate === null) {
        seasonNoteEl.textContent = "Глэмпинг открыт с 30.04 по 30.10.2026 — выберите май–октябрь или другой дом.";
        seasonNoteEl.hidden = false;
        summaryEl.textContent = `${stay.title} · ${MONTHS_FULL[month]} · вне сезона`;
        totalEl.textContent = "Не в сезоне";
        prepayEl.textContent = "Выберите май–октябрь";
        if (submitBtn) submitBtn.disabled = true;
        return;
      }

      if (submitBtn) submitBtn.disabled = false;
      if (hintText && (state.calcStay !== "domik" || state.calcDaytype === "weekday" || month === 5)) {
        seasonNoteEl.textContent = hintText;
        seasonNoteEl.hidden = false;
      } else {
        seasonNoteEl.hidden = true;
      }

      const stayTotal = baseRate * state.calcNights;
      const total = stayTotal + addonsSum;
      const prepay = Math.round(stayTotal * 0.5);

      const addonSummary = addonLabels.length ? ` + ${addonLabels.length} доп.` : "";
      summaryEl.textContent = `${stay.title} · ${MONTHS_FULL[month]} · ${dayLabel} · ${state.calcNights} сут.${addonSummary}`;
      totalEl.textContent = formatRub(total);
      prepayEl.textContent = `Предоплата 50% за дом: ${formatRub(prepay)}`;
    };

    document.querySelectorAll("#calc-stay .calc-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#calc-stay .calc-opt").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.calcStay = btn.dataset.stay;
        computeAndRender();
      });
    });

    if (monthSelect) {
      monthSelect.addEventListener("change", () => {
        state.calcMonth = Number(monthSelect.value);
        computeAndRender();
      });
    }

    document.querySelectorAll("#calc-daytype .calc-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#calc-daytype .calc-opt").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.calcDaytype = btn.dataset.daytype;
        computeAndRender();
      });
    });

    document.querySelectorAll("#calc-nights .calc-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#calc-nights .calc-opt").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.calcNights = Number(btn.dataset.nights);
        computeAndRender();
      });
    });

    document.querySelectorAll("#calc-addons input").forEach((cb) => {
      cb.addEventListener("change", computeAndRender);
    });

    computeAndRender();
  }

  // 7. TRIP PLANNER DRAWER
  function addToPlan(item) {
    const existing = state.plan.find((p) => p.key === item.key);
    if (existing) {
      existing.qty += 1;
    } else {
      state.plan.push({ ...item, qty: 1 });
    }
    savePlan();
    renderPlan();
    showToast(`Добавлено в план: ${item.title}`);
  }

  function renderPlan() {
    const countEl = document.getElementById("header-plan-count");
    const bodyEl = document.getElementById("plan-items-container");
    const subtotalEl = document.getElementById("plan-subtotal");
    const prepayEl = document.getElementById("plan-prepay-sum");
    const bookBtn = document.getElementById("plan-book-btn");

    const totalQty = state.plan.reduce((s, p) => s + p.qty, 0);
    const totalSum = state.plan.reduce((s, p) => s + p.price * p.qty, 0);

    if (countEl) countEl.textContent = String(totalQty);
    if (subtotalEl) subtotalEl.textContent = formatRub(totalSum);
    if (prepayEl) prepayEl.textContent = formatRub(Math.round(totalSum * 0.5));
    if (bookBtn) bookBtn.disabled = state.plan.length === 0;

    if (!bodyEl) return;
    if (state.plan.length === 0) {
      bodyEl.innerHTML = `
        <div class="plan-empty">
          <strong>План отдыха пока пуст</strong>
          <span>Добавьте домик, шале, баню на воде или лодку из каталога, чтобы собрать предварительную смету поездки.</span>
        </div>
      `;
      return;
    }

    bodyEl.innerHTML = state.plan.map((item) => `
      <div class="plan-item">
        <div class="plan-item-head">
          <div>
            <h3 class="plan-item-title">${item.title}</h3>
            <div class="plan-item-meta">${item.meta}</div>
          </div>
          <button type="button" class="plan-remove" data-remove-key="${item.key}">Удалить</button>
        </div>
        <div class="plan-item-foot">
          <div class="qty-control">
            <button type="button" class="qty-btn" data-qty-delta="-1" data-qty-key="${item.key}" aria-label="Уменьшить">−</button>
            <span class="qty-val tabular">${item.qty}</span>
            <button type="button" class="qty-btn" data-qty-delta="1" data-qty-key="${item.key}" aria-label="Увеличить">+</button>
          </div>
          <strong class="tabular">${formatRub(item.price * item.qty)}</strong>
        </div>
      </div>
    `).join("");
  }

  function setDrawerOpen(open) {
    const drawer = document.getElementById("plan-drawer");
    const backdrop = document.getElementById("plan-backdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    backdrop.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  function initPlanDrawer() {
    const openBtn = document.getElementById("open-plan-btn");
    const closeBtn = document.getElementById("close-plan-btn");
    const backdrop = document.getElementById("plan-backdrop");
    const container = document.getElementById("plan-items-container");

    if (openBtn) openBtn.addEventListener("click", () => setDrawerOpen(true));
    if (closeBtn) closeBtn.addEventListener("click", () => setDrawerOpen(false));
    if (backdrop) backdrop.addEventListener("click", () => setDrawerOpen(false));

    if (container) {
      container.addEventListener("click", (e) => {
        const rm = e.target.closest("[data-remove-key]");
        if (rm) {
          state.plan = state.plan.filter((p) => p.key !== rm.dataset.removeKey);
          savePlan();
          renderPlan();
          return;
        }
        const qBtn = e.target.closest("[data-qty-key]");
        if (qBtn) {
          const item = state.plan.find((p) => p.key === qBtn.dataset.qtyKey);
          if (!item) return;
          item.qty += Number(qBtn.dataset.qtyDelta);
          if (item.qty <= 0) {
            state.plan = state.plan.filter((p) => p.key !== item.key);
          }
          savePlan();
          renderPlan();
        }
      });
    }

    renderPlan();
  }

  // 8. BOOKING MODAL, FAQ, COPY COORDS, SMOOTH MOBILE NAV
  function initModalsAndExtras() {
    const mobileBtn = document.getElementById("mobile-menu-btn");
    const mobileNav = document.getElementById("mobile-nav");
    const setMobileNav = (open) => {
      if (!mobileBtn || !mobileNav) return;
      mobileNav.classList.toggle("is-open", open);
      mobileBtn.classList.toggle("is-open", open);
      mobileNav.setAttribute("aria-hidden", String(!open));
      mobileBtn.setAttribute("aria-expanded", String(open));
    };

    if (mobileBtn && mobileNav) {
      mobileBtn.addEventListener("click", () => {
        setMobileNav(!mobileNav.classList.contains("is-open"));
      });
      mobileNav.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => setMobileNav(false));
      });
    }

    const copyBtn = document.getElementById("copy-coord-btn");
    const coordEl = document.getElementById("coord-value");
    if (copyBtn && coordEl) {
      copyBtn.addEventListener("click", async () => {
        const coords = coordEl.textContent.trim();
        try {
          await navigator.clipboard.writeText(coords);
          showToast(`Координаты скопированы: ${coords}`);
        } catch {
          showToast(`Координаты: ${coords}`);
        }
      });
    }

    document.querySelectorAll(".faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const willOpen = !item.classList.contains("is-open");
        item.classList.toggle("is-open", willOpen);
        btn.setAttribute("aria-expanded", String(willOpen));
      });
    });

    const backdrop = document.getElementById("book-modal-backdrop");
    const closeX = document.getElementById("book-modal-x");
    const summaryEl = document.getElementById("book-modal-summary");
    const form = document.getElementById("book-form");
    const feedback = document.getElementById("book-feedback");
    const feedbackText = document.getElementById("book-feedback-text");

    const closeModal = () => {
      if (!backdrop) return;
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    const openModal = (source) => {
      setDrawerOpen(false);

      let summary = `Источник: ${source}.`;
      if (source === "Калькулятор поездки") {
        const text = document.getElementById("calc-summary-text")?.textContent || "";
        const price = document.getElementById("calc-total-price")?.textContent || "";
        summary = `Выбран расчёт: ${text} (ориентир ${price}).`;
      } else if (source === "Подбор отдыха") {
        const title = document.getElementById("match-title")?.textContent || "";
        const price = document.getElementById("match-price")?.textContent || "";
        summary = `Рекомендация подбора: ${title} (${price}).`;
      } else if (source === "План отдыха" && state.plan.length > 0) {
        const total = document.getElementById("plan-subtotal")?.textContent || "";
        summary = `В плане ${state.plan.length} поз. на ориентировочную сумму ${total}.`;
      }

      if (summaryEl) {
        summaryEl.textContent = `${summary} Это демо-концепт: для реальной брони свяжитесь с отделом продаж базы.`;
      }
      if (feedback) feedback.hidden = true;
      if (backdrop) {
        backdrop.classList.add("is-open");
        backdrop.setAttribute("aria-hidden", "false");
      }
      document.body.style.overflow = "hidden";
    };

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest(".book-trigger");
      if (trigger) {
        openModal(trigger.dataset.source || "Страница");
      }
    });

    if (closeX) closeX.addEventListener("click", closeModal);
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
        setDrawerOpen(false);
        setMobileNav(false);
      }
    });

    if (form && feedback && feedbackText) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("book-name")?.value.trim() || "Гость";
        const phone = document.getElementById("book-phone")?.value.trim() || "";
        const date = document.getElementById("book-date")?.value || "дата не выбрана";
        feedbackText.textContent = `Демо-заявка сформирована (${name}, ${date}, тел. ${phone}). Реальная отправка на демо-сайте отключена — позвоните +7 (921) 428-78-22 или перейдите на salokyla.ru.`;
        feedback.hidden = false;
        showToast("Демо-заявка сформирована");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMotion();
    initForestParticles();
    initHeroSlider();
    initMatcher();
    initCatalog();
    initCalculator();
    initPlanDrawer();
    initModalsAndExtras();
  });
})();
