(function () {
  "use strict";

  if (!window.CookieConsent || typeof window.CookieConsent.run !== "function") return;

  function updateGtagConsent() {
    if (typeof window.gtag !== "function") return;
    var analyticsGranted = window.CookieConsent.acceptedCategory("analytics");
    var marketingGranted = window.CookieConsent.acceptedCategory("marketing");
    window.gtag("consent", "update", {
      analytics_storage: analyticsGranted ? "granted" : "denied",
      ad_storage: marketingGranted ? "granted" : "denied",
      ad_user_data: marketingGranted ? "granted" : "denied",
      ad_personalization: marketingGranted ? "granted" : "denied"
    });
  }

  // Evita que el banner de cookies y el boton flotante de WhatsApp se solapen
  // (el banner puede ocupar todo el ancho en movil con layout "box").
  function setConsentOpen(isOpen) {
    document.body.classList.toggle("archon-consent-open", isOpen);
  }

  window.CookieConsent.run({
    onModalShow: function (payload) {
      if (payload.modalName === "consentModal") setConsentOpen(true);
    },
    onModalHide: function (payload) {
      if (payload.modalName === "consentModal") setConsentOpen(false);
    },
    guiOptions: {
      consentModal: {
        layout: "box",
        position: "bottom left",
        equalWeightButtons: true,
        flipButtons: false
      },
      preferencesModal: {
        layout: "box",
        position: "right",
        equalWeightButtons: true
      }
    },

    categories: {
      necessary: {
        readOnly: true,
        enabled: true
      },
      analytics: {
        autoClear: {
          cookies: [
            { name: /^_ga/ },
            { name: "_clck" },
            { name: "_clsk" },
            { name: "CLID" }
          ]
        },
        services: {
          "Google Analytics": {
            label: "Google Analytics (GA4): mide visitas y uso de la web de forma agregada."
          },
          "Microsoft Clarity": {
            label: "Microsoft Clarity: mapas de calor y grabaciones de sesión anónimas."
          }
        }
      },
      marketing: {
        autoClear: {
          cookies: [{ name: "_fbp" }]
        },
        services: {
          "Meta Pixel": {
            label: "Meta Pixel: mide la eficacia de nuestras campañas en Meta (Facebook/Instagram)."
          }
        }
      }
    },

    language: {
      default: "es",
      translations: {
        es: {
          consentModal: {
            title: "Usamos cookies",
            description:
              'Usamos cookies propias necesarias para que la web funcione y, solo con tu permiso, cookies de analítica (Google Analytics, Microsoft Clarity) y de marketing (Meta Pixel). Puedes aceptarlas todas, rechazarlas todas o configurarlas. Más información en nuestra <a href="/politica-de-cookies">política de cookies</a>.',
            acceptAllBtn: "Aceptar todas",
            acceptNecessaryBtn: "Rechazar todas",
            showPreferencesBtn: "Configurar",
            footer: '<a href="/politica-de-cookies">Política de cookies</a> · <a href="/privacidad">Privacidad</a>'
          },
          preferencesModal: {
            title: "Preferencias de cookies",
            acceptAllBtn: "Aceptar todas",
            acceptNecessaryBtn: "Rechazar todas",
            savePreferencesBtn: "Guardar selección",
            closeIconLabel: "Cerrar",
            sections: [
              {
                title: "Uso de cookies",
                description:
                  'Usamos cookies propias imprescindibles para el funcionamiento de la web y, solo con tu consentimiento, cookies de terceros de analítica y marketing. Puedes cambiar tu elección cuando quieras desde "Configurar cookies" en el pie de página. Detalle completo en la <a href="/politica-de-cookies">política de cookies</a> y la <a href="/privacidad">política de privacidad</a>.'
              },
              {
                title: "Necesarias",
                description:
                  "Imprescindibles para que la web funcione correctamente (navegación, idioma, envío del formulario de contacto). No se pueden desactivar.",
                linkedCategory: "necessary"
              },
              {
                title: "Analítica",
                description:
                  "Google Analytics y Microsoft Clarity. Nos ayudan a entender cómo se usa la web para mejorarla. Los datos se tratan de forma agregada y no se activan sin tu consentimiento.",
                linkedCategory: "analytics"
              },
              {
                title: "Marketing",
                description:
                  "Meta Pixel. Mide la eficacia de nuestras campañas en Meta (Facebook/Instagram) y no se activa sin tu consentimiento.",
                linkedCategory: "marketing"
              },
              {
                title: "Más información",
                description:
                  'Consulta el detalle de cada cookie (nombre, finalidad, proveedor y duración) en la <a href="/politica-de-cookies">política de cookies</a>.'
              }
            ]
          }
        }
      }
    },

    onFirstConsent: updateGtagConsent,
    onConsent: updateGtagConsent,
    onChange: updateGtagConsent
  });
})();
