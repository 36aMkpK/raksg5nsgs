(() => {
  "use strict";

  // The admin panel controls this JSON file. No site HTML needs to contain vendor-specific code.
  if (window.__HAYEROV_GLOBAL_AD_LOADER__) return;
  window.__HAYEROV_GLOBAL_AD_LOADER__ = true;
  const AD_COOLDOWN_KEY = "hayerov_ad_last_ts";
  const AD_COOLDOWN_MS = 5 * 60 * 1000;
  try { const lastAdTs = Number(localStorage.getItem(AD_COOLDOWN_KEY) || "0"); if (lastAdTs && Date.now() - lastAdTs < AD_COOLDOWN_MS) return; } catch (e) {}
  
  fetch("/config/ads.json?v=20261209", { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("Ad configuration is unavailable");
      return response.json();
    })
    .then((config) => {
      if (!config || config.enabled !== true || typeof config.script !== "string" || !config.script.trim()) return;

      const parsed = new DOMParser().parseFromString(config.script, "text/html");
      const sourceTags = parsed.querySelectorAll("script");
      if (sourceTags.length !== 1 || !sourceTags[0].hasAttribute("src")) return;

      const sourceTag = sourceTags[0];
      const src = sourceTag.getAttribute("src") || "";
      if (!/^https:\/\//i.test(src)) return;
      if ((sourceTag.textContent || "").trim()) return;
      if (document.querySelector('script[data-hayerov-global-ad="true"]')) return;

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

      script.setAttribute("data-hayerov-global-ad", "true");
      (document.head || document.body || document.documentElement).appendChild(script); try { localStorage.setItem(AD_COOLDOWN_KEY, String(Date.now())); } catch (e) {}
    })
    .catch(() => {
      // Ads are optional: a missing config or blocked ad host must not break the website.
    });
})();
