/* Mingxin language switch: EN / RU / AR with RTL handling.
   Copies of the English source are captured before the first translation,
   so switching back to EN always restores exactly what the HTML says. */
(function () {
  "use strict";

  var MT = window.MX_I18N || {};
  var LANGS = ["en", "ru", "ar"];
  var CODE = { en: "EN", ru: "RU", ar: "AR" };
  var KEY = "mx_lang";
  var htmlEl = document.documentElement;
  var current = "en";
  var enText = [];
  var enHTML = [];

  function nodes(attr) {
    return Array.prototype.slice.call(document.querySelectorAll("[" + attr + "]"));
  }

  function collect() {
    enText = nodes("data-i18n").map(function (el) { return el.textContent; });
    enHTML = nodes("data-i18n-html").map(function (el) { return el.innerHTML; });
  }

  function fromUrl() {
    var m = /[?&]lang=(en|ru|ar)\b/.exec(location.search);
    return m ? m[1] : "";
  }

  function stored() {
    try { var v = localStorage.getItem(KEY); return LANGS.indexOf(v) > -1 ? v : ""; } catch (e) { return ""; }
  }

  function tr(lang, key) {
    if (lang === "en") return "";
    var d = MT[lang];
    if (!d) return "";
    return Object.prototype.hasOwnProperty.call(d, key) ? d[key] : "";
  }

  function apply(lang) {
    current = LANGS.indexOf(lang) > -1 ? lang : "en";
    var textNodes = nodes("data-i18n");
    textNodes.forEach(function (el, i) {
      var key = el.getAttribute("data-i18n");
      var v = tr(current, key);
      el.textContent = v || enText[i] || "";
    });
    var htmlNodes = nodes("data-i18n-html");
    htmlNodes.forEach(function (el, i) {
      var key = el.getAttribute("data-i18n-html");
      var v = tr(current, key);
      el.innerHTML = v || enHTML[i] || "";
    });
    htmlEl.setAttribute("lang", current);
    htmlEl.setAttribute("dir", current === "ar" ? "rtl" : "ltr");
    var cur = document.getElementById("langCur");
    if (cur) cur.textContent = CODE[current];
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-current", b.getAttribute("data-lang") === current ? "true" : "false");
    });
    try { localStorage.setItem(KEY, current); } catch (e) {}
    try {
      var url = current === "en" ? location.pathname + location.hash
        : location.pathname + "?lang=" + current + location.hash;
      history.replaceState(null, "", url);
    } catch (e) {}
    document.dispatchEvent(new CustomEvent("mxlang", { detail: { lang: current } }));
  }

  window.MXLANG = {
    get: function () { return current; },
    set: function (l) { apply(l); },
    t: function (key, fallback) { return tr(current, key) || fallback || ""; }
  };

  /* dropdown */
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
      if (!menu.hasAttribute("hidden") && !menu.contains(e.target) && e.target !== btn) {
        menu.setAttribute("hidden", "");
        btn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hasAttribute("hidden")) {
        menu.setAttribute("hidden", "");
        btn.setAttribute("aria-expanded", "false");
      }
    });
    menu.addEventListener("click", function (e) {
      var pick = e.target.closest ? e.target.closest("[data-lang]") : null;
      if (pick) apply(pick.getAttribute("data-lang"));
      e.stopPropagation();
      menu.setAttribute("hidden", "");
      btn.setAttribute("aria-expanded", "false");
    });
  }

  function init() {
    collect();
    initDropdown();
    document.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-lang]") : null;
      if (b) { apply(b.getAttribute("data-lang")); }
    });
    var start = fromUrl() || stored() || "en";
    apply(start);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
