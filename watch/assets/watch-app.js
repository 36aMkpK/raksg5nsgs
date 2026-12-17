(function () {
  document.addEventListener("contextmenu", function (e) {
    if (!e.target || !e.target.closest("input, select, textarea")) {
      e.preventDefault();
    }
  });
  document.addEventListener("dragstart", function (e) {
    if (!e.target || !e.target.closest("input, select, textarea")) {
      e.preventDefault();
    }
  });

  var SUN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  var MOON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function isDaytimeNow() {
    var cfg = window.HAYEROV_CONFIG || { dayStartHour: 6, nightStartHour: 18 };
    var hour = new Date().getHours();
    return hour >= (cfg.dayStartHour || 6) && hour < (cfg.nightStartHour || 18);
  }

  function applyTheme(mode) {
    var resolvedLight = mode === "auto" ? isDaytimeNow() : mode === "light";
    document.body.classList.toggle("light", resolvedLight);
    var icon = document.getElementById("themeIcon");
    var btn = document.getElementById("themeToggle");
    if (icon) icon.innerHTML = resolvedLight ? SUN_SVG : MOON_SVG;
    if (btn) {
      btn.setAttribute("aria-label", resolvedLight ? "Ցերեկային ռեժիմ" : "Գիշերային ռեժիմ");
      btn.setAttribute("title", resolvedLight ? "Ցերեկային ռեժիմ" : "Գիշերային ռեժիմ");
    }
  }

  (function initTheme() {
    var saved = localStorage.getItem("hayerov_theme_mode") || "auto";
    applyTheme(saved);
    var btn = document.getElementById("themeToggle");
    if (btn) {
      btn.addEventListener("click", function () {
        var cur = localStorage.getItem("hayerov_theme_mode") || "auto";
        var next = cur === "auto" ? "light" : cur === "light" ? "dark" : "auto";
        localStorage.setItem("hayerov_theme_mode", next);
        applyTheme(next);
      });
    }
  })();

  (function initFooterClock() {
    var yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
    var timeEl = document.getElementById("footerTime");
    var dateEl = document.getElementById("footerDate");
    if (!timeEl || !dateEl) return;
    var months = ["Հունվարի", "Փետրվարի", "Մարտի", "Ապրիլի", "Մայիսի", "Հունիսի", "Հուլիսի", "Օգոստոսի", "Սեպտեմբերի", "Հոկտեմբերի", "Նոյեմբերի", "Դեկտեմբերի"];
    var dows = ["Կիրակի", "Երկուշաբթի", "Երեքշաբթի", "Չորեքշաբթի", "Հինգշաբթի", "Ուրբաթ", "Շաբաթ"];
    function pad(n) { return n < 10 ? "0" + n : String(n); }
    function update() {
      var realNow = new Date(); var now = new Date(realNow.toLocaleString("en-US", { timeZone: "Asia/Yerevan" })); var ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Yerevan", year: "numeric", month: "2-digit", day: "2-digit" }).format(realNow); var pts = ymd.split("-"); var yy = parseInt(pts[0], 10), mm = parseInt(pts[1], 10), dd = parseInt(pts[2], 10); var todayUtc = Date.UTC(yy, mm - 1, dd); var dec31Utc = Date.UTC(yy, 11, 31); if (todayUtc > dec31Utc) dec31Utc = Date.UTC(yy + 1, 11, 31); var nyEl = document.getElementById("footerNyDays"); if (nyEl) nyEl.textContent = "Ամանորին մնաց՝ " + Math.max(0, Math.round((dec31Utc - todayUtc) / 86400000)) + " օր";
      timeEl.textContent = pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
      dateEl.textContent = dows[now.getDay()] + ", " + now.getDate() + " " + months[now.getMonth()] + " " + now.getFullYear();
    }
    update();
    setInterval(update, 1000);
  })();

  var AD_SCRIPT_B64 = "aWYgKHR5cGVvZiBzaG93XzEyNDc4MzY2ID09PSAnZnVuY3Rpb24nKSB7IHNob3dfMTI0NzgzNjYoeyB0eXBlOiAnaW5BcHAnLCBpbkFwcFNldHRpbmdzOiB7IGZyZXF1ZW5jeTogMiwgY2FwcGluZzogMC4xLCBpbnRlcnZhbDogMzAsIHRpbWVvdXQ6IDUsIGV2ZXJ5UGFnZTogZmFsc2UgfSB9KTsgfQ==";

  var LABELS = {
    hy: {
      loading: "Բեռնվում է...",
      notFound: "Նյութը չի գտնվել։",
      episodes: "Սերիա",
      episodePrefix: "Սերիա ",
      description: "Նկարագրություն",
      actors: "Դերասաններ՝ "
    },
    ru: {
      loading: "Загрузка...",
      notFound: "Материал не найден.",
      episodes: "Серия",
      episodePrefix: "Серия ",
      description: "Описание",
      actors: "В ролях: "
    },
    en: {
      loading: "Loading...",
      notFound: "Content not found.",
      episodes: "Episode",
      episodePrefix: "Episode ",
      description: "Description",
      actors: "Cast: "
    }
  };

  var params = new URLSearchParams(window.location.search);
  var id = (params.get("id") || "").trim();
  var rawLang = (params.get("lang") || "hy").trim().toLowerCase();
  var lang = ["hy", "ru", "en"].indexOf(rawLang) !== -1 ? rawLang : "hy";
  var t = LABELS[lang];

  document.documentElement.lang = lang;
  var statusEl = document.getElementById("watchStatus");
  var contentEl = document.getElementById("watchContent");
  var titleEl = document.getElementById("watchTitle");
  var playerAdShield = document.getElementById("playerAdShield");
  var playerFrame = document.getElementById("playerFrame");
  var episodesBar = document.getElementById("episodesBar");
  var episodesLabel = document.getElementById("episodesLabel");
  var episodeSelect = document.getElementById("episodeSelect");
  var watchMetaEl = document.getElementById("watchMeta");
  var descWrapEl = document.getElementById("watchDescWrap");
  var descTitleEl = document.getElementById("watchDescTitle");
  var descEl = document.getElementById("watchDescription");
  var actorsEl = document.getElementById("watchActors");

  statusEl.textContent = t.loading;
  if (descTitleEl) descTitleEl.textContent = t.description;
  if (descWrapEl && descEl) {
    descWrapEl.addEventListener("click", function () {
      descEl.classList.toggle("is-clamped");
    });
  }

  function decodeB64(b64) {
    if (!b64) return "";
    if (window.HayerovCodec && typeof window.HayerovCodec.decode === "function") {
      return window.HayerovCodec.decode(b64);
    }
    try {
      var bin = atob(b64);
      var bytes = Uint8Array.from(bin, function (c) { return c.charCodeAt(0); });
      return new TextDecoder().decode(bytes);
    } catch (e) {
      try {
        return atob(b64);
      } catch (err) {
        return "";
      }
    }
  }

  function getLocalized(val) {
    if (!val) return "";
    if (typeof val === "string") return val;
    if (typeof val === "object") {
      return val[lang] || val.hy || val.en || val.ru || "";
    }
    return "";
  }

  function loadScript(src, cacheBust) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = src + "?v=" + cacheBust;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  var watchAdCfg = null;
  var shieldRestoreTimer = null;

  var sdkLoading = false;
  var sdkWaiters = [];

  function parseWatchAd(scriptB64) {
    var decoded = decodeB64(scriptB64 || AD_SCRIPT_B64);
    var match = decoded ? decoded.match(/show_(\d+)/) : null;
    var zoneId = match ? match[1] : "12478366";
    return {
      decoded: decoded,
      zoneId: zoneId,
      fnName: "show_" + zoneId
    };
  }

  function ensureWatchSdk(scriptB64, onReady) {
    var info = parseWatchAd(scriptB64);
    if (typeof window[info.fnName] === "function") {
      if (typeof onReady === "function") onReady(info);
      return;
    }
    if (typeof onReady === "function") {
      sdkWaiters.push(onReady);
    }
    if (sdkLoading) return;
    sdkLoading = true;
    var sdkScript = document.createElement("script");
    sdkScript.src = "https://libtl.com/sdk.js";
    sdkScript.setAttribute("data-zone", info.zoneId);
    sdkScript.setAttribute("data-sdk", info.fnName);
    sdkScript.async = true;
    sdkScript.onload = function () {
      sdkLoading = false;
      var waiters = sdkWaiters.splice(0, sdkWaiters.length);
      waiters.forEach(function (cb) {
        try { cb(info); } catch (e) {}
      });
    };
    sdkScript.onerror = function () {
      sdkLoading = false;
      sdkWaiters.length = 0;
    };
    document.head.appendChild(sdkScript);
  }

  function runWatchAd(scriptB64) {
    try {
      ensureWatchSdk(scriptB64, function (info) {
        var fn = window[info.fnName];
        if (typeof fn === "function") {
          try {
            Promise.resolve(fn()).catch(function () {});
          } catch (e) {}
        }
      });
    } catch (e) {}
  }

  function activateAdShield() {
    if (!watchAdCfg || !watchAdCfg.enabled || !watchAdCfg.clickOverlay || !playerAdShield) return;
    if (shieldRestoreTimer) {
      clearTimeout(shieldRestoreTimer);
      shieldRestoreTimer = null;
    }
    playerAdShield.style.display = "block";
  }

  function scheduleAdShieldRestore() {
    if (shieldRestoreTimer) {
      clearTimeout(shieldRestoreTimer);
    }
    shieldRestoreTimer = setTimeout(function () {
      shieldRestoreTimer = null;
      if (watchAdCfg && watchAdCfg.enabled && watchAdCfg.clickOverlay && playerAdShield) {
        playerAdShield.style.display = "block";
      }
    }, 5000);
  }

  fetch("/config/watch-ads.json?v=" + Date.now(), { cache: "no-store" })
    .then(function (res) {
      return res.ok ? res.json() : null;
    })
    .then(function (cfg) {
      if (cfg && cfg.enabled) {
        watchAdCfg = cfg;
        ensureWatchSdk(watchAdCfg.scriptB64);
        if (cfg.clickOverlay && playerAdShield) {
          playerAdShield.style.display = "block";
          playerAdShield.addEventListener("click", function () {
            runWatchAd(watchAdCfg.scriptB64);
            playerAdShield.style.display = "none";
            scheduleAdShieldRestore();
          });
        }
      }
    })
    .catch(function () {});

  var cacheBust = Date.now();
  loadScript("/config/settings.js", cacheBust)
    .then(function () {
      applyTheme(localStorage.getItem("hayerov_theme_mode") || "auto");
      return Promise.all([
        loadScript("/data/series.js", cacheBust),
        loadScript("/data/movies.js", cacheBust),
        loadScript("/data/watchpages.js", cacheBust).catch(function () {})
      ]);
    })
    .then(function () {
      var allItems = [].concat(
        Array.isArray(window.HAYEROV_WATCHPAGES) ? window.HAYEROV_WATCHPAGES : [],
        Array.isArray(window.HAYEROV_MOVIES) ? window.HAYEROV_MOVIES : [],
        Array.isArray(window.HAYEROV_SERIES) ? window.HAYEROV_SERIES : []
      );

      var item = id
        ? allItems.find(function (entry) {
            return entry && (String(entry.pageToken) === id || String(entry.id) === id);
          })
        : null;

      if (!item) {
        statusEl.textContent = t.notFound;
        return;
      }

      var titleText = getLocalized(item.title) || item.originalTitle || "";
      titleEl.textContent = titleText;
      if (titleText) {
        document.title = titleText;
      }

      var mainIframeSrc = decodeB64(item.iframeB64) || item.iframeUrl || "";
      var episodes = Array.isArray(item.episodesList) ? item.episodesList : [];

      if (episodes.length > 0) {
        episodesLabel.textContent = t.episodes + ":";
        episodeSelect.innerHTML = "";
        episodes.forEach(function (ep, idx) {
          var opt = document.createElement("option");
          var epSrc = decodeB64(ep && ep.iframeB64) || (ep && ep.iframeUrl) || "";
          opt.value = epSrc;
          opt.textContent = (ep && getLocalized(ep.title)) || (t.episodePrefix + (idx + 1));
          episodeSelect.appendChild(opt);
        });

        var lastIdx = episodes.length - 1;
        episodeSelect.selectedIndex = lastIdx;
        if (episodeSelect.options[lastIdx] && episodeSelect.options[lastIdx].value) {
          mainIframeSrc = episodeSelect.options[lastIdx].value;
        }

        episodeSelect.addEventListener("change", function () {
          if (episodeSelect.value) {
            playerFrame.src = episodeSelect.value;
          }
          activateAdShield();
          if (watchAdCfg && watchAdCfg.enabled) {
            runWatchAd(watchAdCfg.scriptB64);
          }
        });

        episodesBar.classList.add("visible");
      }

      if (mainIframeSrc) {
        playerFrame.src = mainIframeSrc;
      }

      var hasMeta = false;
      var descText = getLocalized(item.description);
      if (descText && descWrapEl && descEl) {
        descEl.textContent = descText;
        descEl.classList.add("is-clamped");
        descWrapEl.style.display = "block";
        hasMeta = true;
      }

      var actorsText = "";
      if (Array.isArray(item.actors) && item.actors.length > 0) {
        actorsText = item.actors.join(", ");
      } else if (typeof item.actors === "string" && item.actors.trim()) {
        actorsText = item.actors.trim();
      }
      if (actorsText) {
        actorsEl.innerHTML = "";
        var strong = document.createElement("strong");
        strong.textContent = t.actors;
        actorsEl.appendChild(strong);
        actorsEl.appendChild(document.createTextNode(actorsText));
        actorsEl.style.display = "block";
        hasMeta = true;
      }

      if (hasMeta) {
        watchMetaEl.style.display = "flex";
      }

      statusEl.style.display = "none";
      contentEl.style.display = "block";
    })
    .catch(function () {
      statusEl.textContent = t.notFound;
    });
})();
