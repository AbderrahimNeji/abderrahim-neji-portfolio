(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el, i) {
      if (el.closest(".hero")) {
        el.style.transitionDelay = Math.min(i * 90, 540) + "ms";
        setTimeout(function () { el.classList.add("is-visible"); }, 30);
        return;
      }
      el.style.transitionDelay = Math.min((i % 4) * 70, 210) + "ms";
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- header state, progress bar, current section ---------- */
  var header = document.querySelector(".site-header");
  var bar = document.querySelector(".scroll-progress span");
  var navLinks = document.querySelectorAll(".nav-links a");
  var sections = Array.prototype.map.call(navLinks, function (a) {
    return document.querySelector(a.getAttribute("href"));
  });

  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    if (header) header.classList.toggle("scrolled", y > 20);
    var current = -1;
    sections.forEach(function (s, i) {
      if (s && s.getBoundingClientRect().top < window.innerHeight * 0.35) current = i;
    });
    navLinks.forEach(function (a, i) { a.classList.toggle("is-current", i === current); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile drawer closes on link click ---------- */
  var drawer = document.querySelector(".nav-drawer");
  if (drawer) {
    drawer.addEventListener("click", function (e) {
      if (e.target.tagName === "A") drawer.removeAttribute("open");
    });
    document.addEventListener("click", function (e) {
      if (drawer.hasAttribute("open") && !drawer.contains(e.target)) drawer.removeAttribute("open");
    });
  }

  /* ---------- rotating headline word ---------- */
  var rot = document.querySelector("[data-rotate]");
  if (rot && !reduce) {
    var words = rot.getAttribute("data-rotate").split("|");
    var wi = 0;
    setInterval(function () {
      rot.style.transition = "opacity .35s, transform .35s";
      rot.style.opacity = "0";
      rot.style.transform = "translateY(8px)";
      setTimeout(function () {
        wi = (wi + 1) % words.length;
        rot.textContent = words[wi];
        rot.style.opacity = "1";
        rot.style.transform = "none";
      }, 350);
    }, 2800);
  }

  /* ---------- project filters ---------- */
  var filters = document.querySelectorAll(".filter");
  var cards = document.querySelectorAll(".project-grid .card");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filters.forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      cards.forEach(function (card) {
        var cats = (card.getAttribute("data-cat") || "").split(" ");
        var show = f === "all" || cats.indexOf(f) !== -1;
        card.classList.toggle("is-hidden", !show);
        if (show) card.classList.add("is-visible");
      });
    });
  });

  /* ---------- case-study dialogs ---------- */
  document.querySelectorAll("[data-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var d = document.getElementById(btn.getAttribute("data-open"));
      if (d && typeof d.showModal === "function") d.showModal();
    });
  });
  document.querySelectorAll(".case-dialog").forEach(function (d) {
    d.addEventListener("click", function (e) {
      if (e.target === d || e.target.closest("[data-close]")) d.close();
    });
  });

  /* ---------- neural background ---------- */
  var canvas = document.getElementById("neural-canvas");
  if (!canvas || reduce) return;
  var ctx = canvas.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var nodes = [];
  var w = 0, h = 0, raf = 0, running = true;
  var mouse = { x: -9999, y: -9999 };

  function resize() {
    var r = canvas.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.round(Math.min(70, (w * h) / 16000));
    nodes = [];
    for (var i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.6 + 0.8,
        c: Math.random() < 0.6 ? "34,211,238" : (Math.random() < 0.5 ? "76,141,255" : "139,124,255")
      });
    }
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;
      for (var j = i + 1; j < nodes.length; j++) {
        var b = nodes[j];
        var dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
        if (d < 15000) {
          ctx.strokeStyle = "rgba(76,141,255," + (0.16 * (1 - d / 15000)) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      var mx = a.x - mouse.x, my = a.y - mouse.y, md = mx * mx + my * my;
      if (md < 26000) {
        ctx.strokeStyle = "rgba(34,211,238," + (0.35 * (1 - md / 26000)) + ")";
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = "rgba(" + a.c + ",0.85)";
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
    if (running) raf = requestAnimationFrame(frame);
  }

  resize();
  frame();
  window.addEventListener("resize", function () { resize(); });
  canvas.parentElement.addEventListener("pointermove", function (e) {
    var r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  canvas.parentElement.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; });

  var heroIo = new IntersectionObserver(function (entries) {
    var vis = entries[0].isIntersecting;
    if (vis && !running) { running = true; frame(); }
    if (!vis) { running = false; cancelAnimationFrame(raf); }
  });
  heroIo.observe(canvas);
})();
