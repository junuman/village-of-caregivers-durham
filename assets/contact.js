(function () {
  "use strict";
  var form = document.getElementById("contact-form");
  if (!form) return;

  var status = document.getElementById("form-status");
  var summary = document.getElementById("form-errors");
  var button = form.querySelector("button[type=submit]");
  var hint = document.getElementById("submit-hint");
  var consent = document.getElementById("consent");

  var CONSENT_MSG = "Please check the consent box so we can receive your message.";
  var rules = [
    { id: "name", message: "Please enter your name." },
    { id: "contact", message: "Please enter an email address or phone number so we can reply." },
    { id: "topic", message: "Please choose what you are contacting us about." },
    { id: "message", message: "Please enter your message." },
    { id: "consent", message: CONSENT_MSG }
  ];

  // The Send button looks and is announced as disabled until consent is given.
  // (aria-disabled, not disabled, so a press can still explain what is missing.)
  function syncButton() {
    var ok = consent.checked;
    button.setAttribute("aria-disabled", ok ? "false" : "true");
    hint.hidden = ok;
  }
  consent.addEventListener("change", syncButton);
  syncButton();

  function isEmpty(field) {
    return field.type === "checkbox" ? !field.checked : !field.value.trim();
  }

  function setError(field, msg) {
    var err = document.getElementById(field.id + "-error");
    if (msg) {
      field.setAttribute("aria-invalid", "true");
      err.textContent = msg;
      err.hidden = false;
    } else {
      field.removeAttribute("aria-invalid");
      err.textContent = "";
      err.hidden = true;
    }
  }

  function validate() {
    var errors = [];
    rules.forEach(function (rule) {
      var field = document.getElementById(rule.id);
      var msg = isEmpty(field) ? rule.message : "";
      if (!msg && rule.id === "contact") {
        var v = field.value.trim();
        var looksEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        var looksPhone = (v.replace(/\D/g, "").length >= 7) && /^[\d\s()+.\-x]+$/i.test(v);
        if (!looksEmail && !looksPhone) {
          msg = "Please enter a valid email address (like name@example.com) or a phone number.";
        }
      }
      setError(field, msg);
      if (msg) errors.push({ id: rule.id, message: msg });
    });
    return errors;
  }

  function showSummary(errors) {
    summary.innerHTML = "";
    var h = document.createElement("h3");
    h.textContent = errors.length === 1
      ? "There is 1 problem with the form"
      : "There are " + errors.length + " problems with the form";
    summary.appendChild(h);
    var ul = document.createElement("ul");
    errors.forEach(function (e) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + e.id;
      a.textContent = e.message;
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        document.getElementById(e.id).focus();
      });
      li.appendChild(a);
      ul.appendChild(li);
    });
    summary.appendChild(ul);
    summary.hidden = false;
    summary.focus();
  }

  function showStatus(nodes, isError) {
    status.innerHTML = "";
    var p = document.createElement("p");
    nodes.forEach(function (n) { p.appendChild(typeof n === "string" ? document.createTextNode(n) : n); });
    status.appendChild(p);
    status.className = "form-status" + (isError ? " is-error" : "");
    status.hidden = false;
    status.focus();
  }

  function emailFallback(prefix) {
    return [prefix + " Please email us at ", window.VOC_EMAIL_LINK ? window.VOC_EMAIL_LINK() : "the address in the footer", "."];
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    status.hidden = true;

    var errors = validate();
    if (errors.length) {
      showSummary(errors);
      return;
    }
    summary.hidden = true;

    var endpoint = form.getAttribute("data-endpoint");
    if (!endpoint) {
      showStatus(emailFallback("Sorry, our message form is not connected yet."), true);
      return;
    }

    document.getElementById("consent-time").value = new Date().toISOString();
    button.setAttribute("aria-disabled", "true");
    button.textContent = "Sending…";

    var data = new FormData(form);
    // If they gave an email address, pressing Reply in the inbox answers them directly.
    var reach = document.getElementById("contact").value.trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reach)) data.append("_replyto", reach);

    fetch(endpoint, {
      method: "POST",
      body: data,
      headers: { Accept: "application/json" }
    })
      .then(function (res) {
        if (!res.ok) throw new Error("Request failed");
        form.hidden = true;
        showStatus(["Thank you. We have received your message and will be in touch soon."]);
      })
      .catch(function () {
        showStatus(emailFallback("Sorry, your message could not be sent. Please try again."), true);
      })
      .then(function () {
        button.textContent = "Send message";
        syncButton();
      });
  });

  // Clear a field's error as soon as the person fixes it.
  rules.forEach(function (rule) {
    var field = document.getElementById(rule.id);
    field.addEventListener("change", function () {
      if (field.getAttribute("aria-invalid") && !isEmpty(field)) setError(field, "");
    });
  });
})();
