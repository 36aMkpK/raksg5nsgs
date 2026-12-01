/**
 * Hayerov TV — Desktop & Mobile Loader -> Base64 Telegram Redirect
 */
(function () {
  const slugFromAttr = document.body.dataset.seriesSlug || "";
  const slugFromQuery = new URLSearchParams(window.location.search).get("s") || "";
  const slug = slugFromAttr || slugFromQuery;

  const list = window.HAYEROV_SERIES || [];
  const series = list.find(s => s.slug === slug);

  const statusEl = document.getElementById("loaderText");
  const fallbackEl = document.getElementById("loaderFallback");
  const errEl = document.getElementById("loaderError");

  let targetUrl = "";
  if (series && series.telegramB64 && window.HayerovCodec) {
    targetUrl = window.HayerovCodec.decode(series.telegramB64);
  }
  if (!targetUrl && window.HayerovCore) {
    targetUrl = window.HayerovCore.decodeLink("telegramChannel");
  }

  if (!/^https?:\/\//i.test(targetUrl)) {
    if (statusEl) statusEl.textContent = "Հղումը ժամանակավորապես անհասանելի է";
    if (errEl) {
      errEl.hidden = false;
      errEl.textContent = "Չհաջողվեց բացել Telegram հղումը։ Վերադարձեք գլխավոր էջ։";
    }
    if (fallbackEl) fallbackEl.hidden = true;
    return;
  }

  if (fallbackEl) {
    fallbackEl.href = targetUrl;
  }

  if (statusEl) {
    statusEl.textContent = "Սերիալը բեռնվում է...";
  }

  const delay = window.HAYEROV_CONFIG?.redirectDelayMs || 1900;
  setTimeout(() => {
    try {
      window.location.assign(targetUrl);
    } catch {
      if (errEl) {
        errEl.hidden = false;
        errEl.textContent = "Սեղմեք «Բացել Telegram-ում» կոճակը շարունակելու համար։";
      }
    }
  }, delay);
})();
