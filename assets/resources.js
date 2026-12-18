(function () {
  "use strict";
  var list = document.getElementById("resource-list");
  var data = window.VOC_RESOURCES;
  if (!list) return;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function newTabNote() {
    return el("span", "visually-hidden", " (opens in a new tab)");
  }

  // Finds phone numbers and email addresses in plain text and makes them tappable.
  var PATTERN = new RegExp([
    "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}",   // email
    "\\b1-\\d{3}-\\d{3}-\\d{4}\\b",                       // 1-800-555-1234
    "\\b\\d{3}-\\d{3}-\\d{4}(?: ext\\. \\d+)?",            // 905-555-1234 ext. 123
    "\\b310-2222\\b",                                     // Ontario Health atHome
    "\\b[2-9]-[1-9]-[1-9]\\b",                            // 9-8-8, 8-1-1, 2-1-1
    "\\b911\\b"
  ].join("|"), "g");

  function linkify(text, parent) {
    var last = 0, m;
    PATTERN.lastIndex = 0;
    while ((m = PATTERN.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      var match = m[0];
      var a = el("a", null, match);
      if (match.indexOf("@") > -1) {
        a.href = "mailto:" + match;
      } else {
        var ext = match.match(/ext\. (\d+)/);
        var digits = match.replace(/ext\..*/, "").replace(/\D/g, "");
        a.href = "tel:" + digits + (ext ? "," + ext[1] : "");
      }
      parent.appendChild(a);
      last = m.index + match.length;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }

  if (!Array.isArray(data) || data.length === 0) {
    list.appendChild(el("p", null, "Our resource list is being updated. Please contact us and we will help you find a service. In an emergency, call 911."));
    return;
  }

  data.forEach(function (group) {
    var card = el("section", "resource-card" + (group.emergency ? " is-emergency" : ""));
    card.appendChild(el("h2", null, group.category));
    var ul = el("ul", "resource-items");
    (group.items || []).forEach(function (item) {
      var li = el("li");
      if (item.url) {
        var a = el("a", "res-name", item.name);
        a.href = item.url;
        a.target = "_blank";
        a.rel = "noopener";
        a.appendChild(newTabNote());
        li.appendChild(a);
      } else {
        li.appendChild(el("span", "res-name", item.name));
      }
      if (item.text) {
        var p = el("p");
        linkify(item.text, p);
        li.appendChild(p);
      }
      if (item.address) {
        var ap = el("p");
        var map = el("a", null, item.address);
        map.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(item.address);
        map.target = "_blank";
        map.rel = "noopener";
        map.appendChild(el("span", "visually-hidden", " (opens map in a new tab)"));
        ap.appendChild(document.createTextNode("Mail: "));
        ap.appendChild(map);
        li.appendChild(ap);
      }
      ul.appendChild(li);
    });
    card.appendChild(ul);
    list.appendChild(card);
  });
})();
