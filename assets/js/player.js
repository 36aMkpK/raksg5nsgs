/**
 * Hayerov TV — Վիդեո նվագարկիչ (HLS.js + Native HTML5 + 3 ավտոմատ ստուգում -> «Ալիքը ժամանակավորապես ակտիվ չէ»)
 */
(function () {
  const HLS_CDN = "https://cdn.jsdelivr.net/npm/hls.js@1.5.15/dist/hls.min.js";
  const MAX_RETRIES = 3;

  class HayerovPlayer {
    constructor(mountEl) {
      this.mount = mountEl;
      this.hls = null;
      this.video = null;
      this.streamUrl = "";
      this.retryTimer = null;
      this.waitingTimer = null;
      this.idleTimer = null;
      this.retryCount = 0;
      this.userPaused = false;
      this.destroyed = false;
      this.renderShell();
      this.bindEvents();
    }

    renderShell() {
      this.mount.innerHTML = `
        <div class="hp-wrap" id="hpWrap">
          <div id="jwContainer" style="width:100%;height:100%;display:none;"></div>
          <video class="hp-video" id="hpVideo" playsinline autoplay preload="auto"></video>
          <div class="hp-overlay active" id="hpOverlay">
            <div class="hp-spinner" id="hpSpinner"></div>
            <div class="hp-status" id="hpStatus">Միանում է հեռարձակմանը...</div>
            <button class="hp-retry-btn" id="hpRetryBtn" type="button" hidden>Կրկին փորձել</button>
          </div>
          <div class="hp-controls-wrap" id="hpControlsWrap">
            <div class="hp-controls" id="hpControls">
              <button class="hp-btn" id="hpPlayBtn" type="button" aria-label="Նվագարկել կամ դադարեցնել"></button>
              <div class="hp-live-badge"><span class="hp-live-dot"></span>LIVE</div>
              <div class="hp-spacer"></div>
              <div class="hp-vol-group">
                <button class="hp-btn" id="hpMuteBtn" type="button" aria-label="Ձայնը անջատել կամ միացնել"></button>
                <input class="hp-volume" id="hpVolume" type="range" min="0" max="1" step="0.05" value="1" aria-label="Ձայնի մակարդակ">
              </div>
              <span class="hp-hd-tag">HD</span>
              <button class="hp-btn" id="hpFsBtn" type="button" aria-label="Ամբողջ էկրանով"></button>
            </div>
          </div>
        </div>
      `;

      this.wrap = this.mount.querySelector("#hpWrap");
      this.jwContainer = this.mount.querySelector("#jwContainer");
      this.video = this.mount.querySelector("#hpVideo");
      this.overlay = this.mount.querySelector("#hpOverlay");
      this.spinner = this.mount.querySelector("#hpSpinner");
      this.statusEl = this.mount.querySelector("#hpStatus");
      this.retryBtn = this.mount.querySelector("#hpRetryBtn");
      this.playBtn = this.mount.querySelector("#hpPlayBtn");
      this.muteBtn = this.mount.querySelector("#hpMuteBtn");
      this.volumeEl = this.mount.querySelector("#hpVolume");
      this.fsBtn = this.mount.querySelector("#hpFsBtn");
      this.controlsWrap = this.mount.querySelector("#hpControlsWrap");

      this.updatePlayIcon();
      this.updateMuteIcon();
      this.updateFsIcon();
    }

    bindEvents() {
      this.playBtn.addEventListener("click", () => this.togglePlay());
      this.video.addEventListener("click", () => this.togglePlay());
      this.video.addEventListener("dblclick", () => this.toggleFullscreen());
      this.muteBtn.addEventListener("click", () => this.toggleMute());
      this.volumeEl.addEventListener("input", () => {
        this.video.volume = parseFloat(this.volumeEl.value);
        this.video.muted = this.video.volume === 0;
        this.updateMuteIcon();
      });
      this.fsBtn.addEventListener("click", () => this.toggleFullscreen());
      this.retryBtn.addEventListener("click", () => {
        this.retryCount = 0;
        this.userPaused = false;
        if (this.streamUrl) this.loadStream(this.streamUrl);
      });

      document.addEventListener("fullscreenchange", () => this.updateFsIcon());
      document.addEventListener("webkitfullscreenchange", () => this.updateFsIcon());

      const wakeControls = () => {
        this.wrap.classList.remove("hp-idle");
        clearTimeout(this.idleTimer);
        if (!this.video.paused) {
          this.idleTimer = setTimeout(() => this.wrap.classList.add("hp-idle"), 3000);
        }
      };
      this.wrap.addEventListener("mousemove", wakeControls);
      this.wrap.addEventListener("touchstart", wakeControls, { passive: true });

      this.video.addEventListener("play", () => { this.updatePlayIcon(); wakeControls(); });
      this.video.addEventListener("pause", () => { this.updatePlayIcon(); this.wrap.classList.remove("hp-idle"); });
      this.video.addEventListener("canplay", () => {
        clearTimeout(this.waitingTimer);
        if (!this.userPaused) this.hideOverlay();
      });
      this.video.addEventListener("playing", () => {
        clearTimeout(this.waitingTimer);
        clearTimeout(this.retryTimer);
        this.retryCount = 0;
        this.hideOverlay();
      });
      this.video.addEventListener("waiting", () => {
        clearTimeout(this.waitingTimer);
        if (!this.userPaused && !this.video.paused) {
          this.waitingTimer = setTimeout(() => {
            if (!this.userPaused && !this.video.paused && this.video.readyState < 3) {
              this.showOverlay("Հոսքը բեռնվում է...", true, false);
            }
          }, 1400);
        }
      });
      this.video.addEventListener("error", () => {
        if (!this.hls && !this.userPaused) {
          this.handleChannelFailure();
        }
      });
    }

    updatePlayIcon() {
      this.playBtn.innerHTML = this.video.paused
        ? `<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>`
        : `<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;
    }

    updateMuteIcon() {
      const muted = this.video.muted || this.video.volume === 0;
      this.muteBtn.innerHTML = muted
        ? `<svg viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z"/></svg>`
        : `<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>`;
    }

    updateFsIcon() {
      const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      this.fsBtn.innerHTML = isFs
        ? `<svg viewBox="0 0 24 24"><path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>`
        : `<svg viewBox="0 0 24 24"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>`;
    }

    togglePlay() {
      if (!this.streamUrl) return;
      if (this.video.paused) {
        this.userPaused = false;
        this.video.play().catch(() => {});
      } else {
        this.userPaused = true;
        clearTimeout(this.retryTimer);
        clearTimeout(this.waitingTimer);
        this.hideOverlay();
        this.video.pause();
      }
    }

    toggleMute() {
      this.video.muted = !this.video.muted;
      this.volumeEl.value = this.video.muted ? "0" : String(this.video.volume || 1);
      this.updateMuteIcon();
    }

    toggleFullscreen() {
      const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      if (!isFs) {
        if (this.wrap.requestFullscreen) {
          this.wrap.requestFullscreen().catch(() => {
            if (this.video.webkitEnterFullscreen) this.video.webkitEnterFullscreen();
          });
        } else if (this.wrap.webkitRequestFullscreen) {
          this.wrap.webkitRequestFullscreen();
        } else if (this.video.webkitEnterFullscreen) {
          this.video.webkitEnterFullscreen();
        }
      } else {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    }

    showOverlay(message, showSpinner = true, showRetry = false) {
      this.overlay.classList.add("active");
      this.statusEl.textContent = message;
      this.spinner.style.display = showSpinner ? "block" : "none";
      this.retryBtn.hidden = !showRetry;
    }

    hideOverlay() { this.overlay.classList.remove("active"); }

    handleError(message) {
      this.showOverlay(message, false, false);
    }

    handleChannelFailure() {
      if (this.destroyed || this.userPaused || !this.streamUrl) return;
      clearTimeout(this.retryTimer);
      if (this.retryCount < MAX_RETRIES) {
        this.retryCount++;
        this.showOverlay(`Ստուգվում է ալիքի հասանելիությունը (${this.retryCount}/${MAX_RETRIES})...`, true, false);
        this.retryTimer = setTimeout(() => {
          if (!this.destroyed && !this.userPaused && this.streamUrl) {
            this.loadStream(this.streamUrl);
          }
        }, 1600);
      } else {
        if (this.hls) { this.hls.destroy(); this.hls = null; }
        this.showOverlay("Ալիքը ժամանակավորապես ակտիվ չէ", false, true);
      }
    }

    loadFromBase64(streamB64) {
      let decoded = window.HayerovCodec ? window.HayerovCodec.decode(streamB64) : "";
      if (decoded && !decoded.startsWith("http") && window.HayerovCodec) {
        const secondPass = window.HayerovCodec.decode(decoded);
        if (secondPass.startsWith("http")) decoded = secondPass;
      }
      if (!decoded) {
        this.handleError("Ալիքը ժամանակավորապես ակտիվ չէ");
        return;
      }
      this.loadStream(decoded);
    }

    loadStream(url) {
      this.streamUrl = url;
      clearTimeout(this.retryTimer);
      clearTimeout(this.waitingTimer);

      if (typeof window.jwplayer === "function") {
        this.video.style.display = "none";
        this.controlsWrap.style.display = "none";
        this.overlay.style.display = "none";
        this.jwContainer.style.display = "block";
        window.jwplayer("jwContainer").setup({
          file: url,
          width: "100%",
          height: "100%",
          autostart: true,
          mute: false,
          skin: { name: "seven" }
        });
        return;
      }

      if (!this.userPaused && this.retryCount === 0) {
        this.showOverlay("Միանում է հեռարձակմանը...", true, false);
      }
      if (this.hls) { this.hls.destroy(); this.hls = null; }

      const isHls = url.includes(".m3u8");
      if (!isHls || this.video.canPlayType("application/vnd.apple.mpegurl")) {
        this.video.src = url;
        if (!this.userPaused) {
          this.video.play().catch(() => {});
        }
        return;
      }

      this.ensureHlsLib()
        .then(() => {
          if (!window.Hls || !window.Hls.isSupported()) {
            this.handleError("Ձեր բրաուզերը չի աջակցում HLS հեռարձակման ձևաչափը։");
            return;
          }
          this.hls = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true,
            manifestLoadingMaxRetry: 2,
            manifestLoadingRetryDelay: 1000,
            levelLoadingMaxRetry: 2,
            fragLoadingMaxRetry: 2
          });
          this.hls.loadSource(url);
          this.hls.attachMedia(this.video);
          this.hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
            this.retryCount = 0;
            this.hideOverlay();
            if (!this.userPaused) {
              this.video.play().catch(() => {});
            }
          });
          this.hls.on(window.Hls.Events.ERROR, (_evt, data) => {
            if (data.fatal && !this.userPaused) {
              if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
                this.hls.recoverMediaError();
              } else {
                this.handleChannelFailure();
              }
            }
          });
        })
        .catch(() => this.handleChannelFailure());
    }

    ensureHlsLib() {
      if (window.Hls) return Promise.resolve();
      return new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = HLS_CDN;
        s.async = true;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    }
  }

  window.HayerovPlayer = HayerovPlayer;
})();
