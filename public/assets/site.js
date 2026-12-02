/*
  kevinpi.dev: scroll behaviour.

  The page is complete without this file. It only adds motion, and every part
  of it is paired with a block in assets/style.css ("Motion" and "Pinned bar").

  0  let pictures and maps wipe in the first time they are scrolled to
     and run the two arrow buttons on the strip of photographs
  1  measure the top of the page, so it can hold still while the rest slides over
  2  publish two numbers while scrolling: --cover and --progress
  3  show the pinned bar and mark the section being read
*/

// ------------------------------------------------------------------ 0
// Each picture marked "reveal" that starts below the window is hidden until it
// is scrolled to, then wipes in (and a map's pin drops). Pictures already on
// screen are left alone, so nothing visible ever blinks out. If this script
// never runs, or the reader asks for less motion, nothing is hidden at all.
(function () {
  "use strict";

  var pictures = document.querySelectorAll(".reveal");
  var wantsLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var waiting = [];
  var checkQueued = false;

  if (!pictures.length || wantsLessMotion) {
    return;
  }

  for (var i = 0; i < pictures.length; i++) {
    if (pictures[i].getBoundingClientRect().top > window.innerHeight) {
      pictures[i].classList.add("is-waiting");
      waiting.push(pictures[i]);
    }
  }

  // Wait for the image itself, so the wipe uncovers a picture and not a gap.
  // The timer is a backstop for an image that is slow or fails.
  function show(picture) {
    var image = picture.querySelector("img");
    var shown = false;

    function reveal() {
      if (!shown) {
        shown = true;
        picture.classList.remove("is-waiting");
      }
    }

    if (!image || image.complete) {
      reveal();
      return;
    }
    image.addEventListener("load", reveal, { once: true });
    image.addEventListener("error", reveal, { once: true });
    window.setTimeout(reveal, 1500);
  }

  // A picture is shown once its top edge is in the lower part of the window.
  // (Measured by hand because a fully clipped element never counts as
  // "intersecting" for an IntersectionObserver.)
  function check() {
    checkQueued = false;
    var line = window.innerHeight * 0.88;

    waiting = waiting.filter(function (picture) {
      if (picture.getBoundingClientRect().top < line) {
        show(picture);
        return false;
      }
      return true;
    });

    if (!waiting.length) {
      window.removeEventListener("scroll", queueCheck);
      window.removeEventListener("resize", queueCheck);
    }
  }

  function queueCheck() {
    if (!checkQueued) {
      checkQueued = true;
      window.requestAnimationFrame(check);
    }
  }

  window.addEventListener("scroll", queueCheck, { passive: true });
  window.addEventListener("resize", queueCheck);
})();

// The strip of photographs scrolls sideways on its own. These two buttons move
// it by most of its width at a time, and go quiet at either end. They are
// hidden in the page until this runs, so there is never a dead button.
(function () {
  "use strict";

  var strip = document.querySelector(".strip");
  var buttons = document.querySelectorAll(".strip-buttons button");
  var wantsLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var updateQueued = false;

  if (!strip || !buttons.length) {
    return;
  }

  // Which buttons still lead somewhere? "aria-disabled" is used and not
  // "disabled", so a button keeps keyboard focus when it reaches the end.
  function update() {
    updateQueued = false;
    var furthest = strip.scrollWidth - strip.clientWidth;

    for (var i = 0; i < buttons.length; i++) {
      var direction = Number(buttons[i].getAttribute("data-slide"));
      var atEnd = direction < 0 ? strip.scrollLeft <= 1 : strip.scrollLeft >= furthest - 1;
      buttons[i].setAttribute("aria-disabled", atEnd ? "true" : "false");
    }
  }

  function queueUpdate() {
    if (!updateQueued) {
      updateQueued = true;
      window.requestAnimationFrame(update);
    }
  }

  function slide(event) {
    var button = event.currentTarget;
    if (button.getAttribute("aria-disabled") === "true") {
      return;
    }
    strip.scrollBy({
      left: Number(button.getAttribute("data-slide")) * strip.clientWidth * 0.85,
      behavior: wantsLessMotion ? "auto" : "smooth"
    });
  }

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", slide);
  }

  strip.addEventListener("scroll", queueUpdate, { passive: true });
  window.addEventListener("resize", queueUpdate);
  window.addEventListener("load", queueUpdate);

  buttons[0].parentNode.hidden = false;
  update();
})();

