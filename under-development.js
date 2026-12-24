/* under-development.js: counts down to the opening time and, when the time
   comes, sends the visitor to the real site. The opening time itself is set
   once, in boot.js (LAUNCH_AT). */
(function () {
  "use strict";

  // 25 Dec 2026, 01:00 in Dubai (GMT+4) = 24 Dec 2026, 21:00 UTC. Same value as in boot.js.
  var LAUNCH_AT = window.ACP_LAUNCH_AT || Date.UTC(2026, 11, 24, 21, 0, 0);

  var els = {
    d: document.getElementById("cdDays"),
    h: document.getElementById("cdHours"),
    m: document.getElementById("cdMinutes"),
    s: document.getElementById("cdSeconds"),
  };

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  // Writes the number and replays the small pop animation when it changes
  function setNum(el, text) {
    if (el.textContent === text) return;
    var first = /^-+$/.test(el.textContent);
    el.textContent = text;
    if (first) return;
    el.classList.remove("tick");
    void el.offsetWidth;
    el.classList.add("tick");
  }

  function tick() {
    var left = LAUNCH_AT - Date.now();
    if (left <= 0) {
      location.replace("index.html");
      return false;
    }
    var total = Math.floor(left / 1000);
    setNum(els.d, pad(Math.floor(total / 86400)));
    setNum(els.h, pad(Math.floor((total % 86400) / 3600)));
    setNum(els.m, pad(Math.floor((total % 3600) / 60)));
    setNum(els.s, pad(total % 60));
    return true;
  }

  if (tick()) {
    setInterval(tick, 1000);
  }

  // Show the opening time in the visitor's own time zone (hidden for people in Dubai)
  var i18n = window.ACP_I18N;

  function showLocalTime() {
    try {
      var zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      var line = document.getElementById("devLocal");
      if (line && zone !== "Asia/Dubai") {
        var isAr = i18n && i18n.lang() === "ar";
        var local = new Intl.DateTimeFormat(isAr ? "ar-u-nu-latn" : undefined, {
          weekday: "long",
          day: "numeric",
          month: "long",
          hour: "2-digit",
          minute: "2-digit",
          timeZoneName: "short",
        }).format(new Date(LAUNCH_AT));
        line.textContent = i18n
          ? i18n.t("dev_local", { time: local })
          : "In your time zone: " + local + ".";
        line.hidden = false;
      }
    } catch (e) {
      /* Intl not available: the Dubai time above is enough */
    }
  }

  showLocalTime();
  document.addEventListener("acp:langchange", showLocalTime);

  // The island stays closed. The language button only shows inside it while
  // you hover it (mouse) or tap it (touch). Tabbing to it works too (CSS).
  var island = document.getElementById("dynamicIsland");
  if (island) {
    var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var langTimer;
    var showLang = function (on) {
      clearTimeout(langTimer);
      island.classList.toggle("is-lang-open", on);
    };
    if (canHover) {
      island.addEventListener("pointerenter", function () { showLang(true); });
      island.addEventListener("pointerleave", function () {
        langTimer = setTimeout(function () { showLang(false); }, 350);
      });
    } else {
      island.addEventListener("click", function (e) {
        if (e.target.closest(".lang-toggle")) return;
        showLang(!island.classList.contains("is-lang-open"));
      });
      document.addEventListener("click", function (e) {
        if (!island.contains(e.target)) showLang(false);
      });
    }
  }
})();
