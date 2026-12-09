(function () {
  "use strict";

  if (!document.body || document.getElementById("winterSnowLayer")) return;
  const month = new Date().getMonth(); if (month === 11 || month === 0 || month === 1) document.body.classList.add("winter-season");
  const reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.id = "winterSnowLayer";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;";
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

  function makeFlake(randomY) {
    const radius = 0.8 + Math.random() * 2.4;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -radius - Math.random() * 40,
      radius,
      speed: 0.42 + Math.random() * 1.25,
      drift: (Math.random() - 0.5) * 0.65,
      wind: 0.6 + Math.random() * 1.25,
      phase: Math.random() * Math.PI * 2,
      sway: 0.45 + Math.random() * 1.8,
      alpha: 0.28 + Math.random() * 0.58,
      shape: Math.random() > 0.64 ? "crystal" : (Math.random() > 0.52 ? "soft" : "flake")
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

    const count = Math.min(175, Math.max(38, Math.round((width * height) / 16500)));
    flakes = Array.from({ length: count }, () => makeFlake(true));
  }

  function drawCrystal(flake, time, wind) {
    const size = flake.radius * 2.05;
    const sway = Math.sin(time * 0.0007 + flake.phase) * 0.28;
    ctx.save();
    ctx.translate(flake.x, flake.y);
    ctx.rotate(flake.phase + sway + wind * 0.07);
    ctx.strokeStyle = "rgba(246, 251, 255, " + flake.alpha + ")";
    ctx.lineWidth = Math.max(0.55, flake.radius * 0.27);
    ctx.lineCap = "round";
    ctx.beginPath();

    for (let arm = 0; arm < 6; arm++) {
      const angle = (Math.PI * 2 * arm) / 6;
      const x = Math.cos(angle);
      const y = Math.sin(angle);
      ctx.moveTo(0, 0);
      ctx.lineTo(x * size, y * size);

      const branchStart = size * 0.48;
      const branchLength = size * 0.28;
      for (const side of [-1, 1]) {
        const bx = x * branchStart;
        const by = y * branchStart;
        const branchAngle = angle + side * 0.78;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(branchAngle) * branchLength, by + Math.sin(branchAngle) * branchLength);
      }
    }

    ctx.stroke();
    ctx.restore();
  }

  function drawFlake(flake, time, wind) {
    if (flake.shape === "crystal") {
      drawCrystal(flake, time, wind);
      return;
    }

    const pulse = 0.88 + Math.sin(time * 0.0014 + flake.phase) * 0.12;
    const r = flake.radius * pulse;

    if (flake.shape === "soft") {
      ctx.beginPath();
      ctx.fillStyle = "rgba(248, 252, 255, " + (flake.alpha * 0.68) + ")";
      ctx.shadowColor = "rgba(235, 246, 255, 0.7)";
      ctx.shadowBlur = 7;
      ctx.arc(flake.x, flake.y, r * 1.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      return;
    }

    // Small stylized six-point flakes, not emoji characters.
    ctx.save();
    ctx.translate(flake.x, flake.y);
    ctx.rotate(flake.phase + Math.sin(time * 0.0008) * 0.2);
    ctx.strokeStyle = "rgba(247, 251, 255, " + flake.alpha + ")";
    ctx.lineWidth = Math.max(0.55, r * 0.34);
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let arm = 0; arm < 6; arm++) {
      const angle = (Math.PI * 2 * arm) / 6;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * r * 1.5, Math.sin(angle) * r * 1.5);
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

    // Gentle wind changes direction; snow travels in irregular diagonal paths.
    const wind = Math.sin(time * 0.00022) * 1.1 + Math.sin(time * 0.00057) * 0.44;

    flakes.forEach((flake) => {
      flake.phase += 0.003;
      flake.x += flake.drift + wind * flake.wind * 0.25 +
        Math.sin(time * 0.0009 + flake.phase) * flake.sway * 0.14;
      flake.y += flake.speed;

      if (flake.y > height + 12) Object.assign(flake, makeFlake(false));
      if (flake.x > width + 12) flake.x = -10;
      if (flake.x < -12) flake.x = width + 10;

      drawFlake(flake, time, wind);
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

  window.setInterval(syncSeason, 60000);
})();
