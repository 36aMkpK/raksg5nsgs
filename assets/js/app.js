/**
 * Hayerov TV — Գլխավոր էջի տրամաբանություն (Title-Only 16:9 Slider, Clean Series Grid, Stacked Channels)
 */
(function () {
  const {
    SVG, escapeHTML, bindImgFallback, initBrandLogoToggle, initTheme,
    initHamburgerDrawer, initFooterClock, initDonate, initInfoModals, renderStackedChannels
  } = window.HayerovCore;

  initBrandLogoToggle();
  initTheme();
  initHamburgerDrawer();
  initFooterClock();
  initDonate();
  initInfoModals();

  const sliderTrack = document.getElementById("sliderTrack");
  const sliderDots = document.getElementById("sliderDots");
  const seriesList = window.HAYEROV_SERIES || [];
  let currentSlide = 0;
  let sliderTimer = null;

  function renderSlider() {
    if (!sliderTrack || !seriesList.length) return;
    sliderTrack.innerHTML = seriesList.map(item => {
      const bgSrc = item.remoteWide || item.wideBanner;
      const isBlurFit = item.fitWide === "contain-blur";
      const imgHtml = isBlurFit
        ? `<img class="slide-bg-blur" src="${escapeHTML(bgSrc)}" alt="" aria-hidden="true" referrerpolicy="no-referrer" decoding="async"><img class="slide-bg slide-bg-contain" src="${escapeHTML(bgSrc)}" alt="${escapeHTML(item.title)}" referrerpolicy="no-referrer" decoding="async">`
        : `<img class="slide-bg" src="${escapeHTML(bgSrc)}" alt="${escapeHTML(item.title)}" referrerpolicy="no-referrer" decoding="async">`;
      return `
        <article class="slide" data-url="${escapeHTML(item.landingUrl)}">
          ${imgHtml}
          <div class="slide-scrim"></div>
          <span class="winter-snow-cap winter-snow-cap-a" aria-hidden="true"></span>
          <span class="winter-snow-cap winter-snow-cap-b" aria-hidden="true"></span>
          <span class="winter-snow-cap winter-snow-cap-c" aria-hidden="true"></span>
          <span class="winter-snow-cap winter-snow-cap-d" aria-hidden="true"></span>
          <div class="slide-content">
            <h2 class="slide-title">${escapeHTML(item.title)}</h2>
          </div>
        </article>
      `;
    }).join("");

    sliderTrack.querySelectorAll(".slide").forEach((el, i) => {
      const fallback = seriesList[i]?.wideBanner;
      bindImgFallback(el.querySelector(".slide-bg"), fallback);
      el.addEventListener("click", () => {
        if (el.dataset.url) window.location.href = el.dataset.url;
      });
    });

    if (sliderDots) {
      sliderDots.innerHTML = seriesList.map((_, i) =>
        `<button class="slider-dot ${i === 0 ? "active" : ""}" type="button" data-slide="${i}" aria-label="Սլայդ ${i + 1}"></button>`
      ).join("");
      sliderDots.querySelectorAll(".slider-dot").forEach(dot => {
        dot.addEventListener("click", e => {
          e.stopPropagation();
          goToSlide(Number(dot.dataset.slide));
          startAutoSlide();
        });
      });
    }
    startAutoSlide();
  }

  function goToSlide(idx) {
    if (!seriesList.length || !sliderTrack) return;
    currentSlide = (idx + seriesList.length) % seriesList.length;
    sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    sliderDots?.querySelectorAll(".slider-dot").forEach((d, i) => {
      d.classList.toggle("active", i === currentSlide);
    });
  }

  function startAutoSlide() {
    clearInterval(sliderTimer);
    sliderTimer = setInterval(() => goToSlide(currentSlide + 1), 5000);
  }

  document.getElementById("sliderPrev")?.addEventListener("click", () => { goToSlide(currentSlide - 1); startAutoSlide(); });
  document.getElementById("sliderNext")?.addEventListener("click", () => { goToSlide(currentSlide + 1); startAutoSlide(); });

  // Clean Series Poster Grid (NO "ՍԵՐԻԱԼ" text on posters)
  const seriesGrid = document.getElementById("seriesGrid");
  function renderSeries() {
    if (!seriesGrid) return;
    seriesGrid.innerHTML = "";
    seriesList.forEach((item, idx) => {
      const card = document.createElement("article");
      card.className = "movie-card";
      card.style.animationDelay = `${Math.min(idx, 12) * 35}ms`;
      const primarySrc = item.remotePoster || item.poster;
      card.innerHTML = `
        <div class="poster">
          <img src="${escapeHTML(primarySrc)}" alt="${escapeHTML(item.title)}" referrerpolicy="no-referrer" decoding="async">
          <div class="card-rating">${escapeHTML(item.year)}</div>
          <div class="card-play">${SVG.play}</div>
        </div>
        <div class="movie-info">
          <div class="movie-name">${escapeHTML(item.title)}</div>
          <div class="movie-meta">${escapeHTML(item.year)} • ${escapeHTML(item.episodes || "")}</div>
        </div>
      `;
      bindImgFallback(card.querySelector("img"), item.poster);
      card.addEventListener("click", () => {
        if (item.landingUrl) window.location.href = item.landingUrl;
      });
      seriesGrid.appendChild(card);
    });
  }

  // Compact Stacked Channels List
  const channelStack = document.getElementById("channelStack");
  renderStackedChannels(channelStack, { filter: "all" });

  document.querySelectorAll("[data-channel-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-channel-filter]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderStackedChannels(channelStack, { filter: btn.dataset.channelFilter });
    });
  });

  // Search Modal
  const searchOverlay = document.getElementById("searchOverlay");
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");

  function openSearch() { searchOverlay?.classList.add("open"); setTimeout(() => searchInput?.focus(), 60); }
  function closeSearch() { searchOverlay?.classList.remove("open"); }

  document.querySelectorAll("[data-open-search]").forEach(b => b.addEventListener("click", openSearch));
  document.getElementById("searchClose")?.addEventListener("click", closeSearch);
  searchOverlay?.addEventListener("click", e => { if (e.target === searchOverlay) closeSearch(); });

  searchInput?.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      searchResults.innerHTML = `<div class="movie-meta">Մուտքագրեք սերիալի կամ հեռուստաալիքի անվանումը</div>`;
      return;
    }
    const all = [
      ...seriesList.map(x => ({ ...x, kind: x.year, thumb: x.remotePoster || x.poster, fallback: x.poster, target: x.landingUrl })),
      ...(window.HAYEROV_CHANNELS || []).map(x => ({ ...x, kind: x.categoryName, thumb: x.remotePoster || x.logo, fallback: x.logo, target: x.playerUrl }))
    ];
    const hits = all.filter(x => x.title.toLowerCase().includes(q) || (x.originalTitle || "").toLowerCase().includes(q));
    if (!hits.length) {
      searchResults.innerHTML = `<div class="movie-meta">Ոչինչ չգտնվեց «${escapeHTML(q)}» հարցմամբ</div>`;
      return;
    }
    searchResults.innerHTML = "";
    hits.forEach(x => {
      const a = document.createElement("a");
      a.className = "search-row";
      a.href = x.target;
      a.innerHTML = `
        <img src="${escapeHTML(x.thumb)}" alt="${escapeHTML(x.title)}" referrerpolicy="no-referrer">
        <div>
          <div class="movie-name">${escapeHTML(x.title)}</div>
          <div class="movie-meta">${escapeHTML(x.kind)}</div>
        </div>
      `;
      bindImgFallback(a.querySelector("img"), x.fallback);
      searchResults.appendChild(a);
    });
  });

  renderSlider();
  renderSeries();
})();
