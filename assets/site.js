// Sitewide sticky calculator bar (2026-12-24).
// Shows on every page except the calculator itself; dismissing hides it for 7 days.
(function () {
  var KEY = "mad_calc_bar_dismissed";
  var WEEK = 7 * 24 * 60 * 60 * 1000;
  if (/ancient-ancestry-calculator|abstammungsrechner/.test(window.location.pathname)) return;
  if (/^\/(index\.html)?$/.test(window.location.pathname) || window.location.pathname === "/tools") return;
  var de = /^de/.test(document.documentElement.lang || "");
  try {
    var dismissed = parseInt(window.localStorage.getItem(KEY), 10);
    if (dismissed && Date.now() - dismissed < WEEK) return;
  } catch (e) { /* localStorage unavailable: still show */ }

  function build() {
    var bar = document.createElement("div");
    bar.className = "calc-sticky-bar";
    bar.setAttribute("role", "complementary");
    bar.setAttribute("aria-label", de ? "Kostenloser Abstammungsrechner" : "Free Ancient Ancestry Calculator");

    var text = document.createElement("span");
    text.className = "calc-sticky-text";
    text.textContent = de ? "Kostenloser Abstammungsrechner — kein DNA-Upload" : "Free Ancient Ancestry Calculator — no DNA upload";

    var btn = document.createElement("a");
    btn.className = "calc-sticky-btn";
    btn.href = de ? "/de/abstammungsrechner" : "/ancient-ancestry-calculator";
    btn.textContent = de ? "Testen" : "Try it";

    var close = document.createElement("button");
    close.className = "calc-sticky-close";
    close.type = "button";
    close.setAttribute("aria-label", de ? "Schließen" : "Dismiss");
    close.textContent = "×";
    close.addEventListener("click", function () {
      try { window.localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      bar.remove();
      document.body.classList.remove("has-calc-bar");
    });

    bar.appendChild(text);
    bar.appendChild(btn);
    bar.appendChild(close);
    document.body.appendChild(bar);
    document.body.classList.add("has-calc-bar");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
