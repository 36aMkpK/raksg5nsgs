(() => {
  "use strict";

  // The admin panel controls this JSON file. No site HTML needs to contain vendor-specific code.
  if (window.__HAYEROV_GLOBAL_AD_LOADER__) return;
  window.__HAYEROV_GLOBAL_AD_LOADER__ = true;

  fetch("/config/ads.json?v=" + Date.now(), { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("Ad configuration is unavailable");
      return response.json();
    })
    .then((config) => {
      if (!config || config.enabled !== true) return;

      const rawScripts = [];
      if (Array.isArray(config.scripts) && config.scripts.length > 0) {
        config.scripts.forEach((item) => {
          if (typeof item === "string" && item.trim()) {
            rawScripts.push(item.trim());
          }
        });
      } else if (typeof config.script === "string" && config.script.trim()) {
        rawScripts.push(config.script.trim());
      }

      if (rawScripts.length === 0) return;

      const target = document.head || document.body || document.documentElement;
      if (!target) return;

      let adIndex = 0;
      rawScripts.forEach((rawScript) => {
        const parsed = new DOMParser().parseFromString(rawScript, "text/html");
        const sourceTags = parsed.querySelectorAll("script");

        sourceTags.forEach((sourceTag) => {
          if (!sourceTag.hasAttribute("src")) return;

          const src = (sourceTag.getAttribute("src") || "").trim();
          if (!/^https:\/\//i.test(src)) return;
          if ((sourceTag.textContent || "").trim()) return;

          adIndex += 1;
          const adId = String(adIndex);

          const alreadyInjected =
            document.querySelector('script[data-hayerov-global-ad="' + adId + '"]') ||
            Array.from(document.querySelectorAll("script[src]")).some(
              (existing) => existing.getAttribute("src") === src || existing.src === src
            );
          if (alreadyInjected) return;

          const script = document.createElement("script");
          script.setAttribute("src", src);

          // Retain common ad-network flags such as async, data-zone and data-cfasync.
          Array.from(sourceTag.attributes).forEach((attribute) => {
            const name = attribute.name.toLowerCase();
            if (
              name === "async" ||
              name === "defer" ||
              name === "crossorigin" ||
              name === "referrerpolicy" ||
              name === "integrity" ||
              name === "charset" ||
              name === "type" ||
              name.startsWith("data-")
            ) {
              script.setAttribute(attribute.name, attribute.value);
            }
          });

          script.setAttribute("data-hayerov-global-ad", adId);
          target.appendChild(script);
        });
      });
    })
    .catch(() => {
      // Ads are optional: a missing config or blocked ad host must not break the website.
    });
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
})();
