(function () {
  "use strict";
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  var root = document.querySelector('link[rel="stylesheet"][href$="assets/styles.css"]');
  var prefix = root ? root.getAttribute("href").replace("assets/styles.css", "") : "../";

  var tList = document.getElementById("testimonials");
  var tEmpty = document.getElementById("testimonials-empty");
  var stories = (window.VOC_TESTIMONIALS || []).filter(function (t) { return t && t.quote; });
  if (tList && tEmpty) {
    if (!stories.length) { tList.hidden = true; tEmpty.hidden = false; }
    stories.forEach(function (t) {
      var li = el("li");
      var fig = el("figure", "card");
      fig.style.margin = "0";
      var bq = el("blockquote");
      bq.style.margin = "0 0 0.75rem";
      bq.appendChild(el("p", null, "“" + t.quote + "”"));
      fig.appendChild(bq);
      fig.appendChild(el("figcaption", null, "— " + (t.name || "Anonymous") + (t.role ? ", " + t.role : "")));
      li.appendChild(fig);
      tList.appendChild(li);
    });
  }

  var rList = document.getElementById("reports");
  var rEmpty = document.getElementById("reports-empty");
  var reports = (window.VOC_REPORTS || []).filter(function (r) { return r && r.title && r.file; });
  if (rList && rEmpty) {
    if (!reports.length) { rList.hidden = true; rEmpty.hidden = false; }
    reports.forEach(function (r) {
      var li = el("li");
      var card = el("article", "card");
      card.appendChild(el("h3", null, r.title));
      if (r.summary) card.appendChild(el("p", null, r.summary));
      var a = el("a", "btn btn-primary", "Download " + r.title);
      a.href = prefix + r.file;
      if (r.size) a.appendChild(el("span", null, " (" + r.size + ")"));
      var p = el("p");
      p.appendChild(a);
      card.appendChild(p);
      li.appendChild(card);
      rList.appendChild(li);
    });
  }
})();
