(function () {
  "use strict";
  var list = document.getElementById("event-list");
  var empty = document.getElementById("event-empty");
  if (!list || !empty) return;

  var events = Array.isArray(window.VOC_EVENTS) ? window.VOC_EVENTS : [];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December"];
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  function nums(str) { return (str || "").split("-").map(Number); }

  // The last moment an event could still be happening: end of its day, or end of its month.
  function endOf(e) {
    var d = nums(e.date);
    if (d.length === 3 && !d.some(isNaN)) return new Date(d[0], d[1] - 1, d[2], 23, 59);
    var m = nums(e.month);
    if (m.length === 2 && !m.some(isNaN)) return new Date(m[0], m[1], 0, 23, 59);
    return null;
  }
  function sortKey(e) {
    var d = nums(e.date);
    if (d.length === 3 && !d.some(isNaN)) return new Date(d[0], d[1] - 1, d[2]).getTime();
    var m = nums(e.month);
    return new Date(m[0], m[1] - 1, 28).getTime(); // undated events sort late in their month
  }
  function whenText(e) {
    var d = nums(e.date);
    if (d.length === 3 && !d.some(isNaN)) {
      var dt = new Date(d[0], d[1] - 1, d[2]);
      return DAYS[dt.getDay()] + ", " + MONTHS[d[1] - 1] + " " + d[2] + ", " + d[0] + (e.time ? ", " + e.time : "");
    }
    var m = nums(e.month);
    return MONTHS[m[1] - 1] + " " + m[0] + " (date coming soon)";
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function detail(dl, label, value) {
    if (!value) return;
    dl.appendChild(el("dt", null, label));
    var dd = el("dd");
    if (value.nodeType) dd.appendChild(value); else dd.textContent = value;
    dl.appendChild(dd);
  }

  var now = new Date();
  var upcoming = events
    .filter(function (e) { var end = e && e.event && endOf(e); return end && end >= now; })
    .sort(function (a, b) { return sortKey(a) - sortKey(b); });

  if (upcoming.length === 0) {
    empty.hidden = false;
    return;
  }

  upcoming.forEach(function (e, i) {
    var li = el("li");
    var card = el("article", "event-card" + (i === 0 ? " is-next" : ""));
    if (i === 0) card.appendChild(el("span", "event-flag", "Next event"));
    card.appendChild(el("h3", null, e.event));

    var dl = el("dl", "event-details");
    detail(dl, "Theme", e.theme);
    detail(dl, "When", whenText(e));
    detail(dl, "Where", e.where || "Date and place coming soon");
    detail(dl, "Language", e.language);
    detail(dl, "Accessibility", e.accessibility);
    if (!e.signupUrl) detail(dl, "Sign up", "Opens soon");
    card.appendChild(dl);

    if (e.description) card.appendChild(el("p", null, e.description));

    if (e.signupUrl) {
      var a = el("a", "btn btn-primary", "Sign up");
      a.href = e.signupUrl;
      a.target = "_blank";
      a.rel = "noopener";
      a.appendChild(el("span", "visually-hidden", " for " + e.event + (e.theme ? ", " + e.theme : "") + " (opens in a new tab)"));
      var p = el("p");
      p.appendChild(a);
      card.appendChild(p);
    }
    li.appendChild(card);
    list.appendChild(li);
  });
})();
