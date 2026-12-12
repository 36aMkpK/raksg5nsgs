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
  const LANG_KEY = "site_lang";
const SERIES_TITLES = { "Վերջին գամբիտ": { hy: "Վերջին գամբիտ", ru: "Последний гамбит", en: "The Last Gambit" }, "Կայսրության թևերը": { hy: "Կայսրության թևերը", ru: "Крылья империи", en: "Wings of the Empire" }, "Հաշվեհարդար": { hy: "Հաշվեհարդար", ru: "Расплата", en: "Reckoning" }, "Վենդետա": { hy: "Վենդետա", ru: "Вендетта", en: "Vendetta" }, "Լուսե": { hy: "Լուսե", ru: "Лусе", en: "Luse" } }; function translateSeriesTitle(title, lang) { const raw = String(title || "").trim(); if (!raw) return raw; if (SERIES_TITLES[raw]) return SERIES_TITLES[raw][lang] || raw; for (const key in SERIES_TITLES) { const entry = SERIES_TITLES[key]; if (entry.hy === raw || entry.ru === raw || entry.en === raw) return entry[lang] || entry.hy; } return raw; } const I18N = {
    hy: {
    navHome: "Գլխավոր",
    navSeries: "Սերիալներ",
    navChannels: "Հեռուստաալիքներ", navMovies: "Ֆիլմեր", navCartoons: "Մուլտֆիլմեր",
    sectionSeries: "Սերիալներ",
    sectionChannels: "Հեռուստաալիքներ",
    filterAll: "Բոլորը",
    filterGeneral: "Ընդհանուր",
    filterSports: "Սպորտային",
    filterEntertainment: "Ժամանցային",
    footerSections: "Բաժիններ",
    footerInfo: "Տեղեկություն",
    footerTime: "Ժամանակ",
    footerDesc: "Անվճար հայկական սերիալներ և ուղիղ հեռուստաալիքներ բարձր որակով։",
    modalAbout: "Մեր մասին",
    modalContact: "Կապ",
    modalAds: "Գովազդ",
    searchPlaceholder: "Որոնել սերիալ կամ ալիք...",
    noResults: "Արդյունքներ չեն գտնվել",
    supportLabel: "Աջակցել կայքին",
    supportBtn: "Աջակցել",
    nyDays: "Ամանորին մնաց՝ {days} օր",
    typeSeries: "Սերիալ",
    typeChannel: "Հեռուստաալիք", typeMovie: "Ֆիլմ", typeCartoon: "Մուլտֆիլմ",
nyToday: "Շնորհավոր Ամանոր",
    backAllChannels: "← Բոլոր ալիքները",
    backAllSeries: "← Բոլոր սերիալները",
    otherChannels: "Այլ հեռուստաալիքներ",
    otherSeries: "Այլ սերիալներ",
    share: "Կիսվել",
    copyLink: "Պատճենել հղումը",
    watch: "Դիտել",
    catMovies: "Ֆիլմեր",
    catGeneral: "Ընդհանուր",
    catSports: "Սպորտային",
    catEntertainment: "Ժամանցային",
    episodeWord: "սերիա",
    episodesTitle: "Սերիաներ",
    liveLabel: "Ուղիղ եթեր",
    closeLabel: "Փակել", donateTitle: "Աջակցել Hayerov TV-ին", donateDesc: "Ձեր աջակցությունը օգնում է պահպանել և զարգացնել հարթակը։", donateFooterNote: "Շնորհակալություն աջակցության համար", donateCopy: "Պատճենել", donateFloat: "Աջակցել", telegramLabel: "Telegram", supportBot: "Աջակցության բոտ", adsDepartment: "Գովազդի բաժին", adsPlatformTitle: "Գովազդներ մեր հարթակում", detailsUpper: "ՄԱՆՐԱՄԱՍՆԵՐ", seoTitle: "Hayerov TV — Հայկական հեռուստաալիքներ և սերիալներ առցանց", seoDescription: "Դիտեք հայկական հեռուստաալիքներ և սերիալներ առցանց՝ անվճար և բարձր որակով։"
      
  },
  ru: {
    navHome: "Главная",
    navSeries: "Сериалы",
    navChannels: "Телеканалы", navMovies: "Фильмы", navCartoons: "Мультфильмы",
    sectionSeries: "Сериалы",
    sectionChannels: "Телеканалы",
    filterAll: "Все",
    filterGeneral: "Общие",
    filterSports: "Спортивные",
    filterEntertainment: "Развлекательные",
    footerSections: "Разделы",
    footerInfo: "Информация",
    footerTime: "Время",
    footerDesc: "Бесплатные армянские сериалы и прямые телеканалы в высоком качестве.",
    modalAbout: "О нас",
    modalContact: "Контакты",
    modalAds: "Реклама",
    searchPlaceholder: "Поиск сериала или канала...",
    noResults: "Ничего не найдено",
    supportLabel: "Поддержать сайт",
    supportBtn: "Поддержать",
    nyDays: "До Нового года: {days} дн.",
    typeSeries: "Сериал",
    typeChannel: "Телеканал", typeMovie: "Фильм", typeCartoon: "Мультфильм",
    nyToday: "С Новым годом",
    backAllChannels: "← Все каналы",
    backAllSeries: "← Все сериалы",
    otherChannels: "Другие каналы",
    otherSeries: "Другие сериалы",
    share: "Поделиться",
    copyLink: "Копировать ссылку",
    watch: "Смотреть",
    catMovies: "Фильмы",
    catGeneral: "Общий",
    catSports: "Спортивный",
    catEntertainment: "Развлекательный",
    episodeWord: "серий",
    episodesTitle: "Серии",
    liveLabel: "Прямой эфир",
    closeLabel: "Закрыть", donateTitle: "Поддержать Hayerov TV", donateDesc: "Ваша поддержка помогает поддерживать и развивать платформу.", donateFooterNote: "Спасибо за вашу поддержку", donateCopy: "Копировать", donateFloat: "Поддержать", telegramLabel: "Telegram", supportBot: "Бот поддержки", adsDepartment: "Отдел рекламы", adsPlatformTitle: "Реклама на нашей платформе", detailsUpper: "ПОДРОБНЕЕ", seoTitle: "Hayerov TV — Армянские телеканалы и сериалы онлайн", seoDescription: "Смотрите армянские телеканалы и сериалы онлайн бесплатно и в хорошем качестве."
  },
  en: {
    navHome: "Home",
    navSeries: "Series",
    navChannels: "TV Channels", navMovies: "Movies", navCartoons: "Cartoons",
    sectionSeries: "Series",
    sectionChannels: "TV Channels",
    filterAll: "All",
    filterGeneral: "General",
    filterSports: "Sports",
    filterEntertainment: "Entertainment",
    footerSections: "Sections",
    footerInfo: "Information",
    footerTime: "Time",
    footerDesc: "Free Armenian series and live TV channels in high quality.",
    modalAbout: "About Us",
    modalContact: "Contact",
    modalAds: "Advertising",
    searchPlaceholder: "Search series or channel...",
    noResults: "No results found",
    supportLabel: "Support the site",
    supportBtn: "Support",
    nyDays: "New Year in: {days} days",
    typeSeries: "Series",
    typeChannel: "TV Channel", typeMovie: "Movie", typeCartoon: "Cartoon",
    nyToday: "Happy New Year",
    backAllChannels: "← All channels",
    backAllSeries: "← All series",
    otherChannels: "Other channels",
    otherSeries: "Other series",
    share: "Share",
    copyLink: "Copy link",
    watch: "Watch",
    catMovies: "Movies",
    catGeneral: "General",
    catSports: "Sports",
    catEntertainment: "Entertainment",
    episodeWord: "episodes",
    episodesTitle: "Episodes",
    liveLabel: "Live",
    closeLabel: "Close", donateTitle: "Support Hayerov TV", donateDesc: "Your support helps maintain and grow the platform.", donateFooterNote: "Thank you for your support", donateCopy: "Copy", donateFloat: "Support", telegramLabel: "Telegram", supportBot: "Support Bot", adsDepartment: "Advertising Department", adsPlatformTitle: "Advertising on our platform", detailsUpper: "DETAILS", seoTitle: "Hayerov TV — Armenian TV Channels & Series Online", seoDescription: "Watch Armenian TV channels and series online free in high quality."
  }
};

