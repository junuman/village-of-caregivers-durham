(function () {
  "use strict";

  /* ---------- Masked email ----------
   * The address is built here so it never appears in the page's HTML,
   * which keeps it away from spam bots.
   */
  function email() {
    return ["village", "of", "caregivers", ".", "durham"].join("") + "@" + ["gmail", "com"].join(".");
  }
  window.VOC_EMAIL = email;

  function emailLink() {
    var a = document.createElement("a");
    a.href = "mailto:" + email();
    a.textContent = email();
    return a;
  }
  window.VOC_EMAIL_LINK = emailLink;

  document.querySelectorAll(".email-reveal-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var wrap = btn.closest(".email-reveal");
      var link = emailLink();
      wrap.innerHTML = "";
      wrap.appendChild(link);
      link.focus();
    });
  });

  /* ---------- Announcement bar (can be closed) ---------- */
  var announce = document.getElementById("announce");
  if (announce) {
    var key = "voc-announce-closed";
    try {
      if (sessionStorage.getItem(key) === "1") announce.hidden = true;
    } catch (e) { /* storage not available */ }
    var closeBtn = announce.querySelector(".announce-close");
    closeBtn.addEventListener("click", function () {
      announce.hidden = true;
      try { sessionStorage.setItem(key, "1"); } catch (e) { /* ignore */ }
      var main = document.getElementById("main");
      if (main) main.focus();
    });
  }

  /* ---------- Mobile menu (full-screen panel) ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var closeNav = nav && nav.querySelector(".nav-close");
  if (!toggle || !nav) return;

  function focusables() {
    return Array.prototype.filter.call(
      nav.querySelectorAll("a, button"),
      function (el) { return el.offsetParent !== null; }
    );
  }

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    document.documentElement.classList.toggle("menu-open", open);
    if (open) {
      var items = focusables();
      if (items.length) items[0].focus();
    } else {
      toggle.focus();
    }
  }

  toggle.addEventListener("click", function () { setOpen(true); });
  if (closeNav) closeNav.addEventListener("click", function () { setOpen(false); });

  document.addEventListener("keydown", function (e) {
    if (!nav.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Tab") {
      // Keep keyboard focus inside the open menu.
      var items = focusables();
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Close the menu if the screen gets wide enough to show the full navigation.
  window.addEventListener("resize", function () {
    if (window.innerWidth > 1100 && nav.classList.contains("is-open")) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.documentElement.classList.remove("menu-open");
    }
  });
})();
