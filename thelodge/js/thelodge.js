/* The lantern glows on. The poster is lit at rest; this dims the lantern and
   the windows for a moment after load and lets them fade back up. If the fade
   never runs (a background tab, a frozen timeline), the second timer switches
   the transition off, so the stand always ends up lit. With reduced motion
   nothing is dimmed at all. */
(function () {
  var scene = document.querySelector(".scene");
  if (!scene) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  scene.classList.add("dim");
  setTimeout(function () { scene.classList.remove("dim"); }, 900);
  setTimeout(function () { scene.classList.add("settled"); }, 3200);
})();

/* Bigfoot looks in from the edge, then ducks away. First visit waits
   20–40s, later peeks 45–90s apart, four times at most. ?bigfoot=now
   only shortens the first wait, for a check. Reduced motion never runs. */
(function () {
  var el = document.querySelector(".bf-peek");
  if (!el) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var MAX = 4;
  var PEEK_MS = 600;
  var DUCK_MS = 500;
  var count = 0;
  var waitTimer = null;
  var phaseTimer = null;
  var due = 0;
  var remaining = 0;
  var showing = false;
  var paused = false;

  function rand(min, max) { return min + Math.random() * (max - min); }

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

  function place() {
    var edges = ["left", "right", "bottom"];
    var edge = edges[Math.floor(Math.random() * edges.length)];
    var h = el.offsetHeight || 84;
    var w = el.offsetWidth || 70;
    var vh = window.innerHeight;
    var vw = window.innerWidth;
    var topMin = Math.max(0, headerFloor() + 12);
    var topMax = vh - h - 12;
    if (topMax < topMin) topMax = topMin;
    el.style.right = "auto";
    el.style.bottom = "auto";
    if (edge === "bottom") {
      var leftMax = Math.max(8, vw - w - 8);
      el.style.left = (8 + Math.random() * (leftMax - 8)) + "px";
      el.style.top = (vh - h) + "px";
      el.style.setProperty("--bf-hide-x", "0px");
      el.style.setProperty("--bf-hide-y", "115%");
      el.style.setProperty("--bf-show-x", "0px");
      el.style.setProperty("--bf-show-y", "34%");
      el.style.setProperty("--bf-rot", "-4deg");
      el.style.setProperty("--bf-tilt", "6deg");
    } else if (edge === "right") {
      el.style.left = (vw - w) + "px";
      el.style.top = (topMin + Math.random() * (topMax - topMin)) + "px";
      el.style.setProperty("--bf-hide-x", "115%");
      el.style.setProperty("--bf-hide-y", "0px");
      el.style.setProperty("--bf-show-x", "32%");
      el.style.setProperty("--bf-show-y", "0px");
      el.style.setProperty("--bf-rot", "7deg");
      el.style.setProperty("--bf-tilt", "-7deg");
    } else {
      el.style.left = "0px";
      el.style.top = (topMin + Math.random() * (topMax - topMin)) + "px";
      el.style.setProperty("--bf-hide-x", "-115%");
      el.style.setProperty("--bf-hide-y", "0px");
      el.style.setProperty("--bf-show-x", "-32%");
      el.style.setProperty("--bf-show-y", "0px");
      el.style.setProperty("--bf-rot", "-7deg");
      el.style.setProperty("--bf-tilt", "7deg");
    }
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
    requestAnimationFrame(function () {
      el.classList.add("bf-go");
      requestAnimationFrame(function () {
        if (!showing) return;
        el.classList.add("bf-in");
        clearPhase();
        phaseTimer = setTimeout(function () {
          el.classList.add("bf-hold");
          phaseTimer = setTimeout(function () { duck(false); }, rand(1500, 2500));
        }, PEEK_MS);
      });
    });
  }

  function duck(fast) {
    if (!showing) return;
    clearPhase();
    el.classList.remove("bf-in", "bf-hold");
    if (fast) el.classList.add("bf-fast");
    el.classList.add("bf-out");
    phaseTimer = setTimeout(function () {
      showing = false;
      el.classList.remove("bf-go", "bf-in", "bf-hold", "bf-out", "bf-fast");
      if (!paused && count < MAX) arm(rand(45000, 90000));
    }, fast ? 200 : DUCK_MS);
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
    if (!showing && count < MAX) arm(remaining > 0 ? remaining : rand(45000, 90000));
    remaining = 0;
  });

  var now = /(?:\?|&)bigfoot=now(?:&|$)/.test(location.search);
  arm(now ? 400 : rand(20000, 40000));
})();