function getInitialLang() {
  try {
    const qp = new URLSearchParams(window.location.search).get("lang"); if (qp && I18N[qp]) return qp; const pathMatch = (window.location.pathname || "").match(/^\/(hy|ru|en)(\/|$)/); if (pathMatch && I18N[pathMatch[1]]) { localStorage.setItem("hayerov_lang", pathMatch[1]); localStorage.setItem(LANG_KEY, pathMatch[1]); return pathMatch[1]; } const saved = localStorage.getItem("hayerov_lang") || localStorage.getItem(LANG_KEY);
    if (saved && I18N[saved]) return saved;
  } catch (e) {}
  return "hy";
}
let currentLang = getInitialLang();
  
function getNyDaysRemaining() {
  const now = new Date();
  if (now.getMonth() === 0 && now.getDate() === 1) return 0;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const jan1 = new Date(now.getFullYear() + 1, 0, 1);
  return Math.max(1, Math.round((jan1 - today) / 86400000));
}

function updateFooterDateLocalized(lang) { const el = document.querySelector("#footerDate"); if (!el) return; const code = lang === "ru" ? "ru-RU" : (lang === "en" ? "en-US" : "hy-AM"); const raw = new Intl.DateTimeFormat(code, { weekday: "long", month: "long", day: "numeric" }).format(new Date()); const next = raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : ""; if (next && el.textContent !== next) el.textContent = next; } function updateFooterNyDays(lang) {
  const card = document.querySelector(".footer-clock-card");
  if (!card) return;
  let el = document.getElementById("footerNyDays");
  if (!el) {
    el = document.createElement("div");
    el.className = "footer-ny-days";
    el.id = "footerNyDays";
    card.appendChild(el);
  }
  const t = I18N[lang] || I18N.hy;
  const now = new Date();
  if (now.getMonth() === 0 && now.getDate() === 1) {
    el.textContent = t.nyToday;
  } else {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const jan1 = new Date(now.getFullYear() + 1, 0, 1);
    const daysLeft = Math.max(1, Math.round((jan1 - today) / 86400000));
    el.textContent = t.nyDays.replace("{days}", String(daysLeft));
  }
}

