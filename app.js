/* Mingxin Medical Tourism — plan builder, package modal, filters, header */
(function () {
  "use strict";

  var WA = "https://wa.me/8617561693933";
  var MAIL = "andrew@mingxinhealth.com";
  var STORE = "mx_plan";

  var EN_UI = {
    addToPlan: "Add to plan",
    added: "Added",
    details: "Details",
    empty: "Nothing here yet. Pick a package and we will prepare a written proposal — no payment is required.",
    total: "Service fee total",
    fine: "Hospital charges are estimated and collected by the hospital separately — they never pass through us.",
    yourName: "Your name",
    email: "Email",
    phone: "WhatsApp",
    country: "Country",
    notes: "Diagnosis and travel dates (optional)",
    sendWa: "Send by WhatsApp",
    sendEmail: "Send by email",
    remove: "Remove",
    incl: "What is included",
    excl: "Not included",
    x1: "Flights, visa and insurance",
    x2: "Hospital treatment charges",
    x3: "Accommodation beyond the package",
    note: "This is a request, not a payment. A written proposal comes before any invoice.",
    needOne: "Add at least one package.",
    sentTitle: "Request prepared",
    sentBody: "We opened WhatsApp or your email app with the message ready to send. If no window appeared, copy the text below.",
    planLabel: "Your details"
  };

  function ui(key) {
    var lang = window.MXLANG ? window.MXLANG.get() : "en";
    if (lang !== "en" && window.MX_I18N && window.MX_I18N[lang] && window.MX_I18N[lang]["ui." + key]) {
      return window.MX_I18N[lang]["ui." + key];
    }
    return EN_UI[key] || "";
  }

  /* ---------- model ---------- */
  function cards() {
    return Array.prototype.slice.call(document.querySelectorAll("#pkgGrid .pkg"));
  }

  function cardById(id) {
    return cards().filter(function (c) { return c.getAttribute("data-id") === id; })[0] || null;
  }

  function info(card) {
    var h3 = card.querySelector("h3");
    var sub = card.querySelector(".pkg-sub");
    var img = card.querySelector(".pkg-media img");
    var tag = card.querySelector(".tag");
    return {
      id: card.getAttribute("data-id"),
      price: parseInt(card.getAttribute("data-price"), 10) || 0,
      name: h3 ? h3.textContent.trim() : "",
      sub: sub ? sub.textContent.trim() : "",
      img: img ? img.getAttribute("src") : "",
      alt: img ? img.getAttribute("alt") : "",
      tag: tag ? tag.textContent.trim() : "",
      incl: Array.prototype.slice.call(card.querySelectorAll(".pkg-incl li")).map(function (li) {
        return li.textContent.trim();
      })
    };
  }

  function money(n) { return "$" + n.toLocaleString("en-US"); }

  function load() {
    try {
      var v = JSON.parse(localStorage.getItem(STORE) || "[]");
      return Array.isArray(v) ? v.filter(function (id) { return !!cardById(id); }) : [];
    } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(STORE, JSON.stringify(list)); } catch (e) {}
  }

  var plan = load();

  /* ---------- header ---------- */
  var hdr = document.getElementById("hdr");
  var mmenu = document.getElementById("mmenu");
  var burger = document.getElementById("burger");

  window.addEventListener("scroll", function () {
    if (!hdr) return;
    if (window.scrollY > 12) hdr.classList.add("scrolled");
    else hdr.classList.remove("scrolled");
  }, { passive: true });

  if (burger && mmenu) {
    burger.addEventListener("click", function () {
      var open = mmenu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mmenu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        mmenu.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- filters ---------- */
  var filters = document.getElementById("filters");
  if (filters) {
    filters.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-filter]");
      if (!b) return;
      filters.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      var f = b.getAttribute("data-filter");
      cards().forEach(function (c) {
        var show = f === "all" || c.getAttribute("data-cat") === f;
        c.classList.toggle("hide", !show);
      });
    });
  }

  /* ---------- counter ---------- */
  function syncCount() {
    var cnt = document.getElementById("planCnt");
    if (!cnt) return;
    cnt.textContent = plan.length;
    if (plan.length) cnt.removeAttribute("hidden");
    else cnt.setAttribute("hidden", "");
  }

  /* ---------- drawer ---------- */
  var scrim = document.getElementById("scrim");
  var drawer = document.getElementById("drawer");
  var drBody = document.getElementById("drBody");
  var modal = document.getElementById("modal");
  var modalBox = document.getElementById("modalBox");

  function lock(on) {
    document.body.classList.toggle("lock", !!on);
  }

  function openDrawer() {
    if (!drawer) return;
    renderDrawer();
    drawer.classList.add("on");
    drawer.setAttribute("aria-hidden", "false");
    if (scrim) scrim.classList.add("on");
    lock(true);
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("on");
    drawer.setAttribute("aria-hidden", "true");
    if (!modal || !modal.classList.contains("on")) {
      if (scrim) scrim.classList.remove("on");
      lock(false);
    }
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove("on");
    modal.setAttribute("aria-hidden", "true");
    if (!drawer || !drawer.classList.contains("on")) {
      if (scrim) scrim.classList.remove("on");
      lock(false);
    }
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function renderDrawer() {
    if (!drBody) return;
    if (!plan.length) {
      drBody.innerHTML = '<div class="dr-empty">' + esc(ui("empty")) + "</div>";
      return;
    }
    var rows = plan.map(function (id) {
      var d = info(cardById(id));
      return '<div class="dr-item" data-row="' + esc(d.id) + '">' +
        '<div><div class="nm">' + esc(d.name) + '</div><div class="mt">' + esc(d.sub) +
        '<br><button class="rm" data-rm="' + esc(d.id) + '" type="button">' + esc(ui("remove")) + "</button></div></div>" +
        '<div class="pr">' + money(d.price) + "</div></div>";
    }).join("");
    var total = plan.reduce(function (s, id) { return s + info(cardById(id)).price; }, 0);

    drBody.innerHTML =
      rows +
      '<div class="dr-total"><span>' + esc(ui("total")) + "</span><b>" + money(total) + "</b></div>" +
      '<p class="dr-fine">' + esc(ui("fine")) + "</p>" +
      '<div class="dr-form">' +
        '<h4>' + esc(ui("planLabel")) + "</h4>" +
        '<div class="field"><label for="fName">' + esc(ui("yourName")) + '</label><input id="fName" autocomplete="name"></div>' +
        '<div class="field"><label for="fEmail">' + esc(ui("email")) + '</label><input id="fEmail" type="email" autocomplete="email"></div>' +
        '<div class="field"><label for="fPhone">' + esc(ui("phone")) + '</label><input id="fPhone" autocomplete="tel" placeholder="+"></div>' +
        '<div class="field"><label for="fCountry">' + esc(ui("country")) + '</label><input id="fCountry" autocomplete="country-name"></div>' +
        '<div class="field"><label for="fNotes">' + esc(ui("notes")) + '</label><textarea id="fNotes"></textarea></div>' +
        '<div class="dr-actions">' +
          '<button class="btn-solid" id="sendWa" type="button">' + esc(ui("sendWa")) + "</button>" +
          '<button class="btn-out" id="sendEmail" type="button">' + esc(ui("sendEmail")) + "</button>" +
        "</div>" +
        '<p class="dr-fine" style="margin-top:12px">' + esc(ui("note")) + "</p>" +
        '<div id="drDone"></div>' +
      "</div>";

    drBody.querySelectorAll("[data-rm]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-rm");
        plan = plan.filter(function (x) { return x !== id; });
        save(plan); syncCount(); renderDrawer(); syncAddButtons();
      });
    });
    var wa = document.getElementById("sendWa");
    var em = document.getElementById("sendEmail");
    if (wa) wa.addEventListener("click", function () { send("wa"); });
    if (em) em.addEventListener("click", function () { send("em"); });
  }

  function message() {
    var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; };
    var total = plan.reduce(function (s, id) { return s + info(cardById(id)).price; }, 0);
    var lines = ["New plan request — Mingxin Medical Tourism (China)", ""];
    lines.push("Packages:");
    plan.forEach(function (id) {
      var d = info(cardById(id));
      lines.push("- " + d.name + " (" + d.sub + ") — service fee " + money(d.price));
    });
    lines.push("");
    lines.push("Service fee total: " + money(total));
    lines.push("Hospital treatment charges are quoted separately by the hospital.");
    lines.push("");
    lines.push("Name: " + (v("fName") || "-"));
    lines.push("Email: " + (v("fEmail") || "-"));
    lines.push("WhatsApp: " + (v("fPhone") || "-"));
    lines.push("Country: " + (v("fCountry") || "-"));
    lines.push("Diagnosis / dates: " + (v("fNotes") || "-"));
    return lines.join("\n");
  }

  function send(kind) {
    if (!plan.length) { renderDrawer(); return; }
    var msg = message();
    var done = document.getElementById("drDone");
    var encoded = encodeURIComponent(msg);
    var href = kind === "wa"
      ? WA + "?text=" + encoded
      : "mailto:" + MAIL + "?subject=" + encodeURIComponent("Plan request — Mingxin Medical Tourism") + "&body=" + encoded;
    if (done) {
      done.innerHTML = '<div class="dr-done"><b>' + esc(ui("sentTitle")) + "</b>" + esc(ui("sentBody")) +
        '<div class="links">' +
        '<a class="wa" href="' + WA + "?text=" + encoded + '" target="_blank" rel="noopener">' + esc(ui("sendWa")) + "</a>" +
        '<a class="em" href="mailto:' + MAIL + "?subject=" + encodeURIComponent("Plan request — Mingxin Medical Tourism") +
        "&body=" + encoded + '">' + esc(ui("sendEmail")) + "</a></div></div>";
    }
    window.open(href, "_blank", "noopener");
  }

  /* ---------- modal ---------- */
  function openModal(id) {
    var card = cardById(id);
    if (!card || !modal || !modalBox) return;
    var d = info(card);
    modalBox.innerHTML =
      '<button class="mclose" type="button" aria-label="Close">&times;</button>' +
      '<div class="mimg"><img src="' + esc(d.img) + '" alt="' + esc(d.alt) + '"></div>' +
      '<div class="mbody">' +
        '<div class="tagline">' + esc(d.tag) + "</div>" +
        "<h3>" + esc(d.name) + "</h3>" +
        '<p class="msub">' + esc(d.sub) + "</p>" +
        '<div class="mprice"><b>' + money(d.price) + '</b><span>' + esc(ui("fine")) + "</span></div>" +
        "<h5>" + esc(ui("incl")) + "</h5><ul>" +
          d.incl.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") +
        "</ul>" +
        '<h5 style="margin-top:22px">' + esc(ui("excl")) + '</h5><ul class="excl">' +
          ["x1", "x2", "x3"].map(function (k) { return "<li>" + esc(ui(k)) + "</li>"; }).join("") +
        "</ul>" +
        '<div class="macts">' +
          '<button class="btn-add" data-add="1" type="button">' + esc(ui("addToPlan")) + "</button>" +
          '<a class="btn-line" href="' + WA + '" target="_blank" rel="noopener">' + esc(ui("sendWa")) + "</a>" +
        "</div>" +
        '<p class="dr-fine" style="margin-top:16px">' + esc(ui("note")) + "</p>" +
      "</div>";
    modal.classList.add("on");
    modal.setAttribute("aria-hidden", "false");
    if (scrim) scrim.classList.add("on");
    lock(true);
    modalBox.scrollTop = 0;
    var close = modalBox.querySelector(".mclose");
    if (close) close.addEventListener("click", closeModal);
    var add = modalBox.querySelector("[data-add]");
    if (add) {
      add.addEventListener("click", function () {
        addPlan(d.id, add);
        closeModal();
      });
    }
  }

  /* ---------- add to plan ---------- */
  function addPlan(id, btn) {
    if (plan.indexOf(id) === -1) { plan.push(id); save(plan); syncCount(); renderDrawer(); }
    if (btn) {
      btn.textContent = ui("added");
      btn.classList.add("added");
      setTimeout(function () {
        btn.textContent = ui("addToPlan");
        btn.classList.remove("added");
      }, 1500);
    }
  }

  function syncAddButtons() {
    document.querySelectorAll("#pkgGrid [data-add]").forEach(function (b) {
      if (!b.classList.contains("added")) b.textContent = ui("addToPlan");
    });
  }

  document.addEventListener("click", function (e) {
    var addBtn = e.target.closest ? e.target.closest("#pkgGrid [data-add]") : null;
    if (addBtn) {
      var card = addBtn.closest(".pkg");
      addPlan(card.getAttribute("data-id"), addBtn);
      return;
    }
    var det = e.target.closest ? e.target.closest("[data-detail]") : null;
    if (det) {
      openModal(det.closest(".pkg").getAttribute("data-id"));
      return;
    }
    if (e.target.closest && e.target.closest("#planBtn")) { openDrawer(); return; }
    if (e.target.closest && e.target.closest("#drClose")) { closeDrawer(); return; }
    if (e.target === scrim) { closeDrawer(); closeModal(); return; }
    if (e.target === modal) { closeModal(); return; }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (modal && modal.classList.contains("on")) closeModal();
    else if (drawer && drawer.classList.contains("on")) closeDrawer();
  });

  document.addEventListener("mxlang", function () {
    syncAddButtons();
    if (drawer && drawer.classList.contains("on")) renderDrawer();
  });

  syncCount();
  syncAddButtons();
})();
