/* Open Movies — landing page behaviour. */
(function () {
  "use strict";

  var cfg = window.OPEN_MOVIES_CONFIG || {};

  function qsa(sel) {
    return Array.prototype.slice.call(document.querySelectorAll(sel));
  }

  /* Apply official links from config.js. */
  qsa('[data-link="instagram"]').forEach(function (el) {
    if (cfg.instagramUrl) el.setAttribute("href", cfg.instagramUrl);
  });
  qsa('[data-link="github"]').forEach(function (el) {
    if (cfg.githubUrl) el.setAttribute("href", cfg.githubUrl);
  });
  qsa('[data-link="support"]').forEach(function (el) {
    el.setAttribute("href", cfg.patreonUrl || cfg.supportPageUrl || "./support.html");
  });

  /* Instagram handle label in the footer link list. */
  if (cfg.instagramUrl) {
    var handleMatch = cfg.instagramUrl.match(/instagram\.com\/([^/?#]+)/i);
    if (handleMatch) {
      var labels = qsa(".link-list a[data-link='instagram'] span:last-child");
      labels.forEach(function (span) {
        span.textContent = "@" + handleMatch[1] + " ↗";
      });
    }
  }

  var form = document.getElementById("waitlist-form");
  var msg = document.getElementById("form-msg");
  var submit = document.getElementById("waitlist-submit");
  var successBox = document.getElementById("waitlist-success");
  var successText = document.getElementById("waitlist-success-text");
  var emailInput = document.getElementById("email");
  var consentInput = document.getElementById("consent");
  var hpInput = document.getElementById("website");
  if (!form) return;

  var loadedAt = Date.now();
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var MESSAGES = {
    check_inbox: "Check your inbox. Open the link in the confirmation email to finish your waitlist entry.",
    already_confirmed: "You are already on the waitlist. We will email you when Open Movies is ready.",
    already_pending: "A confirmation email is already on its way. Open the link in that email to finish your entry.",
    invalid_email: "Enter a valid email address, for example you@example.com.",
    consent_required: "Please agree to receive email updates before you join.",
    rate_limited: "Too many requests from this connection. Please try again later.",
    email_failed: "We could not send the confirmation email now. Please try again in a few minutes.",
    too_fast: "Please take a moment to check your email address and try again.",
    not_configured: "The waitlist form is not open yet. Follow Open Movies on Instagram to hear when it opens.",
    generic: "Something went wrong. Please try again in a few minutes."
  };

  function show(kind, text) {
    msg.setAttribute("data-kind", kind);
    msg.textContent = text;
  }

  function clear() {
    msg.removeAttribute("data-kind");
    msg.textContent = "";
  }

  var ref = "";
  try {
    ref = new URLSearchParams(window.location.search).get("ref") || "";
    ref = ref.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
  } catch (e) { ref = ""; }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clear();
    emailInput.removeAttribute("aria-invalid");

    var email = (emailInput.value || "").trim();
    if (!EMAIL_RE.test(email) || email.length > 254) {
      emailInput.setAttribute("aria-invalid", "true");
      emailInput.focus();
      show("err", MESSAGES.invalid_email);
      return;
    }
    if (!consentInput.checked) {
      consentInput.focus();
      show("err", MESSAGES.consent_required);
      return;
    }
    if (!cfg.waitlistUrl) {
      show("warn", MESSAGES.not_configured);
      return;
    }

    submit.disabled = true;
    var originalLabel = submit.textContent;
    submit.textContent = "Joining…";

    fetch(cfg.waitlistUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "subscribe",
        email: email,
        consent: true,
        website: hpInput ? hpInput.value : "",
        elapsedMs: Date.now() - loadedAt,
        ref: ref
      })
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          return { status: res.status, data: data };
        });
      })
      .then(function (result) {
        var data = result.data || {};
        if (result.status >= 200 && result.status < 300 && data.ok) {
          var key = data.message || "check_inbox";
          if (key === "already_confirmed") {
            show("ok", MESSAGES.already_confirmed);
            return;
          }
          form.style.display = "none";
          successBox.style.display = "block";
          successText.textContent = key === "already_pending" ? MESSAGES.already_pending : MESSAGES.check_inbox;
          return;
        }
        var code = data.error || "generic";
        if (result.status === 429) code = "rate_limited";
        show("err", MESSAGES[code] || MESSAGES.generic);
      })
      .catch(function () {
        show("err", MESSAGES.generic);
      })
      .then(function () {
        submit.disabled = false;
        submit.textContent = originalLabel;
      });
  });
})();