function applyLanguage(lang) {
  const code = I18N[lang] ? lang : "hy";
  const t = I18N[code];
  currentLang = code;
  document.documentElement.lang = code; if (t.seoTitle) { document.title = t.seoTitle; const ogTitle = document.querySelector('meta[property="og:title"]'); if (ogTitle) ogTitle.setAttribute("content", t.seoTitle); } if (t.seoDescription) { const metaDesc = document.querySelector('meta[name="description"]'); if (metaDesc) metaDesc.setAttribute("content", t.seoDescription); const ogDesc = document.querySelector('meta[property="og:description"]'); if (ogDesc) ogDesc.setAttribute("content", t.seoDescription); } if (document.body && !document.body.dataset.channelSlug) { document.querySelectorAll(".slide-title, .movie-title, h1, .hero-title, .watch-title, .landing-title").forEach((el) => { const cur = (el.textContent || "").trim(); if (!cur) return; if (!el.dataset.origTitle) el.dataset.origTitle = cur; const translated = translateSeriesTitle(el.dataset.origTitle, code); if (translated !== cur) el.textContent = translated; }); } const donateTitleEl = document.querySelector("#donateTitle"); if (donateTitleEl) donateTitleEl.textContent = t.donateTitle; const donateDescEl = document.querySelector("#donateDesc"); if (donateDescEl) donateDescEl.textContent = t.donateDesc; const donateFooterEl = document.querySelector("#donateFooterNote"); if (donateFooterEl) donateFooterEl.textContent = t.donateFooterNote; document.querySelectorAll("#donateOverlay .donate-copy, .donate-copy").forEach((el) => { el.setAttribute("title", t.donateCopy); el.setAttribute("aria-label", t.donateCopy); }); const donateFloatEl = document.querySelector("#donateFloat"); if (donateFloatEl) { if (donateFloatEl.children.length === 0) { donateFloatEl.textContent = t.donateFloat; } else { const labelSpan = donateFloatEl.querySelector("span"); if (labelSpan) labelSpan.textContent = t.donateFloat; donateFloatEl.setAttribute("aria-label", t.donateFloat); donateFloatEl.setAttribute("title", t.donateFloat); } } const infoAdMap = [ [["Մեր մասին", "О нас", "About Us"], t.modalAbout], [["Կապ", "Контакты", "Contact"], t.modalContact], [["Գովազդ", "Реклама", "Advertising"], t.modalAds], [["Telegram"], t.telegramLabel], [["Աջակցության բոտ", "Бот поддержки", "Support Bot"], t.supportBot], [["Գովազդի բաժին", "Отдел рекламы", "Advertising Department"], t.adsDepartment], [["Գովազդներ մեր հարթակում", "Реклама на нашей платформе", "Advertising on our platform"], t.adsPlatformTitle], [["ՄԱՆՐԱՄԱՍՆԵՐ", "ПОДРОБНЕЕ", "DETAILS"], t.detailsUpper] ]; document.querySelectorAll("#infoOverlay *, #advertising *").forEach((el) => { if (el.children.length === 0) { const cur = (el.textContent || "").trim(); if (!cur) return; if (!el.dataset.origText) el.dataset.origText = cur; const orig = el.dataset.origText; for (let i = 0; i < infoAdMap.length; i++) { if (infoAdMap[i][0].includes(orig) || infoAdMap[i][0].includes(cur)) { el.textContent = infoAdMap[i][1]; break; } } } });
  try { localStorage.setItem(LANG_KEY, code); } catch (e) {}
 localStorage.setItem("hayerov_lang", code);
  document.querySelectorAll(".drawer-lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === code);
  });
    const drawerNav = document.querySelector(".drawer-nav"); if (drawerNav) { const cls = (drawerNav.querySelector("a") && drawerNav.querySelector("a").className) || "drawer-link"; const tgLink = drawerNav.querySelector('a[href*="t.me"], a[href*="telegram"]'); if (!drawerNav.querySelector('a[href="#moviesSection"]')) { const a = document.createElement("a"); a.className = cls; a.setAttribute("href", "#moviesSection"); if (tgLink) drawerNav.insertBefore(a, tgLink); else drawerNav.appendChild(a); } if (!drawerNav.querySelector('a[href="#cartoonsSection"]')) { const a = document.createElement("a"); a.className = cls; a.setAttribute("href", "#cartoonsSection"); if (tgLink) drawerNav.insertBefore(a, tgLink); else drawerNav.appendChild(a); } }
  document.querySelectorAll(".nav-links a, .drawer-nav a, .drawer-link, .drawer-link, .footer-links a[href^='#'], .footer-links a[href*='#home'], .footer-links a[href*='#series'], .footer-links a[href*='#channels']").forEach((a) => {
    const href = (a.getAttribute("href") || "").toLowerCase();
    if (href === "#" || href === "#top" || href.includes("#home") || href === "index.html") a.textContent = t.navHome;
    else if (href.includes("series")) a.textContent = t.navSeries;
    else if (href.includes("channel")) a.textContent = t.navChannels; else if (href.includes("movies")) a.textContent = t.navMovies; else if (href.includes("cartoons")) a.textContent = t.navCartoons; else if (href.includes("t.me") || href.includes("telegram")) a.textContent = "Telegram"; else if (href.includes("t.me") || href.includes("telegram")) a.textContent = "Telegram";
  });

  const seriesTitle = document.querySelector("#series .section-title, .series-section .section-title");
  if (seriesTitle) seriesTitle.textContent = t.sectionSeries;
  const channelsTitle = document.querySelector("#channels .section-title, .channels-section .section-title");
  if (channelsTitle) channelsTitle.textContent = t.sectionChannels;

  document.querySelectorAll(".filter-pill, [data-cat], [data-category], [data-channel-filter]").forEach((btn) => {
    const cat = (btn.dataset.cat || btn.dataset.category || btn.dataset.channelFilter || "").toLowerCase();
    if (cat === "all") btn.textContent = t.filterAll;
    else if (cat === "general") btn.textContent = t.filterGeneral;
    else if (cat === "sports" || cat === "sport") btn.textContent = t.filterSports;
    else if (cat === "entertainment") btn.textContent = t.filterEntertainment;
  });

  const footerTitles = document.querySelectorAll(".footer-col-title, .footer-heading, .site-footer h4, .site-footer h3");
  if (footerTitles[0]) footerTitles[0].textContent = t.footerSections;
  if (footerTitles[1]) footerTitles[1].textContent = t.footerInfo;
  if (footerTitles[2]) footerTitles[2].textContent = t.footerTime;

  const footerDesc = document.querySelector(".footer-desc, .footer-brand p");
  if (footerDesc) footerDesc.textContent = t.footerDesc; document.querySelectorAll(".site-footer .footer-grid > div:first-child p, .site-footer .movie-meta").forEach((el) => { el.textContent = code === "ru" ? "Удобная и современная платформа армянских сериалов и телеканалов." : code === "en" ? "A convenient and modern platform for Armenian series and TV channels." : "Հայկական սերիալների և հեռուստաալիքների հարմար ու ժամանակակից հարթակ:"; }); document.querySelectorAll("#advertising h3").forEach((el) => { el.textContent = t.adsPlatformTitle; }); document.querySelectorAll("#advertising p, .ad-banner p, .promo-card p").forEach((el) => { el.textContent = code === "ru" ? "Хотите заказать рекламу в нашем Telegram или на сайте?" : code === "en" ? "Want to order advertising on our Telegram or website?" : "Ցանկանում եք մեր Telegram-ում կամ կայքում գովազդ պատվիրել։"; }); document.querySelectorAll("#advertising button").forEach((el) => { el.textContent = t.detailsUpper; }); const setInfoBtnText = (el, txt) => { if (!el) return; const sp = el.querySelector("span"); if (sp) { sp.textContent = txt; return; } const svg = el.querySelector("svg"); if (!svg) { el.textContent = txt; return; } let afterSvg = false, tn = null; for (let i = 0; i < el.childNodes.length; i++) { const n = el.childNodes[i]; if (n === svg) { afterSvg = true; continue; } if (afterSvg && n.nodeType === 3) { tn = n; break; } } if (tn) tn.textContent = " " + txt; else el.appendChild(document.createTextNode(" " + txt)); }; if (false) { const infoTitleEl = document.querySelector("#infoTitle"); if (infoTitleEl) { const orig = (infoTitleEl.dataset.origText || infoTitleEl.textContent || "").trim(); if (!infoTitleEl.dataset.origText) infoTitleEl.dataset.origText = orig; if (orig === "Մեր մասին" || orig === "О нас" || orig === "About Us") infoTitleEl.textContent = t.modalAbout; else if (orig === "Կապ մեզ հետ" || orig === "Կապ" || orig === "Свяжитесь с нами" || orig === "Contact Us") infoTitleEl.textContent = code === "ru" ? "Свяжитесь с нами" : code === "en" ? "Contact Us" : "Կապ մեզ հետ"; else if (orig === "Գովազդ հարթակում" || orig === "Գովազդ" || orig === "Реклама на нашей платформе" || orig === "Advertising on our platform") infoTitleEl.textContent = t.adsPlatformTitle; else if (orig.toLowerCase().includes("telegram") || orig.includes("Տելեգրամ")) infoTitleEl.textContent = "Telegram"; } document.querySelectorAll("#infoBody p").forEach((el) => { const orig = (el.dataset.origText || el.textContent || "").trim(); if (!el.dataset.origText) el.dataset.origText = orig; if (orig.includes("Հարցերի և առաջարկների համար") || orig.includes("По вопросам и предложениям") || orig.includes("For questions and suggestions")) { el.textContent = code === "ru" ? "По вопросам и предложениям пишите нам:" : code === "en" ? "For questions and suggestions, write to us:" : "Հարցերի և առաջարկների համար գրեք մեզ՝"; } else if (orig.includes("գովազդ") || orig.includes("реклам") || orig.includes("advertis")) { el.textContent = code === "ru" ? "Хотите заказать рекламу в нашем Telegram или на сайте? Напишите в наш отдел рекламы." : code === "en" ? "Want to order advertising on our Telegram or website? Contact our advertising department." : orig; } else if (orig.includes("Հայկական") || orig.includes("սերիալ") || orig.includes("հեռուստաալիք") || orig.includes("Hayerov") || orig.includes("платформ") || orig.includes("platform")) { el.textContent = code === "ru" ? "Hayerov TV — современная и удобная платформа армянских сериалов и телеканалов." : code === "en" ? "Hayerov TV is a modern and convenient platform for Armenian series and TV channels." : orig; } else if (orig.includes("Telegram") || orig.includes("Տելեգրամ") || orig.includes("ալիք") || orig.includes("канал") || orig.includes("channel")) { el.textContent = code === "ru" ? "Подпишитесь на наш Telegram-канал, чтобы первыми узнавать о новых сериях и обновлениях." : code === "en" ? "Subscribe to our Telegram channel to be the first to know about new episodes and updates." : orig; } }); document.querySelectorAll("#infoOverlay a, #infoOverlay button, #infoBody a, #infoBody button").forEach((el) => { const orig = (el.dataset.origText || el.textContent || "").trim(); if (!el.dataset.origText) el.dataset.origText = orig; if (orig.includes("Աջակցության բոտ") || orig.includes("Бот поддержки") || orig.includes("Support Bot")) setInfoBtnText(el, t.supportBot); else if (orig.includes("Գովազդի բաժին") || orig.includes("Отдел рекламы") || orig.includes("Advertising Department")) setInfoBtnText(el, t.adsDepartment); else if (orig.includes("Բացել Telegram") || orig.includes("Открыть Telegram") || orig.includes("Open Telegram") || orig.includes("Telegram")) setInfoBtnText(el, code === "ru" ? "Открыть Telegram" : code === "en" ? "Open Telegram" : "Բացել Telegram-ը"); else if (orig === "Փակել" || orig === "Закрыть" || orig === "Close") setInfoBtnText(el, t.closeLabel); }); } const infoTitleNode = document.querySelector("#infoTitle"); const infoBodyNode = document.querySelector("#infoBody"); if (infoBodyNode && (code === "ru" || code === "en")) { const bodyTxt = infoBodyNode.textContent || ""; const setInfoBodyText = (infoBody, txt) => { if (!infoBody) return; const p = infoBody.querySelector("p, .info-desc"); if (p && !p.querySelector("a, button")) { p.textContent = txt; return; } const divs = infoBody.querySelectorAll("div"); for (let i = 0; i < divs.length; i++) { const d = divs[i]; if (!d.querySelector("a, button") && !d.classList.contains("btn") && d.getAttribute("role") !== "button") { d.textContent = txt; return; } } for (let i = 0; i < infoBody.childNodes.length; i++) { const n = infoBody.childNodes[i]; if (n.nodeType === 3 && n.textContent.trim()) { n.textContent = txt; return; } } }; const infoBtns = infoBodyNode.querySelectorAll("a, button"); if (activeInfoModal === "advertising" || bodyTxt.includes("Կայքում կամ Telegram ալիքում") || bodyTxt.includes("Telegram-канале свяжитесь") || bodyTxt.includes("contact our manager")) { if (infoTitleNode) infoTitleNode.textContent = code === "ru" ? "Реклама на нашей платформе" : "Advertising on our platform"; setInfoBodyText(infoBodyNode, code === "ru" ? "Для размещения рекламы на сайте или в Telegram-канале свяжитесь с нашим менеджером." : "To place advertising on the website or in our Telegram channel, please contact our manager."); infoBtns.forEach((b) => setInfoBtnText(b, code === "ru" ? "Отдел рекламы" : "Advertising Department")); } else if (activeInfoModal === "contact" || bodyTxt.includes("hayerovtv@inbox.ru") || bodyTxt.includes("Հարցերի և առաջարկների")) { if (infoTitleNode) infoTitleNode.textContent = code === "ru" ? "Контакты" : "Contact Us"; setInfoBodyText(infoBodyNode, code === "ru" ? "По вопросам и предложениям пишите нам: hayerovtv@inbox.ru" : "For questions and suggestions, write to us: hayerovtv@inbox.ru"); infoBtns.forEach((b) => setInfoBtnText(b, code === "ru" ? "Бот поддержки" : "Support Bot")); } else if (activeInfoModal === "about" || bodyTxt.includes("արագ որոնման և դիտման համար") || bodyTxt.includes("Hayerov TV-ն հայկական") || bodyTxt.includes("удобная платформа армянских сериалов") || bodyTxt.includes("convenient platform for Armenian series")) { if (infoTitleNode) infoTitleNode.textContent = code === "ru" ? "О нас" : "About Us"; setInfoBodyText(infoBodyNode, code === "ru" ? "Hayerov TV — удобная платформа армянских сериалов и телеканалов, созданная для быстрого поиска и просмотра." : "Hayerov TV is a convenient platform for Armenian series and TV channels, built for fast search and viewing."); } else if (activeInfoModal === "telegram" || bodyTxt.includes("թարմացումները հասանելի են մեր Telegram") || bodyTxt.includes("обновления доступны в нашем Telegram") || bodyTxt.includes("updates are available on our Telegram")) { if (infoTitleNode) infoTitleNode.textContent = code === "ru" ? "Наш Telegram-канал" : "Our Telegram Channel"; setInfoBodyText(infoBodyNode, code === "ru" ? "Все армянские сериалы и обновления доступны в нашем Telegram-канале." : "All Armenian series and updates are available on our Telegram channel."); infoBtns.forEach((b) => setInfoBtnText(b, code === "ru" ? "Открыть Telegram" : "Open Telegram")); } } document.querySelectorAll("#infoOverlay a, #infoOverlay button").forEach((el) => { const txt = (el.textContent || "").trim(); if (txt === "Փակել" || txt === "Закрыть" || txt === "Close") setInfoBtnText(el, t.closeLabel); });

  document.querySelectorAll(".drawer-link, .drawer-panel [data-info-modal]").forEach((el) => { const txt = (el.dataset.origText || el.textContent || "").trim(); if (!el.dataset.origText) el.dataset.origText = txt; const l = txt.toLowerCase(); if (txt === "Գլխավոր" || l === "главная" || l === "home") el.textContent = t.navHome; else if (txt === "Սերիալներ" || l === "сериалы" || l === "series") el.textContent = t.navSeries; else if (txt === "Հեռուստաալիքներ" || l === "телеканалы" || l === "channels") el.textContent = t.navChannels; else if (txt === "Գովազդ" || l === "реклама" || l === "advertising") el.textContent = t.modalAds; else if (txt === "Կապ" || l === "контакты" || l === "contact") el.textContent = t.modalContact; }); document.querySelectorAll("[data-modal], [data-info-modal]").forEach((btn) => {
    const m = (btn.dataset.modal || btn.dataset.infoModal || "").toLowerCase();
    if (m === "about") btn.textContent = t.modalAbout;
    else if (m === "contact") btn.textContent = t.modalContact;
    else if (m === "ads" || m === "advertising") btn.textContent = t.modalAds;
  });

  document.querySelectorAll(".drawer-search-input, .search-input").forEach((inp) => {
    inp.placeholder = t.searchPlaceholder;
  });

  const supLabel = document.querySelector(".drawer-support-label, .support-title");
  if (supLabel) supLabel.textContent = t.supportLabel;
  document.querySelectorAll(".drawer-support-btn, .support-btn").forEach((btn) => {
    btn.textContent = t.supportBtn;
  });
  const metaReplacements = [
    ["Ֆիլմեր", t.catMovies],
    ["Ընդհանուր", t.catGeneral],
    ["Սպորտային", t.catSports],
    ["Ժամանցային", t.catEntertainment],
    ["Հեռուստաալիք", t.typeChannel],
    ["Սերիալ", t.typeSeries],
    ["Բազմասերիանոց", code === "ru" ? "Многосерийный" : code === "en" ? "Multi-episode" : "Բազմասերիանոց"]
  ];
  const exactMap = [
    [["← Բոլոր ալիքները", "← Все каналы", "← All channels"], t.backAllChannels],
    [["← Բոլոր սերիալները", "← Все сериалы", "← All series"], t.backAllSeries],
    [["Այլ հեռուստաալիքներ", "Другие каналы", "Other channels"], t.otherChannels],
    [["Այլ սերիալներ", "Другие сериалы", "Other series"], t.otherSeries],
    [["Կիսվել", "Поделиться", "Share"], t.share],
    [["Պատճենել հղումը", "Копировать ссылку", "Copy link"], t.copyLink],
    [["Դիտել", "Смотреть", "Watch"], t.watch],
    [["Սերիաներ", "Серии", "Episodes"], t.episodesTitle],
    [["Ուղիղ եթեր", "Прямой эфир", "Live"], t.liveLabel],
    [["Մեր մասին", "О нас", "About Us"], t.modalAbout],
    [["Կապ", "Контакты", "Contact"], t.modalContact],
    [["Գովազդ", "Реклама", "Advertising"], t.modalAds],
    [["Աջակցել կայքին", "Поддержать сайт", "Support the site"], t.supportLabel],
    [["Աջակցել", "Поддержать", "Support"], t.supportBtn],
    [["Փակել", "Закрыть", "Close"], t.closeLabel], [["Ընտրեք սերիալի շապիկը՝ Telegram-ում դիտելու համար", "Выберите постер сериала для просмотра в Telegram", "Choose a series poster to watch on Telegram"], code === "ru" ? "Выберите постер сериала для просмотра в Telegram" : code === "en" ? "Choose a series poster to watch on Telegram" : "Ընտրեք սերիալի շապիկը՝ Telegram-ում դիտելու համար"], [["Դիտեք հայկական հեռուստաալիքները ուղիղ եթերով", "Смотрите армянские телеканалы в прямом эфире", "Watch Armenian TV channels live"], code === "ru" ? "Смотрите армянские телеканалы в прямом эфире" : code === "en" ? "Watch Armenian TV channels live" : "Դիտեք հայկական հեռուստաալիքները ուղիղ եթերով"], [["Հայկական սերիալների և հեռուստաալիքների հարմար ու ժամանակակից հարթակ:", "Удобная и современная платформа для просмотра армянских сериалов и телеканалов.", "A convenient and modern platform for watching Armenian series and TV channels."], code === "ru" ? "Удобная и современная платформа для просмотра армянских сериалов и телеканалов." : code === "en" ? "A convenient and modern platform for watching Armenian series and TV channels." : "Հայկական սերիալների և հեռուստաալիքների հարմար ու ժամանակակից հարթակ:"], [["Ցանկանում եք մեր Telegram-ում կամ կայքում գովազդ պատվիրել։", "Хотите заказать рекламу в нашем Telegram или на сайте?", "Want to order advertising on our Telegram or website?"], code === "ru" ? "Хотите заказать рекламу в нашем Telegram или на сайте?" : code === "en" ? "Want to order advertising on our Telegram or website?" : "Ցանկանում եք մեր Telegram-ում կամ կայքում գովազդ պատվիրել։"], [["Սիրով՝ Hayerov TV", "С любовью, Hayerov TV", "With love, Hayerov TV"], code === "ru" ? "С любовью, Hayerov TV" : code === "en" ? "With love, Hayerov TV" : "Սիրով՝ Hayerov TV"]
  ];

  isApplyingI18n = true;
  try {
    document.querySelectorAll(".movie-meta, .section-subtitle, #channelMeta, .channel-row-meta, .series-meta, .channel-meta, .drawer-search-meta").forEach((el) => {
      if (!el.dataset.origText) el.dataset.origText = el.textContent;
      let txt = el.dataset.origText;
      metaReplacements.forEach(([src, dst]) => {
        if (txt.includes(src)) txt = txt.split(src).join(dst);
      });
      txt = txt.replace(/(\d+)\s*սերիա/g, code === "ru" ? "$1 серий" : code === "en" ? "$1 episodes" : "$1 սերիա"); el.textContent = txt;
    });

    document.querySelectorAll("a, button, h1, h2, h3, h4, span, .section-title, .modal-title, .modal h2, .modal h3, .modal p, #sliderTrack a, #sliderTrack button, .section-subtitle").forEach((el) => {
      if (el.children.length === 0) {
        const cur = (el.textContent || "").trim();
        if (!cur) return;
        if (!el.dataset.origText) el.dataset.origText = cur;
        const orig = el.dataset.origText;
        for (let i = 0; i < exactMap.length; i++) {
          if (exactMap[i][0].includes(orig) || exactMap[i][0].includes(cur)) {
            el.textContent = exactMap[i][1];
            break;
          }
        }
      } else {
        el.childNodes.forEach((node) => {
          if (node.nodeType !== 3) return;
          const cur = (node.nodeValue || "").trim();
          if (!cur) return;
          for (let i = 0; i < exactMap.length; i++) {
            if (exactMap[i][0].includes(cur)) {
              node.nodeValue = node.nodeValue.replace(cur, exactMap[i][1]);
              break;
            }
          }
        });
      }
    }); // i18n fixes
    document.querySelectorAll(".site-footer .footer-bottom span, .site-footer .footer-bottom p, .site-footer .footer-bottom div").forEach((el) => { if (el.children.length === 0) { const t = (el.textContent || "").trim(); if (t.includes("Սիրով") || t.includes("С любовью") || t.includes("With love")) el.textContent = code === "ru" ? "С любовью, Hayerov TV" : code === "en" ? "With love, Hayerov TV" : "Սիրով՝ Hayerov TV"; } });
    const infoBodyEl = document.getElementById("infoBody"); if (infoBodyEl) { const target = code === "ru" ? "По вопросам и предложениям пишите нам:" : code === "en" ? "For questions and suggestions, write to us:" : "Հարցերի և առաջարկների համար գրեք մեզ՝"; const w = document.createTreeWalker(infoBodyEl, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const v = n.nodeValue || ""; if (v.includes("Հարցերի և առաջարկների համար գրեք մեզ՝") || v.includes("По вопросам и предложениям пишите нам:") || v.includes("For questions and suggestions, write to us:")) n.nodeValue = v.replace("Հարցերի և առաջարկների համար գրեք մեզ՝", target).replace("По вопросам и предложениям пишите нам:", target).replace("For questions and suggestions, write to us:", target); } }
    document.querySelectorAll('.back-link, .back-btn, .player-page a[href*="#"], main a[href$="#channels"], main a[href$="#series"]').forEach((el) => { const t = (el.textContent || "").trim(); if (t.includes("Գնալ հետ") || t.includes("Назад") || t.includes("Back")) el.textContent = code === "ru" ? "← Назад" : code === "en" ? "← Back" : "← Գնալ հետ"; });
    document.querySelectorAll("#playerMount span").forEach((el) => { const t = (el.textContent || "").trim(); if (t === "Ֆիլմեր • HD" || t === "Фильмы • HD" || t === "Movies • HD") el.textContent = code === "ru" ? "Фильмы • HD" : code === "en" ? "Movies • HD" : "Ֆիլմեր • HD"; else if (t === "● LIVE" || t === "● Ուղիղ" || t === "● Прямой эфир") el.textContent = code === "ru" ? "● Прямой эфир" : code === "en" ? "● LIVE" : "● Ուղիղ"; });
  document.querySelectorAll(".channel-row-title, #channelTitle, .drawer-search-results, .drawer-search-results *").forEach((el) => { if (el.children.length === 0) { const txt = el.textContent || ""; if (txt.includes("Հ1 (Առաջին ալիք)") || txt.includes("Արմենիա Թիվի")) { el.textContent = txt.replace(/Հ1 \(Առաջին ալիք\)/g, "H1").replace(/Արմենիա Թիվի/g, "Armenia TV"); } } }); document.querySelectorAll(".channel-row-live").forEach((el) => { const liveTxt = code === "ru" ? "• Эфир" : code === "en" ? "• LIVE" : "• Ուղիղ"; if (el.textContent !== liveTxt) el.textContent = liveTxt; });   document.querySelectorAll(".site-footer .footer-bottom *").forEach((el) => { if (el.children.length === 0) { if (!el.dataset.origText) el.dataset.origText = (el.textContent || "").trim(); if (el.dataset.origText.includes("\u0421 \u043b\u044e\u0431\u043e\u0432\u044c\u044e") || el.dataset.origText.includes("With love") || /[\u0531-\u0587]/.test(el.dataset.origText)) { const val = code === "ru" ? "\u0421 \u043b\u044e\u0431\u043e\u0432\u044c\u044e, Hayerov TV" : code === "en" ? "With love, Hayerov TV" : el.dataset.origText; if (el.textContent !== val) el.textContent = val; } } }); document.querySelectorAll(".back-link").forEach((el) => { if (!el.dataset.origText) el.dataset.origText = (el.textContent || "").trim(); const val = code === "ru" ? "← Назад" : code === "en" ? "← Back" : el.dataset.origText; if (el.textContent !== val) el.textContent = val; }); document.querySelectorAll("#playerMount span, #playerMount div, #playerMount strong, #playerMount small").forEach((el) => { if (el.children.length > 0) return; const cur = (el.textContent || "").trim(); if (!cur) return; if (cur.includes("• HD")) { const val = `${t.catMovies} • HD`; if (el.textContent !== val) el.textContent = val; } else if (cur === "● LIVE" || cur === "● Прямой эфир" || cur === "● Live") { const val = code === "ru" ? "● Прямой эфир" : "● LIVE"; if (el.textContent !== val) el.textContent = val; } }); } finally {
    isApplyingI18n = false;
  }
  updateFooterDateLocalized(code); updateFooterNyDays(code);
}
let activeInfoModal = ""; let isApplyingI18n = false;
function initI18nObserver() {
  const targets = ["#seriesGrid", "#channelStack", "#otherChannelsStack", "#sliderTrack", "#infoOverlay", "#donateOverlay"];
  let timer = null;
  const observer = new MutationObserver(() => {
    if (isApplyingI18n) return;
    clearTimeout(timer);
    timer = setTimeout(() => applyLanguage(currentLang), 30);
  });
  targets.forEach((sel) => {
    const node = document.querySelector(sel);
    if (node) observer.observe(node, { childList: true, subtree: true, characterData: true }); if (!window.__infoModalI18nBound) { window.__infoModalI18nBound = true; document.addEventListener("click", (e) => { const modalBtn = e.target && e.target.closest && e.target.closest("[data-info-modal]"); if (modalBtn) { activeInfoModal = modalBtn.getAttribute("data-info-modal") || ""; setTimeout(() => applyLanguage(currentLang), 20); } }); } const footerDate = document.querySelector("#footerDate"); if (footerDate && !window.__footerDateObserverBound) { window.__footerDateObserverBound = true; const footerDateObserver = new MutationObserver(() => { if (currentLang !== "hy") { const locale = currentLang === "ru" ? "ru-RU" : "en-US"; const raw = new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }).format(new Date()); const expectedDate = raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : ""; if (expectedDate && footerDate.textContent !== expectedDate) { footerDate.textContent = expectedDate; } } }); footerDateObserver.observe(footerDate, { childList: true, characterData: true, subtree: true }); }
  });
}

