/**
 * Hayerov TV — Core Utilities (Icons, Crypto Logos, Interactive Logo Toggle, Theme, Drawer, Clock, Donate, Share)
 */
window.HayerovCore = (function () {
  const SVG = {
    telegram: `<svg viewBox="0 0 24 24"><path d="M21.9 4.6 18.8 19c-.23 1.02-.84 1.27-1.7.8l-4.7-3.46-2.27 2.19c-.25.25-.46.46-.94.46l.34-4.78 8.7-7.86c.38-.34-.08-.53-.59-.19L7.1 12.84l-4.62-1.45c-1.01-.32-1.03-1.01.21-1.49L20.76 3.1c.86-.31 1.61.2 1.14 1.5z"/></svg>`,
    vk: `<svg viewBox="0 0 24 24"><path d="M13.16 17.64c-5.47 0-8.59-3.75-8.72-9.99h2.74c.09 4.58 2.11 6.52 3.71 6.92V7.65h2.58v3.95c1.58-.17 3.24-1.97 3.8-3.95h2.58c-.43 2.44-2.23 4.24-3.51 4.98 1.28.6 3.33 2.17 4.11 5.01h-2.84c-.61-1.9-2.13-3.37-4.14-3.57v3.57h-.31z"/></svg>`,
    facebook: `<svg viewBox="0 0 24 24"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>`,
    whatsapp: `<svg viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.07c-.24.68-1.4 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.18-4.95-4.38-.15-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.82 2.02.9 2.17.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.26 1.64 2.04 1.13 1 2.08 1.31 2.38 1.46.29.15.46.12.63-.07.17-.2.73-.85.93-1.15.19-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.15.49.22.56.34.07.12.07.7-.17 1.38z"/></svg>`,
    viber: `<svg viewBox="0 0 24 24"><path d="M12.2 2C6.8 2 3 5.4 3 10.2c0 2.7 1.3 5 3.4 6.5V21l3.6-2c.7.2 1.5.3 2.2.3 5.4 0 9.8-3.4 9.8-8.2C22 6.3 17.6 2 12.2 2zm4.8 12.1c-.2.6-1.2 1.1-1.7 1.2-.5.1-1 .1-3.1-.8-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1-1.4-1-2.6s.6-1.8.9-2.1c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .5.4.2.5.7 1.7.7 1.8.1.1.1.3 0 .4-.1.2-.1.3-.3.4l-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.4.1.6-.1.2-.2.7-.8.8-1 .2-.3.4-.2.6-.1.3.1 1.5.7 1.8.8.3.1.4.2.5.3.1.2.1.7-.1 1.2z"/></svg>`,
    play: `<svg viewBox="0 0 24 24"><path d="M8 5.5v13L19 12 8 5.5z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    copy: `<svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>`,
    check: `<svg viewBox="0 0 24 24"><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`,
    share: `<svg viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>`,
    usdt: `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#26a17b"/><path fill="#fff" d="M17.9 17.9v-.003c-.1.008-.65.04-1.88.04-1.01 0-1.72-.03-1.97-.04v.004c-3.88-.17-6.78-.85-6.78-1.66 0-.81 2.9-1.49 6.78-1.66v2.65c.26.018.99.06 1.99.06 1.2 0 1.79-.05 1.86-.06v-2.65c3.87.17 6.77.85 6.77 1.66 0 .81-2.9 1.49-6.77 1.66zm0-3.59v-2.37h5.42V8.3H8.68v3.64h5.37v2.37c-4.39.2-7.69 1.07-7.69 2.11 0 1.04 3.3 1.91 7.69 2.11v7.56h3.85v-7.56c4.38-.2 7.67-1.07 7.67-2.11 0-1.04-3.29-1.91-7.67-2.11z"/></svg>`,
    dash: `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#008ce7"/><path fill="#fff" d="M10.4 10h10.2c2.1 0 3.3 1.4 2.7 3.5l-1.3 4.9c-.6 2.1-2.5 3.6-4.7 3.6H7.2l1-3.3h9.1l1.2-4.6H9.4l1-4.1zm-3.2 4.9h5.6l-.9 3.1H6.3l.9-3.1z"/></svg>`,
    ltc: `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#345d9d"/><path fill="#fff" d="m10.43 19.21-1.43.55.69-2.77 1.44-.56L13.15 8h4.57l-1.48 5.95 1.43-.55-.68 2.75-1.44.56-.83 3.34h6.83L20.73 23H9.49z"/></svg>`,
    sol: `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#141824"/><path fill="#14f195" d="M9.6 20.4a.7.7 0 0 1 .5-.2h12.8c.3 0 .45.37.24.58l-2.3 2.3a.7.7 0 0 1-.5.22H7.54c-.3 0-.45-.37-.24-.58l2.3-2.32z"/><path fill="#00c2ff" d="M9.6 8.9a.72.72 0 0 1 .5-.2h12.8c.3 0 .45.37.24.58l-2.3 2.3a.7.7 0 0 1-.5.22H7.54c-.3 0-.45-.37-.24-.58l2.3-2.32z"/><path fill="#9945ff" d="M20.84 14.6a.7.7 0 0 0-.5-.2H7.54c-.3 0-.45.37-.24.58l2.3 2.3a.7.7 0 0 0 .5.22h12.8c.3 0 .45-.37.24-.58l-2.3-2.32z"/></svg>`
  };

  function escapeHTML(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function bindImgFallback(imgEl, fallbackSrc) {
    if (!imgEl || !fallbackSrc) return;
    imgEl.addEventListener("error", function onErr() {
      imgEl.removeEventListener("error", onErr);
      imgEl.src = fallbackSrc;
    });
  }


  function initImageProtection() {
    document.addEventListener("contextmenu", e => {
      e.preventDefault();
    });
    document.addEventListener("dragstart", e => {
      if (e.target && e.target.tagName === "IMG") e.preventDefault();
    });
  }


  function initDynamicMeta() {
    if (typeof window === "undefined" || !window.location || window.location.origin === "null") return;
    if (window.location.protocol.startsWith("http") && /\/index\.html$/i.test(window.location.pathname)) {
      const cleanPath = window.location.pathname.replace(/index\.html$/i, "") + window.location.search + window.location.hash;
      try { window.history.replaceState(null, "", cleanPath); } catch (_) {}
    }
    const cleanPathname = window.location.pathname.replace(/index\.html$/i, "");
    const fullUrl = window.location.origin + cleanPathname;
    const can = document.querySelector('link[rel="canonical"]');
    if (can) can.href = fullUrl;
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute("content", fullUrl);
  }

  function initBrandLogoToggle() {
    initDynamicMeta();
    initImageProtection();
    document.querySelectorAll(".brand-emblem").forEach(emblem => {
      emblem.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        const isCurrentlyTv = emblem.classList.contains("is-tv");
        emblem.classList.remove("is-tv", "is-tg");
        void emblem.offsetWidth;
        emblem.classList.add(isCurrentlyTv ? "is-tg" : "is-tv");
      });
    });
  }

  function isDaytimeNow() {
    const cfg = window.HAYEROV_CONFIG || { dayStartHour: 6, nightStartHour: 18 };
    const hour = new Date().getHours();
    return hour >= cfg.dayStartHour && hour < cfg.nightStartHour;
  }

  function applyTheme(mode) {
    const resolvedLight = mode === "auto" ? isDaytimeNow() : mode === "light";
    document.body.classList.toggle("light", resolvedLight);
    const icon = document.getElementById("themeIcon");
    const btn = document.getElementById("themeToggle");
    if (icon) icon.innerHTML = resolvedLight ? SVG.sun : SVG.moon;
    if (btn) {
      btn.setAttribute("aria-label", resolvedLight ? "Ցերեկային ռեժիմ" : "Գիշերային ռեժիմ");
      btn.setAttribute("title", resolvedLight ? "Ցերեկային ռեժիմ" : "Գիշերային ռեժիմ");
    }
  }

  function initTheme() {
    const saved = localStorage.getItem("hayerov_theme_mode") || "auto";
    applyTheme(saved);
    const btn = document.getElementById("themeToggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const cur = localStorage.getItem("hayerov_theme_mode") || "auto";
        const next = cur === "auto" ? "light" : cur === "light" ? "dark" : "auto";
        localStorage.setItem("hayerov_theme_mode", next);
        applyTheme(next);
      });
    }
  }

  function decodeLink(key) {
    const b64 = window.HAYEROV_CONFIG?.linksB64?.[key];
    return window.HayerovCodec ? window.HayerovCodec.decode(b64) : "";
  }

  function initEscapeCloser() {
    document.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      document.querySelectorAll(".overlay.open, .drawer-overlay.open").forEach(el => {
        el.classList.remove("open");
      });
    });
  }

  function initHamburgerDrawer() {
    const toggleBtn = document.getElementById("menuButton");
    const drawer = document.getElementById("drawerOverlay");
    const closeBtn = document.getElementById("drawerClose");
    if (!toggleBtn || !drawer) return;
    toggleBtn.addEventListener("click", () => drawer.classList.add("open"));
    closeBtn?.addEventListener("click", () => drawer.classList.remove("open"));
    drawer.addEventListener("click", e => { if (e.target === drawer) drawer.classList.remove("open"); });
    drawer.querySelectorAll("a, button[data-info-modal]").forEach(el => {
      el.addEventListener("click", () => drawer.classList.remove("open"));
    });
    initEscapeCloser();
  }

  function initFooterClock() {
    const yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
    const timeEl = document.getElementById("footerTime");
    const dateEl = document.getElementById("footerDate");
    if (!timeEl || !dateEl) return;
    const months = ["Հունվարի", "Փետրվարի", "Մարտի", "Ապրիլի", "Մայիսի", "Հունիսի", "Հուլիսի", "Օգոստոսի", "Սեպտեմբերի", "Հոկտեմբերի", "Նոյեմբերի", "Դեկտեմբերի"];
    const dows = ["Կիրակի", "Երկուշաբթի", "Երեքշաբթի", "Չորեքշաբթի", "Հինգշաբթի", "Ուրբաթ", "Շաբաթ"];
    function update() {
      const now = new Date();
      timeEl.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
      dateEl.textContent = `${dows[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    }
    update();
    setInterval(update, 1000);
  }

  function initDonate() {
    const donateFloat = document.getElementById("donateFloat");
    const donateOverlay = document.getElementById("donateOverlay");
    const donateConfig = window.HAYEROV_DONATION;
    if (!donateFloat || !donateOverlay || !donateConfig?.enabled) return;

    donateFloat.setAttribute("title", donateConfig.buttonLabel);
    donateFloat.setAttribute("aria-label", donateConfig.buttonLabel);
    document.getElementById("donateTitle").textContent = donateConfig.modalTitle;
    document.getElementById("donateDesc").textContent = donateConfig.description;
    document.getElementById("donateFooterNote").textContent = donateConfig.footerNote;
    const methodsBox = document.getElementById("donateMethods");
    methodsBox.innerHTML = donateConfig.methods.map(m => {
      const iconSvg = SVG[m.icon] || SVG.usdt;
      return `
        <div class="donate-row">
          <div class="donate-crypto-icon">${iconSvg}</div>
          <div class="donate-addr-wrap">
            <div class="donate-net-name">${escapeHTML(m.name)}</div>
            <div class="donate-addr">${escapeHTML(m.address)}</div>
          </div>
          <button class="icon-btn donate-copy" data-copy="${escapeHTML(m.address)}" type="button" aria-label="Պատճենել">${SVG.copy}</button>
        </div>
      `;
    }).join("");

    methodsBox.querySelectorAll(".donate-copy").forEach(btn => {
      btn.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(btn.dataset.copy); } catch (_) {}
        btn.innerHTML = SVG.check;
        btn.style.color = "#10b981";
        setTimeout(() => { btn.innerHTML = SVG.copy; btn.style.color = ""; }, 1300);
      });
    });

    let dragging = false, moved = false, startX = 0, startY = 0, initL = 0, initT = 0;
    donateFloat.addEventListener("pointerdown", e => {
      e.preventDefault();
      const rect = donateFloat.getBoundingClientRect();
      dragging = true; moved = false; startX = e.clientX; startY = e.clientY; initL = rect.left; initT = rect.top;
      donateFloat.style.right = "auto"; donateFloat.style.bottom = "auto";
      donateFloat.style.left = `${initL}px`; donateFloat.style.top = `${initT}px`;
      donateFloat.setPointerCapture(e.pointerId);
    });
    donateFloat.addEventListener("pointermove", e => {
      if (!dragging) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      const rect = donateFloat.getBoundingClientRect();
      donateFloat.style.left = `${Math.max(0, Math.min(initL + dx, window.innerWidth - rect.width))}px`;
      donateFloat.style.top = `${Math.max(0, Math.min(initT + dy, window.innerHeight - rect.height))}px`;
    });
    donateFloat.addEventListener("pointerup", () => { dragging = false; setTimeout(() => { moved = false; }, 20); });
    donateFloat.addEventListener("click", () => { if (!moved) donateOverlay.classList.add("open"); });
    document.getElementById("donateClose")?.addEventListener("click", () => donateOverlay.classList.remove("open"));
    donateOverlay.addEventListener("click", e => { if (e.target === donateOverlay) donateOverlay.classList.remove("open"); });
  }

  function initInfoModals() {
    const infoOverlay = document.getElementById("infoOverlay");
    const infoTitle = document.getElementById("infoTitle");
    const infoBody = document.getElementById("infoBody");
    if (!infoOverlay) return;

    const modalContent = {
      telegram: () => ({
        title: "Միացեք Hayerov TV Telegram-ին",
        html: `<p class="movie-meta" style="font-size:12px;margin-bottom:14px">Բոլոր հայկական սերիալները և թարմացումները հասանելի են մեր Telegram ալիքում։</p><a class="primary-btn" href="${escapeHTML(decodeLink("telegramChannel"))}" target="_blank" rel="noopener noreferrer">${SVG.telegram} Բացել Telegram</a>`
      }),
      about: () => ({
        title: "Մեր մասին",
        html: `<p class="movie-meta" style="font-size:12px">Hayerov TV-ն հայկական սերիալների ու հայկական հեռուստաալիքների հարմար հարթակ է՝ ստեղծված արագ որոնման և դիտման համար։</p>`
      }),
      contact: () => ({
        title: "Կապ մեզ հետ",
        html: `<p class="movie-meta" style="font-size:12px;margin-bottom:10px">Հարցերի և առաջարկների համար գրեք մեզ՝</p><p><a href="mailto:${escapeHTML(decodeLink("email"))}">${escapeHTML(decodeLink("email"))}</a></p><p style="margin-top:10px"><a class="primary-btn" href="${escapeHTML(decodeLink("supportBot"))}" target="_blank" rel="noopener noreferrer">Աջակցության բոտ</a></p>`
      }),
      advertising: () => ({
        title: "Գովազդ հարթակում",
        html: `<p class="movie-meta" style="font-size:12px;margin-bottom:14px">Կայքում կամ Telegram ալիքում գովազդ տեղադրելու համար կապ հաստատեք մեր մենեջերի հետ։</p><a class="primary-btn" href="${escapeHTML(decodeLink("adsBot"))}" target="_blank" rel="noopener noreferrer">${SVG.telegram} Գովազդի բաժին</a>`
      })
    };

    document.querySelectorAll("[data-info-modal]").forEach(el => {
      el.addEventListener("click", () => {
        const fn = modalContent[el.dataset.infoModal];
        if (!fn) return;
        const res = fn();
        infoTitle.textContent = res.title;
        infoBody.innerHTML = res.html;
        infoOverlay.classList.add("open");
      });
    });

    document.getElementById("infoClose")?.addEventListener("click", () => infoOverlay.classList.remove("open"));
    infoOverlay.addEventListener("click", e => { if (e.target === infoOverlay) infoOverlay.classList.remove("open"); });
  }

  function renderStackedChannels(containerEl, options = {}) {
    if (!containerEl) return;
    const { filter = "all", excludeSlug = "", rootPrefix = "" } = options;
    const list = (window.HAYEROV_CHANNELS || []).filter(ch =>
      (filter === "all" || ch.category === filter) && ch.slug !== excludeSlug
    );
    containerEl.innerHTML = "";
    list.forEach((ch, idx) => {
      const row = document.createElement("article");
      row.className = "channel-row";
      row.style.animationDelay = `${idx * 30}ms`;
      const primaryLogo = ch.remotePoster || (rootPrefix + ch.logo);
      const fallbackLogo = rootPrefix + ch.logo;
      const configuredTarget = ch.playerUrl || ("pages/channels/player.html?ch=" + encodeURIComponent(ch.slug));
      const targetUrl = /^https?:\/\//i.test(configuredTarget)
        ? configuredTarget
        : "/" + String(configuredTarget).replace(/^\/+/, "");

      row.innerHTML = `
        <div class="channel-row-thumb ${ch.logoFit ? "fit-" + ch.logoFit : ""}">
          <img src="${escapeHTML(primaryLogo)}" alt="${escapeHTML(ch.title)}" referrerpolicy="no-referrer" decoding="async">
        </div>
        <div class="channel-row-info">
          <div class="channel-row-title">${escapeHTML(ch.title)}</div>
          <div class="channel-row-meta">${escapeHTML(ch.categoryName)} • ${escapeHTML(ch.quality)}</div>
        </div>
        <div class="channel-row-live"><i></i> LIVE</div>
        <div class="channel-row-arrow">${SVG.play}</div>
      `;
      bindImgFallback(row.querySelector("img"), fallbackLogo);
      row.addEventListener("click", () => { window.location.href = targetUrl; });
      containerEl.appendChild(row);
    });
  }

  function buildShareMarkup(title, shareUrl) {
    const text = `Ես դիտում եմ «${title}» ուղիղ եթերը Hayerov TV կայքում՝ անվճար և բարձր որակով։ Միացիր դու էլ․`;
    const encUrl = encodeURIComponent(shareUrl);
    const encText = encodeURIComponent(text);
    const encFull = encodeURIComponent(`${text} ${shareUrl}`);
    return `
      <div class="share-bar">
        <div class="share-label">${SVG.share} <span>Կիսվել և պատճենել</span></div>
        <div class="share-actions">
          <a class="share-btn share-tg" href="https://t.me/share/url?url=${encUrl}&text=${encText}" target="_blank" rel="noopener noreferrer" title="Կիսվել Telegram-ում" aria-label="Telegram">${SVG.telegram}</a>
          <a class="share-btn share-vk" href="https://vk.com/share.php?url=${encUrl}&title=${encText}" target="_blank" rel="noopener noreferrer" title="Կիսվել VK-ում" aria-label="VK">${SVG.vk}</a>
          <a class="share-btn share-fb" href="https://www.facebook.com/sharer/sharer.php?u=${encUrl}" target="_blank" rel="noopener noreferrer" title="Կիսվել Facebook-ում" aria-label="Facebook">${SVG.facebook}</a>
          <a class="share-btn share-wa" href="https://api.whatsapp.com/send?text=${encFull}" target="_blank" rel="noopener noreferrer" title="Կիսվել WhatsApp-ում" aria-label="WhatsApp">${SVG.whatsapp}</a>
          <a class="share-btn share-vb" href="viber://forward?text=${encFull}" title="Կիսվել Viber-ում" aria-label="Viber">${SVG.viber}</a>
          <button class="share-copy-btn" type="button" data-share-copy="${escapeHTML(shareUrl)}">${SVG.copy} <span>Պատճենել հղումը</span></button>
        </div>
      </div>
    `;
  }

  function bindShareCopyButtons(root = document) {
    root.querySelectorAll("[data-share-copy]").forEach(btn => {
      btn.addEventListener("click", async () => {
        const val = btn.dataset.shareCopy || window.location.href;
        try { await navigator.clipboard.writeText(val); } catch (_) {}
        const old = btn.innerHTML;
        btn.classList.add("copied");
        btn.innerHTML = `${SVG.check} <span>Պատճենված է</span>`;
        setTimeout(() => { btn.classList.remove("copied"); btn.innerHTML = old; }, 1400);
      });
    });
  }

  return {
    SVG, escapeHTML, bindImgFallback, initBrandLogoToggle, initTheme, decodeLink,
    initHamburgerDrawer, initFooterClock, initDonate, initInfoModals,
    renderStackedChannels, buildShareMarkup, bindShareCopyButtons
  };
})();

(function () {
  function injectLiveInternet() {
    if (document.getElementById("licnt63FD")) return;
    var target = document.querySelector(".footer-bottom") || document.querySelector("footer .container") || document.querySelector("footer");
    if (!target) {
      var f = document.createElement("footer");
      f.className = "site-footer";
      f.innerHTML = '<div class="container"><div class="footer-bottom"></div></div>';
      document.body.appendChild(f);
      target = f.querySelector(".footer-bottom");
    }
    var a = document.createElement("a");
    a.setAttribute("href", "https://www.liveinternet.ru/click");
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener noreferrer");
    var img = document.createElement("img");
    img.setAttribute("id", "licnt63FD");
    img.width = 88;
    img.height = 15;
    img.style.border = "0";
    img.title = "LiveInternet: показано число посетителей за сегодня";
    img.alt = "";
    img.src = "https://counter.yadro.ru/hit?t23.6;r" + escape(document.referrer) +
      ((typeof screen === "undefined") ? "" : ";s" + screen.width + "*" + screen.height + "*" + (screen.colorDepth ? screen.colorDepth : screen.pixelDepth)) +
      ";u" + escape(document.URL) + ";h" + escape(document.title.substring(0, 150)) + ";" + Math.random();
    a.appendChild(img);
    target.appendChild(a);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectLiveInternet, { once: true });
  } else {
    injectLiveInternet();
  }

  try {
    if (window.location.pathname.includes('watch/')) return;
    const loadAds = () => {
      if (!document.querySelector('script[src*="ads.js"]')) {
        const s = document.createElement('script');
        s.defer = true;
        s.src = '/assets/js/ads.js?v=20261221';
        (document.head || document.documentElement).appendChild(s);
      }
      if (!document.querySelector('script[src*="site-enhancements.js"]')) {
        const se = document.createElement('script');
        se.defer = true;
        se.src = '/assets/js/site-enhancements.js?v=20261221';
        (document.head || document.documentElement).appendChild(se);
      }
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', loadAds, { once: true });
    } else {
      loadAds();
    }
  } catch (_) {}
})();
