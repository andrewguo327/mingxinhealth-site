/* Mingxin language routing.
   Three static pages now exist: / (English), /ru/ (Russian), /ar/ (Arabic).
   The language of a page is decided by its URL path only. localStorage is no
   longer read to choose a language, and no page is rewritten to ?lang=... .
   The dropdown still exists; picking a language navigates to that page. */
(function () {
  "use strict";

  var MT = window.MX_I18N || {};
  var LANGS = ["en", "ru", "ar"];
  var CODE = { en: "EN", ru: "RU", ar: "AR" };
  var PATHS = { en: "/", ru: "/ru/", ar: "/ar/" };
  var htmlEl = document.documentElement;
  var current = "en";

  function langFromPath(path) {
    if (/^\/ru(\/|$)/.test(path)) return "ru";
    if (/^\/ar(\/|$)/.test(path)) return "ar";
    return "en";
  }

  /* Legacy links: /?lang=ru and /?lang=ar. GitHub Pages cannot send a 301,
     so this is a client-side replace. It only acts on the English homepage,
     which guarantees there is no redirect loop. */
  function legacyRedirect() {
    var m = /[?&]lang=(en|ru|ar)\b/.exec(location.search);
    if (!m) return false;
    var p = location.pathname;
    if (p !== "/" && p !== "/index.html") return false;
    if (m[1] === "ru" || m[1] === "ar") {
      location.replace(PATHS[m[1]] + (location.hash || ""));
      return true;
    }
    return false;
  }

  function tr(lang, key) {
    if (lang === "en") return "";
    var d = MT[lang];
    if (!d) return "";
    return Object.prototype.hasOwnProperty.call(d, key) ? d[key] : "";
  }

  /* Safety net only. /ru/ and /ar/ ship with translated text already present
     in the HTML; this fills any node that still has no server-side text. */
  function paint(lang) {
    if (lang === "en") return;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = tr(lang, el.getAttribute("data-i18n"));
      if (v) el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var v = tr(lang, el.getAttribute("data-i18n-html"));
      if (v) el.innerHTML = v;
    });
  }

  function syncUi(lang) {
    htmlEl.setAttribute("lang", lang);
    htmlEl.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    var cur = document.getElementById("langCur");
    if (cur) cur.textContent = CODE[lang];
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-current", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
  }

  /* Guides pages (article system) declare their own three-language paths in
     window.MX_GUIDE_PATHS. Pages that do not declare it keep the original
     behaviour and switch to the language homepage. */
  function target(lang) {
    var g = window.MX_GUIDE_PATHS;
    if (g && g[lang]) return g[lang];
    return PATHS[lang];
  }

  function go(lang) {
    if (LANGS.indexOf(lang) < 0 || lang === current) return;
    location.assign(target(lang) + (location.hash || ""));
  }

  window.MXLANG = {
    get: function () { return current; },
    page: function (l) { return target(l) || PATHS.en; },
    set: function (l) { go(l); },
    t: function (key, fallback) { return tr(current, key) || fallback || ""; }
  };

  function closeMenu() {
    var btn = document.getElementById("langBtn");
    var menu = document.getElementById("langMenu");
    if (!btn || !menu) return;
    menu.setAttribute("hidden", "");
    btn.setAttribute("aria-expanded", "false");
  }

  function initDropdown() {
    var btn = document.getElementById("langBtn");
    var menu = document.getElementById("langMenu");
    if (!btn || !menu) return;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = menu.hasAttribute("hidden");
      if (open) menu.removeAttribute("hidden"); else menu.setAttribute("hidden", "");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (!menu.hasAttribute("hidden") && !menu.contains(e.target) && e.target !== btn) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
    menu.addEventListener("click", function (e) {
      var pick = e.target.closest ? e.target.closest("[data-lang]") : null;
      e.stopPropagation();
      closeMenu();
      if (pick) go(pick.getAttribute("data-lang"));
    });
  }

  function init() {
    current = langFromPath(location.pathname);
    paint(current);
    syncUi(current);
    initDropdown();
    document.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-lang]") : null;
      if (b) { closeMenu(); go(b.getAttribute("data-lang")); }
    });
    document.dispatchEvent(new CustomEvent("mxlang", { detail: { lang: current, page: location.pathname } }));
  }

  if (legacyRedirect()) return;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();