function initWinterLights() {
  const header = document.querySelector(".site-header");
  if (!header || header.querySelector(".winter-lights-garland")) return;
    const palette = [{ cls: "b1", hex: "#ff2a4b" }, { cls: "b2", hex: "#ffd600" }, { cls: "b3", hex: "#00e676" }, { cls: "b4", hex: "#2979ff" }];
  const garland = document.createElement("div");
  garland.className = "winter-lights-garland";
  garland.setAttribute("aria-hidden", "true"); let bulbs = ""; for (let i = 0; i < 30; i++) { const x = 24 + i * 48; const u = ((i % 2 === 0 ? x : x + 120) % 240) / 240; const y = (2 + 80 * u * (1 - u)).toFixed(1); const p = palette[i % 4]; bulbs += `<g class="wl-bulb ${p.cls}"><circle cx="${x}" cy="${y}" r="5.5" fill="${p.hex}" filter="url(#wlGlow)" opacity="0.95"/><circle cx="${x}" cy="${y}" r="2.2" fill="#ffffff" opacity="0.95"/></g>`; } const w1 = "M 0 2 Q 120 42 240 2 Q 360 42 480 2 Q 600 42 720 2 Q 840 42 960 2 Q 1080 42 1200 2 Q 1320 42 1440 2"; const w2 = "M -120 2 Q 0 42 120 2 Q 240 42 360 2 Q 480 42 600 2 Q 720 42 840 2 Q 960 42 1080 2 Q 1200 42 1320 2 Q 1440 42 1560 2"; garland.innerHTML = `<svg viewBox="0 0 1440 44" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs><filter id="wlGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><path d="${w1}" stroke="#1f2937" stroke-width="1.2" fill="none" opacity="0.85"/><path d="${w2}" stroke="#1f2937" stroke-width="1.2" fill="none" opacity="0.85"/>${bulbs}</svg>`;

  header.appendChild(garland);
}


