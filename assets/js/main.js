/* Hussain Saeed portfolio — vanilla JS, no dependencies.
   Reveal-on-scroll, portfolio filter + lightbox, subtle parallax,
   hover tilt, mobile menu, header state, cursor ring.
   Everything respects prefers-reduced-motion and degrades without JS. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var cfg = window.SITE_CONFIG || {};

  /* Centralised Upwork URL (HTML already carries it for no-JS) */
  if (cfg.UPWORK_URL) {
    document.querySelectorAll("[data-upwork]").forEach(function (a) { a.href = cfg.UPWORK_URL; });
  }
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* Header state + reading progress */
  var header = document.querySelector(".site-header");
  var bar = document.getElementById("progressBar");
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (y < 300) document.querySelectorAll(".site-nav a.is-current").forEach(function (a) { a.classList.remove("is-current"); });
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var btn = document.getElementById("menuBtn");
  var menu = document.getElementById("mobileMenu");
  function setMenu(open) {
    if (!btn || !menu) return;
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    document.body.classList.toggle("menu-open", open); /* header flips to plum-menu colours */
    if (open) { var f = menu.querySelector("a"); if (f) f.focus(); }
  }
  if (btn && menu) {
    btn.addEventListener("click", function () { setMenu(menu.hidden); });
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) { setMenu(false); btn.focus(); }
    });
  }

  /* Scroll reveal */
  var revealEls = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en, i) {
        if (en.isIntersecting) {
          en.target.style.transitionDelay = Math.min(i * 70, 280) + "ms";
          en.target.classList.add("is-in");
          setTimeout(function () { en.target.style.transitionDelay = ""; }, 1500);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* Current section in nav */
  var navLinks = {};
  document.querySelectorAll(".site-nav a").forEach(function (a) { navLinks[a.getAttribute("href")] = a; });
  if ("IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.values(navLinks).forEach(function (a) { a.classList.remove("is-current"); });
        var a = navLinks["#" + en.target.id];
        if (a) a.classList.add("is-current");
      });
    }, { rootMargin: "-38% 0px -55% 0px" });
    ["video-ads", "campaigns", "services", "pricing", "cases", "process", "about", "faq", "contact"].forEach(function (id) {
      var s = document.getElementById(id); if (s) so.observe(s);
    });
  }

  /* Portfolio filter */
  var grid = document.getElementById("workGrid");
  var status = document.getElementById("filterStatus");
  var filters = document.querySelectorAll(".filter");
  filters.forEach(function (f) {
    f.addEventListener("click", function () {
      var cat = f.getAttribute("data-filter");
      filters.forEach(function (x) {
        x.classList.toggle("is-active", x === f);
        x.setAttribute("aria-pressed", String(x === f));
      });
      var shown = 0;
      grid.classList.toggle("is-filtered", cat !== "all");
      grid.querySelectorAll(".piece").forEach(function (p) {
        var show = cat === "all" || p.getAttribute("data-cat") === cat;
        p.hidden = !show;
        if (show) {
          shown++;
          p.classList.add("is-in");
          if (!reduced) {
            p.classList.remove("is-entering");
            void p.offsetWidth; /* restart the entrance animation */
            p.style.animationDelay = Math.min((shown - 1) * 60, 360) + "ms";
            p.classList.add("is-entering");
          }
        }
      });
      if (status) status.textContent = shown + " portfolio pieces shown: " + f.textContent.trim();
    });
  });

  /* Lightbox (native <dialog>: Esc, focus trap and backdrop for free) */
  var box = document.getElementById("lightbox");
  if (box && typeof box.showModal === "function") {
    var img = document.getElementById("lightboxImg");
    var title = document.getElementById("lightboxTitle");
    var cat = document.getElementById("lightboxCat");
    var text = document.getElementById("lightboxText");
    document.querySelectorAll("[data-lightbox]").forEach(function (b) {
      b.addEventListener("click", function () {
        var piece = b.closest(".piece");
        var src = b.querySelector("img");
        img.src = src.getAttribute("src");
        img.alt = src.alt;
        title.textContent = piece.querySelector("h3").textContent;
        cat.textContent = piece.querySelector(".piece-cat").textContent;
        var fr = piece.querySelector(".piece-fr");
        var desc = piece.querySelector(".piece-meta > p:not(.piece-cat):not(.piece-fr):not(.concept)");
        text.textContent = (fr ? fr.textContent + " — " : "") + (desc ? desc.textContent : "");
        box.showModal();
      });
    });
    document.getElementById("lightboxClose").addEventListener("click", function () { box.close(); });
    box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
  }

  /* Hover tilt lives in the motion layer at the foot of this file. */

  /* Subtle parallax: data-parallax = max px of travel (sign = direction).
     Applied via translate on top of existing layout; skipped if reduced. */
  var px = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  if (!reduced && px.length && window.innerWidth > 760) {
    var ticking = false;
    function parallax() {
      ticking = false;
      var vh = window.innerHeight;
      px.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var progress = (r.top + r.height / 2 - vh / 2) / vh; /* -0.5 .. 0.5-ish */
        var amt = parseFloat(el.getAttribute("data-parallax")) || 0;
        el.style.translate = "0 " + (progress * amt * -1).toFixed(1) + "px";
      });
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(parallax); }
    }, { passive: true });
    parallax();
  }

  /* Self-hosted intro video: premium poster overlay, native HTML5
     controls once playing. No external player, no autoplay. */
  document.querySelectorAll("[data-video-player]").forEach(function (wrap) {
    var play = wrap.querySelector(".video-play");
    var video = wrap.querySelector("video");
    if (!play || !video) return;
    play.addEventListener("click", function () {
      wrap.classList.add("is-playing");
      var p = video.play();
      if (p && p.catch) p.catch(function () { wrap.classList.remove("is-playing"); });
      video.focus({ preventScroll: true });
    });
    video.addEventListener("ended", function () { wrap.classList.remove("is-playing"); });
  });


  /* Video ads gallery: category filter + click-to-play. Sources live in
     data-src with preload="none", so no MP4 byte loads before a click;
     posters are lazy images. One video plays at a time, site-wide. */
  var vgrid = document.getElementById("videoGrid");
  var vstatus = document.getElementById("vfilterStatus");
  document.querySelectorAll(".vfilter").forEach(function (f) {
    f.addEventListener("click", function () {
      var cat = f.getAttribute("data-vfilter");
      document.querySelectorAll(".vfilter").forEach(function (x) {
        x.classList.toggle("is-active", x === f);
        x.setAttribute("aria-pressed", String(x === f));
      });
      var shown = 0;
      vgrid.classList.toggle("is-filtered", cat !== "all");
      vgrid.querySelectorAll(".vcard").forEach(function (c) {
        var show = cat === "all" || c.getAttribute("data-vcat") === cat;
        if (!show) { var v = c.querySelector("video"); if (v && !v.paused) v.pause(); }
        c.hidden = !show;
        if (show) {
          shown++; c.classList.add("is-in");
          if (!reduced) { c.classList.remove("is-entering"); void c.offsetWidth; c.style.animationDelay = Math.min((shown - 1) * 60, 360) + "ms"; c.classList.add("is-entering"); }
        }
      });
      if (vstatus) vstatus.textContent = shown + " video samples shown: " + f.textContent.trim();
    });
  });
  document.querySelectorAll(".vframe").forEach(function (frame) {
    var play = frame.querySelector(".vplay");
    var video = frame.querySelector("video");
    if (!play || !video) return;
    play.addEventListener("click", function () {
      if (!video.getAttribute("src")) video.setAttribute("src", video.getAttribute("data-src"));
      frame.classList.add("is-playing");
      var p = video.play();
      if (p && p.catch) p.catch(function () { frame.classList.remove("is-playing"); });
      video.focus({ preventScroll: true });
    });
  });
  /* Any video starting pauses every other (gallery + intro alike) */
  document.addEventListener("play", function (e) {
    document.querySelectorAll("video").forEach(function (v) {
      if (v !== e.target && !v.paused) v.pause();
    });
  }, true);


  /* Campaign collection: category filter + dedicated lightbox with
     prev/next and arrow keys, navigating only the currently visible
     (filtered) set. Separate from the Pins lightbox on purpose. */
  var cgrid = document.getElementById("campaignGrid");
  var cstatus = document.getElementById("cfilterStatus");
  document.querySelectorAll(".cfilter").forEach(function (f) {
    f.addEventListener("click", function () {
      var cat = f.getAttribute("data-cfilter");
      document.querySelectorAll(".cfilter").forEach(function (x) {
        x.classList.toggle("is-active", x === f);
        x.setAttribute("aria-pressed", String(x === f));
      });
      var shown = 0;
      cgrid.classList.toggle("is-filtered", cat !== "all");
      cgrid.querySelectorAll(".ccard").forEach(function (c) {
        var show = cat === "all" || c.getAttribute("data-ccat") === cat;
        c.hidden = !show;
        if (show) {
          shown++; c.classList.add("is-in");
          if (!reduced) { c.classList.remove("is-entering"); void c.offsetWidth; c.style.animationDelay = Math.min((shown - 1) * 60, 360) + "ms"; c.classList.add("is-entering"); }
        }
      });
      if (cstatus) cstatus.textContent = shown + " campaign concepts shown: " + f.textContent.trim();
    });
  });
  var cbox = document.getElementById("campaignLightbox");
  if (cbox && cgrid && typeof cbox.showModal === "function") {
    var cimg = document.getElementById("clightboxImg");
    var ctitle = document.getElementById("clightboxTitle");
    var ccat = document.getElementById("clightboxCat");
    var ctext = document.getElementById("clightboxText");
    var ccount = document.getElementById("clightboxCount");
    var clist = [], cidx = 0;
    function cshow(i) {
      cidx = (i + clist.length) % clist.length;
      var card = clist[cidx], btnEl = card.querySelector("[data-campaign-open]"), src = btnEl.querySelector("img");
      cimg.src = btnEl.getAttribute("data-full") || src.getAttribute("src"); /* single-file demo inlines one copy */
      cimg.alt = src.alt;
      ctitle.textContent = card.querySelector("h3").textContent;
      ccat.textContent = card.querySelector(".piece-cat").textContent;
      ctext.textContent = card.querySelector(".ccard-meta > p:not(.piece-cat):not(.concept)").textContent;
      ccount.textContent = (cidx + 1) + " of " + clist.length;
      /* warm the neighbours so arrows feel instant */
      [cidx + 1, cidx - 1].forEach(function (k) {
        var n = clist[(k + clist.length) % clist.length];
        if (n) { var pre = new Image(); var nb = n.querySelector("[data-campaign-open]"); pre.src = nb.getAttribute("data-full") || nb.querySelector("img").getAttribute("src"); }
      });
    }
    cgrid.querySelectorAll("[data-campaign-open]").forEach(function (b) {
      b.addEventListener("click", function () {
        clist = Array.prototype.slice.call(cgrid.querySelectorAll(".ccard:not([hidden])"));
        cshow(clist.indexOf(b.closest(".ccard")));
        cbox.showModal();
      });
    });
    document.getElementById("clightboxNext").addEventListener("click", function () { cshow(cidx + 1); });
    document.getElementById("clightboxPrev").addEventListener("click", function () { cshow(cidx - 1); });
    document.getElementById("clightboxClose").addEventListener("click", function () { cbox.close(); });
    cbox.addEventListener("click", function (e) { if (e.target === cbox) cbox.close(); });
    cbox.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); cshow(cidx + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); cshow(cidx - 1); }
    });
  }


  /* Back to top: explicit smooth scroll (anchor alone is unreliable
     with body overflow-x:hidden / in single-file demo contexts). */
  document.querySelectorAll('a[href="#top"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      history.replaceState(null, "", "#top");
      var brand = document.querySelector(".site-header .brand");
      if (brand) { brand.setAttribute("tabindex", "-1"); }
    });
  });

  /* Floating WhatsApp: always visible from page load (owner request). */
  var waFloat = document.getElementById("waFloat");
  if (waFloat) { waFloat.classList.add("is-visible"); }

  /* Cursor ring — decorative follower, native cursor remains */
  var ring = document.querySelector(".cursor-ring");
  if (ring && fine && !reduced) {
    var mx = -100, my = -100, rx = -100, ry = -100;
    document.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY; ring.classList.add("is-on");
      ring.classList.toggle("is-link", !!e.target.closest("a, button, summary"));
    });
    document.addEventListener("pointerleave", function () { ring.classList.remove("is-on"); });
    (function loop() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      ring.style.left = rx + "px"; ring.style.top = ry + "px";
      window.requestAnimationFrame(loop);
    })();
  }
})();

