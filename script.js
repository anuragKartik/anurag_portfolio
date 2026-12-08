(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };

  /* ---------- Load-in ---------- */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { document.body.classList.add('is-loaded'); });
  });

  /* ---------- Clocks ---------- */
  function tickClock() {
    var t = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Kolkata' });
    var a = $('#clock'), b = $('#clock2');
    if (a) a.textContent = t;
    if (b) b.textContent = t.slice(0, 5);
  }
  tickClock();
  setInterval(tickClock, 1000);
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Header: hide on scroll down, progress ---------- */
  var header = $('#header'), bar = $('#progressBar'), lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (header) header.classList.toggle('is-hidden', y > 300 && y > lastY && !document.body.classList.contains('menu-open'));
    lastY = y;
    updateManifesto();
  }
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Pill nav glider + active section ---------- */
  var nav = $('.pill-nav'), glider = $('.pill-nav__glider');
  var navLinks = $$('.pill-nav a');
  function moveGlider(a) {
    if (!glider) return;
    if (!a) { glider.style.opacity = 0; return; }
    glider.style.opacity = 1;
    glider.style.width = a.offsetWidth + 'px';
    glider.style.transform = 'translateX(' + a.offsetLeft + 'px)';
  }
  var activeLink = null;
  navLinks.forEach(function (a) { a.addEventListener('mouseenter', function () { moveGlider(a); }); });
  if (nav) nav.addEventListener('mouseleave', function () { moveGlider(activeLink); });
  var secObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var link = e.target.id ? $('.pill-nav a[href="#' + e.target.id + '"]') : null;
      navLinks.forEach(function (l) { l.classList.toggle('is-active', l === link); });
      activeLink = link || null;
      moveGlider(activeLink);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('.hero, #about, #capabilities, #work, #experience, .beyond, #contact').forEach(function (s) { secObs.observe(s); });

  /* ---------- Mobile menu ---------- */
  var burger = $('#burger'), menu = $('#mobileMenu');
  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  }

  /* ---------- Cursor, magnetic, spotlight ---------- */
  if (finePointer && !reduce) {
    var cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring');
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    });
    (function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', function (e) {
      cur.classList.toggle('is-hover', !!e.target.closest('a, button, .index__head, .stack__list li'));
    });
    document.addEventListener('mouseleave', function () { cur.classList.add('is-hidden'); });
    document.addEventListener('mouseenter', function () { cur.classList.remove('is-hidden'); });

    $$('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = 'translate(' + x * 0.25 + 'px,' + y * 0.35 + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }
  $$('.spot').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target; t.classList.add('is-in'); revealObs.unobserve(t);
      setTimeout(function () { t.style.transitionDelay = ''; }, 1400);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.section-head, .tile, .feature, .index__row, .job, .beyond__card, .stack, .footer__cta, .footer__cols').forEach(function (el) {
    var sibs = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.classList.add('reveal');
    el.style.transitionDelay = Math.min(sibs, 5) * 60 + 'ms';
    revealObs.observe(el);
  });

  /* ---------- Count-up stats ---------- */
  var countObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      countObs.unobserve(e.target);
      var el = e.target, to = +el.getAttribute('data-count'), t0 = performance.now(), dur = reduce ? 1 : 1400;
      (function step(now) {
        var p = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(to * eased);
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(function (el) { countObs.observe(el); });

  /* ---------- Manifesto word fill ---------- */
  var mani = $('#manifesto'), words = [];
  if (mani) {
    mani.innerHTML = mani.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    words = $$('.w', mani);
  }
  function updateManifesto() {
    if (!mani) return;
    var r = mani.getBoundingClientRect();
    var p = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35);
    p = Math.max(0, Math.min(1, p));
    var n = reduce ? words.length : Math.round(p * words.length);
    for (var i = 0; i < words.length; i++) words[i].classList.toggle('is-on', i < n);
  }
  onScroll();

  /* ---------- Live sims: run only when visible ---------- */
  function whenVisible(el, start, stop) {
    if (!el) return;
    if (reduce) { start(true); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.isIntersecting ? start(false) : stop(); });
    }, { threshold: 0.05 }).observe(el);
  }
  function loopSim(el, fn, ms, warm) {
    var id = null;
    whenVisible(el, function (once) {
      if (once) { for (var i = 0; i < (warm || 6); i++) fn(true); return; }
      if (id) return;
      fn(); id = setInterval(fn, ms);
    }, function () { clearInterval(id); id = null; });
  }

  // Kafka
  var lanes = $$('.lane'), feed = $('#kafkaFeed'), kafkaTile = $('.tile--kafka');
  var producers = $$('.tile--kafka .kafka__col:first-child .node');
  var consumers = $$('.tile--kafka .kafka__col:last-child .node');
  var over = 14, ball = 1, score = 112, wkts = 3;
  var EVENTS = [
    { t: 'DOT', w: 5 }, { t: 'SINGLE', r: 1, w: 6 }, { t: 'DOUBLE', r: 2, w: 2 }, { t: 'FOUR', r: 4, w: 2, hot: 1 },
    { t: 'SIX', r: 6, w: 1, hot: 1 }, { t: 'WICKET', w: 1, hot: 1, wk: 1 }, { t: 'WIDE', r: 1, w: 1, extra: 1 }
  ];
  var bag = []; EVENTS.forEach(function (e) { for (var i = 0; i < e.w; i++) bag.push(e); });
  function ping(node) { if (!node) return; node.classList.add('is-ping'); setTimeout(function () { node.classList.remove('is-ping'); }, 450); }
  function kafkaStep(silent) {
    var ev = pick(bag);
    if (ev.r) score += ev.r;
    if (ev.wk) wkts = Math.min(9, wkts + 1);
    var label = over + '.' + ball;
    if (!ev.extra) { ball++; if (ball > 6) { ball = 1; over++; } }
    if (!silent && lanes.length) {
      var lane = pick(lanes), m = document.createElement('span');
      m.className = 'msg' + (ev.hot ? '' : ' msg--alt');
      lane.appendChild(m);
      m.addEventListener('animationend', function () { m.remove(); });
      ping(pick(producers));
      setTimeout(function () { ping(pick(consumers)); if (ev.hot) ping(consumers[1]); }, 1100);
    }
    if (feed) {
      var li = document.createElement('li');
      li.innerHTML = '<span>' + label + '</span>' + (ev.hot ? '<b>' + ev.t + '</b>' : '<span>' + ev.t + '</span>') +
        '<span>· ' + score + '/' + wkts + '</span><span style="margin-left:auto;color:var(--dim)">p' + Math.floor(rand(0, 3)) + ' · ' + Math.round(rand(4, 22)) + 'ms</span>';
      feed.appendChild(li);
      while (feed.children.length > 4) feed.removeChild(feed.firstChild);
    }
  }
  loopSim(kafkaTile, kafkaStep, 900, 4);

  // GraphQL
  var gq = $('#gqlQuery'), gr = $('#gqlResp'), gl = $('#gqlLatency'), gqlTile = $('.tile--gql');
  var QUERIES = [
    { q: 'query {\n  match(id: "ind-aus") {\n    score overs\n    striker { name runs }\n  }\n}',
      r: '{\n  "score": "<n>187/4</n>",\n  "overs": <n>17.2</n>,\n  "striker": {\n    "name": <s>"Batter A"</s>, "runs": <n>64</n> }\n}' },
    { q: 'query {\n  ticker(symbol: "NIFTY") {\n    last change\n    candles(tf: M5, n: 3)\n  }\n}',
      r: '{\n  "last": <n>24312.6</n>,\n  "change": <n>+0.84</n>,\n  "candles": [ <s>"…3 items"</s> ]\n}' },
    { q: 'query {\n  reel(id: "r_92") {\n    hls { url bitrates }\n  }\n}',
      r: '{\n  "hls": {\n    "url": <s>".../r_92/master.m3u8"</s>,\n    "bitrates": [<n>360</n>,<n>480</n>,<n>720</n>,<n>1080</n>] }\n}' }
  ];
  function hiQuery(s) { return s.replace(/\b(query)\b/g, '<span class="k">$1</span>').replace(/("[^"]*")/g, '<span class="s">$1</span>'); }
  function hiResp(s) { return s.replace(/<n>/g, '<span class="n">').replace(/<\/n>/g, '</span>').replace(/<s>/g, '<span class="s">').replace(/<\/s>/g, '</span>'); }
  var gqlTimer = null, gqlIdx = 0, gqlRunning = false;
  function gqlRun() {
    if (!gqlRunning) return;
    var item = QUERIES[gqlIdx++ % QUERIES.length], i = 0;
    gr.innerHTML = ''; gr.classList.remove('caret'); gq.classList.add('caret'); gl.textContent = '… ms';
    (function type() {
      if (!gqlRunning) return;
      i += 2;
      gq.innerHTML = hiQuery(item.q.slice(0, i));
      if (i < item.q.length) { gqlTimer = setTimeout(type, 28); return; }
      gq.classList.remove('caret');
      var ms = Math.round(rand(48, 190));
      gqlTimer = setTimeout(function () {
        gr.innerHTML = hiResp(item.r);
        gl.textContent = ms + ' ms';
        gqlTimer = setTimeout(gqlRun, 2600);
      }, ms * 2);
    })();
  }
  whenVisible(gqlTile, function (once) {
    if (once) { gq.innerHTML = hiQuery(QUERIES[0].q); gr.innerHTML = hiResp(QUERIES[0].r); gl.textContent = '92 ms'; return; }
    if (gqlRunning) return; gqlRunning = true; gqlRun();
  }, function () { gqlRunning = false; clearTimeout(gqlTimer); });

  // Candles
  var cv = $('#candles'), ctx = cv && cv.getContext('2d'), chartTile = $('.tile--chart');
  var candles = [], price = 24180, tickN = 0;
  function newCandle(o) { return { o: o, h: o, l: o, c: o }; }
  for (var k = 0; k < 40; k++) {
    var c0 = newCandle(price);
    for (var j = 0; j < 8; j++) { price += rand(-9, 9.6); c0.h = Math.max(c0.h, price); c0.l = Math.min(c0.l, price); }
    c0.c = price; candles.push(c0);
  }
  function drawCandles() {
    if (!ctx) return;
    var dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var hi = -Infinity, lo = Infinity;
    candles.forEach(function (c) { hi = Math.max(hi, c.h); lo = Math.min(lo, c.l); });
    var pad = (hi - lo) * 0.12 || 1; hi += pad; lo -= pad;
    var y = function (v) { return h - ((v - lo) / (hi - lo)) * h; };
    // grid
    ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 1;
    for (var g = 1; g < 4; g++) { ctx.beginPath(); ctx.moveTo(0, (h / 4) * g + .5); ctx.lineTo(w, (h / 4) * g + .5); ctx.stroke(); }
    var cw = w / candles.length;
    candles.forEach(function (c, i) {
      var x = i * cw + cw / 2, up = c.c >= c.o;
      ctx.strokeStyle = ctx.fillStyle = up ? '#34d399' : '#f87171';
      ctx.beginPath(); ctx.moveTo(x, y(c.h)); ctx.lineTo(x, y(c.l)); ctx.stroke();
      var top = y(Math.max(c.o, c.c)), bh = Math.max(1, Math.abs(y(c.o) - y(c.c)));
      ctx.fillRect(x - cw * 0.32, top, cw * 0.64, bh);
    });
    // last price line
    var last = candles[candles.length - 1].c, ly = y(last);
    ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(34,211,238,.75)';
    ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(w, ly); ctx.stroke(); ctx.setLineDash([]);
    var tp = $('#tickerPrice'), tc = $('#tickerChg'), first = candles[0].o, ch = ((last - first) / first) * 100;
    if (tp) tp.textContent = last.toFixed(1);
    if (tc) { tc.textContent = (ch >= 0 ? '▲ ' : '▼ ') + Math.abs(ch).toFixed(2) + '%'; tc.className = ch >= 0 ? 'up' : 'down'; }
  }
  function candleStep() {
    var c = candles[candles.length - 1];
    price += rand(-9, 9.4);
    c.c = price; c.h = Math.max(c.h, price); c.l = Math.min(c.l, price);
    if (++tickN % 8 === 0) { candles.push(newCandle(price)); if (candles.length > 40) candles.shift(); }
    drawCandles();
  }
  loopSim(chartTile, candleStep, 110, 1);
  addEventListener('resize', drawCandles);

  // CI/CD
  var steps = $$('#pipeline li'), ciRun = $('#ciRun'), ciTile = $('.tile--ci'), runNo = 1284, ciTimer = null, ciOn = false;
  var DUR = [700, 1400, 1100, 900, 1200, 500];
  function ciCycle() {
    if (!ciOn) return;
    runNo++; if (ciRun) ciRun.textContent = 'run #' + runNo;
    steps.forEach(function (s) { s.className = ''; });
    var i = 0;
    (function next() {
      if (!ciOn) return;
      if (i > 0) { steps[i - 1].classList.remove('is-run'); steps[i - 1].classList.add('is-done'); }
      if (i >= steps.length) { if (ciRun) ciRun.textContent = 'run #' + runNo + ' · ✓ ' + (DUR.reduce(function (a, b) { return a + b; }) / 100).toFixed(0) + 's'; ciTimer = setTimeout(ciCycle, 2600); return; }
      steps[i].style.setProperty('--dur', DUR[i] + 'ms');
      steps[i].classList.add('is-run');
      ciTimer = setTimeout(next, DUR[i]); i++;
    })();
  }
  whenVisible(ciTile, function (once) {
    if (once) { steps.forEach(function (s) { s.className = 'is-done'; }); if (ciRun) ciRun.textContent = 'run #' + runNo + ' · ✓'; return; }
    if (ciOn) return; ciOn = true; ciCycle();
  }, function () { ciOn = false; clearTimeout(ciTimer); });

  // Observability sparkline
  var pts = [], obsTile = $('.tile--obs'), p95El = $('#p95'), lineEl = $('#sparkLine'), areaEl = $('#sparkArea'), base = 140;
  for (var q = 0; q < 48; q++) pts.push(base + rand(-25, 25));
  function sparkStep() {
    var v = base + rand(-28, 28) + (Math.random() < 0.06 ? rand(60, 110) : 0);
    pts.push(v); pts.shift();
    var max = 300, d = '';
    pts.forEach(function (p, i) { d += (i ? 'L' : 'M') + (i / (pts.length - 1) * 300).toFixed(1) + ' ' + (80 - (p / max) * 80).toFixed(1); });
    if (lineEl) lineEl.setAttribute('d', d);
    if (areaEl) areaEl.setAttribute('d', d + 'L300 80L0 80Z');
    var sorted = pts.slice().sort(function (a, b) { return a - b; });
    if (p95El) p95El.textContent = Math.round(sorted[Math.floor(sorted.length * 0.95)]);
  }
  loopSim(obsTile, sparkStep, 420, 1);

  // Cache log
  var cache = $('#cacheLog'), dataTile = $('.tile--data'), hits = 0, total = 0, hr = $('#hitRate');
  var KEYS = ['match:live:ind-aus', 'ticker:NIFTY:m5', 'user:8231:subs', 'reel:r_92:hls', 'league:table', 'odds:setup:orb'];
  function cacheStep() {
    var hit = Math.random() < 0.88; total++; if (hit) hits++;
    var li = document.createElement('li');
    li.innerHTML = '<code>GET ' + pick(KEYS) + '</code><span class="' + (hit ? 'hit' : 'miss') + '">' +
      (hit ? 'HIT ' + rand(0.2, 1.4).toFixed(1) + 'ms' : 'MISS → mongo ' + Math.round(rand(8, 34)) + 'ms') + '</span>';
    cache.appendChild(li);
    while (cache.children.length > 6) cache.removeChild(cache.firstChild);
    if (hr) hr.textContent = (hits / total * 100).toFixed(1);
  }
  loopSim(dataTile, cacheStep, 850, 6);

  /* ---------- Skill filter ---------- */
  var filterBtns = $$('.stack__filters button'), skillItems = $$('.stack__list li');
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      filterBtns.forEach(function (x) { x.classList.toggle('is-active', x === b); });
      skillItems.forEach(function (li) { li.classList.toggle('is-dim', f !== 'all' && li.getAttribute('data-cat') !== f); });
    });
  });

  /* ---------- Project index: accordion + hover preview ---------- */
  var preview = $('#hoverPreview'), previewImg = preview && $('img', preview);
  var px = 0, py = 0, tx = 0, ty = 0, previewOn = false;
  $$('.index__row').forEach(function (row) {
    var btn = $('.index__head', row), img = row.getAttribute('data-img');
    btn.addEventListener('click', function () {
      var open = !row.classList.contains('is-open');
      row.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open);
    });
    if (!finePointer || !preview) return;
    btn.addEventListener('mouseenter', function () {
      if (!img) return;
      previewImg.src = img; preview.classList.add('is-on'); previewOn = true;
    });
    btn.addEventListener('mouseleave', function () { preview.classList.remove('is-on'); previewOn = false; });
  });
  if (finePointer && preview && !reduce) {
    addEventListener('mousemove', function (e) { tx = e.clientX + 28; ty = e.clientY - 120; });
    (function follow() {
      px += (tx - px) * 0.14; py += (ty - py) * 0.14;
      if (previewOn) preview.style.transform = 'translate(' + px + 'px,' + py + 'px) scale(1) rotate(' + Math.max(-6, Math.min(6, (tx - px) * 0.05)) + 'deg)';
      else preview.style.transform = 'translate(' + px + 'px,' + py + 'px) scale(.85)';
      requestAnimationFrame(follow);
    })();
  }

  /* ---------- Toast + copy email ---------- */
  var toast = $('#toast'), toastT;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg; toast.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
  }
  function copyEmail() {
    var email = 'anuragkartik7@gmail.com';
    var done = function () { showToast('Email copied — talk soon ✦'); var h = $('#emailHint'); if (h) { h.textContent = 'Copied ✓'; setTimeout(function () { h.textContent = 'Click to copy'; }, 2000); } };
    if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, function () { location.href = 'mailto:' + email; });
    else location.href = 'mailto:' + email;
  }
  var ec = $('#emailCopy'); if (ec) ec.addEventListener('click', copyEmail);

  /* ---------- Command palette ---------- */
  var cmdk = $('#cmdk'), input = $('#cmdkInput'), list = $('#cmdkList'), activeIdx = 0, filtered = [], lastFocus = null;
  var go = function (id) { return function () { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }; };
  var open = function (url) { return function () { window.open(url, '_blank', 'noopener'); }; };
  var COMMANDS = [
    { g: 'Navigate', label: 'Selected work', hint: 'G W', run: go('work') },
    { g: 'Navigate', label: 'Capabilities — live demos', hint: 'G C', run: go('capabilities') },
    { g: 'Navigate', label: 'Experience', hint: 'G E', run: go('experience') },
    { g: 'Navigate', label: 'About', hint: 'G A', run: go('about') },
    { g: 'Navigate', label: 'Contact', hint: 'G T', run: go('contact') },
    { g: 'Actions', label: 'Copy email address', hint: '↵', run: copyEmail },
    { g: 'Actions', label: 'Download resume (PDF)', hint: '↓', run: function () { var a = document.createElement('a'); a.href = 'assets/AnuragKartik-Resume.pdf'; a.download = 'AnuragKartik-Resume.pdf'; a.click(); } },
    { g: 'Actions', label: 'View resume online', hint: '↗', run: open('https://docs.google.com/document/d/e/2PACX-1vQ3XoCgUhMs0K4D2HYpIx7ziSy0ZbVB55oJmbmkD8Yf15AfYT9KWVxnibxrilz8ZQ/pub') },
    { g: 'Actions', label: 'Open LinkedIn', hint: '↗', run: open('https://linkedin.com/in/anurag-kartik') },
    { g: 'Actions', label: 'Call +91 91204 51405', hint: '☏', run: function () { location.href = 'tel:+919120451405'; } }
  ];
  function render() {
    var q = input.value.trim().toLowerCase();
    filtered = COMMANDS.filter(function (c) { return !q || c.label.toLowerCase().indexOf(q) > -1 || c.g.toLowerCase().indexOf(q) > -1; });
    activeIdx = Math.min(activeIdx, Math.max(0, filtered.length - 1));
    if (!filtered.length) { list.innerHTML = '<li class="cmdk__empty">No results. Try “resume” or “work”.</li>'; return; }
    var html = '', lastG = '';
    filtered.forEach(function (c, i) {
      if (c.g !== lastG) { html += '<li class="cmdk__group" role="presentation">' + c.g + '</li>'; lastG = c.g; }
      html += '<li class="cmdk__item' + (i === activeIdx ? ' is-active' : '') + '" role="option" aria-selected="' + (i === activeIdx) + '" data-i="' + i + '"><span>' + c.label + '</span><span>' + c.hint + '</span></li>';
    });
    list.innerHTML = html;
    var act = $('.is-active', list); if (act) act.scrollIntoView({ block: 'nearest' });
  }
  function openCmdk() {
    lastFocus = document.activeElement;
    cmdk.hidden = false; input.value = ''; activeIdx = 0; render();
    setTimeout(function () { input.focus(); }, 10);
  }
  function closeCmdk() { cmdk.hidden = true; if (lastFocus) lastFocus.focus(); }
  function runActive() { var c = filtered[activeIdx]; if (!c) return; closeCmdk(); c.run(); }
  if (cmdk) {
    $('#cmdOpen').addEventListener('click', openCmdk);
    input.addEventListener('input', function () { activeIdx = 0; render(); });
    list.addEventListener('mousemove', function (e) { var it = e.target.closest('.cmdk__item'); if (it && +it.dataset.i !== activeIdx) { activeIdx = +it.dataset.i; render(); } });
    list.addEventListener('click', function (e) { var it = e.target.closest('.cmdk__item'); if (it) { activeIdx = +it.dataset.i; runActive(); } });
    cmdk.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) closeCmdk(); });
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmdk.hidden ? openCmdk() : closeCmdk(); return; }
      if (cmdk.hidden) return;
      if (e.key === 'Escape') closeCmdk();
      else if (e.key === 'ArrowDown') { e.preventDefault(); activeIdx = (activeIdx + 1) % filtered.length; render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = (activeIdx - 1 + filtered.length) % filtered.length; render(); }
      else if (e.key === 'Enter') { e.preventDefault(); runActive(); }
    });
  }

  /* ---------- Console easter egg ---------- */
  try {
    console.log('%c AK %c Curious? I like people who open DevTools. → anuragkartik7@gmail.com',
      'background:#22d3ee;color:#031014;font-weight:700;padding:4px 6px;border-radius:4px', 'color:#8b9bab');
  } catch (e) {}
})();
