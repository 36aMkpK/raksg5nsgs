(function () {
  "use strict";

  if (!document.body || document.getElementById("winterSnowLayer")) return;

  const reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.id = "winterSnowLayer";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;";
  document.body.insertBefore(canvas, document.body.firstChild);

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx || reduceMotion) {
    canvas.style.display = "none";
    return;
  }

  let width = 0;
  let height = 0;
  let ratio = 1;
  let flakes = [];
  let frameId = 0;
  let active = false;
  let lastFrame = 0;

  function nightModeEnabled() {
    let mode = "auto";
    try {
      mode = localStorage.getItem("hayerov_theme_mode") || "auto";
    } catch (_) {}

    if (mode === "light" || document.body.classList.contains("light")) return false;
    if (mode === "dark") return true;

    const config = window.HAYEROV_CONFIG || {};
    const dayStart = Number.isFinite(Number(config.dayStartHour)) ? Number(config.dayStartHour) : 6;
    const nightStart = Number.isFinite(Number(config.nightStartHour)) ? Number(config.nightStartHour) : 18;
    const hour = new Date().getHours();
    return !(hour >= dayStart && hour < nightStart);
  }

  function makeFlake(startAtRandomHeight) {
    const radius = 0.65 + Math.random() * 2.45;
    return {
      x: Math.random() * width,
      y: startAtRandomHeight ? Math.random() * height : -radius - Math.random() * 35,
      radius: radius,
      speed: 0.35 + Math.random() * 1.25,
      drift: (Math.random() - 0.5) * 0.56,
      wind: 0.45 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      sway: 0.45 + Math.random() * 1.7,
      alpha: 0.28 + Math.random() * 0.6,
      crystal: Math.random() > 0.91
    };
  }

  function resize() {
    ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.min(190, Math.max(42, Math.round((width * height) / 14500)));
    flakes = Array.from({ length: count }, () => makeFlake(true));
  }

  function drawCrystal(flake, time, wind) {
    const sway = Math.sin(time * 0.0008 + flake.phase) * 0.45;
    const size = flake.radius * 1.45;
    ctx.save();
    ctx.translate(flake.x, flake.y);
    ctx.rotate(flake.phase + sway + wind * 0.08);
    ctx.strokeStyle = "rgba(244, 250, 255, " + flake.alpha + ")";
    ctx.lineWidth = Math.max(0.55, flake.radius * 0.32);
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let arm = 0; arm < 6; arm++) {
      const angle = (Math.PI * 2 * arm) / 6;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
    }
    ctx.stroke();
    ctx.restore();
  }

  function draw(time) {
    if (!active) return;
    if (time - lastFrame < 28) {
      frameId = requestAnimationFrame(draw);
      return;
    }
    lastFrame = time;
    ctx.clearRect(0, 0, width, height);

    // The slow gust changes direction, so flakes sweep both left and right.
    const wind = Math.sin(time * 0.00024) * 1.05 + Math.sin(time * 0.00061) * 0.42;

    flakes.forEach((flake) => {
      flake.phase += 0.004;
      flake.x += flake.drift + wind * flake.wind * 0.24 +
        Math.sin(time * 0.001 + flake.phase) * flake.sway * 0.12;
      flake.y += flake.speed;

      if (flake.y > height + 8) {
        Object.assign(flake, makeFlake(false));
      }
      if (flake.x > width + 9) flake.x = -8;
      if (flake.x < -9) flake.x = width + 8;

      if (flake.crystal) {
        drawCrystal(flake, time, wind);
      } else {
        ctx.beginPath();
        ctx.fillStyle = "rgba(246, 251, 255, " + flake.alpha + ")";
        ctx.shadowColor = "rgba(230, 243, 255, 0.65)";
        ctx.shadowBlur = flake.radius > 2 ? 5 : 2;
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });

    frameId = requestAnimationFrame(draw);
  }

  function stopSnow() {
    active = false;
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    ctx.clearRect(0, 0, width, height);
    canvas.style.display = "none";
  }

  function startSnow() {
    if (active) return;
    active = true;
    canvas.style.display = "block";
    resize();
    lastFrame = 0;
    frameId = requestAnimationFrame(draw);
  }

  function syncSeason() {
    if (nightModeEnabled()) startSnow();
    else stopSnow();
  }

  resize();
  syncSeason();
  window.addEventListener("resize", resize, { passive: true });
  document.getElementById("themeToggle")?.addEventListener("click", syncSeason);
  new MutationObserver(syncSeason).observe(document.body, {
    attributes: true,
    attributeFilter: ["class"]
  });

  // Re-check automatic day/night mode while the page remains open.
  window.setInterval(syncSeason, 60000);
})();
