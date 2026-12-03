(function () {
  "use strict";

  function gtagEvent(name, params) {
    if (typeof window.gtag !== "function") return;
    try {
      window.gtag("event", name, params || {});
    } catch (_) {}
  }

  function fbqEvent(name, params) {
    if (typeof window.fbq !== "function") return;
    try {
      window.fbq("track", name, params || {});
    } catch (_) {}
  }

  document.addEventListener("click", function (event) {
    if (!(event.target instanceof Element)) return;

    var whatsapp = event.target.closest('a[href^="https://wa.me/"]');
    if (whatsapp) {
      gtagEvent("contact_whatsapp");
      fbqEvent("Contact");
      return;
    }

    var phone = event.target.closest('a[href^="tel:"]');
    if (phone) {
      gtagEvent("contact_phone");
      return;
    }

    var email = event.target.closest('a[href^="mailto:"]');
    if (email) {
      gtagEvent("contact_email");
      return;
    }
  });

  // El evento GA4 "generate_lead" ya lo dispara assets/js/archon-contact.js
  // cuando FormSubmit confirma el envio (mas fiable que disparar al intento
  // de envio). Aqui solo anadimos el "Lead" de Meta Pixel, que no existia.
  document.addEventListener("submit", function (event) {
    var form = event.target.closest('form[action^="https://formsubmit.co/"]');
    if (!form) return;
    fbqEvent("Lead");
  });
})();
