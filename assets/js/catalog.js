(function () {
  'use strict';

  var SUPPORTED_LANGS = ['hy', 'ru', 'en'];
  var DEFAULT_LANG = 'hy';
  var activeLang = DEFAULT_LANG;
  var activeMovieOrigin = 'all';

  var I18N = {
    hy: {
      moviesTitle: 'Ֆիլմեր',
      moviesSub: 'Ընտրված ֆիլմեր առցանց դիտման համար',
      cartoonsTitle: 'Մուլտֆիլմեր',
      cartoonsSub: 'Մուլտֆիլմեր երեխաների և ընտանիքի համար',
      filters: {
        all: 'Բոլորը',
        armenian: 'Հայկական',
        dubbed: 'Հայերեն թարգմանությամբ',
        foreign: 'Արտասահմանյան'
      },
      emptyMovies: 'Շուտով կավելացվեն նոր ֆիլմեր',
      emptyCartoons: 'Շուտով կավելացվեն նոր մուլտֆիլմեր',
      emptyFiltered: 'Այս բաժնում դեռ ֆիլմեր չկան',
      watch: 'Դիտել',
      close: 'Փակել',
      year: 'Տարեթիվ',
      duration: 'Տևողություն',
      genre: 'Ժանր',
      country: 'Երկիր',
      director: 'Ռեժիսոր',
      actors: 'Դերասաններ',
      noPlayer: 'Անվտանգ վիդեո նվագարկիչը հասանելի չէ։',
      origins: {
        armenian: 'Հայկական',
        dubbed: 'Հայերեն թարգմանությամբ',
        foreign: 'Արտասահմանյան'
      }
    },
    ru: {
      moviesTitle: 'Фильмы',
      moviesSub: 'Избранные фильмы для онлайн-просмотра',
      cartoonsTitle: 'Мультфильмы',
      cartoonsSub: 'Мультфильмы для детей и всей семьи',
      filters: {
        all: 'Все',
        armenian: 'Армянские',
        dubbed: 'На армянском',
        foreign: 'Зарубежные'
      },
      emptyMovies: 'Скоро будут добавлены новые фильмы',
      emptyCartoons: 'Скоро будут добавлены новые мультфильмы',
      emptyFiltered: 'В этой категории пока нет фильмов',
      watch: 'Смотреть',
      close: 'Закрыть',
      year: 'Год',
      duration: 'Длительность',
      genre: 'Жанр',
      country: 'Страна',
      director: 'Режиссёр',
      actors: 'Актёры',
      noPlayer: 'Безопасный видеоплеер недоступен.',
      origins: {
        armenian: 'Армянский',
        dubbed: 'На армянском',
        foreign: 'Зарубежный'
      }
    },
    en: {
      moviesTitle: 'Movies',
      moviesSub: 'Curated movies for online streaming',
      cartoonsTitle: 'Cartoons',
      cartoonsSub: 'Animated films for kids and family',
      filters: {
        all: 'All',
        armenian: 'Armenian',
        dubbed: 'Armenian Dubbed',
        foreign: 'Foreign'
      },
      emptyMovies: 'New movies coming soon',
      emptyCartoons: 'New cartoons coming soon',
      emptyFiltered: 'No movies in this category yet',
      watch: 'Watch',
      close: 'Close',
      year: 'Year',
      duration: 'Duration',
      genre: 'Genre',
      country: 'Country',
      director: 'Director',
      actors: 'Actors',
      noPlayer: 'Secure video player is unavailable.',
      origins: {
        armenian: 'Armenian',
        dubbed: 'Armenian Dubbed',
        foreign: 'Foreign'
      }
    }
  };

  function escapeHTML(str) {
    if (window.HayerovCore && typeof window.HayerovCore.escapeHTML === 'function') {
      return window.HayerovCore.escapeHTML(String(str == null ? '' : str));
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isSafeHttpsUrl(url) {
    if (!url || typeof url !== 'string') return false;
    try {
      var parsed = new URL(url.trim());
      return parsed.protocol === 'https:';
    } catch (e) {
      return false;
    }
  }

  function isSafeMediaUrl(url) {
    if (!url || typeof url !== 'string') return false;
    var trimmed = url.trim();
    if (trimmed.startsWith('/')) return true;
    try {
      var parsed = new URL(trimmed, window.location.origin);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch (e) {
      return false;
    }
  }

  function getLocalizedText(field, lang) {
    if (!field) return '';
    if (typeof field === 'string' || typeof field === 'number') return String(field);
    return field[lang] || field.hy || field.ru || field.en || '';
  }

  function parseRoute(pathname) {
    var path = (pathname || window.location.pathname || '/').replace(/\/+$/, '') || '/';
    var match = path.match(/^\/(hy|ru|en)(?:\/(movies|series|tv|cartoons))?$/i);
    if (match) {
      return {
        lang: match[1].toLowerCase(),
        section: match[2] ? match[2].toLowerCase() : null
      };
    }
    var sectionOnly = path.match(/^\/(movies|series|tv|cartoons)$/i);
    if (sectionOnly) {
      return {
        lang: null,
        section: sectionOnly[1].toLowerCase()
      };
    }
    return { lang: null, section: null };
  }

  function detectInitialLang() {
    var route = parseRoute(window.location.pathname);
    if (route.lang && SUPPORTED_LANGS.indexOf(route.lang) !== -1) {
      return route.lang;
    }
    var htmlLang = (document.documentElement.getAttribute('lang') || '').toLowerCase().slice(0, 2);
    if (SUPPORTED_LANGS.indexOf(htmlLang) !== -1) {
      return htmlLang;
    }
    try {
      var stored = localStorage.getItem('hayerov_lang') || localStorage.getItem('lang');
      if (stored && SUPPORTED_LANGS.indexOf(stored) !== -1) {
        return stored;
      }
    } catch (e) {}
    return DEFAULT_LANG;
  }

  function injectStyles() {
    if (document.getElementById('hayerov-catalog-styles')) return;
    var style = document.createElement('style');
    style.id = 'hayerov-catalog-styles';
    style.textContent = [
      '.catalog-section{margin-top:40px;}',
      '.catalog-filters{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 20px;}',
      '.catalog-filter-btn{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);padding:8px 16px;border-radius:999px;font-size:13px;font-weight:500;cursor:pointer;transition:all .2s ease;}',
      '.catalog-filter-btn:hover{background:rgba(255,255,255,0.12);color:#fff;}',
      '.catalog-filter-btn.active{background:#e50914;border-color:#e50914;color:#fff;}', 'body.light .catalog-filter-btn{color:#18181b;background:rgba(0,0,0,0.06);border-color:rgba(0,0,0,0.16);}',
      'body.light .catalog-filter-btn:hover{background:rgba(0,0,0,0.12);color:#18181b;}', 'body.light .catalog-filter-btn.active{background:#e50914;border-color:#e50914;color:#fff;}', 'body.light .catalog-empty{color:#3f3f46;}',
      '.catalog-empty{background:rgba(255,255,255,0.03);border:1px dashed rgba(255,255,255,0.14);border-radius:16px;padding:36px 20px;text-align:center;color:rgba(255,255,255,0.72);font-size:15px;}',
      '.catalog-card-poster{position:relative;aspect-ratio:2/3;border-radius:12px;overflow:hidden;background:rgba(255,255,255,0.05);}',
      '.catalog-card-poster img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .3s ease;}',
      '.movie-card:hover .catalog-card-poster img{transform:scale(1.04);}',
      '.catalog-card-badge{position:absolute;top:10px;left:10px;background:rgba(0,0,0,0.72);backdrop-filter:blur(6px);color:#fff;font-size:11px;padding:4px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.12);}',
      '.catalog-card-info{padding:10px 4px 2px;}',
      '.catalog-card-title{font-size:15px;font-weight:600;color:#fff;margin:0 0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.catalog-card-meta{font-size:12px;color:rgba(255,255,255,0.65);display:flex;gap:10px;align-items:center;}',
      '.catalog-modal-player{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:12px;overflow:hidden;margin-bottom:16px;}',
      '.catalog-modal-player iframe{width:100%;height:100%;border:0;display:block;}',
      '.catalog-modal-fallback{width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.75);font-size:14px;padding:20px;text-align:center;}',
      '.catalog-meta-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:12px 0;padding:12px;background:rgba(255,255,255,0.04);border-radius:10px;font-size:13px;}',
      '.catalog-meta-item strong{color:rgba(255,255,255,0.6);font-weight:500;display:block;font-size:11px;margin-bottom:2px;}',
      '.catalog-meta-item span{color:#fff;}',
      '.catalog-modal-desc{font-size:14px;line-height:1.6;color:rgba(255,255,255,0.85);margin-top:8px;}'
    ].join('');
    document.head.appendChild(style);
  }

  function getMainContainer() {
    return document.querySelector('main#home.container') ||
      document.querySelector('main.container') ||
      document.querySelector('main');
  }

  function ensureSections() {
    var main = getMainContainer();
    if (!main) return;

    var channelsSection = document.getElementById('channels');
    var seriesSection = document.getElementById('series');
    var anchorAfter = channelsSection || seriesSection;

    var moviesSection = document.getElementById('moviesSection');
    if (!moviesSection) {
      moviesSection = document.createElement('section');
      moviesSection.id = 'moviesSection';
      moviesSection.className = 'catalog-section';
      if (anchorAfter && anchorAfter.parentNode === main) {
        anchorAfter.insertAdjacentElement('afterend', moviesSection);
      } else {
        var adBanner = document.getElementById('advertising');
        if (adBanner && adBanner.parentNode === main) {
          main.insertBefore(moviesSection, adBanner);
        } else {
          main.appendChild(moviesSection);
        }
      }
    }

    var cartoonsSection = document.getElementById('cartoonsSection');
    if (!cartoonsSection) {
      cartoonsSection = document.createElement('section');
      cartoonsSection.id = 'cartoonsSection';
      cartoonsSection.className = 'catalog-section';
      moviesSection.insertAdjacentElement('afterend', cartoonsSection);
    }
  }

  function ensureModal() {
    var modal = document.getElementById('catalogModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'catalogModal';
    modal.className = 'overlay';
    modal.style.display = 'none';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = [
      '<div class="modal-card" style="max-width:860px;width:94%;">',
      '  <div class="modal-head">',
      '    <h3 id="catalogModalTitle" style="margin:0;"></h3>',
      '    <button type="button" class="close-btn" id="catalogModalClose" aria-label="Close">&times;</button>',
      '  </div>',
      '  <div id="catalogModalBody" style="padding:16px 0 4px;"></div>',
      '</div>'
    ].join('');

    document.body.appendChild(modal);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    var closeBtn = modal.querySelector('#catalogModalClose');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.style.display !== 'none') {
        closeModal();
      }
    });

    return modal;
  }

  function closeModal() {
    var modal = document.getElementById('catalogModal');
    if (!modal) return;
    modal.style.display = 'none';
    var body = document.getElementById('catalogModalBody');
    if (body) body.innerHTML = '';
    document.body.style.overflow = '';
  }

  function openItemModal(item) {
    var t = I18N[activeLang] || I18N.hy;
    var modal = ensureModal();
    var titleEl = modal.querySelector('#catalogModalTitle');
    var bodyEl = modal.querySelector('#catalogModalBody');
    var closeBtn = modal.querySelector('#catalogModalClose');

    var title = getLocalizedText(item.title, activeLang);
    var desc = getLocalizedText(item.description, activeLang);
    var genre = getLocalizedText(item.genre, activeLang);
    var country = getLocalizedText(item.country, activeLang);
    var actors = Array.isArray(item.actors) ? item.actors.join(', ') : (item.actors || '');

    if (titleEl) titleEl.textContent = title;
    if (closeBtn) closeBtn.setAttribute('aria-label', t.close);

    var playerHtml = '';
    if (isSafeHttpsUrl(item.iframeUrl)) {
      playerHtml = '<iframe src="' + escapeHTML(item.iframeUrl.trim()) + '" ' +
        'sandbox="allow-scripts allow-same-origin allow-presentation allow-fullscreen" ' +
        'allowfullscreen referrerpolicy="no-referrer" loading="lazy"></iframe>';
    } else {
      playerHtml = '<div class="catalog-modal-fallback">' + escapeHTML(t.noPlayer) + '</div>';
    }

    var metaItems = [];
    if (item.year) metaItems.push('<div class="catalog-meta-item"><strong>' + escapeHTML(t.year) + '</strong><span>' + escapeHTML(item.year) + '</span></div>');
    if (item.duration) metaItems.push('<div class="catalog-meta-item"><strong>' + escapeHTML(t.duration) + '</strong><span>' + escapeHTML(item.duration) + '</span></div>');
    if (genre) metaItems.push('<div class="catalog-meta-item"><strong>' + escapeHTML(t.genre) + '</strong><span>' + escapeHTML(genre) + '</span></div>');
    if (country) metaItems.push('<div class="catalog-meta-item"><strong>' + escapeHTML(t.country) + '</strong><span>' + escapeHTML(country) + '</span></div>');
    if (item.director) metaItems.push('<div class="catalog-meta-item"><strong>' + escapeHTML(t.director) + '</strong><span>' + escapeHTML(item.director) + '</span></div>');
    if (actors) metaItems.push('<div class="catalog-meta-item"><strong>' + escapeHTML(t.actors) + '</strong><span>' + escapeHTML(actors) + '</span></div>');

    bodyEl.innerHTML = [
      '<div class="catalog-modal-player">', playerHtml, '</div>',
      metaItems.length ? '<div class="catalog-meta-grid">' + metaItems.join('') + '</div>' : '',
      desc ? '<p class="catalog-modal-desc">' + escapeHTML(desc) + '</p>' : ''
    ].join('');

    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function getItems() {
    return Array.isArray(window.HAYEROV_MOVIES) ? window.HAYEROV_MOVIES : [];
  }

  function renderCard(item, index) {
    var t = I18N[activeLang] || I18N.hy;
    var title = getLocalizedText(item.title, activeLang);
    var poster = isSafeMediaUrl(item.poster) ? item.poster : '';
    var originLabel = item.origin && t.origins[item.origin] ? t.origins[item.origin] : '';

    var card = document.createElement('article');
    card.className = 'movie-card';
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', title);

    card.innerHTML = [
      '<div class="catalog-card-poster">',
      poster
        ? '<img src="' + escapeHTML(poster) + '" alt="' + escapeHTML(title) + '" loading="lazy">'
        : '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.4);font-size:13px;">' + escapeHTML(title) + '</div>',
      originLabel ? '<span class="catalog-card-badge">' + escapeHTML(originLabel) + '</span>' : '',
      '</div>',
      '<div class="catalog-card-info">',
      '  <h3 class="catalog-card-title">' + escapeHTML(title) + '</h3>',
      '  <div class="catalog-card-meta">',
      item.year ? '<span>' + escapeHTML(item.year) + '</span>' : '',
      item.duration ? '<span>' + escapeHTML(item.duration) + '</span>' : '',
      '  </div>',
      '</div>'
    ].join('');

    card.addEventListener('click', function () {
      openItemModal(item);
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openItemModal(item);
      }
    });
    return card;
  }

  function renderMoviesSection() {
    var section = document.getElementById('moviesSection');
    if (!section) return;
    var t = I18N[activeLang] || I18N.hy;
    var allMovies = getItems().filter(function (item) {
      return !item.type || item.type === 'movie';
    });
    var filtered = allMovies.filter(function (item) {
      return activeMovieOrigin === 'all' || item.origin === activeMovieOrigin;
    });

    var filterKeys = ['all', 'armenian', 'dubbed', 'foreign'];
    var filtersHtml = filterKeys.map(function (key) {
      var activeClass = activeMovieOrigin === key ? ' active' : '';
      return '<button type="button" class="catalog-filter-btn' + activeClass + '" data-origin="' + key + '">' +
        escapeHTML(t.filters[key]) + '</button>';
    }).join('');

    section.innerHTML = [
      '<div class="section-head">',
      '  <div>',
      '    <h2>' + escapeHTML(t.moviesTitle) + '</h2>',
      '    <p class="section-sub">' + escapeHTML(t.moviesSub) + '</p>',
      '  </div>',
      '</div>',
      '<div class="catalog-filters" role="group" aria-label="' + escapeHTML(t.moviesTitle) + '">' + filtersHtml + '</div>',
      filtered.length
        ? '<div class="movies-grid" id="moviesGrid"></div>'
        : '<div class="catalog-empty">' + escapeHTML(allMovies.length ? t.emptyFiltered : t.emptyMovies) + '</div>'
    ].join('');

    section.querySelectorAll('.catalog-filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeMovieOrigin = btn.getAttribute('data-origin') || 'all';
        renderMoviesSection();
      });
    });

    var grid = section.querySelector('#moviesGrid');
    if (grid) {
      filtered.forEach(function (item, idx) {
        grid.appendChild(renderCard(item, idx));
      });
    }
  }

  function renderCartoonsSection() {
    var section = document.getElementById('cartoonsSection');
    if (!section) return;
    var t = I18N[activeLang] || I18N.hy;
    var cartoons = getItems().filter(function (item) {
      return item.type === 'cartoon';
    });

    section.innerHTML = [
      '<div class="section-head">',
      '  <div>',
      '    <h2>' + escapeHTML(t.cartoonsTitle) + '</h2>',
      '    <p class="section-sub">' + escapeHTML(t.cartoonsSub) + '</p>',
      '  </div>',
      '</div>',
      cartoons.length
        ? '<div class="movies-grid" id="cartoonsGrid"></div>'
        : '<div class="catalog-empty">' + escapeHTML(t.emptyCartoons) + '</div>'
    ].join('');

    var grid = section.querySelector('#cartoonsGrid');
    if (grid) {
      cartoons.forEach(function (item, idx) {
        grid.appendChild(renderCard(item, idx));
      });
    }
  }

  function renderAll() {
    ensureSections();
    renderMoviesSection();
    renderCartoonsSection();
  }

  function scrollToSectionKey(sectionKey) {
    var map = {
      movies: 'moviesSection',
      cartoons: 'cartoonsSection',
      series: 'series',
      tv: 'channels'
    };
    var targetId = map[sectionKey];
    if (!targetId) return;
    var el = document.getElementById(targetId);
    if (el) {
      setTimeout(function () {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }

  function setLanguage(lang, updateUrl) {
    if (SUPPORTED_LANGS.indexOf(lang) === -1) return;
    activeLang = lang;
    document.documentElement.setAttribute('lang', lang);
    try {
      localStorage.setItem('hayerov_lang', lang);
    } catch (e) {}

    if (typeof window.applyLanguage === 'function' && !window.applyLanguage.__hayerovCatalogWrapped) {
      window.applyLanguage(lang);
    }

    if (updateUrl && window.history && window.history.pushState) {
      var currentRoute = parseRoute(window.location.pathname);
      var newPath = '/' + lang + (currentRoute.section ? '/' + currentRoute.section : '');
      if (window.location.pathname !== newPath) {
        window.history.pushState({ lang: lang, section: currentRoute.section }, '', newPath);
      }
    }

    renderAll();
  }

  function bindNavigationAndFlags() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a, button');
      if (!link) return;

      var dataLang = link.getAttribute('data-lang');
      if (dataLang && SUPPORTED_LANGS.indexOf(dataLang.toLowerCase()) !== -1) {
        e.preventDefault();
        setLanguage(dataLang.toLowerCase(), true);
        return;
      }

      var href = link.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

      var route = parseRoute(href);
      if (route.lang || route.section) {
        e.preventDefault();
        var nextLang = route.lang || activeLang;
        var nextPath = '/' + nextLang + (route.section ? '/' + route.section : '');
        if (window.history && window.history.pushState && window.location.pathname !== nextPath) {
          window.history.pushState({ lang: nextLang, section: route.section }, '', nextPath);
        }
        if (route.lang && route.lang !== activeLang) {
          setLanguage(route.lang, false);
        }
        if (route.section) {
          scrollToSectionKey(route.section);
        }
      }
    });

    window.addEventListener('popstate', function () {
      var route = parseRoute(window.location.pathname);
      if (route.lang && route.lang !== activeLang) {
        setLanguage(route.lang, false);
      }
      if (route.section) {
        scrollToSectionKey(route.section);
      }
    });

    if (typeof window.applyLanguage === 'function' && !window.applyLanguage.__hayerovCatalogWrapped) {
      var origApply = window.applyLanguage;
      var wrapped = function (lang) {
        origApply.apply(this, arguments);
        if (lang && SUPPORTED_LANGS.indexOf(lang) !== -1 && lang !== activeLang) {
          activeLang = lang;
          renderAll();
        }
      };
      wrapped.__hayerovCatalogWrapped = true;
      window.applyLanguage = wrapped;
    }
  }

  function init() {
    injectStyles();
    activeLang = detectInitialLang();
    renderAll();
    bindNavigationAndFlags();

    var route = parseRoute(window.location.pathname);
    if (route.section) {
      scrollToSectionKey(route.section);
    }
  }

  window.HayerovCatalog = {
    render: renderAll,
    setLanguage: function (lang) { setLanguage(lang, true); },
    openItem: openItemModal,
    closeModal: closeModal
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
