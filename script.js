(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Footer year
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Mobile menu
  var toggle = document.querySelector(".nav__toggle");
  var menu = document.getElementById("menu");
  function closeMenu() {
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    menu.classList.remove("is-open");
  }
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
      menu.classList.toggle("is-open", !open);
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  // Reveal on scroll
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px 12% 0px" }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Fast, reliable in-page scrolling (replaces native smooth scroll, which lagged on this long page)
  var scrollRaf = 0;
  function goTo(y) {
    cancelAnimationFrame(scrollRaf);
    var start = window.scrollY, dist = y - start;
    if (reduceMotion || Math.abs(dist) < 2) { window.scrollTo(0, y); return; }
    var dur = Math.min(650, 280 + Math.abs(dist) * 0.12), t0 = performance.now();
    function stop() { cancelAnimationFrame(scrollRaf); }
    window.addEventListener("wheel", stop, { once: true, passive: true });
    window.addEventListener("touchstart", stop, { once: true, passive: true });
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, start + dist * e);
      if (p < 1) scrollRaf = requestAnimationFrame(step);
    })(t0);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var id = a.getAttribute("href").slice(1);
    var target = id === "" || id === "top" ? null : document.getElementById(id);
    if (id !== "" && id !== "top" && !target) return;
    e.preventDefault();
    var y = target ? Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - 84)) : 0;
    goTo(y);
    if (history.replaceState) history.replaceState(null, "", target ? "#" + id : window.location.pathname + window.location.search);
  });

  // Active nav link while scrolling
  var links = document.querySelectorAll('.nav__menu a[href^="#"]:not(.btn)');
  var sections = Array.prototype.map.call(links, function (a) {
    return document.querySelector(a.getAttribute("href"));
  });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (a) {
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  // Scroll progress bar
  var bar = document.getElementById("progress");
  function onScroll() {
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.transform = "scaleX(" + p + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Typing headline
  var typed = document.getElementById("typed");
  if (typed && !reduceMotion) {
    var phrases = [
      "Zoho CRM Automations",
      "AI Calling Workflows",
      "Claude AI Assistants",
      "Custom Zoho Widgets",
      "CRM-to-CRM Integrations"
    ];
    var pi = 0, ci = phrases[0].length, deleting = true;
    (function tick() {
      var word = phrases[pi];
      if (deleting) {
        ci--;
        if (ci <= 0) { deleting = false; pi = (pi + 1) % phrases.length; word = phrases[pi]; }
      } else {
        ci++;
        if (ci >= word.length) { deleting = true; typed.textContent = word; return void setTimeout(tick, 1700); }
      }
      typed.textContent = phrases[pi].slice(0, Math.max(ci, 0));
      setTimeout(tick, deleting ? 28 : 65);
    })();
  }

  // Skills cloud: tags on a rotating 3D sphere (drag to spin)
  (function skillsCloud() {
    var box = document.getElementById("cloud");
    if (!box || reduceMotion) return;
    var items = Array.prototype.slice.call(box.querySelectorAll("li"));
    var n = items.length;
    if (!n) return;
    box.classList.add("is-3d");

    var pts = items.map(function (_, i) {
      var k = i + 0.5, phi = Math.acos(1 - (2 * k) / n), th = Math.PI * (1 + Math.sqrt(5)) * k;
      return { x: Math.cos(th) * Math.sin(phi), y: Math.sin(th) * Math.sin(phi), z: Math.cos(phi) };
    });

    var rotX = 0.25, rotY = 0, baseX = 0.0012, baseY = 0.0032, velX = baseX, velY = baseY;
    var dragging = false, lastX = 0, lastY = 0, raf = 0, running = false, onScreen = true;

    var widest = 0;
    function measure() {
      widest = 0;
      for (var i = 0; i < n; i++) widest = Math.max(widest, items[i].offsetWidth);
    }
    function render() {
      var w = box.clientWidth, h = box.clientHeight;
      // shrink the whole cloud on small screens, then size the orbit from the widest real tag so nothing is clipped
      var k = Math.min(1, 0.52 + w / 1400), base = 0.5 * k, gain = 0.6 * k;
      var rx = Math.max(w / 2 - (widest / 2) * (base + gain) - 8, w * 0.1);
      var ry = h * 0.42;
      var cx = Math.cos(rotX), sx = Math.sin(rotX), cy = Math.cos(rotY), sy = Math.sin(rotY);
      for (var i = 0; i < n; i++) {
        var p = pts[i];
        var y1 = p.y * cx - p.z * sx, z1 = p.y * sx + p.z * cx;
        var x2 = p.x * cy + z1 * sy, z2 = -p.x * sy + z1 * cy;
        var d = (z2 + 1) / 2;
        var el = items[i];
        el.style.transform = "translate(-50%,-50%) translate(" + (x2 * rx).toFixed(1) + "px," + (y1 * ry).toFixed(1) + "px) scale(" + (base + gain * d).toFixed(3) + ")";
        el.style.opacity = (0.16 + 0.84 * d).toFixed(3);
        el.style.zIndex = String(Math.round(d * 100));
      }
    }
    function tick() {
      if (!dragging) {
        velX += (baseX - velX) * 0.04; velY += (baseY - velY) * 0.04;
        rotX += velX; rotY += velY;
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!running && onScreen && !document.hidden) { running = true; raf = requestAnimationFrame(tick); } }
    function stop() { running = false; cancelAnimationFrame(raf); }

    box.addEventListener("pointerdown", function (e) {
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      box.classList.add("is-dragging");
      if (box.setPointerCapture) box.setPointerCapture(e.pointerId);
    });
    box.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      rotY += dx * 0.006; rotX += dy * 0.006;
      velY = dx * 0.0016; velX = dy * 0.0016;
    });
    function release() { dragging = false; box.classList.remove("is-dragging"); }
    box.addEventListener("pointerup", release);
    box.addEventListener("pointercancel", release);
    function relayout() { measure(); render(); }
    if ("ResizeObserver" in window) new ResizeObserver(relayout).observe(box);
    window.addEventListener("resize", relayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        onScreen ? start() : stop();
      }).observe(box);
    }
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
    measure();
    render();
    start();
  })();

  // Animated network background (hero)
  var canvas = document.getElementById("net");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var hero = canvas.parentElement;
  var nodes = [], w = 0, h = 0, dpr = 1, running = false, raf = 0;
  var pointer = { x: -9999, y: -9999 };
  var LINK = 140;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.max(28, Math.min(85, Math.round((w * h) / 17000)));
    nodes = [];
    for (var i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 1, hot: Math.random() < 0.12
      });
    }
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    var i, j, a, b, dx, dy, d;
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      for (j = i + 1; j < nodes.length; j++) {
        b = nodes[j];
        dx = a.x - b.x; dy = a.y - b.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK) {
          ctx.strokeStyle = "rgba(84,214,187," + (0.22 * (1 - d / LINK)).toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      dx = a.x - pointer.x; dy = a.y - pointer.y; d = Math.sqrt(dx * dx + dy * dy);
      if (d < 170) {
        ctx.strokeStyle = "rgba(249,115,22," + (0.4 * (1 - d / 170)).toFixed(3) + ")";
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
      }
    }
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      ctx.fillStyle = a.hot ? "rgba(249,115,22,0.95)" : "rgba(84,214,187,0.85)";
      ctx.beginPath(); ctx.arc(a.x, a.y, a.hot ? a.r + 0.8 : a.r, 0, 6.2832); ctx.fill();
    }
  }

  function step() {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    }
    draw();
    raf = requestAnimationFrame(step);
  }
  function start() { if (!running && !reduceMotion) { running = true; raf = requestAnimationFrame(step); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  resize();
  window.addEventListener("resize", function () { stop(); resize(); if (visible) start(); });
  hero.addEventListener("pointermove", function (e) {
    var r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
  });
  hero.addEventListener("pointerleave", function () { pointer.x = pointer.y = -9999; });

  var visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      visible ? start() : stop();
    }).observe(hero);
  } else { start(); }
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : (visible && start()); });
  start();
})();
