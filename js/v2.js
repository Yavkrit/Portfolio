/* yavkrit.in — v2 interactions. No dependencies. */
(function () {
  'use strict';

  var D = window.PORTFOLIO || {};
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var CONTACT_ENDPOINT = 'https://yavkritportfolio.site/.netlify/functions/send-email';
  var EMAIL = (D.personal && D.personal.email) || 'yvashishtha04@gmail.com';

  /* ---------------- image map (optimised v2 assets) ---------------- */
  var IMG = {
    'images/lime_diagram.jpg.jpg': 'images/v2/lime-diagram.webp',
    'images/cam_lens.jpg.webp': 'images/v2/camera-lens.webp',
    'images/thz_scan.jpg.png': 'images/v2/thz-scan.webp',
    'images/lime_hardware.jpg': 'images/v2/lime-hardware.webp'
  };
  var img = function (p) { return IMG[p] || p; };

  /* ---------------- theme ---------------- */
  var themeBtn = $('#theme-toggle');
  function setThemeColor() {
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute('content', doc.getAttribute('data-theme') === 'light' ? '#f3f0ea' : '#08090b');
  }
  setThemeColor();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = doc.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    doc.setAttribute('data-theme', next);
    try { localStorage.setItem('yv-theme', next); } catch (e) {}
    setThemeColor();
    if (wave) wave.recolor();
  });

  /* ---------------- nav, progress, active section ---------------- */
  var nav = $('#nav');
  var bar = $('#progress-bar');
  var lastY = window.scrollY;
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    nav.classList.toggle('is-scrolled', y > 20);
    var menuOpen = document.body.classList.contains('menu-open');
    if (!menuOpen) nav.classList.toggle('is-hidden', y > lastY && y > 400);
    lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------------- mobile menu ---------------- */
  var menuBtn = $('#menu-btn');
  var menu = $('#menu');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) nav.classList.remove('is-hidden');
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });
  }

  /* ---------------- hero intro ---------------- */
  function loaded() { requestAnimationFrame(function () { doc.classList.add('is-loaded'); }); }
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 900); })]).then(loaded);
  } else loaded();

  /* ---------------- role cycler ---------------- */
  (function () {
    var el = $('#role');
    var roles = (D.personal && D.personal.roles) || [];
    if (!el || roles.length < 2 || reduce) return;
    var i = 0;
    function type(word, cb) {
      var n = 0;
      (function step() { el.textContent = word.slice(0, ++n); if (n < word.length) setTimeout(step, 38); else cb(); })();
    }
    function erase(cb) {
      (function step() { var t = el.textContent; if (t.length) { el.textContent = t.slice(0, -1); setTimeout(step, 18); } else cb(); })();
    }
    function next() {
      setTimeout(function () {
        if (document.hidden) return next();
        erase(function () { i = (i + 1) % roles.length; type(roles[i], next); });
      }, 2400);
    }
    next();
  })();

  /* ---------------- hero wave canvas ---------------- */
  var wave = (function () {
    var c = $('#hero-wave');
    if (!c || !c.getContext) return null;
    var ctx = c.getContext('2d');
    var w = 0, h = 0, dpr = 1, t = 0, raf = 0, visible = true;
    var colors = {};
    function recolor() {
      var cs = getComputedStyle(doc);
      colors.fg = cs.getPropertyValue('--fg').trim() || '#ece8e1';
      colors.accent = cs.getPropertyValue('--accent').trim() || '#ff6b2c';
      if (reduce) draw();
    }
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) draw();
    }
    function line(baseY, amp, freq, speed, phase, color, alpha, width) {
      ctx.beginPath();
      ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = width;
      var step = Math.max(4, w / 260);
      for (var x = -10; x <= w + 10; x += step) {
        var nx = x / w;
        var env = Math.exp(-Math.pow((nx - 0.55) / 0.34, 2));
        var y = baseY + Math.sin(nx * freq + t * speed + phase) * amp * env
                      + Math.sin(nx * freq * 2.3 - t * speed * 0.7 + phase) * amp * 0.25 * env;
        if (x <= -10) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var base = h * 0.72;
      for (var k = 0; k < 5; k++) {
        line(base + k * 7, 26 + k * 4, 9 + k * 0.6, 0.6 + k * 0.05, k * 0.7, colors.fg, 0.05 + (4 - k) * 0.012, 1);
      }
      line(base, 34, 10, 0.8, 0.3, colors.accent, 0.55, 1.4);
      ctx.globalAlpha = 1;
    }
    function loop() {
      t += 0.016;
      draw();
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    }
    function start() { if (!raf && !reduce) raf = requestAnimationFrame(loop); }
    recolor(); size();
    window.addEventListener('resize', function () { size(); }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }).observe(c);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
    if (reduce) draw(); else start();
    return { recolor: recolor };
  })();

  /* ---------------- scan portrait ---------------- */
  (function () {
    var fig = $('#scan');
    if (!fig) return;
    var out = $('#scan-val');
    var cur = 0, target = 0, raf = 0, auto = null;
    function paint(p) {
      fig.style.setProperty('--x', p.toFixed(2) + '%');
      if (out) out.textContent = (0.05 + (p / 100) * 0.65).toFixed(3) + ' THz';
    }
    function tick() {
      cur += (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.05) cur = target;
      paint(cur);
      raf = cur !== target ? requestAnimationFrame(tick) : 0;
    }
    function to(p) { target = Math.max(0, Math.min(100, p)); if (!raf) raf = requestAnimationFrame(tick); }
    fig.addEventListener('pointerenter', function () { auto && clearTimeout(auto); fig.classList.add('is-scanning'); });
    fig.addEventListener('pointermove', function (e) {
      var r = fig.getBoundingClientRect();
      to(((e.clientX - r.left) / r.width) * 100);
    });
    fig.addEventListener('pointerleave', function () { to(0); setTimeout(function () { if (target === 0) fig.classList.remove('is-scanning'); }, 500); });
    paint(0);
    if (reduce) return;
    // one-time demonstration sweep after the intro
    auto = setTimeout(function () {
      fig.classList.add('is-scanning');
      var t0 = performance.now(), dur = 2600;
      (function sweep(now) {
        var k = Math.min(1, (now - t0) / dur);
        var e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        var p = Math.sin(e * Math.PI) * 100;
        cur = target = p; paint(p);
        if (k < 1) requestAnimationFrame(sweep); else fig.classList.remove('is-scanning');
      })(t0);
    }, 1500);
  })();

  /* ---------------- icons ---------------- */
  var ICON = {
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>',
    network: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 7l3.5 3.5M7 17l3.5-3.5M13.5 10.5L17 7M13.5 13.5L17 17"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 12h3l2-6 4 12 3-9 2 3h6"/></svg>'
  };

  /* ---------------- timeline ---------------- */
  (function () {
    var el = $('#timeline');
    if (!el || !D.timeline) return;
    el.innerHTML = D.timeline.slice().reverse().map(function (t) {
      return '<li><span class="y">' + esc(t.year) + '</span><div><h4>' + esc(t.event) + '</h4><p>' + esc(t.detail) + '</p></div></li>';
    }).join('');
  })();

  /* ---------------- education ---------------- */
  (function () {
    var el = $('#edu-list');
    if (!el || !D.education) return;
    el.innerHTML = D.education.map(function (e, i) {
      var st = e.status ? '<span class="tag ' + (e.status === 'Completed' ? 'tag-ok">✓ ' : 'tag-accent">● ') + esc(e.status) + '</span>' : '';
      return '<div class="edu-card" data-reveal style="--d:' + (i * 0.08) + 's">' +
        '<div class="edu-top"><span class="mono">' + esc(e.period) + '</span>' + st + '</div>' +
        '<h4>' + esc(e.degree) + '</h4><p>' + esc(e.institution) + '</p><p>' + esc(e.location) + ' · ' + esc(e.details) + '</p></div>';
    }).join('');
  })();

  /* ---------------- experience ---------------- */
  (function () {
    var el = $('#xp-list');
    if (!el || !D.experience) return;
    el.innerHTML = D.experience.map(function (x, i) {
      var id = 'xp-' + esc(x.id);
      var clients = x.clients && x.clients.length ? '<p class="xp-desc"><span class="mono dim">Clients&nbsp;&nbsp;</span>' + x.clients.map(esc).join(' · ') + '</p>' : '';
      var sup = x.supervisor ? '<p class="xp-desc"><span class="mono dim">Supervisor&nbsp;&nbsp;</span>' + esc(x.supervisor) + '</p>' : '';
      return '<article class="xp-item' + (i === 0 ? ' is-open' : '') + '" data-reveal style="--d:' + (i * 0.06) + 's">' +
        '<button class="xp-head" aria-expanded="' + (i === 0) + '" aria-controls="' + id + '">' +
          '<span class="xp-period">' + esc(x.period) + '</span>' +
          '<span class="xp-role">' + esc(x.role) + '<span class="xp-co">' + esc(x.company) + ' — ' + esc(x.location) + '</span></span>' +
          '<span class="tag' + (x.type === 'Research' ? ' tag-accent' : '') + '">' + esc(x.type) + '</span>' +
          '<span class="xp-toggle" aria-hidden="true">' + ICON.plus + '</span>' +
        '</button>' +
        '<div class="xp-panel" id="' + id + '" role="region"><div><div class="xp-body"><div>' +
          '<p class="xp-desc">' + esc(x.description) + '</p>' + sup + clients +
          '<ul class="xp-points">' + (x.highlights || []).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul>' +
          '<div class="chips">' + (x.technologies || []).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div>' +
          (x.note ? '<p class="xp-note">' + esc(x.note) + '</p>' : '') +
        '</div></div></div></div>' +
      '</article>';
    }).join('');
    $$('.xp-head', el).forEach(function (b) {
      b.addEventListener('click', function () {
        var item = b.parentNode;
        var open = !item.classList.contains('is-open');
        item.classList.toggle('is-open', open);
        b.setAttribute('aria-expanded', String(open));
      });
    });
  })();

  /* ---------------- work ---------------- */
  var projects = D.projects || [];
  var byId = {};
  projects.forEach(function (p) { byId[p.id] = p; });

  (function () {
    var el = $('#work-list');
    if (!el) return;
    var featured = projects.filter(function (p) { return !p.isCapstone; });
    el.innerHTML = featured.map(function (p, i) {
      var fit = p.thumbFit === 'contain' ? ' fit-contain' : '';
      var media = p.heroImage
        ? '<img src="' + esc(img(p.heroImage)) + '" alt="' + esc(p.title) + '" loading="lazy" decoding="async">'
        : '<div class="viz">' + ICON.wave + '</div>';
      var status = p.status === 'In Progress' ? '<span class="tag tag-accent">In progress</span>' : '';
      return '<article class="case" data-reveal>' +
        '<button class="case-media' + fit + '" data-open="' + esc(p.id) + '" aria-label="Read case study: ' + esc(p.title) + '">' + media + '</button>' +
        '<div class="case-text">' +
          '<div class="case-idx"><span>' + String(i + 1).padStart(2, '0') + '</span><span class="dim">' + esc(p.category) + '</span><span class="dim">' + esc(p.year) + '</span></div>' +
          '<h3>' + esc(p.title) + '</h3>' +
          '<p class="case-sub">' + esc(p.subtitle) + '</p>' +
          '<p class="case-overview">' + esc(p.overview) + '</p>' +
          '<div class="chips">' + status + (p.tags || []).slice(0, 6).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div>' +
          '<div class="case-actions"><button class="link-arrow" data-open="' + esc(p.id) + '">Read the case study <span aria-hidden="true">→</span></button></div>' +
        '</div>' +
      '</article>';
    }).join('');
  })();

  (function () {
    var el = $('#caps-list');
    if (!el) return;
    var caps = projects.filter(function (p) { return p.isCapstone; });
    el.innerHTML = caps.map(function (p, i) {
      return '<button class="cap" data-open="' + esc(p.id) + '" data-reveal style="--d:' + (i * 0.08) + 's">' +
        '<span class="cap-ico">' + (ICON[p.capstoneIcon] || ICON.chart) + '</span>' +
        '<h4>' + esc(p.title) + '</h4>' +
        '<p>' + esc(p.subtitle) + '</p>' +
        '<span class="cap-foot"><span>' + esc(p.category.split('/')[0]) + ' · ' + esc(p.year) + '</span><span class="arr">→</span></span>' +
      '</button>';
    }).join('');
  })();

  /* ---------------- research ---------------- */
  (function () {
    var el = $('#research-block');
    var r = D.research && D.research.current;
    if (!el || !r) return;
    var thz = byId.thz_imaging;
    var pres = thz && thz.links && thz.links.presentation;
    el.innerHTML =
      '<div data-reveal>' +
        '<h3>' + esc(r.title) + '</h3>' +
        '<div class="meta"><span class="tag tag-accent">Active · Doctoral</span><span class="tag">' + esc(r.institution) + '</span></div>' +
        '<p>' + esc(r.summary) + '</p>' +
        '<ul>' + (r.highlights || []).map(function (h, i) { return '<li><span>' + String(i + 1).padStart(2, '0') + '</span>' + esc(h) + '</li>'; }).join('') + '</ul>' +
        '<div class="case-actions">' +
          (thz ? '<button class="btn btn-accent" data-open="thz_imaging">Research overview <span aria-hidden="true">→</span></button>' : '') +
          (pres ? '<a class="btn btn-ghost" href="' + esc(pres) + '" target="_blank" rel="noopener">Research presentation <span aria-hidden="true">↗</span></a>' : '') +
        '</div>' +
        '<p class="mono dim" style="margin-top:22px">Supervisor · ' + esc(r.supervisor) + '</p>' +
      '</div>' +
      '<figure class="research-vis" data-reveal style="--d:.1s" aria-label="Sub-THz scan visual">' +
        '<div class="grid"></div>' +
        '<img src="images/v2/thz-scan.webp" alt="" loading="lazy" decoding="async">' +
        '<div class="sweep"></div>' +
        '<figcaption class="rd mono"><span>CW FPA · 50–700 GHz</span><span>' + esc(r.focus.split('·')[0]) + '</span></figcaption>' +
      '</figure>';
  })();

  /* ---------------- skills ---------------- */
  (function () {
    var el = $('#skills-grid');
    if (!el || !D.skills) return;
    el.innerHTML = Object.keys(D.skills).map(function (g, gi) {
      return '<div class="skill-col" data-reveal style="--d:' + (gi * 0.07) + 's"><h4>' + esc(g) + '</h4>' +
        D.skills[g].map(function (s) {
          var on = Math.round(s.level / 10);
          var segs = '';
          for (var k = 0; k < 10; k++) segs += '<i class="' + (k < on ? 'on' : '') + '" style="animation-delay:' + (k * 0.04) + 's"></i>';
          return '<div class="skill"><div class="skill-top"><span>' + esc(s.name) + '</span><span>' + s.level + '</span></div>' +
            '<div class="meter" role="img" aria-label="' + esc(s.name) + ' proficiency ' + s.level + ' out of 100">' + segs + '</div></div>';
        }).join('') + '</div>';
    }).join('');
  })();

  /* ---------------- certificates ---------------- */
  (function () {
    var el = $('#certs-list');
    if (!el || !D.certificates) return;
    el.innerHTML = D.certificates.map(function (c, i) {
      var docs = c.pdfs ? c.pdfs : (c.pdfFile ? [{ label: 'View certificate', file: c.pdfFile }] : []);
      return '<li class="cert" data-reveal style="--d:' + (i * 0.05) + 's">' +
        '<h4>' + esc(c.title) + '</h4>' +
        '<span class="iss">' + esc(c.issuer) + '</span>' +
        '<span class="yr">' + esc(c.date) + '</span>' +
        '<span class="docs">' + docs.map(function (d) {
          var label = c.pdfs ? d.label.split('—')[0].trim() : d.label;
          return '<a href="' + esc(d.file) + '" target="_blank" rel="noopener" title="' + esc(d.label) + '">' + esc(label) + ' ↗</a>';
        }).join('') + '</span>' +
      '</li>';
    }).join('');
  })();

  /* ---------------- case-study dialog ---------------- */
  (function () {
    var dlg = $('#sheet');
    var body = $('#sheet-body');
    if (!dlg || !body) return;
    var lastFocus = null;
    function sec(title, content) { return content ? '<section class="sheet-sec"><h3>' + title + '</h3><div>' + content + '</div></section>' : ''; }
    function list(a) { return a && a.length ? '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }
    function open(id) {
      var p = byId[id];
      if (!p) return;
      var hero = p.heroImage ? '<figure class="sheet-hero' + (p.thumbFit === 'contain' ? ' fit-contain' : '') + '"><img src="' + esc(img(p.heroImage)) + '" alt="' + esc(p.title) + '"></figure>' : '';
      var links = [];
      if (p.links) {
        if (p.links.paper) links.push('<a class="btn btn-accent" href="' + esc(p.links.paper) + '" target="_blank" rel="noopener">' + (/\.pdf$/i.test(p.links.paper) ? 'Read the report' : 'Download the paper') + ' <span aria-hidden="true">↗</span></a>');
        if (p.links.presentation) links.push('<a class="btn btn-ghost" href="' + esc(p.links.presentation) + '" target="_blank" rel="noopener">View presentation <span aria-hidden="true">↗</span></a>');
        if (p.links.github) links.push('<a class="btn btn-ghost" href="' + esc(p.links.github) + '" target="_blank" rel="noopener">GitHub <span aria-hidden="true">↗</span></a>');
      }
      body.innerHTML =
        '<div class="kicker"><span>' + esc(p.category) + '</span><span class="dim">' + esc(p.year) + '</span><span class="dim">' + esc(p.status) + '</span></div>' +
        '<h2 id="sheet-title">' + esc(p.title) + '</h2>' +
        '<p class="lead">' + esc(p.subtitle) + '</p>' + hero +
        sec('Overview', '<p>' + esc(p.overview) + '</p>') +
        sec('Problem', p.problem ? '<p>' + esc(p.problem) + '</p>' : '') +
        sec('Approach', p.solution ? '<p>' + esc(p.solution) + '</p>' : '') +
        sec('Architecture', list(p.architecture)) +
        sec('Outcomes', list(p.results)) +
        sec('Stack', '<div class="chips">' + (p.technologies || []).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div>') +
        (p.industryNote ? sec('Note', '<p class="sheet-note">' + esc(p.industryNote) + '</p>') : '') +
        (links.length ? '<div class="sheet-actions">' + links.join('') + '</div>' : '');
      lastFocus = document.activeElement;
      document.body.classList.add('sheet-open');
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      $('.sheet-inner', dlg).scrollTop = 0;
      $('#sheet-close').focus();
    }
    function close() {
      if (!dlg.open) return;
      if (reduce) { finish(); return; }
      dlg.classList.add('is-closing');
      setTimeout(finish, 380);
    }
    function finish() {
      dlg.classList.remove('is-closing');
      if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
      document.body.classList.remove('sheet-open');
      if (lastFocus) lastFocus.focus();
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-open]');
      if (t) { e.preventDefault(); open(t.getAttribute('data-open')); }
    });
    $('#sheet-close').addEventListener('click', close);
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  })();

  /* ---------------- reveal + counters ---------------- */
  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suf = el.getAttribute('data-suffix') || '';
    if (isNaN(end) || reduce) return;
    var t0 = performance.now(), dur = 1400;
    (function f(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (end * e).toFixed(dec) + suf;
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }
  var reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        $$('[data-count]', e.target).forEach(countUp);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- intro film ---------------- */
  (function () {
    var v = $('#film-video'), b = $('#film-play');
    if (!v || !b) return;
    var wrap = v.parentNode;
    function toggle() {
      if (v.paused) {
        if (v.currentTime < 0.7) v.currentTime = 0;
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else v.pause();
    }
    b.addEventListener('click', toggle);
    v.addEventListener('click', toggle);
    v.addEventListener('play', function () { wrap.classList.add('is-playing'); b.setAttribute('aria-label', 'Pause introduction video'); });
    v.addEventListener('pause', function () { wrap.classList.remove('is-playing'); b.setAttribute('aria-label', 'Play introduction video'); });
    v.addEventListener('ended', function () { wrap.classList.remove('is-playing'); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { if (!e[0].isIntersecting && !v.paused) v.pause(); }).observe(v);
    }
  })();

  /* ---------------- copy email ---------------- */
  (function () {
    var b = $('#copy-email'), out = $('#copied');
    if (!b) return;
    b.addEventListener('click', function () {
      var done = function () { out.textContent = 'Copied'; setTimeout(function () { out.textContent = ''; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute('data-email')).then(done, function () { out.textContent = 'Press Ctrl+C'; });
    });
  })();

  /* ---------------- contact form ---------------- */
  (function () {
    var f = $('#contact-form');
    if (!f) return;
    var msg = $('#form-msg'), btn = $('#f-submit'), lbl = $('.lbl', btn);
    function say(text, cls, html) { msg.className = 'form-msg ' + (cls || ''); if (html) msg.innerHTML = text; else msg.textContent = text; }
    function mailto(d) {
      return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(d.subject || ('Hello from ' + d.name)) + '&body=' + encodeURIComponent(d.message + '\n\n— ' + d.name + ' (' + d.email + ')');
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = {
        name: f.name.value.trim(), email: f.email.value.trim(),
        subject: f.subject.value.trim(), message: f.message.value.trim()
      };
      $$('.field', f).forEach(function (x) { x.classList.remove('has-error'); });
      var bad = null;
      if (!d.name) bad = f.name;
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) bad = f.email;
      else if (d.message.length < 10) bad = f.message;
      if (bad) {
        bad.parentNode.classList.add('has-error'); bad.focus();
        say(bad === f.message ? 'Please write a message of at least 10 characters.' : bad === f.email ? 'Please enter a valid email address.' : 'Please enter your name.', 'err');
        return;
      }
      if (f.company.value) { say('Thanks — message received.', 'ok'); f.reset(); return; }
      var parts = d.name.split(/\s+/);
      btn.disabled = true; lbl.textContent = 'Sending…'; say('');
      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var timer = setTimeout(function () { ctrl && ctrl.abort(); }, 15000);
      fetch(CONTACT_ENDPOINT, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify({
          firstName: parts[0], lastName: parts.slice(1).join(' '), email: d.email, subject: d.subject,
          message: (d.subject ? 'Subject: ' + d.subject + '\n\n' : '') + d.message, source: 'yavkrit.in'
        })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        say('Thank you — your message is on its way. I’ll reply soon.', 'ok');
        f.reset();
      }).catch(function () {
        say('Couldn’t send from here right now. <a href="' + esc(mailto(d)) + '">Open it in your email app</a> instead — your message is kept.', 'err', true);
      }).then(function () {
        clearTimeout(timer); btn.disabled = false; lbl.textContent = 'Send message';
      });
    });
  })();

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
