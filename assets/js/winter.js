(function () {
  "use strict";

  if (!document.body || document.getElementById("winterSnowLayer")) return;
  const month = new Date().getMonth(); if (month === 11 || month === 0 || month === 1) document.body.classList.add("winter-season");
  const reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.id = "winterSnowLayer";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;";
  document.body.insertBefore(canvas, document.body.firstChild);

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx || reduceMotion) {
    canvas.style.display = "none";
    return;
  }

  let width = 0;
  let height = 0;
  let ratio = 1;
  let flakes = [];
  let frameId = 0;
  let active = false;
  let lastFrame = 0;

  function nightModeEnabled() {
    let mode = "auto";
    try {
      mode = localStorage.getItem("hayerov_theme_mode") || "auto";
    } catch (_) {}

        if (mode === "light" || document.body.classList.contains("light")) return true;
    if (mode === "dark") return true;

    const config = window.HAYEROV_CONFIG || {};
    const dayStart = Number.isFinite(Number(config.dayStartHour)) ? Number(config.dayStartHour) : 6;
    const nightStart = Number.isFinite(Number(config.nightStartHour)) ? Number(config.nightStartHour) : 18;
    const hour = new Date().getHours();
    return true;
  }

  function makeFlake(randomY) {
    const radius = 0.8 + Math.random() * 2.4;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -radius - Math.random() * 40,
      radius,
      speed: 0.42 + Math.random() * 1.25,
      drift: (Math.random() - 0.5) * 0.65,
      wind: 0.6 + Math.random() * 1.25,
      phase: Math.random() * Math.PI * 2,
      sway: 0.45 + Math.random() * 1.8,
      alpha: 0.28 + Math.random() * 0.58,
      shape: Math.random() > 0.64 ? "crystal" : (Math.random() > 0.52 ? "soft" : "flake")
    };
  }

  function resize() {
    ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.min(175, Math.max(38, Math.round((width * height) / 16500)));
    flakes = Array.from({ length: count }, () => makeFlake(true));
  }

  function drawCrystal(flake, time, wind) {
    const size = flake.radius * 2.05;
    const sway = Math.sin(time * 0.0007 + flake.phase) * 0.28;
    ctx.save();
    ctx.translate(flake.x, flake.y);
    ctx.rotate(flake.phase + sway + wind * 0.07);
    ctx.strokeStyle = (document.body.classList.contains("light") ? "rgba(110, 175, 230, " : "rgba(246, 251, 255, ") + flake.alpha + ")";
    ctx.lineWidth = Math.max(0.55, flake.radius * 0.27);
    ctx.lineCap = "round";
    ctx.beginPath();

    for (let arm = 0; arm < 6; arm++) {
      const angle = (Math.PI * 2 * arm) / 6;
      const x = Math.cos(angle);
      const y = Math.sin(angle);
      ctx.moveTo(0, 0);
      ctx.lineTo(x * size, y * size);

      const branchStart = size * 0.48;
      const branchLength = size * 0.28;
      for (const side of [-1, 1]) {
        const bx = x * branchStart;
        const by = y * branchStart;
        const branchAngle = angle + side * 0.78;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(branchAngle) * branchLength, by + Math.sin(branchAngle) * branchLength);
      }
    }

    ctx.stroke();
    ctx.restore();
  }

  function drawFlake(flake, time, wind) {
    if (flake.shape === "crystal") {
      drawCrystal(flake, time, wind);
      return;
    }

    const pulse = 0.88 + Math.sin(time * 0.0014 + flake.phase) * 0.12;
    const r = flake.radius * pulse;

    if (flake.shape === "soft") {
      ctx.beginPath();
      ctx.fillStyle = (document.body.classList.contains("light") ? "rgba(110, 175, 230, " : "rgba(248, 252, 255, ") + (flake.alpha * 0.68) + ")";
      ctx.shadowColor = document.body.classList.contains("light") ? "rgba(110, 175, 230, 0.55)" : "rgba(235, 246, 255, 0.7)";
      ctx.shadowBlur = 7;
      ctx.arc(flake.x, flake.y, r * 1.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      return;
    }

    // Small stylized six-point flakes, not emoji characters.
    ctx.save();
    ctx.translate(flake.x, flake.y);
    ctx.rotate(flake.phase + Math.sin(time * 0.0008) * 0.2);
    ctx.strokeStyle = (document.body.classList.contains("light") ? "rgba(110, 175, 230, " : "rgba(247, 251, 255, ") + flake.alpha + ")";
    ctx.lineWidth = Math.max(0.55, r * 0.34);
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let arm = 0; arm < 6; arm++) {
      const angle = (Math.PI * 2 * arm) / 6;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * r * 1.5, Math.sin(angle) * r * 1.5);
    }
    ctx.stroke();
    ctx.restore();
  }

  function draw(time) {
    if (!active) return;
    if (time - lastFrame < 28) {
      frameId = requestAnimationFrame(draw);
      return;
    }
    lastFrame = time;
    ctx.clearRect(0, 0, width, height);

    // Gentle wind changes direction; snow travels in irregular diagonal paths.
    const wind = Math.sin(time * 0.00022) * 1.1 + Math.sin(time * 0.00057) * 0.44;

    flakes.forEach((flake) => {
      flake.phase += 0.003;
      flake.x += flake.drift + wind * flake.wind * 0.25 +
        Math.sin(time * 0.0009 + flake.phase) * flake.sway * 0.14;
      flake.y += flake.speed;

      if (flake.y > height + 12) Object.assign(flake, makeFlake(false));
      if (flake.x > width + 12) flake.x = -10;
      if (flake.x < -12) flake.x = width + 10;

      drawFlake(flake, time, wind);
    });

    frameId = requestAnimationFrame(draw);
  }

  function stopSnow() {
    active = false;
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    ctx.clearRect(0, 0, width, height);
    canvas.style.display = "none";
  }

  function startSnow() {
    if (active) return;
    active = true;
    canvas.style.display = "block";
    resize();
    lastFrame = 0;
    frameId = requestAnimationFrame(draw);
  }

  function syncSeason() {
    if (nightModeEnabled()) startSnow();
    else stopSnow();
  }

  resize();
  syncSeason();
  window.addEventListener("resize", resize, { passive: true });
  document.getElementById("themeToggle")?.addEventListener("click", syncSeason);

  new MutationObserver(syncSeason).observe(document.body, {
    attributes: true,
    attributeFilter: ["class"]
  });

  window.setInterval(syncSeason, 60000);
})();
(function () {
  "use strict";

  const I18N = {
    hy: {
      home: "Գլխավոր",
      series: "Սերիալներ",
      channels: "Ալիքներ",
      telegram: "Telegram",
      advertising: "Գովազդ",
      contact: "Կապ",
      about: "Մեր մասին",
      searchPlaceholder: "Որոնել սերիալներ և ալիքներ...",
      days: "Օր",
      hours: "Ժամ",
      minutes: "Րոպե",
      seconds: "Վայրկյան",
      support: "Աջակցել կայքին",
      footerNav: "Բաժիններ",
      footerInfo: "Տեղեկություն",
      footerTime: "Ժամանակ",
      footerDesc: "Հայկական սերիալներ և ուղիղ հեռուստաալիքներ առցանց",
      footerCopy: "© Hayerov TV — Բոլոր իրավունքները պաշտպանված են"
    },
    ru: {
      home: "Главная",
      series: "Сериалы",
      channels: "Каналы",
      telegram: "Telegram",
      advertising: "Реклама",
      contact: "Контакты",
      about: "О нас",
      searchPlaceholder: "Поиск сериалов и каналов...",
      days: "Дней",
      hours: "Часов",
      minutes: "Минут",
      seconds: "Секунд",
      support: "Поддержать сайт",
      footerNav: "Разделы",
      footerInfo: "Информация",
      footerTime: "Время",
      footerDesc: "Армянские сериалы и ТВ каналы онлайн",
      footerCopy: "© Hayerov TV — Все права защищены"
    },
    en: {
      home: "Home",
      series: "Series",
      channels: "Channels",
      telegram: "Telegram",
      advertising: "Advertising",
      contact: "Contact",
      about: "About",
      searchPlaceholder: "Search series & channels...",
      days: "Days",
      hours: "Hours",
      minutes: "Min",
      seconds: "Sec",
      support: "Support the site",
      footerNav: "Sections",
      footerInfo: "Information",
      footerTime: "Time",
      footerDesc: "Armenian series and live TV channels online",
      footerCopy: "© Hayerov TV — All rights reserved"
    }
  };

  function getInitialLang() {
    const m = (window.location.pathname || "").match(/^\/(hy|ru|en)(?:\/|$)/i);
    if (m) return m[1].toLowerCase();
    try {
      const saved = localStorage.getItem("hayerov_lang");
      if (saved && I18N[saved]) return saved;
    } catch (_) {}
    return "hy";
  }

  function applyLanguage(lang) {
    const code = I18N[lang] ? lang : "hy";
    const t = I18N[code];
    try {
      localStorage.setItem("hayerov_lang", code);
    } catch (_) {}
    document.documentElement.lang = code;

    document.querySelectorAll('.main-nav a[href="#home"], .drawer-panel a[href="#home"], .footer-links a[href="#home"]').forEach((el) => {
      el.textContent = t.home;
    });
    document.querySelectorAll('.main-nav a[href="#series"], .drawer-panel a[href="#series"], .footer-links a[href="#series"]').forEach((el) => {
      el.textContent = t.series;
    });
    document.querySelectorAll('.main-nav a[href="#channels"], .drawer-panel a[href="#channels"], .footer-links a[href="#channels"]').forEach((el) => {
      el.textContent = t.channels;
    });
    document.querySelectorAll('[data-info-modal="telegram"]').forEach((el) => {
      el.textContent = t.telegram;
    });
    document.querySelectorAll('[data-info-modal="advertising"]').forEach((el) => {
      el.textContent = t.advertising;
    });
    document.querySelectorAll('[data-info-modal="contact"]').forEach((el) => {
      el.textContent = t.contact;
    });
    document.querySelectorAll('[data-info-modal="about"]').forEach((el) => {
      el.textContent = t.about;
    });

    const drawerSearchInput = document.querySelector(".drawer-search-input");
    if (drawerSearchInput) {
      drawerSearchInput.placeholder = t.searchPlaceholder;
      drawerSearchInput.setAttribute("aria-label", t.searchPlaceholder);
    }
    const mainSearchInput = document.getElementById("searchInput");
    if (mainSearchInput) {
      mainSearchInput.placeholder = t.searchPlaceholder;
    }

    document.querySelectorAll(".ny-countdown [data-ny-unit]").forEach((el) => {
      const u = el.getAttribute("data-ny-unit");
      if (u && t[u]) el.textContent = t[u];
    });

    const donateTitle = document.getElementById("donateTitle");
    if (donateTitle) donateTitle.textContent = t.support;
    const donateFloat = document.getElementById("donateFloat");
    if (donateFloat) {
      donateFloat.setAttribute("title", t.support);
      donateFloat.setAttribute("aria-label", t.support);
    }

    const footerHeadings = document.querySelectorAll(".site-footer .footer-heading");
    if (footerHeadings[0]) footerHeadings[0].textContent = t.footerNav;
    if (footerHeadings[1]) footerHeadings[1].textContent = t.footerInfo;
    if (footerHeadings[2]) footerHeadings[2].textContent = t.footerTime;
    const footerDesc = document.querySelector(".site-footer .movie-meta");
    if (footerDesc) footerDesc.textContent = t.footerDesc;
    const footerBottom = document.querySelector(".site-footer .footer-bottom");
    if (footerBottom) footerBottom.textContent = t.footerCopy;

    document.querySelectorAll(".drawer-lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === code);
    });
  }

  window.applyLanguage = applyLanguage;

  function initWinterTopStrip() {
    if (!document.body.classList.contains("winter-season")) return;
    const header = document.querySelector(".site-header");
    if (!header || document.querySelector(".winter-top-strip")) return;

    const strip = document.createElement("div");
    strip.className = "winter-top-strip";
    strip.innerHTML =
      '<div class="winter-santa-flight" aria-hidden="true">' +
      '<svg viewBox="0 0 260 56" width="240" height="50" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<circle class="santa-star" cx="24" cy="12" r="1.8" fill="#ffd970"/>' +
      '<circle class="santa-star" cx="92" cy="9" r="1.5" fill="#fff4b8"/>' +
      '<circle class="santa-star" cx="168" cy="11" r="1.8" fill="#ffd970"/>' +
      '<circle class="santa-star" cx="238" cy="14" r="1.5" fill="#fff4b8"/>' +
      '<g class="santa-sleigh">' +
      '<path d="M16 38 C24 44, 62 44, 72 36" stroke="#f5c542" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M22 36 L26 24 L58 24 L66 32 L22 36 Z" fill="#d62828"/>' +
      '<circle cx="40" cy="18" r="6" fill="#ffd6ba"/>' +
      '<path d="M34 15 Q40 8 47 15 Z" fill="#d62828"/>' +
      '<circle cx="48" cy="14" r="2.2" fill="#ffffff"/>' +
      '<path d="M35 20 Q40 26 45 20" fill="#ffffff"/>' +
      '</g>' +
      '<line x1="66" y1="30" x2="174" y2="27" stroke="#f5c542" stroke-width="1.2" stroke-dasharray="3 2"/>' +
      '<g class="reindeer-1" transform="translate(115,0)">' +
      '<ellipse cx="22" cy="28" rx="11" ry="6" fill="#8d5524"/>' +
      '<circle cx="33" cy="21" r="4.2" fill="#8d5524"/>' +
      '<circle cx="37" cy="21" r="1.6" fill="#e63946"/>' +
      '<path d="M31 17 L28 11 M33 17 L35 11" stroke="#c68642" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line class="deer-leg-a" x1="16" y1="33" x2="12" y2="45" stroke="#6f4119" stroke-width="2.2" stroke-linecap="round"/>' +
      '<line class="deer-leg-b" x1="20" y1="33" x2="23" y2="45" stroke="#6f4119" stroke-width="2.2" stroke-linecap="round"/>' +
      '<line class="deer-leg-b" x1="26" y1="33" x2="24" y2="45" stroke="#6f4119" stroke-width="2.2" stroke-linecap="round"/>' +
      '<line class="deer-leg-a" x1="29" y1="33" x2="34" y2="45" stroke="#6f4119" stroke-width="2.2" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="reindeer-2" transform="translate(168,0)">' +
      '<ellipse cx="22" cy="27" rx="11" ry="6" fill="#9c602b"/>' +
      '<circle cx="33" cy="20" r="4.2" fill="#9c602b"/>' +
      '<circle cx="37" cy="20" r="1.7" fill="#e63946"/>' +
      '<path d="M31 16 L28 10 M33 16 L35 10" stroke="#d49552" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line class="deer-leg-b" x1="16" y1="32" x2="12" y2="44" stroke="#7a481d" stroke-width="2.2" stroke-linecap="round"/>' +
      '<line class="deer-leg-a" x1="20" y1="32" x2="23" y2="44" stroke="#7a481d" stroke-width="2.2" stroke-linecap="round"/>' +
      '<line class="deer-leg-a" x1="26" y1="32" x2="24" y2="44" stroke="#7a481d" stroke-width="2.2" stroke-linecap="round"/>' +
      '<line class="deer-leg-b" x1="29" y1="32" x2="34" y2="44" stroke="#7a481d" stroke-width="2.2" stroke-linecap="round"/>' +
      '</g>' +
      '</svg>' +
      '</div>' +
      '<div class="ny-countdown" aria-live="polite">' +
      '<div class="ny-unit"><span class="ny-num" id="nyDays">00</span><span class="ny-label" data-ny-unit="days">Օր</span></div>' +
      '<div class="ny-unit"><span class="ny-num" id="nyHours">00</span><span class="ny-label" data-ny-unit="hours">Ժամ</span></div>' +
      '<div class="ny-unit"><span class="ny-num" id="nyMinutes">00</span><span class="ny-label" data-ny-unit="minutes">Րոպե</span></div>' +
      '<div class="ny-unit"><span class="ny-num" id="nySeconds">00</span><span class="ny-label" data-ny-unit="seconds">Վայրկյան</span></div>' +
      '</div>';

    header.insertAdjacentElement("afterend", strip);

    function updateCountdown() {
      const now = new Date();
      const target = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
      const diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
      const d = Math.floor(diff / 86400);
      const h = Math.floor((diff % 86400) / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = diff % 60;
      const dEl = document.getElementById("nyDays");
      const hEl = document.getElementById("nyHours");
      const mEl = document.getElementById("nyMinutes");
      const sEl = document.getElementById("nySeconds");
      if (dEl) dEl.textContent = String(d).padStart(2, "0");
      if (hEl) hEl.textContent = String(h).padStart(2, "0");
      if (mEl) mEl.textContent = String(m).padStart(2, "0");
      if (sEl) sEl.textContent = String(s).padStart(2, "0");
    }
    updateCountdown();
    window.setInterval(updateCountdown, 1000);
  }

  function initDrawerControls() {
    const panel = document.querySelector(".drawer-panel");
    if (!panel) return;

    if (!panel.querySelector(".drawer-search-box")) {
      const searchBox = document.createElement("div");
      searchBox.className = "drawer-search-box";
      searchBox.innerHTML =
        '<input type="search" class="drawer-search-input" placeholder="Որոնել սերիալներ և ալիքներ..." autocomplete="off">' +
        '<div class="drawer-search-results"></div>';

      const head = panel.querySelector(".drawer-head");
      if (head) head.insertAdjacentElement("afterend", searchBox);
      else panel.prepend(searchBox);

      const input = searchBox.querySelector(".drawer-search-input");
      const resultsBox = searchBox.querySelector(".drawer-search-results");

      input.addEventListener("input", function () {
        const q = (input.value || "").trim().toLowerCase();
        const mainInput = document.getElementById("searchInput");
        if (mainInput) {
          mainInput.value = input.value;
          mainInput.dispatchEvent(new Event("input", { bubbles: true }));
        }
        if (!q) {
          resultsBox.innerHTML = "";
          return;
        }
        const matches = [];
        document.querySelectorAll(".media-card, .channel-card, [data-title]").forEach((card) => {
          const title = (card.getAttribute("data-title") || card.textContent || "").trim();
          if (title && title.toLowerCase().includes(q) && matches.length < 8) {
            matches.push({ title: title.slice(0, 60), el: card });
          }
        });
        resultsBox.innerHTML = "";
        matches.forEach((item) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "drawer-search-result-item";
          btn.textContent = item.title;
          btn.addEventListener("click", function () {
            item.el.click();
          });
          resultsBox.appendChild(btn);
        });
      });
    }

    if (!panel.querySelector(".drawer-lang-switcher")) {
      const switcher = document.createElement("div");
      switcher.className = "drawer-lang-switcher";
      switcher.innerHTML =
        '<button type="button" class="drawer-lang-btn" data-lang="hy">🇦🇲 AM</button>' +
        '<button type="button" class="drawer-lang-btn" data-lang="ru">🇷🇺 RU</button>' +
        '<button type="button" class="drawer-lang-btn" data-lang="en">🇺🇸 EN</button>';
      panel.appendChild(switcher);

      switcher.querySelectorAll(".drawer-lang-btn").forEach((btn) => {
        btn.addEventListener("click", function () {
          const lang = btn.getAttribute("data-lang") || "hy";
          try {
            history.pushState(null, "", "/" + lang);
          } catch (_) {}
          applyLanguage(lang);
        });
      });
    }
  }

  function initProtection() {
    document.addEventListener("contextmenu", function (e) {
      e.preventDefault();
    });
    document.addEventListener("dragstart", function (e) {
      e.preventDefault();
    });
    document.addEventListener("copy", function (e) {
      const tag = e.target && e.target.tagName;
      if (tag !== "INPUT" && tag !== "TEXTAREA") e.preventDefault();
    });
    document.addEventListener("cut", function (e) {
      const tag = e.target && e.target.tagName;
      if (tag !== "INPUT" && tag !== "TEXTAREA") e.preventDefault();
    });
    document.addEventListener("keydown", function (e) {
      const tag = e.target && e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.ctrlKey || e.metaKey) {
        const k = (e.key || "").toLowerCase();
        if (k === "c" || k === "s" || k === "u" || k === "a") {
          e.preventDefault();
        }
      }
    });
  }

  initWinterTopStrip();
  initDrawerControls();
  applyLanguage(getInitialLang());
  initProtection();
})();
