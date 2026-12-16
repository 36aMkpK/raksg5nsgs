(function () {
  "use strict";

  if (window.__hayerovSiteEnhancementsLoaded) return;
  window.__hayerovSiteEnhancementsLoaded = true;

  var SUPPORTED_LANGS = ["hy", "ru", "en"];
  var LANG_STORAGE_KEYS = ["hayerov_lang", "hayerov_site_lang"];

  var LANG_META = {
    hy: {
      code: "hy",
      label: "Հայերեն",
      svg:
        '<svg viewBox="0 0 36 24" width="22" height="15" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="36" height="8" y="0" fill="#D90012"/>' +
          '<rect width="36" height="8" y="8" fill="#0033A0"/>' +
          '<rect width="36" height="8" y="16" fill="#F2A800"/>' +
        '</svg>'
    },
    ru: {
      code: "ru",
      label: "Русский",
      svg:
        '<svg viewBox="0 0 36 24" width="22" height="15" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="36" height="8" y="0" fill="#FFFFFF"/>' +
          '<rect width="36" height="8" y="8" fill="#0039A6"/>' +
          '<rect width="36" height="8" y="16" fill="#D52B1E"/>' +
        '</svg>'
    },
    en: {
      code: "en",
      label: "English",
      svg:
        '<svg viewBox="0 0 36 24" width="22" height="15" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="36" height="24" fill="#012169"/>' +
          '<path d="M0,0 L36,24 M36,0 L0,24" stroke="#FFFFFF" stroke-width="4.5"/>' +
          '<path d="M0,0 L36,24 M36,0 L0,24" stroke="#C8102E" stroke-width="2.2"/>' +
          '<path d="M18,0 V24 M0,12 H36" stroke="#FFFFFF" stroke-width="7"/>' +
          '<path d="M18,0 V24 M0,12 H36" stroke="#C8102E" stroke-width="4"/>' +
        '</svg>'
    }
  };

  var NAV_ITEMS = [
    { key: "home", href: "#home", target: "#home", labels: { hy: "Գլխավոր", ru: "Главная", en: "Home" } },
    { key: "movies", href: "#moviesSection", target: "#moviesSection", labels: { hy: "Ֆիլմեր", ru: "Фильмы", en: "Movies" } },
    { key: "series", href: "#series", target: "#series", labels: { hy: "Սերիալներ", ru: "Сериалы", en: "Series" } },
    { key: "cartoons", href: "#cartoonsSection", target: "#cartoonsSection", labels: { hy: "Մուլտֆիլմեր", ru: "Мультфильмы", en: "Cartoons" } },
    { key: "channels", href: "#channels", target: "#channels", labels: { hy: "Հեռուստաալիքներ", ru: "Телеканалы", en: "TV Channels" } }
  ];

  function getLang() {
    try {
      var qp = new URLSearchParams(window.location.search).get("lang");
      if (qp && SUPPORTED_LANGS.indexOf(qp) !== -1) return qp;
      var pathMatch = (window.location.pathname || "").match(/^\/(hy|ru|en)(\/|$)/);
      if (pathMatch && SUPPORTED_LANGS.indexOf(pathMatch[1]) !== -1) return pathMatch[1];
      for (var i = 0; i < LANG_STORAGE_KEYS.length; i++) {
        var saved = localStorage.getItem(LANG_STORAGE_KEYS[i]);
        if (saved && SUPPORTED_LANGS.indexOf(saved) !== -1) return saved;
      }
    } catch (_) {}
    var docLang = (document.documentElement.lang || "").toLowerCase();
    return SUPPORTED_LANGS.indexOf(docLang) !== -1 ? docLang : "hy";
  }

  function setLang(lang) {
    var code = SUPPORTED_LANGS.indexOf(lang) !== -1 ? lang : "hy";
    try {
      for (var i = 0; i < LANG_STORAGE_KEYS.length; i++) {
        localStorage.setItem(LANG_STORAGE_KEYS[i], code);
      }
    } catch (_) {}
    document.documentElement.lang = code;
    try {
      var p = (window.location.pathname || "/").replace(/\/+$/, "") || "/";
      if (["/", "/index.html", "/hy", "/ru", "/en"].indexOf(p) !== -1) {
        window.history.pushState(null, "", "/" + code + "/");
      }
    } catch (_) {}

    if (typeof window.applyLanguage === "function") {
      try {
        window.applyLanguage(code);
      } catch (_) {}
    }
    if (window.HayerovCatalog && typeof window.HayerovCatalog.setLanguage === "function") {
      try {
        window.HayerovCatalog.setLanguage(code);
      } catch (_) {}
    }

    syncNyCountdown();
    updateDrawerNavLabels();
    renderLangDropdown();
  }

  function injectStyles() {
    if (document.getElementById("hayerov-site-enhancements-styles")) return;
    var style = document.createElement("style");
    style.id = "hayerov-site-enhancements-styles";
    style.textContent =
      ".se-lang-dropdown{position:relative;display:inline-flex;align-items:center;margin:0;align-self:flex-start;}" +
      ".se-lang-trigger{display:inline-flex;align-items:center;gap:8px;padding:6px 10px;border-radius:10px;" +
        "border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.06);color:inherit;" +
        "cursor:pointer;font-size:13px;line-height:1;transition:background .2s,border-color .2s;}" +
      "body.light .se-lang-trigger{border-color:rgba(0,0,0,0.14);background:rgba(0,0,0,0.04);}" +
      ".se-lang-trigger:hover{border-color:rgba(255,255,255,0.34);background:rgba(255,255,255,0.11);}" +
      "body.light .se-lang-trigger:hover{border-color:rgba(0,0,0,0.28);background:rgba(0,0,0,0.08);}" +
      ".se-lang-trigger svg,.se-lang-option svg{display:block;border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,0.15);}" +
      ".se-lang-arrow{font-size:11px;opacity:.85;transition:transform .2s;}" +
      ".se-lang-dropdown.open .se-lang-arrow{transform:rotate(180deg);}" +
      ".se-lang-menu{position:absolute;top:calc(100% + 6px);left:0;min-width:136px;padding:5px;border-radius:10px;" +
        "background:#16161a;border:1px solid rgba(255,255,255,0.14);box-shadow:0 12px 28px rgba(0,0,0,0.45);" +
        "display:none;flex-direction:column;gap:4px;z-index:200;}" +
      "body.light .se-lang-menu{background:#ffffff;border-color:rgba(0,0,0,0.12);box-shadow:0 12px 28px rgba(0,0,0,0.14);}" +
      ".se-lang-dropdown.open .se-lang-menu{display:flex;}" +
      ".se-lang-option{display:flex;align-items:center;gap:8px;width:100%;padding:7px 9px;border:0;border-radius:7px;" +
        "background:transparent;color:inherit;font-size:13px;font-weight:500;cursor:pointer;text-align:left;}" +
      ".se-lang-option:hover{background:rgba(255,255,255,0.1);}" +
      "body.light .se-lang-option:hover{background:rgba(0,0,0,0.06);}" +
      ".drawer-nav{display:flex;flex-direction:column;gap:8px;}" +
      ".footer-social-links{display:flex;align-items:center;gap:10px;margin-top:14px;}" +
      ".footer-social-btn{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;" +
        "border-radius:10px;border:1px solid rgba(255,255,255,0.15);background:rgba(255,255,255,0.05);" +
        "color:inherit;text-decoration:none;transition:transform .18s,background .18s,border-color .18s;}" +
      "body.light .footer-social-btn{border-color:rgba(0,0,0,0.14);background:rgba(0,0,0,0.04);}" +
      ".footer-social-btn:hover{transform:translateY(-2px);background:rgba(255,255,255,0.12);border-color:rgba(255,255,255,0.32);}" +
      "body.light .footer-social-btn:hover{background:rgba(0,0,0,0.09);border-color:rgba(0,0,0,0.28);}" +
      ".footer-social-btn svg{width:18px;height:18px;fill:currentColor;display:block;}";
    document.head.appendChild(style);
  }

  /* 1. New Year Countdown Fix (until Dec 31) */
  var isUpdatingNy = false;
  var nyObserver = null;

  function getDaysUntilDec31() {
      var ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Yerevan', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    var parts = ymd.split('-');
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    var todayUtc = Date.UTC(y, m - 1, d);
    var dec31Utc = Date.UTC(y, 11, 31);
    if (todayUtc > dec31Utc) dec31Utc = Date.UTC(y + 1, 11, 31);
    return Math.max(0, Math.round((dec31Utc - todayUtc) / 86400000));
  }

  function formatNyText(lang, days) {
    if (lang === "ru") return "До Нового года: " + days + " дн.";
    if (lang === "en") return "New Year in: " + days + " days";
    return "Ամանորին մնաց՝ " + days + " օր";
  }

  function syncNyCountdown() {
    if (isUpdatingNy) return;
    var el = document.querySelector(".footer-ny-days") || document.getElementById("footerNyDays");
    if (!el) {
      var card = document.querySelector(".footer-clock-card");
      if (!card) return;
      el = document.createElement("div");
      el.className = "footer-ny-days";
      el.id = "footerNyDays";
      card.appendChild(el);
    }
    var target = formatNyText(getLang(), getDaysUntilDec31());
    if (el.textContent !== target) {
      isUpdatingNy = true;
      try {
        el.textContent = target;
      } finally {
        isUpdatingNy = false;
      }
    }
  }

  function initNyCountdownFix() {
    syncNyCountdown();
    var card = document.querySelector(".footer-clock-card");
    if (card && !nyObserver) {
      nyObserver = new MutationObserver(function () {
        if (!isUpdatingNy) syncNyCountdown();
      });
      nyObserver.observe(card, { childList: true, characterData: true, subtree: true });
    }
    window.setInterval(syncNyCountdown, 15000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) syncNyCountdown();
    });
  }

  /* 2. Language Flags Dropdown */
  var langDocBound = false;

  function renderLangDropdown() {
    var container = document.querySelector(".drawer-langs, .drawer-lang-switcher");
    if (!container) return;

    var activeCode = getLang();
    var activeMeta = LANG_META[activeCode] || LANG_META.hy;
    var others = SUPPORTED_LANGS.filter(function (c) { return c !== activeCode; });

    container.classList.add("se-lang-dropdown");
    container.innerHTML = "";

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "se-lang-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-label", activeMeta.label);
    trigger.innerHTML = activeMeta.svg + '<span class="se-lang-arrow">▾</span>';

    var menu = document.createElement("div");
    menu.className = "se-lang-menu";
    menu.setAttribute("role", "listbox");

    others.forEach(function (code) {
      var meta = LANG_META[code];
      var opt = document.createElement("button");
      opt.type = "button";
      opt.className = "se-lang-option drawer-lang-btn";
      opt.dataset.lang = code;
      opt.setAttribute("role", "option");
      opt.setAttribute("aria-label", meta.label);
      opt.innerHTML = meta.svg + "<span>" + meta.label + "</span>";
      opt.addEventListener("click", function (e) {
        e.stopPropagation();
        container.classList.remove("open");
        trigger.setAttribute("aria-expanded", "false");
        setLang(code);
      });
      menu.appendChild(opt);
    });

    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      var isOpen = container.classList.toggle("open");
      trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    container.appendChild(trigger);
    container.appendChild(menu);

    if (!langDocBound) {
      langDocBound = true;
      document.addEventListener("click", function (e) {
        document.querySelectorAll(".se-lang-dropdown.open").forEach(function (dd) {
          if (!dd.contains(e.target)) {
            dd.classList.remove("open");
            var tr = dd.querySelector(".se-lang-trigger");
            if (tr) tr.setAttribute("aria-expanded", "false");
          }
        });
      });
    }
  }

  /* 3. Drawer Navigation (.drawer-nav) */
  function closeDrawer() {
    var overlay = document.getElementById("drawerOverlay");
    if (overlay) overlay.classList.remove("open");
    var drawer = document.querySelector(".drawer");
    if (drawer) drawer.classList.remove("open");
    document.body.style.overflow = "";
  }

 function handleNavClick(item, e) {
    if (e) e.preventDefault();
    closeDrawer();

    if (item.key === "movies" || item.key === "series" || item.key === "cartoons") {
      if (window.HayerovCatalog && typeof window.HayerovCatalog.openSection === "function") {
        window.HayerovCatalog.openSection(item.key);
        return;
      }
      var targetEl = document.querySelector(item.target);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.location.href = "/" + item.href;
      }
      return;
    }

    if (window.HayerovCatalog && typeof window.HayerovCatalog.exitSection === "function") {
      try {
        window.HayerovCatalog.exitSection();
      } catch (_) {}
    }

    if (item.key === "home") {
      if (!document.querySelector("#series") && !document.querySelector("#channels")) {
        window.location.href = "/" + item.href;
        return;
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    var chanEl = document.querySelector(item.target);
    if (chanEl) {
      chanEl.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.location.href = "/" + item.href;
    }
  }
  function ensureDrawerNav() {
    var panel = document.querySelector(".drawer-panel");
    var nav = document.querySelector(".drawer-nav");

    if (!nav && panel) {
      nav = document.createElement("div");
      nav.className = "drawer-nav";
      var anchor =
        panel.querySelector(".drawer-langs, .drawer-lang-switcher") ||
        panel.querySelector(".drawer-search-box") ||
        panel.querySelector(".drawer-head");
      if (anchor) {
        anchor.insertAdjacentElement("afterend", nav);
      } else {
        panel.insertBefore(nav, panel.firstChild);
      }

      panel.querySelectorAll(":scope > a.drawer-link").forEach(function (a) {
        var href = (a.getAttribute("href") || "").toLowerCase();
        if (
          href.endsWith("#home") ||
          href.endsWith("#series") ||
          href.endsWith("#channels") ||
          href.endsWith("#moviessection") ||
          href.endsWith("#cartoonssection")
        ) {
          a.remove();
        }
      });
    }

    if (!nav) return;

    var lang = getLang();
    NAV_ITEMS.forEach(function (item) {
      var link = nav.querySelector('a[data-se-nav="' + item.key + '"]') || nav.querySelector('a[href="' + item.href + '"]');
      if (!link) {
        link = document.createElement("a");
        link.className = "drawer-link";
        link.setAttribute("href", item.href);
        nav.appendChild(link);
      }
      link.dataset.seNav = item.key;
      link.textContent = item.labels[lang] || item.labels.hy;
      if (!link.__seNavBound) {
        link.__seNavBound = true;
        link.addEventListener("click", function (e) {
          handleNavClick(item, e);
        });
      }
    });
  }

  function updateDrawerNavLabels() {
    var nav = document.querySelector(".drawer-nav");
    if (!nav) return;
    var lang = getLang();
    NAV_ITEMS.forEach(function (item) {
      var link = nav.querySelector('a[data-se-nav="' + item.key + '"]');
      if (link) {
        link.textContent = item.labels[lang] || item.labels.hy;
      }
    });
  }

  /* 4. Footer VK & Telegram SVG Links */
  function initFooterSocials() {
    var footer = document.querySelector(".site-footer");
    if (!footer || footer.querySelector(".footer-social-links")) return;

    var host =
      footer.querySelector(".footer-grid > div:first-child") ||
      footer.querySelector(".footer-bottom") ||
      footer.querySelector(".container") ||
      footer;

    var wrap = document.createElement("div");
    wrap.className = "footer-social-links";
    wrap.innerHTML =
      '<a class="footer-social-btn" href="https://vk.ru/hayerov_tv" target="_blank" rel="noopener noreferrer" aria-label="VK" title="VK">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M12.785 16.241s.288-.032.436-.194c.136-.148.132-.427.132-.427s-.02-1.304.576-1.496c.588-.188 1.344 1.26 2.144 1.816.605.42 1.064.328 1.064.328l2.14-.03s1.12-.07.59-.962c-.044-.074-.31-.66-1.594-1.868-1.344-1.264-1.164-1.06.456-3.246.988-1.334 1.384-2.148 1.26-2.496-.118-.332-.848-.244-.848-.244l-2.408.015s-.178-.025-.31.055c-.128.078-.212.26-.212.26s-.38 1.028-.89 1.904c-1.072 1.842-1.502 1.94-1.678 1.825-.408-.266-.306-1.07-.306-1.64 0-1.784.268-2.528-.522-2.72-.262-.064-.456-.106-1.126-.113-.86-.008-1.588.003-2 .206-.274.136-.486.44-.358.458.16.021.522.099.714.364.248.342.24 1.11.24 1.11s.142 2.114-.334 2.376c-.326.18-.774-.188-1.736-1.872-.492-.858-.864-1.808-.864-1.808s-.072-.178-.2-.274c-.156-.116-.374-.152-.374-.152l-2.288.015s-.344.01-.47.16c-.112.134-.008.412-.008.412s1.792 4.246 3.82 6.384c1.86 1.96 3.974 1.832 3.974 1.832h.958z"/>' +
        '</svg>' +
      '</a>' +
      '<a class="footer-social-btn" href="https://t.me/tvhayerov" target="_blank" rel="noopener noreferrer" aria-label="Telegram" title="Telegram">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"/>' +
        '</svg>' +
      '</a>';

    host.appendChild(wrap);
  }

  function hookLanguageChanges() {
    if (typeof window.applyLanguage === "function" && !window.applyLanguage.__seWrapped) {
      var origApply = window.applyLanguage;
      var wrapped = function () {
        var res = origApply.apply(this, arguments);
        syncNyCountdown();
        updateDrawerNavLabels();
        renderLangDropdown();
        return res;
      };
      wrapped.__seWrapped = true;
      window.applyLanguage = wrapped;
    }
  }

  function init() {
    injectStyles();
    hookLanguageChanges();
    initNyCountdownFix();
    renderLangDropdown();
    ensureDrawerNav();
    initFooterSocials();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
