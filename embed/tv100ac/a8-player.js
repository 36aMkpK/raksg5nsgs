/*! A8 Player — a small, dependency-free HTML5 video player skin. Self-host this file; it loads nothing by itself.
 *  HLS streams need hls.js on the page (Safari and iOS play HLS natively). MIT licence.
 *
 *  <div class="a8p" data-src="https://example.com/live/master.m3u8" data-accent="#2fd67b"></div>
 *  Optional attributes: data-poster, data-title, data-autoplay, data-muted, data-loop, data-ratio="16/9", data-low-latency
 */
(function () {
  'use strict';
  if (window.A8Player) return;

  var CSS = '.a8p{position:relative;display:block;width:100%;background:#000;color:#fff;overflow:hidden;font:13px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;container-type:inline-size;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;--a:#2fd67b}' +
    '.a8p *{box-sizing:border-box}.a8p video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}' +
    '.a8p-bar{position:absolute;left:0;right:0;bottom:0;padding:28px 6px 3px;background:linear-gradient(transparent,rgba(0,0,0,.8));transition:opacity .2s;z-index:5}' +
    '.a8p video::-webkit-media-text-track-container{display:none!important}.a8p video::cue{color:transparent;background:transparent;text-shadow:none;opacity:0}' +
    '.a8p-caps{position:absolute;left:5%;right:5%;bottom:max(6.5%,70px);display:flex;flex-direction:column;align-items:center;gap:.16em;pointer-events:none;z-index:4;transition:bottom .2s;font:600 clamp(13px,2.75cqw,44px)/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}.a8p-caps.top{bottom:auto;top:max(6.5%,14px)}.a8p.idle .a8p-caps:not(.top){bottom:max(6.5%,14px)}' +
    '.a8p-cue{max-width:100%;text-align:center;text-wrap:balance}.a8p-cue span{white-space:pre-line;color:#fff;background:rgba(8,10,13,.8);padding:.14em .5em .18em;border-radius:.3em;-webkit-box-decoration-break:clone;box-decoration-break:clone;text-shadow:0 1px 2px rgba(0,0,0,.55)}.a8p-cue span *{background:none;padding:0}.a8p[data-s=error] .a8p-caps{display:none}' +
    '.a8p.idle .a8p-bar{opacity:0;pointer-events:none}.a8p.idle{cursor:none}.a8p[data-s=error] .a8p-bar{display:none}' +
    '.a8p-row{display:flex;align-items:center;gap:1px;height:38px;padding:0 2px}.a8p-sp{flex:1}' +
    '.a8p button{font:inherit;color:#fff;background:none;border:0;padding:0;cursor:pointer}' +
    '.a8p-b{width:36px;height:36px;display:grid;place-content:center;flex:none;border-radius:8px;opacity:.92}.a8p-b:hover{background:rgba(255,255,255,.15);opacity:1}' +
    '.a8p-b[hidden],.a8p [hidden]{display:none!important}.a8p :focus-visible{outline:2px solid #fff;outline-offset:-2px}' +
    '.a8p-cc[aria-pressed=true]{box-shadow:inset 0 -3px 0 -1px var(--a)}' +
    '.a8p-t{font:12.5px/1 ui-monospace,Menlo,Consolas,monospace;margin:0 6px;white-space:nowrap}' +
    '.a8p-live{display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:11px;letter-spacing:.07em;color:#c3c9d2;padding:6px 8px;border-radius:6px}.a8p-live i{width:8px;height:8px;border-radius:50%;background:#8e98a8}.a8p-live.on{color:#fff}.a8p-live.on i{background:#ff4d4d;box-shadow:0 0 0 3px rgba(255,77,77,.28)}' +
    '.a8p-vol{width:70px;height:4px;-webkit-appearance:none;appearance:none;border-radius:4px;cursor:pointer;margin:0 6px 0 2px;background:linear-gradient(to right,#fff var(--f,100%),rgba(255,255,255,.3) var(--f,100%))}.a8p-vol::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:#fff}.a8p-vol::-moz-range-thumb{width:12px;height:12px;border:0;border-radius:50%;background:#fff}' +
    '.a8p-seek{position:relative;height:16px;display:flex;align-items:center;cursor:pointer;touch-action:none;margin:0 8px;outline:none}.a8p-track{position:relative;flex:1;height:3px;background:rgba(255,255,255,.28);border-radius:3px;transition:height .12s}.a8p-seek:hover .a8p-track,.a8p-seek.drag .a8p-track{height:5px}' +
    '.a8p-buf,.a8p-prog{position:absolute;left:0;top:0;bottom:0;border-radius:3px}.a8p-buf{background:rgba(255,255,255,.42)}.a8p-prog{background:var(--a)}.a8p-prog:after{content:"";position:absolute;right:-6px;top:50%;width:13px;height:13px;margin-top:-6.5px;border-radius:50%;background:#fff;transform:scale(0);transition:transform .12s}.a8p-seek:hover .a8p-prog:after,.a8p-seek.drag .a8p-prog:after{transform:scale(1)}' +
    '.a8p-tip{position:absolute;bottom:20px;transform:translateX(-50%);background:rgba(10,12,15,.94);font:11.5px/1.3 ui-monospace,Menlo,monospace;padding:2px 6px;border-radius:5px;opacity:0;pointer-events:none;white-space:nowrap}.a8p-seek:hover .a8p-tip,.a8p-seek.drag .a8p-tip{opacity:1}.a8p.nodvr .a8p-seek{visibility:hidden}' +
    '.a8p-big{position:absolute;left:50%;top:50%;width:68px;height:68px;margin:-34px 0 0 -34px;border-radius:50%;background:var(--a)!important;color:#04140b!important;display:grid;place-content:center;opacity:0;pointer-events:none;transform:scale(.88);transition:opacity .15s,transform .15s;z-index:4}.a8p-big svg{margin-left:3px}.a8p[data-s=paused] .a8p-big,.a8p[data-s=ended] .a8p-big,.a8p[data-s=ready] .a8p-big{opacity:1;pointer-events:auto;transform:none}.a8p-big:hover{filter:brightness(1.08)}' +
    '.a8p-spin{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border:3px solid rgba(255,255,255,.25);border-top-color:#fff;border-radius:50%;animation:a8pspin .8s linear infinite;display:none;z-index:3;pointer-events:none}.a8p[data-s=loading] .a8p-spin,.a8p.wait[data-s=playing] .a8p-spin{display:block}@keyframes a8pspin{to{transform:rotate(360deg)}}' +
    '.a8p-msg{position:absolute;inset:0;display:grid;place-content:center;text-align:center;padding:20px;font-weight:600;font-size:14px;background:rgba(0,0,0,.62);z-index:3}' +
    '.a8p-menu{position:absolute;right:8px;bottom:56px;min-width:200px;max-width:calc(100% - 16px);max-height:calc(100% - 66px);overflow:auto;background:rgba(16,19,24,.95);border:1px solid rgba(255,255,255,.13);border-radius:10px;padding:4px;z-index:7;box-shadow:0 10px 30px rgba(0,0,0,.5)}' +
    '.a8p-mi{display:flex;align-items:center;gap:8px;width:100%;padding:7px 9px;border-radius:7px;text-align:left;font-size:13px!important}.a8p-mi:hover{background:rgba(255,255,255,.11)}.a8p-mi span{flex:1}.a8p-mi em{font-style:normal;color:#aab2be;font-size:12.5px}.a8p-mi b{width:14px;color:var(--a);font-weight:400}' +
    '.a8p:fullscreen,.a8p:-webkit-full-screen{width:100vw;height:100vh;aspect-ratio:auto!important;max-width:none!important;border-radius:0!important}' +
    '@container (max-width:520px){.a8p-vol{display:none}.a8p-t{font-size:11.5px;margin:0 3px}.a8p-big{width:58px;height:58px;margin:-29px 0 0 -29px}}@container (max-width:380px){.a8p-pip{display:none}.a8p-b{width:33px}}';

  var P = {
    play: '<path d="M7 4v16l13-8z" fill="currentColor"/>', pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/>', replay: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>',
    vol: '<path d="M11 5 6 9H2v6h4l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>', mute: '<path d="M11 5 6 9H2v6h4l5 4z" fill="currentColor"/><path d="m22 9-6 6M16 9l6 6"/>',
    cc: '<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M10.5 10.2a2.4 2.4 0 1 0 0 3.6M17.5 10.2a2.4 2.4 0 1 0 0 3.6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    pip: '<rect x="2" y="4" width="20" height="16" rx="2"/><rect x="12" y="11" width="7" height="6" rx="1" fill="currentColor"/>',
    fs: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>', fsx: '<path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>'
  };
  function svg(d, s) { return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function time(s) { if (!isFinite(s)) return '–'; s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') + m : m) + ':' + (x < 10 ? '0' : '') + x; }
  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }

  function A8Player(root, opts) {
    opts = opts || {};
    var d = root.dataset, src = opts.src || d.src, hls = null, panel = null, timer = 0, seeking = false, seekT = 0, failed = false;
    if (!src || d.ready) return;
    d.ready = '1';
    if (!document.getElementById('a8p-css')) { var st = el('style'); st.id = 'a8p-css'; st.textContent = CSS; document.head.appendChild(st); }
    root.classList.add('a8p'); root.tabIndex = 0; root.setAttribute('role', 'region'); root.setAttribute('aria-label', d.title || 'Video player');
    if (d.accent) root.style.setProperty('--a', d.accent);
    if (!root.style.aspectRatio) root.style.aspectRatio = d.ratio || '16/9';

    var v = el('video'); v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'metadata';
    if (d.poster) v.poster = d.poster;
    if (d.loop != null) v.loop = true;
    if (d.muted != null || d.autoplay != null) v.muted = true;
    function button(cls, label, icon, fn) { var b = el('button', 'a8p-b ' + cls, svg(icon)); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; b.onclick = function (e) { e.stopPropagation(); fn(); }; return b; }
    var big = button('a8p-big', 'Play', P.play, toggle); big.className = 'a8p-big'; big.innerHTML = svg(P.play, 30);
    var spin = el('div', 'a8p-spin'), msg = el('div', 'a8p-msg'); msg.hidden = true;
    var buf = el('div', 'a8p-buf'), prog = el('div', 'a8p-prog'), tip = el('div', 'a8p-tip'), track = el('div', 'a8p-track'), seek = el('div', 'a8p-seek');
    track.appendChild(buf); track.appendChild(prog); seek.appendChild(track); seek.appendChild(tip); seek.tabIndex = 0; seek.setAttribute('role', 'slider'); seek.setAttribute('aria-label', 'Seek');
    var bPlay = button('', 'Play', P.play, toggle), bMute = button('', 'Mute', P.vol, function () { v.muted = !v.muted; if (!v.muted && !v.volume) v.volume = 0.5; });
    var vol = el('input', 'a8p-vol'); vol.type = 'range'; vol.min = 0; vol.max = 1; vol.step = 0.05; vol.setAttribute('aria-label', 'Volume');
    var t = el('span', 'a8p-t'), live = el('button', 'a8p-live', '<i></i>LIVE'); live.type = 'button'; live.hidden = true;
    var bCC = button('a8p-cc', 'Subtitles', P.cc, toggleCC); bCC.hidden = true;
    var bGear = button('', 'Settings', P.gear, function () { menu(panel ? null : 'main'); });
    var bPip = button('a8p-pip', 'Picture in picture', P.pip, function () { (document.pictureInPictureElement ? document.exitPictureInPicture() : v.requestPictureInPicture()).catch(function () {}); }); bPip.hidden = !document.pictureInPictureEnabled;
    var bFs = button('', 'Full screen', P.fs, fullscreen);
    var menuBox = el('div', 'a8p-menu'); menuBox.hidden = true;
    var row = el('div', 'a8p-row'), bar = el('div', 'a8p-bar'), capTop = el('div', 'a8p-caps top'), capBot = el('div', 'a8p-caps'), capTrack = null;
    [bPlay, bMute, vol, t, live, el('span', 'a8p-sp'), bCC, bGear, bPip, bFs].forEach(function (n) { row.appendChild(n); });
    bar.appendChild(seek); bar.appendChild(row);
    [v, capTop, capBot, spin, big, msg, menuBox, bar].forEach(function (n) { root.appendChild(n); });
    [bar, menuBox].forEach(function (n) { n.addEventListener('click', function (e) { e.stopPropagation(); }); n.addEventListener('dblclick', function (e) { e.stopPropagation(); }); });

    /* ----- source ----- */
    var isHls = /\.m3u8?(\?|#|$)/i.test(src) || d.type === 'hls';
    function fail(text) { failed = true; root.dataset.s = 'error'; msg.hidden = false; msg.textContent = text; }
    function load() {
      root.dataset.s = 'loading';
      if (isHls && window.Hls && window.Hls.isSupported()) {
        var H = window.Hls, tries = 0;
        hls = new H({ lowLatencyMode: d.lowLatency != null });
        hls.on(H.Events.ERROR, function (e, x) {
          if (!x.fatal) return;
          if (x.type === H.ErrorTypes.MEDIA_ERROR && tries++ < 2) hls.recoverMediaError();
          else if (x.type === H.ErrorTypes.NETWORK_ERROR && !/^manifest/.test(x.details) && tries++ < 3) hls.startLoad();
          else fail('This stream is unavailable');
        });
        hls.on(H.Events.MANIFEST_PARSED, function () { if (d.autoplay != null) v.play().catch(function () {}); });
        hls.loadSource(src); hls.attachMedia(v);
      } else {
        v.src = src;
        if (d.autoplay != null) v.play().catch(function () {});
      }
    }
    v.addEventListener('error', function () { if (!hls && v.error) fail('This video cannot be played'); });

    /* ----- time ----- */
    function isLive() { return v.duration === Infinity || (hls && hls.levels && hls.levels[Math.max(0, hls.currentLevel)] && hls.levels[Math.max(0, hls.currentLevel)].details && hls.levels[Math.max(0, hls.currentLevel)].details.live); }
    function range() {
      if (isLive()) { var k = v.seekable, a = k.length ? k.start(0) : 0, b = k.length ? k.end(k.length - 1) : v.currentTime; if (hls && hls.liveSyncPosition) b = Math.max(a, hls.liveSyncPosition); return { a: a, b: Math.max(b, a + 0.01), live: true }; }
      return { a: 0, b: v.duration > 0 && isFinite(v.duration) ? v.duration : 0.01, live: false };
    }
    function paint() {
      var r = range(), cur = seeking ? seekT : v.currentTime, end = cur, i;
      for (i = 0; i < v.buffered.length; i++) if (cur >= v.buffered.start(i) - 0.2 && cur <= v.buffered.end(i) + 0.2) end = v.buffered.end(i);
      prog.style.width = clamp((cur - r.a) / (r.b - r.a), 0, 1) * 100 + '%'; buf.style.width = clamp((end - r.a) / (r.b - r.a), 0, 1) * 100 + '%';
      if (r.live) { var behind = Math.max(0, r.b - cur), edge = behind < 14; live.hidden = false; live.className = 'a8p-live' + (edge ? ' on' : ''); t.textContent = edge ? '' : '-' + time(behind); root.classList.toggle('nodvr', r.b - r.a < 20); }
      else { live.hidden = true; root.classList.remove('nodvr'); t.textContent = time(cur) + ' / ' + time(r.b > 0.02 ? r.b : NaN); }
    }
    function at(e) { var b = seek.getBoundingClientRect(), r = range(), f = clamp((e.clientX - b.left) / b.width, 0, 1); tip.style.left = f * 100 + '%'; var tt = r.a + f * (r.b - r.a); tip.textContent = r.live ? '-' + time(r.b - tt) : time(tt); return tt; }
    function go(x) { var r = range(); v.currentTime = clamp(x, r.a, r.b - (r.live ? 0 : 0.05)); paint(); }
    seek.addEventListener('pointerdown', function (e) { seeking = true; seek.classList.add('drag'); seek.setPointerCapture(e.pointerId); seekT = at(e); paint(); });
    seek.addEventListener('pointermove', function (e) { var x = at(e); if (seeking) { seekT = x; paint(); } });
    function done(e) { if (!seeking) return; seeking = false; seek.classList.remove('drag'); go(seekT); try { seek.releasePointerCapture(e.pointerId); } catch (x) {} }
    seek.addEventListener('pointerup', done); seek.addEventListener('pointercancel', done);
    live.onclick = function (e) { e.stopPropagation(); var r = range(); v.currentTime = r.b; v.play().catch(function () {}); };

    /* ----- actions ----- */
    function toggle() { if (failed) return; if (v.ended) v.currentTime = 0; if (v.paused) v.play().catch(function () {}); else v.pause(); }
    function fullscreen() {
      var doc = document, cur = doc.fullscreenElement || doc.webkitFullscreenElement;
      if (cur) (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
      else if (root.requestFullscreen) root.requestFullscreen().catch(function () {});
      else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    }
    function caps() { var out = [], tt = v.textTracks, i; for (i = 0; i < tt.length; i++) if (tt[i].kind === 'subtitles' || tt[i].kind === 'captions') out.push({ i: i, label: tt[i].label || tt[i].language || 'Track ' + (out.length + 1), on: tt[i].mode === 'showing' }); return out; }
    function setCap(i) {
      var tt = v.textTracks, k, sel = i >= 0 ? tt[i] : null;
      if (hls) { var j = -1; if (sel) hls.subtitleTracks.forEach(function (s, n) { if (j < 0 && s.name === sel.label) j = n; }); hls.subtitleDisplay = true; if (hls.subtitleTrack !== j) hls.subtitleTrack = j; }
      for (k = 0; k < tt.length; k++) if (tt[k].kind === 'subtitles' || tt[k].kind === 'captions') tt[k].mode = k === i ? 'showing' : 'disabled';
      syncCC();
    }
    function toggleCC() { var c = caps(), on = c.filter(function (x) { return x.on; })[0]; if (!c.length) return; setCap(on ? -1 : c[0].i); }
    /* cues are drawn here rather than by the browser, so they stay clear of the control bar */
    function drawCues() {
      var top = [], bot = [], ac = capTrack && capTrack.mode === 'showing' ? capTrack.activeCues : null, i, c;
      for (i = 0; ac && i < ac.length; i++) { c = ac[i]; if (String(c.text || '').trim()) (typeof c.line === 'number' && (c.snapToLines === false ? c.line < 40 : c.line >= 0 && c.line <= 5) ? top : bot).push(c); }
      [[capTop, top], [capBot, bot]].forEach(function (p) {
        p[1].sort(function (a, b) { return (typeof a.line === 'number' && typeof b.line === 'number' ? a.line - b.line : 0) || a.startTime - b.startTime; });
        p[0].textContent = '';
        p[1].forEach(function (c) {
          var d = el('div', 'a8p-cue'), s = el('span'), f = null;
          try { f = c.getCueAsHTML ? c.getCueAsHTML() : null; } catch (e) {}
          if (f) { [].forEach.call(f.querySelectorAll('[class]'), function (n) { n.removeAttribute('class'); }); s.appendChild(f); } else s.textContent = String(c.text || '').replace(/<[^>]*>/g, '');
          d.appendChild(s); p[0].appendChild(d);
        });
      });
    }
    function syncCC() {
      var c = caps(), on = c.filter(function (x) { return x.on; })[0], t = on ? v.textTracks[on.i] : null;
      bCC.hidden = !c.length; bCC.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (t !== capTrack) { if (capTrack) capTrack.removeEventListener('cuechange', drawCues); capTrack = t; if (t) t.addEventListener('cuechange', drawCues); }
      drawCues();
    }
    var ccT; if (v.textTracks.addEventListener) ['addtrack', 'removetrack', 'change'].forEach(function (n) { v.textTracks.addEventListener(n, function () { clearTimeout(ccT); ccT = setTimeout(syncCC, 120); }); });

    /* ----- settings menu ----- */
    function item(label, value, fn, sel) { var b = el('button', 'a8p-mi'); b.type = 'button'; b.innerHTML = (sel != null ? '<b>' + (sel ? '✓' : '') + '</b>' : '') + '<span></span>' + (value ? '<em></em>' : ''); b.querySelector('span').textContent = label; if (value) b.querySelector('em').textContent = value; b.onclick = function (e) { e.stopPropagation(); fn(); }; menuBox.appendChild(b); }
    function menu(p) {
      panel = p; menuBox.hidden = !p; menuBox.textContent = ''; if (!p) return;
      var lv = hls ? hls.levels : [], auto = hls ? hls.autoLevelEnabled : true, c = caps(), au = hls ? hls.audioTracks : [];
      if (p === 'main') {
        if (lv.length > 1) item('Quality', auto ? 'Auto' : (lv[hls.currentLevel] || {}).height + 'p', function () { menu('q'); });
        item('Speed', v.playbackRate === 1 ? 'Normal' : v.playbackRate + '×', function () { menu('s'); });
        if (au.length > 1) item('Audio', (au[hls.audioTrack] || {}).name || '', function () { menu('a'); });
        if (c.length) item('Subtitles', (c.filter(function (x) { return x.on; })[0] || { label: 'Off' }).label, function () { menu('c'); });
      } else if (p === 'q') {
        item('Auto', '', function () { hls.currentLevel = -1; menu(null); }, auto);
        lv.map(function (l, i) { return { l: l, i: i }; }).sort(function (a, b) { return b.l.bitrate - a.l.bitrate; }).forEach(function (o) { item((o.l.height || '?') + 'p', Math.round(o.l.bitrate / 1000) + ' kbps', function () { hls.currentLevel = o.i; menu(null); }, !auto && hls.currentLevel === o.i); });
      } else if (p === 's') {
        [0.5, 0.75, 1, 1.25, 1.5, 2].forEach(function (r) { item(r === 1 ? 'Normal' : r + '×', '', function () { v.playbackRate = r; menu(null); }, v.playbackRate === r); });
      } else if (p === 'a') {
        au.forEach(function (a, i) { item(a.name || a.lang || 'Track ' + (i + 1), '', function () { hls.audioTrack = i; menu(null); }, hls.audioTrack === i); });
      } else if (p === 'c') {
        item('Off', '', function () { setCap(-1); menu(null); }, !c.some(function (x) { return x.on; }));
        c.forEach(function (x) { item(x.label, '', function () { setCap(x.i); menu(null); }, x.on); });
      }
    }
    document.addEventListener('pointerdown', function (e) { if (panel && !menuBox.contains(e.target) && !bGear.contains(e.target)) menu(null); });

    /* ----- visibility, pointer, keyboard ----- */
    function wake() { root.classList.remove('idle'); clearTimeout(timer); timer = setTimeout(function () { if (!v.paused && !panel && !seeking) root.classList.add('idle'); }, 2800); }
    ['pointermove', 'pointerdown', 'keydown', 'focusin'].forEach(function (n) { root.addEventListener(n, wake); });
    root.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !v.paused && !panel) root.classList.add('idle'); });
    var touch = false; root.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; }, true);
    root.addEventListener('click', function () { if (panel) return menu(null); if (!touch) toggle(); });
    root.addEventListener('dblclick', function () { if (!touch) fullscreen(); });
    root.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target === vol) return;
      var k = e.key, ok = true;
      if (k === ' ' || k === 'k') { if (e.target.tagName === 'BUTTON' && k === ' ') return; toggle(); }
      else if (k === 'ArrowLeft') go(v.currentTime - 5); else if (k === 'ArrowRight') go(v.currentTime + 5);
      else if (k === 'ArrowUp') { v.muted = false; v.volume = clamp(v.volume + 0.1, 0, 1); } else if (k === 'ArrowDown') v.volume = clamp(v.volume - 0.1, 0, 1);
      else if (k === 'm') v.muted = !v.muted; else if (k === 'f') fullscreen(); else if (k === 'c') toggleCC();
      else if (k === 'Escape' && panel) menu(null); else ok = false;
      if (ok) e.preventDefault();
    });

    /* ----- state ----- */
    function sync() {
      var playing = !v.paused && !v.ended, icon = v.ended ? P.replay : playing ? P.pause : P.play;
      bPlay.innerHTML = svg(icon); bPlay.setAttribute('aria-label', playing ? 'Pause' : 'Play'); big.innerHTML = svg(v.ended ? P.replay : P.play, 30);
      if (!failed) root.dataset.s = v.ended ? 'ended' : playing ? 'playing' : v.readyState < 2 && !v.currentTime ? (d.autoplay != null ? 'loading' : 'ready') : 'paused';
      wake();
    }
    function syncVol() { var off = v.muted || !v.volume; bMute.innerHTML = svg(off ? P.mute : P.vol); bMute.setAttribute('aria-label', off ? 'Unmute' : 'Mute'); vol.value = off ? 0 : v.volume; vol.style.setProperty('--f', (off ? 0 : v.volume) * 100 + '%'); }
    vol.oninput = function () { v.volume = +vol.value; v.muted = +vol.value === 0; }; vol.onclick = function (e) { e.stopPropagation(); };
    ['play', 'pause', 'ended', 'playing', 'canplay'].forEach(function (n) { v.addEventListener(n, sync); });
    ['timeupdate', 'progress', 'durationchange', 'seeked', 'loadedmetadata'].forEach(function (n) { v.addEventListener(n, paint); });
    v.addEventListener('volumechange', syncVol);
    v.addEventListener('waiting', function () { root.classList.add('wait'); });
    ['playing', 'canplay', 'seeked', 'pause'].forEach(function (n) { v.addEventListener(n, function () { root.classList.remove('wait'); }); });
    v.addEventListener('loadedmetadata', syncCC);
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { document.addEventListener(n, function () { var on = (document.fullscreenElement || document.webkitFullscreenElement) === root; bFs.innerHTML = svg(on ? P.fsx : P.fs); }); });

    load(); sync(); syncVol(); paint();
    return { video: v, play: function () { return v.play(); }, pause: function () { v.pause(); }, destroy: function () { if (hls) hls.destroy(); root.textContent = ''; delete d.ready; } };
  }

  A8Player.init = function (scope) { var list = (scope || document).querySelectorAll('.a8p[data-src]'); for (var i = 0; i < list.length; i++) A8Player(list[i]); };
  window.A8Player = A8Player;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { A8Player.init(); }); else A8Player.init();
})();
