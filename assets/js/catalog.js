(function () {
  'use strict';

  var SUPPORTED_LANGS = ['hy', 'ru', 'en'];
  var DEFAULT_LANG = 'hy';
  var SECTION_VIEW_KEYS = ['movies', 'series', 'cartoons', 'tv'];
  var activeLang = DEFAULT_LANG;
  var activeMovieOrigin = 'all';
  var activeSectionView = null;
  var activeWatchItem = null;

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
      backToList: '← Վերադառնալ',
      episodesTitle: 'Սերիաներ',
      episodeLabel: 'սերիա',
      seasonLabel: 'Եթերաշրջան',
      description: 'Նկարագրություն',
      showMore: 'Կարդալ ամբողջը',
      showLess: 'Փակել',
      similarTitle: 'Նմանատիպ ֆիլմեր',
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
      backToList: '← Назад',
      episodesTitle: 'Серии',
      episodeLabel: 'Серия',
      seasonLabel: 'Сезон',
      description: 'Описание',
      showMore: 'Читать полностью',
      showLess: 'Скрыть',
      similarTitle: 'Похожие фильмы',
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
      backToList: '← Back',
      episodesTitle: 'Episodes',
      episodeLabel: 'Episode',
      seasonLabel: 'Season',
      description: 'Description',
      showMore: 'Read more',
      showLess: 'Show less',
      similarTitle: 'Similar Movies',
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
      '.catalog-back-btn{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16);color:#fff;padding:8px 15px;border-radius:999px;font-size:13px;font-weight:600;cursor:pointer;transition:all .2s ease;white-space:nowrap;}',
      '.catalog-view-all-btn{background:rgba(229,9,20,0.16);border:1px solid rgba(229,9,20,0.45);color:#fff;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:700;cursor:pointer;transition:all .2s ease;white-space:nowrap;flex-shrink:0;}',
      '.catalog-view-all-btn:hover,.catalog-back-btn:hover{background:#e50914;border-color:#e50914;color:#fff;}',
      '.catalog-back-wrap{margin-bottom:16px;}',
      '.catalog-filters{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 20px;}',
      '.catalog-filter-btn{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);padding:8px 16px;border-radius:999px;font-size:13px;font-weight:500;cursor:pointer;transition:all .2s ease;}',
      '.catalog-filter-btn:hover{background:rgba(255,255,255,0.12);color:#fff;}',
      '.catalog-filter-btn.active{background:#e50914;border-color:#e50914;color:#fff;}',
      'body.light .catalog-filter-btn,body.light .catalog-back-btn{color:#18181b;background:rgba(0,0,0,0.06);border-color:rgba(0,0,0,0.16);}',
      'body.light .catalog-view-all-btn{color:#18181b;background:rgba(229,9,20,0.12);border-color:rgba(229,9,20,0.45);}',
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
      '.catalog-watch-section{margin-top:22px;}',
      '.catalog-watch-card{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.1);border-radius:18px;padding:20px;box-shadow:0 20px 60px rgba(0,0,0,0.35);}',
      '.catalog-watch-topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;}',
      '.catalog-watch-origin{background:rgba(229,9,20,0.16);border:1px solid rgba(229,9,20,0.4);color:#fff;font-size:12px;font-weight:600;padding:5px 12px;border-radius:999px;}',
      '.catalog-watch-title{font-size:clamp(20px,3vw,28px);font-weight:800;margin:0 0 16px;color:#fff;line-height:1.25;}',
      '.catalog-watch-player,.catalog-modal-player{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:14px;overflow:hidden;margin-bottom:16px;border:1px solid rgba(255,255,255,0.08);}',
      '.catalog-watch-player iframe,.catalog-modal-player iframe{width:100%;height:100%;border:0;display:block;}', '.catalog-watch-player:fullscreen,.catalog-watch-player:-webkit-full-screen{width:100vw;height:100vh;max-width:none;border-radius:0;border:0;}', '.catalog-watch-player.is-pseudo-fullscreen{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;aspect-ratio:auto!important;z-index:999999!important;border-radius:0!important;margin:0!important;border:0!important;}', '.catalog-fs-close{display:none;position:fixed;top:14px;right:14px;z-index:1000000;padding:8px 14px;border-radius:999px;background:rgba(0,0,0,0.78);color:#fff;border:1px solid rgba(255,255,255,0.28);font-weight:700;cursor:pointer;}', '.catalog-watch-player.is-pseudo-fullscreen .catalog-fs-close{display:inline-flex;align-items:center;gap:6px;}',
      '.catalog-modal-fallback{width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.75);font-size:14px;padding:20px;text-align:center;}',
      '.catalog-episodes-wrap{margin:12px 0 16px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}',
      '.catalog-episodes-heading{font-size:13px;font-weight:600;color:rgba(255,255,255,0.78);white-space:nowrap;margin:0;}',
      '.catalog-episodes-select{background:#151924;color:#f3f4f6;border:1px solid rgba(255,255,255,0.14);border-radius:8px;padding:8px 12px;font-size:13px;max-width:280px;outline:none;cursor:pointer;}',
      '.catalog-episodes-select:focus{border-color:#e50914;}',
      '.catalog-watch-desc-box{margin:14px 0;padding:14px 16px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;cursor:pointer;transition:background .2s ease;}',
      '.catalog-watch-desc-box:hover{background:rgba(255,255,255,0.06);}',
      '.catalog-watch-subtitle{font-size:14px;font-weight:700;color:#fff;margin:0 0 6px;}',
      '.catalog-watch-desc-text{font-size:14px;line-height:1.65;color:rgba(255,255,255,0.85);margin:0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;}',
      '.catalog-watch-desc-box.expanded .catalog-watch-desc-text{display:block;-webkit-line-clamp:unset;overflow:visible;}',
      '.catalog-watch-desc-toggle{display:inline-block;margin-top:8px;font-size:12px;font-weight:600;color:#f87171;}',
      '.catalog-meta-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:14px 0 4px;padding:14px;background:rgba(255,255,255,0.04);border-radius:12px;font-size:13px;}',
      '.catalog-meta-item strong{color:rgba(255,255,255,0.6);font-weight:500;display:block;font-size:11px;margin-bottom:3px;}',
      '.catalog-meta-item span{color:#fff;line-height:1.45;}',
      '.catalog-similar-section{margin-top:34px;}',
      '.catalog-similar-section .section-head{margin-bottom:16px;}',
      'body.light .catalog-watch-card{background:rgba(0,0,0,0.02);border-color:rgba(0,0,0,0.1);box-shadow:0 12px 32px rgba(0,0,0,0.08);}',
      'body.light .catalog-watch-title,body.light .catalog-watch-subtitle{color:#18181b;}',
      'body.light .catalog-watch-origin{color:#b91c1c;}',
      'body.light .catalog-watch-desc-box{background:rgba(0,0,0,0.03);border-color:rgba(0,0,0,0.08);}',
      'body.light .catalog-watch-desc-box:hover{background:rgba(0,0,0,0.05);}',
      'body.light .catalog-watch-desc-text{color:#27272a;}',
      'body.light .catalog-episodes-heading{color:rgba(24,24,27,0.75);}',
      'body.light .catalog-episodes-select{background:#f4f4f5;color:#18181b;border-color:rgba(0,0,0,0.16);}',
      'body.light .catalog-meta-grid{background:rgba(0,0,0,0.04);}',
      'body.light .catalog-meta-item strong{color:rgba(24,24,27,0.6);}',
      'body.light .catalog-meta-item span{color:#18181b;}',
      '@media (max-width: 640px){.catalog-watch-card{padding:14px;border-radius:14px;}}'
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

    var watchSection = document.getElementById('catalogWatchSection');
    if (!watchSection) {
      watchSection = document.createElement('section');
      watchSection.id = 'catalogWatchSection';
      watchSection.className = 'catalog-section catalog-watch-section';
      watchSection.style.display = 'none';
      if (main.firstChild) {
        main.insertBefore(watchSection, main.firstChild);
      } else {
        main.appendChild(watchSection);
      }
    }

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

  function renderPlayerHtml(safeUrl, noPlayerText) {
    if (isSafeHttpsUrl(safeUrl)) {
      return '<iframe src="' + escapeHTML(safeUrl.trim()) + '" ' +
        'allow="autoplay *; fullscreen *; picture-in-picture *; encrypted-media *" ' +
        'allowfullscreen webkitallowfullscreen mozallowfullscreen referrerpolicy="no-referrer-when-downgrade" loading="lazy"></iframe>';
    }
    return '<div class="catalog-modal-fallback">' + escapeHTML(noPlayerText) + '</div>';
  }

  function getItemKey(item) {
    if (!item) return '';
    if (item.pageToken != null) return 'pt:' + String(item.pageToken);
    if (item.id != null) return 'id:' + String(item.id);
    if (item.slug) return 'slug:' + String(item.slug);
    return 'title:' + getLocalizedText(item.title, 'hy');
  }

  function extractGenreTokens(item) {
    if (!item || !item.genre) return [];
    var raw = getLocalizedText(item.genre, activeLang) || getLocalizedText(item.genre, 'hy');
    if (!raw) return [];
    return String(raw)
      .split(/[,•/|]+/)
      .map(function (s) { return s.trim().toLowerCase(); })
      .filter(Boolean);
  }

  function getAllCatalogPool() {
    var pool = [];
    var seen = {};
    var pushUnique = function (item) {
      if (!item || item.published === false) return;
      var key = getItemKey(item);
      if (key && seen[key]) return;
      if (key) seen[key] = true;
      pool.push(item);
    };
    getItems().forEach(pushUnique);
    getSeriesItems().forEach(function (s) {
      pushUnique(Object.assign({}, s, { type: 'series' }));
    });
    return pool;
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function getSimilarItems(currentItem, limit) {
    var maxItems = limit || 12;
    var currentKey = getItemKey(currentItem);
    var currentGenres = extractGenreTokens(currentItem);
    var pool = getAllCatalogPool().filter(function (candidate) {
      return getItemKey(candidate) !== currentKey;
    });

    var matched = [];
    var others = [];

    pool.forEach(function (candidate) {
      var candGenres = extractGenreTokens(candidate);
      var overlap = 0;
      if (currentGenres.length && candGenres.length) {
        currentGenres.forEach(function (g) {
          if (candGenres.indexOf(g) !== -1) overlap++;
        });
      }
      if (overlap > 0) {
        matched.push({ item: candidate, score: overlap });
      } else {
        others.push(candidate);
      }
    });

    matched.sort(function (a, b) {
      return b.score - a.score;
    });

    var ordered = matched.map(function (entry) { return entry.item; })
      .concat(shuffleArray(others));

    return ordered.slice(0, maxItems);
  }

  function closeModal() {
    var legacyModal = document.getElementById('catalogModal');
    if (legacyModal) {
      legacyModal.classList.remove('open');
      legacyModal.style.display = 'none';
      var legacyBody = document.getElementById('catalogModalBody');
      if (legacyBody) legacyBody.innerHTML = '';
    }
    document.body.style.overflow = '';

    if (activeWatchItem) {
      activeWatchItem = null;
      var watchSection = document.getElementById('catalogWatchSection');
      if (watchSection) {
        watchSection.innerHTML = '';
        watchSection.style.display = 'none';
      }
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function openItemModal(item) {
    if (!item) return;
    ensureSections();
    activeWatchItem = item;
    applySectionViewVisibility();

    var watchSection = document.getElementById('catalogWatchSection');
    if (!watchSection) return;

    var t = I18N[activeLang] || I18N.hy;
    var title = getLocalizedText(item.title, activeLang);
    var desc = getLocalizedText(item.description, activeLang);
    var genre = getLocalizedText(item.genre, activeLang);
    var country = getLocalizedText(item.country, activeLang);
    var actors = Array.isArray(item.actors) ? item.actors.join(', ') : (item.actors || '');
    var originLabel = item.origin && t.origins[item.origin] ? t.origins[item.origin] : '';
    var episodes = Array.isArray(item.episodesList) ? item.episodesList : [];
    var hasEpisodes = episodes.length > 0;
    var defaultEpIdx = hasEpisodes ? (episodes.length - 1) : 0;

    var initialUrl = hasEpisodes
      ? resolveSafeIframeUrl(episodes[defaultEpIdx])
      : resolveSafeIframeUrl(item);

    var shareUrl = item.landingUrl ? (function () { try { return new URL(item.landingUrl, window.location.origin).href; } catch (e) { return item.landingUrl; } })() : window.location.href; var shareHtml = (window.HayerovCore && typeof window.HayerovCore.buildShareMarkup === 'function') ? window.HayerovCore.buildShareMarkup(title, shareUrl) : ''; var episodesHtml = '';
    if (hasEpisodes) {
      var epOptions = episodes.map(function (ep, idx) {
        var selectedAttr = idx === defaultEpIdx ? ' selected' : '';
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

    var descHtml = desc ? [
      '<div class="catalog-watch-desc-box" id="catalogWatchDescBox" role="button" tabindex="0" aria-expanded="false">',
      '  <h2 class="catalog-watch-subtitle">' + escapeHTML(t.description) + '</h2>',
      '  <p class="catalog-watch-desc-text">' + escapeHTML(desc) + '</p>',
      '  <span class="catalog-watch-desc-toggle" id="catalogWatchDescToggle">' + escapeHTML(t.showMore) + '</span>',
      '</div>'
    ].join('') : '';

    var similarItems = getSimilarItems(item, 12);
    var similarHtml = similarItems.length ? [
      '<div class="catalog-similar-section">',
      '  <div class="section-head"><h2>' + escapeHTML(t.similarTitle) + '</h2></div>',
      '  <div class="movies-grid" id="catalogSimilarGrid"></div>',
      '</div>'
    ].join('') : '';

    watchSection.innerHTML = [
      '<div class="catalog-watch-card">',
      '  <div class="catalog-watch-topbar">',
      '    <button type="button" class="catalog-back-btn" id="catalogWatchBackBtn">' + escapeHTML(t.backToList) + '</button>',
      originLabel ? '<span class="catalog-watch-origin">' + escapeHTML(originLabel) + '</span>' : '',
      '  </div>',
      '  <h1 class="catalog-watch-title">' + escapeHTML(title) + '</h1>',
      '  <div class="catalog-watch-player" id="catalogWatchPlayer">', renderPlayerHtml(initialUrl, t.noPlayer), '</div>',
      '  <button type="button" class="catalog-back-btn" id="catalogWatchFullscreenBtn" style="margin-top:10px;">Մեծ էկրան</button>',
      shareHtml, episodesHtml,
      descHtml,
      metaItems.length ? '<div class="catalog-meta-grid">' + metaItems.join('') + '</div>' : '',
      '</div>',
      similarHtml
    ].join('');

    if (window.HayerovCore && typeof window.HayerovCore.bindShareCopyButtons === 'function') { window.HayerovCore.bindShareCopyButtons(watchSection); } var backBtn = watchSection.querySelector('#catalogWatchBackBtn');
    if (backBtn) {
      backBtn.addEventListener('click', closeModal);
    }
    var fullscreenBtn = watchSection.querySelector('#catalogWatchFullscreenBtn');
    var playerEl = watchSection.querySelector('#catalogWatchPlayer');
    if (fullscreenBtn && playerEl) { var playerWrap = playerEl; var togglePseudoFullscreen = function () { if (!playerWrap.querySelector('.catalog-fs-close')) { var closeFsBtn = document.createElement('button'); closeFsBtn.type = 'button'; closeFsBtn.className = 'catalog-fs-close'; closeFsBtn.textContent = '\u2715 \u0553\u0561\u056f\u0565\u056c'; closeFsBtn.addEventListener('click', function () { playerWrap.classList.remove('is-pseudo-fullscreen'); }); playerWrap.appendChild(closeFsBtn); } playerWrap.classList.toggle('is-pseudo-fullscreen'); }; fullscreenBtn.addEventListener('click', function () { if (playerWrap.classList.contains('is-pseudo-fullscreen')) { playerWrap.classList.remove('is-pseudo-fullscreen'); return; } var fsEl = document.fullscreenElement || document.webkitFullscreenElement; if (fsEl) { if (document.exitFullscreen) { document.exitFullscreen(); } else if (document.webkitExitFullscreen) { document.webkitExitFullscreen(); } return; } var req = playerWrap.requestFullscreen || playerWrap.webkitRequestFullscreen; if (typeof req === 'function') { try { var res = req.call(playerWrap); if (res && typeof res.catch === 'function') { res.catch(togglePseudoFullscreen); } } catch (e) { togglePseudoFullscreen(); } } else { togglePseudoFullscreen(); } });
    }

    var descBox = watchSection.querySelector('#catalogWatchDescBox');
    var descToggle = watchSection.querySelector('#catalogWatchDescToggle');
    if (descBox) {
      var toggleDesc = function () {
        var isExpanded = descBox.classList.toggle('expanded');
        descBox.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
        if (descToggle) {
          descToggle.textContent = isExpanded ? t.showLess : t.showMore;
        }
      };
      descBox.addEventListener('click', toggleDesc);
      descBox.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleDesc();
        }
      });
    }

    if (hasEpisodes) {
      var playerEl = watchSection.querySelector('#catalogWatchPlayer');
      var epSelect = watchSection.querySelector('#catalogEpisodeSelect');
      if (epSelect && playerEl) {
        epSelect.value = String(defaultEpIdx);
        epSelect.addEventListener('change', function () {
          var idx = Number(epSelect.value);
          var ep = episodes[idx];
          if (!ep || !playerEl) return;
          var epUrl = resolveSafeIframeUrl(ep);
          playerEl.innerHTML = renderPlayerHtml(epUrl, t.noPlayer);
        });
      }
    }

    var similarGrid = watchSection.querySelector('#catalogSimilarGrid');
    if (similarGrid && similarItems.length) {
      similarItems.forEach(function (simItem) {
        similarGrid.appendChild(renderCard(simItem));
      });
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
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

    var handleOpen = function () { if ((item.type === 'movie' || item.type === 'cartoon') && item.landingUrl) { window.location.href = item.landingUrl; return; }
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
    var watchSec = document.getElementById('catalogWatchSection');

    var isWatchMode = Boolean(activeWatchItem);
    var isSectionMode = !isWatchMode && SECTION_VIEW_KEYS.indexOf(activeSectionView) !== -1;

    if (watchSec) watchSec.style.display = isWatchMode ? '' : 'none';
    if (hero) hero.style.display = (isWatchMode || isSectionMode) ? 'none' : '';
    if (channelsSec) channelsSec.style.display = !isWatchMode && (!isSectionMode || activeSectionView === 'tv') ? '' : 'none';
    if (adSec) adSec.style.display = (isWatchMode || isSectionMode) ? 'none' : '';
    if (seriesSec) seriesSec.style.display = !isWatchMode && (!isSectionMode || activeSectionView === 'series') ? '' : 'none';
    if (moviesSec) moviesSec.style.display = !isWatchMode && (!isSectionMode || activeSectionView === 'movies') ? '' : 'none';
    if (cartoonsSec) cartoonsSec.style.display = !isWatchMode && (!isSectionMode || activeSectionView === 'cartoons') ? '' : 'none';
  }

  function enterSectionView(sectionKey, updateUrl) {
    if (SECTION_VIEW_KEYS.indexOf(sectionKey) === -1) return;
    activeWatchItem = null;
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
    activeWatchItem = null;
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

  var seriesObserver = null;
  var isRenderingSeries = false;
  function ensureSeriesObserver() {
    var section = document.getElementById('series');
    if (!section || typeof MutationObserver === 'undefined' || seriesObserver) return;
    seriesObserver = new MutationObserver(function () {
      if (isRenderingSeries) return;
      var sec = document.getElementById('series');
      if (!sec) return;
      var head = sec.querySelector('.section-head');
      var expectedSel = activeSectionView === 'series' ? '#seriesBackHomeBtn' : '[data-view-section="series"]';
      if (head && !head.querySelector(expectedSel)) {
        renderSeriesSection();
      }
    });
    seriesObserver.observe(section, { childList: true, subtree: true });
  }

  function renderSeriesSection() {
    var section = document.getElementById('series');
    if (!section) return;
    var t = I18N[activeLang] || I18N.hy;
    ensureSeriesObserver();
    isRenderingSeries = true;
    try {
      var isSeriesPage = activeSectionView === 'series';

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

  function renderChannelsSection() { var section = document.getElementById('channels'); if (!section) return; var t = I18N[activeLang] || I18N.hy; var isTvPage = activeSectionView === 'tv'; var head = section.querySelector('.section-head'); if (head) { var actions = head.querySelector('.catalog-head-actions'); if (!actions) { actions = document.createElement('div'); actions.className = 'catalog-head-actions'; head.appendChild(actions); } if (isTvPage) { actions.innerHTML = '<button type="button" class="catalog-back-btn" id="channelsBackHomeBtn">' + escapeHTML(t.backToList) + '</button>'; var backBtn = actions.querySelector('#channelsBackHomeBtn'); if (backBtn) { backBtn.addEventListener('click', function () { exitSectionView(true); }); } } else { actions.innerHTML = '<button type="button" class="catalog-view-all-btn" data-view-section="tv">' + escapeHTML(t.viewAll) + '</button>'; var viewBtn = actions.querySelector('[data-view-section="tv"]'); if (viewBtn) { viewBtn.addEventListener('click', function () { enterSectionView('tv', true); }); } } } var filterBtns = section.querySelectorAll('[data-channel-filter]'); filterBtns.forEach(function (btn) { if (btn.getAttribute('data-catalog-channel-bound') === '1') return; btn.setAttribute('data-catalog-channel-bound', '1'); btn.addEventListener('click', function () { filterBtns.forEach(function (b) { b.classList.remove('active'); }); btn.classList.add('active'); setTimeout(renderChannelsSection, 0); }); }); var activeFilterBtn = section.querySelector('[data-channel-filter].active'); var activeFilter = activeFilterBtn ? (activeFilterBtn.getAttribute('data-channel-filter') || 'all') : 'all'; var channelStack = section.querySelector('#channelStack'); if (channelStack && window.HayerovCore && typeof window.HayerovCore.renderStackedChannels === 'function') { if (!channelStack.classList.contains('channels-stack')) { channelStack.classList.add('channels-stack'); } var origChannels = window.HAYEROV_CHANNELS; if (!isTvPage && Array.isArray(origChannels)) { window.HAYEROV_CHANNELS = origChannels.filter(function (ch) { return ch && ch.showOnHome !== false; }); } try { window.HayerovCore.renderStackedChannels(channelStack, { filter: activeFilter }); } finally { if (!isTvPage) { window.HAYEROV_CHANNELS = origChannels; } } } } function renderAll() { renderChannelsSection();
    ensureSections();
    applySectionViewVisibility();
    renderSeriesSection();
    renderMoviesSection();
    renderCartoonsSection();
    if (activeWatchItem) {
      openItemModal(activeWatchItem);
    }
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
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && activeWatchItem) {
        closeModal();
      }
    });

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
        activeWatchItem = null;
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
      activeWatchItem = null;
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
