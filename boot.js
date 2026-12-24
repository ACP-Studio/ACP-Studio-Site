(function () {
  "use strict";

  var KEY = "acpStudioUser";
  var MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
  var CLOCK_SKEW_MS = 5 * 60 * 1000;
  var root = document.documentElement;

  // Login switch. true = visitors must log in. false = anyone can browse.
  var REQUIRE_LOGIN = true;
  window.ACP_REQUIRE_LOGIN = REQUIRE_LOGIN;

  root.classList.add("js");

  // Language: set it before the page paints so there is no flash of the wrong
  // language or direction. i18n.js translates the text itself.
  var LANG_KEY = "acpLang";
  var lang = "en";
  try {
    if (localStorage.getItem(LANG_KEY) === "ar") lang = "ar";
  } catch (e) {
  }
  root.lang = lang;
  root.dir = lang === "ar" ? "rtl" : "ltr";
  window.ACP_LANG_KEY = LANG_KEY;
  window.ACP_LANG = lang;

  if (window.top !== window.self) {
    root.style.display = "none";
    try {
      window.top.location.href = window.location.href;
    } catch (e) {
    }
  }

  function readUser() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var user = JSON.parse(raw);
      if (!user || typeof user !== "object") return null;
      if (typeof user.email !== "string") return null;
      if (user.email.length < 6 || user.email.length > 254) return null;
      if (user.email.indexOf("@") < 1) return null;
      if (typeof user.signedInAt !== "number" || !isFinite(user.signedInAt)) {
        return null;
      }
      if (typeof user.accessToken !== "string" || user.accessToken.length < 20) return null;
      if (typeof user.refreshToken !== "string" || user.refreshToken.length < 5) return null;
      var age = Date.now() - user.signedInAt;
      if (age < -CLOCK_SKEW_MS || age > MAX_AGE_MS) return null;
      return user;
    } catch (e) {
      return null;
    }
  }

  window.ACP_STORAGE_KEY = KEY;
  window.acpReadUser = readUser;

  // Lets the CSS show the logged-out island (only the language button) from the first paint
  root.setAttribute("data-auth", !REQUIRE_LOGIN || readUser() ? "in" : "out");

  // false: show the page immediately when a saved login exists and check it
  //        with the server in the background (script.js sends you to
  //        login.html if the server says no). Much faster first view.
  // true:  keep the page blank until the server has answered (old behaviour).
  var VERIFY_BEFORE_SHOW = false;

  // Opening time: 25 December 2026, 01:00 UAE time (GMT+4) = 24 Dec 2026, 21:00 UTC.
  // This is the only place to change it (under-development.js reads it from here).
  // Until this moment, every members page sends a logged-in visitor to
  // under-development.html. After it, the site opens by itself.
  var LAUNCH_AT = Date.UTC(2026, 11, 24, 21, 0, 0);
  window.ACP_LAUNCH_AT = LAUNCH_AT;
  var SITE_CLOSED = Date.now() < LAUNCH_AT;
  var CLOSED_PAGE = "under-development.html";

  if (root.getAttribute("data-access") === "members") {
    if (REQUIRE_LOGIN && !readUser()) {
      root.style.visibility = "hidden";
      location.replace("login.html");
    } else if (SITE_CLOSED) {
      // script.js checks this attribute so it does not show the page again
      root.setAttribute("data-redirecting", "1");
      root.style.visibility = "hidden";
      location.replace(CLOSED_PAGE);
    } else if (VERIFY_BEFORE_SHOW) {
      root.style.visibility = "hidden";
      setTimeout(function () {
        if (root.style.visibility === "hidden") location.replace("login.html");
      }, 10000);
    }
  }
})();