function initFooterSnowman() {
  const footer = document.querySelector(".site-footer");
  if (!footer || footer.querySelector(".footer-snowman")) return;
  const wrap = document.createElement("div");
  wrap.className = "footer-snowman";
  wrap.setAttribute("aria-hidden", "true");
  wrap.innerHTML =
    '<svg viewBox="0 0 112 124" xmlns="http://www.w3.org/2000/svg">' +
      '<ellipse cx="56" cy="96" rx="28" ry="23" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>' +
      '<circle cx="56" cy="63" r="19" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>' +
      '<circle cx="56" cy="37" r="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>' +
      '<path d="M38 56 L17 44 M17 44 L11 38 M17 44 L10 47" stroke="#78350f" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M74 56 L95 44 M95 44 L101 38 M95 44 L102 47" stroke="#78350f" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="38" y="22" width="36" height="4" rx="2" fill="#1e293b"/>' +
      '<rect x="44" y="6" width="24" height="17" rx="3" fill="#1e293b"/>' +
      '<rect x="44" y="18" width="24" height="4" fill="#f97316"/>' +
      '<circle cx="51" cy="34" r="1.8" fill="#0f172a"/>' +
      '<circle cx="61" cy="34" r="1.8" fill="#0f172a"/>' +
      '<circle cx="47" cy="38" r="2.8" fill="#f472b6" opacity="0.65"/>' +
      '<circle cx="65" cy="38" r="2.8" fill="#f472b6" opacity="0.65"/>' +
      '<polygon points="56,36 69,39 56,41" fill="#fb923c"/>' +
      '<path d="M51 43 Q56 46 61 43" stroke="#0f172a" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
      '<rect x="42" y="47" width="28" height="7" rx="3.5" fill="#f97316"/>' +
      '<path d="M46 47 L49 54 M54 47 L57 54 M62 47 L65 54" stroke="#fed7aa" stroke-width="2"/>' +
      '<rect x="60" y="52" width="8" height="18" rx="3" fill="#ea580c"/>' +
      '<path d="M60 58 L68 58 M60 64 L68 64" stroke="#fed7aa" stroke-width="2"/>' +
      '<circle cx="56" cy="63" r="2.2" fill="#1e293b"/>' +
      '<circle cx="56" cy="72" r="2.2" fill="#1e293b"/>' +
      '<circle cx="56" cy="88" r="2.4" fill="#1e293b"/>' +
    '</svg>';
  footer.appendChild(wrap);
}

