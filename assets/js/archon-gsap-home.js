/* Archon · GSAP en la home (piloto).
 * Entrada del hero en secuencia y revelado al hacer scroll en las secciones de la home.
 * Requiere gsap.min.js y ScrollTrigger.min.js (assets/js/vendor/, GSAP 3.15.1,
 * licencia estándar de GreenSock: https://gsap.com/standard-license).
 * Con "reducir movimiento" activado no se crea ninguna animación y el contenido queda visible. */
(function () {
  "use strict";

  if (!document.body.classList.contains("brand-home")) return;
  if (!window.gsap || !window.ScrollTrigger) return;

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // Hero: texto en secuencia y la figura del logo un poco después.
    const heroCopy = Array.from(document.querySelectorAll(".home-hero-copy > *"));
    if (heroCopy.length) {
      gsap.from(heroCopy, {
        opacity: 0,
        y: 24,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.09,
        clearProps: "transform,opacity",
      });
    }

    const core = document.querySelector(".home-hero .archon-core");
    if (core) {
      gsap.from(core, {
        opacity: 0,
        scale: 0.96,
        duration: 1.2,
        delay: 0.2,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }

    // Secciones: cada bloque del contenedor entra al llegar a la vista.
    // El hero y la sección del mecanismo tienen su propio código y no se tocan aquí.
    document.querySelectorAll("section.brand-section").forEach((section) => {
      const items = Array.from(section.querySelectorAll(":scope > .brand-shell > *"));
      if (!items.length) return;
      gsap.from(items, {
        opacity: 0,
        y: 30,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.08,
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });
    });

    // Las medidas de la página pueden cambiar cuando carga la tipografía y las imágenes.
    window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  });
})();