/* ============================================================
   MOTION & 3D LAYER (2026-12-11)
   Centre-stage video carousel + moving poster line, hero depth,
   tilt + glare, masked headings, animated name, smooth FAQ and
   lightboxes, and the WhatsApp brief form. Vanilla, dependency
   free, transform/opacity only. Reduced motion keeps every
   function and removes every flourish; touch never gets a stuck
   hover; no video byte loads before a deliberate press of play.
   ============================================================ */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var cfg = window.SITE_CONFIG || {};
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- the animated name ---------- */
  document.querySelectorAll(".brand-name").forEach(function (name) {
    var small = name.querySelector("small");
    var text = "";
    name.childNodes.forEach(function (n) { if (n.nodeType === 3) text += n.textContent; });
    text = text.trim();
    if (!text) return;
    var frag = document.createDocumentFragment();
    var surname = text.lastIndexOf(" ");
    text.split("").forEach(function (ch, i) {
      if (ch === " ") { frag.appendChild(document.createTextNode(" ")); return; }
      var s = document.createElement("span");
      s.className = "brand-letter" + (i > surname ? " is-surname" : "");
      s.style.setProperty("--n", i);
      s.setAttribute("aria-hidden", "true");
      s.textContent = ch;
      frag.appendChild(s);
    });
    /* the letters are decoration; the name itself stays one clean word
       for assistive tech */
    var sr = document.createElement("span");
    sr.className = "visually-hidden";
    sr.textContent = text;
    var line = document.createElement("span");
    line.className = "brand-line";
    line.appendChild(sr);
    line.appendChild(frag);
    name.textContent = "";
    name.appendChild(line);
    if (small) name.appendChild(small);
  });

  /* ---------- video carousel + moving poster line ---------- */
  var grid = document.getElementById("videoGrid");
  var stage = document.getElementById("videoStage");
  var strip = document.getElementById("videoStrip");
  var carousel = null;
  if (grid && stage) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".vcard"));
    var prev = document.getElementById("vcarPrev");
    var next = document.getElementById("vcarNext");
    var currentEl = document.getElementById("vcarCurrent");
    var totalEl = document.getElementById("vcarTotal");
    var progressEl = document.getElementById("vcarProgress");
    var statusEl = document.getElementById("vcarStatus");
    var active = 0, ticking = false, settleTimer = null;
    cards.forEach(function (c) { c.classList.add("is-in"); });
    grid.setAttribute("tabindex", "0");
    grid.setAttribute("role", "region");
    grid.setAttribute("aria-label", "AI UGC video samples carousel. Use the left and right arrow keys to browse.");

    function visible() { return cards.filter(function (c) { return !c.hidden; }); }
    function titleOf(c) { var h = c.querySelector("h3"); return h ? h.textContent.trim() : ""; }
    function announce() {
      var vis = visible();
      if (statusEl && vis[active]) statusEl.textContent = titleOf(vis[active]) + " — sample " + (active + 1) + " of " + vis.length;
    }
    function update() {
      ticking = false;
      var vis = visible();
      if (!vis.length) return;
      var centre = grid.scrollLeft + grid.clientWidth / 2;
      var step = vis.length > 1 ? (vis[1].offsetLeft - vis[0].offsetLeft) : vis[0].offsetWidth;
      var nearest = 0, best = Infinity;
      vis.forEach(function (c, i) {
        var d = (c.offsetLeft + c.offsetWidth / 2 - centre) / (step || 1);
        if (Math.abs(d) < best) { best = Math.abs(d); nearest = i; }
        if (Math.abs(d) < 2.4) { var ch = c.querySelector("h3.split"); if (ch) ch.classList.add("is-in"); }
        if (!reduced) {
          var a = Math.min(Math.abs(d), 2.4);
          var f = c.querySelector(".vframe");
          /* the wings curve away: turn, recede, shrink, dim — the words stay flat */
          f.style.setProperty("--dry", clamp(d * 15, -27, 27).toFixed(2) + "deg");
          f.style.setProperty("--dz", (-Math.min(a, 2) * 98).toFixed(1) + "px");
          f.style.setProperty("--ds", (1.035 - Math.min(a, 2) * 0.056).toFixed(3));
          f.style.setProperty("--do", (1 - a * 0.13).toFixed(3));
        }
      });
      cards.forEach(function (c) { if (c.hidden) c.classList.remove("is-active"); });
      vis.forEach(function (c, i) { c.classList.toggle("is-active", i === nearest); });
      if (nearest !== active || currentEl.textContent !== pad(nearest + 1)) {
        active = nearest;
        currentEl.textContent = pad(active + 1);
        if (!reduced) { currentEl.classList.remove("is-tick"); void currentEl.offsetWidth; currentEl.classList.add("is-tick"); }
      }
      totalEl.textContent = pad(vis.length);
      prev.disabled = active <= 0;
      next.disabled = active >= vis.length - 1;
      var max = grid.scrollWidth - grid.clientWidth;
      var frac = max > 0 ? grid.scrollLeft / max : 0;
      progressEl.style.width = ((1 / vis.length) + frac * (1 - 1 / vis.length)) * 100 + "%";
    }
    function requestUpdate() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
    function goTo(i, instant) {
      var vis = visible();
      if (!vis.length) return;
      i = clamp(i, 0, vis.length - 1);
      var c = vis[i];
      grid.scrollTo({
        left: c.offsetLeft - (grid.clientWidth - c.offsetWidth) / 2,
        behavior: (instant || reduced) ? "auto" : "smooth"
      });
      active = i;
      window.requestAnimationFrame(update);
      announce();
    }
    function playCard(c) {
      var v = c.querySelector("video");
      if (v && !v.paused) return;
      var b = c.querySelector(".vplay");
      if (b) b.click(); /* the original handler sets the source: still zero bytes before this */
    }
    prev.addEventListener("click", function () { goTo(active - 1); });
    next.addEventListener("click", function () { goTo(active + 1); });
    grid.addEventListener("keydown", function (e) {
      if (e.target !== grid) return; /* video controls keep their own arrow keys */
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(active + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(active - 1); }
      else if (e.key === "Home") { e.preventDefault(); goTo(0); }
      else if (e.key === "End") { e.preventDefault(); goTo(visible().length - 1); }
    });
    grid.addEventListener("scroll", function () {
      requestUpdate();
      clearTimeout(settleTimer);
      settleTimer = setTimeout(function () {
        update(); announce();
        /* browsing away from a playing sample pauses it */
        visible().forEach(function (c, i) {
          var v = c.querySelector("video");
          if (v && !v.paused && i !== active) v.pause();
        });
      }, 180);
    }, { passive: true });

    /* drag to browse with a mouse; touch and trackpad scroll natively.
       A real drag swallows the click it would otherwise become. */
    var drag = null, suppressClick = false;
    grid.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      if (e.target.closest("video")) return; /* native controls are sacred */
      drag = { x: e.clientX, left: grid.scrollLeft, moved: false, id: e.pointerId };
    });
    grid.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 7) {
        drag.moved = true;
        grid.classList.add("is-dragging");
        try { grid.setPointerCapture(drag.id); } catch (err) { /* older engines */ }
      }
      if (drag.moved) { grid.scrollLeft = drag.left - dx; requestUpdate(); }
    });
    function endDrag() {
      if (!drag) return;
      if (drag.moved) {
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 80);
        grid.classList.remove("is-dragging");
        goTo(active); /* settle onto the nearest phone */
      }
      drag = null;
    }
    grid.addEventListener("pointerup", endDrag);
    grid.addEventListener("pointercancel", endDrag);
    grid.addEventListener("click", function (e) {
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    /* pressing play (or tabbing) on a wing card brings it to centre stage */
    cards.forEach(function (c) {
      c.querySelector(".vplay").addEventListener("click", function () { goTo(visible().indexOf(c)); });
      c.addEventListener("focusin", function () {
        var i = visible().indexOf(c);
        if (i > -1 && i !== active) goTo(i);
      });
    });

    /* filters reset the stage (this runs after the original filter handler) */
    document.querySelectorAll(".vfilter").forEach(function (f) {
      f.addEventListener("click", function () {
        cards.forEach(function (c) { var v = c.querySelector("video"); if (v && !v.paused) v.pause(); });
        active = 0;
        window.requestAnimationFrame(function () { grid.scrollLeft = 0; update(); announce(); });
      });
    });

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { goTo(active, true); update(); }, 160);
    });
    update();
    carousel = { goTo: goTo, visible: visible, playCard: playCard, cards: cards, titleOf: titleOf };

    /* the continuously moving line, built from the real cards so a
       title, poster or watermark can never drift from the gallery */
    if (strip) {
      var track = document.createElement("div");
      track.className = "vstrip-track";
      [false, true].forEach(function (isCopy) {
        var set = document.createElement("div");
        set.className = "vstrip-set";
        if (isCopy) set.setAttribute("aria-hidden", "true");
        cards.forEach(function (c, i) {
          var poster = c.querySelector(".vplay img");
          var b = document.createElement("button");
          b.type = "button";
          b.className = "vstrip-card";
          if (isCopy) b.tabIndex = -1;
          else b.setAttribute("aria-label", "Play sample " + (i + 1) + " of " + cards.length + ": " + titleOf(c) + " — watermarked AI UGC sample");
          var frame = document.createElement("span");
          frame.className = "vstrip-frame";
          var img = document.createElement("img");
          img.alt = "";
          img.width = 400; img.height = 711;
          img.loading = "lazy"; img.decoding = "async"; /* lazy before src, or the browser fetches anyway */
          img.src = poster.getAttribute("src").replace(/\.jpg$/, "-400.jpg"); /* small posters only */
          var play = document.createElement("span");
          play.className = "vstrip-play";
          play.setAttribute("aria-hidden", "true");
          play.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" focusable="false"><path d="M7 4.5v15l13-7.5z"/></svg>';
          frame.appendChild(img); frame.appendChild(play);
          var meta = document.createElement("span");
          meta.className = "vstrip-meta";
          var num = document.createElement("i"); num.textContent = pad(i + 1);
          var t = document.createElement("span"); t.textContent = titleOf(c);
          meta.appendChild(num); meta.appendChild(t);
          b.appendChild(frame); b.appendChild(meta);
          b.addEventListener("click", function () {
            if (c.hidden) { /* respect the visitor's intent over the old filter */
              var all = document.querySelector('.vfilter[data-vfilter="all"]');
              if (all) all.click();
            }
            window.requestAnimationFrame(function () {
              goTo(visible().indexOf(c));
              stage.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
              setTimeout(function () { playCard(c); }, reduced ? 90 : 780);
            });
          });
          set.appendChild(b);
        });
        track.appendChild(set);
      });
      strip.appendChild(track);
      strip.hidden = false;
    }
  }

  /* any playing video that leaves the screen pauses, intro included */
  if ("IntersectionObserver" in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.target.paused && en.intersectionRatio < 0.22) en.target.pause();
      });
    }, { threshold: [0, 0.22, 0.6] });
    document.querySelectorAll("video").forEach(function (v) { vio.observe(v); });
  }

  /* ---------- masked word reveals, every h2 and h3 ----------
     The heading keeps one clean aria-label; the masks are scenery.
     <em> italics and line breaks survive exactly as written. */
  if (!reduced) {
    var headings = Array.prototype.slice.call(document.querySelectorAll("h2, h3")).filter(function (h) {
      return !h.closest("dialog") && h.textContent.trim();
    });
    headings.forEach(function (h) {
      var clone = h.cloneNode(true);
      clone.querySelectorAll("br").forEach(function (br) { br.replaceWith(document.createTextNode(" ")); });
      h.setAttribute("aria-label", clone.textContent.replace(/\s+/g, " ").trim());
      var n = 0;
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (child) {
          if (child.nodeType === 3) {
            var frag = document.createDocumentFragment();
            child.textContent.split(/(\s+)/).forEach(function (part) {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
              var w = document.createElement("span");
              w.className = "w";
              w.setAttribute("aria-hidden", "true");
              w.style.setProperty("--n", Math.min(n++, 14));
              var inner = document.createElement("span");
              inner.textContent = part;
              w.appendChild(inner);
              frag.appendChild(w);
            });
            node.replaceChild(frag, child);
          } else if (child.nodeType === 1 && child.tagName !== "BR") {
            walk(child);
          }
        });
      })(h);
      h.classList.add("split");
    });
    if ("IntersectionObserver" in window) {
      var hio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("is-in"); hio.unobserve(en.target); }
        });
      }, { threshold: 0.05, rootMargin: "0px 0px -4% 0px" });
      headings.forEach(function (h) { hio.observe(h); });
    } else {
      headings.forEach(function (h) { h.classList.add("is-in"); });
    }
  }

  /* number list children so CSS can stagger them */
  document.querySelectorAll(".service-card ul, .also ul, .about-points").forEach(function (list) {
    Array.prototype.forEach.call(list.children, function (li, i) { li.style.setProperty("--n", i); });
  });

  /* ---------- tilt + glare, magnetic buttons, the Drag ring ---------- */
  if (fine && !reduced) {
    [
      { sel: ".piece-media", max: 7 },
      { sel: ".ccard-media", max: 6 },
      { sel: ".service-card figure", max: 5 },
      { sel: ".video-lite", max: 3.5 },
      { sel: ".vframe", max: 4.5 }
    ].forEach(function (group) {
      document.querySelectorAll(group.sel).forEach(function (el) {
        var glare = document.createElement("span");
        glare.className = "glare";
        glare.setAttribute("aria-hidden", "true");
        el.appendChild(glare);
        el.addEventListener("pointermove", function (e) {
          if (e.pointerType === "touch" || el.classList.contains("is-playing")) return;
          var r = el.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          el.classList.add("is-tilting");
          el.style.setProperty("--try", ((x - 0.5) * group.max * 2).toFixed(2) + "deg");
          el.style.setProperty("--trx", (-(y - 0.5) * group.max * 2).toFixed(2) + "deg");
          el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
          el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        });
        el.addEventListener("pointerleave", function () {
          el.classList.remove("is-tilting");
          el.style.setProperty("--trx", "0deg");
          el.style.setProperty("--try", "0deg");
        });
      });
    });

    document.querySelectorAll(".btn, .vcar-arrow").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--magx", clamp((e.clientX - (r.left + r.width / 2)) * 0.12, -7, 7).toFixed(1) + "px");
        b.style.setProperty("--magy", clamp((e.clientY - (r.top + r.height / 2)) * 0.2, -5, 5).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", function () {
        b.style.setProperty("--magx", "0px");
        b.style.setProperty("--magy", "0px");
      });
    });

    var ring = document.querySelector(".cursor-ring");
    if (ring && grid) {
      document.addEventListener("pointermove", function (e) {
        var over = e.target.closest && e.target.closest("#videoGrid") && !e.target.closest("video");
        var card = over && e.target.closest(".vcard");
        if (card && card.querySelector(".vframe.is-playing")) over = false;
        ring.dataset.word = (card && card.classList.contains("is-active")) ? "Play" : "Drag";
        ring.classList.toggle("is-drag", !!over);
      }, { passive: true });
    }
  }

  /* ---------- hero depth: lerped pointer, or scroll on touch ---------- */
  var hero = document.querySelector(".hero");
  if (hero && !reduced) {
    setTimeout(function () { hero.classList.add("is-3d"); }, 1750); /* after the entrance slam */
    if (fine) {
      var tx = 0, ty = 0, cx = 0, cy = 0, running = false, hovering = false;
      function loop() {
        cx += (tx - cx) * 0.065;
        cy += (ty - cy) * 0.065;
        hero.style.setProperty("--hx", cx.toFixed(4));
        hero.style.setProperty("--hy", cy.toFixed(4));
        if (hovering || Math.abs(tx - cx) > 0.0015 || Math.abs(ty - cy) > 0.0015) {
          window.requestAnimationFrame(loop);
        } else { running = false; }
      }
      function start() { if (!running) { running = true; window.requestAnimationFrame(loop); } }
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
        ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
        hero.style.setProperty("--hpx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
        hero.style.setProperty("--hpy", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
        hero.style.setProperty("--hlit", "1");
        hovering = true;
        start();
      }, { passive: true });
      hero.addEventListener("pointerleave", function () {
        tx = 0; ty = 0; hovering = false;
        hero.style.setProperty("--hlit", "0");
        start();
      });
    }
  }

  /* ---------- scroll depth: campaign columns, ghost word, touch hero ---------- */
  if (!reduced) {
    var cmedia = Array.prototype.slice.call(document.querySelectorAll(".ccard-media"));
    var finalWord = document.querySelector(".final-word");
    var finalSec = document.querySelector(".final");
    var scrollTicking = false;
    function depth() {
      scrollTicking = false;
      var vh = window.innerHeight;
      if (window.innerWidth > 760) {
        cmedia.forEach(function (m, i) {
          if (m.closest(".ccard").hidden) return;
          var r = m.getBoundingClientRect();
          if (r.bottom < -80 || r.top > vh + 80) return;
          var p = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
          var factor = [13, -8, 17][i % 3];
          m.style.setProperty("--py", (p * factor).toFixed(1) + "px");
        });
      }
      if (finalWord && finalSec) {
        var fr = finalSec.getBoundingClientRect();
        if (fr.bottom > 0 && fr.top < vh) {
          var fp = clamp((vh - fr.top) / (vh + fr.height), 0, 1);
          finalWord.style.setProperty("--fx", ((fp - 0.5) * -110).toFixed(1) + "px");
        }
      }
      if (hero && !fine) { /* gentle scroll-based depth where there is no pointer */
        var hr = hero.getBoundingClientRect();
        if (hr.bottom > 0 && hr.top < vh) {
          var hp = clamp(-hr.top / Math.max(hr.height, 1), 0, 1);
          hero.style.setProperty("--hx", ((hp - 0.22) * 0.95).toFixed(4));
          hero.style.setProperty("--hy", (hp * 0.55).toFixed(4));
        }
      }
    }
    window.addEventListener("scroll", function () {
      if (!scrollTicking) { scrollTicking = true; window.requestAnimationFrame(depth); }
    }, { passive: true });
    depth();
  }

  /* ---------- FAQ, opening like it means it ---------- */
  if (!reduced) {
    document.querySelectorAll(".faq details").forEach(function (d) {
      var summary = d.querySelector("summary");
      var busy = false;
      summary.addEventListener("click", function (e) {
        e.preventDefault();
        if (busy) return;
        busy = true;
        var opening = !d.open;
        if (opening) d.open = true;
        var from = opening ? summary.offsetHeight : d.offsetHeight;
        var to = opening ? d.offsetHeight : summary.offsetHeight;
        d.style.overflow = "hidden";
        var anim = d.animate(
          [{ height: from + "px" }, { height: to + "px" }],
          { duration: 440, easing: "cubic-bezier(.22,1,.36,1)" }
        );
        anim.onfinish = anim.oncancel = function () {
          if (!opening) d.open = false;
          d.style.overflow = "";
          busy = false;
        };
      });
    });
  }

  /* ---------- lightboxes: a closing bow, and soft image swaps ---------- */
  function closeDialog(d) {
    if (!d || !d.open) return;
    if (reduced || d.classList.contains("is-closing")) { d.close(); return; }
    d.classList.add("is-closing");
    setTimeout(function () { d.close(); d.classList.remove("is-closing"); }, 245);
  }
  document.querySelectorAll("dialog.lightbox, dialog.clightbox").forEach(function (d) {
    d.addEventListener("cancel", function (e) { e.preventDefault(); closeDialog(d); });
    d.addEventListener("click", function (e) {
      if (e.target === d || e.target.closest(".lightbox-close")) {
        e.preventDefault();
        e.stopPropagation(); /* the original instant-close handlers stand down */
        closeDialog(d);
      }
    }, true);
  });
  var cimg = document.getElementById("clightboxImg");
  if (cimg && !reduced && "MutationObserver" in window) {
    new MutationObserver(function () {
      cimg.classList.remove("is-swap");
      void cimg.offsetWidth;
      cimg.classList.add("is-swap");
    }).observe(cimg, { attributes: true, attributeFilter: ["src"] });
  }

  /* ---------- the brief form: compose, never pretend ---------- */
  var form = document.getElementById("briefForm");
  if (form) {
    var status = document.getElementById("briefStatus");
    var fields = [
      { id: "briefName", ok: function (v) { return v.trim().length >= 2; } },
      { id: "briefContact", ok: function (v) {
          v = v.trim();
          var email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
          var phone = /^\+?[\d\s().-]{7,}$/.test(v) && v.replace(/\D/g, "").length >= 7;
          return email || phone;
        } },
      { id: "briefService", ok: function (v) { return !!v; } },
      { id: "briefMessage", ok: function (v) { return v.trim().length >= 8; } }
    ];
    fields.forEach(function (f) { f.el = document.getElementById(f.id); f.err = document.getElementById(f.id + "Error"); });
    function check(f, show) {
      var valid = f.ok(f.el.value);
      if (show || valid) {
        f.el.closest(".field").classList.toggle("is-invalid", !valid);
        f.err.hidden = valid;
        f.el.setAttribute("aria-invalid", String(!valid));
      }
      return valid;
    }
    fields.forEach(function (f) {
      f.el.addEventListener("input", function () { check(f, false); });
      f.el.addEventListener("change", function () { check(f, false); });
      f.el.addEventListener("blur", function () { if (f.el.value.trim()) check(f, true); });
    });
    function validate() {
      var firstBad = null;
      fields.forEach(function (f) { if (!check(f, true) && !firstBad) firstBad = f; });
      if (firstBad) {
        status.textContent = "A field or two still needs attention — they're marked above.";
        firstBad.el.focus();
        return false;
      }
      return true;
    }
    function compose() {
      var budget = document.getElementById("briefBudget").value.trim();
      var lines = [
        "Hi Hussain, I saw your portfolio and I'd like to discuss a project.",
        "",
        "Name: " + document.getElementById("briefName").value.trim(),
        "Reply to: " + document.getElementById("briefContact").value.trim(),
        "Service: " + document.getElementById("briefService").value
      ];
      if (budget) lines.push("Budget: " + budget);
      lines.push("", "The product, and the problem:", document.getElementById("briefMessage").value.trim());
      return lines.join("\n");
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) return;
      var number = (cfg.PHONE || "+923494748627").replace(/\D/g, "");
      var url = "https://wa.me/" + number + "?text=" + encodeURIComponent(compose());
      var win = window.open(url, "_blank", "noopener");
      if (win) {
        status.textContent = "WhatsApp is opening with your message ready. Nothing has been sent yet — read it over, then press send there.";
      } else {
        status.textContent = "Your browser held the new tab back. ";
        var a = document.createElement("a");
        a.href = url; a.target = "_blank"; a.rel = "noopener";
        a.textContent = "Open WhatsApp with the message ready →";
        status.appendChild(a);
      }
    });
    var copyBtn = document.getElementById("briefCopy");
    if (copyBtn) copyBtn.addEventListener("click", function () {
      if (!validate()) return;
      var text = compose();
      function done() {
        var original = copyBtn.textContent;
        copyBtn.textContent = "Copied ✓";
        status.textContent = "Message copied — paste it anywhere: WhatsApp, email, or an Upwork brief.";
        setTimeout(function () { copyBtn.textContent = original; }, 2300);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallback(); });
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); }
        catch (err) { status.textContent = "Copying was blocked here — the WhatsApp button will still carry the whole message."; }
        ta.remove();
      }
    });
  }
})();

