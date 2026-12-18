(() => {
  "use strict";

  const formatRub = (value) =>
    `${Math.round(value).toLocaleString("ru-RU")} ₽`;

  /* =========================================================
     1. MOBILE DRAWER
  ========================================================= */
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerClose = document.getElementById("drawerClose");

  const setDrawerOpen = (open) => {
    if (!mobileDrawer || !burgerBtn) return;
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    burgerBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };

  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener("click", () => setDrawerOpen(true));
    drawerClose?.addEventListener("click", () => setDrawerOpen(false));
    mobileDrawer.addEventListener("click", (e) => {
      if (e.target === mobileDrawer) setDrawerOpen(false);
    });
    mobileDrawer.querySelectorAll("a, button[data-open-booking]").forEach((el) => {
      el.addEventListener("click", () => setDrawerOpen(false));
    });
  }

  /* =========================================================
     2. BEFORE / AFTER SLIDER
  ========================================================= */
  const baStage = document.getElementById("baStage");
  const baDivider = document.getElementById("baDivider");
  const baAfterBadge = document.getElementById("baAfterBadge");
  const glossAfterEl = document.getElementById("glossAfterValue");
  const glossBeforeEl = document.getElementById("glossBeforeValue");
  const glossDeltaEl = document.getElementById("glossDeltaValue");
  const glossDescEl = document.getElementById("glossDescription");
  const scenarioModeEl = document.getElementById("scenarioModeLabel");

  const SCENARIOS = {
    polish: {
      badge: "ПОСЛЕ · ГЛУБОКИЙ ГЛЯНЕЦ",
      beforeGU: 68.2,
      afterGU: 96.4,
      mode: "Зеркальный глянец",
      desc: "Многоступенчатая коррекция убирает до 95% паутинки и голограмм, возвращая заводскую глубину цвета."
    },
    matte: {
      badge: "ПОСЛЕ · САТИНОВАЯ PPF",
      beforeGU: 68.2,
      afterGU: 24.5,
      mode: "Бархатный сатин",
      desc: "Матовый полиуретан 190 мкм гасит блики, скрывает мелкую риску и формирует благородную шелковистую фактуру."
    },
    ceramic: {
      badge: "ПОСЛЕ · КЕРАМИКА 9H",
      beforeGU: 68.2,
      afterGU: 99.1,
      mode: "Кварцевая линза",
      desc: "Двухслойный SiO₂ усиливает насыщенность оттенка и создаёт стеклянный отблеск с углом смачивания 112°."
    }
  };

  let splitPercent = 52;
  let isDragging = false;

  const applySplit = (pct) => {
    splitPercent = Math.max(4, Math.min(96, pct));
    if (baStage) baStage.style.setProperty("--split", `${splitPercent}%`);
    if (baDivider) baDivider.setAttribute("aria-valuenow", String(Math.round(splitPercent)));
  };

  const updateSplitFromClientX = (clientX) => {
    if (!baStage) return;
    const rect = baStage.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    applySplit(pct);
  };

  if (baStage && baDivider) {
    applySplit(splitPercent);

    baStage.addEventListener("pointerdown", (e) => {
      isDragging = true;
      baStage.setPointerCapture?.(e.pointerId);
      updateSplitFromClientX(e.clientX);
    });

    baStage.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      updateSplitFromClientX(e.clientX);
    });

    const stopDrag = () => {
      isDragging = false;
    };
    baStage.addEventListener("pointerup", stopDrag);
    baStage.addEventListener("pointercancel", stopDrag);

    baDivider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        applySplit(splitPercent - 4);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        applySplit(splitPercent + 4);
      } else if (e.key === "Home") {
        e.preventDefault();
        applySplit(5);
      } else if (e.key === "End") {
        e.preventDefault();
        applySplit(95);
      }
    });
  }

  document.querySelectorAll(".ba-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.scenario;
      const data = SCENARIOS[key];
      if (!data || !baStage) return;

      document.querySelectorAll(".ba-tab").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });

      baStage.dataset.scenario = key;
      if (baAfterBadge) baAfterBadge.textContent = data.badge;
      if (glossAfterEl) glossAfterEl.textContent = data.afterGU.toFixed(1);
      if (glossBeforeEl) glossBeforeEl.textContent = `${data.beforeGU.toFixed(1)} GU`;
      if (glossDeltaEl) {
        const diff = data.afterGU - data.beforeGU;
        glossDeltaEl.textContent = `${diff >= 0 ? "+" : ""}${diff.toFixed(1)} GU`;
      }
      if (glossDescEl) glossDescEl.textContent = data.desc;
      if (scenarioModeEl) scenarioModeEl.textContent = data.mode;
    });
  });

  /* =========================================================
     3. 2D SVG BODY WRAP CONFIGURATOR
  ========================================================= */
  const CAR_CLASSES = {
    sedan: { label: "Седан", multiplier: 1.0 },
    crossover: { label: "Кроссовер", multiplier: 1.12 },
    suv: { label: "Внедорожник", multiplier: 1.24 },
    sport: { label: "Спорткар", multiplier: 1.18 }
  };

  const ZONES = [
    { id: "front-bumper", name: "Передний бампер", price: 21000, hours: 5 },
    { id: "hood", name: "Капот", price: 23000, hours: 4 },
    { id: "headlights", name: "Фары (комплект)", price: 7000, hours: 1.5 },
    { id: "fenders", name: "Крылья", price: 11000, hours: 3.5 },
    { id: "mirrors", name: "Зеркала", price: 6000, hours: 1.5 },
    { id: "pillars", name: "Стойки лобового", price: 9000, hours: 2 },
    { id: "roof", name: "Крыша", price: 24000, hours: 4 },
    { id: "doors", name: "Двери (комплект)", price: 48000, hours: 9 },
    { id: "rear-bumper", name: "Задний бампер", price: 21000, hours: 5 }
  ];

  const PRESETS = {
    risk: {
      label: "Зона риска · PPF 190 мкм",
      zones: ["front-bumper", "hood", "headlights", "fenders", "mirrors"],
      ceramic: false
    },
    optimum: {
      label: "Оптимум · PPF 190 мкм",
      zones: ["front-bumper", "hood", "headlights", "fenders", "mirrors", "pillars", "doors"],
      ceramic: false
    },
    full: {
      label: "Кузов целиком · PPF 190 мкм",
      zones: ZONES.map((z) => z.id),
      ceramic: false
    },
    ceramic: {
      label: "Керамика 9H + Антидождь",
      zones: [],
      ceramic: true
    }
  };

  const CERAMIC_BASE_PRICE = 32000;

  let activeClass = "sedan";
  let activePreset = "risk";
  let selectedZones = new Set(PRESETS.risk.zones);
  let ceramicEnabled = false;

  const zoneChipsContainer = document.getElementById("zoneChips");
  const summaryItemsEl = document.getElementById("summaryItems");
  const totalPriceEl = document.getElementById("totalPrice");
  const totalDurationEl = document.getElementById("totalDuration");
  const packageBadgeEl = document.getElementById("packageBadge");
  const blueprintClassEl = document.getElementById("blueprintClassLabel");
  const ceramicToggle = document.getElementById("ceramicToggle");
  const ceramicAddonPriceEl = document.getElementById("ceramicAddonPrice");

  const getCurrentConfigSummary = () => {
    const cls = CAR_CLASSES[activeClass];
    const mult = cls.multiplier;
    let total = 0;
    let hours = 0;

    ZONES.forEach((zone) => {
      if (selectedZones.has(zone.id)) {
        total += Math.round((zone.price * mult) / 500) * 500;
        hours += zone.hours;
      }
    });

    const ceramicCost = Math.round((CERAMIC_BASE_PRICE * mult) / 500) * 500;
    if (ceramicEnabled) {
      total += ceramicCost;
      hours += 6;
    }

    const daysText =
      hours === 0
        ? "—"
        : hours <= 8
          ? "1 день"
          : hours <= 16
            ? "1–2 дня"
            : hours <= 26
              ? "2–3 дня"
              : "4–5 дней";

    return { cls, mult, total, ceramicCost, daysText };
  };

  const detectMatchingPreset = () => {
    for (const [key, preset] of Object.entries(PRESETS)) {
      if (
        preset.ceramic === ceramicEnabled &&
        preset.zones.length === selectedZones.size &&
        preset.zones.every((z) => selectedZones.has(z))
      ) {
        return key;
      }
    }
    return null;
  };

  const renderConfigurator = () => {
    const { cls, mult, total, ceramicCost, daysText } = getCurrentConfigSummary();

    if (blueprintClassEl) {
      blueprintClassEl.textContent = `СХЕМА КУЗОВА · ${cls.label.toUpperCase()} (TOP VIEW)`;
    }

    if (ceramicAddonPriceEl) {
      ceramicAddonPriceEl.textContent = `+${formatRub(ceramicCost)}`;
    }

    if (ceramicToggle) {
      ceramicToggle.checked = ceramicEnabled;
    }

    // Update SVG zones
    document.querySelectorAll(".car-zone").forEach((el) => {
      const active = selectedZones.has(el.dataset.zone);
      el.classList.toggle("is-selected", active);
      el.setAttribute("aria-pressed", String(active));
    });

    // Update Chips
    if (zoneChipsContainer) {
      zoneChipsContainer.querySelectorAll(".zone-chip").forEach((chip) => {
        const active = selectedZones.has(chip.dataset.zone);
        chip.classList.toggle("is-selected", active);
        chip.setAttribute("aria-pressed", String(active));
      });
    }

    // Update Preset Buttons
    activePreset = detectMatchingPreset();
    document.querySelectorAll("#presetGroup .pill-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.preset === activePreset);
    });

    if (packageBadgeEl) {
      packageBadgeEl.textContent = activePreset
        ? PRESETS[activePreset].label
        : `Индивидуально · ${selectedZones.size} зон`;
    }

    // Render summary list
    if (summaryItemsEl) {
      summaryItemsEl.innerHTML = "";
      if (selectedZones.size === 0 && !ceramicEnabled) {
        const empty = document.createElement("p");
        empty.className = "summary-empty";
        empty.textContent = "Выберите хотя бы одну зону на схеме кузова или добавьте керамику 9H.";
        summaryItemsEl.appendChild(empty);
      } else {
        ZONES.forEach((zone) => {
          if (!selectedZones.has(zone.id)) return;
          const row = document.createElement("div");
          row.className = "summary-item";
          const zPrice = Math.round((zone.price * mult) / 500) * 500;
          row.innerHTML = `<span>${zone.name}</span><strong class="tabular">${formatRub(zPrice)}</strong>`;
          summaryItemsEl.appendChild(row);
        });
        if (ceramicEnabled) {
          const row = document.createElement("div");
          row.className = "summary-item";
          row.innerHTML = `<span>Керамика 9H + Антидождь</span><strong class="tabular">${formatRub(ceramicCost)}</strong>`;
          summaryItemsEl.appendChild(row);
        }
      }
    }

    if (totalPriceEl) totalPriceEl.textContent = formatRub(total);
    if (totalDurationEl) totalDurationEl.textContent = daysText;
  };

  const toggleZone = (zoneId) => {
    if (selectedZones.has(zoneId)) {
      selectedZones.delete(zoneId);
    } else {
      selectedZones.add(zoneId);
    }
    renderConfigurator();
  };

  if (zoneChipsContainer) {
    ZONES.forEach((zone) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "zone-chip";
      chip.dataset.zone = zone.id;
      chip.textContent = zone.name;
      chip.addEventListener("click", () => toggleZone(zone.id));
      zoneChipsContainer.appendChild(chip);
    });
  }

  document.querySelectorAll(".car-zone").forEach((el) => {
    el.addEventListener("click", () => toggleZone(el.dataset.zone));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleZone(el.dataset.zone);
      }
    });
  });

  document.querySelectorAll("#carClassGroup .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeClass = btn.dataset.class;
      document.querySelectorAll("#carClassGroup .seg-btn").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      renderConfigurator();
    });
  });

  document.querySelectorAll("#presetGroup .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = PRESETS[btn.dataset.preset];
      if (!preset) return;
      selectedZones = new Set(preset.zones);
      ceramicEnabled = preset.ceramic;
      renderConfigurator();
    });
  });

  ceramicToggle?.addEventListener("change", (e) => {
    ceramicEnabled = e.target.checked;
    renderConfigurator();
  });

  renderConfigurator();

  /* =========================================================
     4. 2D CANVAS HYDROPHOBIC LAB (LOTUS EFFECT @ 60 FPS)
  ========================================================= */
  const hydroCanvas = document.getElementById("hydroCanvas");
  const hydroSplashBtn = document.getElementById("hydroSplashBtn");

  if (hydroCanvas) {
    const ctx = hydroCanvas.getContext("2d");
    const droplets = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = true;
    let animId = null;

    const resizeCanvas = () => {
      const rect = hydroCanvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      hydroCanvas.width = Math.max(1, Math.floor(width * dpr));
      hydroCanvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnDrop = (x, y, radius, vx = 0, vy = 0) => {
      if (droplets.length > 150) droplets.shift();
      droplets.push({
        x,
        y,
        r: radius,
        vx: vx + (Math.random() - 0.5) * 0.4,
        vy: vy + Math.random() * 0.35,
        wobble: Math.random() * Math.PI * 2,
        slip: 0.92 + Math.random() * 0.18
      });
    };

    const seedInitialDrops = () => {
      for (let i = 0; i < 24; i += 1) {
        spawnDrop(
          Math.random() * Math.max(width, 300),
          Math.random() * Math.max(height, 200),
          3.5 + Math.random() * 6
        );
      }
    };

    resizeCanvas();
    seedInitialDrops();
    window.addEventListener("resize", resizeCanvas);

    let lastPointer = null;
    const handlePointer = (clientX, clientY) => {
      const rect = hydroCanvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const vx = lastPointer ? (x - lastPointer.x) * 0.08 : 0;
      const vy = lastPointer ? (y - lastPointer.y) * 0.08 : 0;
      lastPointer = { x, y };

      for (let i = 0; i < 2; i += 1) {
        spawnDrop(
          x + (Math.random() - 0.5) * 26,
          y + (Math.random() - 0.5) * 26,
          3 + Math.random() * 5.5,
          vx,
          vy
        );
      }

      // Repel nearby drops smoothly (lotus effect)
      for (let i = 0; i < droplets.length; i += 1) {
        const d = droplets[i];
        const dx = d.x - x;
        const dy = d.y - y;
        const distSq = dx * dx + dy * dy;
        if (distSq > 1 && distSq < 3600) {
          const dist = Math.sqrt(distSq);
          const force = (60 - dist) / 60;
          d.vx += (dx / dist) * force * 0.65;
          d.vy += (dy / dist) * force * 0.65 + 0.12;
        }
      }
    };

    hydroCanvas.addEventListener("pointermove", (e) => handlePointer(e.clientX, e.clientY));
    hydroCanvas.addEventListener("pointerdown", (e) => {
      lastPointer = null;
      handlePointer(e.clientX, e.clientY);
    });
    hydroCanvas.addEventListener("pointerleave", () => {
      lastPointer = null;
    });

    hydroSplashBtn?.addEventListener("click", () => {
      for (let i = 0; i < 36; i += 1) {
        spawnDrop(
          Math.random() * width,
          Math.random() * (height * 0.55),
          4 + Math.random() * 7.5,
          (Math.random() - 0.5) * 1.4,
          0.4 + Math.random() * 1.2
        );
      }
    });

    const drawDroplet = (d) => {
      ctx.save();
      ctx.translate(d.x, d.y);

      // Soft contact shadow
      ctx.beginPath();
      ctx.ellipse(1.2, d.r * 0.25, d.r * 1.04, d.r * 0.88, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(4, 12, 9, 0.42)";
      ctx.fill();

      // Spherical bead body
      const grad = ctx.createRadialGradient(-d.r * 0.3, -d.r * 0.32, d.r * 0.1, 0, 0, d.r);
      grad.addColorStop(0, "rgba(246, 244, 239, 0.58)");
      grad.addColorStop(0.45, "rgba(184, 147, 90, 0.22)");
      grad.addColorStop(0.85, "rgba(24, 64, 49, 0.48)");
      grad.addColorStop(1, "rgba(246, 244, 239, 0.42)");

      ctx.beginPath();
      ctx.arc(0, 0, d.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Specular glint
      ctx.beginPath();
      ctx.arc(-d.r * 0.34, -d.r * 0.34, Math.max(1.1, d.r * 0.24), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.fill();

      // Bottom caustic rim
      ctx.beginPath();
      ctx.arc(0, 0, d.r * 0.84, 0.3, Math.PI - 0.3);
      ctx.strokeStyle = "rgba(184, 147, 90, 0.5)";
      ctx.lineWidth = 0.9;
      ctx.stroke();

      ctx.restore();
    };

    const tick = () => {
      if (!isVisible) {
        animId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Subtle hydrophobic grid sheen
      ctx.strokeStyle = "rgba(246, 244, 239, 0.04)";
      ctx.lineWidth = 1;
      for (let gx = 48; gx < width; gx += 72) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }

      for (let i = droplets.length - 1; i >= 0; i -= 1) {
        const d = droplets[i];
        d.wobble += 0.07;

        // Larger beads overcome static friction and slide fast
        const gravity = d.r > 5.2 ? 0.065 * (d.r * 0.24) : 0.014;
        d.vy += gravity * d.slip;
        d.vx *= 0.975;
        d.vy *= 0.992;

        d.x += d.vx + Math.sin(d.wobble) * (d.r > 5.5 ? 0.14 : 0.02);
        d.y += d.vy;

        // Merge with adjacent beads
        for (let j = i - 1; j >= 0; j -= 1) {
          const other = droplets[j];
          const dx = other.x - d.x;
          const dy = other.y - d.y;
          const minDist = (d.r + other.r) * 0.78;
          if (dx * dx + dy * dy < minDist * minDist) {
            const newArea = d.r * d.r + other.r * other.r;
            other.r = Math.min(14.5, Math.sqrt(newArea));
            other.vy = Math.max(other.vy, d.vy) + 0.15;
            droplets.splice(i, 1);
            break;
          }
        }

        if (!droplets[i]) continue;

        if (d.y - d.r > height + 12 || d.x < -20 || d.x > width + 20) {
          droplets.splice(i, 1);
          continue;
        }

        drawDroplet(d);
      }

      // Maintain subtle ambient mist beads
      if (droplets.length < 18 && Math.random() < 0.06) {
        spawnDrop(Math.random() * width, 10 + Math.random() * (height * 0.3), 3 + Math.random() * 4);
      }

      animId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible && !animId) {
        animId = requestAnimationFrame(tick);
      }
    });
    observer.observe(hydroCanvas);
    animId = requestAnimationFrame(tick);
  }

  /* =========================================================
     5. PAYMENT ERROR FLOW (400MS SPINNER -> ERR_PAYMENT_GATEWAY_503)
     AND BOOKING MODAL
  ========================================================= */
  const paymentSpinner = document.getElementById("paymentSpinner");
  const paymentErrorModal = document.getElementById("paymentErrorModal");
  const paymentContextLabel = document.getElementById("paymentContextLabel");
  const errorRetryBtn = document.getElementById("errorRetryBtn");
  const errorSwitchToBooking = document.getElementById("errorSwitchToBooking");

  const bookingModal = document.getElementById("bookingModal");
  const bookingSummaryChip = document.getElementById("bookingSummaryChip");
  const bookingFormState = document.getElementById("bookingFormState");
  const bookingSuccessState = document.getElementById("bookingSuccessState");
  const bookingForm = document.getElementById("bookingForm");
  const bookingFormError = document.getElementById("bookingFormError");
  const bookingSuccessMessage = document.getElementById("bookingSuccessMessage");

  let lastPaymentActionLabel = "Оплата услуги";
  let bookingContextText = "";

  const openModal = (modalEl) => {
    if (!modalEl) return;
    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = (modalEl) => {
    if (!modalEl) return;
    modalEl.hidden = true;
    if (paymentErrorModal?.hidden && bookingModal?.hidden) {
      document.body.style.overflow = "";
    }
  };

  const triggerPaymentAttempt = (actionLabel) => {
    lastPaymentActionLabel = actionLabel || "Онлайн-бронирование";
    if (!paymentSpinner || !paymentErrorModal) return;

    paymentErrorModal.hidden = true;
    paymentSpinner.hidden = false;
    document.body.style.overflow = "hidden";

    window.setTimeout(() => {
      paymentSpinner.hidden = true;
      if (paymentContextLabel) {
        paymentContextLabel.textContent = lastPaymentActionLabel;
      }
      openModal(paymentErrorModal);
    }, 400);
  };

  document.querySelectorAll("[data-payment-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerPaymentAttempt(btn.dataset.paymentAction);
    });
  });

  errorRetryBtn?.addEventListener("click", () => {
    triggerPaymentAttempt(lastPaymentActionLabel);
  });

  const openBookingWithSummary = (customContext) => {
    const { cls, total } = getCurrentConfigSummary();
    bookingContextText =
      customContext ||
      `${cls.label} · ${packageBadgeEl?.textContent || "Защита кузова"} · ${formatRub(total)}`;

    if (bookingSummaryChip) bookingSummaryChip.textContent = bookingContextText;
    if (bookingFormState) bookingFormState.hidden = false;
    if (bookingSuccessState) bookingSuccessState.hidden = true;
    if (bookingFormError) bookingFormError.hidden = true;
    openModal(bookingModal);
  };

  errorSwitchToBooking?.addEventListener("click", () => {
    closeModal(paymentErrorModal);
    openBookingWithSummary(`Запись без предоплаты (${lastPaymentActionLabel})`);
  });

  document.getElementById("bookWithoutPayBtn")?.addEventListener("click", () => {
    openBookingWithSummary();
  });

  document.querySelectorAll("[data-open-booking]").forEach((btn) => {
    btn.addEventListener("click", () => openBookingWithSummary());
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.closeModal);
      closeModal(target);
    });
  });

  [paymentErrorModal, bookingModal].forEach((modal) => {
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    setDrawerOpen(false);
    closeModal(paymentErrorModal);
    closeModal(bookingModal);
  });

  bookingForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameVal = document.getElementById("clientName")?.value.trim() || "";
    const phoneVal = document.getElementById("clientPhone")?.value.trim() || "";
    const carVal = document.getElementById("clientCar")?.value.trim() || "";
    const digits = phoneVal.replace(/\D/g, "");

    if (nameVal.length < 2 || digits.length < 10) {
      if (bookingFormError) bookingFormError.hidden = false;
      return;
    }

    if (bookingFormError) bookingFormError.hidden = true;
    if (bookingFormState) bookingFormState.hidden = true;
    if (bookingSuccessState) bookingSuccessState.hidden = false;

    if (bookingSuccessMessage) {
      const carPart = carVal ? ` для ${carVal}` : "";
      bookingSuccessMessage.textContent = `${nameVal}, заявка${carPart} (${bookingContextText}) передана мастеру-приёмщику. Мы перезвоним на ${phoneVal} в течение 15 минут.`;
    }
    bookingForm.reset();
  });
})();
