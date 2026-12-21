/* Gallery lightbox. Each photograph is a button; the dialog shows the full
   JPEG, with previous and next, and Escape closes it. */
(function () {
  var gallery = document.querySelector("[data-gallery]");
  var dialog = document.getElementById("lightbox");
  if (!gallery || !dialog || typeof dialog.showModal !== "function") return;
  var img = dialog.querySelector(".lightbox-img");
  var prev = dialog.querySelector(".lightbox-prev");
  var next = dialog.querySelector(".lightbox-next");
  var buttons = Array.prototype.slice.call(gallery.querySelectorAll(".gallery-open"));
  var index = 0;

  function show(i) {
    index = (i + buttons.length) % buttons.length;
    var btn = buttons[index];
    img.src = btn.getAttribute("data-full");
    img.alt = btn.getAttribute("data-alt") || "";
  }

  buttons.forEach(function (btn, i) {
    btn.addEventListener("click", function () {
      show(i);
      dialog.showModal();
    });
  });
  prev.addEventListener("click", function () { show(index - 1); });
  next.addEventListener("click", function () { show(index + 1); });
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
  });
})();

/* Bigfoot looks in from the edge, then ducks away. Desktop waits 20–40s
   the first time and 45–90s after that. Phones and touch screens wait
   6–12s, then 30–60s. Four peeks at most. ?bigfoot=now only shortens the
   first wait. Reduced motion still shows him, with a fade and no slide. */