(function () {
  "use strict";

  var root = document.documentElement;
  var hero = document.querySelector(".hero");
  var bar = document.querySelector(".bar");

  // Pages without the big header (the 404 page) have nothing to do here.
  if (!hero || !bar) {
    return;
  }

  var prefersLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sections = document.querySelectorAll("main .section");
  var barList = bar.querySelector("ul");
  var barLinks = bar.querySelectorAll("li a");

  var heroHeight = hero.offsetHeight;
  var isPinned = false;
  var currentId = null;
  var frameQueued = false;

  // ---------------------------------------------------------------- 1
  // The stylesheet pins the top of the page with "position: sticky" and needs
  // to know how tall it is. Measure it now and again whenever it changes
  // (window resized, fonts loaded, phone rotated).
  function measureHero() {
    heroHeight = hero.offsetHeight;
    root.style.setProperty("--hero-h", heroHeight + "px");
    update();
  }

  if ("ResizeObserver" in window) {
    new ResizeObserver(measureHero).observe(hero);
  }

  // The links at the top can still take keyboard focus while they are covered.
  // If that happens, scroll back up so the focused link can be seen.
  hero.addEventListener("focusin", function (event) {
    if (event.target.matches(":focus-visible")) {
      window.scrollTo(0, 0);
    }
  });

  // ---------------------------------------------------------------- 2 and 3
  function update() {
    frameQueued = false;

    var scrolled = window.scrollY;
    var windowHeight = window.innerHeight;

    // --progress: 0 at the top of the page, 1 at the very bottom. Only the bar
    // uses it, so it is set on the bar and nothing else has to be restyled.
    var scrollable = Math.max(1, root.scrollHeight - windowHeight);
    var progress = Math.min(1, Math.max(0, scrolled / scrollable));
    bar.style.setProperty("--progress", progress.toFixed(4));

    // --cover: 0 while the top of the page is untouched, 1 once it is fully
    // covered. If the window is shorter than the top of the page, the top
    // scrolls for a while first, so start counting only once it holds still.
    if (!prefersLessMotion) {
      var scrollBeforeHold = Math.max(0, heroHeight - windowHeight);
      var coverDistance = Math.max(1, heroHeight - scrollBeforeHold);
      var cover = (scrolled - scrollBeforeHold) / coverDistance;
      cover = Math.min(1, Math.max(0, cover));
      hero.style.setProperty("--cover", cover.toFixed(3));
    }

    // The bar appears as the sliding page reaches the strip the bar will
    // occupy, so a jump to the first section never leaves a sliver of the
    // name showing above it.
    var shouldPin = scrolled >= heroHeight - bar.offsetHeight - 1;
    if (shouldPin !== isPinned) {
      isPinned = shouldPin;
      root.classList.toggle("is-pinned", isPinned);
      bar.inert = !isPinned;
    }

    // The section being read is the last one whose top edge has passed a line
    // 40% of the way down the window.
    var readingLine = windowHeight * 0.4;
    var readingId = null;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= readingLine) {
        readingId = sections[i].id;
      }
    }
    markSection(readingId, false);
  }

  // Move the marker on the pinned bar to the link for this section.
  function markSection(id, force) {
    if (id === currentId && !force) {
      return;
    }
    currentId = id;

    var currentLink = null;
    for (var i = 0; i < barLinks.length; i++) {
      var link = barLinks[i];
      if (id && link.getAttribute("href") === "#" + id) {
        link.setAttribute("aria-current", "true");
        currentLink = link;
      } else {
        link.removeAttribute("aria-current");
      }
    }

    if (currentLink) {
      barList.style.setProperty("--marker-x", currentLink.offsetLeft + "px");
      barList.style.setProperty("--marker-w", currentLink.offsetWidth + "px");
    } else {
      barList.style.setProperty("--marker-w", "0px");
    }
  }

  // Scroll events can fire many times per frame. Do the work once per frame.
  window.addEventListener("scroll", function () {
    if (!frameQueued) {
      frameQueued = true;
      window.requestAnimationFrame(update);
    }
  }, { passive: true });

  // After a resize the links on the bar have moved, so place the marker again.
  window.addEventListener("resize", function () {
    measureHero();
    markSection(currentId, true);
  });

  measureHero();
})();
