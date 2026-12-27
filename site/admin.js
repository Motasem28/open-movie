/* Open Movies — waitlist admin page. Requires the admin token (never stored). */
(function () {
  "use strict";

  var cfg = window.OPEN_MOVIES_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var tokenInput = $("admin-token");
  var msg = $("admin-msg");
  var app = $("admin-app");
  var subscribers = [];
  var token = "";

  function show(kind, text) {
    msg.setAttribute("data-kind", kind);
    msg.textContent = text;
  }

  function clearMsg() {
    msg.removeAttribute("data-kind");
    msg.textContent = "";
  }

  tokenInput.value = ""; // never restore from storage

  function api(body) {
    if (!cfg.waitlistUrl) {
      return Promise.reject(new Error("not_configured"));
    }
    return fetch(cfg.waitlistUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": token },
      body: JSON.stringify(body)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok || !data.ok) {
          throw new Error(data.error || ("http_" + res.status));
        }
        return data;
      });
    });
  }

  function fmt(value) {
    if (!value) return "—";
    var d = new Date(value);
    if (isNaN(d.getTime())) return String(value);
    return d.toISOString().replace("T", " ").slice(0, 16) + "Z";
  }

  function renderStats(stats) {
    var box = $("stats");
    box.innerHTML = "";
    [
      ["Total entries", stats.total],
      ["Confirmed", stats.confirmed],
      ["Awaiting confirmation", stats.pending],
      ["Unsubscribed", stats.unsubscribed],
      ["Confirmed with updates on", stats.consent_updates],
      ["Launch sent", stats.launch_sent]
    ].forEach(function (pair) {
      var div = document.createElement("div");
      div.className = "stat";
      var b = document.createElement("b");
      b.textContent = String(pair[1]);
      var s = document.createElement("span");
      s.textContent = pair[0];
      div.appendChild(b);
      div.appendChild(s);
      box.appendChild(div);
    });
  }

  function renderTable() {
    var needle = ($("filter").value || "").trim().toLowerCase();
    var tbody = $("subscribers");
    tbody.innerHTML = "";
    subscribers
      .filter(function (row) {
        if (!needle) return true;
        return (row.email + " " + row.status + " " + (row.ref || "")).toLowerCase().indexOf(needle) !== -1;
      })
      .forEach(function (row) {
        var tr = document.createElement("tr");
        [row.email, row.status, row.consent_updates ? "yes" : "no", row.ref || "—", fmt(row.created_at), fmt(row.confirmed_at), fmt(row.launch_sent_at)].forEach(function (value) {
          var td = document.createElement("td");
          td.textContent = String(value);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
    if (!tbody.children.length) {
      var tr = document.createElement("tr");
      var td = document.createElement("td");
      td.colSpan = 7;
      td.textContent = "No entries to show.";
      tr.appendChild(td);
      tbody.appendChild(tr);
    }
  }

  function load() {
    clearMsg();
    token = tokenInput.value.trim();
    if (!token) {
      show("err", "Enter the admin token.");
      return;
    }
    if (!cfg.waitlistUrl) {
      show("err", "Waitlist backend URL is not set in config.js yet.");
      return;
    }
    $("load-btn").disabled = true;
    api({ action: "admin_stats" })
      .then(function (data) {
        return api({ action: "admin_list" }).then(function (list) {
          subscribers = list.subscribers || [];
          renderStats(data.stats);
          renderTable();
          app.hidden = false;
        });
      })
      .catch(function (err) {
        if (err.message === "unauthorized") show("err", "The admin token was not accepted.");
        else show("err", "Could not load the waitlist (" + err.message + ").");
      })
      .then(function () { $("load-btn").disabled = false; });
  }

  function readAnnouncement() {
    return {
      subject: $("ann-subject").value,
      heading: $("ann-heading").value,
      body: $("ann-body").value,
      ctaLabel: $("ann-cta-label").value,
      ctaUrl: $("ann-cta-url").value
    };
  }

  function preview() {
    clearMsg();
    api({ action: "admin_preview", announcement: readAnnouncement() })
      .then(function (data) {
        var frame = $("preview-frame");
        frame.hidden = false;
        frame.srcdoc = data.html;
        $("preview-count").textContent =
          "This announcement will go to " + data.recipients + " confirmed subscriber(s) with updates on. " +
          (data.already_sent ? data.already_sent + " already received a launch announcement. " : "") +
          "Subject: " + data.subject;
      })
      .catch(function (err) { show("err", "Preview failed: " + err.message); });
  }

  function sendTest() {
    clearMsg();
    var email = ($("test-email").value || "").trim();
    if (!email) { show("err", "Enter a test email address."); return; }
    api({ action: "admin_send_test", announcement: readAnnouncement(), testEmail: email })
      .then(function () { show("ok", "Test email sent to " + email + "."); })
      .catch(function (err) { show("err", "Test send failed: " + err.message); });
  }

  function sendBatch() {
    clearMsg();
    if (!$("approve").checked) { show("err", "Tick the approval box first."); return; }
    if ($("confirm-send").value.trim() !== "SEND") { show("err", "Type SEND in the confirmation field."); return; }
    var count = subscribers.filter(function (r) { return r.status === "confirmed" && r.consent_updates && !r.launch_sent_at; }).length;
    if (!count) { show("warn", "No confirmed subscriber is waiting for the launch announcement."); return; }
    if (!window.confirm("Send the approved announcement to up to " + count + " subscriber(s) now?")) return;
    $("send-btn").disabled = true;
    api({ action: "admin_send_launch", announcement: readAnnouncement(), approved: true, confirm: "SEND" })
      .then(function (data) {
        show("ok", "Sent: " + data.sent + ". Failed: " + data.failed + ". Remaining: " + data.remaining + ".");
        $("confirm-send").value = "";
        $("approve").checked = false;
        return api({ action: "admin_list" }).then(function (list) {
          subscribers = list.subscribers || [];
          renderTable();
        });
      })
      .catch(function (err) { show("err", "Send failed: " + err.message); })
      .then(function () { $("send-btn").disabled = false; });
  }

  function exportCsv() {
    clearMsg();
    api({ action: "admin_export" })
      .then(function (data) {
        var blob = new Blob([data.csv], { type: "text/csv;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = data.filename || "open-movies-waitlist.csv";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
        show("ok", "CSV exported. Keep the file private: it contains subscriber emails.");
      })
      .catch(function (err) { show("err", "Export failed: " + err.message); });
  }

  $("load-btn").addEventListener("click", load);
  tokenInput.addEventListener("keydown", function (e) { if (e.key === "Enter") load(); });
  $("refresh-btn").addEventListener("click", load);
  $("filter").addEventListener("input", renderTable);
  $("export-btn").addEventListener("click", exportCsv);
  $("preview-btn").addEventListener("click", preview);
  $("test-btn").addEventListener("click", sendTest);
  $("send-btn").addEventListener("click", sendBatch);
})();
