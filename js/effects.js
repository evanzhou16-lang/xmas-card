/* =========================================================
   Effects — starfield, canvas snow, confetti/sparkle burst
   ========================================================= */
(function () {
  'use strict';

  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ---------- Stars (box-shadow layers, zero per-frame cost) ---------- */
  function stars(layers) {
    var lastW = 0;
    function draw() {
      var W = window.innerWidth, H = window.innerHeight;
      if (Math.abs(W - lastW) < 40) return;
      lastW = W;
      var densities = [7000, 12000, 20000];
      layers.forEach(function (el, i) {
        var n = Math.round((W * H) / densities[i]);
        var out = [];
        for (var k = 0; k < n; k++) {
          var x = Math.round(Math.random() * W);
          var y = Math.round(Math.pow(Math.random(), 1.35) * H * 0.82);
          var spread = i === 2 ? 1 : (Math.random() < 0.15 ? 0.6 : 0);
          var a = (rand(0.45, 1)).toFixed(2);
          out.push(x + 'px ' + y + 'px 0 ' + spread + 'px rgba(255,247,226,' + a + ')');
        }
        el.style.boxShadow = out.join(',');
      });
    }
    draw();
    window.addEventListener('resize', draw);
  }

  /* ---------- Snow ---------- */
  function Snow(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d');
    var reduced = !!opts.reduced;
    var flakes = [], w = 0, h = 0, dpr = 1, raf = 0, last = 0, lastScroll = window.scrollY;
    var running = false;

    var sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    var s = sprite.getContext('2d');
    var g = s.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    s.fillStyle = g; s.fillRect(0, 0, 32, 32);

    function count() {
      if (reduced) return 18;
      var n = Math.round(window.innerWidth / 390 * 42);
      return Math.max(36, Math.min(110, n));
    }

    function make(f, initial) {
      f.depth = Math.random();
      f.r = 0.8 + f.depth * 2.4;
      f.x = Math.random() * w;
      f.y = initial ? Math.random() * h : -10 - Math.random() * 40;
      f.vy = (0.35 + f.depth * 0.85) * (reduced ? 0.45 : 1);
      f.ph = Math.random() * Math.PI * 2;
      f.sp = 0.008 + Math.random() * 0.014;
      f.amp = 0.2 + Math.random() * 0.45;
      f.a = 0.35 + f.depth * 0.55;
      return f;
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = count();
      while (flakes.length < n) flakes.push(make({}, true));
      flakes.length = n;
    }

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      var dt = last ? Math.min(3, (ts - last) / 16.67) : 1;
      last = ts;
      var sy = window.scrollY, dy = sy - lastScroll;
      lastScroll = sy;
      dy = Math.max(-50, Math.min(50, dy));

      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.ph += f.sp * dt;
        f.y += f.vy * dt - dy * (0.12 + f.depth * 0.3);
        f.x += Math.sin(f.ph) * f.amp * dt + 0.12 * dt;
        if (f.y > h + 12) make(f, false);
        else if (f.y < -50) { f.y = h + 10; }
        if (f.x > w + 10) f.x = -10; else if (f.x < -10) f.x = w + 10;
        var d = f.r * 4;
        ctx.globalAlpha = f.a;
        ctx.drawImage(sprite, f.x - d / 2, f.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    }

    function startLoop() { if (!running) { running = true; last = 0; raf = requestAnimationFrame(frame); } }
    function stopLoop() { running = false; cancelAnimationFrame(raf); }

    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 120); });
    document.addEventListener('visibilitychange', function () { document.hidden ? stopLoop() : startLoop(); });
    resize();
    startLoop();
  }

  /* ---------- Confetti & sparkles ---------- */
  function Confetti(canvas) {
    var ctx = canvas.getContext('2d');
    var parts = [], raf = 0, w = 0, h = 0, dpr = 1, active = false;
    var COLORS = ['#f3dc9f', '#e2b75e', '#fff6dd', '#b3202f', '#d63a48', '#2f6b4f'];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener('resize', resize);
    resize();

    function star(x, y, r) {
      ctx.beginPath();
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4, rr = i % 2 ? r * 0.32 : r;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill();
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      var alive = 0;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (p.life <= 0) continue;
        alive++;
        p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
        p.x += p.vx + Math.sin(p.t * p.wf) * p.wob;
        p.y += p.vy;
        p.t += 1; p.rot += p.vr;
        p.life -= p.decay;
        if (p.y > h + 30) p.life = 0;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.fillStyle = p.c;
        if (p.shape === 'spark') {
          var tw = 0.6 + 0.4 * Math.sin(p.t * 0.3);
          star(p.x, p.y, p.size * tw);
        } else {
          ctx.save();
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.t * p.flip));
          if (p.shape === 'dot') { ctx.beginPath(); ctx.arc(0, 0, p.size * 0.45, 0, 6.283); ctx.fill(); }
          else ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (alive) raf = requestAnimationFrame(frame);
      else { active = false; parts = []; ctx.clearRect(0, 0, w, h); }
    }

    function burst(x, y, n, gentle) {
      for (var i = 0; i < n; i++) {
        var ang = rand(-Math.PI * 0.95, -Math.PI * 0.05);
        var sp = gentle ? rand(1, 4) : rand(4, 11);
        var spark = Math.random() < 0.3;
        parts.push({
          x: x + rand(-20, 20), y: y + rand(-10, 10),
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          g: spark ? 0.04 : (gentle ? 0.05 : 0.14), drag: spark ? 0.96 : 0.985,
          size: spark ? rand(3, 6) : rand(6, 10),
          c: spark ? (Math.random() < 0.6 ? '#fff3cf' : '#f3dc9f') : COLORS[(Math.random() * COLORS.length) | 0],
          shape: spark ? 'spark' : (Math.random() < 0.25 ? 'dot' : 'rect'),
          rot: rand(0, 6.28), vr: rand(-0.15, 0.15), flip: rand(0.05, 0.15),
          wob: rand(0.2, 0.9), wf: rand(0.03, 0.09), t: 0,
          life: 1.4, decay: spark ? rand(0.008, 0.016) : rand(0.004, 0.008)
        });
      }
      if (!active) { active = true; raf = requestAnimationFrame(frame); }
    }

    return { burst: burst };
  }

  window.Effects = { stars: stars, Snow: Snow, Confetti: Confetti };
})();
