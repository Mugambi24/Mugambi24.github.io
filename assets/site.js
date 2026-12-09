// Decorative read pileup: a fixed-seed reference with reads tiled across it and one called variant.
(function () {
  var el = document.getElementById('pile'); if (!el) return;
  var s = 24, rnd = function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  var N = 150, V = 31, B = 'ACGT', ref = '';
  for (var i = 0; i < N; i++) ref += B[Math.floor(rnd() * 4)];
  var alt = B[(B.indexOf(ref[V]) + 2) % 4];
  var cell = function (ch, i, hit) { return i === V && hit ? '<span class="v">' + ch + '</span>' : ch; };
  var row = function (label, cls, fn) {
    var out = '<span class="lab">' + label + '</span>';
    for (var i = 0; i < N; i++) out += fn(i);
    return '<span class="' + cls + '">' + out + '</span>';
  };
  var lines = [row('ref   ', 'ref', function (i) { return cell(ref[i], i, true); })];
  var starts = [[0, 44, 92], [9, 58, 104], [20, 70, 118], [3, 36, 84, 128]];
  starts.forEach(function (st, r) {
    lines.push(row(r === 0 ? 'reads ' : '      ', '', function (i) {
      for (var k = 0; k < st.length; k++) if (i >= st[k] && i < st[k] + 38) return cell(i === V ? alt : ref[i], i, true);
      return ' ';
    }));
  });
  el.innerHTML = lines.join('\n');
})();
(function () {
  // Reach figures: set a number to show the tile, leave null to hide it.
  var REACH = { students: null, teachers: null };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // counters
  document.querySelectorAll('#impact li').forEach(function (li) {
    var b = li.querySelector('b'), key = li.getAttribute('data-reach');
    if (key) { if (REACH[key] == null) return; li.hidden = false; b.setAttribute('data-count', REACH[key]); b.setAttribute('data-plus', '1'); }
    if (b.hasAttribute('data-since')) b.setAttribute('data-count', new Date().getFullYear() - +b.getAttribute('data-since'));
    var end = +b.getAttribute('data-count'), fmt = function (n) { return n.toLocaleString('en-GB') + (b.hasAttribute('data-plus') ? '+' : ''); };
    b.textContent = fmt(end);
    if (reduce || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es, ob) {
      if (!es[0].isIntersecting) return; ob.disconnect();
      if (still) return; var t0 = performance.now(), dur = 1100;
      (function tick(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); b.textContent = fmt(Math.round(end * e)); if (k < 1) requestAnimationFrame(tick); })(t0);
    }, { threshold: 0.6 }).observe(b);
  });

  // marquee: duplicate the list so the loop is seamless
  var belt = document.getElementById('belt');
  if (belt && !reduce) {
    [].slice.call(belt.children).forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); belt.appendChild(c); });
    belt.classList.add('run');
  }


  // theme switch: follows the system until the visitor chooses, then remembers the choice
  var root = document.documentElement, tBtn = document.getElementById('theme-toggle');
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var isDark = function () { var d = root.getAttribute('data-theme'); return d ? d === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches; };
  var label = function () { if (tBtn) tBtn.querySelector('span').textContent = isDark() ? 'Light mode' : 'Dark mode'; };
  var saved = store.get('theme'); if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);
  label();
  if (tBtn) tBtn.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark', apply = function () { root.setAttribute('data-theme', next); label(); };
    store.set('theme', next);
    if (document.startViewTransition && !reduce) document.startViewTransition(apply); else apply();
  });

  // motion switch: pauses the hero scenes, marquee, helix and scroll effects
  var mBtn = document.getElementById('motion-toggle'), still = store.get('motion') === 'off';
  var setMotion = function (off) {
    still = off; if (off) root.setAttribute('data-motion', 'off'); else root.removeAttribute('data-motion');
    if (mBtn) { mBtn.setAttribute('aria-pressed', String(off)); mBtn.querySelector('span').textContent = off ? 'Play motion' : 'Pause motion'; }
  };
  setMotion(still);
  if (mBtn) mBtn.addEventListener('click', function () { setMotion(!still); store.set('motion', still ? 'off' : 'on'); });

  // stop the hero scenes when the hero is out of view, and show the back-to-top button
  var heroEl = document.querySelector('.hero-slider');
  if (heroEl && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { var out = !es[0].isIntersecting; heroEl.classList.toggle('off', out); root.toggleAttribute('data-scrolled', out); }).observe(heroEl);

  // work-with-me band: drifting network that links up near the pointer
  (function () {
    var cv = document.getElementById('net'); if (!cv || !cv.getContext) return;
    var g = cv.getContext('2d'), band = cv.parentNode, w = 0, h = 0, pr = Math.min(2, window.devicePixelRatio || 1), nodes = [], mouse = null, vis = false;
    function fit() {
      w = band.clientWidth; h = band.clientHeight; cv.width = w * pr; cv.height = h * pr; g.setTransform(pr, 0, 0, pr, 0, 0);
      var n = Math.max(24, Math.min(80, Math.round(w * h / 15000)));
      nodes = []; for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: 1.4 + Math.random() * 2.2, gold: i % 4 === 0 });
    }
    function frame(move) {
      g.clearRect(0, 0, w, h);
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        if (move) { a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > w) a.vx *= -1; if (a.y < 0 || a.y > h) a.vy *= -1; }
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < 135) { g.strokeStyle = 'rgba(159,188,255,' + (0.34 * (1 - d / 135)) + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
        }
        if (mouse) {
          var mx = a.x - mouse.x, my = a.y - mouse.y, md = Math.sqrt(mx * mx + my * my);
          if (md < 190) { g.strokeStyle = 'rgba(245,166,35,' + (0.75 * (1 - md / 190)) + ')'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(mouse.x, mouse.y); g.stroke(); }
        }
        g.fillStyle = a.gold ? 'rgba(245,166,35,0.95)' : 'rgba(255,255,255,0.8)';
        g.beginPath(); g.arc(a.x, a.y, a.r, 0, 6.2832); g.fill();
      }
    }
    fit(); frame(false);
    window.addEventListener('resize', function () { fit(); frame(false); });
    band.addEventListener('pointermove', function (e) { var r = band.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; if (reduce || still) frame(false); });
    band.addEventListener('pointerleave', function () { mouse = null; if (reduce || still) frame(false); });
    if (reduce) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(band); else vis = true;
    (function loop() { if (vis && !still) frame(true); requestAnimationFrame(loop); })();
  })();

  // helix: horizontal, runs the full width of its band
  var c = document.getElementById('helix'); if (!c || !c.getContext) return;
  var ctx = c.getContext('2d'), W = 0, H = 92, dpr = Math.min(2, window.devicePixelRatio || 1);
  function size() { W = c.clientWidth || 900; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    var cy = H / 2, A = 30, step = 15, n = Math.floor((W - 12) / step), pts = [];
    for (var i = 0; i <= n; i++) {
      var x = 6 + i * step, ph = i * 0.36 + t, y1 = cy + A * Math.sin(ph), y2 = cy - A * Math.sin(ph), z = Math.cos(ph);
      ctx.lineWidth = 2.5; ctx.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(ph));
      ctx.strokeStyle = i % 5 === 2 ? '#f5a623' : '#8fb4ff'; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, cy); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x, y2); ctx.stroke();
      pts.push([x, y1, z], [x, y2, -z]);
    }
    pts.sort(function (p, q) { return p[2] - q[2]; });
    pts.forEach(function (p) {
      ctx.globalAlpha = 0.45 + 0.55 * (p[2] + 1) / 2; ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(p[0], p[1], 2.2 + 2 * (p[2] + 1) / 2, 0, 6.2832); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
  var t = 0.6, on = true; size(); draw(t);
  window.addEventListener('resize', function () { size(); draw(t); });
  if (reduce) return;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { on = es[0].isIntersecting; }).observe(c);
  (function loop() { if (on && !still) { t += 0.014; draw(t); } requestAnimationFrame(loop); })();
})();
// Background scenes, drawn once: Sanger trace, gel, microarray, karyotype.
(function () {
  var W = 1400, H = 800, s = 7, R = function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  var TEAL = '150,190,255', BLUE = '255,255,255', AMB = '255,179,71', PINK = '255,140,60';
  var get = function (id) { var c = document.getElementById(id); return c && c.getContext ? c.getContext('2d') : null; };
  var g;

  if ((g = get('bg-trace'))) {           // sequencing chromatogram
    var cols = [TEAL, BLUE, AMB, PINK];
    for (var r = 0; r < 5; r++) {
      var base = 150 + r * 150, ch = [0, 1, 2, 3].map(function () { return new Float32Array(W); });
      for (var px = 10; px < W; px += 20 + R() * 6) {
        var c = Math.floor(R() * 4), h = 50 + R() * 60, sd = 6 + R() * 2;
        for (var x = Math.max(0, px - 28 | 0); x < Math.min(W, px + 28); x++) ch[c][x] += h * Math.exp(-Math.pow(x - px, 2) / (2 * sd * sd));
      }
      ch.forEach(function (a, i) {
        g.beginPath(); g.moveTo(0, base); for (var x = 0; x < W; x += 2) g.lineTo(x, base - a[x]); g.lineTo(W, base);
        g.fillStyle = 'rgba(' + cols[i] + ',0.10)'; g.fill();
        g.strokeStyle = 'rgba(' + cols[i] + ',0.95)'; g.lineWidth = 2; g.stroke();
      });
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, base, W, 1);
    }
  }

  if ((g = get('bg-gel'))) {             // electrophoresis gel
    var lanes = 16, lw = W / (lanes + 2);
    for (var l = 0; l < lanes; l++) {
      var x0 = lw * (l + 1) + lw * 0.14, bw = lw * 0.72;
      g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x0, 30, bw, H - 60);
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x0, 34, bw, 12);
      var n = l % 8 === 0 ? 12 : 3 + Math.floor(R() * 6);
      for (var b = 0; b < n; b++) {
        var y = l % 8 === 0 ? 90 + b * 55 : 90 + R() * (H - 190), a = 0.45 + R() * 0.55;
        g.shadowColor = 'rgba(' + AMB + ',0.9)'; g.shadowBlur = 22;
        g.fillStyle = 'rgba(255,222,170,' + a + ')'; g.fillRect(x0 + 3, y, bw - 6, 5 + R() * 6);
      }
      g.shadowBlur = 0;
    }
  }

  if ((g = get('bg-array'))) {           // microarray spots
    var pal = [TEAL, BLUE, AMB, '255,255,255'];
    for (var y = 22; y < H; y += 30) for (var x = 22; x < W; x += 30) {
      var k = R(), col = pal[k < 0.4 ? 0 : k < 0.68 ? 1 : k < 0.86 ? 2 : 3], al = k > 0.86 ? 0.08 : 0.2 + R() * 0.8;
      g.beginPath(); g.arc(x, y, 9, 0, 6.2832); g.fillStyle = 'rgba(' + col + ',' + al + ')'; g.fill();
    }
  }

  if ((g = get('bg-karyo'))) {           // karyotype: 23 chromosome pairs
    var rr = function (x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
    for (var i = 0; i < 23; i++) {
      var row = i < 12 ? 0 : 1, colI = row ? i - 12 : i, cx = 90 + colI * (row ? 116 : 108), by = row ? 730 : 370;
      var len = 290 - i * 9.5 + (i === 22 ? 60 : 0), cen = 0.28 + R() * 0.25;
      for (var pr = 0; pr < 2; pr++) {
        var x = cx + pr * 34, w = 22, top = by - len, L = pr && i === 22 ? len * 0.42 : len, t0 = by - L;
        g.save(); rr(x, t0, w, L * cen, 11); g.clip();
        for (var yy = t0; yy < t0 + L * cen;) { var bh = 5 + R() * 16; g.fillStyle = 'rgba(' + (R() < 0.5 ? BLUE : TEAL) + ',' + (0.2 + R() * 0.75) + ')'; g.fillRect(x, yy, w, bh); yy += bh + 2; }
        g.restore(); g.save(); rr(x, t0 + L * cen + 5, w, L * (1 - cen) - 5, 11); g.clip();
        for (var y2 = t0 + L * cen + 5; y2 < by;) { var bh2 = 5 + R() * 18; g.fillStyle = 'rgba(' + (R() < 0.5 ? BLUE : TEAL) + ',' + (0.2 + R() * 0.75) + ')'; g.fillRect(x, y2, w, bh2); y2 += bh2 + 2; }
        g.restore();
      }
    }
  }
})();
// Multi-page additions
(function () {
  var root = document.documentElement;

  // inner pages have no hero slider: show back-to-top once the banner scrolls away
  var banner = document.querySelector('.page-hero');
  if (banner && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { root.toggleAttribute('data-scrolled', !es[0].isIntersecting); }).observe(banner);

  // on narrow screens the menu scrolls sideways: bring this page's link into view
  var cur = document.querySelector('.top nav a[aria-current="page"]'), nav = cur && cur.parentNode;
  if (nav && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;

  // contact form: builds an email in the visitor's own mail app (the site has no server)
  var f = document.getElementById('mailform'); if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = f.elements.name.value.trim(), msg = f.elements.message.value.trim(), topic = f.elements.topic.value, err = document.getElementById('mailerr');
    if (!name || !msg) { err.hidden = false; (name ? f.elements.message : f.elements.name).focus(); return; }
    err.hidden = true;
    var subject = topic + ' (from ' + name + ')';
    var body = msg + '\n\n' + name;
    window.location.href = 'mailto:isaiahmugambi30@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
})();