/* ---------- 06 client stories: spotlight carousel ----------
   Auto-advances every 4.5s; pauses on hover, focus-within, touch
   interaction and while off-screen. Reduced motion: no auto-play,
   manual controls and arrow keys only. */
(function () {
  "use strict";
  var root = document.getElementById("clientShowcase");
  if (!root) return;
  var slides = Array.prototype.slice.call(root.querySelectorAll("[data-cs-slide]"));
  if (!slides.length) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var currentEl = document.getElementById("csCurrent");
  var progressEl = document.getElementById("csProgress");
  var statusEl = document.getElementById("csStatus");
  var viewport = document.getElementById("csViewport");
  var idx = 0, timer = null, hovering = false, focused = false, onScreen = false;
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function nameOf(slide) {
    var h = slide.querySelector("h3");
    return h ? h.textContent.trim() : "";
  }
  function show(next, announce) {
    var prev = slides[idx];
    idx = ((next % slides.length) + slides.length) % slides.length;
    slides.forEach(function (s, i) {
      s.classList.toggle("is-active", i === idx);
      s.classList.toggle("is-leaving", s === prev && i !== idx);
      s.setAttribute("aria-hidden", String(i !== idx));
      if ("inert" in s) s.inert = i !== idx;
    });
    if (currentEl) currentEl.textContent = pad(idx + 1);
    if (progressEl) progressEl.style.width = ((idx + 1) / slides.length * 100) + "%";
    if (announce && statusEl) {
      statusEl.textContent = "Client story " + (idx + 1) + " of " + slides.length + ": " + nameOf(slides[idx]);
    }
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() {
    stop();
    if (reduced || hovering || focused || !onScreen || document.hidden) return;
    timer = setInterval(function () { show(idx + 1, false); }, 4500);
  }
  var prevBtn = document.getElementById("csPrev");
  var nextBtn = document.getElementById("csNext");
  if (prevBtn) prevBtn.addEventListener("click", function () { show(idx - 1, true); start(); });
  if (nextBtn) nextBtn.addEventListener("click", function () { show(idx + 1, true); start(); });
  if (viewport) viewport.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); show(idx - 1, true); start(); }
    if (e.key === "ArrowRight") { e.preventDefault(); show(idx + 1, true); start(); }
  });
  root.addEventListener("mouseenter", function () { hovering = true; stop(); });
  root.addEventListener("mouseleave", function () { hovering = false; start(); });
  root.addEventListener("focusin", function () { focused = true; stop(); });
  root.addEventListener("focusout", function (e) {
    if (!root.contains(e.relatedTarget)) { focused = false; start(); }
  });
  root.addEventListener("touchstart", function () { stop(); }, { passive: true });
  document.addEventListener("visibilitychange", start);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      start();
    }, { threshold: 0.25 }).observe(root);
  } else { onScreen = true; }
  show(0, false);
  start();
})();
