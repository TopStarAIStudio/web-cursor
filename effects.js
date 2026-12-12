// Canvas particle engine for click effects and the sparkle trail.
// createWebCursorFX(container, { fixed, id }) -> { burst, trail, destroy, canvas }

var createWebCursorFX = function (container, opts) {
  opts = opts || {};
  const fixed = !!opts.fixed;
  const TAU = Math.PI * 2;
  const MAX = 450;

  const canvas = document.createElement("canvas");
  if (opts.id) canvas.id = opts.id;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = [
    "position:" + (fixed ? "fixed" : "absolute"),
    "left:0", "top:0", "right:auto", "bottom:auto",
    "width:" + (fixed ? "100vw" : "100%"),
    "height:" + (fixed ? "100vh" : "100%"),
    "pointer-events:none", "z-index:2147483647", "margin:0", "padding:0", "border:0",
    "background:transparent", "display:block", "visibility:visible", "opacity:1",
    "transform:none", "filter:none", "max-width:none", "max-height:none",
  ].map((s) => s + " !important").join(";");
  container.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = fixed ? window.innerWidth : container.clientWidth;
    h = fixed ? window.innerHeight : container.clientHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  // ---------- helpers ----------
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
  const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

  function star4(r) {
    const k = r * 0.18;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(k, -k, r, 0);
    ctx.quadraticCurveTo(k, k, 0, r);
    ctx.quadraticCurveTo(-k, k, -r, 0);
    ctx.quadraticCurveTo(-k, -k, 0, -r);
    ctx.closePath();
  }

  function heartPath(s) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(-s * 0.95, -s * 0.2, -s * 0.5, -s * 1.0, 0, -s * 0.45);
    ctx.bezierCurveTo(s * 0.5, -s * 1.0, s * 0.95, -s * 0.2, 0, s * 0.4);
    ctx.closePath();
  }

  function petalPath(L) {
    ctx.beginPath();
    ctx.moveTo(0, L * 0.5);
    ctx.bezierCurveTo(L * 0.5, L * 0.2, L * 0.42, -L * 0.42, L * 0.13, -L * 0.5);
    ctx.lineTo(0, -L * 0.36);
    ctx.lineTo(-L * 0.13, -L * 0.5);
    ctx.bezierCurveTo(-L * 0.42, -L * 0.42, -L * 0.5, L * 0.2, 0, L * 0.5);
    ctx.closePath();
  }

  // ---------- particles ----------
  let parts = [];
  let raf = 0, last = 0;

  function add(p) {
    p.age = 0;
    p.vx = p.vx || 0; p.vy = p.vy || 0;
    p.g = p.g || 0; p.drag = p.drag == null ? 1 : p.drag;
    p.rot = p.rot || 0; p.vr = p.vr || 0;
    p.ph = Math.random() * TAU;
    parts.push(p);
    if (parts.length > MAX) parts.shift();
  }

  const draw = {
    star(p, t) {
      const pop = t < 0.15 ? easeOutBack(t / 0.15) : 1 - Math.pow((t - 0.15) / 0.85, 2);
      const tw = 0.78 + 0.22 * Math.sin(p.age * 30 + p.ph);
      const r = p.size * Math.max(0, pop) * tw;
      if (r < 0.3) return;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = 1 - t * t * 0.4;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = r * 1.8;
      star4(r);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.shadowBlur = 0;
      star4(r * 0.42);
      ctx.fillStyle = "#fff";
      ctx.fill();
    },
    dot(p, t) {
      const r = p.size * (1 - t);
      if (r < 0.2) return;
      ctx.globalAlpha = 1 - t;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, TAU);
      ctx.fillStyle = p.color;
      ctx.fill();
    },
    ring(p, t) {
      const r = p.r0 + (p.r1 - p.r0) * easeOutCubic(t);
      ctx.globalAlpha = Math.pow(1 - t, 1.4);
      ctx.lineWidth = p.lw * (1 - t) + 0.4;
      ctx.strokeStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, TAU);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.lineWidth = Math.max(0.3, p.lw * 0.35 * (1 - t));
      ctx.strokeStyle = "#fff";
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, TAU);
      ctx.stroke();
    },
    lines(p, t) {
      const e = easeOutCubic(t);
      const inner = p.r0 + (p.r1 - p.r0) * e;
      const len = p.len * (1 - t);
      if (len < 0.5) return;
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.2 * (1 - t) + 0.4;
      ctx.lineCap = "round";
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let i = 0; i < p.n; i++) {
        const a = p.rot + (i / p.n) * TAU;
        const c = Math.cos(a), s = Math.sin(a);
        ctx.moveTo(p.x + c * inner, p.y + s * inner);
        ctx.lineTo(p.x + c * (inner + len), p.y + s * (inner + len));
      }
      ctx.stroke();
    },
    flash(p, t) {
      const r = p.size * (0.5 + 0.7 * easeOutCubic(t));
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(0.35, p.color);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.globalAlpha = Math.pow(1 - t, 2) * 0.85;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, TAU);
      ctx.fill();
    },
    petal(p, t) {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(Math.cos(p.flipX), Math.max(0.15, Math.abs(Math.cos(p.flip))));
      ctx.globalAlpha = t > 0.7 ? (1 - t) / 0.3 : Math.min(1, t * 12);
      const L = p.size;
      const g = ctx.createLinearGradient(0, -L / 2, 0, L / 2);
      g.addColorStop(0, "#ffe4ef");
      g.addColorStop(0.55, p.color);
      g.addColorStop(1, p.color);
      petalPath(L);
      ctx.fillStyle = g;
      ctx.shadowColor = "rgba(236,72,153,.45)";
      ctx.shadowBlur = 6;
      ctx.fill();
    },
    heart(p, t) {
      const pop = t < 0.18 ? easeOutBack(t / 0.18) : 1;
      const s = p.size * pop * (1 - t * 0.35);
      if (s < 0.3) return;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const c = Math.cos(p.flip);
      ctx.scale(Math.max(0.08, Math.abs(c)), 1);
      ctx.globalAlpha = t > 0.65 ? (1 - t) / 0.35 : 1;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      heartPath(s);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.shadowBlur = 0;
      if (c < 0) { ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fill(); }
      ctx.beginPath();
      ctx.ellipse(-s * 0.32, -s * 0.42, s * 0.18, s * 0.11, -0.6, 0, TAU);
      ctx.fillStyle = "rgba(255,255,255,.8)";
      ctx.fill();
    },
    shard(p, t) {
      const f = 420;
      const sc = f / (f + p.z);
      if (sc <= 0.05) return;
      const s = p.size * sc * (1 - t * 0.55);
      if (s < 0.3) return;
      ctx.translate(p.ox + p.x * sc, p.oy + p.y * sc);
      ctx.rotate(p.rot);
      const c = Math.cos(p.spin);
      ctx.scale(Math.max(0.06, Math.abs(c)), 1);
      ctx.globalAlpha = (1 - t * t) * Math.min(1, sc * 1.1);
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10 * sc;
      // left facet
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.lineTo(-s * 0.6, 0); ctx.lineTo(0, s); ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.shadowBlur = 0;
      // right facet: catches light as it spins
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.6, 0); ctx.lineTo(0, s); ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.6 * Math.max(0, c)})`;
      ctx.fill();
    },
  };

  function update(p, dt) {
    const k = Math.pow(p.drag, dt * 60);
    p.vx *= k; p.vy *= k;
    p.vy += p.g * dt;
    if (p.sway) p.vx += Math.sin(p.age * p.swf + p.ph) * p.sway * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    if (p.vz != null) { p.vz *= k; p.z += p.vz * dt; }
    if (p.vs) p.spin += p.vs * dt;
    if (p.vflip) p.flip += p.vflip * dt;
    if (p.vflipX) p.flipX += p.vflipX * dt;
  }

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    ctx.clearRect(0, 0, w, h);
    parts = parts.filter((p) => (p.age += dt) < p.life);
    parts.sort((a, b) => (b.z || 0) - (a.z || 0));
    for (const p of parts) {
      update(p, dt);
      ctx.save();
      draw[p.type](p, p.age / p.life);
      ctx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(loop);
    else { raf = 0; ctx.clearRect(0, 0, w, h); }
  }

  function kick() {
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }

  // ---------- effects ----------
  function stars(x, y, pal, n, spMin, spMax, sMin, sMax) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + R(-0.3, 0.3);
      const sp = R(spMin, spMax);
      add({ type: "star", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.9, g: 90,
        size: R(sMin, sMax), life: R(0.55, 0.95), color: pick(pal), vr: R(-6, 6) });
    }
  }

  function dots(x, y, pal, n) {
    for (let i = 0; i < n; i++) {
      const a = R(0, TAU), sp = R(60, 320);
      add({ type: "dot", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.91, g: 120,
        size: R(1.2, 2.6), life: R(0.4, 0.85), color: pick(pal) });
    }
  }

  const EFFECTS = {
    sparkle(x, y, pal) {
      add({ type: "flash", x, y, size: 28, life: 0.22, color: pal[0] });
      add({ type: "ring", x, y, r0: 3, r1: 40, lw: 2.6, life: 0.5, color: pal[0] });
      add({ type: "lines", x, y, r0: 10, r1: 34, len: 12, n: 10, life: 0.42, color: pal[1], rot: R(0, TAU) });
      add({ type: "star", x, y, size: 18, life: 0.5, color: pal[1], vr: R(-2, 2) });
      stars(x, y, pal, 9, 150, 300, 6, 11);
      dots(x, y, pal, 12);
    },
    burst3d(x, y, pal) {
      add({ type: "flash", x, y, size: 46, life: 0.28, color: pal[0] });
      add({ type: "ring", x, y, r0: 4, r1: 56, lw: 3.2, life: 0.6, color: pal[1] });
      add({ type: "ring", x, y, r0: 2, r1: 30, lw: 2, life: 0.45, color: pal[0] });
      for (let i = 0; i < 26; i++) {
        const th = R(0, TAU), ph = Math.acos(R(-1, 1)), sp = R(200, 420);
        add({ type: "shard", x: 0, y: 0, z: 0, ox: x, oy: y,
          vx: Math.sin(ph) * Math.cos(th) * sp, vy: Math.sin(ph) * Math.sin(th) * sp - 80, vz: Math.cos(ph) * sp * 1.6,
          drag: 0.955, g: 520, size: R(5.5, 11), life: R(0.85, 1.3), color: pick(pal),
          rot: R(0, TAU), vr: R(-4, 4), spin: R(0, TAU), vs: R(7, 15) * (Math.random() < 0.5 ? -1 : 1) });
      }
      stars(x, y, pal, 7, 170, 320, 6, 11);
    },
    sakura(x, y, pal) {
      const pinks = ["#ff9cc2", "#ff7eb0", "#f9a8d4", "#ec4899", "#ffb3cf"];
      add({ type: "ring", x, y, r0: 3, r1: 34, lw: 2.2, life: 0.5, color: "#ff8fb8" });
      for (let i = 0; i < 11; i++) {
        add({ type: "petal", x, y, vx: R(-170, 170), vy: R(-280, -70), drag: 0.95, g: 150,
          sway: R(60, 140), swf: R(2.5, 5), size: R(12, 18), life: R(1.4, 2.1), color: pick(pinks),
          rot: R(0, TAU), vr: R(-3, 3), flip: R(0, TAU), vflip: R(3, 7), flipX: R(0, TAU), vflipX: R(1, 3) });
      }
      stars(x, y, ["#ff7eb0", "#f9a8d4", "#fde047"], 6, 100, 220, 5, 8.5);
    },
    hearts(x, y, pal) {
      add({ type: "flash", x, y, size: 26, life: 0.22, color: pal[0] });
      add({ type: "ring", x, y, r0: 3, r1: 36, lw: 2.4, life: 0.5, color: pal[0] });
      for (let i = 0; i < 8; i++) {
        const a = R(-Math.PI * 0.85, -Math.PI * 0.15), sp = R(130, 260);
        add({ type: "heart", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.93, g: 70,
          size: R(11, 17), life: R(1.0, 1.45), color: pick(pal.slice(0, 3)),
          rot: R(-0.4, 0.4), vr: R(-1, 1), flip: R(0, TAU), vflip: R(4, 9) });
      }
      stars(x, y, pal, 6, 130, 250, 5, 9);
    },
  };

  let lastTrail = null;

  return {
    canvas,
    burst(x, y, effect, pal) {
      const fn = EFFECTS[effect];
      if (!fn) return;
      fn(x, y, pal);
      kick();
    },
    trail(x, y, pal) {
      if (lastTrail && Math.hypot(x - lastTrail.x, y - lastTrail.y) < 14) return;
      lastTrail = { x, y };
      if (Math.random() < 0.6) {
        add({ type: "star", x: x + R(-4, 4), y: y + R(-4, 4), vx: R(-25, 25), vy: R(-10, 30), drag: 0.95, g: 40,
          size: R(3.5, 7), life: R(0.5, 0.8), color: pick(pal), vr: R(-4, 4) });
      } else {
        add({ type: "dot", x: x + R(-5, 5), y: y + R(-5, 5), vx: R(-20, 20), vy: R(0, 40), drag: 0.95, g: 40,
          size: R(1, 2), life: R(0.35, 0.6), color: pick(pal) });
      }
      kick();
    },
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      parts = [];
      window.removeEventListener("resize", resize);
      canvas.remove();
    },
  };
};
