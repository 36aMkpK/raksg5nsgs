(function () {
  'use strict';

  var SUPPORTED_LANGS = ['hy', 'ru', 'en'];
  var DEFAULT_LANG = 'hy';
  var SECTION_VIEW_KEYS = ['movies', 'series', 'cartoons'];
  var activeLang = DEFAULT_LANG;
  var activeMovieOrigin = 'all';
  var activeSectionView = null;

  var I18N = {
    hy: {
      moviesTitle: 'Ֆիլմեր',
      moviesSub: 'Ընտրված ֆիլմեր առցանց դիտման համար',
      cartoonsTitle: 'Մուլտֆիլմեր',
      cartoonsSub: 'Մուլտֆիլմեր երեխաների և ընտանիքի համար',
      seriesTitle: 'Սերիալներ',
      seriesSub: 'Ընտրված սերիալներ առցանց դիտման համար',
      viewAll: 'Դիտել բոլորը →',
      backHome: '← Գլխավոր',
      episodesTitle: 'Սերիաներ',
      episodeLabel: 'սերիա',
      seasonLabel: 'Եթերաշրջան',
      filters: {
        all: 'Բոլորը',
        armenian: 'Հայկական',
        dubbed: 'Հայերեն թարգմանությամբ',
        foreign: 'Արտասահմանյան'
      },
      emptyMovies: 'Շուտով կավելացվեն նոր ֆիլմեր',
      emptyCartoons: 'Շուտով կավելացվեն նոր մուլտֆիլմեր',
      emptySeries: 'Շուտով կավելացվեն նոր սերիալներ',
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
      seriesTitle: 'Сериалы',
      seriesSub: 'Избранные сериалы для онлайн-просмотра',
      viewAll: 'Смотреть все →',
      backHome: '← На главную',
      episodesTitle: 'Серии',
      episodeLabel: 'Серия',
      seasonLabel: 'Сезон',
      filters: {
        all: 'Все',
        armenian: 'Армянские',
        dubbed: 'На армянском',
        foreign: 'Зарубежные'
      },
      emptyMovies: 'Скоро будут добавлены новые фильмы',
      emptyCartoons: 'Скоро будут добавлены новые мультфильмы',
      emptySeries: 'Скоро будут добавлены новые сериалы',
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
      seriesTitle: 'Series',
      seriesSub: 'Curated series for online streaming',
      viewAll: 'View All →',
      backHome: '← Home',
      episodesTitle: 'Episodes',
      episodeLabel: 'Episode',
      seasonLabel: 'Season',
      filters: {
        all: 'All',
        armenian: 'Armenian',
        dubbed: 'Armenian Dubbed',
        foreign: 'Foreign'
      },
      emptyMovies: 'New movies coming soon',
      emptyCartoons: 'New cartoons coming soon',
      emptySeries: 'New series coming soon',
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

  function decodeB64(str) {
    if (!str || typeof str !== 'string') return '';
    try {
      var cleaned = str.trim();
      if (!cleaned) return '';
      var binary = atob(cleaned);
      if (typeof TextDecoder === 'function') {
        var bytes = new Uint8Array(binary.length);
        for (var i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        return new TextDecoder('utf-8').decode(bytes);
      }
      return decodeURIComponent(escape(binary));
    } catch (e) {
      return '';
    }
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

  function resolveSafeIframeUrl(item) {
    if (!item) return '';
    var decoded = item.iframeB64 ? decodeB64(item.iframeB64) : '';
    if (isSafeHttpsUrl(decoded)) return decoded.trim();
    if (isSafeHttpsUrl(item.iframeUrl)) return item.iframeUrl.trim();
    return '';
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

  function formatEpisodeLabel(ep, index, lang) {
    var t = I18N[lang] || I18N.hy;
    var epNum = ep && ep.episode != null ? ep.episode : (index + 1);
    var baseLabel = '';
    if (lang === 'hy') {
      baseLabel = epNum + (Number(epNum) === 1 ? '-ին ' : '-րդ ') + t.episodeLabel;
    } else {
      baseLabel = t.episodeLabel + ' ' + epNum;
    }
    if (ep && ep.season != null && ep.season !== '') {
      baseLabel = 'S' + ep.season + ' • ' + baseLabel;
    }
    var epTitle = ep && ep.title ? getLocalizedText(ep.title, lang) : '';
    return epTitle ? (baseLabel + ' — ' + epTitle) : baseLabel;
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
      '.section-head,.catalog-section .section-head,#series .section-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;}',
      '.catalog-head-actions{display:flex;align-items:center;gap:10px;margin-left:auto;}',
      '.catalog-back-btn{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16);color:#fff;padding:8px 15px;border-radius:999px;font-size:13px;font-weight:600;cursor:pointer;transition:all .2s ease;white-space:nowrap;}','.catalog-view-all-btn{background:rgba(229,9,20,0.16);border:1px solid rgba(229,9,20,0.45);color:#fff;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:700;cursor:pointer;transition:all .2s ease;white-space:nowrap;flex-shrink:0;}',
      '.catalog-view-all-btn:hover,.catalog-back-btn:hover{background:#e50914;border-color:#e50914;color:#fff;}',
      '.catalog-back-wrap{margin-bottom:16px;}',
      '.catalog-filters{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 20px;}',
      '.catalog-filter-btn{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);padding:8px 16px;border-radius:999px;font-size:13px;font-weight:500;cursor:pointer;transition:all .2s ease;}',
      '.catalog-filter-btn:hover{background:rgba(255,255,255,0.12);color:#fff;}',
      '.catalog-filter-btn.active{background:#e50914;border-color:#e50914;color:#fff;}',
      'body.light .catalog-filter-btn,body.light .catalog-back-btn{color:#18181b;background:rgba(0,0,0,0.06);border-color:rgba(0,0,0,0.16);}','body.light .catalog-view-all-btn{color:#18181b;background:rgba(229,9,20,0.12);border-color:rgba(229,9,20,0.45);}',
      'body.light .catalog-filter-btn:hover,body.light .catalog-view-all-btn:hover,body.light .catalog-back-btn:hover{background:#e50914;border-color:#e50914;color:#fff;}',
      'body.light .catalog-filter-btn.active{background:#e50914;border-color:#e50914;color:#fff;}',
      'body.light .catalog-empty{color:#3f3f46;}',
      'body.light .catalog-card-title{color:#18181b;}',
      'body.light .catalog-card-meta{color:rgba(24,24,27,0.68);}',
      '.catalog-empty{padding:18px 16px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.02);border-radius:14px;font-size:14px;text-align:center;color:rgba(255,255,255,0.72);}',
      '.catalog-card-poster{position:relative;aspect-ratio:2/3;border-radius:12px;overflow:hidden;background:rgba(255,255,255,0.05);}',
      '.catalog-card-poster img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .3s ease;}',
      '.movie-card:hover .catalog-card-poster img{transform:scale(1.04);}',
      '.catalog-card-badge{position:absolute;top:10px;left:10px;background:rgba(0,0,0,0.72);backdrop-filter:blur(6px);color:#fff;font-size:11px;padding:4px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.12);}',
      '.catalog-card-info{padding:10px 4px 2px;}',
      '.catalog-card-title{font-size:15px;font-weight:600;color:#fff;margin:0 0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.catalog-card-meta{font-size:12px;color:rgba(255,255,255,0.65);display:flex;gap:10px;align-items:center;}',
      '.catalog-modal-player{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:12px;overflow:hidden;margin-bottom:14px;}',
      '.catalog-modal-player iframe{width:100%;height:100%;border:0;display:block;}',
      '.catalog-modal-fallback{width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.75);font-size:14px;padding:20px;text-align:center;}',
      '.catalog-episodes-wrap{margin:12px 0 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}',
      '.catalog-episodes-heading{font-size:13px;font-weight:500;color:rgba(255,255,255,0.72);white-space:nowrap;margin:0;}',
      '.catalog-episodes-select{background:#151924;color:#f3f4f6;border:1px solid rgba(255,255,255,0.14);border-radius:8px;padding:6px 10px;font-size:13px;max-width:240px;outline:none;cursor:pointer;}',
      '.catalog-episodes-select:focus{border-color:#60a5fa;}',
      '.catalog-episode-btn:hover{background:rgba(255,255,255,0.15);color:#fff;}',
      '.catalog-episode-btn.active{background:#e50914;border-color:#e50914;color:#fff;}',
      'body.light .catalog-episodes-heading{color:rgba(24,24,27,0.65);}',
      'body.light .catalog-episodes-select{background:#f4f4f5;color:#18181b;border-color:rgba(0,0,0,0.16);}',
      'body.light .catalog-episode-btn:hover{background:rgba(0,0,0,0.12);color:#18181b;}',
      'body.light .catalog-episode-btn.active{background:#e50914;border-color:#e50914;color:#fff;}',
      '.catalog-meta-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:12px 0;padding:12px;background:rgba(255,255,255,0.04);border-radius:10px;font-size:13px;}',
      '.catalog-meta-item strong{color:rgba(255,255,255,0.6);font-weight:500;display:block;font-size:11px;margin-bottom:2px;}',
      '.catalog-meta-item span{color:#fff;}',
      '.catalog-modal-desc{font-size:14px;line-height:1.6;color:rgba(255,255,255,0.85);margin-top:8px;}',
      'body.light .catalog-meta-grid{background:rgba(0,0,0,0.04);}',
      'body.light .catalog-meta-item strong{color:rgba(24,24,27,0.6);}',
      'body.light .catalog-meta-item span,body.light .catalog-modal-desc{color:#18181b;}'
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

  function renderPlayerHtml(safeUrl, noPlayerText) {
    if (isSafeHttpsUrl(safeUrl)) {
      return '<iframe src="' + escapeHTML(safeUrl.trim()) + '" ' +
        'sandbox="allow-scripts allow-same-origin allow-presentation allow-fullscreen" ' +
        'allowfullscreen referrerpolicy="no-referrer" loading="lazy"></iframe>';
    }
    return '<div class="catalog-modal-fallback">' + escapeHTML(noPlayerText) + '</div>';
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
    var episodes = Array.isArray(item.episodesList) ? item.episodesList : [];
    var hasEpisodes = episodes.length > 0;

    if (titleEl) titleEl.textContent = title;
    if (closeBtn) closeBtn.setAttribute('aria-label', t.close);

    var initialUrl = hasEpisodes
      ? resolveSafeIframeUrl(episodes[0])
      : resolveSafeIframeUrl(item);

    var episodesHtml = '';
    if (hasEpisodes) {
      var epOptions = episodes.map(function (ep, idx) {
        var selectedAttr = idx === 0 ? ' selected' : '';
        return '<option value="' + idx + '"' + selectedAttr + '>' +
          escapeHTML(formatEpisodeLabel(ep, idx, activeLang)) + '</option>';
      }).join('');
      episodesHtml = [
        '<div class="catalog-episodes-wrap">',
        '  <label for="catalogEpisodeSelect" class="catalog-episodes-heading">' + escapeHTML(t.episodesTitle) + ':</label>',
        '  <select id="catalogEpisodeSelect" class="catalog-episodes-select">' + epOptions + '</select>',
        '</div>'
      ].join('');
    }

    var metaItems = [];
    if (item.year) metaItems.push('<div class="catalog-meta-item"><strong>' + escapeHTML(t.year) + '</strong><span>' + escapeHTML(item.year) + '</span></div>');
    if (item.duration) metaItems.push('<div class="catalog-meta-item"><strong>' + escapeHTML(t.duration) + '</strong><span>' + escapeHTML(item.duration) + '</span></div>');
    if (genre) metaItems.push('<div class="catalog-meta-item"><strong>' + escapeHTML(t.genre) + '</strong><span>' + escapeHTML(genre) + '</span></div>');
    if (country) metaItems.push('<div class="catalog-meta-item"><strong>' + escapeHTML(t.country) + '</strong><span>' + escapeHTML(country) + '</span></div>');
    if (item.director) metaItems.push('<div class="catalog-meta-item"><strong>' + escapeHTML(t.director) + '</strong><span>' + escapeHTML(item.director) + '</span></div>');
    if (actors) metaItems.push('<div class="catalog-meta-item"><strong>' + escapeHTML(t.actors) + '</strong><span>' + escapeHTML(actors) + '</span></div>');

    bodyEl.innerHTML = [
      '<div class="catalog-modal-player" id="catalogModalPlayer">', renderPlayerHtml(initialUrl, t.noPlayer), '</div>',
      episodesHtml,
      metaItems.length ? '<div class="catalog-meta-grid">' + metaItems.join('') + '</div>' : '',
      desc ? '<p class="catalog-modal-desc">' + escapeHTML(desc) + '</p>' : ''
    ].join('');

    if (hasEpisodes) {
      var playerEl = bodyEl.querySelector('#catalogModalPlayer');
      var epSelect = bodyEl.querySelector('#catalogEpisodeSelect');
        if (epSelect && playerEl) { epSelect.addEventListener('change', function () {
          var idx = Number(epSelect.value);
          var ep = episodes[idx];
          if (!ep || !playerEl) return;
          
            
          var epUrl = resolveSafeIframeUrl(ep);
          playerEl.innerHTML = renderPlayerHtml(epUrl, t.noPlayer); }); }
    }

    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function getItems() {
    return Array.isArray(window.HAYEROV_MOVIES) ? window.HAYEROV_MOVIES : [];
  }

  function getSeriesItems() {
    var list = [];
    var seen = {};
    var addItem = function (item) {
      if (!item || item.published === false) return;
      var key = item.id != null ? ('id:' + item.id) : (item.slug ? ('slug:' + item.slug) : '');
      if (key && seen[key]) return;
      if (key) seen[key] = true;
      list.push(item);
    };
    if (Array.isArray(window.HAYEROV_SERIES)) {
      window.HAYEROV_SERIES.forEach(addItem);
    }
    getItems().forEach(function (item) {
      if (item && item.type === 'series') {
        addItem(item);
      }
    });
    return list;
  }

  function renderCard(item) {
    var t = I18N[activeLang] || I18N.hy;
    var title = getLocalizedText(item.title, activeLang);
    var posterCandidate = item.remotePoster || item.poster;
    var poster = isSafeMediaUrl(posterCandidate) ? posterCandidate : (isSafeMediaUrl(item.poster) ? item.poster : '');
    var originLabel = item.origin && t.origins[item.origin] ? t.origins[item.origin] : '';
    var hasEpisodes = Array.isArray(item.episodesList) && item.episodesList.length > 0;
    var metaSecondary = item.duration || item.episodes || (hasEpisodes ? (item.episodesList.length + ' ' + t.episodeLabel) : '');

    var card = document.createElement('article');
    card.className = 'movie-card';
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', title);

    card.innerHTML = [
      '<div class="catalog-card-poster">',
      poster
        ? '<img src="' + escapeHTML(poster) + '" alt="' + escapeHTML(title) + '" loading="lazy" referrerpolicy="no-referrer">'
        : '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.4);font-size:13px;">' + escapeHTML(title) + '</div>',
      originLabel ? '<span class="catalog-card-badge">' + escapeHTML(originLabel) + '</span>' : '',
      '</div>',
      '<div class="catalog-card-info">',
      '  <h3 class="catalog-card-title">' + escapeHTML(title) + '</h3>',
      '  <div class="catalog-card-meta">',
      item.year ? '<span>' + escapeHTML(item.year) + '</span>' : '',
      metaSecondary ? '<span>' + escapeHTML(metaSecondary) + '</span>' : '',
      '  </div>',
      '</div>'
    ].join('');

    var handleOpen = function () {
      if (item.type === 'series' && !hasEpisodes && !resolveSafeIframeUrl(item) && item.landingUrl) {
        window.location.href = item.landingUrl;
        return;
      }
      openItemModal(item);
    };

    card.addEventListener('click', handleOpen);
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOpen();
      }
    });
    return card;
  }

  function applySectionViewVisibility() {
    var hero = document.querySelector('.hero-slider');
    var seriesSec = document.getElementById('series');
    var channelsSec = document.getElementById('channels');
    var moviesSec = document.getElementById('moviesSection');
    var cartoonsSec = document.getElementById('cartoonsSection');
    var adSec = document.getElementById('advertising');

    var isSectionMode = SECTION_VIEW_KEYS.indexOf(activeSectionView) !== -1;
    if (hero) hero.style.display = isSectionMode ? 'none' : '';
    if (channelsSec) channelsSec.style.display = isSectionMode ? 'none' : '';
    if (adSec) adSec.style.display = isSectionMode ? 'none' : '';
    if (seriesSec) seriesSec.style.display = (!isSectionMode || activeSectionView === 'series') ? '' : 'none';
    if (moviesSec) moviesSec.style.display = (!isSectionMode || activeSectionView === 'movies') ? '' : 'none';
    if (cartoonsSec) cartoonsSec.style.display = (!isSectionMode || activeSectionView === 'cartoons') ? '' : 'none';
  }

  function enterSectionView(sectionKey, updateUrl) {
    if (SECTION_VIEW_KEYS.indexOf(sectionKey) === -1) return;
    activeSectionView = sectionKey;
    if (updateUrl && window.history && window.history.pushState) {
      var nextPath = '/' + activeLang + '/' + sectionKey;
      if (window.location.pathname !== nextPath) {
        window.history.pushState({ lang: activeLang, section: sectionKey }, '', nextPath);
      }
    }
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function exitSectionView(updateUrl) {
    activeSectionView = null;
    if (updateUrl && window.history && window.history.pushState) {
      var nextPath = '/' + activeLang;
      if (window.location.pathname !== nextPath) {
        window.history.pushState({ lang: activeLang, section: null }, '', nextPath);
      }
    }
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  var seriesObserver = null;  var isRenderingSeries = false;  function ensureSeriesObserver() {    var section = document.getElementById('series');    if (!section || typeof MutationObserver === 'undefined' || seriesObserver) return;    seriesObserver = new MutationObserver(function () {      if (isRenderingSeries) return;      var sec = document.getElementById('series');      if (!sec) return;      var head = sec.querySelector('.section-head');      var expectedSel = activeSectionView === 'series' ? '#seriesBackHomeBtn' : '[data-view-section="series"]';      if (head && !head.querySelector(expectedSel)) {        renderSeriesSection();      }    });    seriesObserver.observe(section, { childList: true, subtree: true });  }  var seriesObserver = null;  var isRenderingSeries = false;  function ensureSeriesObserver() {    var section = document.getElementById('series');    if (!section || typeof MutationObserver === 'undefined' || seriesObserver) return;    seriesObserver = new MutationObserver(function () {      if (isRenderingSeries) return;      var sec = document.getElementById('series');      if (!sec) return;      var head = sec.querySelector('.section-head');      var expectedSel = activeSectionView === 'series' ? '#seriesBackHomeBtn' : '[data-view-section="series"]';      if (head && !head.querySelector(expectedSel)) {        renderSeriesSection();      }    });    seriesObserver.observe(section, { childList: true, subtree: true });  }  function renderSeriesSection() {
    var section = document.getElementById('series');
    if (!section) return;
    var t = I18N[activeLang] || I18N.hy;
    ensureSeriesObserver(); isRenderingSeries = true; try { var isSeriesPage = activeSectionView === 'series';

    var head = section.querySelector('.section-head');
    if (head) {
      var actions = head.querySelector('.catalog-head-actions');
      if (!actions) {
        actions = document.createElement('div');
        actions.className = 'catalog-head-actions';
        head.appendChild(actions);
      }
      if (isSeriesPage) {
        actions.innerHTML = '<button type="button" class="catalog-back-btn" id="seriesBackHomeBtn">' + escapeHTML(t.backHome) + '</button>';
        var backBtn = actions.querySelector('#seriesBackHomeBtn');
        if (backBtn) {
          backBtn.addEventListener('click', function () {
            exitSectionView(true);
          });
        }
      } else {
        actions.innerHTML = '<button type="button" class="catalog-view-all-btn" data-view-section="series">' + escapeHTML(t.viewAll) + '</button>';
        var viewBtn = actions.querySelector('[data-view-section="series"]');
        if (viewBtn) {
          viewBtn.addEventListener('click', function () {
            enterSectionView('series', true);
          });
        }
      }
    }

    var allSeries = getSeriesItems();
    var visibleSeries = isSeriesPage
      ? allSeries
      : allSeries.filter(function (item) { return item.showOnHome !== false; });

    var grid = section.querySelector('#seriesGrid');
    var emptyEl = section.querySelector('.catalog-series-empty');
    if (!grid) return;

    grid.innerHTML = '';
    if (visibleSeries.length) {
      if (emptyEl) emptyEl.remove();
      visibleSeries.forEach(function (item) {
        var seriesItem = Object.assign({}, item, { type: 'series' });
        grid.appendChild(renderCard(seriesItem));
      });
    } else if (!emptyEl) {
      emptyEl = document.createElement('div');
      emptyEl.className = 'catalog-empty catalog-series-empty';
      emptyEl.textContent = t.emptySeries;
      grid.insertAdjacentElement('afterend', emptyEl);
    } else {
      emptyEl.textContent = t.emptySeries;
    }
    } finally {
      if (seriesObserver) seriesObserver.takeRecords();
      isRenderingSeries = false;
    }
  }

  function renderMoviesSection() {
    var section = document.getElementById('moviesSection');
    if (!section) return;
    var t = I18N[activeLang] || I18N.hy;
    var isMoviesPage = activeSectionView === 'movies';

    var allMovies = getItems().filter(function (item) {
      return item && item.published !== false && (!item.type || item.type === 'movie');
    });
    var visiblePool = isMoviesPage
      ? allMovies
      : allMovies.filter(function (item) { return item.showOnHome !== false; });
    var filtered = visiblePool.filter(function (item) {
      return activeMovieOrigin === 'all' || item.origin === activeMovieOrigin;
    });

    var filterKeys = ['all', 'armenian', 'dubbed', 'foreign'];
    var filtersHtml = filterKeys.map(function (key) {
      var activeClass = activeMovieOrigin === key ? ' active' : '';
      return '<button type="button" class="catalog-filter-btn' + activeClass + '" data-origin="' + key + '">' +
        escapeHTML(t.filters[key]) + '</button>';
    }).join('');

    var rightBtnHtml = isMoviesPage
      ? '<button type="button" class="catalog-back-btn" id="moviesBackHomeBtn">' + escapeHTML(t.backHome) + '</button>'
      : '<button type="button" class="catalog-view-all-btn" data-view-section="movies">' + escapeHTML(t.viewAll) + '</button>';

    section.innerHTML = [
      '<div class="section-head">',
      '  <div>',
      '    <h2>' + escapeHTML(t.moviesTitle) + '</h2>',
      '    <p class="section-sub">' + escapeHTML(t.moviesSub) + '</p>',
      '  </div>',
      '  <div class="catalog-head-actions">' + rightBtnHtml + '</div>',
      '</div>',
      '<div class="catalog-filters" role="group" aria-label="' + escapeHTML(t.moviesTitle) + '">' + filtersHtml + '</div>',
      filtered.length
        ? '<div class="movies-grid" id="moviesGrid"></div>'
        : '<div class="catalog-empty">' + escapeHTML(visiblePool.length ? t.emptyFiltered : t.emptyMovies) + '</div>'
    ].join('');

    var backBtn = section.querySelector('#moviesBackHomeBtn');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        exitSectionView(true);
      });
    }
    var viewAllBtn = section.querySelector('[data-view-section="movies"]');
    if (viewAllBtn) {
      viewAllBtn.addEventListener('click', function () {
        enterSectionView('movies', true);
      });
    }

    section.querySelectorAll('.catalog-filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeMovieOrigin = btn.getAttribute('data-origin') || 'all';
        renderMoviesSection();
      });
    });

    var grid = section.querySelector('#moviesGrid');
    if (grid) {
      filtered.forEach(function (item) {
        grid.appendChild(renderCard(item));
      });
    }
  }

  function renderCartoonsSection() {
    var section = document.getElementById('cartoonsSection');
    if (!section) return;
    var t = I18N[activeLang] || I18N.hy;
    var isCartoonsPage = activeSectionView === 'cartoons';

    var allCartoons = getItems().filter(function (item) {
      return item && item.published !== false && item.type === 'cartoon';
    });
    var cartoons = isCartoonsPage
      ? allCartoons
      : allCartoons.filter(function (item) { return item.showOnHome !== false; });

    var rightBtnHtml = isCartoonsPage
      ? '<button type="button" class="catalog-back-btn" id="cartoonsBackHomeBtn">' + escapeHTML(t.backHome) + '</button>'
      : '<button type="button" class="catalog-view-all-btn" data-view-section="cartoons">' + escapeHTML(t.viewAll) + '</button>';

    section.innerHTML = [
      '<div class="section-head">',
      '  <div>',
      '    <h2>' + escapeHTML(t.cartoonsTitle) + '</h2>',
      '    <p class="section-sub">' + escapeHTML(t.cartoonsSub) + '</p>',
      '  </div>',
      '  <div class="catalog-head-actions">' + rightBtnHtml + '</div>',
      '</div>',
      cartoons.length
        ? '<div class="movies-grid" id="cartoonsGrid"></div>'
        : '<div class="catalog-empty">' + escapeHTML(t.emptyCartoons) + '</div>'
    ].join('');

    var backBtn = section.querySelector('#cartoonsBackHomeBtn');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        exitSectionView(true);
      });
    }
    var viewAllBtn = section.querySelector('[data-view-section="cartoons"]');
    if (viewAllBtn) {
      viewAllBtn.addEventListener('click', function () {
        enterSectionView('cartoons', true);
      });
    }

    var grid = section.querySelector('#cartoonsGrid');
    if (grid) {
      cartoons.forEach(function (item) {
        grid.appendChild(renderCard(item));
      });
    }
  }

  function renderAll() {
    ensureSections();
    applySectionViewVisibility();
    renderSeriesSection();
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
      var sec = activeSectionView || currentRoute.section;
      var newPath = '/' + lang + (sec ? '/' + sec : '');
      if (window.location.pathname !== newPath) {
        window.history.pushState({ lang: lang, section: sec }, '', newPath);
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
        if (nextLang !== activeLang) {
          activeLang = nextLang;
          document.documentElement.setAttribute('lang', nextLang);
          try { localStorage.setItem('hayerov_lang', nextLang); } catch (err) {}
          if (typeof window.applyLanguage === 'function' && !window.applyLanguage.__hayerovCatalogWrapped) {
            window.applyLanguage(nextLang);
          }
        }
        if (route.section && SECTION_VIEW_KEYS.indexOf(route.section) !== -1) {
          enterSectionView(route.section, true);
        } else {
          activeSectionView = null;
          var nextPath = '/' + nextLang + (route.section ? '/' + route.section : '');
          if (window.history && window.history.pushState && window.location.pathname !== nextPath) {
            window.history.pushState({ lang: nextLang, section: route.section }, '', nextPath);
          }
          renderAll();
          if (route.section) {
            scrollToSectionKey(route.section);
          }
        }
      }
    });

    window.addEventListener('popstate', function () {
      var route = parseRoute(window.location.pathname);
      if (route.lang && route.lang !== activeLang) {
        activeLang = route.lang;
        document.documentElement.setAttribute('lang', activeLang);
        try { localStorage.setItem('hayerov_lang', activeLang); } catch (err) {}
      }
      if (route.section && SECTION_VIEW_KEYS.indexOf(route.section) !== -1) {
        activeSectionView = route.section;
      } else {
        activeSectionView = null;
      }
      renderAll();
      if (route.section && SECTION_VIEW_KEYS.indexOf(route.section) === -1) {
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
    var route = parseRoute(window.location.pathname);
    if (route.section && SECTION_VIEW_KEYS.indexOf(route.section) !== -1) {
      activeSectionView = route.section;
    }
    renderAll();
    bindNavigationAndFlags();

    if (route.section && SECTION_VIEW_KEYS.indexOf(route.section) === -1) {
      scrollToSectionKey(route.section);
    }
  }

  window.HayerovCatalog = {
    render: renderAll,
    setLanguage: function (lang) { setLanguage(lang, true); },
    openSection: function (sectionKey) { enterSectionView(sectionKey, true); },
    exitSection: function () { exitSectionView(true); },
    decodeB64: decodeB64,
    openItem: openItemModal,
    closeModal: closeModal
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
