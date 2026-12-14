/* ==========================================================
   Novena Hospital - shared scripts for every page (no jQuery)
   Each block only runs if its elements exist on the page.
   ========================================================== */
(function () {
  "use strict";

  // Change this one number to update every WhatsApp form on the site
  var WHATSAPP_NUMBER = "919876543210";

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Swipe helper ---------- */
  function addSwipe(el, onLeft, onRight) {
    if (!el) return;
    var startX = 0, startY = 0;
    el.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) onLeft(); else onRight(); }
    });
  }

  /* ---------- Sticky navbar + back to top ---------- */
  var navbar = $("#navbar");
  var backTop = $("#backTop");
  function onScroll() {
    var y = window.scrollY;
    if (navbar) navbar.classList.toggle("scrolled", y > 40);
    if (backTop) backTop.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (backTop) backTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- Side navigation drawer ---------- */
  var toggle = $("#navToggle");
  var sideNav = $("#sideNav");
  function openNav() {
    document.body.classList.add("side-open", "no-scroll");
    toggle.setAttribute("aria-expanded", "true");
    sideNav.setAttribute("aria-hidden", "false");
    $$(".side-links > a, .side-drop-btn").forEach(function (el, i) {
      el.style.transitionDelay = (0.1 + i * 0.05) + "s";
    });
  }
  function closeNav() {
    if (!sideNav) return;
    document.body.classList.remove("side-open", "no-scroll");
    toggle.setAttribute("aria-expanded", "false");
    sideNav.setAttribute("aria-hidden", "true");
    $$(".side-links > a, .side-drop-btn").forEach(function (el) { el.style.transitionDelay = "0s"; });
  }
  if (toggle && sideNav) {
    toggle.addEventListener("click", openNav);
    $("#sideClose").addEventListener("click", closeNav);
    $("#sideOverlay").addEventListener("click", closeNav);
    $$(".side-nav a").forEach(function (a) { a.addEventListener("click", closeNav); });
    $$(".side-drop-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { btn.parentElement.classList.toggle("open"); });
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 991) closeNav(); });
  }

  /* ---------- Hero slider (home) ---------- */
  var slides = $$("#heroSlides .slide");
  var dotsWrap = $("#heroDots");
  if (slides.length && dotsWrap) {
    var current = 0, timer;
    slides.forEach(function (_, i) {
      var b = document.createElement("button");
      b.setAttribute("aria-label", "Go to slide " + (i + 1));
      if (i === 0) b.className = "active";
      b.addEventListener("click", function () { goTo(i); restart(); });
      dotsWrap.appendChild(b);
    });
    var dots = $$("button", dotsWrap);
    var goTo = function (i) {
      slides[current].classList.remove("active");
      dots[current].classList.remove("active");
      current = (i + slides.length) % slides.length;
      void slides[current].offsetWidth; // restart text animation
      slides[current].classList.add("active");
      dots[current].classList.add("active");
    };
    var restart = function () { clearInterval(timer); timer = setInterval(function () { goTo(current + 1); }, 6000); };
    $("#heroPrev").addEventListener("click", function () { goTo(current - 1); restart(); });
    $("#heroNext").addEventListener("click", function () { goTo(current + 1); restart(); });
    addSwipe($(".hero"), function () { goTo(current + 1); restart(); }, function () { goTo(current - 1); restart(); });
    restart();
  }

  /* ---------- Testimonial slider ---------- */
  var track = $("#tTrack");
  if (track) {
    var cards = $$(".t-card", track);
    var tDots = $("#tDots");
    var tIndex = 0, tTimer, resizeT;
    var perView = function () { return window.innerWidth <= 767 ? 1 : window.innerWidth <= 991 ? 2 : 3; };
    var maxIndex = function () { return Math.max(0, cards.length - perView()); };
    var tGo = function (i) {
      var max = maxIndex();
      tIndex = i > max ? 0 : i < 0 ? max : i;
      track.style.transform = "translateX(-" + (tIndex * 100 / perView()) + "%)";
      $$("button", tDots).forEach(function (d, n) { d.classList.toggle("active", n === tIndex); });
    };
    var buildTDots = function () {
      tDots.innerHTML = "";
      for (var i = 0; i <= maxIndex(); i++) {
        (function (n) {
          var b = document.createElement("button");
          b.setAttribute("aria-label", "Testimonial " + (n + 1));
          b.addEventListener("click", function () { tGo(n); tRestart(); });
          tDots.appendChild(b);
        })(i);
      }
      tGo(Math.min(tIndex, maxIndex()));
    };
    var tRestart = function () { clearInterval(tTimer); tTimer = setInterval(function () { tGo(tIndex + 1); }, 5000); };
    addSwipe($("#tSlider"), function () { tGo(tIndex + 1); tRestart(); }, function () { tGo(tIndex - 1); tRestart(); });
    window.addEventListener("resize", function () { clearTimeout(resizeT); resizeT = setTimeout(buildTDots, 150); });
    buildTDots();
    tRestart();
  }

  /* ---------- Counters + skill bars + scroll reveal ---------- */
  function animateCount(el) {
    var target = +el.dataset.target, start = null, dur = 1800;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step); else el.textContent = target;
    }
    requestAnimationFrame(step);
  }
  function reveal(el) {
    if (el.classList.contains("count")) animateCount(el);
    else if (el.classList.contains("bar-fill")) el.style.width = el.dataset.width;
    else el.classList.add("in");
  }
  var watched = $$(".reveal, .count, .bar-fill");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        reveal(e.target);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    watched.forEach(function (el, i) {
      if (el.classList.contains("reveal")) el.style.transitionDelay = ((i % 4) * 0.08) + "s";
      io.observe(el);
    });
  } else {
    watched.forEach(reveal);
  }

  /* ---------- Filter buttons (gallery, doctors) ---------- */
  $$(".filter-btns").forEach(function (group) {
    var items = $$("[data-cat]", $(group.dataset.target));
    $$("button", group).forEach(function (btn) {
      btn.addEventListener("click", function () {
        $$("button", group).forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        var f = btn.dataset.filter;
        items.forEach(function (it) {
          var cats = it.dataset.cat.split(" ");
          it.classList.toggle("hide", f !== "all" && cats.indexOf(f) === -1);
        });
      });
    });
  });

  /* ---------- Gallery lightbox ---------- */
  var lb = $("#lightbox");
  if (lb) {
    var gItems = $$("#galleryGrid .g-item"), lbImg = $("#lbImg"), lbIndex = 0;
    var visibleItems = function () { return gItems.filter(function (it) { return !it.classList.contains("hide"); }); };
    var showLb = function (i) {
      var list = visibleItems();
      lbIndex = (i + list.length) % list.length;
      lbImg.src = list[lbIndex].getAttribute("href");
      lbImg.alt = list[lbIndex].querySelector("img").alt;
    };
    var closeLb = function () { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll"); };
    gItems.forEach(function (it) {
      it.addEventListener("click", function (e) {
        e.preventDefault();
        showLb(visibleItems().indexOf(it));
        lb.classList.add("open"); lb.setAttribute("aria-hidden", "false");
        document.body.classList.add("no-scroll");
      });
    });
    $("#lbClose").addEventListener("click", closeLb);
    $("#lbPrev").addEventListener("click", function () { showLb(lbIndex - 1); });
    $("#lbNext").addEventListener("click", function () { showLb(lbIndex + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    addSwipe(lb, function () { showLb(lbIndex + 1); }, function () { showLb(lbIndex - 1); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLb();
      if (!lb.classList.contains("open")) return;
      if (e.key === "ArrowRight") showLb(lbIndex + 1);
      if (e.key === "ArrowLeft") showLb(lbIndex - 1);
    });
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });

  /* ---------- FAQ accordion ---------- */
  var accItems = $$(".acc-item");
  function setAcc(item, open) {
    var body = $(".acc-body", item);
    item.classList.toggle("open", open);
    body.style.maxHeight = open ? body.scrollHeight + "px" : "0px";
  }
  accItems.forEach(function (item) {
    if (item.classList.contains("open")) setAcc(item, true);
    $(".acc-btn", item).addEventListener("click", function () {
      var willOpen = !item.classList.contains("open");
      accItems.forEach(function (o) { setAcc(o, false); });
      setAcc(item, willOpen);
    });
  });

  /* ---------- Form validation helper ---------- */
  function validate(form) {
    var ok = true;
    $$("[required]", form).forEach(function (f) {
      var v = f.value.trim();
      var bad = !v ||
        (f.pattern && !new RegExp("^(?:" + f.pattern + ")$").test(v)) ||
        (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
      f.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    return ok;
  }
  function setMsg(form, cls, text) {
    var m = $(".form-msg", form);
    if (m) { m.className = "form-msg " + cls; m.textContent = text; }
  }
  $$("form input, form select, form textarea").forEach(function (f) {
    f.addEventListener("input", function () { f.classList.remove("invalid"); });
  });
  $$("input[type=date]").forEach(function (d) { d.min = new Date().toISOString().split("T")[0]; });

  /* ---------- WhatsApp forms (appointment, contact) ---------- */
  $$("form[data-wa-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(form)) { setMsg(form, "err", "Please fill all required fields correctly."); return; }
      var lines = ["*" + form.dataset.waForm + "*"];
      $$("[name]", form).forEach(function (f) {
        if (!f.value.trim()) return;
        var label = f.dataset.label || f.name.charAt(0).toUpperCase() + f.name.slice(1);
        lines.push(label + ": " + f.value.trim());
      });
      setMsg(form, "ok", "Thank you! Opening WhatsApp to send your request...");
      window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n")), "_blank");
      form.reset();
      if (form.dataset.redirect) setTimeout(function () { location.href = form.dataset.redirect; }, 600);
    });
  });

  /* ---------- Simple local-only forms (comments, search, newsletter) ---------- */
  $$("form[data-local-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(form)) { setMsg(form, "err", "Please fill all required fields correctly."); return; }
      setMsg(form, "ok", form.dataset.localForm);
      var btn = $("button[type=submit]", form);
      if (btn && form.classList.contains("newsletter")) btn.textContent = "Subscribed ✓";
      form.reset();
    });
  });

  /* ---------- Footer year ---------- */
  var year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
