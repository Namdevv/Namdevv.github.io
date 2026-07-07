/* ============================================================
   Portfolio interactions
   Reads the global EXPERIENCE array defined in js/data.js
   ============================================================ */

(function () {
  "use strict";

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ---- Year ---- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- Render experience timeline (compact: role + company only) ---- */
  var list = document.getElementById("experience-list");
  if (list) {
    list.innerHTML = EXPERIENCE.map(function (x, i) {
      var current = /present/i.test(x.date || "");
      var tags = (x.tags || []).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("");
      return (
        '<article class="tl reveal' + (current ? " tl--current" : "") + '">' +
          '<div class="tl__dot"></div>' +
          '<button class="tl__body tl__body--btn" data-i="' + i + '" type="button">' +
            '<span class="tl__num" aria-hidden="true">' + (i < 9 ? "0" : "") + (i + 1) + "</span>" +
            '<div class="tl__head">' +
              "<h3>" + esc(x.role) + "</h3>" +
              '<span class="tl__date">' +
                (current ? '<span class="tl__live" aria-hidden="true"></span>' : "") +
                esc(x.date) + "</span>" +
            "</div>" +
            '<p class="tl__org">' + esc(x.org) +
              (x.product ? " · <em>" + esc(x.product) + "</em>" : "") + "</p>" +
            (tags ? '<div class="tl__tags">' + tags + "</div>" : "") +
            '<span class="tl__more">View details <span aria-hidden="true">→</span></span>' +
          "</button>" +
        "</article>"
      );
    }).join("");
  }

  /* ---- Modal ---- */
  var modal = document.getElementById("modal");
  var modalInner = document.getElementById("modal-inner");
  var lastFocused = null;

  function openModal(i) {
    var x = EXPERIENCE[i];
    if (!x) return;

    var tags = (x.tags || []).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("");
    var points = (x.points || []).map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("");

    var gallery;
    if (x.images && x.images.length) {
      gallery = '<div class="modal__gallery' + (x.images.length === 1 ? ' modal__gallery--single' : '') + '">' + x.images.map(function (src) {
        return '<a class="modal__shot" href="' + esc(src) + '" target="_blank" rel="noopener">' +
               '<img src="' + esc(src) + '" alt="' + esc(x.role) + ' at ' + esc(x.org) + '" loading="lazy" ' +
               "onerror=\"this.closest('.modal__shot').style.display='none'\" /></a>";
      }).join("") + "</div>";
    } else {
      gallery = '<div class="modal__empty">More visuals coming soon.</div>';
    }

    modalInner.innerHTML =
      '<div class="modal__head">' +
        "<div><h2 id=\"modal-title\">" + esc(x.role) + "</h2>" +
        '<p class="modal__org">' + esc(x.org) + ' · <span>' + esc(x.date) + "</span></p>" +
        (x.product ? '<p class="modal__product">' + esc(x.product) + "</p>" : "") +
        '<div class="tags tags--sm">' + tags + "</div></div>" +
      "</div>" +
      '<ul class="modal__points">' + points + "</ul>" +
      gallery;

    lastFocused = document.activeElement;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var closeBtn = document.getElementById("modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal.classList.contains("open")) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  if (list) {
    list.addEventListener("click", function (e) {
      var card = e.target.closest(".tl__body--btn");
      if (card) openModal(parseInt(card.getAttribute("data-i"), 10));
    });
  }
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-close")) closeModal();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });

  /* ---- Nav: shrink on scroll ---- */
  var nav = document.getElementById("nav");
  var navScrolled = false;
  var scrollTicking = false;
  function onScroll() {
    if (!nav) return;
    var next = window.scrollY > 24;
    if (next !== navScrolled) {
      navScrolled = next;
      nav.classList.toggle("scrolled", next);
    }
  }
  function scheduleScrollWork() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      onScroll();
      scrollTicking = false;
    });
  }
  window.addEventListener("scroll", scheduleScrollWork, { passive: true });
  onScroll();

  /* ---- Mobile menu ---- */
  var burger = document.getElementById("burger");
  var links = document.querySelector(".nav__links");
  if (burger && links) {
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open");
        burger.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---- Typing effect ---- */
  var typedEl = document.getElementById("typed");
  if (typedEl) {
    var words = ["LLM systems.", "RAG pipelines.", "agentic AI.", "data into decisions.", "AI for real life."];
    var w = 0, c = 0, deleting = false;
    function tick() {
      var word = words[w];
      typedEl.textContent = word.slice(0, c);
      if (!deleting && c < word.length) { c++; setTimeout(tick, 75); }
      else if (!deleting && c === word.length) { deleting = true; setTimeout(tick, 1600); }
      else if (deleting && c > 0) { c--; setTimeout(tick, 38); }
      else { deleting = false; w = (w + 1) % words.length; setTimeout(tick, 320); }
    }
    tick();
  }

  /* ---- Scroll reveal ---- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 0.06 + "s";
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Stat counters ---- */
  var counted = false;
  function runCounters() {
    if (counted) return; counted = true;
    document.querySelectorAll(".stat__num").forEach(function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      var start = null, dur = 1400;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  var heroStats = document.querySelector(".hero__stats");
  if (heroStats && "IntersectionObserver" in window) {
    var ho = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { runCounters(); ho.disconnect(); } });
    }, { threshold: 0.4 });
    ho.observe(heroStats);
  } else {
    runCounters();
  }

  /* ---- Card spotlight (projects + experience) ---- */
  document.querySelectorAll(".project, .tl__body").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });
})();