(function () {
  var el = document.querySelector(".bf-peek");
  if (!el) return;

  var calm = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (calm) el.classList.add("bf-calm");

  var MAX = 4;
  var count = 0;
  var waitTimer = null;
  var phaseTimer = null;
  var due = 0;
  var remaining = 0;
  var showing = false;
  var paused = false;
  var anchor = null;
  var hideT = "translate3d(-120%, 0px, 0px)";
  var showT = hideT;
  var fixedBroken = false;
  var fixedChecked = false;

  function rand(min, max) { return min + Math.random() * (max - min); }

  function phone() {
    var mq = window.matchMedia;
    if (!mq) return window.innerWidth < 768;
    return mq("(pointer: coarse)").matches || mq("(max-width: 47.99rem)").matches;
  }

  function laterDelay() {
    return phone() ? rand(30000, 60000) : rand(45000, 90000);
  }

  function clearWait() {
    if (waitTimer) { clearTimeout(waitTimer); waitTimer = null; }
  }
  function clearPhase() {
    if (phaseTimer) { clearTimeout(phaseTimer); phaseTimer = null; }
  }

  function headerFloor() {
    var bar = document.querySelector(".topbar");
    var home = document.querySelector(".fg-home");
    var floor = 0;
    if (home) floor = Math.max(floor, home.getBoundingClientRect().bottom);
    if (bar) floor = Math.max(floor, bar.getBoundingClientRect().bottom);
    return floor;
  }

  function ctaRects() {
    var nodes = document.querySelectorAll(".hero-actions a, a.navstay, .stay-actions a");
    var out = [];
    var vh = window.innerHeight;
    for (var i = 0; i < nodes.length; i++) {
      var r = nodes[i].getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (r.bottom < 0 || r.top > vh) continue;
      out.push(r);
    }
    return out;
  }

  function hits(rect, ctas) {
    for (var i = 0; i < ctas.length; i++) {
      var c = ctas[i];
      if (rect.r > c.left - 8 && rect.l < c.right + 8 && rect.b > c.top - 8 && rect.t < c.bottom + 8) return true;
    }
    return false;
  }

  function onPin() {
    if (showing) stick(false);
  }

  function bindPin(on) {
    var fn = on ? "addEventListener" : "removeEventListener";
    window[fn]("scroll", onPin);
    window[fn]("resize", onPin);
    if (window.visualViewport) {
      window.visualViewport[fn]("scroll", onPin);
      window.visualViewport[fn]("resize", onPin);
    }
  }

  function stick(measure) {
    if (!anchor) return;
    var sx = window.pageXOffset || 0;
    var sy = window.pageYOffset || 0;
    el.style.left = anchor.left + "px";
    el.style.top = anchor.top + "px";
    /* At scroll 0 a broken fixed element looks the same as a real one,
       so keep checking until the page has actually moved. */
    if (measure && (!fixedChecked || (!fixedBroken && (sy > 4 || sx > 4)))) {
      var saved = el.style.transform;
      el.style.transform = "none";
      void el.offsetWidth;
      var dy = el.getBoundingClientRect().top - anchor.top;
      if (Math.abs(dy) > 4) fixedBroken = true;
      if (fixedBroken || sy > 4 || sx > 4) fixedChecked = true;
      el.style.transform = saved;
    }
    if (fixedBroken) {
      el.style.left = (anchor.left + sx) + "px";
      el.style.top = (anchor.top + sy) + "px";
    }
  }

  function place() {
    var narrow = phone();
    var off = narrow ? 0.18 : 0.32;
    var h = el.offsetHeight || (narrow ? 110 : 124);
    var w = el.offsetWidth || (narrow ? 93 : 104);
    var vh = window.innerHeight;
    var vw = window.innerWidth;
    var floor = Math.max(0, headerFloor() + 12);
    var ctas = ctaRects();
    var edges = ["left", "right", "bottom"];
    var choice = null;
    var attempt;
    for (attempt = 0; attempt < 12; attempt++) {
      var edge = edges[Math.floor(Math.random() * edges.length)];
      var topMax = Math.max(floor, vh - h - 12);
      var left = 0;
      var top = floor;
      var vis;
      if (edge === "bottom") {
        var leftMax = Math.max(8, vw - w - 8);
        left = 8 + Math.random() * (leftMax - 8);
        top = vh - h;
        vis = { l: left, t: top + off * h, r: left + w, b: Math.min(vh, top + h) };
      } else if (edge === "right") {
        left = vw - w;
        top = floor + Math.random() * (topMax - floor);
        vis = { l: left + off * w, t: top, r: Math.min(vw, left + off * w + w), b: top + h };
      } else {
        edge = "left";
        left = 0;
        top = floor + Math.random() * (topMax - floor);
        vis = { l: 0, t: top, r: w - off * w, b: top + h };
      }
      if (vis.t < floor - 1) continue;
      if (!hits(vis, ctas)) {
        choice = { edge: edge, left: left, top: top, off: off };
        break;
      }
    }
    if (!choice) {
      choice = { edge: "left", left: 0, top: Math.max(floor, vh * 0.55), off: off };
    }

    var pct = Math.round(choice.off * 100);
    if (calm) {
      if (choice.edge === "left") choice.left = -choice.off * w;
      else if (choice.edge === "right") choice.left = choice.left + choice.off * w;
      else choice.top = choice.top + choice.off * h;
      hideT = "none";
      showT = "none";
    } else if (choice.edge === "bottom") {
      hideT = "translate3d(0px, 115%, 0px) rotate(0deg)";
      showT = "translate3d(0px, " + pct + "%, 0px) rotate(0deg)";
    } else if (choice.edge === "right") {
      hideT = "translate3d(115%, 0px, 0px) rotate(7deg)";
      showT = "translate3d(" + pct + "%, 0px, 0px) rotate(7deg)";
    } else {
      hideT = "translate3d(-115%, 0px, 0px) rotate(-7deg)";
      showT = "translate3d(-" + pct + "%, 0px, 0px) rotate(-7deg)";
    }
    el.style.setProperty("--bf-tilt", choice.edge === "right" ? "-7deg" : "7deg");
    anchor = { left: choice.left, top: choice.top };
    el.style.right = "auto";
    el.style.bottom = "auto";
    stick(true);
  }

  function arm(ms) {
    clearWait();
    if (count >= MAX || paused) return;
    due = Date.now() + ms;
    remaining = ms;
    waitTimer = setTimeout(startPeek, ms);
  }

  function startPeek() {
    waitTimer = null;
    remaining = 0;
    if (paused || showing || count >= MAX) return;
    count += 1;
    showing = true;
    el.classList.remove("bf-go", "bf-in", "bf-hold", "bf-out", "bf-fast");
    place();
    el.style.transition = "none";
    el.style.transform = hideT;
    void el.offsetWidth;
    el.style.transition = "";
    el.classList.add("bf-go");
    void el.offsetWidth;
    if (!showing) return;
    el.classList.add("bf-in");
    el.style.transform = showT;
    bindPin(true);
    clearPhase();
    phaseTimer = setTimeout(function () {
      if (!calm) el.classList.add("bf-hold");
      phaseTimer = setTimeout(function () { duck(false); }, rand(1500, 2500));
    }, calm ? 400 : 600);
  }

  function duck(fast) {
    if (!showing) return;
    clearPhase();
    el.classList.remove("bf-in", "bf-hold");
    if (fast) el.classList.add("bf-fast");
    el.classList.add("bf-out");
    el.style.transform = hideT;
    phaseTimer = setTimeout(function () {
      showing = false;
      bindPin(false);
      el.classList.remove("bf-go", "bf-in", "bf-hold", "bf-out", "bf-fast");
      el.style.transition = "none";
      el.style.transform = hideT;
      if (!paused && count < MAX) arm(laterDelay());
    }, fast ? 200 : (calm ? 400 : 500));
  }

  el.addEventListener("pointerdown", function () {
    if (!showing || !el.classList.contains("bf-in")) return;
    duck(true);
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      paused = true;
      if (waitTimer) {
        remaining = Math.max(0, due - Date.now());
        clearWait();
      }
      if (showing) duck(true);
      return;
    }
    paused = false;
    if (!showing && count < MAX) arm(remaining > 0 ? remaining : laterDelay());
    remaining = 0;
  });

  var now = /(?:\?|&)bigfoot=now(?:&|$)/.test(location.search);
  arm(now ? 400 : (phone() ? rand(6000, 12000) : rand(20000, 40000)));
})();
