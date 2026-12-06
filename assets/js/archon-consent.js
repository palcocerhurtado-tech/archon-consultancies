(function () {
  // Consentimiento de cookies (LSSI art. 22.2 / RGPD).
  // Google Analytics solo se carga si el usuario acepta expresamente.
  var KEY = "archon_cookie_consent_v1";
  var GA_ID = "G-1DEHH0QHZ5";

  function read() {
    try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function write(value) {
    try { window.localStorage.setItem(KEY, value); } catch (e) {}
  }

  function loadAnalytics() {
    if (window.__archonGaLoaded) return;
    window.__archonGaLoaded = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
  }

  function hideBanner() {
    var el = document.getElementById("archonCookieBanner");
    if (el) el.parentNode.removeChild(el);
  }

  function showBanner() {
    if (document.getElementById("archonCookieBanner")) return;
    var box = document.createElement("div");
    box.id = "archonCookieBanner";
    box.className = "cookie-banner";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Configuración de cookies");
    box.innerHTML =
      '<div class="cookie-banner-text">' +
      "<strong>Cookies</strong>" +
      "<p>Usamos cookies de análisis (Google Analytics) para medir el uso de la web. " +
      'Solo se activan si las aceptas. Más info en <a href="cookies.html">la política de cookies</a>.</p>' +
      "</div>" +
      '<div class="cookie-banner-actions">' +
      '<button type="button" class="cookie-btn" data-choice="denied">Rechazar</button>' +
      '<button type="button" class="cookie-btn" data-choice="granted">Aceptar</button>' +
      "</div>";
    box.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-choice]");
      if (!btn) return;
      var choice = btn.getAttribute("data-choice");
      write(choice);
      if (choice === "granted") loadAnalytics();
      hideBanner();
    });
    document.body.appendChild(box);
  }

  var stored = read();
  if (stored === "granted") {
    loadAnalytics();
  } else if (stored !== "denied") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", showBanner);
    } else {
      showBanner();
    }
  }

  // Enlace de gestión: cualquier elemento con data-cookie-settings reabre el banner
  document.addEventListener("click", function (event) {
    var link = event.target.closest("[data-cookie-settings]");
    if (!link) return;
    event.preventDefault();
    try { window.localStorage.removeItem(KEY); } catch (e) {}
    showBanner();
  });
})();