function getSearchItems(lang) {
  const t = I18N[lang] || I18N.hy;
  const items = [];
  const seen = new Set();
 const addItem = (title, searchText, sub, logo, href, movieSlug) => {
const cleanTitle = (title || "").trim();
if (!cleanTitle) return;
const key = cleanTitle.toLowerCase() + "|" + (href || "") + (movieSlug ? "|" + movieSlug : "");
if (seen.has(key)) return;
seen.add(key);
items.push({ title: cleanTitle, searchText: (searchText || cleanTitle).toLowerCase(), sub: sub || "", logo: logo || "", href: href || "#", movieSlug: movieSlug || "" });
};
const seriesList = Array.isArray(window.HAYEROV_SERIES) ? window.HAYEROV_SERIES : [];
seriesList.forEach((s) => {
const rawTitle = (s.title || s.name || "").trim();
const titles = SERIES_TITLES[rawTitle];
const displayTitle = translateSeriesTitle(rawTitle, lang);
const searchText = [rawTitle, displayTitle, titles && titles.hy, titles && titles.ru, titles && titles.en, t.typeSeries].filter(Boolean).join(" ");
const href = s.landingUrl || s.url || s.href || ("/" + lang + "/#series");
const logo = s.logo || s.poster || s.image || s.thumb || s.cover || "";
const sub = [t.typeSeries, s.quality].filter(Boolean).join(" · ");
addItem(displayTitle, searchText, sub, logo, href);
});
const catMap = { general: t.catGeneral, sports: t.catSports, sport: t.catSports, entertainment: t.catEntertainment, movies: t.catMovies, movie: t.catMovies };
const channelsList = Array.isArray(window.HAYEROV_CHANNELS) ? window.HAYEROV_CHANNELS : [];
channelsList.forEach((ch) => {
const rawChTitle = (ch.name || ch.title || ch.slug || "").trim(); const title = rawChTitle.replace(/Հ1\s*\(Առաջին ալիք\)/g, "H1").replace(/Առաջին ալիք/g, "H1").replace(/Հ1/g, "H1").replace(/Արմենիա Թիվի/g, "Armenia TV").replace(/Արմենիա TV/g, "Armenia TV").replace(/Շանթ/g, "Shant TV").replace(/Կենտրոն/g, "Kentron TV").replace(/Երկիր Մեդիա/g, "Yerkir Media").replace(/Հ2/g, "H2").replace(/Հ3/g, "H3").replace(/Ֆասթ Սպորտ/g, "Fast Sports").replace(/Ֆասթ Մեդիա/g, "Fast Media").replace(/Արմնյուզ/g, "ArmNews").replace(/ԱԹիվի/g, "ATV").replace(/Դար 21/g, "Dar 21");
const catKey = (ch.category || "").toLowerCase().trim();
const catLabel = catMap[catKey] || ch.category || t.typeChannel;
const sub = [catLabel, ch.quality].filter(Boolean).join(" · ");
const searchText = [title, ch.nameHy, ch.nameRu, ch.slug, catLabel, ch.quality, t.typeChannel].filter(Boolean).join(" ");
const logo = ch.logo || ch.image || ch.icon || ch.thumb || "";
const href = ch.playerUrl || (ch.slug ? "pages/channels/player.html?ch=" + ch.slug : "/" + lang + "/#channels");
addItem(title, searchText, sub, logo, href);
});
    const moviesList = Array.isArray(window.HAYEROV_MOVIES) ? window.HAYEROV_MOVIES : []; moviesList.forEach((m) => { if (!m || m.status === "hidden") return; const title = (m.title && (m.title[lang] || m.title.hy)) || m.slug; const typeLabel = m.type === "cartoon" ? t.typeCartoon : t.typeMovie; const searchText = [title, m.title && m.title.hy, m.title && m.title.ru, m.title && m.title.en, m.slug, typeLabel].filter(Boolean).join(" "); const href = m.type === "cartoon" ? "#cartoonsSection" : "#moviesSection"; addItem(title, searchText, typeLabel, m.poster || "", href, m.slug || ""); }); return items;
}

