/*
 * "Ask the Village" chat assistant.
 *
 * Adds a chat button to every page. Questions are sent to the Village's chat
 * service (a Cloudflare Worker, see chat-worker/), which answers using the
 * website's content. The conversation lives only in this browser tab: it is
 * not saved, and it is gone when the tab closes.
 *
 * Accessibility: a real <button> opens a labelled, non-modal dialog; Escape
 * closes it and returns focus; finished answers are announced to screen
 * readers once (not word by word); all targets are at least 44px.
 */
(function () {
  "use strict";

  var script = document.currentScript;
  var ENDPOINT = script && script.getAttribute("data-endpoint");
  var PRIVACY = (script && script.getAttribute("data-privacy")) || "/privacy/#chat";
  if (!ENDPOINT || !window.fetch || !window.ReadableStream) return;

  var MAX_TURNS = 20;
  var MAX_CHARS = 1500;
  var history = []; // { role: "user" | "assistant", content: string }
  var busy = false;

  var ICON_CHAT = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  // ---------- Build the widget ----------
  var launcher = document.createElement("button");
  launcher.type = "button";
  launcher.className = "chat-launcher";
  launcher.setAttribute("aria-expanded", "false");
  launcher.setAttribute("aria-controls", "chat-panel");
  launcher.innerHTML = ICON_CHAT + "<span>Ask the Village</span>";

  var panel = document.createElement("section");
  panel.id = "chat-panel";
  panel.className = "chat-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", "chat-title");
  panel.hidden = true;
  panel.innerHTML =
    '<div class="chat-head">' +
      '<h2 id="chat-title" class="chat-title">Ask the Village</h2>' +
      '<button type="button" class="chat-close">' + ICON_CLOSE + '<span class="visually-hidden">Close chat</span></button>' +
    "</div>" +
    '<div class="chat-log" id="chat-log">' +
      '<div class="chat-msg chat-bot">' +
        "<p>Hello! I'm the Village's AI assistant. I can answer questions about our programs, events and resources, in your language.</p>" +
        '<p class="chat-note">I use information from this website and can make mistakes. Please don\'t share private health details. ' +
        '<a href="' + PRIVACY + '">How the chat works</a>. In a crisis, call <a href="tel:911">911</a> or <a href="tel:988">988</a>.</p>' +
      "</div>" +
    "</div>" +
    '<p class="visually-hidden" aria-live="polite" id="chat-live"></p>' +
    '<form class="chat-form" novalidate>' +
      '<label for="chat-input" class="chat-label">Your question</label>' +
      '<div class="chat-row">' +
        '<textarea id="chat-input" rows="2" maxlength="' + MAX_CHARS + '" autocomplete="off"></textarea>' +
        '<button type="submit" class="btn btn-primary chat-send">Send</button>' +
      "</div>" +
    "</form>";

  document.body.appendChild(launcher);
  document.body.appendChild(panel);

  var log = panel.querySelector("#chat-log");
  var live = panel.querySelector("#chat-live");
  var form = panel.querySelector(".chat-form");
  var input = panel.querySelector("#chat-input");
  var send = panel.querySelector(".chat-send");
  var closeBtn = panel.querySelector(".chat-close");

  // ---------- Open and close ----------
  function open() {
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("chat-open");
    input.focus();
  }
  function close() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("chat-open");
    launcher.focus();
  }
  launcher.addEventListener("click", function () {
    if (panel.hidden) open(); else close();
  });
  closeBtn.addEventListener("click", close);
  panel.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { e.preventDefault(); close(); }
  });

  // ---------- Showing messages ----------
  // Answers are shown as plain text (never as HTML), with links made clickable.
  function render(el, text) {
    el.textContent = "";
    var clean = text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#+\s*/gm, "");
    var parts = clean.split(/(https?:\/\/[^\s)]+[^\s).,;:!?'"])/g);
    parts.forEach(function (part, i) {
      if (i % 2 === 1) {
        var a = document.createElement("a");
        a.href = part;
        a.textContent = part.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
        if (a.hostname !== location.hostname) {
          a.target = "_blank";
          a.rel = "noopener";
          var hint = document.createElement("span");
          hint.className = "visually-hidden";
          hint.textContent = " (opens in a new tab)";
          a.appendChild(hint);
        }
        el.appendChild(a);
      } else {
        el.appendChild(document.createTextNode(part));
      }
    });
  }

  function addMessage(role, text) {
    var wrap = document.createElement("div");
    wrap.className = "chat-msg " + (role === "user" ? "chat-user" : "chat-bot");
    var who = document.createElement("span");
    who.className = "visually-hidden";
    who.textContent = role === "user" ? "You said: " : "Village assistant: ";
    var body = document.createElement("p");
    body.className = "chat-text";
    if (text) render(body, text);
    wrap.appendChild(who);
    wrap.appendChild(body);
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
    return body;
  }

  function setBusy(state) {
    busy = state;
    send.setAttribute("aria-disabled", state ? "true" : "false");
    send.textContent = state ? "Sending…" : "Send";
  }

  // ---------- Sending ----------
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true }));
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    var question = input.value.trim();
    if (!question) { input.focus(); return; }

    if (history.length >= MAX_TURNS) {
      var full = addMessage("assistant", "");
      render(full, "This conversation is getting long. Please reload the page to start a new one, or use our Contact page: " + location.origin + "/contact/");
      live.textContent = full.textContent;
      return;
    }

    input.value = "";
    addMessage("user", question);
    history.push({ role: "user", content: question.slice(0, MAX_CHARS) });

    var answerEl = addMessage("assistant", "");
    answerEl.classList.add("chat-typing");
    answerEl.textContent = "Thinking…";
    setBusy(true);

    var answer = "";
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    })
      .then(function (res) {
        if (!res.ok || !res.body) {
          return res.text().then(function (t) {
            throw new Error(t && t.length < 200 ? t : "Request failed");
          });
        }
        var reader = res.body.getReader();
        var decoder = new TextDecoder();
        answerEl.classList.remove("chat-typing");
        function read() {
          return reader.read().then(function (chunk) {
            if (chunk.done) return;
            answer += decoder.decode(chunk.value, { stream: true });
            render(answerEl, answer);
            log.scrollTop = log.scrollHeight;
            return read();
          });
        }
        return read();
      })
      .then(function () {
        answer = answer.trim();
        if (!answer) throw new Error("Empty answer");
        history.push({ role: "assistant", content: answer });
      })
      .catch(function (err) {
        history.pop(); // forget the unanswered question so the visitor can retry
        answerEl.classList.remove("chat-typing");
        var msg = err && err.message && !/fetch|network|Request failed|Empty answer/i.test(err.message)
          ? err.message
          : "Sorry, I couldn't connect just now. Please try again, or use our Contact page: " + location.origin + "/contact/";
        render(answerEl, msg);
        answer = msg;
      })
      .then(function () {
        live.textContent = answerEl.textContent;
        setBusy(false);
      });
  });
})();