function initDrawerControls() {
  const panel = document.querySelector(".drawer-panel");
  if (panel) {
    const head = panel.querySelector(".drawer-head");
    const firstLink = panel.querySelector(".drawer-link");
    if (!panel.querySelector(".drawer-search-box")) {
      const searchBox = document.createElement("div");
      searchBox.className = "drawer-search-box";
      searchBox.innerHTML = '<input class="drawer-search-input" type="search" placeholder="Որոնել..."><div class="drawer-search-results"></div>';
      if (head) { head.insertAdjacentElement("afterend", searchBox); } else if (firstLink) { firstLink.insertAdjacentElement("beforebegin", searchBox); } else { panel.appendChild(searchBox); }
    }
    if (!panel.querySelector(".drawer-lang-switcher")) {
      const langSwitcher = document.createElement("div");
      langSwitcher.className = "drawer-lang-switcher";
      const searchBoxEl = panel.querySelector(".drawer-search-box");
      if (searchBoxEl) { searchBoxEl.insertAdjacentElement("afterend", langSwitcher); } else if (head) { head.insertAdjacentElement("afterend", langSwitcher); } else if (firstLink) { firstLink.insertAdjacentElement("beforebegin", langSwitcher); } else { panel.appendChild(langSwitcher); }
    }
  }
  const switcher = document.querySelector(".drawer-lang-switcher");
  if (switcher) {
    switcher.innerHTML =
      '<button type="button" class="drawer-lang-btn" data-lang="hy" aria-label="Հայերեն">' +
        '<svg viewBox="0 0 36 24" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="36" height="8" y="0" fill="#D90012"/>' +
          '<rect width="36" height="8" y="8" fill="#0033A0"/>' +
          '<rect width="36" height="8" y="16" fill="#F2A800"/>' +
        '</svg>' +
      '</button>' +
      '<button type="button" class="drawer-lang-btn" data-lang="ru" aria-label="Русский">' +
        '<svg viewBox="0 0 36 24" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="36" height="8" y="0" fill="#FFFFFF"/>' +
          '<rect width="36" height="8" y="8" fill="#0039A6"/>' +
          '<rect width="36" height="8" y="16" fill="#D52B1E"/>' +
        '</svg>' +
      '</button>' +
      '<button type="button" class="drawer-lang-btn" data-lang="en" aria-label="English">' +
        '<svg viewBox="0 0 36 24" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="36" height="24" fill="#012169"/>' +
          '<path d="M0,0 L36,24 M36,0 L0,24" stroke="#FFFFFF" stroke-width="4.5"/>' +
          '<path d="M0,0 L36,24 M36,0 L0,24" stroke="#C8102E" stroke-width="2.2"/>' +
          '<path d="M18,0 V24 M0,12 H36" stroke="#FFFFFF" stroke-width="7"/>' +
          '<path d="M18,0 V24 M0,12 H36" stroke="#C8102E" stroke-width="4"/>' +
        '</svg>' +
      '</button>';

    switcher.querySelectorAll(".drawer-lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => { const lang = btn.dataset.lang; const p = location.pathname.replace(/\/+$/, "") || "/"; if (["/", "/index.html", "/hy", "/ru", "/en"].includes(p)) { history.pushState(null, "", "/" + lang + "/"); } applyLanguage(lang); });
    });
  }

  const searchInput = document.querySelector(".drawer-search-input");
  const resultsBox = document.querySelector(".drawer-search-results");
  if (searchInput && resultsBox) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        resultsBox.innerHTML = "";
        return;
      }
      const lang = getInitialLang();
      const t = I18N[lang] || I18N.hy;
 const escHtml = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const safeHref = (h) => (/^(?:\/|https?:|pages\/|#)/i.test(String(h || "").trim()) ? String(h).trim() : "#");
const matches = getSearchItems(lang).filter((it) => it.searchText.includes(q) || it.title.toLowerCase().includes(q) || it.sub.toLowerCase().includes(q)).slice(0, 12);
if (!matches.length) {
resultsBox.innerHTML = '<div class="drawer-search-empty">' + escHtml(t.noResults) + '</div>';
return;
}
resultsBox.innerHTML = matches.map((it) => {
const thumb = it.logo ? '<img class="drawer-search-thumb" src="' + escHtml(it.logo) + '" alt="' + escHtml(it.title) + '" loading="lazy">' : "";
return '<a class="drawer-search-item" style="display:flex;align-items:center;gap:10px;" href="' + escHtml(safeHref(it.href)) + '"' + (it.movieSlug ? ' data-movie-slug="' + escHtml(it.movieSlug) + '"' : '') + '>' + thumb + '<span class="drawer-search-info" style="display:flex;flex-direction:column;min-width:0;"><span class="drawer-search-title">' + escHtml(it.title) + '</span><span class="drawer-search-sub">' + escHtml(it.sub) + '</span></span></a>';
}).join("");
    });
  resultsBox.addEventListener("click", (e) => { const item = e.target.closest(".drawer-search-item[data-movie-slug]"); if (!item) return; e.preventDefault(); const slug = item.getAttribute("data-movie-slug"); const drawer = document.querySelector(".drawer"); if (drawer) drawer.classList.remove("open"); if (slug) window.HayerovCatalog && window.HayerovCatalog.openMovieModal(slug); }); }
}

function initProtection() {
  document.addEventListener("contextmenu", (e) => {
    if (e.target && (e.target.tagName === "VIDEO" || e.target.closest("video"))) {
      e.preventDefault();
    }
  });
}

function init() {
  initWinterLights();
  
  initDrawerControls();
  initFooterSnowman();
  applyLanguage(getInitialLang());
    initI18nObserver();
  initProtection();
  const syncFooterTime = () => { updateFooterDateLocalized(currentLang); updateFooterNyDays(currentLang); }; setInterval(syncFooterTime, 15000); document.addEventListener("visibilitychange", () => { if (!document.hidden) syncFooterTime(); });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
})();
